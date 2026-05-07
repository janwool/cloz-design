import { Router } from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { Project } from '../models/Project';
import { User } from '../models/User';
import { Template } from '../models/Template';
import { Export } from '../models/Export';
import { TryOnJob } from '../models/TryOnJob';
import { createPresignedUpload, getMissingS3Config } from '../config/s3';
import { isS3StorageEnabled, storeUploadedBuffer } from '../services/fileStorage';
import { AppError } from '../middleware/errorHandler';
import { authenticate, AuthRequest } from '../middleware/auth';
import { queueTryOnJob } from '../services/tryOn';

const router = Router();
const sharedProjectPopulate = 'templateId';
const maxRenderFileSize = Number(process.env.MAX_FILE_SIZE || 20 * 1024 * 1024);
const renderUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxRenderFileSize },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) {
      cb(null, true);
      return;
    }
    cb(new Error(`Unsupported render file type: ${ext}`));
  }
});

router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const {
      search,
      folderId,
      isArchived,
      sortBy = 'lastEditedAt',
      order = 'desc',
      page = 1,
      limit = 20
    } = req.query;

    const query: any = { userId: req.user._id };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search as string, 'i')] } }
      ];
    }
    if (folderId) query.folderId = folderId;
    if (isArchived !== undefined) query.isArchived = isArchived === 'true';

    const sortOptions: any = {};
    sortOptions[sortBy as string] = order === 'desc' ? -1 : 1;

    const skip = (Number(page) - 1) * Number(limit);

    const [projects, total] = await Promise.all([
      Project.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(Number(limit))
        .populate('templateId', 'name thumbnail category')
        .select('-__v'),
      Project.countDocuments(query)
    ]);

    res.json({
      projects,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const project = await Project.findOne({
      _id: id,
      userId: req.user._id
    }).populate(sharedProjectPopulate);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    res.json({ project });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/share', async (req, res, next) => {
  try {
    const { id } = req.params;

    const project = await Project.findOne({
      _id: id,
      isArchived: false
    })
      .populate(sharedProjectPopulate)
      .select('-__v -versions -userId -folderId');

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    res.json({ project });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { templateId, name, description, design } = req.body;

    const user = await User.findById(req.user._id);

    const template = await Template.findById(templateId);
    if (!template) {
      throw new AppError('Template not found', 404);
    }

    const project = await Project.create({
      userId: req.user._id,
      templateId,
      name: name || `Untitled Project`,
      description,
      design: design || {
        designs: [],
        colors: {},
        materialAssignments: {}
      }
    });

    user!.usage.projects += 1;
    await user!.save();

    res.status(201).json({ project });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, design, thumbnail, tags } = req.body;

    const project = await Project.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      {
        $set: {
          name,
          description,
          design,
          thumbnail,
          tags,
          lastEditedAt: new Date()
        }
      },
      { new: true }
    ).populate('templateId');

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    res.json({ project });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/renders', authenticate, renderUpload.single('file') as any, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const width = Number(req.body.width);
    const height = Number(req.body.height);
    const format = String(req.body.format || '').toLowerCase();
    const view = typeof req.body.view === 'string' ? req.body.view : undefined;
    const background = typeof req.body.background === 'string' ? req.body.background : undefined;

    if (!req.file) {
      throw new AppError('Render file is required', 400);
    }
    if (!['png', 'jpg', 'jpeg', 'webp'].includes(format)) {
      throw new AppError('Unsupported render format', 400);
    }
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
      throw new AppError('Invalid render size', 400);
    }

    const [project, user, exportCount] = await Promise.all([
      Project.findOne({ _id: id, userId: req.user._id }).populate(sharedProjectPopulate),
      User.findById(req.user._id),
      Export.countDocuments({
        userId: req.user._id,
        createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
      })
    ]);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    const planLimits = {
      free: 10,
      pro: 100,
      business: Infinity
    };

    if (user && exportCount >= planLimits[user.subscription.plan]) {
      throw new AppError('Export limit reached for your plan', 403);
    }

    const uploaded = await storeUploadedBuffer(req.file, 'renders');
    const render = {
      id: uuidv4(),
      url: uploaded.url,
      thumbnail: uploaded.url,
      format,
      width,
      height,
      fileSize: uploaded.size,
      view,
      background,
      createdAt: new Date()
    };

    project.renders.unshift(render);
    project.lastEditedAt = new Date();
    if (!project.thumbnail) {
      project.thumbnail = uploaded.url;
    }
    await project.save();

    const exportJob = await Export.create({
      userId: req.user._id,
      projectId: project._id,
      type: 'image',
      format,
      status: 'completed',
      url: uploaded.url,
      thumbnail: uploaded.url,
      fileSize: uploaded.size,
      options: {
        resolution: `${width}x${height}`,
        background,
        angle: view,
        quality: 'render'
      },
      completedAt: new Date()
    });

    if (user) {
      user.usage.exports += 1;
      await user.save();
    }

    const refreshedProject = await Project.findOne({
      _id: id,
      userId: req.user._id
    }).populate(sharedProjectPopulate);

    res.status(201).json({
      message: 'Render created successfully',
      project: refreshedProject,
      render,
      exportJob
    });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/renders/presign', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const { filename, contentType } = req.body;
    const missingS3Config = getMissingS3Config();

    if (!filename || typeof filename !== 'string') {
      throw new AppError('Filename is required', 400);
    }
    if (!isS3StorageEnabled()) {
      throw new AppError('Direct upload is only available when S3 storage is enabled', 501);
    }
    if (missingS3Config.length) {
      throw new AppError(`Direct S3 upload is not configured. Missing: ${missingS3Config.join(', ')}`, 503);
    }

    const project = await Project.findOne({
      _id: id,
      userId: req.user._id
    }).select('_id');

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    const upload = await createPresignedUpload(filename, typeof contentType === 'string' ? contentType : 'application/octet-stream');

    res.json(upload);
  } catch (error) {
    next(error);
  }
});

router.post('/:id/renders/complete', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const width = Number(req.body.width);
    const height = Number(req.body.height);
    const format = String(req.body.format || '').toLowerCase();
    const view = typeof req.body.view === 'string' ? req.body.view : undefined;
    const background = typeof req.body.background === 'string' ? req.body.background : undefined;
    const url = typeof req.body.url === 'string' ? req.body.url : '';
    const key = typeof req.body.key === 'string' ? req.body.key : '';
    const fileSize = Number(req.body.fileSize);

    if (!url || !key) {
      throw new AppError('Uploaded render URL is required', 400);
    }
    if (!['png', 'jpg', 'jpeg', 'webp'].includes(format)) {
      throw new AppError('Unsupported render format', 400);
    }
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
      throw new AppError('Invalid render size', 400);
    }

    const [project, user, exportCount] = await Promise.all([
      Project.findOne({ _id: id, userId: req.user._id }).populate(sharedProjectPopulate),
      User.findById(req.user._id),
      Export.countDocuments({
        userId: req.user._id,
        createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
      })
    ]);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    const planLimits = {
      free: 10,
      pro: 100,
      business: Infinity
    };

    if (user && exportCount >= planLimits[user.subscription.plan]) {
      throw new AppError('Export limit reached for your plan', 403);
    }

    const render = {
      id: uuidv4(),
      url,
      thumbnail: url,
      format,
      width,
      height,
      fileSize: Number.isFinite(fileSize) ? fileSize : undefined,
      view,
      background,
      createdAt: new Date()
    };

    project.renders.unshift(render);
    project.lastEditedAt = new Date();
    if (!project.thumbnail) {
      project.thumbnail = url;
    }
    await project.save();

    const exportJob = await Export.create({
      userId: req.user._id,
      projectId: project._id,
      type: 'image',
      format,
      status: 'completed',
      url,
      thumbnail: url,
      fileSize: Number.isFinite(fileSize) ? fileSize : undefined,
      options: {
        resolution: `${width}x${height}`,
        background,
        angle: view,
        quality: 'render'
      },
      completedAt: new Date()
    });

    if (user) {
      user.usage.exports += 1;
      await user.save();
    }

    const refreshedProject = await Project.findOne({
      _id: id,
      userId: req.user._id
    }).populate(sharedProjectPopulate);

    res.status(201).json({
      message: 'Render saved successfully',
      project: refreshedProject,
      render,
      exportJob
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id/renders/:renderId', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id, renderId } = req.params;

    const project = await Project.findOne({
      _id: id,
      userId: req.user._id
    }).populate(sharedProjectPopulate);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    const existingRenderCount = Array.isArray(project.renders) ? project.renders.length : 0;
    project.renders = (project.renders || []).filter((render) => render.id !== renderId);

    if (project.renders.length === existingRenderCount) {
      throw new AppError('Render not found', 404);
    }

    if (project.thumbnail && !project.renders.some((render) => render.url === project.thumbnail || render.thumbnail === project.thumbnail)) {
      project.thumbnail = project.renders[0]?.thumbnail || project.renders[0]?.url || project.thumbnail;
    }

    project.lastEditedAt = new Date();
    await project.save();

    const refreshedProject = await Project.findOne({
      _id: id,
      userId: req.user._id
    }).populate(sharedProjectPopulate);

    res.json({
      message: 'Render deleted successfully',
      project: refreshedProject
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/try-ons', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const project = await Project.findOne({
      _id: id,
      userId: req.user._id
    }).select('_id');

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    const jobs = await TryOnJob.find({
      projectId: id,
      userId: req.user._id
    }).sort({ createdAt: -1 });

    res.json({ jobs });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/try-ons', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const sourceRenderId = typeof req.body.sourceRenderId === 'string' ? req.body.sourceRenderId : '';
    const modelImageUrl = typeof req.body.modelImageUrl === 'string' ? req.body.modelImageUrl : '';
    const category = typeof req.body.category === 'string' ? req.body.category : '';
    const fit = typeof req.body.fit === 'string' ? req.body.fit : undefined;

    if (!sourceRenderId) {
      throw new AppError('Source render is required', 400);
    }
    if (!modelImageUrl) {
      throw new AppError('Model image URL is required', 400);
    }
    if (!['top', 'bottom', 'dress', 'outerwear'].includes(category)) {
      throw new AppError('Unsupported try-on category', 400);
    }
    if (fit && !['slim', 'regular', 'oversized'].includes(fit)) {
      throw new AppError('Unsupported fit option', 400);
    }

    const project = await Project.findOne({
      _id: id,
      userId: req.user._id
    }).populate(sharedProjectPopulate);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    const sourceRender = (project.renders || []).find((render) => render.id === sourceRenderId);
    if (!sourceRender) {
      throw new AppError('Render not found', 404);
    }

    const job = await TryOnJob.create({
      userId: req.user._id,
      projectId: project._id,
      sourceRenderId,
      garmentImageUrl: sourceRender.url,
      modelImageUrl,
      category,
      fit,
      status: 'queued',
      provider: 'pending'
    });

    project.lastEditedAt = new Date();
    await project.save();

    // Keep the first version lightweight: create the job record and move it into processing.
    queueTryOnJob(String(job._id)).catch((error) => {
      console.error('Failed to queue try-on job:', error);
    });

    res.status(201).json({ job });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id/try-ons/:jobId', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id, jobId } = req.params;
    const deleted = await TryOnJob.findOneAndDelete({
      _id: jobId,
      projectId: id,
      userId: req.user._id
    });

    if (!deleted) {
      throw new AppError('Try-on job not found', 404);
    }

    res.json({ message: 'Try-on job deleted successfully' });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const project = await Project.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      { $set: { isArchived: true } },
      { new: true }
    );

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    res.json({ message: 'Project archived successfully' });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/duplicate', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    const originalProject = await Project.findOne({
      _id: id,
      userId: req.user._id
    });

    if (!originalProject) {
      throw new AppError('Project not found', 404);
    }

    const user = await User.findById(req.user._id);

    const newProject = await Project.create({
      userId: req.user._id,
      templateId: originalProject.templateId,
      name: name || `${originalProject.name} (Copy)`,
      description: originalProject.description,
      design: originalProject.design,
      thumbnail: originalProject.thumbnail,
      tags: originalProject.tags
    });

    user!.usage.projects += 1;
    await user!.save();

    res.status(201).json({ project: newProject });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/versions', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    const project = await Project.findOne({
      _id: id,
      userId: req.user._id
    });

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    const version = {
      id: uuidv4(),
      name: name || `Version ${project.versions.length + 1}`,
      design: project.design,
      createdAt: new Date()
    };

    project.versions.push(version);
    await project.save();

    res.status(201).json({ version });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/restore/:versionId', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id, versionId } = req.params;

    const project = await Project.findOne({
      _id: id,
      userId: req.user._id
    });

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    const version = project.versions.find(v => v.id === versionId);
    if (!version) {
      throw new AppError('Version not found', 404);
    }

    project.design = version.design;
    project.lastEditedAt = new Date();
    await project.save();

    res.json({ project });
  } catch (error) {
    next(error);
  }
});

export default router;

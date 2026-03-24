import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Project } from '../models/Project';
import { User } from '../models/User';
import { Template } from '../models/Template';
import { AppError } from '../middleware/errorHandler';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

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
    }).populate('templateId');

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
    const { templateId, name, description } = req.body;

    const user = await User.findById(req.user._id);
    const projectCount = await Project.countDocuments({ userId: req.user._id, isArchived: false });

    const planLimits = {
      free: 3,
      pro: Infinity,
      business: Infinity
    };

    if (projectCount >= planLimits[user!.subscription.plan]) {
      throw new AppError('Project limit reached for your plan', 403);
    }

    const template = await Template.findById(templateId);
    if (!template) {
      throw new AppError('Template not found', 404);
    }

    const project = await Project.create({
      userId: req.user._id,
      templateId,
      name: name || `Untitled Project`,
      description,
      design: {
        colors: {},
        patterns: [],
        textElements: [],
        layers: [],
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
    );

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    res.json({ project });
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

    const projectCount = await Project.countDocuments({ userId: req.user._id, isArchived: false });
    const user = await User.findById(req.user._id);
    const planLimits = { free: 3, pro: Infinity, business: Infinity };

    if (projectCount >= planLimits[user!.subscription.plan]) {
      throw new AppError('Project limit reached for your plan', 403);
    }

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

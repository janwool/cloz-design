import { Router } from 'express';
import { Template } from '../models/Template';
import { AppError } from '../middleware/errorHandler';
import { authenticate, adminOnly, optionalAuth, AuthRequest } from '../middleware/auth';
import { syncTemplateExportSnapshot } from '../services/templateExport';
import { triggerStaticSiteBuild } from '../services/staticBuild';

const router = Router();

router.get('/', optionalAuth, async (req: AuthRequest, res, next) => {
  try {
    const { category, subcategory, search, isPro, isActive, sortBy = 'sortOrder', order = 'asc', page = 1, limit = 20 } = req.query;
    const isAdmin = req.user?.role === 'admin';
    const query: any = isAdmin ? {} : { isActive: true };

    if (category) query.category = category;
    if (subcategory) query.subcategory = subcategory;
    if (isPro !== undefined) query.isPro = isPro === 'true';
    if (isAdmin && isActive !== undefined) query.isActive = isActive === 'true';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search as string, 'i')] } }
      ];
    }
    if (!isAdmin) {
      const userPlan = req.user?.subscription?.plan || 'free';
      if (userPlan === 'free') query.isPro = false;
    }

    const sortOptions: any = {};
    sortOptions[sortBy as string] = order === 'desc' ? -1 : 1;
    const skip = (Number(page) - 1) * Number(limit);

    const [templates, total] = await Promise.all([
      Template.find(query).sort(sortOptions).skip(skip).limit(Number(limit)).select('-__v'),
      Template.countDocuments(query)
    ]);

    res.json({ templates, total, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) } });
  } catch (error) {
    next(error);
  }
});

router.get('/categories', async (req, res, next) => {
  try {
    const categories = await Template.distinct('category');
    res.json({ categories });
  } catch (error) {
    next(error);
  }
});

router.get('/id/:id', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const template = await Template.findById(req.params.id).select('-__v');
    if (!template) throw new AppError('Template not found', 404);
    res.json({ template });
  } catch (error) {
    next(error);
  }
});

router.post('/rebuild-static', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const templateId = typeof req.body?.templateId === 'string' ? req.body.templateId : '';
    const rebuild = await triggerStaticSiteBuild({
      reason: 'manual-admin-trigger',
      templateId
    });
    if (!rebuild.configured) {
      throw new AppError('Static build webhook is not configured', 501);
    }
    let template = null;
    if (templateId) {
      template = await Template.findByIdAndUpdate(
        templateId,
        {
          $set: {
            'seoBuilder.lastBuildStatus': 'success',
            'seoBuilder.lastBuildAt': new Date(),
            'seoBuilder.lastBuildMessage': 'Static rebuild triggered manually from admin'
          }
        },
        { new: true }
      ).select('-__v');
    }
    res.json({ rebuild, template });
  } catch (error) {
    if (typeof req.body?.templateId === 'string' && req.body.templateId) {
      try {
        await Template.findByIdAndUpdate(req.body.templateId, {
          $set: {
            'seoBuilder.lastBuildStatus': 'failed',
            'seoBuilder.lastBuildAt': new Date(),
            'seoBuilder.lastBuildMessage': error instanceof Error ? error.message : 'Static rebuild trigger failed'
          }
        });
      } catch (updateError) {
        console.error('Failed to persist manual rebuild failure state:', updateError);
      }
    }
    next(error);
  }
});

router.get('/:slug/related', optionalAuth, async (req: AuthRequest, res, next) => {
  try {
    const { slug } = req.params;
    const { limit = 4 } = req.query;
    const isAdmin = req.user?.role === 'admin';

    const currentTemplate = await Template.findOne(isAdmin ? { slug } : { slug, isActive: true }).select('category isPro');
    if (!currentTemplate) throw new AppError('Template not found', 404);

    const query: any = {
      _id: { $ne: currentTemplate._id },
      category: currentTemplate.category
    };

    if (!isAdmin) {
      query.isActive = true;
      const userPlan = req.user?.subscription?.plan || 'free';
      if (userPlan === 'free') query.isPro = false;
    }

    const relatedTemplates = await Template.find(query)
      .sort({ sortOrder: 1, downloads: -1, createdAt: -1 })
      .limit(Number(limit))
      .select('-__v');

    res.json({ templates: relatedTemplates });
  } catch (error) {
    next(error);
  }
});

router.get('/:slug', optionalAuth, async (req: AuthRequest, res, next) => {
  try {
    const { slug } = req.params;
    const isAdmin = req.user?.role === 'admin';
    const query: any = isAdmin ? { slug } : { slug, isActive: true };
    const template = await Template.findOne(query);
    if (!template) throw new AppError('Template not found', 404);
    const userPlan = req.user?.subscription?.plan || 'free';
    if (!isAdmin && template.isPro && userPlan === 'free') {
      throw new AppError('This template requires a Pro subscription', 403);
    }
    res.json({ template });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/download', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const template = await Template.findById(req.params.id);
    if (!template) throw new AppError('Template not found', 404);
    template.downloads += 1;
    await template.save();
    res.json({ message: 'Download recorded' });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const template = await Template.create(req.body);
    let exportSync: Awaited<ReturnType<typeof syncTemplateExportSnapshot>> | null = null;
    try {
      exportSync = await syncTemplateExportSnapshot();
    } catch (syncError) {
      console.error('Failed to sync template export snapshot after create:', syncError);
    }
    res.status(201).json({ template, exportSync });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const template = await Template.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    if (!template) throw new AppError('Template not found', 404);
    let exportSync: Awaited<ReturnType<typeof syncTemplateExportSnapshot>> | null = null;
    let rebuild: Awaited<ReturnType<typeof triggerStaticSiteBuild>> | null = null;
    try {
      exportSync = await syncTemplateExportSnapshot();
    } catch (syncError) {
      console.error('Failed to sync template export snapshot after update:', syncError);
    }
    const shouldTriggerRebuild = req.body?.seoBuilder?.status === 'published';
    if (shouldTriggerRebuild) {
      try {
        rebuild = await triggerStaticSiteBuild({
          reason: 'template-seo-published',
          templateId: String(template._id),
          slug: template.slug
        });
        await Template.findByIdAndUpdate(template._id, {
          $set: {
            'seoBuilder.lastBuildStatus': 'success',
            'seoBuilder.lastBuildAt': new Date(),
            'seoBuilder.lastBuildMessage': 'Static rebuild webhook triggered successfully'
          }
        });
      } catch (rebuildError) {
        console.error('Failed to trigger static build after publish:', rebuildError);
        await Template.findByIdAndUpdate(template._id, {
          $set: {
            'seoBuilder.lastBuildStatus': 'failed',
            'seoBuilder.lastBuildAt': new Date(),
            'seoBuilder.lastBuildMessage': rebuildError instanceof Error ? rebuildError.message : 'Static rebuild trigger failed'
          }
        });
      }
    }
    const freshTemplate = await Template.findById(template._id).select('-__v');
    res.json({ template: freshTemplate || template, exportSync, rebuild });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const template = await Template.findByIdAndDelete(req.params.id);
    if (!template) throw new AppError('Template not found', 404);
    let exportSync: Awaited<ReturnType<typeof syncTemplateExportSnapshot>> | null = null;
    try {
      exportSync = await syncTemplateExportSnapshot();
    } catch (syncError) {
      console.error('Failed to sync template export snapshot after delete:', syncError);
    }
    res.json({ message: 'Template deleted', exportSync });
  } catch (error) {
    next(error);
  }
});

export default router;

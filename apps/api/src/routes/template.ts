import { Router } from 'express';
import { Template } from '../models/Template';
import { AppError } from '../middleware/errorHandler';
import { authenticate, optionalAuth, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/', optionalAuth, async (req: AuthRequest, res, next) => {
  try {
    const {
      category,
      subcategory,
      search,
      isPro,
      sortBy = 'sortOrder',
      order = 'asc',
      page = 1,
      limit = 20
    } = req.query;

    const query: any = { isActive: true };

    if (category) query.category = category;
    if (subcategory) query.subcategory = subcategory;
    if (isPro !== undefined) query.isPro = isPro === 'true';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search as string, 'i')] } }
      ];
    }

    const userPlan = req.user?.subscription?.plan || 'free';
    if (userPlan === 'free') {
      query.isPro = false;
    }

    const sortOptions: any = {};
    sortOptions[sortBy as string] = order === 'desc' ? -1 : 1;

    const skip = (Number(page) - 1) * Number(limit);

    const [templates, total] = await Promise.all([
      Template.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(Number(limit))
        .select('-__v'),
      Template.countDocuments(query)
    ]);

    res.json({
      templates,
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

router.get('/categories', async (req, res, next) => {
  try {
    const categories = await Template.distinct('category', { isActive: true });
    const subcategories = await Template.distinct('subcategory', { isActive: true });

    res.json({
      categories,
      subcategories
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:slug', optionalAuth, async (req: AuthRequest, res, next) => {
  try {
    const { slug } = req.params;

    const template = await Template.findOne({ slug, isActive: true });

    if (!template) {
      throw new AppError('Template not found', 404);
    }

    const userPlan = req.user?.subscription?.plan || 'free';
    if (template.isPro && userPlan === 'free') {
      throw new AppError('This template requires a Pro subscription', 403);
    }

    res.json({ template });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/download', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const template = await Template.findById(id);
    if (!template) {
      throw new AppError('Template not found', 404);
    }

    template.downloads += 1;
    await template.save();

    res.json({ message: 'Download recorded' });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    if (req.user.subscription.plan !== 'business') {
      throw new AppError('Only business users can create templates', 403);
    }

    const template = await Template.create(req.body);
    res.status(201).json({ template });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    if (req.user.subscription.plan !== 'business') {
      throw new AppError('Only business users can update templates', 403);
    }

    const { id } = req.params;
    const template = await Template.findByIdAndUpdate(
      id,
      { $set: req.body },
      { new: true }
    );

    if (!template) {
      throw new AppError('Template not found', 404);
    }

    res.json({ template });
  } catch (error) {
    next(error);
  }
});

export default router;

import { Router } from 'express';
import { Material } from '../models/Material';
import { AppError } from '../middleware/errorHandler';
import { authenticate, optionalAuth, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/', optionalAuth, async (req: AuthRequest, res, next) => {
  try {
    const {
      type,
      search,
      isPro,
      sortBy = 'sortOrder',
      order = 'asc',
      page = 1,
      limit = 50
    } = req.query;

    const query: any = { isActive: true };

    if (type) query.type = type;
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

    const [materials, total] = await Promise.all([
      Material.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(Number(limit))
        .select('-__v'),
      Material.countDocuments(query)
    ]);

    res.json({
      materials,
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

router.get('/types', async (req, res, next) => {
  try {
    const types = await Material.distinct('type', { isActive: true });
    res.json({ types });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', optionalAuth, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const material = await Material.findById(id);

    if (!material) {
      throw new AppError('Material not found', 404);
    }

    const userPlan = req.user?.subscription?.plan || 'free';
    if (material.isPro && userPlan === 'free') {
      throw new AppError('This material requires a Pro subscription', 403);
    }

    res.json({ material });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    if (req.user.subscription.plan !== 'business') {
      throw new AppError('Only business users can create materials', 403);
    }

    const material = await Material.create(req.body);
    res.status(201).json({ material });
  } catch (error) {
    next(error);
  }
});

export default router;

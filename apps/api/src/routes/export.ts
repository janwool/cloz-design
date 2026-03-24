import { Router } from 'express';
import { Export } from '../models/Export';
import { User } from '../models/User';
import { AppError } from '../middleware/errorHandler';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const {
      projectId,
      status,
      type,
      page = 1,
      limit = 20
    } = req.query;

    const query: any = { userId: req.user._id };

    if (projectId) query.projectId = projectId;
    if (status) query.status = status;
    if (type) query.type = type;

    const skip = (Number(page) - 1) * Number(limit);

    const [exports, total] = await Promise.all([
      Export.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .populate('projectId', 'name thumbnail')
        .select('-__v'),
      Export.countDocuments(query)
    ]);

    res.json({
      exports,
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

router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { projectId, type, format, options } = req.body;

    const user = await User.findById(req.user._id);
    const exportCount = await Export.countDocuments({
      userId: req.user._id,
      createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
    });

    const planLimits = {
      free: 10,
      pro: 100,
      business: Infinity
    };

    if (exportCount >= planLimits[user!.subscription.plan]) {
      throw new AppError('Export limit reached for your plan', 403);
    }

    const exportJob = await Export.create({
      userId: req.user._id,
      projectId,
      type,
      format,
      options,
      status: 'pending'
    });

    user!.usage.exports += 1;
    await user!.save();

    res.status(201).json({
      message: 'Export job created',
      exportJob
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const exportJob = await Export.findOne({
      _id: id,
      userId: req.user._id
    }).populate('projectId', 'name thumbnail');

    if (!exportJob) {
      throw new AppError('Export not found', 404);
    }

    res.json({ exportJob });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const exportJob = await Export.findOneAndDelete({
      _id: id,
      userId: req.user._id
    });

    if (!exportJob) {
      throw new AppError('Export not found', 404);
    }

    res.json({ message: 'Export deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;

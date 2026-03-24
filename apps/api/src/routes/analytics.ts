import { Router } from 'express';
import { Project } from '../models/Project';
import { Export } from '../models/Export';
import { AppError } from '../middleware/errorHandler';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/overview', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const userId = req.user._id;

    const [
      totalProjects,
      recentProjects,
      totalExports,
      recentExports
    ] = await Promise.all([
      Project.countDocuments({ userId }),
      Project.countDocuments({
        userId,
        lastEditedAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
      }),
      Export.countDocuments({ userId }),
      Export.countDocuments({
        userId,
        createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
      })
    ]);

    const exportStats = await Export.aggregate([
      { $match: { userId: userId } },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      overview: {
        totalProjects,
        recentProjects,
        totalExports,
        recentExports
      },
      exportStats: exportStats.reduce((acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
      }, {})
    });
  } catch (error) {
    next(error);
  }
});

router.get('/activity', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { days = 30 } = req.query;
    const userId = req.user._id;

    const startDate = new Date(Date.now() - Number(days) * 24 * 60 * 60 * 1000);

    const [projectActivity, exportActivity] = await Promise.all([
      Project.aggregate([
        {
          $match: {
            userId: userId,
            updatedAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: {
              year: { $year: '$updatedAt' },
              month: { $month: '$updatedAt' },
              day: { $dayOfMonth: '$updatedAt' }
            },
            count: { $sum: 1 }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
      ]),
      Export.aggregate([
        {
          $match: {
            userId: userId,
            createdAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
              day: { $dayOfMonth: '$createdAt' }
            },
            count: { $sum: 1 }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
      ])
    ]);

    res.json({
      projectActivity,
      exportActivity
    });
  } catch (error) {
    next(error);
  }
});

export default router;

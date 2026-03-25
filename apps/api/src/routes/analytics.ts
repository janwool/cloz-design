import { Router } from 'express';
import { User } from '../models/User';
import { Project } from '../models/Project';
import { Template } from '../models/Template';
import { Export } from '../models/Export';
import { auth, adminOnly } from '../middleware/auth';

const router = Router();

// 获取管理后台统计数据
router.get('/admin-stats', auth, adminOnly, async (_req, res) => {
  try {
    const [totalUsers, activeProjects, totalTemplates, todayExports] = await Promise.all([
      User.countDocuments(),
      Project.countDocuments({ updatedAt: { $gt: new Date(Date.now() - 24 * 60 * 60 * 1000) } }),
      Template.countDocuments(),
      Export.countDocuments({ createdAt: { $gt: new Date().setHours(0, 0, 0, 0) } })
    ]);

    res.json({
      totalUsers,
      activeProjects,
      totalTemplates,
      todayExports
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch admin stats' });
  }
});

export default router;

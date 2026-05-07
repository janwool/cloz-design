import { Router } from 'express';
import { Category } from '../models/Category';
import { Template } from '../models/Template';
import { ModelProject } from '../models/ModelProject';
import { AppError } from '../middleware/errorHandler';
import { authenticate, adminOnly, optionalAuth, AuthRequest } from '../middleware/auth';

const router = Router();

// 公开：获取分类列表
router.get('/', optionalAuth, async (req: AuthRequest, res, next) => {
  try {
    const showAll = req.user?.role === 'admin';
    const userPlan = req.user?.subscription?.plan || 'free';
    const query = showAll ? {} : { isActive: true };
    const [categories, templateCounts, modelProjectCounts] = await Promise.all([
      Category.find(query).sort({ sortOrder: 1 }).select('-__v'),
      Template.aggregate([
        { $match: showAll ? {} : { isActive: true } },
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]),
      ModelProject.aggregate([
        { $match: showAll ? {} : { isActive: true } },
        {
          $lookup: {
            from: 'templates',
            localField: 'templateId',
            foreignField: '_id',
            as: 'templateDoc'
          }
        },
        { $unwind: '$templateDoc' },
        {
          $match: showAll
            ? {}
            : {
                'templateDoc.isActive': true,
                ...(userPlan === 'free' ? { 'templateDoc.isPro': false } : {})
              }
        },
        { $group: { _id: '$templateDoc.category', count: { $sum: 1 } } }
      ])
    ]);

    const countMap = new Map(templateCounts.map((item) => [item._id, item.count]));
    const modelProjectCountMap = new Map(modelProjectCounts.map((item) => [item._id, item.count]));
    res.json({
      categories: categories.map((category) => ({
        ...category.toObject(),
        templateCount: countMap.get(category.slug) ?? 0,
        modelProjectCount: modelProjectCountMap.get(category.slug) ?? 0
      }))
    });
  } catch (error) {
    next(error);
  }
});

// 公开：获取单个分类
router.get('/:slug', async (req, res, next) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug, isActive: true });
    if (!category) throw new AppError('Category not found', 404);
    res.json({ category });
  } catch (error) {
    next(error);
  }
});

// Admin: 按 ID 获取分类
router.get('/id/:id', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const category = await Category.findById(req.params.id).select('-__v');
    if (!category) throw new AppError('Category not found', 404);
    res.json({ category });
  } catch (error) {
    next(error);
  }
});

// Admin: 创建
router.post('/', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const category = await Category.create(req.body);
    res.status(201).json({ category });
  } catch (error) {
    next(error);
  }
});

// Admin: 更新
router.patch('/:id', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    if (!category) throw new AppError('Category not found', 404);
    res.json({ category });
  } catch (error) {
    next(error);
  }
});

// Admin: 删除
router.delete('/:id', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) throw new AppError('Category not found', 404);
    res.json({ message: 'Category deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;

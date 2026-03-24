import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { AppError } from '../middleware/errorHandler';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/profile', authenticate, async (req: AuthRequest, res, next) => {
  try {
    res.json({
      user: {
        id: req.user._id,
        email: req.user.email,
        profile: req.user.profile,
        preferences: req.user.preferences
      }
    });
  } catch (error) {
    next(error);
  }
});

router.patch('/profile', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { firstName, lastName, company, avatar } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: {
          'profile.firstName': firstName,
          'profile.lastName': lastName,
          'profile.company': company,
          'profile.avatar': avatar
        }
      },
      { new: true }
    );

    res.json({
      message: 'Profile updated successfully',
      profile: user?.profile
    });
  } catch (error) {
    next(error);
  }
});

router.patch('/preferences', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { language, timezone, notifications } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: {
          'preferences.language': language,
          'preferences.timezone': timezone,
          'preferences.notifications': notifications
        }
      },
      { new: true }
    );

    res.json({
      message: 'Preferences updated successfully',
      preferences: user?.preferences
    });
  } catch (error) {
    next(error);
  }
});

router.post('/change-password', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    const user = await User.findById(req.user._id);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const isValidPassword = await user.comparePassword(currentPassword);
    if (!isValidPassword) {
      throw new AppError('Current password is incorrect', 400);
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    next(error);
  }
});

router.get('/usage', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    
    res.json({
      usage: user?.usage,
      limits: {
        free: { projects: 3, exports: 10, storage: 100 },
        pro: { projects: -1, exports: 100, storage: 1000 },
        business: { projects: -1, exports: -1, storage: 10000 }
      }
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/account', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { password } = req.body;
    
    const user = await User.findById(req.user._id);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      throw new AppError('Password is incorrect', 400);
    }

    await User.findByIdAndDelete(req.user._id);

    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;

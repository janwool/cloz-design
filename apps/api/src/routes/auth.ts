import { Router } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import { User } from '../models/User';
import { Subscription } from '../models/Subscription';
import { AppError } from '../middleware/errorHandler';
import { authenticate, AuthRequest } from '../middleware/auth';
import { ensureDefaultAdmin } from '../config/database';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = '7d';
const DEFAULT_ADMIN_EMAIL = (process.env.DEFAULT_ADMIN_EMAIL || 'admin@cloz.com').toLowerCase().trim();

const generateToken = (userId: string) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

router.post('/register', async (req, res, next) => {
  try {
    const { email, password, firstName, lastName } = req.body;

    if (!email || !password) {
      throw new AppError('Email and password are required', 400);
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      throw new AppError('Email already registered', 409);
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const verificationToken = crypto.randomBytes(32).toString('hex');

    const user = await User.create({
      email: email.toLowerCase().trim(),
      passwordHash,
      profile: { firstName, lastName },
      security: {
        emailVerified: false,
        emailVerificationToken: verificationToken
      }
    });

    try {
      await Subscription.create({
        userId: user._id,
        plan: 'free',
        status: 'active'
      });
    } catch (subError: any) {
      await User.deleteOne({ _id: user._id });
      if (subError.code === 11000) {
        throw new AppError('Registration failed. Please try again.', 409);
      }
      throw subError;
    }

    const token = generateToken(user._id.toString());

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        profile: user.profile,
        subscription: user.subscription,
        security: {
          emailVerified: user.security.emailVerified
        }
      }
    });
  } catch (error: any) {
    if (error.code === 11000) {
      return next(new AppError('Email already registered', 409));
    }
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password, totpCode } = req.body;

    if (!email || !password) {
      throw new AppError('Email and password are required', 400);
    }

    const normalizedEmail = email.toLowerCase().trim();
    if (normalizedEmail === DEFAULT_ADMIN_EMAIL) {
      await ensureDefaultAdmin();
    }
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      throw new AppError('Invalid credentials', 401);
    }

    if (user.security.twoFactorEnabled) {
      if (!totpCode) {
        return res.status(403).json({
          error: '2FA required',
          requires2FA: true
        });
      }

      const verified = speakeasy.totp.verify({
        secret: user.security.twoFactorSecret!,
        encoding: 'base32',
        token: totpCode,
        window: 1
      });

      if (!verified) {
        throw new AppError('Invalid 2FA code', 401);
      }
    }

    const token = generateToken(user._id.toString());

    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        profile: user.profile,
        subscription: user.subscription,
        security: {
          emailVerified: user.security.emailVerified,
          twoFactorEnabled: user.security.twoFactorEnabled
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

router.post('/forgot-password', async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (user) {
      const resetToken = crypto.randomBytes(32).toString('hex');
      user.security.passwordResetToken = resetToken;
      user.security.passwordResetExpires = new Date(Date.now() + 3600000);
      await user.save();
    }

    res.json({ message: 'If the email exists, a reset link has been sent.' });
  } catch (error) {
    next(error);
  }
});

router.post('/reset-password', async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;

    const user = await User.findOne({
      'security.passwordResetToken': token,
      'security.passwordResetExpires': { $gt: new Date() }
    });

    if (!user) {
      throw new AppError('Invalid or expired reset token', 400);
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.security.passwordResetToken = undefined;
    user.security.passwordResetExpires = undefined;
    await user.save();

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    next(error);
  }
});

router.post('/2fa/setup', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const user = req.user;
    
    const secret = speakeasy.generateSecret({
      name: `Cloz Design (${user.email})`
    });

    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url!);

    user.security.twoFactorSecret = secret.base32;
    await user.save();

    res.json({
      secret: secret.base32,
      qrCode: qrCodeUrl
    });
  } catch (error) {
    next(error);
  }
});

router.post('/2fa/verify', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { code } = req.body;
    const user = req.user;

    const verified = speakeasy.totp.verify({
      secret: user.security.twoFactorSecret!,
      encoding: 'base32',
      token: code,
      window: 1
    });

    if (!verified) {
      throw new AppError('Invalid code', 400);
    }

    user.security.twoFactorEnabled = true;
    await user.save();

    res.json({ message: '2FA enabled successfully' });
  } catch (error) {
    next(error);
  }
});

router.post('/2fa/disable', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { code } = req.body;
    const user = req.user;

    const verified = speakeasy.totp.verify({
      secret: user.security.twoFactorSecret!,
      encoding: 'base32',
      token: code,
      window: 1
    });

    if (!verified) {
      throw new AppError('Invalid code', 400);
    }

    user.security.twoFactorEnabled = false;
    user.security.twoFactorSecret = undefined;
    await user.save();

    res.json({ message: '2FA disabled successfully' });
  } catch (error) {
    next(error);
  }
});

router.get('/me', authenticate, async (req: AuthRequest, res) => {
  res.json({
    user: {
      id: req.user._id,
      email: req.user.email,
      role: req.user.role,
      profile: req.user.profile,
      subscription: req.user.subscription,
      usage: req.user.usage,
      preferences: req.user.preferences,
      security: {
        emailVerified: req.user.security.emailVerified,
        twoFactorEnabled: req.user.security.twoFactorEnabled
      }
    }
  });
});

export default router;

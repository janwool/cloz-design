import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  email: string;
  passwordHash: string;
  role: 'user' | 'admin';
  profile: {
    firstName: string;
    lastName: string;
    avatar?: string;
    company?: string;
  };
  subscription: {
    plan: 'free' | 'pro' | 'business';
    status: 'active' | 'canceled' | 'past_due';
    currentPeriodEnd?: Date;
    stripeCustomerId?: string;
    stripeSubscriptionId?: string;
  };
  oauth: {
    google?: { id: string; email: string };
    apple?: { id: string; email: string };
    github?: { id: string; email: string };
  };
  security: {
    twoFactorEnabled: boolean;
    twoFactorSecret?: string;
    emailVerified: boolean;
    emailVerificationToken?: string;
    passwordResetToken?: string;
    passwordResetExpires?: Date;
  };
  usage: {
    projects: number;
    exports: number;
    storage: number;
    lastResetDate: Date;
  };
  preferences: {
    language: string;
    timezone: string;
    notifications: {
      email: boolean;
      marketing: boolean;
    };
  };
  createdAt: Date;
  updatedAt: Date;
  comparePassword(password: string): Promise<boolean>;
  hashPassword(password: string): Promise<string>;
}

const UserSchema = new Schema<IUser>({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  passwordHash: {
    type: String,
    required: function(this: IUser) {
      return !this.oauth?.google && !this.oauth?.apple && !this.oauth?.github;
    }
  },
  profile: {
    firstName: { type: String, default: '' },
    lastName: { type: String, default: '' },
    avatar: { type: String },
    company: { type: String }
  },
  subscription: {
    plan: { type: String, enum: ['free', 'pro', 'business'], default: 'free' },
    status: { type: String, enum: ['active', 'canceled', 'past_due'], default: 'active' },
    currentPeriodEnd: { type: Date },
    stripeCustomerId: { type: String },
    stripeSubscriptionId: { type: String }
  },
  oauth: {
    google: {
      id: { type: String },
      email: { type: String }
    },
    apple: {
      id: { type: String },
      email: { type: String }
    },
    github: {
      id: { type: String },
      email: { type: String }
    }
  },
  security: {
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String },
    emailVerified: { type: Boolean, default: false },
    emailVerificationToken: { type: String },
    passwordResetToken: { type: String },
    passwordResetExpires: { type: Date }
  },
  usage: {
    projects: { type: Number, default: 0 },
    exports: { type: Number, default: 0 },
    storage: { type: Number, default: 0 },
    lastResetDate: { type: Date, default: Date.now }
  },
  preferences: {
    language: { type: String, default: 'en' },
    timezone: { type: String, default: 'UTC' },
    notifications: {
      email: { type: Boolean, default: true },
      marketing: { type: Boolean, default: false }
    }
  }
}, {
  timestamps: true
});

UserSchema.methods.comparePassword = async function(password: string): Promise<boolean> {
  if (!this.passwordHash) return false;
  return bcrypt.compare(password, this.passwordHash);
};

UserSchema.methods.hashPassword = async function(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
};

UserSchema.index({ 'oauth.google.id': 1 });
UserSchema.index({ 'oauth.apple.id': 1 });
UserSchema.index({ 'subscription.plan': 1 });

export const User = mongoose.model<IUser>('User', UserSchema);

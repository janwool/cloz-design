import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';

const getMongoUri = (): string => process.env.MONGODB_URI || 'mongodb://localhost:27017/cloz_design';
const getDefaultAdminEmail = (): string => (process.env.DEFAULT_ADMIN_EMAIL || 'admin@cloz.com').toLowerCase().trim();
const getDefaultAdminPassword = (): string => process.env.DEFAULT_ADMIN_PASSWORD || 'Admin123!';

export const connectDatabase = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(getMongoUri());
    const usersCollection = conn.connection.collection('users');
    const indexes = await usersCollection.indexes();
    if (indexes.some((index) => index.name === 'username_1')) {
      await usersCollection.dropIndex('username_1');
      console.log('Dropped obsolete users.username_1 index');
    }
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  await mongoose.disconnect();
  console.log('MongoDB Disconnected');
};

export const ensureDefaultAdmin = async (): Promise<void> => {
  const defaultAdminEmail = getDefaultAdminEmail();
  const defaultAdminPassword = getDefaultAdminPassword();
  const passwordHash = await bcrypt.hash(defaultAdminPassword, 12);
  const existingAdmin = await User.findOne({ email: defaultAdminEmail });

  if (!existingAdmin) {
    await User.create({
      email: defaultAdminEmail,
      role: 'admin',
      passwordHash,
      profile: { firstName: 'Admin', lastName: '' },
      subscription: { plan: 'business', status: 'active' },
      oauth: {},
      security: { twoFactorEnabled: false, emailVerified: true },
      usage: { projects: 0, exports: 0, storage: 0, lastResetDate: new Date() },
      preferences: { language: 'zh', timezone: 'Asia/Shanghai', notifications: { email: true, marketing: false } }
    });
    console.log(`Default admin created: ${defaultAdminEmail}`);
    return;
  }

  const isValidPassword = await bcrypt.compare(defaultAdminPassword, existingAdmin.passwordHash || '');
  let needsSave = false;

  if (!isValidPassword) {
    existingAdmin.passwordHash = passwordHash;
    needsSave = true;
  }
  if (existingAdmin.role !== 'admin') {
    existingAdmin.role = 'admin';
    needsSave = true;
  }
  if (existingAdmin.subscription?.plan !== 'business') {
    existingAdmin.subscription.plan = 'business';
    existingAdmin.subscription.status = 'active';
    needsSave = true;
  }
  if (!existingAdmin.security?.emailVerified) {
    existingAdmin.security.emailVerified = true;
    needsSave = true;
  }

  if (needsSave) {
    await existingAdmin.save();
    console.log(`Default admin repaired: ${defaultAdminEmail}`);
  }
};

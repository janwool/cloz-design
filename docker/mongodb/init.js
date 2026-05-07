// MongoDB 初始化脚本
// 创建应用数据库和用户

db = db.getSiblingDB('cloz_design');

// 创建应用用户
db.createUser({
  user: 'cloz_app',
  pwd: 'cloz_password_123',
  roles: [
    { role: 'readWrite', db: 'cloz_design' },
    { role: 'dbAdmin', db: 'cloz_design' }
  ]
});

// 创建集合
db.createCollection('users');
db.createCollection('templates');
db.createCollection('projects');
db.createCollection('materials');
db.createCollection('exports');
db.createCollection('subscriptions');
db.createCollection('analytics');

// 创建索引
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ username: 1 }, { unique: true });
db.templates.createIndex({ category: 1 });
db.templates.createIndex({ isPublic: 1 });
db.templates.createIndex({ createdAt: -1 });
db.projects.createIndex({ userId: 1 });
db.projects.createIndex({ templateId: 1 });
db.projects.createIndex({ status: 1 });

print('Database initialization completed successfully!');

// 创建默认 admin 用户
// 密码: Admin123!  (bcrypt hash, cost=12)
db.users.insertOne({
  email: 'admin@cloz.com',
  role: 'admin',
  passwordHash: '$2a$12$Fyp4kgAtAcDbKT2ORWme4O/uoFxR85CLGCdabiHqWWYABR9Z46YWO',
  profile: { firstName: 'Admin', lastName: '', avatar: null, company: null },
  subscription: { plan: 'business', status: 'active' },
  oauth: {},
  security: { twoFactorEnabled: false, emailVerified: true },
  usage: { projects: 0, exports: 0, storage: 0, lastResetDate: new Date() },
  preferences: { language: 'zh', timezone: 'Asia/Shanghai', notifications: { email: true, marketing: false } },
  createdAt: new Date(),
  updatedAt: new Date()
});

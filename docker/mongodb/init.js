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

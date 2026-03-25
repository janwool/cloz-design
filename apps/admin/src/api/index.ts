import request from '@/utils/request';

// 1. 认证模块
export const authApi = {
  login: (data: any) => request.post('/auth/login', data), // 需后端配合处理 Admin 权限
};

// 2. 数据看版模块
export const dashboardApi = {
  getStats: () => request.get('/analytics/admin-stats'),
};

// 3. 模板模块
export const templateApi = {
  getList: (params?: any) => request.get('/templates', { params }),
  updateStatus: (id: string, status: string) => request.patch(`/templates/${id}`, { status }),
  delete: (id: string) => request.delete(`/templates/${id}`),
};

// 4. 用户模块
export const userApi = {
  getList: (params?: any) => request.get('/users', { params }),
  updateStatus: (id: string, isActive: boolean) => request.patch(`/users/${id}`, { isActive }),
};

// 5. 材质库模块
export const materialApi = {
  getList: (params?: any) => request.get('/materials', { params }),
  delete: (id: string) => request.delete(`/materials/${id}`),
};

// 6. 订阅流水分页
export const subscriptionApi = {
  getList: (params?: any) => request.get('/subscriptions', { params }),
};

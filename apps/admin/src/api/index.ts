import request from '@/utils/request';

// 1. 认证模块
export const authApi = {
  login: (data: any) => request.post('/auth/login', data),
};

// 2. 数据看版模块
export const dashboardApi = {
  getStats: () => request.get('/analytics/admin-stats'),
};

// 3. 模板模块
export const templateApi = {
  getList: (params?: any) => request.get('/templates', { params }),
  getById: (id: string) => request.get(`/templates/id/${id}`),
  rebuildStatic: (templateId?: string) => request.post('/templates/rebuild-static', templateId ? { templateId } : {}),
  getCategories: () => request.get('/templates/categories'),
  create: (data: any) => request.post('/templates', data),
  update: (id: string, data: any) => request.patch(`/templates/${id}`, data),
  updateStatus: (id: string, isActive: boolean) => request.patch(`/templates/${id}`, { isActive }),
  delete: (id: string) => request.delete(`/templates/${id}`),
};

// 3.2 模型项目模块
export const modelProjectApi = {
  getList: (params?: any) => request.get('/model-projects', { params }),
  getById: (id: string) => request.get(`/model-projects/${id}`),
  create: (data: any) => request.post('/model-projects', data),
  update: (id: string, data: any) => request.patch(`/model-projects/${id}`, data),
  updateStatus: (id: string, isActive: boolean) => request.patch(`/model-projects/${id}`, { isActive }),
  delete: (id: string) => request.delete(`/model-projects/${id}`),
};

// 3.5 分类模块
export const categoryApi = {
  getList: () => request.get('/categories'),
  getById: (id: string) => request.get(`/categories/id/${id}`),
  create: (data: any) => request.post('/categories', data),
  update: (id: string, data: any) => request.patch(`/categories/${id}`, data),
  delete: (id: string) => request.delete(`/categories/${id}`),
};

// 4. 用户模块
export const userApi = {
  getList: (params?: any) => request.get('/users', { params }),
  updateStatus: (id: string, isActive: boolean) => request.patch(`/users/${id}`, { isActive }),
};

// 5. 材质库模块
export const materialApi = {
  getList: (params?: any) => request.get('/materials', { params }),
  create: (data: any) => request.post('/materials', data),
  update: (id: string, data: any) => request.patch(`/materials/${id}`, data),
  delete: (id: string) => request.delete(`/materials/${id}`),
};

// 6. 订阅流水分页
export const subscriptionApi = {
  getList: (params?: any) => request.get('/subscriptions', { params }),
};

// 7. 文件上传
export const uploadApi = {
  single: (file: File, subDir?: string) => {
    const form = new FormData();
    form.append('file', file);
    if (subDir) form.append('subDir', subDir);
    return request.post('/upload/single', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  }
};

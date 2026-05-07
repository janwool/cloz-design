import axios from 'axios';
import { ElMessage } from 'element-plus';

const request = axios.create({
  baseURL: '/api', // Vite 代理到 backend
  timeout: 10000,
});

// 请求拦截器：自动注入 Token
request.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器：统一处理错误和鉴权失败
request.interceptors.response.use(
  (response) => {
    return response.data; // 直接返回 data 负载
  },
  (error) => {
    const msg = error.response?.data?.error || error.message || '系统请求失败';
    ElMessage.error(msg);
    
    // 401 未授权处理
    if (error.response?.status === 401) {
      localStorage.removeItem('admin_token');
      // window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default request;

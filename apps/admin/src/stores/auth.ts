import { defineStore } from 'pinia';
import { ref } from 'vue';
import { authApi } from '@/api';
import router from '@/router';

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('admin_token') || '');
  const adminInfo = ref<any>(null);

  const login = async (credentials: any) => {
    const res: any = await authApi.login({
      ...credentials,
      email: String(credentials?.email || '').trim().toLowerCase()
    });
    if (!res?.token || !res?.user) {
      throw new Error('登录失败');
    }
    if (res.user.role !== 'admin') {
      throw new Error('Admin access required');
    }

    token.value = res.token;
    adminInfo.value = res.user;
    localStorage.setItem('admin_token', res.token);
    router.push('/dashboard');
  };

  const logout = () => {
    token.value = '';
    adminInfo.value = null;
    localStorage.removeItem('admin_token');
    router.push('/login');
  };

  return { token, adminInfo, login, logout };
});

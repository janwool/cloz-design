import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authApi } from '@utils/api';

interface User {
  id: string;
  email: string;
  profile: {
    firstName: string;
    lastName: string;
    avatar?: string;
    company?: string;
  };
  subscription: {
    plan: 'free' | 'pro' | 'business';
    status: string;
  };
  security: {
    emailVerified: boolean;
    twoFactorEnabled: boolean;
  };
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const token = ref<string | null>(localStorage.getItem('token'));
  const loading = ref(false);
  const error = ref<string | null>(null);

  const isAuthenticated = computed(() => !!token.value && !!user.value);
  const isPro = computed(() => user.value?.subscription?.plan === 'pro');
  const isBusiness = computed(() => user.value?.subscription?.plan === 'business');

  const setAuth = (newToken: string, newUser: User) => {
    token.value = newToken;
    user.value = newUser;
    localStorage.setItem('token', newToken);
    authApi.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
  };

  const clearAuth = () => {
    token.value = null;
    user.value = null;
    localStorage.removeItem('token');
    delete authApi.defaults.headers.common['Authorization'];
  };

  const initializeAuth = async () => {
    const savedToken = localStorage.getItem('token');
    if (savedToken) {
      token.value = savedToken;
      authApi.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
      try {
        const response = await authApi.get('/auth/me');
        user.value = response.data.user;
      } catch (err) {
        clearAuth();
      }
    }
  };

  const login = async (email: string, password: string, totpCode?: string) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await authApi.post('/auth/login', { email, password, totpCode });
      setAuth(response.data.token, response.data.user);
      return response.data;
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Login failed';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const register = async (email: string, password: string, firstName?: string, lastName?: string) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await authApi.post('/auth/register', {
        email,
        password,
        firstName,
        lastName
      });
      setAuth(response.data.token, response.data.user);
      return response.data;
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Registration failed';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const logout = () => {
    clearAuth();
  };

  const updateProfile = async (profile: Partial<User['profile']>) => {
    try {
      const response = await authApi.patch('/users/profile', profile);
      if (user.value) {
        user.value.profile = { ...user.value.profile, ...response.data.profile };
      }
      return response.data;
    } catch (err: any) {
      throw err;
    }
  };

  return {
    user,
    token,
    loading,
    error,
    isAuthenticated,
    isPro,
    isBusiness,
    initializeAuth,
    login,
    register,
    logout,
    updateProfile
  };
});

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '@utils/api';

export interface Template {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  subcategory: string;
  thumbnail: string;
  images: string[];
  isPro: boolean;
  isNew: boolean;
  rating: number;
  downloads: number;
}

export const useTemplateStore = defineStore('template', () => {
  const templates = ref<Template[]>([]);
  const currentTemplate = ref<Template | null>(null);
  const categories = ref<string[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const pagination = ref({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  });

  const filters = ref({
    category: '',
    search: '',
    isPro: undefined as boolean | undefined
  });

  const fetchTemplates = async (params?: any) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.get('/templates', { params });
      templates.value = response.data.templates;
      pagination.value = response.data.pagination;
      return response.data;
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to fetch templates';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchTemplate = async (slug: string) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.get(`/templates/${slug}`);
      currentTemplate.value = response.data.template;
      return response.data.template;
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to fetch template';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get('/templates/categories');
      categories.value = response.data.categories;
      return response.data;
    } catch (err: any) {
      throw err;
    }
  };

  const setFilters = (newFilters: Partial<typeof filters.value>) => {
    filters.value = { ...filters.value, ...newFilters };
  };

  return {
    templates,
    currentTemplate,
    categories,
    loading,
    error,
    pagination,
    filters,
    fetchTemplates,
    fetchTemplate,
    fetchCategories,
    setFilters
  };
});

import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api } from '@utils/api';

export interface Project {
  _id: string;
  name: string;
  description?: string;
  thumbnail?: string;
  templateId: {
    _id: string;
    name: string;
    thumbnail: string;
    category: string;
  };
  design: any;
  lastEditedAt: string;
  createdAt: string;
  isArchived: boolean;
}

export const useProjectStore = defineStore('project', () => {
  const projects = ref<Project[]>([]);
  const currentProject = ref<Project | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const pagination = ref({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  });

  const fetchProjects = async (params?: any) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.get('/projects', { params });
      projects.value = response.data.projects;
      pagination.value = response.data.pagination;
      return response.data;
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to fetch projects';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchProject = async (id: string) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.get(`/projects/${id}`);
      currentProject.value = response.data.project;
      return response.data.project;
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to fetch project';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const createProject = async (templateId: string, name?: string) => {
    loading.value = true;
    try {
      const response = await api.post('/projects', { templateId, name });
      projects.value.unshift(response.data.project);
      return response.data.project;
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to create project';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const updateProject = async (id: string, data: Partial<Project>) => {
    try {
      const response = await api.patch(`/projects/${id}`, data);
      if (currentProject.value?._id === id) {
        currentProject.value = response.data.project;
      }
      const index = projects.value.findIndex(p => p._id === id);
      if (index !== -1) {
        projects.value[index] = response.data.project;
      }
      return response.data.project;
    } catch (err: any) {
      throw err;
    }
  };

  const deleteProject = async (id: string) => {
    try {
      await api.delete(`/projects/${id}`);
      projects.value = projects.value.filter(p => p._id !== id);
    } catch (err: any) {
      throw err;
    }
  };

  const duplicateProject = async (id: string, name?: string) => {
    try {
      const response = await api.post(`/projects/${id}/duplicate`, { name });
      projects.value.unshift(response.data.project);
      return response.data.project;
    } catch (err: any) {
      throw err;
    }
  };

  return {
    projects,
    currentProject,
    loading,
    error,
    pagination,
    fetchProjects,
    fetchProject,
    createProject,
    updateProject,
    deleteProject,
    duplicateProject
  };
});

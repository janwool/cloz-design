import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api } from '@utils/api';
import { resolveMediaUrl } from '@utils/media';
import type { Template } from './template';

export interface ModelProjectMaterial {
  materialName?: string;
  properties?: Record<string, number | string>;
  textureMaps?: Record<string, string>;
}

export interface ModelProject {
  _id: string;
  name: string;
  slug?: string;
  description: string;
  thumbnail: string;
  previewImages: string[];
  templateId?: Template | null;
  materialId?: string | Record<string, unknown> | null;
  fbrMaterial?: ModelProjectMaterial;
  tags: string[];
  isActive: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

const normalizeModelProject = (modelProject: any): ModelProject => ({
  ...modelProject,
  description: modelProject.description || modelProject.templateId?.description || '',
  thumbnail: resolveMediaUrl(modelProject.thumbnail || modelProject.templateId?.thumbnail || ''),
  previewImages: Array.isArray(modelProject.previewImages)
    ? modelProject.previewImages.map((image: string) => resolveMediaUrl(image)).filter(Boolean)
    : [],
  templateId: modelProject.templateId
    ? {
        ...modelProject.templateId,
        thumbnail: resolveMediaUrl(modelProject.templateId.thumbnail),
        images: Array.isArray(modelProject.templateId.images)
          ? modelProject.templateId.images.map((image: string) => resolveMediaUrl(image))
          : [],
        tags: Array.isArray(modelProject.templateId.tags) ? modelProject.templateId.tags : [],
        pattern2D: modelProject.templateId.pattern2D
          ? {
              ...modelProject.templateId.pattern2D,
              svg: modelProject.templateId.pattern2D.svg || ''
            }
          : undefined,
        model3D: modelProject.templateId.model3D
          ? {
              ...modelProject.templateId.model3D,
              obj: resolveMediaUrl(modelProject.templateId.model3D.obj),
              glb: resolveMediaUrl(modelProject.templateId.model3D.glb),
              mtl: resolveMediaUrl(modelProject.templateId.model3D.mtl),
              textures: Array.isArray(modelProject.templateId.model3D.textures)
                ? modelProject.templateId.model3D.textures.map((texture: string) => resolveMediaUrl(texture))
                : []
            }
          : undefined
      }
    : null,
  fbrMaterial: modelProject.fbrMaterial
    ? {
        ...modelProject.fbrMaterial,
        textureMaps: modelProject.fbrMaterial.textureMaps
          ? Object.fromEntries(
              Object.entries(modelProject.fbrMaterial.textureMaps).map(([key, value]) => [
                key,
                resolveMediaUrl(String(value || ''))
              ])
            )
          : {}
      }
    : undefined,
  tags: Array.isArray(modelProject.tags) ? modelProject.tags : []
});

export const useModelProjectStore = defineStore('modelProject', () => {
  const modelProjects = ref<ModelProject[]>([]);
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
    search: ''
  });

  const fetchPublicModelProjects = async (params?: any) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.get('/model-projects/public', { params });
      modelProjects.value = (response.data.modelProjects || []).map(normalizeModelProject);
      pagination.value = response.data.pagination || {
        page: 1,
        limit: 20,
        total: modelProjects.value.length,
        pages: 1
      };
      return response.data;
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to fetch models';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchPublicModelProject = async (slugOrId: string) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.get(`/model-projects/public/${slugOrId}`);
      return normalizeModelProject(response.data.modelProject);
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to fetch model';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const setFilters = (newFilters: Partial<typeof filters.value>) => {
    filters.value = { ...filters.value, ...newFilters };
  };

  return {
    modelProjects,
    loading,
    error,
    pagination,
    filters,
    fetchPublicModelProjects,
    fetchPublicModelProject,
    setFilters
  };
});

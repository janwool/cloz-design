import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api } from '@utils/api';
import { resolveMediaUrl } from '@utils/media';

export interface Project {
  _id: string;
  name: string;
  description?: string;
  thumbnail?: string;
  renders?: Array<{
    id: string;
    url: string;
    thumbnail?: string;
    format: string;
    width: number;
    height: number;
    fileSize?: number;
    view?: string;
    background?: string;
    createdAt: string;
  }>;
  templateId: {
    _id: string;
    name: string;
    thumbnail: string;
    category: string;
    description?: string;
    pattern2D?: {
      svg?: string;
      pieces?: Array<{
        id: string;
        name: string;
        path: string;
        uvCoordinates: number[][];
      }>;
      width?: number;
      height?: number;
    };
    model3D?: {
      glb?: string;
      obj?: string;
      mtl?: string;
      textures?: string[];
    };
    tags?: string[];
  };
  design: {
    designs?: Array<{
      uuid: string;
      name: string;
      component: string;
      clip?: any;
      style: Record<string, any>;
      data: Record<string, any>;
    }>;
    colors?: {
      primary?: string;
      secondary?: string;
      accent?: string;
    };
    patternPieceColors?: Record<string, string>;
    materialAssignments?: Record<string, string>;
    modelProjectMaterial?: {
      materialName?: string;
      properties?: Record<string, number | string>;
      textureMaps?: Record<string, string>;
      textureTransform?: Record<string, number>;
    };
    modelProjectStudio?: {
      backgroundType?: 'solid' | 'transparent';
      backgroundColor?: string;
    };
    modelProjectId?: string;
    activeView?: string;
    threeBackgroundColor?: string;
    printScale?: number;
    printRotation?: number;
    printOpacity?: number;
  };
  lastEditedAt: string;
  createdAt: string;
  isArchived: boolean;
}

export const normalizeProject = (project: any): Project => ({
  ...project,
  thumbnail: resolveMediaUrl(project.thumbnail),
  renders: Array.isArray(project.renders)
    ? project.renders.map((item: any) => ({
        ...item,
        url: resolveMediaUrl(item.url),
        thumbnail: resolveMediaUrl(item.thumbnail || item.url)
      }))
    : [],
  templateId: project.templateId
    ? {
        ...project.templateId,
        thumbnail: resolveMediaUrl(project.templateId.thumbnail),
        pattern2D: project.templateId.pattern2D
          ? {
              ...project.templateId.pattern2D,
              svg: project.templateId.pattern2D.svg || '',
              pieces: Array.isArray(project.templateId.pattern2D.pieces)
                ? project.templateId.pattern2D.pieces
                : []
            }
          : undefined,
        model3D: project.templateId.model3D
          ? {
              ...project.templateId.model3D,
              glb: resolveMediaUrl(project.templateId.model3D.glb),
              obj: resolveMediaUrl(project.templateId.model3D.obj),
              mtl: resolveMediaUrl(project.templateId.model3D.mtl),
              textures: Array.isArray(project.templateId.model3D.textures)
                ? project.templateId.model3D.textures.map((item: string) => resolveMediaUrl(item))
                : []
            }
          : undefined
      }
    : project.templateId
});

const hasExpandedTemplate = (templateId: any) => Boolean(templateId && typeof templateId === 'object' && !Array.isArray(templateId) && templateId._id);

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
      projects.value = (response.data.projects || []).map(normalizeProject);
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
      currentProject.value = normalizeProject(response.data.project);
      return currentProject.value;
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to fetch project';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchSharedProject = async (id: string) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.get(`/projects/${id}/share`);
      return normalizeProject(response.data.project);
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to fetch shared project';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const createProject = async (templateId: string, name?: string, design?: Project['design']) => {
    loading.value = true;
    try {
      const response = await api.post('/projects', { templateId, name, design });
      projects.value.unshift(normalizeProject(response.data.project));
      return response.data.project;
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to create project';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const updateProject = async (id: string, data: Partial<Project>, options?: { syncState?: boolean }) => {
    try {
      const response = await api.patch(`/projects/${id}`, data);
      const responseProject = response.data.project;
      const currentSnapshot = currentProject.value?._id === id ? currentProject.value : null;
      const fallbackTemplate =
        currentSnapshot && !hasExpandedTemplate(responseProject?.templateId)
          ? currentSnapshot.templateId
          : undefined;
      const fallbackDesign = currentSnapshot && responseProject?.design === undefined
        ? currentSnapshot.design
        : responseProject?.design;
      const normalizedProject = normalizeProject({
        ...(currentSnapshot || {}),
        ...responseProject,
        design: fallbackDesign,
        templateId: fallbackTemplate || responseProject.templateId
      });
      if (currentSnapshot && options?.syncState !== false) {
        currentProject.value = normalizedProject;
      }
      const index = projects.value.findIndex(p => p._id === id);
      if (index !== -1 && options?.syncState !== false) {
        projects.value[index] = normalizedProject;
      }
      return normalizedProject;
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
      projects.value.unshift(normalizeProject(response.data.project));
      return normalizeProject(response.data.project);
    } catch (err: any) {
      throw err;
    }
  };

  const createRender = async (
    id: string,
    payload: {
      file: Blob;
      format: string;
      width: number;
      height: number;
      view?: string;
      background?: string;
    }
  ) => {
    const filename = `render-${Date.now()}.${payload.format}`;
    const presignResponse = await api.post(`/projects/${id}/renders/presign`, {
      filename,
      contentType: payload.file.type || 'image/png'
    });
    const { uploadUrl, url, key, contentType } = presignResponse.data;

    await fetch(uploadUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': contentType || payload.file.type || 'image/png'
      },
      body: payload.file
    });

    const response = await api.post(`/projects/${id}/renders/complete`, {
      key,
      url,
      format: payload.format,
      width: payload.width,
      height: payload.height,
      fileSize: payload.file.size,
      view: payload.view,
      background: payload.background
    });

    const normalizedProject = normalizeProject(response.data.project);
    if (currentProject.value?._id === id) {
      currentProject.value = normalizedProject;
    }
    const index = projects.value.findIndex((project) => project._id === id);
    if (index !== -1) {
      projects.value[index] = normalizedProject;
    }
    return {
      project: normalizedProject,
      render: response.data.render,
      exportJob: response.data.exportJob
    };
  };

  const deleteRender = async (projectId: string, renderId: string) => {
    const response = await api.delete(`/projects/${projectId}/renders/${renderId}`);
    const normalizedProject = normalizeProject(response.data.project);

    if (currentProject.value?._id === projectId) {
      currentProject.value = normalizedProject;
    }
    const index = projects.value.findIndex((project) => project._id === projectId);
    if (index !== -1) {
      projects.value[index] = normalizedProject;
    }

    return normalizedProject;
  };

  return {
    projects,
    currentProject,
    loading,
    error,
    pagination,
    fetchProjects,
    fetchProject,
    fetchSharedProject,
    createProject,
    updateProject,
    deleteProject,
    duplicateProject,
    createRender,
    deleteRender
  };
});

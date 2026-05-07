import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api } from '@utils/api';
import { resolveMediaUrl } from '@utils/media';

export interface TryOnJob {
  _id: string;
  projectId: string | {
    _id: string;
    name: string;
  };
  sourceRenderId: string;
  garmentImageUrl: string;
  modelImageUrl: string;
  resultImageUrl?: string;
  resultThumbnailUrl?: string;
  category: 'top' | 'bottom' | 'dress' | 'outerwear';
  fit?: 'slim' | 'regular' | 'oversized';
  status: 'queued' | 'processing' | 'completed' | 'failed';
  provider: string;
  providerJobId?: string;
  prompt?: string;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TryOnDiagnostics {
  provider: string;
  ready: boolean;
  endpoint?: string;
  authConfigured?: boolean;
  mappings?: Record<string, string>;
  missing?: string[];
}

const normalizeTryOnJob = (job: any): TryOnJob => ({
  ...job,
  garmentImageUrl: resolveMediaUrl(job.garmentImageUrl),
  modelImageUrl: resolveMediaUrl(job.modelImageUrl),
  resultImageUrl: resolveMediaUrl(job.resultImageUrl),
  resultThumbnailUrl: resolveMediaUrl(job.resultThumbnailUrl)
});

export const useTryOnStore = defineStore('tryOn', () => {
  const jobs = ref<TryOnJob[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const diagnostics = ref<TryOnDiagnostics | null>(null);

  const fetchJobs = async (params?: { projectId?: string; status?: string }) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.get('/try-on', { params });
      jobs.value = (response.data.jobs || []).map(normalizeTryOnJob);
      return jobs.value;
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to fetch try-on jobs';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const fetchProjectJobs = async (projectId: string) => {
    const response = await api.get(`/projects/${projectId}/try-ons`);
    return (response.data.jobs || []).map(normalizeTryOnJob);
  };

  const fetchDiagnostics = async () => {
    const response = await api.get('/try-on/config/diagnostics');
    diagnostics.value = response.data.diagnostics || null;
    return diagnostics.value;
  };

  const uploadModelImage = async (file: File) => {
    const presignResponse = await api.post('/try-on/presign-model', {
      filename: file.name,
      contentType: file.type || 'image/jpeg'
    });
    const { uploadUrl, url, key, contentType } = presignResponse.data;

    await fetch(uploadUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': contentType || file.type || 'image/jpeg'
      },
      body: file
    });

    return { url, key };
  };

  const createJob = async (
    projectId: string,
    payload: {
      sourceRenderId: string;
      modelImageUrl: string;
      category: 'top' | 'bottom' | 'dress' | 'outerwear';
      fit?: 'slim' | 'regular' | 'oversized';
    }
  ) => {
    const response = await api.post(`/projects/${projectId}/try-ons`, payload);
    const normalized = normalizeTryOnJob(response.data.job);
    jobs.value.unshift(normalized);
    return normalized;
  };

  const deleteJob = async (projectId: string, jobId: string) => {
    await api.delete(`/projects/${projectId}/try-ons/${jobId}`);
    jobs.value = jobs.value.filter((job) => job._id !== jobId);
  };

  const retryJob = async (jobId: string) => {
    const response = await api.post(`/try-on/${jobId}/retry`);
    const normalized = normalizeTryOnJob(response.data.job);
    const index = jobs.value.findIndex((job) => job._id === jobId);
    if (index === -1) {
      jobs.value.unshift(normalized);
    } else {
      jobs.value[index] = normalized;
    }
    return normalized;
  };

  const fetchJob = async (jobId: string) => {
    const response = await api.get(`/try-on/${jobId}`);
    const normalized = normalizeTryOnJob(response.data.job);
    const index = jobs.value.findIndex((job) => job._id === jobId);
    if (index === -1) {
      jobs.value.unshift(normalized);
    } else {
      jobs.value[index] = normalized;
    }
    return normalized;
  };

  return {
    jobs,
    loading,
    error,
    diagnostics,
    fetchJobs,
    fetchProjectJobs,
    fetchDiagnostics,
    uploadModelImage,
    createJob,
    deleteJob,
    retryJob,
    fetchJob
  };
});

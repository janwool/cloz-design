<template>
  <div class="try-on-studio">
    <aside class="sidebar">
      <div class="sidebar-header">
        <a href="/" class="logo">
          <span class="logo-text">Cloz</span>
          <span class="logo-dot"></span>
        </a>
      </div>

      <div class="plan-badge" :class="authStore.user?.subscription?.plan">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
          <path d="M6 0L7.854 3.756L12 4.583L9 7.644L9.708 12L6 9.956L2.292 12L3 7.644L0 4.583L4.146 3.756L6 0Z"/>
        </svg>
        {{ authStore.user?.subscription?.plan?.toUpperCase() }}
      </div>

      <nav class="sidebar-nav">
        <a href="/dashboard" class="nav-item">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="7" height="7"/>
            <rect x="14" y="3" width="7" height="7"/>
            <rect x="14" y="14" width="7" height="7"/>
            <rect x="3" y="14" width="7" height="7"/>
          </svg>
          Dashboard
        </a>
        <a href="/renders" class="nav-item">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="18" height="18" rx="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <path d="m21 15-5-5L5 21"/>
          </svg>
          Render Library
        </a>
        <a href="/try-on" class="nav-item active">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6 22v-4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
          AI Try-On
        </a>
        <a href="/mockups" class="nav-item">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="12 2 2 7 12 12 22 7 12 2"/>
            <polyline points="2 17 12 22 22 17"/>
            <polyline points="2 12 12 17 22 12"/>
          </svg>
          Mockups
        </a>
      </nav>
    </aside>

    <main class="main">
      <header class="topbar">
        <div>
          <h1>AI Try-On Studio</h1>
          <p>Select a saved render, upload a model photo, and run the first AI try-on pipeline for the project.</p>
        </div>
        <button class="btn-outline" :disabled="tryOnStore.loading" @click="refreshJobs">
          {{ tryOnStore.loading ? 'Refreshing...' : 'Refresh Jobs' }}
        </button>
      </header>

      <section class="workspace">
        <div class="panel form-panel">
          <div class="panel-head">
            <h2>Create Job</h2>
            <span>Project-bound render only</span>
          </div>

          <label class="field">
            <span>Project</span>
            <select v-model="selectedProjectId">
              <option value="">Select project</option>
              <option v-for="project in projectsWithRenders" :key="project._id" :value="project._id">
                {{ project.name }}
              </option>
            </select>
          </label>

          <label class="field">
            <span>Render</span>
            <select v-model="selectedRenderId" :disabled="!selectedProject">
              <option value="">Select render</option>
              <option v-for="render in selectedProjectRenders" :key="render.id" :value="render.id">
                {{ render.view || 'front' }} · {{ render.width }}x{{ render.height }} · {{ formatDate(render.createdAt) }}
              </option>
            </select>
          </label>

          <div v-if="selectedRender" class="preview-card">
            <img :src="selectedRender.thumbnail || selectedRender.url" :alt="selectedProject?.name || 'Selected render'" />
          </div>

          <label class="field">
            <span>Garment category</span>
            <select v-model="category">
              <option value="top">Top</option>
              <option value="outerwear">Outerwear</option>
              <option value="dress">Dress</option>
              <option value="bottom">Bottom</option>
            </select>
          </label>

          <label class="field">
            <span>Fit</span>
            <select v-model="fit">
              <option value="regular">Regular</option>
              <option value="slim">Slim</option>
              <option value="oversized">Oversized</option>
            </select>
          </label>

          <label class="field">
            <span>Model photo</span>
            <input type="file" accept="image/png,image/jpeg,image/webp" @change="handleFileChange" />
          </label>

          <div v-if="modelPreviewUrl" class="preview-card model-preview">
            <img :src="modelPreviewUrl" alt="Uploaded model preview" />
          </div>

          <button class="btn-primary submit-btn" :disabled="submitting || !canSubmit" @click="handleCreateJob">
            {{ submitting ? 'Creating...' : 'Create Try-On Job' }}
          </button>

          <p class="helper">
            The current build uses a mock provider so the full status flow can be verified before the real try-on model is connected.
          </p>
        </div>

        <div class="panel history-panel">
          <div class="diagnostics-card" v-if="tryOnStore.diagnostics">
            <div class="diagnostics-head">
              <h3>Provider Diagnostics</h3>
              <span :class="['diagnostics-state', tryOnStore.diagnostics.ready ? 'ready' : 'not-ready']">
                {{ tryOnStore.diagnostics.ready ? 'Ready' : 'Needs config' }}
              </span>
            </div>
            <p>
              Provider: <strong>{{ tryOnStore.diagnostics.provider }}</strong>
              <span v-if="tryOnStore.diagnostics.endpoint"> · Endpoint: {{ tryOnStore.diagnostics.endpoint }}</span>
            </p>
            <p v-if="typeof tryOnStore.diagnostics.authConfigured === 'boolean'">
              Auth configured: <strong>{{ tryOnStore.diagnostics.authConfigured ? 'Yes' : 'No' }}</strong>
            </p>
            <p v-if="tryOnStore.diagnostics.missing?.length" class="job-error">
              Missing: {{ tryOnStore.diagnostics.missing.join(', ') }}
            </p>
            <p v-if="lastFailedJob?.errorMessage" class="job-error">
              Latest error: {{ lastFailedJob.errorMessage }}
            </p>
          </div>

          <div class="panel-head">
            <h2>Job Queue</h2>
            <span>{{ filteredJobs.length }} jobs</span>
          </div>

          <div v-if="tryOnStore.loading" class="empty-state">
            <div class="spinner"></div>
            <span>Loading try-on jobs...</span>
          </div>

          <div v-else-if="!filteredJobs.length" class="empty-state">
            <h3>No try-on jobs yet</h3>
            <p>Create the first one from a saved render.</p>
          </div>

          <div v-else class="job-list">
            <article v-for="job in filteredJobs" :key="job._id" class="job-card">
              <div class="job-images">
                <img :src="job.garmentImageUrl" alt="Garment render" />
                <img :src="job.modelImageUrl" alt="Model source" />
              </div>
              <div class="job-copy">
                <div class="job-head">
                  <strong>{{ projectName(job.projectId) }}</strong>
                  <span class="status-badge" :class="job.status">{{ job.status }}</span>
                </div>
                <p>{{ labelCategory(job.category) }} · {{ job.fit || 'regular' }} fit</p>
                <p class="job-meta">Created {{ formatDate(job.createdAt) }}</p>
                <p v-if="job.prompt" class="job-prompt">{{ job.prompt }}</p>
                <p v-if="job.errorMessage" class="job-error">{{ job.errorMessage }}</p>
                <div v-if="job.resultImageUrl" class="result-preview">
                  <img :src="job.resultThumbnailUrl || job.resultImageUrl" alt="Try-on result" />
                </div>
                <div class="job-actions">
                  <a v-if="job.resultImageUrl" :href="job.resultImageUrl" target="_blank" rel="noreferrer" class="btn-primary btn-sm">Open Result</a>
                  <button v-if="job.status === 'failed' || job.status === 'completed'" class="btn-outline btn-sm" @click="handleRetry(job)">Retry</button>
                  <a :href="`/editor/${resolveProjectId(job.projectId)}`" class="btn-outline btn-sm">Open Project</a>
                  <button class="btn-danger btn-sm" @click="handleDelete(job)">Delete</button>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute } from '@/router/mpa-compat';
import { useAuthStore, useProjectStore, useTryOnStore } from '@stores';
import type { TryOnJob } from '@stores/tryOn';

const route = useRoute();
const authStore = useAuthStore();
const projectStore = useProjectStore();
const tryOnStore = useTryOnStore();

const selectedProjectId = ref('');
const selectedRenderId = ref('');
const category = ref<'top' | 'bottom' | 'dress' | 'outerwear'>('top');
const fit = ref<'slim' | 'regular' | 'oversized'>('regular');
const modelFile = ref<File | null>(null);
const modelPreviewUrl = ref('');
const submitting = ref(false);
let pollTimer: number | null = null;

const projectsWithRenders = computed(() => projectStore.projects.filter((project) => (project.renders?.length || 0) > 0));
const selectedProject = computed(() => projectsWithRenders.value.find((project) => project._id === selectedProjectId.value));
const selectedProjectRenders = computed(() => selectedProject.value?.renders || []);
const selectedRender = computed(() => selectedProjectRenders.value.find((render) => render.id === selectedRenderId.value));
const filteredJobs = computed(() => (
  selectedProjectId.value
    ? tryOnStore.jobs.filter((job) => resolveProjectId(job.projectId) === selectedProjectId.value)
    : tryOnStore.jobs
));
const lastFailedJob = computed(() => filteredJobs.value.find((job) => job.status === 'failed'));
const canSubmit = computed(() => Boolean(selectedProjectId.value && selectedRenderId.value && modelFile.value));

const applyQuerySelection = () => {
  if (typeof route.query.projectId === 'string') {
    selectedProjectId.value = route.query.projectId;
  }
  if (typeof route.query.renderId === 'string') {
    selectedRenderId.value = route.query.renderId;
  }
};

onMounted(async () => {
  await Promise.all([
    projectStore.fetchProjects(),
    tryOnStore.fetchJobs(),
    tryOnStore.fetchDiagnostics()
  ]);
  applyQuerySelection();
  startPolling();
});

onUnmounted(() => {
  stopPolling();
});

watch(() => route.query, () => {
  applyQuerySelection();
});

watch(selectedProjectId, (projectId) => {
  if (!projectId) {
    selectedRenderId.value = '';
    return;
  }

  const hasSelectedRender = selectedProjectRenders.value.some((render) => render.id === selectedRenderId.value);
  if (!hasSelectedRender) {
    selectedRenderId.value = selectedProjectRenders.value[0]?.id || '';
  }
});

watch(() => tryOnStore.jobs.map((job) => `${job._id}:${job.status}`).join('|'), () => {
  const hasActiveJobs = tryOnStore.jobs.some((job) => ['queued', 'processing'].includes(job.status));
  if (hasActiveJobs && !pollTimer) {
    startPolling();
    return;
  }
  if (!hasActiveJobs) {
    stopPolling();
  }
});

const handleFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0] || null;
  modelFile.value = file;
  modelPreviewUrl.value = file ? URL.createObjectURL(file) : '';
};

const handleCreateJob = async () => {
  if (!canSubmit.value || !selectedProjectId.value || !modelFile.value) return;

  submitting.value = true;
  try {
    const uploaded = await tryOnStore.uploadModelImage(modelFile.value);
    await tryOnStore.createJob(selectedProjectId.value, {
      sourceRenderId: selectedRenderId.value,
      modelImageUrl: uploaded.url,
      category: category.value,
      fit: fit.value
    });
    await refreshJobs();
    modelFile.value = null;
    modelPreviewUrl.value = '';
  } catch (error) {
    console.error('Failed to create try-on job:', error);
  } finally {
    submitting.value = false;
  }
};

const handleDelete = async (job: TryOnJob) => {
  const projectId = resolveProjectId(job.projectId);
  if (!projectId) return;
  if (!window.confirm('Delete this try-on job?')) return;
  await tryOnStore.deleteJob(projectId, job._id);
};

const handleRetry = async (job: TryOnJob) => {
  await tryOnStore.retryJob(job._id);
  await refreshJobs();
};

const refreshJobs = async () => {
  await Promise.all([
    tryOnStore.fetchJobs(),
    tryOnStore.fetchDiagnostics()
  ]);
};

const stopPolling = () => {
  if (pollTimer) {
    window.clearInterval(pollTimer);
    pollTimer = null;
  }
};

const startPolling = () => {
  stopPolling();
  pollTimer = window.setInterval(() => {
    const hasActiveJobs = tryOnStore.jobs.some((job) => ['queued', 'processing'].includes(job.status));
    if (hasActiveJobs) {
      refreshJobs().catch((error) => {
        console.error('Failed to refresh try-on jobs:', error);
      });
    }
  }, 4000);
};

const resolveProjectId = (project: TryOnJob['projectId']) => typeof project === 'string' ? project : project?._id || '';
const projectName = (project: TryOnJob['projectId']) => typeof project === 'string'
  ? projectStore.projects.find((item) => item._id === project)?.name || 'Unknown project'
  : project?.name || 'Unknown project';

const labelCategory = (value: string) => ({
  top: 'Top',
  bottom: 'Bottom',
  dress: 'Dress',
  outerwear: 'Outerwear'
}[value] || value);

const formatDate = (value: string) => new Date(value).toLocaleDateString('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric'
});
</script>

<style scoped>
.try-on-studio {
  display: flex;
  min-height: 100vh;
  background: var(--bg);
}

.sidebar {
  width: 240px;
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  background: var(--surface);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 20px 20px 16px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 2px;
}

.logo-text {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 26px;
  color: var(--dark);
}

.logo-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
}

.plan-badge {
  margin: 4px 20px 8px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 12px;
  background: var(--accent-light);
  color: var(--dark);
  font-size: 11px;
  font-weight: 700;
  border-radius: 999px;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  padding: 8px;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  color: var(--muted);
  border-radius: 14px;
}

.nav-item.active,
.nav-item:hover {
  background: rgba(10, 10, 10, 0.04);
  color: var(--dark);
}

.main {
  margin-left: 240px;
  width: calc(100% - 240px);
  padding: 36px;
}

.topbar h1 {
  margin: 0;
  font-size: 34px;
}

.topbar p {
  margin: 8px 0 0;
  color: var(--muted);
  max-width: 720px;
}

.workspace {
  display: grid;
  grid-template-columns: minmax(320px, 420px) minmax(420px, 1fr);
  gap: 24px;
  margin-top: 28px;
}

.panel {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 24px;
  padding: 24px;
}

.panel-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.diagnostics-card {
  margin-bottom: 18px;
  padding: 16px;
  border-radius: 18px;
  border: 1px solid var(--border);
  background: linear-gradient(180deg, rgba(10, 10, 10, 0.02) 0%, rgba(10, 10, 10, 0.01) 100%);
}

.diagnostics-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.diagnostics-head h3 {
  margin: 0;
  font-size: 16px;
}

.diagnostics-state {
  border-radius: 999px;
  padding: 5px 10px;
  font-size: 12px;
  font-weight: 700;
}

.diagnostics-state.ready {
  background: #f5f5f5;
  color: #737373;
}

.diagnostics-state.not-ready {
  background: #f5f5f5;
  color: #737373;
}

.panel-head h2 {
  margin: 0;
  font-size: 22px;
}

.panel-head span {
  color: var(--muted);
  font-size: 13px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.field span {
  font-size: 13px;
  font-weight: 700;
  color: var(--dark);
}

.field select,
.field input {
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 12px 14px;
  background: #fff;
}

.preview-card {
  overflow: hidden;
  border-radius: 20px;
  border: 1px solid var(--border);
  background: linear-gradient(180deg, #fafafa 0%, #f5f5f5 100%);
  margin-bottom: 16px;
}

.preview-card img {
  width: 100%;
  display: block;
  aspect-ratio: 1 / 1;
  object-fit: cover;
}

.model-preview img {
  aspect-ratio: 4 / 5;
}

.submit-btn {
  width: 100%;
}

.helper {
  margin: 12px 0 0;
  color: var(--muted);
  font-size: 13px;
}

.empty-state {
  min-height: 240px;
  display: grid;
  place-items: center;
  text-align: center;
  color: var(--muted);
}

.spinner {
  width: 28px;
  height: 28px;
  border-radius: 999px;
  border: 3px solid rgba(10, 10, 10, 0.06);
  border-top-color: var(--accent);
  animation: spin 0.8s linear infinite;
}

.job-list {
  display: grid;
  gap: 16px;
}

.job-card {
  display: grid;
  grid-template-columns: 160px 1fr;
  gap: 16px;
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: 18px;
  background: #fff;
}

.job-images {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.job-images img {
  width: 100%;
  aspect-ratio: 1 / 1.2;
  object-fit: cover;
  border-radius: 12px;
  background: #fafafa;
}

.job-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.job-copy p {
  margin: 8px 0 0;
  color: var(--muted);
}

.job-meta {
  font-size: 13px;
}

.job-prompt {
  font-size: 13px;
  line-height: 1.5;
  color: var(--dark);
}

.job-error {
  color: #737373;
  font-size: 13px;
}

.job-actions {
  display: flex;
  gap: 10px;
  margin-top: 14px;
}

.result-preview {
  margin-top: 14px;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid var(--border);
}

.result-preview img {
  width: 100%;
  display: block;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  background: #fafafa;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 92px;
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  text-transform: capitalize;
}

.status-badge.queued {
  background: #f5f5f5;
  color: #737373;
}

.status-badge.processing {
  background: #f5f5f5;
  color: #737373;
}

.status-badge.completed {
  background: #f5f5f5;
  color: #737373;
}

.status-badge.failed {
  background: #f5f5f5;
  color: #737373;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 1100px) {
  .workspace {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 900px) {
  .sidebar {
    display: none;
  }

  .main {
    margin-left: 0;
    width: 100%;
    padding: 20px;
  }
}

@media (max-width: 640px) {
  .job-card {
    grid-template-columns: 1fr;
  }

  .job-actions {
    flex-direction: column;
  }
}
</style>

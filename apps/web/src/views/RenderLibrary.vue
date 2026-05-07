<template>
  <div class="render-library">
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
        <a href="/renders" class="nav-item active">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="18" height="18" rx="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <path d="m21 15-5-5L5 21"/>
          </svg>
          Render Library
        </a>
        <a href="/try-on" class="nav-item">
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
        <a href="/settings" class="nav-item">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
          </svg>
          Settings
        </a>
      </nav>
    </aside>

    <main class="main">
      <header class="topbar">
        <div>
          <h1>Render Library</h1>
          <p>All browser-rendered project images saved to S3 for download and future try-on workflows.</p>
        </div>
        <a href="/dashboard" class="btn-outline">Back to Dashboard</a>
      </header>

      <section class="summary-grid">
        <div class="summary-card">
          <span>Total renders</span>
          <strong>{{ filteredEntries.length }}</strong>
        </div>
        <div class="summary-card">
          <span>Projects with renders</span>
          <strong>{{ projectCountWithRenders }}</strong>
        </div>
        <div class="summary-card">
          <span>Latest render</span>
          <strong>{{ latestRenderLabel }}</strong>
        </div>
      </section>

      <section v-if="renderEntries.length" class="filters-bar">
        <label class="filter-field">
          <span>Project</span>
          <select v-model="selectedProjectId">
            <option value="">All projects</option>
            <option v-for="project in projectsWithRenders" :key="project._id" :value="project._id">{{ project.name }}</option>
          </select>
        </label>
        <label class="filter-field">
          <span>View</span>
          <select v-model="selectedView">
            <option value="">All views</option>
            <option v-for="view in availableViews" :key="view" :value="view">{{ view }}</option>
          </select>
        </label>
      </section>

      <section v-if="projectStore.loading" class="empty-state">
        <div class="spinner"></div>
        <span>Loading render library...</span>
      </section>

      <section v-else-if="!renderEntries.length" class="empty-state">
        <h2>No renders yet</h2>
        <p>Open any project in the editor, run Render, and the saved image will appear here.</p>
        <a href="/dashboard" class="btn-primary">Open Projects</a>
      </section>

      <section v-else-if="!filteredEntries.length" class="empty-state">
        <h2>No matching renders</h2>
        <p>Try a different project or view filter.</p>
      </section>

      <section v-else class="render-grid">
        <article v-for="entry in filteredEntries" :key="entry.render.id" class="render-card">
          <a :href="entry.render.url" target="_blank" rel="noreferrer" class="render-image-link">
            <img :src="entry.render.thumbnail || entry.render.url" :alt="entry.project.name" />
          </a>

          <div class="render-copy">
            <div class="render-copy-head">
              <div>
                <h3>{{ entry.project.name }}</h3>
                <p>{{ entry.project.templateId?.name || 'Unknown Mockup' }}</p>
              </div>
              <span class="render-tag">{{ entry.render.format.toUpperCase() }}</span>
            </div>

            <div class="render-meta">
              <span>{{ entry.render.width }} × {{ entry.render.height }}</span>
              <span>{{ entry.render.view || 'front' }}</span>
              <span>{{ formatDate(entry.render.createdAt) }}</span>
            </div>

            <div class="render-actions">
              <a :href="entry.render.url" class="btn-outline btn-sm" target="_blank" rel="noreferrer">Download</a>
              <a :href="buildTryOnLink(entry.project._id, entry.render.id)" class="btn-outline btn-sm">Try On</a>
              <a :href="`/editor/${entry.project._id}`" class="btn-primary btn-sm">Open Project</a>
              <button class="btn-danger btn-sm" :disabled="deletingRenderId === entry.render.id" @click="handleDeleteRender(entry.project._id, entry.render.id)">
                {{ deletingRenderId === entry.render.id ? 'Deleting...' : 'Delete' }}
              </button>
            </div>
          </div>
        </article>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useAuthStore, useProjectStore } from '@stores';

const authStore = useAuthStore();
const projectStore = useProjectStore();
const selectedProjectId = ref('');
const selectedView = ref('');
const deletingRenderId = ref('');

const renderEntries = computed(() => (
  projectStore.projects || []
).flatMap((project) => (
  project.renders || []
).map((render) => ({ project, render })))
  .sort((a, b) => new Date(b.render.createdAt).getTime() - new Date(a.render.createdAt).getTime()));

const projectsWithRenders = computed(() => (
  projectStore.projects || []
).filter((project) => (project.renders?.length || 0) > 0));

const availableViews = computed(() => Array.from(new Set(
  renderEntries.value
    .map((entry) => entry.render.view || 'front')
    .filter(Boolean)
)));

const filteredEntries = computed(() => renderEntries.value.filter((entry) => {
  if (selectedProjectId.value && entry.project._id !== selectedProjectId.value) return false;
  if (selectedView.value && (entry.render.view || 'front') !== selectedView.value) return false;
  return true;
}));

const projectCountWithRenders = computed(() => (
  projectStore.projects || []
).filter((project) => (project.renders?.length || 0) > 0).length);

const latestRenderLabel = computed(() => {
  const latest = renderEntries.value[0];
  return latest ? formatDate(latest.render.createdAt) : 'None';
});

onMounted(() => {
  projectStore.fetchProjects();
});

const formatDate = (value: string) => new Date(value).toLocaleDateString('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric'
});

const buildTryOnLink = (projectId: string, renderId: string) => ({
  path: '/try-on',
  query: { projectId, renderId }
});

const handleDeleteRender = async (projectId: string, renderId: string) => {
  if (!window.confirm('Delete this render from the library?')) return;
  deletingRenderId.value = renderId;
  try {
    await projectStore.deleteRender(projectId, renderId);
  } catch (error) {
    console.error('Failed to delete render:', error);
  } finally {
    deletingRenderId.value = '';
  }
};
</script>

<style scoped>
.render-library {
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
  color: var(--accent);
  font-size: 12px;
  font-weight: 600;
  border-radius: 100px;
  width: fit-content;
}

.plan-badge.pro {
  background: #f5f5f5;
  color: #737373;
}

.plan-badge.business {
  background: #f5f5f5;
  color: #737373;
}

.sidebar-nav {
  flex: 1;
  padding: 12px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
  transition: all 0.2s;
  margin-bottom: 4px;
}

.nav-item:hover,
.nav-item.active {
  background: var(--accent-light);
  color: var(--accent);
}

.main {
  flex: 1;
  margin-left: 240px;
  padding: 32px;
}

.topbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 28px;
}

.topbar h1 {
  margin: 0 0 8px;
  font-size: 28px;
}

.topbar p {
  margin: 0;
  max-width: 720px;
  color: var(--text-secondary);
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  margin-bottom: 28px;
}

.filters-bar {
  display: flex;
  gap: 14px;
  margin-bottom: 24px;
}

.filter-field {
  min-width: 220px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.filter-field span {
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.filter-field select {
  height: 44px;
  padding: 0 12px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--surface);
}

.summary-card {
  padding: 20px;
  border: 1px solid var(--border);
  border-radius: 18px;
  background: var(--surface);
}

.summary-card span {
  display: block;
  margin-bottom: 8px;
  color: var(--text-secondary);
  font-size: 13px;
}

.summary-card strong {
  font-size: 28px;
  color: var(--dark);
}

.render-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
}

.render-card {
  border: 1px solid var(--border);
  border-radius: 20px;
  overflow: hidden;
  background: var(--surface);
}

.render-image-link {
  display: block;
  background: #e7e5e4;
}

.render-image-link img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  display: block;
}

.render-copy {
  padding: 16px;
}

.render-copy-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 10px;
}

.render-copy-head h3 {
  margin: 0 0 4px;
  font-size: 16px;
}

.render-copy-head p {
  margin: 0;
  color: var(--text-secondary);
  font-size: 13px;
}

.render-tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  border-radius: 999px;
  background: #f5f5f5;
  color: #737373;
  font-size: 11px;
  font-weight: 700;
}

.render-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  color: var(--text-secondary);
  font-size: 12px;
  margin-bottom: 14px;
}

.render-actions {
  display: flex;
  gap: 10px;
}

.btn-primary,
.btn-outline,
.btn-danger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 14px;
  border-radius: 12px;
  font-weight: 600;
}

.btn-primary {
  background: var(--accent);
  color: white;
}

.btn-outline {
  border: 1px solid var(--border);
  color: var(--text-primary);
  background: var(--surface);
}

.btn-danger {
  border: 1px solid rgba(239, 68, 68, 0.2);
  color: #b91c1c;
  background: rgba(239, 68, 68, 0.08);
}

.btn-sm {
  padding: 8px 12px;
  font-size: 13px;
}

.empty-state {
  min-height: 360px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  text-align: center;
  border: 1px dashed var(--border);
  border-radius: 20px;
  background: var(--surface);
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid rgba(14, 165, 233, 0.2);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 1100px) {
  .render-grid,
  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 840px) {
  .sidebar {
    display: none;
  }

  .main {
    margin-left: 0;
    padding: 20px;
  }

  .topbar {
    flex-direction: column;
  }

  .render-grid,
  .summary-grid {
    grid-template-columns: 1fr;
  }

  .filters-bar {
    flex-direction: column;
  }
}
</style>

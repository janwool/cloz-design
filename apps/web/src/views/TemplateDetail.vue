<template>
  <div class="template-detail">
    <nav class="nav">
      <div class="nav-inner">
        <router-link to="/" class="nav-logo">
          Cloz<span class="dot"></span>
        </router-link>
        <ul class="nav-links">
          <li><router-link to="/templates">Templates</router-link></li>
          <li><router-link to="/pricing">Pricing</router-link></li>
        </ul>
        <div class="nav-actions">
          <template v-if="authStore.isAuthenticated">
            <router-link to="/dashboard" class="btn-ghost">Dashboard</router-link>
          </template>
          <template v-else>
            <router-link to="/auth" class="btn-ghost">Log In</router-link>
            <router-link to="/auth?signup=true" class="btn-primary">Get Started</router-link>
          </template>
        </div>
      </div>
    </nav>

    <main class="main">
      <div v-if="templateStore.loading" class="loading-state">
        <div class="spinner"></div>
        <span>Loading template...</span>
      </div>

      <div v-else-if="templateStore.currentTemplate" class="template-content">
        <div class="template-preview">
          <div class="preview-main">
            <img :src="templateStore.currentTemplate.thumbnail" :alt="templateStore.currentTemplate.name" />
          </div>
          <div class="preview-thumbnails">
            <div
              v-for="(image, index) in templateStore.currentTemplate.images"
              :key="index"
              class="thumbnail"
              :class="{ active: selectedImage === index }"
              @click="selectedImage = index"
            >
              <img :src="image" :alt="`${templateStore.currentTemplate.name} view ${index + 1}`" />
            </div>
          </div>
        </div>

        <div class="template-info">
          <div class="info-header">
            <div class="badges">
              <span class="badge category">{{ templateStore.currentTemplate.category }}</span>
              <span v-if="templateStore.currentTemplate.isPro" class="badge pro">PRO</span>
              <span v-if="templateStore.currentTemplate.isNew" class="badge new">NEW</span>
            </div>
            <h1>{{ templateStore.currentTemplate.name }}</h1>
            <p class="description">{{ templateStore.currentTemplate.description }}</p>
          </div>

          <div class="info-stats">
            <div class="stat">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
              <span>{{ templateStore.currentTemplate.rating.toFixed(1) }} rating</span>
            </div>
            <div class="stat">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              <span>{{ formatNumber(templateStore.currentTemplate.downloads) }} downloads</span>
            </div>
          </div>

          <div class="info-tags">
            <span v-for="tag in templateStore.currentTemplate.tags" :key="tag" class="tag">
              {{ tag }}
            </span>
          </div>

          <div class="info-actions">
            <button
              v-if="templateStore.currentTemplate.isPro && !authStore.isPro && !authStore.isBusiness"
              class="btn-pro"
              @click="router.push('/pricing')"
            >
              Upgrade to Pro
            </button>
            <button
              v-else
              class="btn-primary btn-lg"
              @click="createProject"
              :disabled="creating"
            >
              <span v-if="creating" class="spinner"></span>
              <span v-else>Use This Template</span>
            </button>
          </div>
        </div>
      </div>

      <div v-else class="error-state">
        <p>Template not found</p>
        <router-link to="/templates" class="btn-primary">Browse Templates</router-link>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useTemplateStore, useProjectStore, useAuthStore } from '@stores';

const route = useRoute();
const router = useRouter();
const templateStore = useTemplateStore();
const projectStore = useProjectStore();
const authStore = useAuthStore();

const selectedImage = ref(0);
const creating = ref(false);

onMounted(() => {
  const slug = route.params.slug as string;
  templateStore.fetchTemplate(slug);
});

const createProject = async () => {
  if (!authStore.isAuthenticated) {
    router.push({
      path: '/auth',
      query: { redirect: route.fullPath, signup: 'true' }
    });
    return;
  }

  creating.value = true;
  try {
    const project = await projectStore.createProject(
      templateStore.currentTemplate!._id,
      `${templateStore.currentTemplate!.name} Project`
    );
    router.push(`/editor/${project._id}`);
  } catch (err) {
    console.error('Failed to create project:', err);
  } finally {
    creating.value = false;
  }
};

const formatNumber = (num: number) => {
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k';
  }
  return num.toString();
};
</script>

<style scoped>
.template-detail {
  min-height: 100vh;
  background: var(--bg);
}

.nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: var(--nav-height);
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--border-light);
  z-index: 1000;
}

.nav-inner {
  max-width: var(--max-w);
  margin: 0 auto;
  padding: 0 32px;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.nav-logo {
  display: flex;
  align-items: baseline;
  gap: 2px;
  font-family: var(--font-display);
  font-size: 26px;
  font-weight: 600;
  color: var(--dark);
}

.nav-logo .dot {
  width: 6px;
  height: 6px;
  background: var(--accent);
  border-radius: 50%;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 36px;
  list-style: none;
}

.nav-links a {
  font-size: 14.5px;
  font-weight: 450;
  color: var(--text-secondary);
  transition: color 0.2s;
}

.nav-links a:hover {
  color: var(--text);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.main {
  padding-top: var(--nav-height);
  min-height: 100vh;
}

.loading-state,
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - var(--nav-height));
  text-align: center;
}

.error-state p {
  font-size: 18px;
  color: var(--text-secondary);
  margin-bottom: 24px;
}

.template-content {
  max-width: var(--max-w);
  margin: 0 auto;
  padding: 48px 32px;
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 64px;
}

.template-preview {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.preview-main {
  aspect-ratio: 1;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.preview-main img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-thumbnails {
  display: flex;
  gap: 12px;
}

.thumbnail {
  width: 80px;
  height: 80px;
  border: 2px solid var(--border);
  border-radius: var(--radius-sm);
  overflow: hidden;
  cursor: pointer;
  transition: border-color 0.2s;
}

.thumbnail.active,
.thumbnail:hover {
  border-color: var(--accent);
}

.thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.template-info {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.info-header .badges {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.badge {
  padding: 4px 12px;
  font-size: 12px;
  font-weight: 600;
  border-radius: 100px;
  text-transform: uppercase;
}

.badge.category {
  background: var(--bg-warm);
  color: var(--text-secondary);
}

.badge.pro {
  background: #fef3c7;
  color: #d97706;
}

.badge.new {
  background: var(--accent);
  color: #fff;
}

.info-header h1 {
  font-family: var(--font-display);
  font-size: 40px;
  font-weight: 600;
  color: var(--dark);
  margin-bottom: 12px;
}

.info-header .description {
  font-size: 16px;
  color: var(--text-secondary);
  line-height: 1.6;
}

.info-stats {
  display: flex;
  gap: 24px;
  padding: 24px 0;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
}

.stat {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--text-secondary);
}

.stat svg {
  color: var(--accent);
}

.info-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  padding: 6px 12px;
  font-size: 13px;
  color: var(--text-secondary);
  background: var(--bg-warm);
  border-radius: var(--radius-sm);
}

.info-actions {
  margin-top: auto;
}

.btn-pro {
  width: 100%;
  padding: 16px 24px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  color: #fff;
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.btn-pro:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(245, 158, 11, 0.3);
}

.btn-lg {
  width: 100%;
  padding: 16px 24px;
  font-size: 16px;
}

@media (max-width: 1024px) {
  .template-content {
    grid-template-columns: 1fr;
    gap: 48px;
  }

  .template-preview {
    order: -1;
  }
}

@media (max-width: 640px) {
  .info-header h1 {
    font-size: 28px;
  }

  .preview-thumbnails {
    overflow-x: auto;
  }
}
</style>

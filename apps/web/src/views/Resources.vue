<template>
  <div class="resources-page">
    <PublicHeader>
      <template #actions-prefix>
        <div class="search-wrapper">
          <svg class="search-icon" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            v-model="searchQuery"
            type="text"
            class="search-input"
            placeholder="Search templates..."
            @input="handleSearch"
          />
        </div>
      </template>
    </PublicHeader>

    <section class="seo-hero">
      <div class="seo-hero-inner">
        <div class="seo-copy">
          <nav class="seo-breadcrumb">
            <a href="/">Home</a>
            <svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" /></svg>
            <span>{{ currentCategory?.name || 'Resources' }}</span>
          </nav>
          <h1>{{ heroTitle }}</h1>
          <p>{{ heroDescription }}</p>
          <div class="seo-stats">
            <div class="seo-stat">
              <strong>{{ templateStore.pagination.total || templateStore.templates.length }}</strong>
              <span>Templates</span>
            </div>
            <div class="seo-stat">
              <strong>{{ categories.length }}</strong>
              <span>Categories</span>
            </div>
            <div class="seo-stat">
              <strong>{{ svgTemplateCount }}</strong>
              <span>SVG ready</span>
            </div>
          </div>
        </div>
        <div v-if="heroImage" class="seo-media">
          <img :src="heroImage" :alt="heroTitle" />
        </div>
      </div>
    </section>

    <main class="main-container">
      <aside class="sidebar" aria-labelledby="resource-category-heading">
        <nav class="category-nav" aria-label="Resource categories">
          <h2 id="resource-category-heading" class="sidebar-title">Categories</h2>
          <button
            class="category-item"
            :class="{ active: selectedCategory === '' }"
            type="button"
            @click="selectCategory('')"
          >
            <span class="category-icon">
              <svg viewBox="0 0 24 24"><path d="M3 7h18M6 12h12M10 17h4" /></svg>
            </span>
            <span class="category-info">
              <span class="category-name">All Templates</span>
              <span class="category-count">{{ totalTemplateCount }}</span>
            </span>
          </button>
          <button
            v-for="category in categories"
            :key="category.slug"
            class="category-item"
            :class="{ active: selectedCategory === category.slug }"
            type="button"
            @click="selectCategory(category.slug)"
          >
            <span class="category-icon">
              <img v-if="category.icon" :src="category.icon" alt="" />
              <svg v-else viewBox="0 0 24 24"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /></svg>
            </span>
            <span class="category-info">
              <span class="category-name">{{ category.name }}</span>
              <span class="category-count">{{ category.templateCount || 0 }}</span>
            </span>
          </button>
        </nav>
      </aside>

      <section class="content-area">
        <div class="content-header">
          <h2>
            {{ currentCategory?.name || 'All Templates' }}
            <span>{{ templateStore.pagination.total || templateStore.templates.length }} results</span>
          </h2>
          <div class="sort-wrapper">
            <label for="resource-sort">Sort by</label>
            <select id="resource-sort" v-model="sortBy" @change="fetchTemplates()">
              <option value="sortOrder">Featured</option>
              <option value="downloads">Most Popular</option>
              <option value="createdAt">Newest</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        <div v-if="templateStore.loading" class="loading-state">
          <div class="spinner"></div>
          <span>Loading templates...</span>
        </div>

        <div v-else-if="!templateStore.templates.length" class="empty-state">
          <h3>No templates found</h3>
          <p>Try another search term or category.</p>
        </div>

        <ol v-else class="template-grid" aria-label="Template resources">
          <li
            v-for="(template, index) in templateStore.templates"
            :key="template._id"
            class="template-grid-item"
          >
            <article class="template-card" :style="{ animationDelay: `${index * 0.04}s` }">
              <a :href="`/resource-detail/${template.slug}`" class="template-card-link">
                <div class="template-preview">
                  <img :src="template.thumbnail" :alt="`${getTemplateDisplayName(template)} preview`" />
                  <span v-if="template.isNew || template.isNewTemplate" class="template-badge new">New</span>
                  <span v-else-if="template.isPro" class="template-badge pro">Pro</span>
                </div>
                <div class="template-info">
                  <h3>{{ getTemplateDisplayName(template) }}</h3>
                  <div class="template-meta">
                    <span>
                      <svg viewBox="0 0 24 24"><path d="M7 7h10v10H7z" /><path d="M3 3h18v18H3z" /></svg>
                      {{ getCategoryName(template.category) }}
                    </span>
                    <span>{{ getTemplateFormats(template) }}</span>
                  </div>
                </div>
              </a>
            </article>
          </li>
        </ol>

        <div v-if="templateStore.pagination.pages > 1" class="pagination">
          <button :disabled="templateStore.pagination.page === 1" @click="fetchTemplates(templateStore.pagination.page - 1)">
            Previous
          </button>
          <span>Page {{ templateStore.pagination.page }} of {{ templateStore.pagination.pages }}</span>
          <button :disabled="templateStore.pagination.page === templateStore.pagination.pages" @click="fetchTemplates(templateStore.pagination.page + 1)">
            Next
          </button>
        </div>
      </section>
    </main>

    <PublicFooter />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import PublicFooter from '@components/PublicFooter.vue';
import PublicHeader from '@components/PublicHeader.vue';
import { useTemplateStore } from '@stores';
import { api } from '@utils/api';
import { resolveMediaUrl } from '@utils/media';
import { applySeo, buildCanonicalUrl, getSiteUrl, setStructuredData } from '@utils/seo';
import type { Template } from '@stores/template';

interface CategoryItem {
  _id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  thumbnail: string;
  seo?: {
    title?: string;
    description?: string;
    image?: string;
    keywords?: string[];
  };
  templateCount: number;
}

const templateStore = useTemplateStore();
const searchQuery = ref('');
const selectedCategory = ref('');
const sortBy = ref('sortOrder');
const categories = ref<CategoryItem[]>([]);
let searchTimer = 0;

const currentCategory = computed(() => categories.value.find((category) => category.slug === selectedCategory.value) || null);
const heroTitle = computed(() => currentCategory.value?.seo?.title || 'CLO3D template resources and downloadable garment files');
const heroDescription = computed(() => currentCategory.value?.seo?.description || 'Browse reusable CLO3D templates, SVG patterns, documentation, and garment resource files for digital fashion workflows.');
const heroImage = computed(() => resolveMediaUrl(currentCategory.value?.seo?.image || currentCategory.value?.thumbnail || ''));
const totalTemplateCount = computed(() => categories.value.reduce((sum, category) => sum + (category.templateCount || 0), 0));
const svgTemplateCount = computed(() => templateStore.templates.filter((template) => Boolean(template.pattern2D?.svg)).length);
const canonicalPath = computed(() => selectedCategory.value ? `/resources?category=${encodeURIComponent(selectedCategory.value)}` : '/resources');

const syncMeta = () => {
  const canonical = buildCanonicalUrl(canonicalPath.value);
  applySeo({
    title: `${heroTitle.value} | Cloz Design`,
    description: heroDescription.value,
    keywords: currentCategory.value?.seo?.keywords || ['clo3d templates', 'clo3d resources', 'svg garment pattern', 'digital fashion resources'],
    canonical,
    image: heroImage.value,
    type: 'website'
  });

  setStructuredData('resources-template-list-schema', [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: heroTitle.value,
      description: heroDescription.value,
      url: canonical
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'CLO3D template resources',
      numberOfItems: templateStore.pagination.total || templateStore.templates.length,
      itemListElement: templateStore.templates.map((template, index) => ({
        '@type': 'ListItem',
        position: ((templateStore.pagination.page || 1) - 1) * (templateStore.pagination.limit || 20) + index + 1,
        url: `${getSiteUrl()}/resource-detail/${template.slug}`,
        name: getTemplateDisplayName(template)
      }))
    }
  ]);
};

const fetchCategories = async () => {
  const response = await api.get('/categories');
  categories.value = (response.data.categories || []).map((category: CategoryItem) => ({
    ...category,
    icon: resolveMediaUrl(category.icon),
    thumbnail: resolveMediaUrl(category.thumbnail),
    seo: {
      ...category.seo,
      image: resolveMediaUrl(category.seo?.image || '')
    }
  }));
};

const fetchTemplates = async (page = 1) => {
  await templateStore.fetchTemplates({
    page,
    limit: 20,
    search: searchQuery.value || undefined,
    category: selectedCategory.value || undefined,
    sortBy: sortBy.value,
    order: ['downloads', 'createdAt', 'rating'].includes(sortBy.value) ? 'desc' : 'asc'
  });
  syncMeta();
};

const handleSearch = () => {
  window.clearTimeout(searchTimer);
  searchTimer = window.setTimeout(() => fetchTemplates(), 220);
};

const selectCategory = (slug: string) => {
  selectedCategory.value = slug;
  fetchTemplates();
};

const getCategoryName = (slug: string) => categories.value.find((category) => category.slug === slug)?.name || slug || 'Template';

const getTemplateDisplayName = (template: Template) => template.seo?.title?.trim() || template.name;

const getTemplateFormats = (template: Template) => {
  const formats = [
    template.pattern2D?.svg ? 'SVG' : null,
    template.mdContent ? 'MD' : null,
    template.model3D?.glb ? 'GLB' : null,
    template.model3D?.obj ? 'OBJ' : null
  ].filter(Boolean);
  return formats.length ? formats.join(' + ') : 'Template';
};

watch(
  () => [heroTitle.value, heroDescription.value, templateStore.pagination.total, templateStore.templates.length],
  syncMeta
);

onMounted(async () => {
  await fetchCategories();
  await fetchTemplates();
});
</script>

<style scoped>
.resources-page {
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
}

.search-wrapper {
  position: relative;
  width: 280px;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  width: 16px;
  height: 16px;
  transform: translateY(-50%);
  stroke: var(--text-muted);
  stroke-width: 2;
  fill: none;
  pointer-events: none;
}

.search-input {
  width: 100%;
  height: 40px;
  padding: 0 14px 0 38px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid var(--border);
  border-radius: 999px;
  font-size: 13.5px;
  color: var(--text);
}

.search-input:focus,
.sort-wrapper select:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-glow);
}

.seo-hero {
  position: relative;
  overflow: hidden;
  padding: 32px 28px 42px;
  border-bottom: 1px solid var(--border-light);
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.94) 0%, rgba(247, 247, 245, 0.9) 100%);
}

.seo-hero-inner {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 40px;
  align-items: center;
  max-width: 1400px;
  margin: 0 auto;
}

.seo-breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  color: var(--text-muted);
  font-size: 13px;
}

.seo-breadcrumb a {
  color: inherit;
  text-decoration: none;
}

.seo-breadcrumb svg,
.template-meta svg,
.category-icon svg {
  width: 14px;
  height: 14px;
  stroke: currentColor;
  stroke-width: 1.8;
  fill: none;
}

.seo-copy h1 {
  max-width: 820px;
  margin: 0 0 16px;
  color: var(--dark);
  font-family: var(--font-display);
  font-size: clamp(38px, 4.8vw, 64px);
  font-weight: 500;
  line-height: 1.02;
  letter-spacing: -0.035em;
}

.seo-copy p {
  max-width: 720px;
  margin: 0 0 18px;
  color: var(--text-secondary);
  font-size: 17px;
  line-height: 1.7;
}

.seo-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.seo-stat {
  display: grid;
  gap: 2px;
  min-width: 112px;
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.78);
}

.seo-stat strong {
  color: var(--dark);
  font-size: 22px;
  line-height: 1;
}

.seo-stat span {
  color: var(--text-muted);
  font-size: 12px;
}

.seo-media {
  justify-self: end;
  width: min(320px, 100%);
  aspect-ratio: 4 / 5;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.7);
  border-radius: 30px;
  background: var(--bg-warm);
  box-shadow: var(--shadow-xl);
}

.seo-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.main-container {
  display: flex;
  gap: 28px;
  max-width: 1400px;
  min-height: calc(100vh - var(--nav-height) - 260px);
  margin: 0 auto;
  padding: 32px 28px 64px;
}

.sidebar {
  flex: 0 0 280px;
}

.category-nav {
  position: sticky;
  top: calc(var(--nav-height) + 24px);
  display: grid;
  gap: 6px;
  padding: 18px;
  border: 1px solid rgba(10, 10, 10, 0.08);
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.86);
  box-shadow: 0 18px 44px rgba(10, 10, 10, 0.04);
  backdrop-filter: blur(16px);
}

.sidebar-title {
  margin: 0 0 8px;
  padding: 0 6px;
  color: var(--text-muted);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.category-item {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 52px;
  padding: 8px 10px;
  border: 1px solid transparent;
  border-radius: 16px;
  background: transparent;
  color: var(--text-secondary);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.category-item:hover {
  border-color: var(--border);
  background: rgba(250, 250, 250, 0.9);
  color: var(--text);
}

.category-item.active {
  border-color: rgba(10, 10, 10, 0.12);
  background: var(--dark);
  color: #fff;
  box-shadow: 0 14px 28px rgba(10, 10, 10, 0.12);
}

.category-icon {
  flex: 0 0 auto;
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 12px;
  background: var(--bg-warm);
}

.category-icon img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.category-info {
  min-width: 0;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.category-name {
  min-width: 0;
  overflow: hidden;
  font-size: 14px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.category-count {
  flex: 0 0 auto;
  min-width: 28px;
  padding: 3px 8px;
  border-radius: 999px;
  background: rgba(10, 10, 10, 0.05);
  color: var(--text-muted);
  font-size: 11px;
  font-weight: 700;
  text-align: center;
}

.category-item.active .category-count {
  background: rgba(255, 255, 255, 0.16);
  color: rgba(255, 255, 255, 0.72);
}

.content-area {
  flex: 1;
  min-width: 0;
}

.content-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 22px;
}

.content-header h2 {
  margin: 0;
  color: var(--dark);
  font-size: 20px;
  font-weight: 600;
}

.content-header h2 span {
  margin-left: 8px;
  color: var(--text-muted);
  font-size: 14px;
  font-weight: 400;
}

.sort-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}

.sort-wrapper label {
  color: var(--text-muted);
  font-size: 13px;
}

.sort-wrapper select {
  min-height: 40px;
  padding: 8px 36px 8px 14px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface);
  color: var(--text);
  font-size: 13px;
}

.loading-state,
.empty-state {
  min-height: 340px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  border: 1px solid var(--border-light);
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.72);
  color: var(--text-secondary);
  text-align: center;
}

.spinner {
  width: 28px;
  height: 28px;
  border: 3px solid var(--border);
  border-top-color: var(--accent);
  border-radius: 999px;
  animation: spin 0.8s linear infinite;
}

.template-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 24px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.template-grid-item {
  min-width: 0;
}

.template-card {
  height: 100%;
  overflow: hidden;
  border: 1px solid var(--border-light);
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 14px 40px rgba(10, 10, 10, 0.04);
  animation: cardIn 0.42s ease both;
}

.template-card-link {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  color: inherit;
  text-decoration: none;
}

.template-preview {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: var(--bg-warm);
}

.template-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.template-card:hover .template-preview img {
  transform: scale(1.05);
}

.template-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 6px 10px;
  border-radius: 999px;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
}

.template-badge.new {
  background: #0f766e;
}

.template-badge.pro {
  background: var(--accent);
}

.template-info {
  display: grid;
  gap: 10px;
  padding: 18px;
}

.template-info h3 {
  margin: 0;
  color: var(--dark);
  font-size: 17px;
  line-height: 1.3;
}

.template-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 14px;
  color: var(--text-muted);
  font-size: 13px;
}

.template-meta span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  margin-top: 32px;
}

.pagination button {
  min-height: 40px;
  padding: 0 16px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface);
  color: var(--text);
  cursor: pointer;
}

.pagination button:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes cardIn {
  from { opacity: 0; transform: translateY(18px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 980px) {
  .seo-hero-inner,
  .main-container {
    display: block;
  }

  .seo-media {
    display: none;
  }

  .sidebar {
    margin-bottom: 24px;
  }

  .category-nav {
    position: static;
  }
}

@media (max-width: 640px) {
  .search-wrapper {
    width: min(100%, 240px);
  }

  .seo-hero,
  .main-container {
    padding-left: 18px;
    padding-right: 18px;
  }
}
</style>

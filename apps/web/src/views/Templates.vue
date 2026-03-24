<template>
  <div class="templates-page">
    <nav class="nav">
      <div class="nav-inner">
        <router-link to="/" class="nav-logo">
          Cloz<span class="dot"></span>
        </router-link>
        <ul class="nav-links">
          <li><router-link to="/templates" class="active">Templates</router-link></li>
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
      <div class="container">
        <header class="page-header">
          <h1>Template Library</h1>
          <p>Choose from our collection of professional garment templates</p>
        </header>

        <div class="filters">
          <div class="search-box">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/>
              <path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search templates..."
              @input="handleSearch"
            />
          </div>

          <div class="filter-group">
            <select v-model="selectedCategory" @change="handleFilter">
              <option value="">All Categories</option>
              <option v-for="cat in categories" :key="cat" :value="cat">
                {{ cat.charAt(0).toUpperCase() + cat.slice(1) }}
              </option>
            </select>

            <select v-model="sortBy" @change="handleFilter">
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

        <div v-else-if="templateStore.templates.length === 0" class="empty-state">
          <p>No templates found</p>
        </div>

        <div v-else class="templates-grid">
          <div
            v-for="template in templateStore.templates"
            :key="template._id"
            class="template-card"
            @click="viewTemplate(template.slug)"
          >
            <div class="template-image">
              <img :src="template.thumbnail" :alt="template.name" />
              <div v-if="template.isPro" class="pro-badge">PRO</div>
              <div v-if="template.isNew" class="new-badge">NEW</div>
            </div>
            <div class="template-info">
              <h3>{{ template.name }}</h3>
              <p>{{ template.category }}</p>
              <div class="template-meta">
                <span class="rating">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                  </svg>
                  {{ template.rating.toFixed(1) }}
                </span>
                <span class="downloads">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="7 10 12 15 17 10"/>
                    <line x1="12" y1="15" x2="12" y2="3"/>
                  </svg>
                  {{ formatNumber(template.downloads) }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div v-if="templateStore.pagination.pages > 1" class="pagination">
          <button
            :disabled="templateStore.pagination.page === 1"
            @click="changePage(templateStore.pagination.page - 1)"
          >
            Previous
          </button>
          <span>Page {{ templateStore.pagination.page }} of {{ templateStore.pagination.pages }}</span>
          <button
            :disabled="templateStore.pagination.page === templateStore.pagination.pages"
            @click="changePage(templateStore.pagination.page + 1)"
          >
            Next
          </button>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useTemplateStore, useAuthStore } from '@stores';

const router = useRouter();
const templateStore = useTemplateStore();
const authStore = useAuthStore();

const searchQuery = ref('');
const selectedCategory = ref('');
const sortBy = ref('sortOrder');
const categories = ref(['tops', 'bottoms', 'dresses', 'outerwear', 'activewear', 'accessories']);

onMounted(() => {
  templateStore.fetchTemplates();
});

const handleSearch = () => {
  templateStore.setFilters({ search: searchQuery.value });
  templateStore.fetchTemplates({
    search: searchQuery.value,
    category: selectedCategory.value,
    sortBy: sortBy.value
  });
};

const handleFilter = () => {
  templateStore.fetchTemplates({
    search: searchQuery.value,
    category: selectedCategory.value,
    sortBy: sortBy.value
  });
};

const changePage = (page: number) => {
  templateStore.fetchTemplates({
    page,
    search: searchQuery.value,
    category: selectedCategory.value,
    sortBy: sortBy.value
  });
};

const viewTemplate = (slug: string) => {
  router.push(`/templates/${slug}`);
};

const formatNumber = (num: number) => {
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k';
  }
  return num.toString();
};
</script>

<style scoped>
.templates-page {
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

.nav-links a:hover,
.nav-links a.active {
  color: var(--text);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.main {
  padding-top: var(--nav-height);
}

.container {
  max-width: var(--max-w);
  margin: 0 auto;
  padding: 48px 32px;
}

.page-header {
  text-align: center;
  margin-bottom: 48px;
}

.page-header h1 {
  font-family: var(--font-display);
  font-size: 48px;
  font-weight: 600;
  color: var(--dark);
  margin-bottom: 12px;
}

.page-header p {
  font-size: 18px;
  color: var(--text-secondary);
}

.filters {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 32px;
}

.search-box {
  flex: 1;
  max-width: 400px;
  position: relative;
}

.search-box svg {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
}

.search-box input {
  width: 100%;
  padding: 12px 16px 12px 48px;
  font-size: 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  background: var(--surface);
  color: var(--text);
}

.search-box input:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-glow);
}

.filter-group {
  display: flex;
  gap: 12px;
}

.filter-group select {
  padding: 12px 16px;
  font-size: 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  background: var(--surface);
  color: var(--text);
  cursor: pointer;
}

.filter-group select:focus {
  outline: none;
  border-color: var(--accent);
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 24px;
  text-align: center;
}

.templates-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

.template-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  overflow: hidden;
  cursor: pointer;
  transition: box-shadow 0.3s, transform 0.3s;
}

.template-card:hover {
  box-shadow: var(--shadow-lg);
  transform: translateY(-4px);
}

.template-image {
  aspect-ratio: 1;
  position: relative;
  overflow: hidden;
  background: var(--bg-warm);
}

.template-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.template-card:hover .template-image img {
  transform: scale(1.05);
}

.pro-badge,
.new-badge {
  position: absolute;
  top: 12px;
  padding: 4px 10px;
  font-size: 11px;
  font-weight: 600;
  border-radius: 100px;
}

.pro-badge {
  right: 12px;
  background: #fef3c7;
  color: #d97706;
}

.new-badge {
  left: 12px;
  background: var(--accent);
  color: #fff;
}

.template-info {
  padding: 16px;
}

.template-info h3 {
  font-size: 16px;
  font-weight: 600;
  color: var(--dark);
  margin-bottom: 4px;
}

.template-info p {
  font-size: 13px;
  color: var(--text-secondary);
  text-transform: capitalize;
  margin-bottom: 12px;
}

.template-meta {
  display: flex;
  align-items: center;
  gap: 16px;
}

.template-meta span {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: var(--text-muted);
}

.template-meta .rating svg {
  color: #f59e0b;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 24px;
  margin-top: 48px;
}

.pagination button {
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 500;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--text);
  cursor: pointer;
  transition: all 0.2s;
}

.pagination button:hover:not(:disabled) {
  border-color: var(--accent);
  color: var(--accent);
}

.pagination button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination span {
  font-size: 14px;
  color: var(--text-secondary);
}

@media (max-width: 1024px) {
  .templates-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .templates-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .filters {
    flex-direction: column;
    align-items: stretch;
  }

  .search-box {
    max-width: none;
  }
}

@media (max-width: 480px) {
  .templates-grid {
    grid-template-columns: 1fr;
  }
}
</style>

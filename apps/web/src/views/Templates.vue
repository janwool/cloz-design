<template>
  <template v-if="isShellMode">
    <div class="content-header">
      <div class="search-wrapper">
        <svg class="search-icon" viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <input
          v-model="searchQuery"
          type="text"
          class="search-input"
          placeholder="Search mockups..."
          @input="handleSearch"
        />
      </div>
      <div class="sort-wrapper">
        <label class="sort-label" for="sort-select">Sort by</label>
        <select id="sort-select" v-model="sortBy" class="sort-select" @change="handleFilter">
          <option value="sortOrder">Featured</option>
          <option value="downloads">Most Popular</option>
          <option value="createdAt">Newest</option>
          <option value="rating">Highest Rated</option>
        </select>
      </div>
    </div>

    <div v-if="modelProjectStore.loading" class="loading-state">
      <div class="spinner"></div>
      <span>Loading mockups...</span>
    </div>

    <div v-else-if="modelProjectStore.modelProjects.length === 0" class="empty-state">
      <h3>No mockups found</h3>
      <p>Try a different search term or switch to another category.</p>
    </div>

    <ol v-else class="template-grid" aria-label="Mockup results">
      <li
        v-for="(modelProject, index) in modelProjectStore.modelProjects"
        :key="modelProject._id"
        class="template-grid-item"
      >
        <article
          class="template-card"
          :style="{ animationDelay: `${index * 0.04}s` }"
        >
          <a :href="getModelPath(modelProject)" class="template-card-link">
            <div class="template-preview">
              <img :src="getModelThumbnail(modelProject)" :alt="`${getModelDisplayName(modelProject)} preview`" />
              <span v-if="isNewModel(modelProject)" class="template-badge new">New</span>
              <span v-else-if="modelProject.templateId?.isPro" class="template-badge pro">Pro</span>
            </div>
            <div class="template-info">
              <h3 class="template-name">{{ getModelDisplayName(modelProject) }}</h3>
              <div class="template-meta">
                <span class="template-category">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10v10H7z" /><path d="M3 3h18v18H3z" /></svg>
                  {{ getCategoryName(getModelCategory(modelProject)) }}
                </span>
                <span>{{ getModelMaterialName(modelProject) }}</span>
              </div>
            </div>
          </a>
        </article>
      </li>
    </ol>

    <div v-if="modelProjectStore.pagination.pages > 1" class="pagination">
      <button
        :disabled="modelProjectStore.pagination.page === 1"
        @click="changePage(modelProjectStore.pagination.page - 1)"
      >
        Previous
      </button>
      <span>Page {{ modelProjectStore.pagination.page }} of {{ modelProjectStore.pagination.pages }}</span>
      <button
        :disabled="modelProjectStore.pagination.page === modelProjectStore.pagination.pages"
        @click="changePage(modelProjectStore.pagination.page + 1)"
      >
        Next
      </button>
    </div>
  </template>
  <div v-else class="templates-page">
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
            placeholder="Search mockups..."
            @input="handleSearch"
          />
        </div>
        <button class="mobile-menu-btn" type="button" @click="sidebarOpen = !sidebarOpen">
          <svg viewBox="0 0 24 24">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </template>
      <template #actions>
        <template v-if="authStore.isAuthenticated">
          <a href="/dashboard" class="btn-ghost">Dashboard</a>
        </template>
        <template v-else>
          <a href="/auth" class="btn-ghost">Sign In</a>
          <a href="/auth?signup=true" class="btn-primary">Get Started</a>
        </template>
      </template>
    </PublicHeader>

    <section class="seo-hero">
      <div class="seo-hero-inner">
        <div class="seo-copy">
          <nav class="seo-breadcrumb">
            <a href="/">Home</a>
            <svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" /></svg>
            <span>{{ currentCategory?.name || 'Mockups' }}</span>
          </nav>
          <h1 class="seo-title">{{ heroTitle }}</h1>
          <p class="seo-description">{{ heroDescription }}</p>
          <div class="seo-stats">
            <div class="seo-stat">
              <div class="seo-stat-icon">
                <svg viewBox="0 0 24 24"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
              </div>
              <div class="seo-stat-content">
                <span class="seo-stat-value">{{ modelProjectStore.pagination.total || modelProjectStore.modelProjects.length }}</span>
                <span class="seo-stat-label">Mockups</span>
              </div>
            </div>
            <div class="seo-stat">
              <div class="seo-stat-icon">
                <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path d="M8 12h8M12 8v8" /></svg>
              </div>
              <div class="seo-stat-content">
                <span class="seo-stat-value">{{ categories.length }}</span>
                <span class="seo-stat-label">Categories</span>
              </div>
            </div>
            <div class="seo-stat">
              <div class="seo-stat-icon">
                <svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
              </div>
              <div class="seo-stat-content">
                <span class="seo-stat-value">{{ proModelCount }}</span>
                <span class="seo-stat-label">Pro Ready</span>
              </div>
            </div>
          </div>
        </div>
        <div v-if="heroImage" class="seo-media">
          <img :src="heroImage" :alt="heroTitle" />
        </div>
      </div>
    </section>

    <main class="main-container">
      <aside :class="['sidebar', { open: sidebarOpen }]" aria-labelledby="mockup-category-heading">
        <nav class="category-nav" aria-label="Mockup categories">
          <h2 id="mockup-category-heading" class="sidebar-title">Categories</h2>
          <ul class="category-list">
            <li class="category-list-item">
              <a href="/mockups"
                class="category-item"
                :class="{ active: selectedCategory === '' }"
                :aria-current="selectedCategory === '' ? 'page' : undefined"
                @click="sidebarOpen = false"
              >
                <div class="category-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M3 7h18M6 12h12M10 17h4" /></svg>
                </div>
                <div class="category-info">
                  <span class="category-name">All Mockups</span>
                  <span class="category-count">{{ totalCategoryCount }}</span>
                </div>
              </a>
            </li>

            <li v-for="category in categories" :key="category.slug" class="category-list-item">
              <a :href="getCategoryPath(category.slug)"
                class="category-item"
                :class="{ active: selectedCategory === category.slug }"
                :aria-current="selectedCategory === category.slug ? 'page' : undefined"
                @click="sidebarOpen = false"
              >
                <div class="category-icon" aria-hidden="true">
                  <img v-if="category.icon" :src="category.icon" alt="" />
                  <svg v-else viewBox="0 0 24 24"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /></svg>
                </div>
                <div class="category-info">
                  <span class="category-name">{{ category.name }}</span>
                  <span class="category-count">{{ category.modelProjectCount || 0 }}</span>
                </div>
              </a>
            </li>
          </ul>
        </nav>
      </aside>

      <div class="content-area">
        <div class="content-header">
          <div>
            <h2 class="content-title">
              {{ currentCategory?.name || 'All Mockups' }}
              <span>{{ modelProjectStore.pagination.total || modelProjectStore.modelProjects.length }} results</span>
            </h2>
          </div>
          <div class="sort-wrapper">
            <label class="sort-label" for="sort-select">Sort by</label>
            <select id="sort-select" v-model="sortBy" class="sort-select" @change="handleFilter">
              <option value="sortOrder">Featured</option>
              <option value="downloads">Most Popular</option>
              <option value="createdAt">Newest</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        <div v-if="modelProjectStore.loading" class="loading-state">
          <div class="spinner"></div>
          <span>Loading mockups...</span>
        </div>

        <div v-else-if="modelProjectStore.modelProjects.length === 0" class="empty-state">
          <h3>No mockups found</h3>
          <p>Try a different search term or switch to another category.</p>
        </div>

        <ol v-else class="template-grid" aria-label="Mockup results">
          <li
            v-for="(modelProject, index) in modelProjectStore.modelProjects"
            :key="modelProject._id"
            class="template-grid-item"
          >
            <article
              class="template-card"
              :style="{ animationDelay: `${index * 0.04}s` }"
            >
              <a :href="getModelPath(modelProject)" class="template-card-link">
                <div class="template-preview">
                  <img :src="getModelThumbnail(modelProject)" :alt="`${getModelDisplayName(modelProject)} preview`" />
                  <span v-if="isNewModel(modelProject)" class="template-badge new">New</span>
                  <span v-else-if="modelProject.templateId?.isPro" class="template-badge pro">Pro</span>
                </div>
                <div class="template-info">
                  <h3 class="template-name">{{ getModelDisplayName(modelProject) }}</h3>
                  <div class="template-meta">
                    <span class="template-category">
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10v10H7z" /><path d="M3 3h18v18H3z" /></svg>
                      {{ getCategoryName(getModelCategory(modelProject)) }}
                    </span>
                    <span>{{ getModelMaterialName(modelProject) }}</span>
                  </div>
                </div>
              </a>
            </article>
          </li>
        </ol>

        <div v-if="modelProjectStore.pagination.pages > 1" class="pagination">
          <button
            :disabled="modelProjectStore.pagination.page === 1"
            @click="changePage(modelProjectStore.pagination.page - 1)"
          >
            Previous
          </button>
          <span>Page {{ modelProjectStore.pagination.page }} of {{ modelProjectStore.pagination.pages }}</span>
          <button
            :disabled="modelProjectStore.pagination.page === modelProjectStore.pagination.pages"
            @click="changePage(modelProjectStore.pagination.page + 1)"
          >
            Next
          </button>
        </div>
      </div>
    </main>

    <!-- How It Works -->
    <section class="how-it-works section">
      <div class="section-inner">
        <div class="section-header center">
          <p class="section-eyebrow">How It Works</p>
          <h2>How to create a mockup</h2>
          <p>
            Choose a model, upload your design, adjust the placement, and download your finished mockup.
            The generator handles the visual layout, so you can create product images without Photoshop,
            a studio, or a sample garment.
          </p>
        </div>
        <div class="steps-grid">
          <div class="step-card">
            <div class="step-number">01</div>
            <h3>Choose a model</h3>
            <p>Browse model, flat lay, and garment mockup assets across categories.</p>
          </div>
          <div class="step-card">
            <div class="step-number">02</div>
            <h3>Upload your design</h3>
            <p>Import your artwork, logo, or graphic. The editor places it on the garment automatically.</p>
          </div>
          <div class="step-card">
            <div class="step-number">03</div>
            <h3>Adjust placement</h3>
            <p>Scale, position, and rotate your design. Change color and background to match your brand.</p>
          </div>
          <div class="step-card">
            <div class="step-number">04</div>
            <h3>Download</h3>
            <p>Export a high-resolution mockup in PNG or JPG. Ready for Shopify, Etsy, Instagram, or ads.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Use Cases -->
    <section class="use-cases section">
      <div class="section-inner">
        <div class="section-header center">
          <p class="section-eyebrow">Use Cases</p>
          <h2>Mockups for stores, ads, and design approvals</h2>
          <p>
            Use your finished mockups for ecommerce listings, Shopify product pages, print-on-demand stores,
            Instagram posts, ad creatives, lookbooks, and client presentations.
          </p>
        </div>
        <div class="use-cases-grid">
          <div class="use-case-card">
            <span class="use-case-tag">Ecommerce</span>
            <h3>Ecommerce product pages</h3>
            <p>Replace flat graphics with realistic product shots that help buyers visualize fit and style.</p>
          </div>
          <div class="use-case-card">
            <span class="use-case-tag">Marketplace</span>
            <h3>Etsy and Shopify listings</h3>
            <p>Create listing images that meet platform guidelines and increase click-through rates.</p>
          </div>
          <div class="use-case-card">
            <span class="use-case-tag">Print on demand</span>
            <h3>Print-on-demand stores</h3>
            <p>Generate mockups for each SKU without ordering samples or scheduling photo shoots.</p>
          </div>
          <div class="use-case-card">
            <span class="use-case-tag">Social</span>
            <h3>Instagram and ad creatives</h3>
            <p>Build lifestyle visuals for organic posts, story ads, and paid campaigns.</p>
          </div>
          <div class="use-case-card">
            <span class="use-case-tag">Brand</span>
            <h3>Brand launches</h3>
            <p>Preview fits, silhouettes, and fabric drape before cutting production samples.</p>
          </div>
          <div class="use-case-card">
            <span class="use-case-tag">Client</span>
            <h3>Client design approvals</h3>
            <p>Send realistic previews to clients so they can approve placement, scale, and color.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Comparison -->
    <section class="comparison section">
      <div class="section-inner">
        <div class="section-header center">
          <p class="section-eyebrow">Compare</p>
          <h2>Generator vs PSD vs Stock Photo</h2>
        </div>
        <div class="comparison-table">
          <div class="comparison-row comparison-header">
            <div class="comparison-cell">Option</div>
            <div class="comparison-cell">Best For</div>
            <div class="comparison-cell">Limitations</div>
          </div>
          <div class="comparison-row">
            <div class="comparison-cell"><strong>Online generator</strong></div>
            <div class="comparison-cell">Fast ecommerce and social mockups</div>
            <div class="comparison-cell">Needs good model assets and export quality</div>
          </div>
          <div class="comparison-row">
            <div class="comparison-cell"><strong>PSD mockup</strong></div>
            <div class="comparison-cell">Advanced designers using Photoshop</div>
            <div class="comparison-cell">Requires software and editing skills</div>
          </div>
          <div class="comparison-row">
            <div class="comparison-cell"><strong>Stock photo</strong></div>
            <div class="comparison-cell">Inspiration or background imagery</div>
            <div class="comparison-cell">Usually cannot place your own design directly</div>
          </div>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section class="faq-section section">
      <div class="section-inner">
        <div class="section-header center">
          <p class="section-eyebrow">FAQ</p>
          <h2>Common questions about mockups</h2>
        </div>
        <div class="faq-list">
          <details class="faq-item" open>
            <summary><span>What is a garment mockup?</span><span class="faq-icon">+</span></summary>
            <p>A garment mockup is a realistic preview of your design placed on a blank garment, model photo, or flat lay scene. It helps you present apparel designs before production.</p>
          </details>
          <details class="faq-item">
            <summary><span>Is this mockup generator free?</span><span class="faq-icon">+</span></summary>
            <p>Yes, you can create and preview mockups for free. Some high-resolution exports and premium models may require a subscription.</p>
          </details>
          <details class="faq-item">
            <summary><span>Do I need Photoshop?</span><span class="faq-icon">+</span></summary>
            <p>No. You can create mockups directly in the browser by uploading a design and choosing a model. No software installation required.</p>
          </details>
          <details class="faq-item">
            <summary><span>Can I use the mockups for commercial projects?</span><span class="faq-icon">+</span></summary>
            <p>Yes. Mockups generated on Cloz Design can be used for ecommerce product pages, print-on-demand listings, ads, and social media.</p>
          </details>
          <details class="faq-item">
            <summary><span>Can I change the garment color?</span><span class="faq-icon">+</span></summary>
            <p>Yes. Most models support color adjustments so you can match brand colors or preview neutral and custom options.</p>
          </details>
          <details class="faq-item">
            <summary><span>What file formats can I download?</span><span class="faq-icon">+</span></summary>
            <p>You can export mockups in PNG and JPG formats. High-resolution exports are available for Pro and Business plans.</p>
          </details>
        </div>
      </div>
    </section>

    <!-- Bottom CTA -->
    <section class="bottom-cta section">
      <div class="section-inner">
        <div class="bottom-cta-inner">
          <h2>Start with a mockup today</h2>
          <p>Upload your design and preview it on a realistic garment in seconds. No Photoshop required.</p>
          <div class="bottom-cta-actions">
            <a href="/editor" class="action-btn primary">Create a Mockup</a>
            <a href="/mockups" class="action-btn secondary">Browse All Models</a>
          </div>
        </div>
      </div>
    </section>

    <PublicFooter />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from '@/router/mpa-compat';
import PublicFooter from '@components/PublicFooter.vue';
import PublicHeader from '@components/PublicHeader.vue';
import TemplateSeoSections from '@components/TemplateSeoSections.vue';
import { useModelProjectStore, useAuthStore } from '@stores';
import { api } from '@utils/api';
import { resolveMediaUrl } from '@utils/media';
import { applySeo, buildCanonicalUrl, getSiteUrl, setStructuredData } from '@utils/seo';

interface CategorySeo {
  title: string;
  description: string;
  image: string;
  keywords: string[];
}

interface CategoryItem {
  _id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  thumbnail: string;
  seo: CategorySeo;
  seoBuilder?: {
    version?: number;
    status?: 'draft' | 'published';
    publishedAt?: string | null;
    lastBuildStatus?: 'idle' | 'success' | 'failed';
    lastBuildAt?: string | null;
    lastBuildMessage?: string;
    topSections?: any[];
    bottomSections?: any[];
  };
  templateCount: number;
  modelProjectCount?: number;
}

const isShellMode = typeof window !== 'undefined' &&
  (document.getElementById('app')?.closest('.content-area') !== null);

const route = useRoute();
const modelProjectStore = useModelProjectStore();
const authStore = useAuthStore();

const searchQuery = ref('');
const selectedCategory = ref('');
const sortBy = ref('sortOrder');
const categories = ref<CategoryItem[]>([]);
const sidebarOpen = ref(false);

const defaultTitle = 'Professional 3D Fashion Mockups';
const defaultDescription = 'Browse our curated collection of customizable fashion mockups and find the right starting point for your next design.';

const currentCategory = computed(() =>
  categories.value.find((category) => category.slug === selectedCategory.value) || null
);

const seoIsPublished = computed(() => currentCategory.value?.seoBuilder?.status === 'published');
const seoTopSections = computed(() => (seoIsPublished.value ? currentCategory.value?.seoBuilder?.topSections || [] : []));

const heroTitle = computed(() => currentCategory.value?.seo?.title || defaultTitle);
const heroDescription = computed(() => currentCategory.value?.seo?.description || currentCategory.value?.description || defaultDescription);
const heroImage = computed(() => resolveMediaUrl(currentCategory.value?.seo?.image || currentCategory.value?.thumbnail || ''));
const totalCategoryCount = computed(() => categories.value.reduce((sum, category) => sum + (category.modelProjectCount || 0), 0));
const proModelCount = computed(() => modelProjectStore.modelProjects.filter((modelProject) => modelProject.templateId?.isPro).length);
const canonicalPath = computed(() => (selectedCategory.value ? getCategoryPath(selectedCategory.value) : '/mockups'));

const getCategoryPath = (slug: string) => `/mockups/${encodeURIComponent(slug)}`;

const getAbsoluteUrl = (path: string) => new URL(path, getSiteUrl()).toString();

const getRouteCategory = () => {
  const routeCategory = route.params.categorySlug;
  if (typeof routeCategory === 'string') return routeCategory;
  if (Array.isArray(routeCategory)) return routeCategory[0] || '';

  const routeSlug = route.params.slug;
  if (typeof routeSlug === 'string') return routeSlug;
  if (Array.isArray(routeSlug)) return routeSlug[0] || '';

  const legacyQueryCategory = route.query.category;
  if (typeof legacyQueryCategory === 'string') return legacyQueryCategory;
  return '';
};

const syncSelectedCategoryFromRoute = () => {
  selectedCategory.value = getRouteCategory();
};

const syncMeta = () => {
  const canonical = buildCanonicalUrl(canonicalPath.value);
  const pageName = currentCategory.value?.name || 'All Mockups';
  const breadcrumbItems = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: getAbsoluteUrl('/')
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'Mockups',
      item: getAbsoluteUrl('/mockups')
    },
    ...(currentCategory.value
      ? [{
          '@type': 'ListItem',
          position: 3,
          name: currentCategory.value.name,
          item: canonical
        }]
      : [])
  ];

  applySeo({
    title: `${heroTitle.value} | Cloz Design`,
    description: heroDescription.value,
    keywords: currentCategory.value?.seo?.keywords || [
      'clo3d mockups',
      '3d fashion mockups',
      'garment design mockups',
      'clothing mockups'
    ],
    canonical,
    image: heroImage.value,
    type: 'website'
  });

  setStructuredData('mockups-collection-jsonld', [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: heroTitle.value,
      description: heroDescription.value,
      url: canonical,
      isPartOf: {
        '@type': 'WebSite',
        name: 'Cloz Design',
        url: getAbsoluteUrl('/')
      },
      mainEntity: {
        '@id': `${canonical}#item-list`
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      '@id': `${canonical}#item-list`,
      name: `${pageName} collection`,
      numberOfItems: modelProjectStore.pagination.total || modelProjectStore.modelProjects.length,
      itemListElement: modelProjectStore.modelProjects.map((modelProject, index) => ({
        '@type': 'ListItem',
        position: ((modelProjectStore.pagination.page || 1) - 1) * (modelProjectStore.pagination.limit || 20) + index + 1,
        item: {
          '@type': 'CreativeWork',
          name: getModelDisplayName(modelProject),
          url: getAbsoluteUrl(getModelPath(modelProject)),
          image: getModelThumbnail(modelProject),
          category: getCategoryName(getModelCategory(modelProject))
        }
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
      image: resolveMediaUrl(category.seo?.image)
    }
  }));
  syncMeta();
};

const fetchModelProjects = async (page = 1) => {
  modelProjectStore.setFilters({ search: searchQuery.value, category: selectedCategory.value });
  await modelProjectStore.fetchPublicModelProjects({
    page,
    search: searchQuery.value,
    category: selectedCategory.value || undefined,
    sortBy: sortBy.value
  });
  syncMeta();
};

const handleSearch = () => {
  fetchModelProjects();
};

const handleFilter = () => {
  fetchModelProjects();
};

const changePage = (page: number) => {
  fetchModelProjects(page);
};

const getCategoryName = (slug: string) => {
  return categories.value.find((category) => category.slug === slug)?.name || slug;
};

const getModelCategory = (modelProject: { templateId?: { category?: string } | null }) => {
  return modelProject.templateId?.category || '';
};

const getModelDisplayName = (modelProject: { name: string; templateId?: { seo?: { title?: string }; name?: string } | null }) => {
  return modelProject.name || modelProject.templateId?.seo?.title?.trim() || modelProject.templateId?.name || 'Mockup';
};

const getModelThumbnail = (modelProject: { thumbnail?: string; templateId?: { thumbnail?: string } | null }) => {
  return modelProject.thumbnail || modelProject.templateId?.thumbnail || '';
};

const getModelPath = (modelProject: { slug?: string; _id?: string; templateId?: { slug?: string } | null }) => {
  return modelProject.slug || modelProject._id
    ? `/mockups/${modelProject.slug || modelProject._id}`
    : (modelProject.templateId?.slug ? `/mockups/${modelProject.templateId.slug}` : '/mockups');
};

const getModelMaterialName = (modelProject: { fbrMaterial?: { materialName?: string }; materialId?: unknown }) => {
  const materialName = typeof modelProject.materialId === 'object' && modelProject.materialId && 'name' in modelProject.materialId
    ? String(modelProject.materialId.name || '')
    : '';
  return modelProject.fbrMaterial?.materialName || materialName || '3D model';
};

const isNewModel = (modelProject: { createdAt?: string; templateId?: { isNew?: boolean; isNewTemplate?: boolean } | null }) => {
  if (modelProject.templateId?.isNew || modelProject.templateId?.isNewTemplate) return true;
  if (!modelProject.createdAt) return false;
  const createdAt = new Date(modelProject.createdAt).getTime();
  return Number.isFinite(createdAt) && Date.now() - createdAt < 1000 * 60 * 60 * 24 * 30;
};

watch(
  () => [route.params.categorySlug, route.params.slug, route.query.category],
  async () => {
    syncSelectedCategoryFromRoute();
    await fetchModelProjects();
  },
  { immediate: false }
);

watch(
  () => [heroTitle.value, heroDescription.value, selectedCategory.value, modelProjectStore.pagination.total, modelProjectStore.modelProjects.length],
  syncMeta,
  { immediate: true }
);

onMounted(async () => {
  syncSelectedCategoryFromRoute();
  await fetchCategories();
  await fetchModelProjects();
});
</script>

<style scoped>
.templates-page {
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
}

.seo-top-sections {
  border-bottom: 1px solid var(--line);
}

.seo-bottom-sections {
  border-top: 1px solid var(--line);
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

.search-input:focus {
  outline: none;
  border-color: var(--accent);
  background: var(--surface);
  box-shadow: 0 0 0 3px var(--accent-glow);
}

.mobile-menu-btn {
  display: none;
  width: 40px;
  height: 40px;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface);
  color: var(--text);
}

.mobile-menu-btn svg {
  width: 18px;
  height: 18px;
  stroke: currentColor;
  stroke-width: 2;
  fill: none;
}

.btn-ghost,
.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  padding: 0 18px;
  border-radius: var(--radius-sm);
  font-size: 13px;
  font-weight: 500;
}

.btn-ghost {
  color: var(--text);
}

.btn-ghost:hover {
  background: var(--bg-warm);
}

.btn-primary {
  color: #fff;
  background: var(--accent);
}

.btn-primary:hover {
  background: var(--accent-hover);
  box-shadow: 0 8px 20px rgba(201, 169, 110, 0.25);
}

.seo-hero {
  padding: 32px 28px 42px;
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.94) 0%, rgba(247, 247, 245, 0.9) 100%);
  border-bottom: 1px solid var(--border-light);
  position: relative;
  overflow: hidden;
}

.seo-hero::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -10%;
  width: 600px;
  height: 600px;
  background: radial-gradient(circle, var(--accent-glow) 0%, transparent 60%);
  border-radius: 50%;
}

.seo-hero::after {
  content: '';
  position: absolute;
  bottom: -30%;
  left: -5%;
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, rgba(16, 185, 129, 0.08) 0%, transparent 60%);
  border-radius: 50%;
}

.seo-hero-inner {
  max-width: 1400px;
  margin: 0 auto;
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 40px;
  align-items: center;
}

.seo-breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  font-size: 13px;
  color: var(--text-muted);
}

.seo-breadcrumb svg {
  width: 14px;
  height: 14px;
  stroke: currentColor;
  stroke-width: 1.5;
  fill: none;
}

.seo-title {
  font-family: var(--font-display);
  font-size: clamp(38px, 4.8vw, 64px);
  font-weight: 500;
  line-height: 1.02;
  letter-spacing: -0.035em;
  color: var(--dark);
  margin-bottom: 16px;
}

.seo-description {
  max-width: 720px;
  margin-bottom: 18px;
  font-size: 17px;
  line-height: 1.7;
  color: var(--text-secondary);
}

.seo-stats {
  display: flex;
  gap: 32px;
  flex-wrap: wrap;
}

.seo-stat {
  display: flex;
  align-items: center;
  gap: 10px;
}

.seo-stat-icon {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  background: var(--accent-light);
  display: flex;
  align-items: center;
  justify-content: center;
}

.seo-stat-icon svg {
  width: 22px;
  height: 22px;
  stroke: var(--accent);
  stroke-width: 1.8;
  fill: none;
}

.seo-stat-content {
  display: flex;
  flex-direction: column;
}

.seo-stat-value {
  font-size: 20px;
  font-weight: 600;
  color: var(--dark);
}

.seo-stat-label {
  font-size: 12px;
  color: var(--text-muted);
}

.seo-media {
  justify-self: end;
  width: min(320px, 100%);
  aspect-ratio: 4 / 5;
  border-radius: 30px;
  overflow: hidden;
  background: linear-gradient(135deg, var(--bg-warm) 0%, var(--bg-deep) 100%);
  border: 1px solid rgba(255, 255, 255, 0.7);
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
  margin: 0 auto;
  padding: 32px 28px 64px;
  min-height: calc(100vh - var(--nav-height) - 260px);
}

.sidebar {
  flex: 0 0 280px;
}

.category-nav {
  position: sticky;
  top: calc(var(--nav-height) + 24px);
  padding: 18px;
  border: 1px solid rgba(10, 10, 10, 0.08);
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.86);
  box-shadow: 0 18px 44px rgba(10, 10, 10, 0.04);
  backdrop-filter: blur(16px);
}

.sidebar-title {
  margin-bottom: 14px;
  padding: 0 6px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.category-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.category-list-item {
  min-width: 0;
}

.category-item {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 52px;
  padding: 8px 10px;
  border: 1px solid transparent;
  border-radius: 16px;
  color: var(--text-secondary);
  text-decoration: none;
  transition: background-color 180ms ease, border-color 180ms ease, color 180ms ease, transform 180ms ease;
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

.category-icon svg {
  width: 17px;
  height: 17px;
  stroke: currentColor;
  stroke-width: 1.8;
  fill: none;
}

.category-item.active .category-icon {
  background: rgba(255, 255, 255, 0.14);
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
  font-size: 11px;
  font-weight: 700;
  text-align: center;
  color: var(--text-muted);
}

.category-item.active .category-count {
  background: rgba(255, 255, 255, 0.16);
  color: rgba(255, 255, 255, 0.72);
}

.content-area {
  flex: 1;
  min-width: 0;
  padding: 0;
}

.content-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 22px;
}

.content-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--dark);
}

.content-title span {
  margin-left: 8px;
  font-size: 14px;
  font-weight: 400;
  color: var(--text-muted);
}

.sort-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}

.sort-label {
  font-size: 13px;
  color: var(--text-muted);
}

.sort-select {
  min-height: 40px;
  padding: 8px 36px 8px 14px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 999px;
  font-size: 13px;
  color: var(--text);
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23475569' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
}

.sort-select:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-glow);
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 340px;
  border: 1px solid var(--border-light);
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.72);
  text-align: center;
  color: var(--text-secondary);
}

.spinner {
  width: 28px;
  height: 28px;
  border: 3px solid var(--border);
  border-top-color: var(--accent);
  border-radius: 999px;
  animation: spin 0.8s linear infinite;
}

.empty-state h3 {
  font-size: 20px;
  color: var(--dark);
}

.template-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 24px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.template-grid-item {
  min-width: 0;
}

.template-card {
  overflow: hidden;
  border: 1px solid rgba(10, 10, 10, 0.08);
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.88);
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  animation: fadeInUp 0.5s ease both;
}

.template-card-link {
  display: block;
  height: 100%;
  color: inherit;
  text-decoration: none;
}

.template-card:hover {
  transform: translateY(-4px);
  border-color: rgba(201, 169, 110, 0.55);
  box-shadow: 0 18px 44px rgba(10, 10, 10, 0.08);
}

.template-preview {
  position: relative;
  aspect-ratio: 4 / 5;
  overflow: hidden;
  background: linear-gradient(135deg, var(--bg-warm) 0%, var(--bg-deep) 100%);
}

.template-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.template-card:hover .template-preview img {
  transform: scale(1.05);
}

.template-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 4px 10px;
  border-radius: 100px;
  font-size: 11px;
  font-weight: 600;
  color: #fff;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.template-badge.new {
  background: var(--success);
}

.template-badge.pro {
  background: linear-gradient(135deg, #0a0a0a, #737373);
}

.template-info {
  padding: 16px 16px 18px;
}

.template-name {
  margin-bottom: 8px;
  font-size: 15px;
  font-weight: 650;
  color: var(--dark);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.template-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 12px;
  color: var(--text-muted);
}

.template-category {
  display: flex;
  align-items: center;
  gap: 4px;
}

.template-category svg {
  width: 12px;
  height: 12px;
  stroke: currentColor;
  stroke-width: 1.8;
  fill: none;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 24px;
  margin-top: 40px;
}

.pagination button {
  padding: 10px 20px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface);
  font-size: 14px;
  font-weight: 500;
  color: var(--text);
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

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 1024px) {
  .mobile-menu-btn {
    display: inline-flex;
  }

  .seo-hero-inner {
    grid-template-columns: 1fr;
  }

  .seo-media {
    display: none;
  }

  .main-container {
    display: block;
    padding: 28px 24px 56px;
  }

  .sidebar {
    position: fixed;
    top: var(--nav-height);
    left: 0;
    bottom: 0;
    z-index: 950;
    width: min(340px, calc(100vw - 40px));
    padding: 16px;
    background: rgba(255, 255, 255, 0.94);
    box-shadow: 18px 0 44px rgba(10, 10, 10, 0.1);
    transform: translateX(-100%);
    transition: transform 240ms ease;
  }

  .sidebar.open {
    transform: translateX(0);
  }

  .category-nav {
    height: 100%;
    overflow-y: auto;
    position: static;
  }
}

@media (max-width: 768px) {
  .btn-ghost,
  .btn-primary {
    display: none;
  }

  .search-wrapper {
    width: 180px;
  }

  .seo-hero {
    padding: 42px 20px 32px;
  }

  .seo-stats {
    gap: 16px;
  }

  .seo-stat {
    min-width: calc(50% - 8px);
  }

  .template-grid {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 16px;
  }
}

@media (max-width: 560px) {
  .search-wrapper {
    width: 144px;
  }

  .seo-title {
    font-size: clamp(34px, 11vw, 46px);
  }

  .seo-description {
    font-size: 15px;
  }

  .seo-stat {
    min-width: 100%;
  }

  .template-grid {
    grid-template-columns: 1fr;
  }

  .template-meta {
    flex-direction: column;
    align-items: flex-start;
  }
}

/* ===== New Sections ===== */
.section {
  padding: 80px 28px;
  border-top: 1px solid var(--line);
}

.section-inner {
  max-width: var(--max-w);
  margin: 0 auto;
}

.section-header {
  max-width: 640px;
  margin-bottom: 48px;
}

.section-header.center {
  margin-left: auto;
  margin-right: auto;
  text-align: center;
}

.section-eyebrow {
  font-family: var(--font-mono);
  font-size: 0.62rem;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  color: var(--accent);
  margin: 0 0 16px;
}

.section-header h2 {
  font-family: var(--font-display);
  font-size: clamp(2rem, 3.5vw, 3rem);
  line-height: 1.1;
  letter-spacing: -0.02em;
  font-weight: 600;
  margin: 0;
}

.section-header p {
  font-size: 1rem;
  line-height: 1.75;
  color: var(--text-secondary);
  margin: 16px 0 0;
}

/* How It Works */
.steps-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

.step-card {
  padding: 28px;
  border: 1px solid var(--line);
  background: var(--bg);
}

.step-number {
  font-family: var(--font-display);
  font-size: 2.2rem;
  font-weight: 600;
  color: var(--accent);
  line-height: 1;
  margin-bottom: 20px;
}

.step-card h3 {
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0 0 10px;
}

.step-card p {
  font-size: 0.9rem;
  color: var(--text-secondary);
  line-height: 1.7;
  margin: 0;
}

/* Use Cases */
.use-cases-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.use-case-card {
  padding: 28px;
  border: 1px solid var(--line);
  background: var(--bg);
}

.use-case-tag {
  display: inline-block;
  font-family: var(--font-mono);
  font-size: 0.58rem;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: var(--accent);
  border: 1px solid var(--line);
  padding: 6px 14px;
  margin-bottom: 16px;
}

.use-case-card h3 {
  font-size: 1.2rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  margin: 0 0 10px;
}

.use-case-card p {
  font-size: 0.9rem;
  color: var(--text-secondary);
  line-height: 1.7;
  margin: 0;
}

/* Comparison */
.comparison-table {
  border: 1px solid var(--line);
}

.comparison-row {
  display: grid;
  grid-template-columns: 1fr 1.4fr 1.4fr;
  gap: 0;
  border-bottom: 1px solid var(--line);
}

.comparison-row:last-child {
  border-bottom: 0;
}

.comparison-header {
  background: var(--bg-soft);
}

.comparison-header .comparison-cell {
  font-family: var(--font-mono);
  font-size: 0.6rem;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: var(--text-muted);
  font-weight: 500;
}

.comparison-cell {
  padding: 20px 24px;
  font-size: 0.92rem;
  line-height: 1.6;
  color: var(--text-secondary);
  border-right: 1px solid var(--line);
}

.comparison-cell:last-child {
  border-right: 0;
}

.comparison-cell strong {
  color: var(--text);
  font-weight: 600;
}

/* FAQ */
.faq-list {
  max-width: 720px;
  margin: 0 auto;
}

.faq-item {
  border-bottom: 1px solid var(--line);
}

.faq-item summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 24px 0;
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--text);
  cursor: pointer;
  list-style: none;
}

.faq-item summary::-webkit-details-marker {
  display: none;
}

.faq-icon {
  font-family: var(--font-mono);
  font-size: 1.2rem;
  font-weight: 500;
  color: var(--accent);
  flex-shrink: 0;
  transition: transform 200ms ease;
}

.faq-item[open] .faq-icon {
  transform: rotate(45deg);
}

.faq-item p {
  padding: 0 0 24px;
  font-size: 0.95rem;
  line-height: 1.75;
  color: var(--text-secondary);
  margin: 0;
}

/* Bottom CTA */
.bottom-cta {
  background: var(--dark);
  color: var(--bg);
}

.bottom-cta-inner {
  max-width: 640px;
  margin: 0 auto;
  text-align: center;
}

.bottom-cta-inner h2 {
  font-family: var(--font-display);
  font-size: clamp(2rem, 4vw, 3.2rem);
  line-height: 1.1;
  font-weight: 600;
  letter-spacing: -0.02em;
  margin: 0;
}

.bottom-cta-inner p {
  color: rgba(255, 255, 255, 0.5);
  font-size: 1.05rem;
  line-height: 1.7;
  margin: 16px 0 0;
}

.bottom-cta-actions {
  display: flex;
  gap: 16px;
  margin-top: 32px;
  justify-content: center;
  flex-wrap: wrap;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  padding: 0 24px;
  font-size: 0.88rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-decoration: none;
  transition: all 200ms ease;
}

.action-btn.primary {
  background: var(--bg);
  color: var(--dark);
}

.action-btn.primary:hover {
  background: var(--accent);
  color: var(--dark);
}

.action-btn.secondary {
  border: 1px solid rgba(255, 255, 255, 0.25);
  color: var(--bg);
}

.action-btn.secondary:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: var(--bg);
}

@media (max-width: 1024px) {
  .steps-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .use-cases-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 900px) {
  .use-cases-grid {
    grid-template-columns: 1fr;
  }
  .comparison-row {
    grid-template-columns: 1fr;
  }
  .comparison-cell {
    border-right: 0;
    border-bottom: 1px solid var(--line);
  }
  .comparison-row:last-child .comparison-cell:last-child {
    border-bottom: 0;
  }
  .comparison-header {
    display: none;
  }
}

@media (max-width: 560px) {
  .section {
    padding: 60px 24px;
  }
  .steps-grid {
    grid-template-columns: 1fr;
  }
  .bottom-cta-actions .action-btn {
    width: 100%;
  }
}
</style>

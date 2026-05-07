<template>
  <div class="template-detail">
    <PublicHeader>
      <template #actions>
        <template v-if="authStore.isAuthenticated">
          <a href="/dashboard" class="btn-ghost">Dashboard</a>
        </template>
        <template v-else>
          <a href="/auth" class="btn-ghost">Sign In</a>
        </template>
        <button
          v-if="currentTemplate && currentTemplate.isPro && !authStore.isPro && !authStore.isBusiness"
          class="btn-primary"
          type="button"
          @click="router.push('/pricing')"
        >
          Upgrade to Pro
        </button>
      </template>
    </PublicHeader>

    <main class="main-container">
      <div v-if="templateStore.loading" class="loading-state">
        <div class="spinner"></div>
        <span>Loading mockup...</span>
      </div>

      <template v-else-if="currentTemplate">
        <div class="breadcrumb-section">
          <nav class="breadcrumb">
            <a href="/">Home</a>
            <svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" /></svg>
            <a href="/mockups">Mockups</a>
            <svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" /></svg>
            <a :href="categoryLink">{{ categoryName }}</a>
            <svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" /></svg>
            <span>{{ displayTitle }}</span>
          </nav>
        </div>

        <section class="detail-hero">
          <div class="detail-intro-copy">
            <h1 class="template-title">{{ displayTitle }}</h1>
            <p class="template-description">{{ currentTemplate.description || defaultDescription }}</p>

            <div class="template-meta-row">
              <div class="template-rating">
                <div class="stars">
                  <svg v-for="index in 5" :key="index" viewBox="0 0 24 24" :class="{ muted: index > roundedRating }">
                    <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                </div>
                <span class="rating-text">{{ currentTemplate.rating.toFixed(1) }} ({{ reviewCountLabel }} reviews)</span>
              </div>
              <div class="template-downloads">
                <svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                {{ formatNumber(currentTemplate.downloads) }} downloads
              </div>
            </div>

            <div v-if="displayTags.length" class="tag-row">
              <span v-for="tag in displayTags" :key="tag" class="tag-chip">{{ tag }}</span>
            </div>
          </div>

          <section ref="editorHostRef" class="editor-stage-section">
            <EmbeddedEditor
              embedded
              :project-id="activeProjectId || undefined"
              :template-data="currentTemplate"
              :model-project-data="currentModelProject"
              @created-project="activeProjectId = $event"
            />
          </section>
        </section>

        <section class="seo-copy-section">
          <TemplateSeoSections
            v-if="seoBottomSections.length"
            :sections="seoBottomSections"
            variant="bottom"
          />
          <template v-else>
            <div class="seo-copy-header">
              <span class="editor-stage-eyebrow">SEO Copy</span>
              <h2>{{ displayTitle }} overview</h2>
            </div>
            <div class="seo-copy-grid">
              <article class="seo-copy-card seo-copy-lead">
                <p v-for="paragraph in seoParagraphs" :key="paragraph">{{ paragraph }}</p>
              </article>

              <article class="seo-copy-card">
                <h3 class="section-subtitle">Features</h3>
                <div class="features-list">
                  <div v-for="feature in featureItems" :key="feature" class="feature-item">
                    <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" /></svg>
                    {{ feature }}
                  </div>
                </div>
              </article>

              <article class="seo-copy-card">
                <h3 class="section-subtitle">Specifications</h3>
                <div class="specs-grid">
                  <div v-for="spec in specItems" :key="spec.label" class="spec-item">
                    <span class="spec-label">{{ spec.label }}</span>
                    <span class="spec-value">{{ spec.value }}</span>
                  </div>
                </div>
              </article>

              <article v-if="currentModelMaterial" class="seo-copy-card material-card">
                <div class="material-card-head">
                  <div>
                    <h3 class="section-subtitle">Material Setup</h3>
                    <strong>{{ currentModelMaterial.materialName || 'Configured material' }}</strong>
                  </div>
                  <span
                    class="material-color-chip"
                    :style="{ backgroundColor: materialBaseColor }"
                    :title="materialBaseColor"
                  ></span>
                </div>

                <div class="material-properties">
                  <div v-for="item in materialPropertyItems" :key="item.label" class="material-property">
                    <span>{{ item.label }}</span>
                    <strong>{{ item.value }}</strong>
                  </div>
                </div>

                <div v-if="materialTextureItems.length" class="material-texture-list">
                  <a
                    v-for="texture in materialTextureItems"
                    :key="texture.label"
                    :href="texture.url"
                    target="_blank"
                    rel="noreferrer"
                    class="material-texture-item"
                  >
                    <span>{{ texture.label }}</span>
                    <strong>{{ texture.fileName }}</strong>
                  </a>
                </div>

                <div class="material-transform-row">
                  <span v-for="item in materialTransformItems" :key="item.label">
                    {{ item.label }} <strong>{{ item.value }}</strong>
                  </span>
                </div>
              </article>
            </div>
          </template>
        </section>

        <section v-if="templateStore.relatedTemplates.length" class="related-section">
          <div class="related-header">
            <h2 class="related-title">Similar Mockups</h2>
            <a href="/mockups" class="view-all-link">
              View All
              <svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" /></svg>
            </a>
          </div>
          <div class="related-grid">
            <article
              v-for="related in templateStore.relatedTemplates"
              :key="related._id"
              class="related-card"
              @click="viewRelated(related.slug)"
            >
              <div class="related-preview">
                <img :src="related.thumbnail" :alt="getTemplateDisplayName(related)" />
              </div>
              <div class="related-info">
                <h3 class="related-name">{{ getTemplateDisplayName(related) }}</h3>
                <span class="related-meta">{{ formatNumber(related.downloads) }} downloads</span>
              </div>
            </article>
          </div>
        </section>

        <section v-if="faqItems.length && !hasBuiltFaqSections" class="faq-section">
          <div class="faq-header">
            <h2 class="faq-title">Mockup FAQ</h2>
            <p>Key answers about compatibility, usage, and export readiness for this mockup.</p>
          </div>
          <div class="faq-list">
            <article v-for="faq in faqItems" :key="faq.question" class="faq-item">
              <h3>{{ faq.question }}</h3>
              <p>{{ faq.answer }}</p>
            </article>
          </div>
        </section>
      </template>

      <div v-else class="error-state">
        <p>Template not found</p>
        <a href="/mockups" class="btn-primary">Browse Mockups</a>
      </div>

      <div v-if="showAuthModal" class="auth-modal-overlay" @click.self="closeAuthModal">
        <div class="auth-modal">
          <button class="auth-close" type="button" @click="closeAuthModal">
            <svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </button>
          <div class="auth-modal-content">
            <div class="auth-copy">
              <div class="auth-brand">Cloz<span class="dot"></span></div>
              <h2>{{ authIsSignUp ? 'Create your account' : 'Sign in to continue' }}</h2>
              <p>{{ authIsSignUp ? 'Register to create a design project and open the editor immediately.' : 'Sign in to create this project and open the editor.' }}</p>
            </div>

            <form class="auth-form" @submit.prevent="submitAuth">
              <div v-if="authIsSignUp" class="auth-row">
                <div class="auth-field">
                  <label>First Name</label>
                  <input v-model="authForm.firstName" type="text" placeholder="John" required />
                </div>
                <div class="auth-field">
                  <label>Last Name</label>
                  <input v-model="authForm.lastName" type="text" placeholder="Doe" required />
                </div>
              </div>

              <div class="auth-field">
                <label>Email</label>
                <input v-model="authForm.email" type="email" placeholder="you@example.com" required />
              </div>

              <div class="auth-field">
                <label>Password</label>
                <input v-model="authForm.password" type="password" placeholder="••••••••" minlength="8" required />
              </div>

              <div v-if="authError" class="auth-error">{{ authError }}</div>

              <button class="auth-submit" type="submit" :disabled="authStore.loading">
                <span v-if="authStore.loading" class="spinner auth-spinner"></span>
                <span v-else>{{ authIsSignUp ? 'Create Account' : 'Sign In' }}</span>
              </button>

              <p class="auth-switch">
                <template v-if="authIsSignUp">
                  Already have an account?
                  <button type="button" @click="toggleAuthMode">Sign in</button>
                </template>
                <template v-else>
                  Don't have an account?
                  <button type="button" @click="toggleAuthMode">Create one</button>
                </template>
              </p>
            </form>
          </div>
        </div>
      </div>
    </main>

    <PublicFooter />
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from '@/router/mpa-compat';
import EmbeddedEditor from '@views/Editor.vue';
import PublicFooter from '@components/PublicFooter.vue';
import PublicHeader from '@components/PublicHeader.vue';
import TemplateSeoSections from '@components/TemplateSeoSections.vue';
import { useTemplateStore, useProjectStore, useAuthStore, useModelProjectStore } from '@stores';
import { api } from '@utils/api';
import { resolveMediaUrl } from '@utils/media';
import { applySeo, buildCanonicalUrl, getSiteUrl, setStructuredData } from '@utils/seo';

interface CategoryItem {
  _id: string;
  name: string;
  slug: string;
}

const route = useRoute();
const router = useRouter();
const templateStore = useTemplateStore();
const projectStore = useProjectStore();
const authStore = useAuthStore();
const modelProjectStore = useModelProjectStore();

const selectedImage = ref(0);
const creating = ref(false);
const categories = ref<CategoryItem[]>([]);
const isFavorite = ref(false);
const activeProjectId = ref('');
const editorHostRef = ref<HTMLElement | null>(null);
const showAuthModal = ref(false);
const authIsSignUp = ref(false);
const authError = ref('');
const authForm = ref({
  email: '',
  password: '',
  firstName: '',
  lastName: ''
});

const currentTemplate = computed(() => templateStore.currentTemplate);
const currentModelProject = ref<any | null>(null);
const activeRouteSlug = ref('');
const defaultDescription = 'A production-ready fashion mockup configured for pattern editing, texture application, and real-time 3D presentation.';
const displayTitle = computed(() => currentTemplate.value?.seo?.title?.trim() || currentTemplate.value?.name || 'Mockup');
const previewImages = computed(() => {
  if (!currentTemplate.value) return [];
  const images = [
    currentModelProject.value?.thumbnail,
    ...(currentModelProject.value?.previewImages || []),
    currentTemplate.value.thumbnail,
    ...(currentTemplate.value.images || [])
  ].filter(Boolean);
  return [...new Set(images)];
});
const activePreview = computed(() => previewImages.value[selectedImage.value] || currentTemplate.value?.thumbnail || '');
const roundedRating = computed(() => Math.max(1, Math.round(currentTemplate.value?.rating || 0)));
const reviewCountLabel = computed(() => currentTemplate.value?.ratingCount || 0);
const categoryName = computed(() => {
  const slug = currentTemplate.value?.category || '';
  return categories.value.find((item) => item.slug === slug)?.name || slug || 'Templates';
});
const categoryLink = computed(() => (
  currentTemplate.value?.category
    ? `/mockups/${encodeURIComponent(currentTemplate.value.category)}`
    : '/mockups'
));
const displayTags = computed(() => (currentTemplate.value?.tags || []).slice(0, 6));
const seoIsPublished = computed(() => currentTemplate.value?.seoBuilder?.status === 'published');
const seoTopSections = computed(() => (seoIsPublished.value ? currentTemplate.value?.seoBuilder?.topSections || [] : []));
const seoBottomSections = computed(() => (seoIsPublished.value ? currentTemplate.value?.seoBuilder?.bottomSections || [] : []));
const hasBuiltFaqSections = computed(() => [...seoTopSections.value, ...seoBottomSections.value].some((section) => section.type === 'faq'));
const featureItems = computed(() => {
  const template = currentTemplate.value;
  if (!template) return [];
  if (template.featureList?.length) {
    return template.featureList.filter(Boolean).slice(0, 6);
  }

  const features = new Set<string>();

  if (template.pattern2D?.svg) features.add('2D Pattern Editor Ready');
  if (template.model3D?.glb || template.model3D?.obj) features.add('Real-time 3D Preview');
  if ((template.model3D?.textures || []).length > 0) features.add('Multiple Texture Slots');
  if ((template.pattern2D?.pieces || []).length > 0) features.add(`${template.pattern2D?.pieces?.length} Pattern Pieces Included`);
  if (template.tags.length > 0) {
    template.tags.slice(0, 3).forEach((tag) => features.add(tag));
  }
  if (template.isPro) features.add('Pro Export Workflow');
  else features.add('Free to Start');

  return Array.from(features).slice(0, 6);
});
const specItems = computed(() => {
  const template = currentTemplate.value;
  if (!template) return [];
  if (template.specifications?.length) {
    return template.specifications.filter((item) => item.label && item.value).slice(0, 6);
  }

  const formats = [
    template.model3D?.obj ? 'OBJ' : null,
    template.model3D?.glb ? 'GLB' : null,
    template.model3D?.mtl ? 'MTL' : null,
    template.pattern2D?.svg ? 'SVG' : null
  ].filter(Boolean).join(', ') || 'Template Bundle';

  return [
    { label: 'File Format', value: formats },
    {
      label: 'Pattern Pieces',
      value: template.pattern2D?.pieces?.length ? String(template.pattern2D.pieces.length) : 'Not specified'
    },
    {
      label: 'Canvas',
      value: template.pattern2D?.width && template.pattern2D?.height
        ? `${template.pattern2D.width} × ${template.pattern2D.height}`
        : 'Not specified'
    },
    {
      label: 'Textures',
      value: template.model3D?.textures?.length ? `${template.model3D.textures.length} included` : 'None'
    },
    {
      label: 'Access',
      value: template.isPro ? 'Pro' : 'Free'
    },
    {
      label: 'License',
      value: template.isPro ? 'Commercial / Pro' : 'Standard'
    }
  ];
});
const currentModelMaterial = computed(() => currentModelProject.value?.fbrMaterial || null);
const materialBaseColor = computed(() => currentModelMaterial.value?.properties?.baseColor || '#ffffff');
const formatMaterialNumber = (value: unknown, suffix = '') => {
  const next = Number(value);
  return Number.isFinite(next) ? `${next.toFixed(2)}${suffix}` : '-';
};
const materialPropertyItems = computed(() => {
  const properties = currentModelMaterial.value?.properties || {};
  return [
    { label: 'Base color', value: properties.baseColor || '-' },
    { label: 'Roughness', value: formatMaterialNumber(properties.roughness) },
    { label: 'Metalness', value: formatMaterialNumber(properties.metalness) },
    { label: 'Specular', value: formatMaterialNumber(properties.specularIntensity) },
    { label: 'Normal scale', value: formatMaterialNumber(properties.normalScale) },
    { label: 'Bump scale', value: formatMaterialNumber(properties.bumpScale) },
    { label: 'AO intensity', value: formatMaterialNumber(properties.aoIntensity) },
    { label: 'Opacity', value: formatMaterialNumber(properties.opacity) }
  ];
});
const textureLabels: Record<string, string> = {
  baseColor: 'Base color map',
  normal: 'Normal map',
  roughness: 'Roughness map',
  metalness: 'Metalness map',
  ao: 'AO map',
  displacement: 'Displacement map',
  bump: 'Bump map',
  alpha: 'Alpha map'
};
const materialTextureItems = computed(() => Object.entries(currentModelMaterial.value?.textureMaps || {})
  .filter(([, url]) => Boolean(url))
  .map(([key, url]) => ({
    label: textureLabels[key] || key,
    url: String(url),
    fileName: String(url).split('/').pop() || String(url)
  })));
const materialTransformItems = computed(() => {
  const transform = currentModelMaterial.value?.textureTransform || {};
  return [
    { label: 'Repeat X', value: formatMaterialNumber(transform.repeatX) },
    { label: 'Repeat Y', value: formatMaterialNumber(transform.repeatY) },
    { label: 'Offset X', value: formatMaterialNumber(transform.offsetX) },
    { label: 'Offset Y', value: formatMaterialNumber(transform.offsetY) },
    { label: 'Rotation', value: formatMaterialNumber(transform.rotation, '°') }
  ];
});
const hasActiveProject = computed(() => Boolean(activeProjectId.value));
const seoParagraphs = computed(() => {
  const template = currentTemplate.value;
  if (!template) return [];

  const formats = specItems.value.find((item) => item.label === 'File Format')?.value || 'template assets';
  const featureLead = featureItems.value.slice(0, 3).join(', ');

  return [
    `${displayTitle.value} is a ${categoryName.value.toLowerCase()} mockup built for browser-based garment customization, rapid visual iteration, and presentation-ready output. The layout now keeps the title, product context, and editing workspace in one page so users can move from discovery to execution without a route change.`,
    `This mockup currently supports ${formats} workflows and includes capabilities such as ${featureLead || '2D editing and 3D preview'}. That makes it suitable for apparel teams, merch creators, and digital fashion workflows that need a faster path from concept to rendered mockup.`
  ];
});
const faqItems = computed(() => {
  const template = currentTemplate.value;
  if (!template) return [];

  const builtFaqs = [...seoTopSections.value, ...seoBottomSections.value]
    .filter((section) => section.type === 'faq')
    .flatMap((section) => section.faqs || [])
    .filter((item) => item.question && item.answer);

  if (builtFaqs.length) {
    return builtFaqs.slice(0, 8);
  }

  const formats = specItems.value.find((item) => item.label === 'File Format')?.value || 'Template Bundle';

  return [
    {
      question: `What is included in the ${displayTitle.value} mockup?`,
      answer: `${displayTitle.value} includes editable garment assets for browser-based design workflows, plus preview media and setup data for faster mockup creation.`
    },
    {
      question: 'Which workflows is this template best for?',
      answer: `${displayTitle.value} works well for digital fashion mockups, concept presentation, print placement previews, and rapid garment iteration.`
    },
    {
      question: 'What file formats or asset types are available?',
      answer: `This template is currently configured with ${formats}, giving you assets for 2D pattern editing and 3D garment preview workflows.`
    },
    {
      question: 'Do I need local software to start designing?',
      answer: 'No. You can start from the browser-based editor immediately. Local software is only optional if you export assets into a separate workflow.'
    }
  ];
});

const fetchCategories = async () => {
  try {
    const response = await api.get('/categories');
    categories.value = response.data.categories || [];
  } catch {
    categories.value = [];
  }
};

const normalizeModelProjectForEditor = (modelProject: any) => {
  if (!modelProject) return null;
  const resolveMap = (maps: Record<string, any> = {}) => Object.fromEntries(
    Object.entries(maps).map(([key, value]) => [key, resolveMediaUrl(String(value || ''))])
  );
  const templateId = modelProject.templateId && typeof modelProject.templateId === 'object'
    ? {
        ...modelProject.templateId,
        thumbnail: resolveMediaUrl(modelProject.templateId.thumbnail || ''),
        pattern2D: modelProject.templateId.pattern2D
          ? {
              ...modelProject.templateId.pattern2D,
              svg: resolveMediaUrl(modelProject.templateId.pattern2D.svg || '')
            }
          : undefined,
        model3D: modelProject.templateId.model3D
          ? {
              ...modelProject.templateId.model3D,
              obj: resolveMediaUrl(modelProject.templateId.model3D.obj || ''),
              glb: resolveMediaUrl(modelProject.templateId.model3D.glb || ''),
              mtl: resolveMediaUrl(modelProject.templateId.model3D.mtl || ''),
              textures: Array.isArray(modelProject.templateId.model3D.textures)
                ? modelProject.templateId.model3D.textures.map((item: string) => resolveMediaUrl(item))
                : []
            }
          : undefined
      }
    : modelProject.templateId;
  return {
    ...modelProject,
    templateId,
    thumbnail: resolveMediaUrl(modelProject.thumbnail || ''),
    design2D: modelProject.design2D
      ? {
          ...modelProject.design2D,
          textureUrl: resolveMediaUrl(modelProject.design2D.textureUrl || '')
        }
      : undefined,
    fbrMaterial: modelProject.fbrMaterial
      ? {
          ...modelProject.fbrMaterial,
          textureMaps: resolveMap(modelProject.fbrMaterial.textureMaps || {})
        }
      : undefined,
    studio: modelProject.studio || undefined
  };
};

const fetchCurrentModelProject = async () => {
  if (!currentTemplate.value?._id) {
    currentModelProject.value = null;
    return;
  }
  try {
    const response = await api.get('/model-projects/public', {
      params: {
        templateId: currentTemplate.value._id,
        limit: 1,
        sortBy: 'sortOrder'
      }
    });
    currentModelProject.value = normalizeModelProjectForEditor(response.data.modelProjects?.[0]);
  } catch {
    currentModelProject.value = null;
  }
};

const loadModelProjectPage = async (slugOrId: string) => {
  selectedImage.value = 0;
  activeProjectId.value = '';
  currentModelProject.value = null;
  try {
    const modelProject = await modelProjectStore.fetchPublicModelProject(slugOrId);
    currentModelProject.value = normalizeModelProjectForEditor(modelProject);
    const template = currentModelProject.value?.templateId;
    if (template && typeof template === 'object') {
      templateStore.currentTemplate = template;
      await Promise.all([
        template.slug ? templateStore.fetchRelatedTemplates(template.slug) : Promise.resolve(),
        fetchCategories()
      ]);
      syncFavoriteState();
      syncMeta();
      return true;
    }
  } catch {
    currentModelProject.value = null;
  }
  return false;
};

const syncMeta = () => {
  if (!currentTemplate.value) return;
  const canonical = buildCanonicalUrl(`/mockups/${currentModelProject.value?.slug || activeRouteSlug.value || currentTemplate.value.slug}`);
  const categoryUrl = currentTemplate.value.category
    ? `${getSiteUrl()}/mockups/${encodeURIComponent(currentTemplate.value.category)}`
    : `${getSiteUrl()}/mockups`;

  applySeo({
    title: currentTemplate.value.seo?.title || `${displayTitle.value} | CLO3D Mockup for 3D Garment Design`,
    description: currentTemplate.value.seo?.description || currentTemplate.value.description || defaultDescription,
    keywords: currentTemplate.value.seo?.keywords || currentTemplate.value.tags,
    canonical,
    image: currentTemplate.value.thumbnail,
    type: 'product'
  });

  setStructuredData('template-detail-schema', [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: displayTitle.value,
      description: currentTemplate.value.seo?.description || currentTemplate.value.description || defaultDescription,
      image: currentTemplate.value.thumbnail ? [currentTemplate.value.thumbnail] : [],
      category: categoryName.value,
      brand: {
        '@type': 'Brand',
        name: 'Cloz Design'
      },
      url: canonical
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: getSiteUrl()
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Mockups',
          item: `${getSiteUrl()}/mockups`
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: categoryName.value,
          item: categoryUrl
        },
        {
          '@type': 'ListItem',
          position: 4,
          name: displayTitle.value,
          item: canonical
        }
      ]
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqItems.value.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer
        }
      }))
    }
  ]);
};

const loadTemplatePage = async (slug: string) => {
  activeRouteSlug.value = slug;
  const loadedModel = await loadModelProjectPage(slug);
  if (loadedModel) return;
  selectedImage.value = 0;
  activeProjectId.value = '';
  currentModelProject.value = null;
  try {
    await Promise.all([
      templateStore.fetchTemplate(slug),
      templateStore.fetchRelatedTemplates(slug),
      fetchCategories()
    ]);
    await fetchCurrentModelProject();
    syncFavoriteState();
    syncMeta();
  } catch {
    templateStore.relatedTemplates = [];
  }
};

const scrollToEditor = async () => {
  await nextTick();
  editorHostRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const syncFavoriteState = () => {
  const slug = currentTemplate.value?.slug;
  if (!slug) {
    isFavorite.value = false;
    return;
  }
  const favorites = new Set<string>(JSON.parse(localStorage.getItem('favorite_templates') || '[]'));
  isFavorite.value = favorites.has(slug);
};

const stepPreview = (step: number) => {
  if (!previewImages.value.length) return;
  selectedImage.value = (selectedImage.value + step + previewImages.value.length) % previewImages.value.length;
};

const createProject = async (scrollIntoView = true) => {
  if (!currentTemplate.value) return;
  if (activeProjectId.value) {
    if (scrollIntoView) await scrollToEditor();
    return;
  }
  if (!authStore.isAuthenticated) {
    showAuthModal.value = true;
    return;
  }

  creating.value = true;
  try {
    const project = await projectStore.createProject(currentTemplate.value._id, `${currentTemplate.value.name} Project`);
    activeProjectId.value = project._id;
    if (scrollIntoView) await scrollToEditor();
  } catch (err: any) {
    if (err?.response?.status === 401) {
      authStore.logout();
      authError.value = '请先登录后再创建设计项目';
      showAuthModal.value = true;
    }
    console.error('Failed to create project:', err);
  } finally {
    creating.value = false;
  }
};

const closeAuthModal = () => {
  if (authStore.loading) return;
  showAuthModal.value = false;
  authError.value = '';
};

const toggleAuthMode = () => {
  authIsSignUp.value = !authIsSignUp.value;
  authError.value = '';
};

const submitAuth = async () => {
  authError.value = '';
  try {
    if (authIsSignUp.value) {
      await authStore.register(
        authForm.value.email,
        authForm.value.password,
        authForm.value.firstName,
        authForm.value.lastName
      );
    } else {
      await authStore.login(authForm.value.email, authForm.value.password);
    }
    showAuthModal.value = false;
    await createProject();
  } catch (err: any) {
    authError.value = err?.response?.data?.error || authStore.error || 'Authentication failed';
  }
};

const toggleFavorite = () => {
  const slug = currentTemplate.value?.slug;
  if (!slug) return;
  const favorites = new Set<string>(JSON.parse(localStorage.getItem('favorite_templates') || '[]'));
  if (favorites.has(slug)) favorites.delete(slug);
  else favorites.add(slug);
  localStorage.setItem('favorite_templates', JSON.stringify(Array.from(favorites)));
  isFavorite.value = favorites.has(slug);
};

const viewRelated = (slug: string) => {
  router.push(`/mockups/${slug}`);
};

const getTemplateDisplayName = (template: { name: string; seo?: { title?: string } }) => {
  return template.seo?.title?.trim() || template.name;
};

const formatNumber = (num: number) => {
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return String(num);
};

watch(
  () => route.params.slug,
  (slug) => {
    if (typeof slug === 'string' && slug) {
      loadTemplatePage(slug);
    }
  },
  { immediate: true }
);

watch(currentTemplate, () => {
  syncMeta();
});

onMounted(() => {
  syncFavoriteState();
});
</script>

<style scoped>
.template-detail {
  min-height: 100vh;
  background:
    radial-gradient(circle at top left, rgba(201, 169, 110, 0.08), transparent 32%),
    radial-gradient(circle at top right, rgba(34, 197, 94, 0.08), transparent 28%),
    var(--bg);
}

.template-detail::after {
  content: '';
  position: fixed;
  inset: 0;
  pointer-events: none;
  opacity: 0.025;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
  z-index: 0;
}

.main-container {
  position: relative;
  z-index: 1;
}

.btn-primary svg,
.btn-secondary svg,
.breadcrumb svg,
.template-category-tag svg,
.template-downloads svg,
.preview-nav svg,
.view-all-link svg {
  width: 16px;
  height: 16px;
  stroke: currentColor;
  stroke-width: 2;
  fill: none;
}

.btn-ghost,
.btn-primary,
.btn-secondary {
  border: none;
  cursor: pointer;
  font: inherit;
}

.btn-ghost {
  padding: 9px 18px;
  font-size: 13px;
  font-weight: 500;
  color: var(--text);
  border-radius: 8px;
  background: transparent;
}

.btn-ghost:hover {
  background: var(--bg-warm);
}

.btn-primary,
.btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: 10px;
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}

.btn-primary {
  padding: 10px 20px;
  color: #fff;
  background: var(--accent);
  box-shadow: 0 10px 30px rgba(201, 169, 110, 0.18);
}

.btn-primary:hover:not(:disabled) {
  background: var(--accent-hover);
  transform: translateY(-2px);
}

.btn-primary:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.btn-secondary {
  padding: 10px 20px;
  color: var(--text);
  background: rgba(255, 255, 255, 0.7);
  border: 1px solid var(--border);
}

.btn-secondary:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-light);
}

.btn-large {
  width: 100%;
  min-height: 56px;
  font-size: 15px;
  font-weight: 600;
}

.main-container {
  padding-top: 10px;
  min-height: 100vh;
}

.loading-state,
.error-state {
  min-height: calc(100vh - var(--nav-height));
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.spinner {
  width: 28px;
  height: 28px;
  border: 3px solid rgba(201, 169, 110, 0.12);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.breadcrumb-section {
  padding: 20px 28px;
  border-bottom: 1px solid var(--border-light);
}

.breadcrumb {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 13px;
  color: var(--text-muted);
}

.breadcrumb a:hover {
  color: var(--accent);
}

.preview-section,
.info-section {
  animation: fadeInUp 0.6s ease both;
}

.info-section {
  animation-delay: 0.1s;
}

.preview-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.preview-main {
  position: relative;
  aspect-ratio: 4 / 3;
  border-radius: 20px;
  overflow: hidden;
  background: linear-gradient(135deg, var(--bg-warm) 0%, var(--bg-deep) 100%);
  box-shadow: 0 24px 60px rgba(10, 10, 10, 0.06);
}

.preview-main img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-badge {
  position: absolute;
  top: 16px;
  left: 16px;
  padding: 6px 14px;
  border-radius: 999px;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.preview-badge.free {
  background: linear-gradient(135deg, #10b981, #22c55e);
}

.preview-badge.pro {
  background: linear-gradient(135deg, #0a0a0a, #737373);
}

.preview-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.92);
  color: var(--text);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 30px rgba(10, 10, 10, 0.08);
}

.preview-nav:hover {
  transform: translateY(-50%) scale(1.06);
}

.preview-nav.prev {
  left: 16px;
}

.preview-nav.next {
  right: 16px;
}

.preview-thumbs {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.thumb-item {
  width: 84px;
  height: 84px;
  padding: 0;
  overflow: hidden;
  border-radius: 14px;
  border: 2px solid transparent;
  opacity: 0.68;
  background: var(--surface);
}

.thumb-item:hover,
.thumb-item.active {
  border-color: var(--accent);
  opacity: 1;
}

.thumb-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.info-section {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.template-header {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.template-category-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: fit-content;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  color: var(--accent);
  background: var(--accent-light);
}

.template-title,
.related-title {
  font-family: var(--font-display);
  letter-spacing: -0.02em;
  color: var(--dark);
}

.template-title {
  font-size: 40px;
  font-weight: 500;
  line-height: 1.08;
}

.template-meta-row {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

.template-rating,
.template-downloads {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text-secondary);
  font-size: 13px;
}

.stars {
  display: flex;
  gap: 2px;
}

.stars svg {
  width: 16px;
  height: 16px;
  fill: #c9a96e;
}

.stars svg.muted {
  fill: #e5e5e5;
}

.template-description {
  font-size: 15px;
  line-height: 1.75;
  color: var(--text-secondary);
}

.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.tag-chip {
  padding: 8px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid var(--border);
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 500;
}

.features-section,
.specs-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.section-subtitle {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.features-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  background: rgba(255, 255, 255, 0.8);
  border: 1px solid var(--border);
  border-radius: 14px;
  font-size: 14px;
  color: var(--text);
}

.feature-item svg {
  width: 18px;
  height: 18px;
  stroke: var(--success);
  stroke-width: 2;
  fill: none;
  flex-shrink: 0;
}

.specs-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.spec-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px;
  border-radius: 16px;
  border: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.84);
}

.spec-label {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.spec-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--dark);
}

.material-card {
  grid-column: 1 / -1;
}

.material-card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 18px;
}

.material-card-head strong {
  display: block;
  margin-top: 8px;
  color: var(--dark);
  font-size: 20px;
  line-height: 1.2;
}

.material-color-chip {
  flex: 0 0 auto;
  width: 46px;
  height: 46px;
  border-radius: 14px;
  border: 1px solid rgba(10, 10, 10, 0.12);
  box-shadow: inset 0 0 0 3px rgba(255, 255, 255, 0.72);
}

.material-properties {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.material-property {
  display: grid;
  gap: 5px;
  padding: 12px;
  border-radius: 14px;
  border: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.68);
}

.material-property span,
.material-transform-row span,
.material-texture-item span {
  color: var(--text-muted);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.material-property strong,
.material-transform-row strong,
.material-texture-item strong {
  min-width: 0;
  color: var(--dark);
  font-size: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.material-texture-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 16px;
}

.material-texture-item {
  min-width: 0;
  display: grid;
  gap: 5px;
  padding: 12px;
  border-radius: 14px;
  border: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.76);
  text-decoration: none;
}

.material-transform-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 16px;
}

.material-transform-row span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 34px;
  padding: 0 11px;
  border-radius: 999px;
  background: rgba(10, 10, 10, 0.04);
}

.actions-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 20px;
  border-top: 1px solid var(--border);
}

.action-note {
  text-align: center;
  font-size: 12px;
  color: var(--text-muted);
}

.related-section {
  max-width: 1400px;
  margin: 0 auto;
  padding: 48px 28px 64px;
  border-top: 1px solid var(--border);
}

.faq-section {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 28px 64px;
}

.faq-header {
  max-width: 720px;
  margin-bottom: 24px;
}

.faq-title {
  margin: 0 0 10px;
  font-size: 30px;
  font-weight: 500;
}

.faq-header p {
  margin: 0;
  color: var(--text-secondary);
  line-height: 1.7;
}

.faq-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.faq-item {
  padding: 22px 24px;
  border-radius: 18px;
  border: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.86);
}

.faq-item h3 {
  margin: 0 0 10px;
  font-size: 18px;
  font-weight: 600;
}

.faq-item p {
  margin: 0;
  color: var(--text-secondary);
  line-height: 1.7;
}

.related-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 24px;
}

.related-title {
  font-size: 30px;
  font-weight: 500;
}

.view-all-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--accent);
  font-size: 14px;
  font-weight: 600;
}

.view-all-link:hover {
  gap: 10px;
}

.related-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 24px;
}

.related-card {
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.9);
  cursor: pointer;
  transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.28s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.28s ease;
}

.related-card:hover {
  transform: translateY(-4px);
  border-color: var(--accent);
  box-shadow: 0 24px 50px rgba(10, 10, 10, 0.06);
}

.related-preview {
  aspect-ratio: 4 / 5;
  overflow: hidden;
  background: linear-gradient(135deg, var(--bg-warm) 0%, var(--bg-deep) 100%);
}

.related-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.related-card:hover .related-preview img {
  transform: scale(1.05);
}

.related-info {
  padding: 16px;
}

.related-name {
  margin: 0 0 6px;
  font-size: 15px;
  font-weight: 600;
  color: var(--dark);
}

.related-meta {
  font-size: 12px;
  color: var(--text-muted);
}

.auth-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1100;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(10, 10, 10, 0.35);
  backdrop-filter: blur(14px);
}

.auth-modal {
  position: relative;
  width: min(760px, calc(100vw - 32px));
  border-radius: 24px;
  overflow: hidden;
  background:
    linear-gradient(135deg, rgba(201, 169, 110, 0.06), transparent 32%),
    linear-gradient(180deg, #ffffff, #fafafa);
  box-shadow: 0 30px 80px rgba(10, 10, 10, 0.18);
}

.auth-close {
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 2;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  color: var(--text-secondary);
  cursor: pointer;
}

.auth-close svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
}

.auth-modal-content {
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  min-height: 460px;
}

.auth-copy {
  padding: 40px 36px;
  background: var(--dark);
  color: #fff;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 18px;
}

.auth-brand {
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 600;
}

.auth-copy h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 38px;
  font-weight: 500;
  line-height: 1.05;
}

.auth-copy p {
  margin: 0;
  color: rgba(255, 255, 255, 0.72);
  font-size: 15px;
  line-height: 1.7;
}

.auth-form {
  padding: 40px 36px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 18px;
}

.auth-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.auth-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.auth-field label {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
}

.auth-field input {
  width: 100%;
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: #fff;
  color: var(--text);
  font: inherit;
}

.auth-field input:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(201, 169, 110, 0.1);
}

.auth-error {
  padding: 12px 14px;
  border: 1px solid #fecaca;
  border-radius: 12px;
  background: #fef2f2;
  color: #dc2626;
  font-size: 13px;
}

.auth-submit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 48px;
  border: none;
  border-radius: 12px;
  background: var(--accent);
  color: #fff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.auth-submit:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.auth-switch {
  margin: 0;
  color: var(--text-secondary);
  font-size: 14px;
  text-align: center;
}

.auth-switch button {
  border: none;
  background: transparent;
  color: var(--accent);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.auth-spinner {
  width: 18px;
  height: 18px;
}

.detail-hero,
.seo-copy-section,
.related-section,
.faq-section {
  width: min(1400px, calc(100% - 56px));
  margin: 0 auto;
}

.detail-hero {
  display: grid;
  gap: 18px;
  padding: 34px 0 18px;
}

.seo-copy-card,
.related-section,
.faq-section {
  border: 1px solid rgba(10, 10, 10, 0.08);
  border-radius: 28px;
  background: rgba(255, 255, 255, 0.82);
  box-shadow: 0 24px 80px rgba(10, 10, 10, 0.04);
  backdrop-filter: blur(18px);
}

.detail-intro-copy {
  display: grid;
  gap: 18px;
  max-width: 920px;
}

.editor-stage-section {
  padding: 0;
}

.embedded-editor-wrap {
  overflow: hidden;
}

.editor-inline-state {
  display: grid;
  gap: 18px;
  padding: 20px 0 8px;
  border-top: 1px solid rgba(10, 10, 10, 0.1);
}

.browse-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 8px 0 0;
}

.browse-mode-copy {
  display: grid;
  gap: 6px;
}

.browse-mode-copy strong {
  font-size: 18px;
  line-height: 1.2;
  color: var(--text);
}

.browse-mode-copy p {
  margin: 0;
  max-width: 640px;
  color: var(--text-secondary);
  line-height: 1.7;
}

.browse-mode-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.browse-feature-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.seo-copy-section {
  display: grid;
  gap: 22px;
  padding: 10px 0 24px;
}

.seo-copy-header {
  display: grid;
  gap: 6px;
}

.seo-copy-header h2,
.seo-copy-lead p {
  margin: 0;
  color: var(--text-secondary);
  line-height: 1.8;
}

.seo-copy-header h2 {
  font-size: clamp(28px, 4vw, 42px);
  line-height: 1.05;
  color: var(--text);
}

.seo-copy-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.seo-copy-card {
  padding: 24px;
}

.seo-copy-lead {
  grid-column: 1 / -1;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(18px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 1080px) {
  .seo-copy-grid {
    grid-template-columns: 1fr;
  }

  .browse-feature-strip {
    grid-template-columns: 1fr;
  }

  .browse-toolbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .related-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .breadcrumb-section,
  .detail-hero,
  .seo-copy-section,
  .related-section,
  .faq-section {
    width: min(100%, calc(100% - 40px));
  }

  .template-title {
    font-size: 30px;
  }

  .features-list,
  .specs-grid,
  .faq-list,
  .related-grid {
    grid-template-columns: 1fr;
  }

  .seo-copy-card,
  .related-section,
  .faq-section {
    border-radius: 22px;
  }

  .seo-copy-card {
    padding: 20px;
  }

  .preview-thumbs {
    gap: 10px;
  }

  .thumb-item {
    width: 72px;
    height: 72px;
  }

  .related-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .auth-modal-content {
    grid-template-columns: 1fr;
  }

  .auth-copy,
  .auth-form {
    padding: 28px 22px;
  }

  .auth-copy h2 {
    font-size: 30px;
  }

  .auth-row {
    grid-template-columns: 1fr;
  }
}
</style>

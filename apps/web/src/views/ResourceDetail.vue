<template>
  <div class="resource-detail-page">
    <PublicHeader />

    <main class="resource-main">
      <div v-if="templateStore.loading" class="loading-state">
        <div class="spinner"></div>
        <span>Loading resource...</span>
      </div>

      <template v-else-if="currentTemplate">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" /></svg>
          <a href="/resources">Resources</a>
          <svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" /></svg>
          <a href="/resources/clo3d-templates">CLO3D Templates</a>
          <svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" /></svg>
          <span>{{ displayTitle }}</span>
        </nav>

        <section class="hero">
          <div class="media-panel">
            <img :src="heroImage" :alt="displayTitle" />
          </div>

          <div class="copy-panel">
            <div class="eyebrow">CLO3D resource detail</div>
            <h1>{{ displayTitle }}</h1>
            <p>{{ currentTemplate.description || defaultDescription }}</p>

            <div v-if="displayTags.length" class="tag-row">
              <span v-for="tag in displayTags" :key="tag">{{ tag }}</span>
            </div>

            <div class="download-actions">
              <a
                class="download-btn primary"
                :class="{ disabled: !svgDownloadUrl }"
                :href="svgDownloadUrl || undefined"
                :download="svgDownloadName"
              >
                <svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                Download SVG
              </a>
              <a
                class="download-btn"
                :class="{ disabled: !mdDownloadUrl }"
                :href="mdDownloadUrl || undefined"
                :download="mdDownloadName"
              >
                <svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M9 15h6" /><path d="M9 11h2" /></svg>
                Download MD
              </a>
            </div>
          </div>
        </section>

        <section class="resource-grid">
          <article class="info-section">
            <div class="section-head">
              <span class="eyebrow">Highlights</span>
              <h2>What is included</h2>
            </div>
            <div class="feature-list">
              <div v-for="feature in featureItems" :key="feature" class="feature-item">
                <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" /></svg>
                <span>{{ feature }}</span>
              </div>
            </div>
          </article>

          <article class="info-section">
            <div class="section-head">
              <span class="eyebrow">Specs</span>
              <h2>Resource parameters</h2>
            </div>
            <div class="spec-list">
              <div v-for="spec in specItems" :key="spec.label" class="spec-item">
                <span>{{ spec.label }}</span>
                <strong>{{ spec.value }}</strong>
              </div>
            </div>
          </article>
        </section>

        <section class="overview-section">
          <div class="section-head">
            <span class="eyebrow">Overview</span>
            <h2>Use this file in your garment workflow</h2>
          </div>
          <div class="overview-copy">
            <p v-for="paragraph in overviewParagraphs" :key="paragraph">{{ paragraph }}</p>
          </div>
        </section>
      </template>

      <div v-else class="error-state">
        <p>Resource not found.</p>
        <a href="/resources/clo3d-templates" class="download-btn primary">Browse resources</a>
      </div>
    </main>

    <PublicFooter />
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue';
import { useRoute } from '@/router/mpa-compat';
import PublicFooter from '@components/PublicFooter.vue';
import PublicHeader from '@components/PublicHeader.vue';
import { useTemplateStore } from '@stores';
import { applySeo, buildCanonicalUrl, setStructuredData } from '@utils/seo';
import { resolveMediaUrl } from '@utils/media';

const route = useRoute();
const templateStore = useTemplateStore();
const currentTemplate = computed(() => templateStore.currentTemplate);
const defaultDescription = 'A downloadable CLO3D-ready garment resource with pattern data, preview assets, and production notes for digital fashion workflows.';

const displayTitle = computed(() => currentTemplate.value?.seo?.title?.trim() || currentTemplate.value?.name || 'CLO3D Resource');
const heroImage = computed(() => currentTemplate.value?.thumbnail || currentTemplate.value?.images?.[0] || '');
const displayTags = computed(() => (currentTemplate.value?.tags || []).slice(0, 7));
const svgDownloadUrl = computed(() => resolveMediaUrl(currentTemplate.value?.pattern2D?.svg || ''));
const mdDownloadUrl = computed(() => currentTemplate.value?.mdContent || '');
const safeSlug = computed(() => currentTemplate.value?.slug || 'clo3d-resource');
const svgDownloadName = computed(() => `${safeSlug.value}.svg`);
const mdDownloadName = computed(() => `${safeSlug.value}.md`);

const featureItems = computed(() => {
  const template = currentTemplate.value;
  if (!template) return [];
  if (template.featureList?.length) return template.featureList.filter(Boolean).slice(0, 8);

  const features = new Set<string>();
  if (template.pattern2D?.svg) features.add('Downloadable 2D SVG pattern');
  if (template.mdContent) features.add('Markdown documentation included');
  if ((template.pattern2D?.pieces || []).length) features.add(`${template.pattern2D?.pieces?.length} mapped pattern pieces`);
  if (template.model3D?.glb || template.model3D?.obj) features.add('3D model reference available');
  if ((template.model3D?.textures || []).length) features.add('Texture assets included');
  if (template.tags.length) template.tags.slice(0, 3).forEach((tag) => features.add(tag));
  features.add(template.isPro ? 'Pro resource workflow' : 'Free resource workflow');
  return Array.from(features).slice(0, 8);
});

const specItems = computed(() => {
  const template = currentTemplate.value;
  if (!template) return [];
  if (template.specifications?.length) {
    return template.specifications.filter((item) => item.label && item.value).slice(0, 8);
  }

  const formats = [
    template.pattern2D?.svg ? 'SVG' : null,
    template.mdContent ? 'MD' : null,
    template.model3D?.glb ? 'GLB' : null,
    template.model3D?.obj ? 'OBJ' : null,
    template.model3D?.mtl ? 'MTL' : null
  ].filter(Boolean).join(', ') || 'Resource bundle';

  return [
    { label: 'Formats', value: formats },
    { label: 'Category', value: template.category || 'CLO3D resource' },
    { label: 'Pattern pieces', value: template.pattern2D?.pieces?.length ? String(template.pattern2D.pieces.length) : 'Not specified' },
    { label: 'Pattern canvas', value: template.pattern2D?.width && template.pattern2D?.height ? `${template.pattern2D.width} x ${template.pattern2D.height}` : 'Not specified' },
    { label: 'Textures', value: template.model3D?.textures?.length ? `${template.model3D.textures.length} included` : 'None' },
    { label: 'Access', value: template.isPro ? 'Pro' : 'Free' }
  ];
});

const overviewParagraphs = computed(() => {
  const formatValue = specItems.value.find((item) => item.label === 'Formats')?.value || 'downloadable files';
  return [
    `${displayTitle.value} is organized as a resource-first CLO3D asset page. It gives designers the preview, production context, and direct files without opening the browser editor.`,
    `The current bundle exposes ${formatValue}. Use the SVG for pattern inspection or vector-friendly handoff, and use the Markdown document for notes, setup details, or publishing copy.`
  ];
});

const syncMeta = () => {
  const template = currentTemplate.value;
  if (!template) return;
  const canonical = buildCanonicalUrl(`/resource-detail/${template.slug}`);
  const description = template.seo?.description || template.description || defaultDescription;

  applySeo({
    title: template.seo?.title || `${displayTitle.value} | CLO3D Resource Download`,
    description,
    keywords: template.seo?.keywords || template.tags,
    canonical,
    image: heroImage.value,
    type: 'product'
  });

  setStructuredData('resource-detail-schema', [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: displayTitle.value,
      description,
      image: heroImage.value ? [heroImage.value] : [],
      category: template.category,
      brand: { '@type': 'Brand', name: 'Cloz Design' },
      url: canonical
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: buildCanonicalUrl('/') },
        { '@type': 'ListItem', position: 2, name: 'Resources', item: buildCanonicalUrl('/resources') },
        { '@type': 'ListItem', position: 3, name: 'CLO3D Templates', item: buildCanonicalUrl('/resources/clo3d-templates') },
        { '@type': 'ListItem', position: 4, name: displayTitle.value, item: canonical }
      ]
    }
  ]);
};

const loadResource = async (slug: string) => {
  try {
    await templateStore.fetchTemplate(slug);
    syncMeta();
  } catch {
    templateStore.currentTemplate = null;
  }
};

watch(
  () => route.params.slug,
  (slug) => {
    if (typeof slug === 'string' && slug) loadResource(slug);
  },
  { immediate: true }
);

watch(currentTemplate, syncMeta);
</script>

<style scoped>
.resource-detail-page {
  min-height: 100vh;
  background: #fbfaf7;
  color: #161412;
}

.resource-main {
  width: min(1180px, calc(100% - 40px));
  margin: 0 auto;
  padding: 42px 0 86px;
}

.breadcrumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 26px;
  color: #7f7871;
  font-size: 13px;
}

.breadcrumb a {
  color: #4f4944;
  text-decoration: none;
}

.breadcrumb svg,
.download-btn svg,
.feature-item svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1.02fr) minmax(360px, 0.98fr);
  gap: 34px;
  align-items: stretch;
}

.media-panel {
  min-height: 520px;
  background: #f0ede8;
  border: 1px solid rgba(22, 20, 18, 0.08);
  overflow: hidden;
}

.media-panel img {
  width: 100%;
  height: 100%;
  min-height: 520px;
  object-fit: cover;
  display: block;
}

.copy-panel {
  display: grid;
  align-content: center;
  gap: 20px;
  padding: 34px 0;
}

.eyebrow {
  color: #9b6c2f;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

h1,
h2 {
  margin: 0;
  font-family: var(--font-display);
  color: #111;
}

h1 {
  font-size: clamp(42px, 5vw, 72px);
  line-height: 0.96;
}

h2 {
  font-size: clamp(30px, 3vw, 44px);
  line-height: 1.02;
}

p {
  margin: 0;
  color: #6f6861;
  font-size: 17px;
  line-height: 1.8;
}

.tag-row,
.download-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.tag-row span {
  padding: 8px 11px;
  border: 1px solid rgba(22, 20, 18, 0.1);
  background: #fff;
  color: #5f5851;
  font-size: 12px;
  font-weight: 700;
}

.download-actions {
  margin-top: 4px;
}

.download-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-height: 46px;
  padding: 0 18px;
  border: 1px solid rgba(22, 20, 18, 0.14);
  background: #fff;
  color: #161412;
  text-decoration: none;
  font-weight: 700;
}

.download-btn.primary {
  border-color: #161412;
  background: #161412;
  color: #fff;
}

.download-btn.disabled {
  pointer-events: none;
  opacity: 0.42;
}

.resource-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-top: 42px;
}

.info-section,
.overview-section {
  padding: 28px;
  border: 1px solid rgba(22, 20, 18, 0.08);
  background: rgba(255, 255, 255, 0.76);
}

.section-head {
  display: grid;
  gap: 10px;
  margin-bottom: 22px;
}

.feature-list,
.spec-list,
.overview-copy {
  display: grid;
  gap: 12px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 42px;
  color: #27231f;
  font-weight: 700;
}

.feature-item svg {
  color: #9b6c2f;
}

.spec-item {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  padding: 12px 0;
  border-bottom: 1px solid rgba(22, 20, 18, 0.08);
}

.spec-item:last-child {
  border-bottom: 0;
}

.spec-item span {
  color: #7f7871;
}

.spec-item strong {
  color: #171412;
  text-align: right;
}

.overview-section {
  margin-top: 24px;
}

.loading-state,
.error-state {
  min-height: 420px;
  display: grid;
  place-items: center;
  gap: 14px;
  color: #6f6861;
}

@media (max-width: 920px) {
  .resource-main {
    width: min(100% - 28px, 720px);
    padding-top: 28px;
  }

  .hero,
  .resource-grid {
    grid-template-columns: 1fr;
  }

  .media-panel,
  .media-panel img {
    min-height: 360px;
  }

  .copy-panel {
    padding: 0;
  }
}
</style>

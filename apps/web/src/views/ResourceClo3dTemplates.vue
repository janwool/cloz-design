<template>
  <div class="resource-detail page-clo3d">
    <PublicHeader />

    <section class="hero">
      <div class="container hero-grid">
        <div>
          <div class="eyebrow">CLO3D mockup hub</div>
          <h1>CLO3D mockups for 3D garment design, mockups, and digital sampling</h1>
          <p>
            Use this page as the main landing area for people searching for CLO3D mockups, apparel mockups,
            and reusable garment assets. It should grow into a parent category with linked subpages for
            t-shirts, jackets, dresses, hoodies, and more.
          </p>
        </div>
        <div class="hero-card">
          <div class="stat-row"><span>Primary keyword</span><strong>clo3d mockups</strong></div>
          <div class="stat-row"><span>Search intent</span><strong>Download and reuse</strong></div>
          <div class="stat-row"><span>Best CTA</span><strong>Browse mockups</strong></div>
        </div>
      </div>
    </section>

    <section class="content">
      <div class="container detail-grid">
        <article class="detail-card">
          <div class="eyebrow">What belongs here</div>
          <h2>Build a category that solves both discovery and workflow needs</h2>
          <p>
            Strong CLO3D mockup pages should include preview imagery, category-specific copy, compatibility notes,
            download or editor entry points, and FAQs about formats, use cases, and workflow fit.
          </p>
        </article>
        <article class="detail-card">
          <div class="eyebrow">Recommended subpages</div>
          <ul>
            <li><a href="/resources/clo3d-templates/t-shirts">/resources/clo3d-templates/t-shirts</a></li>
            <li><a href="/resources/clo3d-templates/jackets">/resources/clo3d-templates/jackets</a></li>
            <li>/resources/clo3d-templates/dresses</li>
            <li><a href="/resources/clo3d-templates/hoodies">/resources/clo3d-templates/hoodies</a></li>
            <li>/resources/clo3d-templates/pants</li>
          </ul>
        </article>
      </div>
    </section>

    <section class="template-section">
      <div class="container">
        <div class="section-head">
          <div class="eyebrow">Template library</div>
          <h2>Browse live CLO3D mockup templates</h2>
        </div>

        <div v-if="loading" class="loading-state">Loading templates...</div>
        <div v-else-if="!templates.length" class="loading-state">No templates available yet.</div>
        <div v-else class="template-grid">
          <a
            v-for="template in templates"
            :key="template._id"
            :href="`/resource-detail/${template.slug}`"
            class="template-card"
          >
            <div class="template-thumb">
              <img :src="template.thumbnail" :alt="template.name" />
            </div>
            <div class="template-body">
              <strong>{{ template.name }}</strong>
              <span>{{ template.category }} · {{ formatNumber(template.downloads) }} downloads</span>
            </div>
          </a>
        </div>
      </div>
    </section>

    <section class="faq">
      <div class="container">
        <div class="section-head">
          <div class="eyebrow">FAQ</div>
          <h2>Common questions users search around CLO3D mockups</h2>
        </div>
        <div class="faq-grid">
          <article class="faq-item">
            <h3>What are CLO3D mockups used for?</h3>
            <p>They help designers start from reusable garment structures, speed up mockups, and reduce repetitive setup work in digital fashion workflows.</p>
          </article>
          <article class="faq-item">
            <h3>Which categories should rank first?</h3>
            <p>T-shirts, hoodies, jackets, and dresses usually make the best first wave because they map clearly to commercial apparel search intent.</p>
          </article>
          <article class="faq-item">
            <h3>What should each mockup page include?</h3>
            <p>Preview images, specs, file details, use cases, FAQs, and links to related mockups or resources.</p>
          </article>
        </div>
      </div>
    </section>

    <PublicFooter />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import PublicFooter from '@components/PublicFooter.vue';
import PublicHeader from '@components/PublicHeader.vue';
import type { Template } from '@stores/template';
import { api } from '@utils/api';
import { resolveMediaUrl } from '@utils/media';
import { getSiteUrl, setStructuredData } from '@utils/seo';

const templates = ref<Template[]>([]);
const loading = ref(true);

const formatNumber = (num: number) => {
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return `${num}`;
};

onMounted(async () => {
  try {
    const response = await api.get('/templates', {
      params: { limit: 12, sortBy: 'downloads', order: 'desc' }
    });
    templates.value = (response.data.templates || []).map((template: Template) => ({
      ...template,
      thumbnail: resolveMediaUrl(template.thumbnail)
    }));

    setStructuredData('resource-clo3d-templates-schema', {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'CLO3D Mockup Templates',
      itemListElement: templates.value.map((template, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `${getSiteUrl()}/resource-detail/${template.slug}`,
        name: template.name
      }))
    });
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.resource-detail {
  min-height: 100vh;
  background: linear-gradient(180deg, #ffffff 0%, #fff 100%);
}

.hero,
.content,
.template-section,
.faq {
  padding: 56px 0 72px;
}

.hero-grid,
.detail-grid,
.faq-grid {
  display: grid;
  gap: 22px;
}

.hero-grid,
.detail-grid {
  grid-template-columns: 1.15fr 0.85fr;
}

.faq-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.section-head {
  max-width: 780px;
  margin-bottom: 24px;
}

.eyebrow {
  text-transform: uppercase;
  letter-spacing: 0.14em;
  font-size: 11px;
  font-weight: 700;
  color: #c9a96e;
}

h1,
.section-head h2,
.detail-card h2 {
  margin-top: 14px;
  font-family: var(--font-display);
  color: #0a0a0a;
  line-height: 0.98;
}

.template-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
}

.template-card {
  display: grid;
  overflow: hidden;
  border: 1px solid rgba(10, 10, 10, 0.08);
  border-radius: 18px;
  background: #fff;
  color: inherit;
  text-decoration: none;
  box-shadow: 0 18px 44px rgba(10, 10, 10, 0.04);
}

.template-thumb {
  aspect-ratio: 4 / 3;
  background: #f2f2f2;
  overflow: hidden;
}

.template-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.template-body {
  display: grid;
  gap: 6px;
  padding: 14px;
}

.template-body strong {
  color: #0a0a0a;
  font-size: 15px;
  line-height: 1.25;
}

.template-body span,
.loading-state {
  color: #737373;
  font-size: 13px;
}

h1 {
  font-size: clamp(42px, 5vw, 66px);
}

.section-head h2,
.detail-card h2 {
  font-size: clamp(32px, 4vw, 48px);
}

p,
li {
  color: #737373;
  line-height: 1.8;
  font-size: 17px;
}

.hero-card,
.detail-card,
.faq-item {
  padding: 24px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.84);
  border: 1px solid rgba(10, 10, 10, 0.08);
  box-shadow: 0 18px 44px rgba(10, 10, 10, 0.04);
}

.stat-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 0;
  border-bottom: 1px solid rgba(10, 10, 10, 0.05);
}

.stat-row:last-child {
  border-bottom: 0;
}

.stat-row span {
  color: #737373;
}

.stat-row strong,
.faq-item h3 {
  color: #0a0a0a;
}

ul {
  margin-top: 16px;
  padding-left: 18px;
  display: grid;
  gap: 8px;
}

.faq-item h3 {
  margin-bottom: 10px;
  font-size: 20px;
}

@media (max-width: 980px) {
  .hero-grid,
  .detail-grid,
  .faq-grid,
  .template-grid {
    grid-template-columns: 1fr;
  }

}
</style>

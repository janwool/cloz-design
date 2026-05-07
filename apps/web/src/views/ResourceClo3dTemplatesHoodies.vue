<template>
  <div class="subcategory-page">
    <PublicHeader />

    <section class="hero">
      <div class="container hero-grid">
        <div>
          <div class="eyebrow">CLO3D hoodie mockups</div>
          <h1>Hoodie CLO3D mockups for streetwear mockups, creator merch, and digital previews</h1>
          <p>
            Hoodie mockup searches overlap with streetwear, merch, and creator-brand workflows.
            That makes them useful long-tail pages for both commercial discovery and educational content support.
          </p>
        </div>
        <div class="hero-card">
          <div class="stat-row"><span>Main keyword</span><strong>hoodie clo3d mockup</strong></div>
          <div class="stat-row"><span>Best use case</span><strong>Streetwear and creator merch</strong></div>
          <div class="stat-row"><span>Parent page</span><strong>/resources/clo3d-templates</strong></div>
        </div>
      </div>
    </section>

    <section class="blocks">
      <div class="container block-grid">
        <article class="block-card">
          <div class="eyebrow">Opportunity</div>
          <h2>Hoodie pages connect search traffic with strong commercial visuals</h2>
          <p>
            Hoodie mockups are useful for print placement, oversized silhouettes, ecommerce previews, and creator-brand visuals.
            A focused category page can rank for specific terms while linking back into the wider mockup collection.
          </p>
        </article>
        <article class="block-card">
          <div class="eyebrow">Content checklist</div>
          <ul>
            <li>Pullover and zip-up variants</li>
            <li>Front, back, and sleeve print zones</li>
            <li>Streetwear presentation examples</li>
            <li>Category-specific FAQ content</li>
            <li>Links to t-shirts and jackets</li>
          </ul>
        </article>
      </div>
    </section>

    <section class="template-section">
      <div class="container">
        <div class="section-head">
          <div class="eyebrow">Live mockups</div>
          <h2>Featured hoodie mockups</h2>
        </div>
        <div v-if="loading" class="loading-state">Loading hoodie mockups...</div>
        <div v-else class="template-grid">
          <a
            v-for="template in templates"
            :key="template._id"
            :href="`/mockups/${template.slug}`"
            class="template-card"
          >
            <div class="template-thumb">
              <img :src="template.thumbnail" :alt="template.name" />
            </div>
            <div class="template-body">
              <strong>{{ template.name }}</strong>
              <span>{{ formatNumber(template.downloads) }} downloads</span>
            </div>
          </a>
        </div>
      </div>
    </section>

    <section class="faq-section">
      <div class="container">
        <div class="section-head">
          <div class="eyebrow">FAQ</div>
          <h2>Questions people ask before choosing hoodie mockups</h2>
        </div>
        <div class="faq-grid">
          <article v-for="faq in faqs" :key="faq.question" class="faq-card">
            <h3>{{ faq.question }}</h3>
            <p>{{ faq.answer }}</p>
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
import { api } from '@utils/api';
import { resolveMediaUrl } from '@utils/media';
import type { Template } from '@stores/template';
import { getSiteUrl, setStructuredData } from '@utils/seo';

const templates = ref<Template[]>([]);
const loading = ref(true);
const faqs = [
  {
    question: 'Why are hoodie mockups useful for both SEO and conversion?',
    answer: 'Hoodie searches combine clear product intent with strong visual-commercial use cases like streetwear, merch, and ecommerce presentation.'
  },
  {
    question: 'What should a hoodie category page explain?',
    answer: 'It should explain print zones, pullover versus zip-up differences, oversized presentation needs, and related garment categories.'
  },
  {
    question: 'How does this page support the wider site structure?',
    answer: 'It adds another apparel-specific category under the CLO3D mockup hub and strengthens internal linking between commercial and informational pages.'
  }
];

const formatNumber = (num: number) => {
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return `${num}`;
};

onMounted(async () => {
  try {
    const response = await api.get('/templates', { params: { category: 'hoodies', limit: 6, sortBy: 'downloads', order: 'desc' } });
    templates.value = (response.data.templates || []).map((template: Template) => ({
      ...template,
      thumbnail: resolveMediaUrl(template.thumbnail)
    }));
    const url = `${getSiteUrl()}/resources/clo3d-templates/hoodies`;

    setStructuredData('resource-hoodies-schema', [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: getSiteUrl() },
          { '@type': 'ListItem', position: 2, name: 'Resources', item: `${getSiteUrl()}/resources` },
          { '@type': 'ListItem', position: 3, name: 'CLO3D Mockups', item: `${getSiteUrl()}/resources/clo3d-templates` },
          { '@type': 'ListItem', position: 4, name: 'Hoodie CLO3D Mockups', item: url }
        ]
      },
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Featured Hoodie CLO3D Mockups',
        itemListElement: templates.value.map((template, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          url: `${getSiteUrl()}/mockups/${template.slug}`,
          name: template.name
        }))
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer
          }
        }))
      }
    ]);
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.subcategory-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #fafafa 0%, #fff 100%);
}

.hero,
.blocks,
.template-section,
.faq-section {
  padding: 56px 0 72px;
}

.hero-grid,
.block-grid {
  display: grid;
  gap: 22px;
  grid-template-columns: 1.15fr 0.85fr;
}

.eyebrow {
  text-transform: uppercase;
  letter-spacing: 0.14em;
  font-size: 11px;
  font-weight: 700;
  color: #c9a96e;
}

h1,
.block-card h2 {
  margin-top: 14px;
  font-family: var(--font-display);
  color: #0a0a0a;
  line-height: 0.98;
}

h1 {
  font-size: clamp(42px, 5vw, 66px);
}

.block-card h2 {
  font-size: clamp(30px, 4vw, 44px);
}

p,
li {
  color: #737373;
  line-height: 1.8;
  font-size: 17px;
}

.hero-card,
.block-card {
  padding: 24px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(10, 10, 10, 0.06);
  box-shadow: 0 18px 44px rgba(22, 55, 47, 0.06);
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

.stat-row strong {
  color: #0a0a0a;
}

.section-head {
  margin-bottom: 22px;
}

.loading-state {
  color: #737373;
}

.template-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.template-card {
  display: block;
  overflow: hidden;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(10, 10, 10, 0.06);
  box-shadow: 0 18px 44px rgba(22, 55, 47, 0.06);
}

.template-thumb {
  aspect-ratio: 4 / 5;
  background: #fafafa;
}

.template-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.template-body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px;
}

.template-body strong {
  color: #0a0a0a;
}

.template-body span {
  color: #737373;
  font-size: 13px;
}

.faq-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.faq-card {
  padding: 20px;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(10, 10, 10, 0.06);
  box-shadow: 0 18px 44px rgba(22, 55, 47, 0.06);
}

.faq-card h3 {
  color: #0a0a0a;
  font-family: var(--font-display);
  font-size: 30px;
  line-height: 1.02;
}

.faq-card p {
  margin-top: 10px;
}

ul {
  margin-top: 16px;
  padding-left: 18px;
  display: grid;
  gap: 8px;
}

@media (max-width: 980px) {
  .hero-grid,
  .block-grid,
  .template-grid,
  .faq-grid {
    grid-template-columns: 1fr;
  }

}
</style>

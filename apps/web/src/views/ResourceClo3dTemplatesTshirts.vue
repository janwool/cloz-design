<template>
  <div class="subcategory-page">
    <PublicHeader />

    <section class="hero">
      <div class="container hero-grid">
        <div>
          <div class="eyebrow">CLO3D t-shirt mockups</div>
          <h1>T-shirt CLO3D mockups for apparel mockups, print placement, and digital sampling</h1>
          <p>
            This long-tail page targets users searching specifically for t-shirt CLO3D mockups. It is the right place
            for category copy, linked mockup cards, apparel use cases, and future FAQ content around print zones and garment variants.
          </p>
        </div>
        <div class="hero-card">
          <div class="stat-row"><span>Main keyword</span><strong>t-shirt clo3d mockup</strong></div>
          <div class="stat-row"><span>Best use case</span><strong>Graphics, merch, retail mockups</strong></div>
          <div class="stat-row"><span>Parent page</span><strong>/resources/clo3d-templates</strong></div>
        </div>
      </div>
    </section>

    <section class="blocks">
      <div class="container block-grid">
        <article class="block-card">
          <div class="eyebrow">Why this page ranks</div>
          <h2>T-shirts are one of the clearest commercial mockup searches</h2>
          <p>
            People searching for t-shirt mockups usually have direct design intent. They want a fast route into mockups,
            print placement, ecommerce visuals, or ready-made apparel structures.
          </p>
        </article>
        <article class="block-card">
          <div class="eyebrow">Content checklist</div>
          <ul>
            <li>Front and back preview imagery</li>
            <li>Print-area notes</li>
            <li>Fabric and fit variants</li>
            <li>FAQ about exports and use cases</li>
            <li>Links to hoodie and jacket pages</li>
          </ul>
        </article>
      </div>
    </section>

    <section class="template-section">
      <div class="container">
        <div class="section-head">
          <div class="eyebrow">Live mockups</div>
          <h2>Featured t-shirt mockups</h2>
        </div>
        <div v-if="loading" class="loading-state">Loading t-shirt mockups...</div>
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
          <h2>Questions people ask before choosing a t-shirt mockup</h2>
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
    question: 'What makes t-shirt mockups good for beginners and mockup work?',
    answer: 'T-shirt mockups usually have simple structure, obvious print zones, and fast visual feedback, which makes them ideal for both beginners and commercial mockup workflows.'
  },
  {
    question: 'What should a strong t-shirt category page include?',
    answer: 'It should include front and back previews, print-placement guidance, fabric or fit notes, related mockups, and links to adjacent categories like hoodies.'
  },
  {
    question: 'Why is this page useful for SEO?',
    answer: 'It targets a clear long-tail phrase, supports mockup-detail pages through internal links, and helps Google understand the site\'s apparel category structure.'
  }
];

const formatNumber = (num: number) => {
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return `${num}`;
};

onMounted(async () => {
  try {
    const response = await api.get('/templates', { params: { category: 't-shirts', limit: 6, sortBy: 'downloads', order: 'desc' } });
    templates.value = (response.data.templates || []).map((template: Template) => ({
      ...template,
      thumbnail: resolveMediaUrl(template.thumbnail)
    }));
    const url = `${getSiteUrl()}/resources/clo3d-templates/t-shirts`;

    setStructuredData('resource-tshirts-schema', [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: getSiteUrl() },
          { '@type': 'ListItem', position: 2, name: 'Resources', item: `${getSiteUrl()}/resources` },
          { '@type': 'ListItem', position: 3, name: 'CLO3D Mockups', item: `${getSiteUrl()}/resources/clo3d-templates` },
          { '@type': 'ListItem', position: 4, name: 'T-Shirt CLO3D Mockups', item: url }
        ]
      },
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Featured T-Shirt CLO3D Mockups',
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
  background: linear-gradient(180deg, #ffffff 0%, #fff 100%);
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
  background: rgba(255, 255, 255, 0.86);
  border: 1px solid rgba(10, 10, 10, 0.06);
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

.stat-row strong {
  color: #4a1023;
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
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(10, 10, 10, 0.06);
  box-shadow: 0 18px 44px rgba(10, 10, 10, 0.04);
}

.template-thumb {
  aspect-ratio: 4 / 5;
  background: #ffffff;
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
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(10, 10, 10, 0.06);
  box-shadow: 0 18px 44px rgba(10, 10, 10, 0.04);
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

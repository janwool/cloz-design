<template>
  <article class="article-page">
    <PublicHeader />

    <div class="container article-shell">
      <div class="eyebrow">Comparison</div>
      <h1>CLO3D vs ZBrush for Fashion Design</h1>
      <p class="lead">
        This comparison page should help readers understand that CLO3D and ZBrush solve different parts of a digital fashion workflow.
        The goal is not to force one winner, but to route users toward the right tool, file type, and resource path.
      </p>

      <section class="article-section">
        <h2>Where CLO3D is stronger</h2>
        <p>
          Garment construction, material simulation, and apparel-oriented iteration are the clearest reasons users choose CLO3D-focused workflows.
          If the task is fundamentally about clothing behavior, pattern logic, or apparel-specific previewing, CLO3D usually aligns more closely with the goal.
        </p>
        <p>
          This is also why CLO3D content performs well when paired with mockup categories. Readers comparing tools often still need a place to continue the workflow,
          and a strong mockup directory gives them that next step.
        </p>
      </section>

      <section class="article-section">
        <h2>Where ZBrush fits better</h2>
        <p>
          Sculpting-oriented tasks, concept refinement, and certain presentation workflows often lean closer to ZBrush-style files and resources.
          ZBrush can be more relevant where form exploration, detail shaping, or concept sculpting is the priority over garment-specific construction logic.
        </p>
        <p>
          That makes comparison pages strategically useful. They do not just answer a curiosity query. They help separate users into the right downstream paths:
          CLO3D mockup browsing, ZPRJ workflow education, or broader digital fashion resource discovery.
        </p>
      </section>

      <section class="article-section">
        <h2>How to turn comparison traffic into useful site journeys</h2>
        <p>
          Comparison content should send readers toward category pages, not leave them at a dead end. Someone who decides CLO3D is the better fit should be able to go directly
          into mockup categories. Someone who needs sculpting-oriented assets should be able to move directly into ZPRJ-related content.
        </p>
        <p>
          This matters for both SEO and conversion. It builds better internal linking, clarifies topical relationships, and helps readers keep moving.
        </p>
      </section>

      <section class="article-section">
        <h2>Next internal links</h2>
        <ul>
          <li><a href="/resources/clo3d-templates">CLO3D Mockups</a></li>
          <li><a href="/resources/zprj-downloads">ZPRJ Downloads</a></li>
          <li><a href="/blog/how-to-open-zprj-files">How to Open ZPRJ Files</a></li>
        </ul>
      </section>

      <section class="article-section faq-section">
        <h2>FAQ</h2>
        <div class="faq-list">
          <article class="faq-item" v-for="faq in faqs" :key="faq.question">
            <h3>{{ faq.question }}</h3>
            <p>{{ faq.answer }}</p>
          </article>
        </div>
      </section>
      <PublicFooter />
    </div>
  </article>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import PublicFooter from '@components/PublicFooter.vue';
import PublicHeader from '@components/PublicHeader.vue';
import { getSiteUrl, setStructuredData } from '@utils/seo';

const faqs = [
  {
    question: 'Is CLO3D better than ZBrush for all fashion work?',
    answer: 'No. CLO3D is usually stronger for garment-oriented construction and simulation, while ZBrush can be more useful for sculpting-driven concept work.'
  },
  {
    question: 'When should users go to mockup pages after reading a comparison?',
    answer: 'If they decide garment editing and apparel visualization are the main goal, mockup pages are usually the best next step.'
  },
  {
    question: 'Why is this comparison page useful for SEO?',
    answer: 'Comparison pages capture mixed-intent search traffic and help route readers into more specific category, mockup, or file-format pages.'
  }
];

onMounted(() => {
  const url = `${getSiteUrl()}/blog/clo3d-vs-zbrush-for-fashion-design`;

  setStructuredData('blog-clo3d-vs-zbrush-schema', [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: 'CLO3D vs ZBrush for Fashion Design',
      description: 'A comparison guide explaining where CLO3D and ZBrush each fit in digital fashion workflows.',
      author: {
        '@type': 'Organization',
        name: 'Cloz Design'
      },
      publisher: {
        '@type': 'Organization',
        name: 'Cloz Design'
      },
      mainEntityOfPage: url,
      url
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: getSiteUrl() },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${getSiteUrl()}/blog` },
        { '@type': 'ListItem', position: 3, name: 'CLO3D vs ZBrush for Fashion Design', item: url }
      ]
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
});
</script>

<style scoped>
.article-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #fafafa 0%, #fff 100%);
}

.article-shell {
  padding-top: 56px;
  padding-bottom: 80px;
  max-width: 900px;
}

.eyebrow {
  text-transform: uppercase;
  letter-spacing: 0.14em;
  font-size: 11px;
  font-weight: 700;
  color: #c9a96e;
}

h1,
h2 {
  font-family: var(--font-display);
  color: #0a0a0a;
  line-height: 1;
}

h1 {
  margin-top: 14px;
  font-size: clamp(42px, 5vw, 64px);
}

h2 {
  font-size: 34px;
}

.lead,
.article-section p,
.article-section li {
  color: #737373;
  font-size: 18px;
  line-height: 1.9;
}

.article-section {
  margin-top: 34px;
}

.article-section p,
.article-section ul {
  margin-top: 12px;
}

.article-section ul {
  padding-left: 18px;
}

.faq-list {
  display: grid;
  gap: 16px;
}

.faq-item {
  padding: 18px 20px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.84);
  border: 1px solid rgba(10, 10, 10, 0.06);
}

.faq-item h3 {
  font-family: var(--font-display);
  font-size: 28px;
  color: #0a0a0a;
  line-height: 1.05;
}

.faq-item p {
  margin-top: 10px;
}

</style>

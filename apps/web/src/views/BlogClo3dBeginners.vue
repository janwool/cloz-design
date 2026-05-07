<template>
  <article class="article-page">
    <PublicHeader />

    <div class="container article-shell">
      <div class="eyebrow">Beginner guide</div>
      <h1>How to Use CLO3D for Beginners</h1>
      <p class="lead">
        Beginners usually need three things from a CLO3D guide: what the software is for, how to start a first garment,
        and where mockups or reusable resources can save time. This article should answer all three clearly.
      </p>

      <section class="article-section">
        <h2>What beginners should learn first</h2>
        <p>
          Start with garment basics, avatar context, pattern pieces, fabric assignment, and how 2D and 3D views relate to each other.
          New users often struggle because they try to learn advanced garment simulation before understanding the core relationship between flat patterns and volume.
        </p>
        <p>
          A practical beginner path is simpler: learn how one garment panel becomes part of a wearable structure, understand seam logic,
          and watch how material choices change the way the garment behaves. Once that clicks, the rest of the workflow becomes easier to interpret.
        </p>
      </section>

      <section class="article-section">
        <h2>Set up a first workflow around mockups, not blank files</h2>
        <p>
          Mockups reduce setup time and help beginners understand garment structure faster than starting from a blank canvas.
          Instead of spending your first session drawing everything manually, use a mockup to study what a finished starting point looks like.
        </p>
        <p>
          This is also where your website can convert tutorial readers into resource users. A beginner tutorial should not stop at explanation.
          It should send readers toward pages where they can open ready-made apparel structures, compare categories, and start editing immediately.
        </p>
      </section>

      <section class="article-section">
        <h2>What beginners should practice after the first garment</h2>
        <p>
          After the first garment, the next useful exercises are variation and repetition. Change a sleeve length, alter silhouette width,
          swap a fabric, or test a graphic placement. Repeated controlled changes teach far more than jumping to a completely different garment type too early.
        </p>
        <p>
          For apparel-focused learning, t-shirts and hoodies are especially useful because they sit at the intersection of commercial demand,
          simple structure, and visually obvious changes. They are ideal for learning both design logic and mockup workflow.
        </p>
      </section>

      <section class="article-section">
        <h2>How this guide should connect to your resource pages</h2>
        <p>
          A good beginner article should lead readers into the right next step. Some will need a general mockup hub. Others will be ready for
          a more specific category such as t-shirts. That is why strong internal links matter: they turn informational traffic into exploratory traffic.
        </p>
        <p>
          From an SEO perspective, this is also how the site builds topical depth. The tutorial explains the learning problem, and the resource pages
          solve the execution problem. Google is more likely to understand the site when those roles are clearly separated but tightly linked.
        </p>
      </section>

      <section class="article-section">
        <h2>Next internal links</h2>
        <ul>
          <li><a href="/resources/clo3d-templates">CLO3D Mockups</a></li>
          <li><a href="/resources/clo3d-templates/t-shirts">T-Shirt CLO3D Mockups</a></li>
          <li><a href="/mockups">Mockup Library</a></li>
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
    question: 'What should a beginner learn first in CLO3D?',
    answer: 'The first priority is understanding how 2D pattern pieces relate to the 3D garment view, then learning fabric assignment and simple garment edits.'
  },
  {
    question: 'Is it better to start from a blank file or a mockup?',
    answer: 'For most beginners, mockups are better because they shorten setup time and make garment structure easier to understand.'
  },
  {
    question: 'Which garment category is easiest for practice?',
    answer: 'T-shirts and hoodies are usually the easiest practice categories because they combine simple structure with obvious visual changes.'
  }
];

onMounted(() => {
  const url = `${getSiteUrl()}/blog/how-to-use-clo3d-for-beginners`;

  setStructuredData('blog-clo3d-beginners-schema', [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: 'How to Use CLO3D for Beginners',
      description: 'A practical beginner guide to understanding CLO3D, mockup-led learning, and first-step digital fashion workflows.',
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
        { '@type': 'ListItem', position: 3, name: 'How to Use CLO3D for Beginners', item: url }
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
  background: linear-gradient(180deg, #ffffff 0%, #fff 100%);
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
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(10, 10, 10, 0.08);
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

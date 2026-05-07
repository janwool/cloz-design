<template>
  <article class="article-page">
    <PublicHeader />

    <div class="container article-shell">
      <div class="eyebrow">Workflow guide</div>
      <h1>How to Open ZPRJ Files</h1>
      <p class="lead">
        Many users search for ZPRJ files without fully understanding whether they need a sculpting project,
        a garment mockup, or a downloadable mockup asset. This guide should clarify the workflow before the download decision.
      </p>

      <section class="article-section">
        <h2>What a ZPRJ file usually represents</h2>
        <p>
          It is best explained in context: what software it belongs to, what stage of the process it supports, and when it becomes useful in a fashion pipeline.
          Many users search the filename first and the workflow second, which is exactly why this kind of article matters.
        </p>
        <p>
          A file format page should not stop at “how to open it.” It should also answer whether the reader even needs that file type at all.
          Sometimes the right answer is a project file. Sometimes the better answer is a garment mockup, a mockup asset, or a reusable pattern resource.
        </p>
      </section>

      <section class="article-section">
        <h2>When readers actually need mockups instead</h2>
        <p>
          Many design users need editable garment resources or mockups more than a raw project file. That is where your resource and mockup pages should be linked directly.
          If someone is trying to visualize apparel graphics, test presentation variations, or start from a reusable garment structure, a mockup page will often solve the problem faster.
        </p>
        <p>
          This matters for SEO because search intent around files is often mixed. Some people want technical instructions. Others want a shortcut to an outcome.
          Strong content acknowledges both and routes each reader toward the right destination.
        </p>
      </section>

      <section class="article-section">
        <h2>How to make ZPRJ articles useful for fashion-design traffic</h2>
        <p>
          The best ZPRJ content does not read like a generic file-extension article. It should explain how the format fits sculpting, concept exploration,
          garment-related presentation work, and other neighboring design workflows. That makes the page more relevant to your audience and less generic in Google’s eyes.
        </p>
        <p>
          It should also connect clearly to adjacent resource types. If a user realizes they need a mockup category instead of a project file,
          the article should already contain that next link.
        </p>
      </section>

      <section class="article-section">
        <h2>Next internal links</h2>
        <ul>
          <li><a href="/resources/zprj-downloads">ZPRJ Downloads</a></li>
          <li><a href="/resources/3d-garment-patterns">3D Garment Pattern Resources</a></li>
          <li><a href="/resources">Resource Library</a></li>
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
    question: 'What is the main purpose of a ZPRJ file?',
    answer: 'A ZPRJ file is generally useful when the workflow depends on a project-oriented sculpting or concept file rather than a simple flat mockup or garment mockup.'
  },
  {
    question: 'Do all users searching for ZPRJ files need that format?',
    answer: 'No. Many users actually need mockups, mockup assets, or garment resources instead of a raw project file.'
  },
  {
    question: 'What should a ZPRJ tutorial page link to?',
    answer: 'It should link to resource hubs, pattern resources, and mockup collections so readers can move into the right workflow quickly.'
  }
];

onMounted(() => {
  const url = `${getSiteUrl()}/blog/how-to-open-zprj-files`;

  setStructuredData('blog-zprj-files-schema', [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: 'How to Open ZPRJ Files',
      description: 'A workflow-oriented explanation of what ZPRJ files are, when they matter, and how they connect to digital fashion resources.',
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
        { '@type': 'ListItem', position: 3, name: 'How to Open ZPRJ Files', item: url }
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
  background: rgba(255, 255, 255, 0.84);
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

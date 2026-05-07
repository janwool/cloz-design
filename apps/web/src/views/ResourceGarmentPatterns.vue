<template>
  <div class="resource-detail page-patterns">
    <PublicHeader />

    <section class="hero">
      <div class="container hero-grid">
        <div>
          <div class="eyebrow">Pattern resource hub</div>
          <h1>3D garment pattern resources for apparel development, previews, and reusable design systems</h1>
          <p>
            This page should target users searching for garment pattern resources, mockup bundles, and structured
            apparel assets that can move from layout to preview. It works best as a bridge between mockups and tutorials.
          </p>
        </div>
        <div class="hero-card">
          <div class="stat-row"><span>Primary keyword</span><strong>3d garment patterns</strong></div>
          <div class="stat-row"><span>Search stage</span><strong>Research + asset evaluation</strong></div>
          <div class="stat-row"><span>Conversion path</span><strong>Mockup page or editor entry</strong></div>
        </div>
      </div>
    </section>

    <section class="content">
      <div class="container detail-grid">
        <article class="detail-card">
          <div class="eyebrow">Why it matters</div>
          <h2>Pattern pages can rank for broader workflow searches</h2>
          <p>
            Not every user searches directly for mockups or file names. Some search for garment patterns, pattern mockups,
            or reusable digital apparel structures. This page lets you capture those broader workflow terms.
          </p>
        </article>
        <article class="detail-card">
          <div class="eyebrow">Best supporting content</div>
          <ul>
            <li>Pattern-piece explanations</li>
            <li>2D to 3D workflow guides</li>
            <li>Category-based garment examples</li>
            <li>SVG and preview notes</li>
            <li>Links to related mockups</li>
          </ul>
        </article>
      </div>
    </section>

    <section class="faq">
      <div class="container">
        <div class="section-head">
          <div class="eyebrow">FAQ</div>
          <h2>Search questions around garment pattern resources</h2>
        </div>
        <div class="faq-grid">
          <article class="faq-item">
            <h3>Who searches for 3D garment pattern resources?</h3>
            <p>Design students, digital fashion creators, mockup builders, and teams that want reusable apparel structures before they enter full production.</p>
          </article>
          <article class="faq-item">
            <h3>What content helps this page rank?</h3>
            <p>Explanatory copy, category examples, preview images, linked mockup pages, and supporting tutorial content.</p>
          </article>
          <article class="faq-item">
            <h3>How should it connect to the rest of the site?</h3>
            <p>Link it to CLO3D mockup categories, mockup detail pages, and future tutorial content about 2D-to-3D garment workflows.</p>
          </article>
        </div>
      </div>
    </section>

    <PublicFooter />
  </div>
</template>

<script setup lang="ts">
import PublicFooter from '@components/PublicFooter.vue';
import PublicHeader from '@components/PublicHeader.vue';
</script>

<style scoped>
.resource-detail {
  min-height: 100vh;
  background: linear-gradient(180deg, #ffffff 0%, #fff 100%);
}

.hero,
.content,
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
  background: rgba(255, 255, 255, 0.86);
  border: 1px solid rgba(10, 10, 10, 0.08);
  box-shadow: 0 18px 44px rgba(10, 10, 10, 0.04);
}

.stat-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 0;
  border-bottom: 1px solid rgba(161, 98, 7, 0.08);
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
  .faq-grid {
    grid-template-columns: 1fr;
  }
}
</style>

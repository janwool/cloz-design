<template>
  <div class="resource-detail page-zprj">
    <PublicHeader />

    <section class="hero">
      <div class="container hero-grid">
        <div>
          <div class="eyebrow">ZPRJ download hub</div>
          <h1>ZPRJ downloads for fashion concepts, sculpting support, and digital garment workflows</h1>
          <p>
            This page is for users searching for ZPRJ downloads, project files, and workflow-ready assets that can
            extend digital fashion production beyond flat mockups. It should explain what these files support and how they fit the larger process.
          </p>
        </div>
        <div class="hero-card">
          <div class="stat-row"><span>Primary keyword</span><strong>zprj download</strong></div>
          <div class="stat-row"><span>Intent type</span><strong>File access + workflow research</strong></div>
          <div class="stat-row"><span>Page role</span><strong>Explain, organize, route to assets</strong></div>
        </div>
      </div>
    </section>

    <section class="content">
      <div class="container detail-grid">
        <article class="detail-card">
          <div class="eyebrow">Page job</div>
          <h2>Make the ZPRJ workflow understandable to search users</h2>
          <p>
            People landing here may not know whether they need a sculpting project, a garment mockup, or a mockup resource.
            This page should define the workflow, explain file context, and route them into the right categories.
          </p>
        </article>
        <article class="detail-card">
          <div class="eyebrow">Suggested sections</div>
          <ul>
            <li>What a ZPRJ file is</li>
            <li>How it supports fashion design workflows</li>
            <li>Project categories and use cases</li>
            <li>Related mockup links</li>
            <li>Tutorial content links</li>
          </ul>
        </article>
      </div>
    </section>

    <section class="faq">
      <div class="container">
        <div class="section-head">
          <div class="eyebrow">FAQ</div>
          <h2>Questions this page should help answer</h2>
        </div>
        <div class="faq-grid">
          <article class="faq-item">
            <h3>What is a ZPRJ download useful for?</h3>
            <p>It can support sculpting, concept refinement, presentation prep, and connected 3D design workflows where a simple flat mockup is not enough.</p>
          </article>
          <article class="faq-item">
            <h3>Should this page be purely technical?</h3>
            <p>No. It should bridge technical file understanding with practical apparel and fashion use cases.</p>
          </article>
          <article class="faq-item">
            <h3>What should it link to?</h3>
            <p>Mockup collections, tutorial content, and any related assets that help users decide which workflow they actually need.</p>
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
  background: linear-gradient(180deg, #fff8f4 0%, #fff 100%);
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
  background: rgba(255, 255, 255, 0.84);
  border: 1px solid rgba(10, 10, 10, 0.08);
  box-shadow: 0 18px 44px rgba(59, 17, 6, 0.06);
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
  .faq-grid {
    grid-template-columns: 1fr;
  }
}
</style>

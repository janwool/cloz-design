<template>
  <div class="fashion-models-page">
    <PublicHeader />

    <section class="hero">
      <div class="container hero-grid">
        <div class="hero-copy">
          <div class="eyebrow">Model avatar library</div>
          <h1>Fashion model avatars that help garment teams review fit, styling, and presentation before production</h1>
          <p>
            Use this section as the public entry for human avatars, mannequin-style references, and styling-ready
            model assets that sit beside your 3D garment models and CLO3D workflows.
          </p>
          <div class="hero-actions">
            <a href="/auth?signup=true" class="btn-accent">Start Building</a>
            <a href="/pricing" class="btn-outline">View Pricing</a>
          </div>
        </div>

        <div class="hero-panel">
          <div class="hero-row">
            <span>Primary use</span>
            <strong>Fit review and styling presentation</strong>
          </div>
          <div class="hero-row">
            <span>Best paired with</span>
            <strong>3D garment models and browser renders</strong>
          </div>
          <div class="hero-row">
            <span>Expansion path</span>
            <strong>Avatar catalog, try-on, and campaign previews</strong>
          </div>
        </div>
      </div>
    </section>

    <section class="pillars">
      <div class="container">
        <div class="section-head">
          <div class="eyebrow">Functional split</div>
          <h2>Keep fashion model assets separate from garments and file resources</h2>
          <p>
            This top-level menu should serve users who are looking for people, poses, and fit-reference assets,
            not garment files. That separation keeps the site architecture easier to browse and easier to scale.
          </p>
        </div>

        <div class="pillar-grid">
          <article class="pillar-card">
            <span class="pillar-index">01</span>
            <h3>Fit-reference avatars</h3>
            <p>Human proportions for evaluating silhouette, drape, and balance across different garment categories.</p>
          </article>
          <article class="pillar-card">
            <span class="pillar-index">02</span>
            <h3>Pose-ready presentation models</h3>
            <p>Static or campaign-oriented figures used to stage product images, lookbooks, and catalog previews.</p>
          </article>
          <article class="pillar-card">
            <span class="pillar-index">03</span>
            <h3>Try-on workflow inputs</h3>
            <p>Model-source assets that can connect browser renders with later AI try-on or merchandising workflows.</p>
          </article>
        </div>
      </div>
    </section>

    <section class="catalog">
      <div class="container catalog-grid">
        <article class="catalog-card">
          <div class="eyebrow">Suggested categories</div>
          <ul>
            <li>Basic mannequins</li>
            <li>Female and male avatars</li>
            <li>Editorial poses</li>
            <li>E-commerce standing sets</li>
            <li>Outerwear fit references</li>
          </ul>
        </article>
        <article class="catalog-card">
          <div class="eyebrow">Recommended content</div>
          <ul>
            <li>Body type notes</li>
            <li>Pose coverage</li>
            <li>Preview images</li>
            <li>Workflow compatibility</li>
            <li>Links to matching garment models</li>
          </ul>
        </article>
      </div>
    </section>

    <section class="cta">
      <div class="container cta-shell">
        <div>
          <div class="eyebrow">Navigation role</div>
          <h2>Use “Model Avatars” as a distinct top-level menu for presentation-focused assets</h2>
        </div>
        <a href="/mockups" class="btn-accent btn-lg">Browse 3D Garment Models</a>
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
.fashion-models-page {
  min-height: 100vh;
  background:
    radial-gradient(circle at top right, rgba(201, 169, 110, 0.14), transparent 28%),
    linear-gradient(180deg, #ffffff 0%, #fffaf2 100%);
}

.hero,
.pillars,
.catalog,
.cta {
  padding: 64px 0 84px;
}

.hero-grid,
.catalog-grid {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 24px;
  align-items: start;
}

.eyebrow {
  text-transform: uppercase;
  letter-spacing: 0.14em;
  font-size: 11px;
  font-weight: 700;
  color: #c9a96e;
}

.hero-copy h1,
.section-head h2,
.cta-shell h2 {
  margin-top: 14px;
  font-family: var(--font-display);
  color: #0a0a0a;
  line-height: 0.98;
}

.hero-copy h1 {
  font-size: clamp(42px, 5vw, 66px);
}

.section-head h2,
.cta-shell h2 {
  font-size: clamp(32px, 4vw, 48px);
}

.hero-copy p,
.section-head p,
.pillar-card p,
.catalog-card li {
  color: #737373;
  line-height: 1.8;
  font-size: 17px;
}

.hero-panel,
.pillar-card,
.catalog-card,
.cta-shell {
  padding: 24px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.84);
  border: 1px solid rgba(10, 10, 10, 0.08);
  box-shadow: 0 18px 44px rgba(10, 10, 10, 0.04);
}

.hero-actions {
  display: flex;
  gap: 14px;
  margin-top: 30px;
  flex-wrap: wrap;
}

.btn-accent,
.btn-outline,
.btn-lg {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  padding: 0 24px;
  text-decoration: none;
  font-size: 0.84rem;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.btn-accent {
  background: var(--dark);
  color: var(--bg);
}

.btn-outline {
  color: var(--text);
  border: 1px solid rgba(10, 10, 10, 0.12);
}

.hero-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 0;
  border-bottom: 1px solid rgba(10, 10, 10, 0.06);
}

.hero-row:last-child {
  border-bottom: 0;
}

.hero-row span {
  color: #737373;
}

.section-head {
  max-width: 760px;
}

.pillar-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  margin-top: 28px;
}

.pillar-index {
  display: inline-flex;
  margin-bottom: 18px;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  color: #c9a96e;
}

.pillar-card h3 {
  margin: 0 0 12px;
  font-size: 28px;
  font-family: var(--font-display);
  color: #0a0a0a;
}

.catalog-card ul {
  margin: 18px 0 0;
  padding-left: 18px;
  display: grid;
  gap: 8px;
}

.cta-shell {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.btn-lg {
  padding: 0 30px;
}

@media (max-width: 980px) {
  .hero-grid,
  .catalog-grid,
  .pillar-grid,
  .cta-shell {
    grid-template-columns: 1fr;
  }

  .cta-shell {
    display: grid;
  }
}

@media (max-width: 760px) {
  .hero-copy h1,
  .section-head h2,
  .cta-shell h2 {
    font-size: 34px;
  }
}
</style>

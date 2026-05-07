<template>
  <div class="landing">
    <PublicHeader :scrolled="isScrolled" />

    <section class="hero">
      <div class="hero-grid">
        <div class="hero-copy">
          <div class="hero-kicker">Online garment design, CLO3D resources, and fashion model avatars</div>
          <h1 class="hero-title">
            Build garments online.
            <span>Organize CLO3D resources.</span>
            <span>Stage them with model avatars.</span>
          </h1>
          <p class="hero-subtitle">
            Cloz Design combines a browser-based garment editor with three clear product areas:
            3D garment models, CLO3D resources, and model avatar workflows for digital fashion teams.
          </p>
          <div class="hero-actions">
            <a href="/mockups" class="btn-accent">
              Browse 3D Garment Models
            </a>
            <a href="/resources" class="btn-outline">
              Explore CLO3D Resources
            </a>
          </div>
          <div class="hero-meta">
            <div class="hero-pill">Browser editor</div>
            <div class="hero-pill">3D garment models</div>
            <div class="hero-pill">CLO3D assets</div>
            <div class="hero-pill">Model avatars</div>
          </div>
        </div>

        <div class="hero-stage">
          <div class="stage-shell">
            <div class="stage-bar">
              <div class="stage-dots">
                <span></span><span></span><span></span>
              </div>
              <div class="stage-label">Cloz Design Workspace</div>
            </div>

            <div class="stage-body">
              <div class="stage-panel stage-panel-left">
                <div class="panel-eyebrow">2D pattern</div>
                <svg viewBox="0 0 220 260" class="pattern-art" aria-hidden="true">
                  <path d="M54 32c23-17 89-18 112 3l10 190c-41 16-94 16-132-3z" fill="rgba(201, 169, 110, 0.08)" stroke="rgba(10, 10, 10, 0.6)" stroke-width="2"/>
                  <path d="M70 47c14-8 65-9 79 2" stroke="rgba(10, 10, 10, 0.7)" stroke-width="2" fill="none"/>
                  <path d="M74 72 83 214M148 71 138 214" stroke="rgba(10, 10, 10, 0.45)" stroke-width="1.8" stroke-dasharray="5 7"/>
                  <path d="M96 137h28" stroke="rgba(10, 10, 10, 0.4)" stroke-width="1.5" stroke-dasharray="4 5"/>
                </svg>
                <div class="asset-strip">
                  <div class="asset-card">
                    <strong>SVG pattern</strong>
                    <span>Editable outline</span>
                  </div>
                  <div class="asset-card">
                    <strong>Fabric slots</strong>
                    <span>Fast swaps</span>
                  </div>
                </div>
              </div>

              <div class="stage-panel stage-panel-right">
                <div class="panel-eyebrow">3D output</div>
                <div class="garment-view">
                  <div class="garment-body"></div>
                  <div class="garment-shadow"></div>
                </div>
                <div class="resource-stack">
                <div class="resource-row">
                  <span>Garment models</span>
                  <strong>200+</strong>
                </div>
                <div class="resource-row">
                  <span>CLO3D resources</span>
                  <strong>Growing</strong>
                </div>
                <div class="resource-row">
                  <span>Avatar workflows</span>
                  <strong>Ready</strong>
                </div>
              </div>
            </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="platform" class="signal-band">
      <div class="container signal-grid">
        <div class="signal-item">
          <span class="signal-value">3D Garment Models</span>
          <span class="signal-label">Start from reusable garment bases and editable product forms</span>
        </div>
        <div class="signal-item">
          <span class="signal-value">CLO3D Resources</span>
          <span class="signal-label">Collect files, templates, and production-ready support assets</span>
        </div>
        <div class="signal-item">
          <span class="signal-value">Model Avatars</span>
          <span class="signal-label">Pair garments with fit-reference and presentation-ready people assets</span>
        </div>
      </div>
    </section>

    <section class="platform">
      <div class="container">
        <div class="section-head">
          <span class="section-kicker">Platform</span>
          <h2>One site with three clear content pillars for garment creation and presentation</h2>
          <p>
            Instead of mixing garments, downloadable files, and human model assets into one vague library,
            Cloz Design separates each workflow into a cleaner navigation structure.
          </p>
        </div>

        <div class="platform-grid">
          <article class="platform-card">
            <div class="platform-index">01</div>
            <h3>3D garment models</h3>
            <p>Open editable garment models, place graphics, review surfaces, and build product-ready 3D previews online.</p>
          </article>
          <article class="platform-card">
            <div class="platform-index">02</div>
            <h3>CLO3D resources</h3>
            <p>Browse templates, file packs, and production support assets shaped for digital fashion and asset reuse.</p>
          </article>
          <article class="platform-card">
            <div class="platform-index">03</div>
            <h3>Model avatars</h3>
            <p>Keep human model references in their own section for fitting, styling, try-on, and presentation workflows.</p>
          </article>
        </div>
      </div>
    </section>

    <section class="intent-sections">
      <div class="container intent-grid">
        <article class="intent-card">
          <span class="intent-tag">Core catalog</span>
          <h3>3D garment models</h3>
          <p>Lead users into editable garment bases, product silhouettes, and preview-ready apparel structures.</p>
          <a href="/mockups" class="intent-link">Open garment models</a>
        </article>
        <article class="intent-card">
          <span class="intent-tag">Download library</span>
          <h3>CLO3D resources</h3>
          <p>Collect template packs, file downloads, and garment-support assets in one resource-led browsing path.</p>
          <a href="/resources" class="intent-link">Visit resources</a>
        </article>
        <article class="intent-card">
          <span class="intent-tag">Presentation workflow</span>
          <h3>Model avatar library</h3>
          <p>Separate fashion model assets from garment files so teams can manage fit, styling, and try-on inputs clearly.</p>
          <a href="/fashion-models" class="intent-link">View model avatars</a>
        </article>
      </div>
    </section>

    <section class="featured-categories">
      <div class="container">
        <div class="section-head compact">
          <span class="section-kicker">Categories</span>
          <h2>Start with menu labels users can understand</h2>
        </div>
        <div class="category-grid">
          <a href="/mockups" class="category-card">
            <span class="category-type">Primary Library</span>
            <strong>3D Garment Models</strong>
            <p>Editable garment bases, product forms, and reusable 3D apparel starting points.</p>
          </a>
          <a href="/resources" class="category-card">
            <span class="category-type">Resource Hub</span>
            <strong>CLO3D Resources</strong>
            <p>Template packs, supporting files, and reusable production assets for digital fashion.</p>
          </a>
          <a href="/fashion-models" class="category-card">
            <span class="category-type">Presentation Hub</span>
            <strong>Model Avatars</strong>
            <p>Human model references for fitting, styling reviews, and downstream try-on workflows.</p>
          </a>
        </div>
      </div>
    </section>

    <section class="cta">
      <div class="container cta-shell">
        <div>
          <span class="section-kicker">Next step</span>
          <h2>Let the homepage explain the platform. Let each top-level menu own one clear workflow.</h2>
        </div>
        <div class="cta-actions">
          <a href="/fashion-models" class="btn-accent btn-lg">Open Model Avatar Library</a>
          <a href="/auth?signup=true" class="btn-outline btn-lg">Create Free Account</a>
        </div>
      </div>
    </section>

    <PublicFooter />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import PublicFooter from '@components/PublicFooter.vue';
import PublicHeader from '@components/PublicHeader.vue';

const isScrolled = ref(false);

const handleScroll = () => {
  isScrolled.value = window.scrollY > 50;
};

onMounted(() => {
  window.addEventListener('scroll', handleScroll);
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
});
</script>

<style scoped>
.landing {
  min-height: 100vh;
  background: #ffffff;
}

.hero {
  padding: calc(var(--nav-height) + 16px) 32px 56px;
}

.hero-grid {
  max-width: var(--max-w);
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: 48px;
  align-items: center;
}

.hero-kicker,
.section-kicker,
.intent-tag,
.panel-eyebrow,
.category-type {
  text-transform: uppercase;
  letter-spacing: 0.16em;
  font-size: 11px;
  font-weight: 700;
}

.hero-kicker,
.section-kicker,
.intent-tag {
  color: #c9a96e;
}

.hero-title {
  margin-top: 18px;
  font-family: var(--font-display);
  font-size: clamp(54px, 7vw, 84px);
  line-height: 0.96;
  letter-spacing: -0.04em;
  color: #0a0a0a;
}

.hero-title span {
  display: block;
  color: #737373;
}

.hero-subtitle {
  max-width: 600px;
  margin-top: 24px;
  font-size: 18px;
  line-height: 1.75;
  color: #737373;
}

.hero-actions {
  margin-top: 34px;
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}

.hero-meta {
  margin-top: 24px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.hero-pill {
  padding: 8px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.85);
  border: 1px solid rgba(10, 10, 10, 0.06);
  color: #737373;
  font-size: 13px;
}

.hero-stage {
  position: relative;
}

.stage-shell {
  overflow: hidden;
  border-radius: 28px;
  border: 1px solid rgba(10, 10, 10, 0.08);
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 28px 80px rgba(10, 10, 10, 0.06);
}

.stage-bar {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(10, 10, 10, 0.06);
  background: linear-gradient(90deg, rgba(250, 250, 250, 0.95), rgba(245, 245, 245, 0.8));
}

.stage-dots {
  display: flex;
  gap: 6px;
}

.stage-dots span {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #d4d4d4;
}

.stage-dots span:nth-child(2) {
  background: #c4c4c4;
}

.stage-dots span:nth-child(3) {
  background: #e5e5e5;
}

.stage-label {
  font-size: 13px;
  color: #737373;
}

.stage-body {
  display: grid;
  grid-template-columns: 1fr 1fr;
  min-height: 520px;
}

.stage-panel {
  padding: 28px;
}

.stage-panel-left {
  background:
    linear-gradient(180deg, rgba(255, 247, 250, 0.88), rgba(255, 255, 255, 0.9)),
    repeating-linear-gradient(0deg, rgba(10, 10, 10, 0.03), rgba(10, 10, 10, 0.03) 1px, transparent 1px, transparent 28px);
  border-right: 1px solid rgba(10, 10, 10, 0.06);
}

.stage-panel-right {
  background: linear-gradient(180deg, #fafafa 0%, #fff 100%);
}

.panel-eyebrow {
  color: #c9a96e;
}

.pattern-art {
  width: 100%;
  max-width: 260px;
  margin: 28px auto 20px;
}

.asset-strip,
.resource-stack {
  display: grid;
  gap: 12px;
}

.asset-card,
.resource-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(10, 10, 10, 0.05);
}

.asset-card {
  flex-direction: column;
}

.asset-card strong,
.resource-row strong {
  color: #0a0a0a;
}

.asset-card span,
.resource-row span {
  color: #737373;
  font-size: 13px;
}

.garment-view {
  position: relative;
  height: 320px;
  margin: 20px 0 18px;
  display: grid;
  place-items: center;
}

.garment-body {
  width: 198px;
  height: 262px;
  border-radius: 90px 90px 48px 48px;
  background:
    linear-gradient(145deg, rgba(201, 169, 110, 0.85), rgba(201, 169, 110, 0.6)),
    linear-gradient(180deg, #fff, #ddd);
  box-shadow:
    inset 0 -20px 40px rgba(255, 255, 255, 0.16),
    0 24px 50px rgba(10, 10, 10, 0.12);
}

.garment-shadow {
  position: absolute;
  bottom: 24px;
  width: 220px;
  height: 28px;
  border-radius: 50%;
  background: rgba(10, 10, 10, 0.08);
  filter: blur(14px);
}

.signal-band {
  padding: 18px 0 0;
}

.signal-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.signal-item {
  padding: 20px;
  border-radius: 22px;
  background: rgba(250, 250, 250, 0.8);
  border: 1px solid rgba(10, 10, 10, 0.08);
}

.signal-value {
  display: block;
  color: #0a0a0a;
  font-weight: 700;
  margin-bottom: 6px;
}

.signal-label {
  color: #737373;
  font-size: 14px;
}

.platform,
.intent-sections,
.featured-categories {
  padding: 96px 0;
}

.section-head {
  max-width: 760px;
  margin-bottom: 40px;
}

.section-head h2 {
  margin-top: 14px;
  font-family: var(--font-display);
  font-size: 52px;
  line-height: 1;
  color: #0a0a0a;
}

.section-head p {
  margin-top: 18px;
  font-size: 17px;
  line-height: 1.8;
  color: #737373;
}

.section-head.compact {
  max-width: 620px;
}

.platform-grid,
.intent-grid,
.category-grid {
  display: grid;
  gap: 20px;
}

.platform-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.intent-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.category-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.platform-card,
.intent-card,
.category-card {
  display: block;
  min-height: 100%;
  padding: 26px;
  border-radius: 24px;
  border: 1px solid rgba(10, 10, 10, 0.08);
  background: rgba(250, 250, 250, 0.85);
  box-shadow: 0 18px 44px rgba(10, 10, 10, 0.04);
}

.platform-index {
  color: #c9a96e;
  font-size: 28px;
  font-family: var(--font-display);
}

.platform-card h3,
.intent-card h3,
.category-card strong {
  display: block;
  margin-top: 16px;
  color: #0a0a0a;
  font-size: 28px;
  line-height: 1.08;
  font-family: var(--font-display);
}

.platform-card p,
.intent-card p,
.category-card p {
  margin-top: 12px;
  color: #737373;
  line-height: 1.75;
}

.intent-link {
  display: inline-flex;
  margin-top: 18px;
  color: #c9a96e;
  font-weight: 700;
}

.cta {
  padding: 0 0 96px;
}

.cta-shell {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 28px;
  padding: 36px;
  border-radius: 30px;
  background: linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 55%, #2a2a2a 100%);
  color: #fff4f7;
}

.cta-shell h2 {
  margin-top: 14px;
  max-width: 780px;
  font-family: var(--font-display);
  font-size: 42px;
  line-height: 1.05;
}

.cta-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}

.cta :deep(.btn-outline) {
  color: #fff;
  border-color: rgba(255, 255, 255, 0.4);
}

.cta :deep(.btn-outline:hover) {
  background: rgba(255, 255, 255, 0.08);
  border-color: var(--accent);
  color: var(--accent);
}

@media (max-width: 1100px) {
  .hero-grid,
  .platform-grid,
  .intent-grid,
  .category-grid,
  .signal-grid {
    grid-template-columns: 1fr;
  }

  .hero {
    padding-left: 20px;
    padding-right: 20px;
  }

  .stage-body {
    grid-template-columns: 1fr;
  }

  .stage-panel-left {
    border-right: 0;
    border-bottom: 1px solid rgba(10, 10, 10, 0.06);
  }

  .cta-shell {
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (max-width: 820px) {
  .hero-title {
    font-size: 46px;
  }

  .section-head h2,
  .cta-shell h2 {
    font-size: 34px;
  }

  .stage-panel {
    padding: 22px;
  }
}
</style>

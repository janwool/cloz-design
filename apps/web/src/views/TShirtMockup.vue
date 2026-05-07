<template>
  <div class="tshirt-mockup-page">
    <PublicHeader />

    <!-- 1. Hero Section -->
    <section class="hero">
      <div class="hero-inner">
        <div class="hero-copy">
          <p class="hero-eyebrow">T-Shirt Mockup Generator</p>
          <h1>Free T-Shirt Mockup Generator</h1>
          <p class="hero-text">
            Turn your artwork into realistic T-shirt mockups in seconds. Upload your design,
            choose a model, flat lay, black, white, oversized, or front-and-back template,
            then download a high-resolution mockup ready for your store, portfolio, or social media.
          </p>
          <p class="hero-note">No Photoshop needed. No product photo shoot required.</p>
          <div class="hero-actions">
            <a href="/editor" class="action-btn primary">Create a T-Shirt Mockup</a>
            <a href="/mockups" class="action-btn secondary">Browse Templates</a>
          </div>
        </div>
        <div class="hero-visual" aria-hidden="true">
          <div class="mockup-preview">
            <img src="/images/t-shirt-mockup-01.png" alt="Black t-shirt mockup with front design preview" loading="eager" />
          </div>
        </div>
      </div>
    </section>

    <!-- 2. Template Gallery -->
    <section class="template-gallery section">
      <div class="container">
        <div class="section-header">
          <p class="section-eyebrow">Template Gallery</p>
          <h2>Browse realistic T-shirt mockup templates</h2>
          <p>
            Start with the style that matches your brand. Use black and white T-shirt mockups
            for clean product previews, model mockups for lifestyle campaigns, oversized templates
            for streetwear launches, and front-and-back mockups for ecommerce product pages.
          </p>
        </div>

        <div class="filter-bar">
          <button
            v-for="filter in filters"
            :key="filter"
            type="button"
            class="filter-btn"
            :class="{ active: activeFilter === filter }"
            @click="activeFilter = filter"
          >
            {{ filter }}
          </button>
        </div>

        <div class="gallery-grid">
          <div
            v-for="(item, index) in filteredGallery"
            :key="index"
            class="gallery-card"
          >
            <div class="gallery-visual">
              <img :src="item.image" :alt="item.alt" loading="lazy" />
              <span v-if="item.tag" class="gallery-tag">{{ item.tag }}</span>
            </div>
            <div class="gallery-info">
              <h3>{{ item.title }}</h3>
              <p>{{ item.desc }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. How It Works -->
    <section class="how-it-works section">
      <div class="container">
        <div class="section-header center">
          <p class="section-eyebrow">How It Works</p>
          <h2>How to create a T-shirt mockup</h2>
          <p>
            Choose a template, upload your design, adjust the placement, and download your finished mockup.
            The generator handles the visual layout, so you can create product images without Photoshop,
            a studio, or a sample shirt.
          </p>
        </div>
        <div class="steps-grid">
          <div class="step-card">
            <div class="step-number">01</div>
            <h3>Choose a template</h3>
            <p>Browse model, flat lay, black, white, oversized, or front-and-back T-shirt mockup templates.</p>
          </div>
          <div class="step-card">
            <div class="step-number">02</div>
            <h3>Upload your design</h3>
            <p>Import your artwork, logo, or graphic. The editor places it on the shirt surface automatically.</p>
          </div>
          <div class="step-card">
            <div class="step-number">03</div>
            <h3>Adjust placement</h3>
            <p>Scale, position, and rotate your design. Change shirt color and background to match your brand.</p>
          </div>
          <div class="step-card">
            <div class="step-number">04</div>
            <h3>Download</h3>
            <p>Export a high-resolution mockup in PNG or JPG. Ready for Shopify, Etsy, Instagram, or ads.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. Use Cases -->
    <section class="use-cases section">
      <div class="container">
        <div class="section-header center">
          <p class="section-eyebrow">Use Cases</p>
          <h2>T-shirt mockups for stores, ads, and design approvals</h2>
          <p>
            Use your finished mockups for Etsy listings, Shopify product pages, print-on-demand stores,
            Instagram posts, ad creatives, lookbooks, and client presentations.
          </p>
        </div>
        <div class="use-cases-grid">
          <div class="use-case-card">
            <span class="use-case-tag">Ecommerce</span>
            <h3>Ecommerce product pages</h3>
            <p>Replace flat graphics with realistic product shots that help buyers visualize fit and style.</p>
          </div>
          <div class="use-case-card">
            <span class="use-case-tag">Marketplace</span>
            <h3>Etsy and Shopify listings</h3>
            <p>Create listing images that meet platform guidelines and increase click-through rates.</p>
          </div>
          <div class="use-case-card">
            <span class="use-case-tag">Print on demand</span>
            <h3>Print-on-demand stores</h3>
            <p>Generate mockups for each SKU without ordering samples or scheduling photo shoots.</p>
          </div>
          <div class="use-case-card">
            <span class="use-case-tag">Social</span>
            <h3>Instagram and ad creatives</h3>
            <p>Build lifestyle visuals for organic posts, story ads, and paid campaigns.</p>
          </div>
          <div class="use-case-card">
            <span class="use-case-tag">Brand</span>
            <h3>Streetwear brand launches</h3>
            <p>Preview oversized, drop-shoulder, and boxy fits before cutting production samples.</p>
          </div>
          <div class="use-case-card">
            <span class="use-case-tag">Client</span>
            <h3>Client design approvals</h3>
            <p>Send realistic previews to clients so they can approve placement, scale, and color.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 5. Comparison Table -->
    <section class="comparison section">
      <div class="container">
        <div class="section-header center">
          <p class="section-eyebrow">Compare</p>
          <h2>Generator vs PSD vs Stock Photo</h2>
        </div>
        <div class="comparison-table">
          <div class="comparison-row comparison-header">
            <div class="comparison-cell">Option</div>
            <div class="comparison-cell">Best For</div>
            <div class="comparison-cell">Limitations</div>
          </div>
          <div class="comparison-row">
            <div class="comparison-cell"><strong>Online generator</strong></div>
            <div class="comparison-cell">Fast ecommerce and social mockups</div>
            <div class="comparison-cell">Needs good templates and export quality</div>
          </div>
          <div class="comparison-row">
            <div class="comparison-cell"><strong>PSD mockup</strong></div>
            <div class="comparison-cell">Advanced designers using Photoshop</div>
            <div class="comparison-cell">Requires software and editing skills</div>
          </div>
          <div class="comparison-row">
            <div class="comparison-cell"><strong>Stock photo</strong></div>
            <div class="comparison-cell">Inspiration or background imagery</div>
            <div class="comparison-cell">Usually cannot place your own design directly</div>
          </div>
        </div>
      </div>
    </section>

    <!-- 6. Long-Tail SEO Blocks -->
    <section class="long-tail section">
      <div class="container">
        <div class="section-header center">
          <p class="section-eyebrow">Variants</p>
          <h2>Find the right T-shirt mockup for your project</h2>
        </div>
        <div class="variants-grid">
          <article class="variant-block">
            <h3>Black T-Shirt Mockup</h3>
            <p>
              Black T-shirt mockups are the most versatile choice for streetwear, minimalist brands,
              and dark-graphic designs. The deep background makes white and bright artwork pop.
            </p>
            <div class="variant-cards">
              <div class="variant-card">
                <img src="/images/t-shirt-mockup-01.png" alt="Black t-shirt mockup front view" loading="lazy" />
              </div>
              <div class="variant-card">
                <img src="/images/t-shirt-mockup-02.png" alt="Black t-shirt mockup side view" loading="lazy" />
              </div>
            </div>
          </article>

          <article class="variant-block">
            <h3>White T-Shirt Mockup</h3>
            <p>
              White T-shirt mockups work best for clean product pages, portfolio presentations,
              and brands that want a neutral canvas. Ideal for colorful and detailed artwork.
            </p>
            <div class="variant-cards">
              <div class="variant-card">
                <img src="/images/t-shirt-mockup-02.png" alt="White t-shirt mockup front view" loading="lazy" />
              </div>
              <div class="variant-card">
                <img src="/images/t-shirt-mockup-01.png" alt="White t-shirt mockup flat lay" loading="lazy" />
              </div>
            </div>
          </article>

          <article class="variant-block">
            <h3>Oversized T-Shirt Mockup</h3>
            <p>
              Oversized T-shirt mockups capture the relaxed, boxy fit that defines modern streetwear.
              Use them to preview drop-shoulder cuts, wide silhouettes, and layered looks.
            </p>
            <div class="variant-cards">
              <div class="variant-card">
                <img src="/images/half-sleeved-oversized-tshirt.png" alt="Oversized t-shirt mockup" loading="lazy" />
              </div>
              <div class="variant-card">
                <img src="/images/t-shirt-mockup-01.png" alt="Oversized t-shirt mockup front" loading="lazy" />
              </div>
            </div>
          </article>

          <article class="variant-block">
            <h3>Front and Back T-Shirt Mockup</h3>
            <p>
              Front-and-back mockups are essential for ecommerce product pages where buyers need
              to see chest graphics and back prints in one view.
            </p>
            <div class="variant-cards">
              <div class="variant-card">
                <img src="/images/t-shirt-mockup-01.png" alt="Front and back t-shirt mockup" loading="lazy" />
              </div>
              <div class="variant-card">
                <img src="/images/t-shirt-mockup-02.png" alt="T-shirt mockup back view" loading="lazy" />
              </div>
            </div>
          </article>

          <article class="variant-block">
            <h3>Model T-Shirt Mockup</h3>
            <p>
              Model mockups add lifestyle context. They help buyers imagine how the shirt fits,
              drapes, and looks in real-world settings—perfect for ads and social campaigns.
            </p>
            <div class="variant-cards">
              <div class="variant-card">
                <img src="/images/t-shirt-mockup-02.png" alt="Model wearing t-shirt mockup" loading="lazy" />
              </div>
              <div class="variant-card">
                <img src="/images/t-shirt-mockup-01.png" alt="Lifestyle t-shirt mockup" loading="lazy" />
              </div>
            </div>
          </article>

          <article class="variant-block">
            <h3>Flat Lay T-Shirt Mockup</h3>
            <p>
              Flat lay mockups are clean, minimal, and catalog-friendly. They work well for
              lookbooks, wholesale linesheets, and product-grid layouts.
            </p>
            <div class="variant-cards">
              <div class="variant-card">
                <img src="/images/t-shirt-mockup-01.png" alt="Flat lay t-shirt mockup" loading="lazy" />
              </div>
              <div class="variant-card">
                <img src="/images/t-shirt-mockup-02.png" alt="T-shirt flat lay on surface" loading="lazy" />
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- 7. FAQ -->
    <section class="faq-section section">
      <div class="container">
        <div class="section-header center">
          <p class="section-eyebrow">FAQ</p>
          <h2>Common questions about T-shirt mockups</h2>
        </div>
        <div class="faq-list">
          <details
            v-for="(faq, index) in faqs"
            :key="index"
            class="faq-item"
            :open="index === 0"
          >
            <summary>
              <span>{{ faq.question }}</span>
              <span class="faq-icon">+</span>
            </summary>
            <p>{{ faq.answer }}</p>
          </details>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="bottom-cta section">
      <div class="container">
        <div class="bottom-cta-inner">
          <h2>Start with a T-shirt mockup today</h2>
          <p>Upload your design and preview it on a realistic T-shirt in seconds. No Photoshop required.</p>
          <div class="bottom-cta-actions">
            <a href="/editor" class="action-btn primary">Create a T-Shirt Mockup</a>
            <a href="/mockups" class="action-btn secondary">Browse All Templates</a>
          </div>
        </div>
      </div>
    </section>

    <PublicFooter />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import PublicHeader from '@components/PublicHeader.vue';
import PublicFooter from '@components/PublicFooter.vue';

const filters = ['All', 'Black', 'White', 'Oversized', 'Front and back', 'Model', 'Flat lay'];
const activeFilter = ref('All');

const galleryItems = [
  { title: 'Black T-Shirt Mockup', desc: 'Clean studio shot with front print placement.', image: '/images/t-shirt-mockup-01.png', alt: 'Black t-shirt mockup with front design preview', tag: 'Popular', category: 'Black' },
  { title: 'White T-Shirt Mockup', desc: 'Neutral canvas for colorful artwork.', image: '/images/t-shirt-mockup-02.png', alt: 'White t-shirt mockup front view', tag: '', category: 'White' },
  { title: 'Oversized T-Shirt', desc: 'Boxy fit for streetwear and drop-shoulder cuts.', image: '/images/half-sleeved-oversized-tshirt.png', alt: 'Oversized t-shirt mockup flat lay', tag: 'New', category: 'Oversized' },
  { title: 'Model T-Shirt Mockup', desc: 'Lifestyle shot with natural drape and fit.', image: '/images/t-shirt-mockup-01.png', alt: 'Model wearing black t-shirt mockup', tag: '', category: 'Model' },
  { title: 'Flat Lay T-Shirt', desc: 'Minimal catalog-style top-down view.', image: '/images/t-shirt-mockup-02.png', alt: 'Flat lay t-shirt mockup on clean surface', tag: '', category: 'Flat lay' },
  { title: 'Front and Back Mockup', desc: 'Two-panel view for ecommerce listings.', image: '/images/t-shirt-mockup-01.png', alt: 'Front and back t-shirt mockup composite', tag: '', category: 'Front and back' },
];

const filteredGallery = computed(() => {
  if (activeFilter.value === 'All') return galleryItems;
  return galleryItems.filter(item => item.category === activeFilter.value);
});

const faqs = [
  { question: 'What is a T-shirt mockup?', answer: 'A T-shirt mockup is a realistic preview of your design placed on a blank shirt, model photo, or flat lay scene. It helps you present apparel designs before production.' },
  { question: 'Is this T-shirt mockup generator free?', answer: 'Yes, you can create and preview T-shirt mockups for free. Some high-resolution exports and premium templates may require a subscription.' },
  { question: 'Do I need Photoshop?', answer: 'No. You can create T-shirt mockups directly in the browser by uploading a design and choosing a template. No software installation required.' },
  { question: 'Can I use the mockups for commercial projects?', answer: 'Yes. Mockups generated on Cloz Design can be used for ecommerce product pages, print-on-demand listings, ads, and social media.' },
  { question: 'Can I change the shirt color?', answer: 'Yes. Most templates support color adjustments so you can match brand colors or preview black, white, and neutral options.' },
  { question: 'Can I create front and back T-shirt mockups?', answer: 'Yes. Choose front-and-back templates to show chest graphics and back prints in a single product image.' },
  { question: 'What file formats can I download?', answer: 'You can export mockups in PNG and JPG formats. High-resolution exports are available for Pro and Business plans.' },
  { question: 'What is the best T-shirt mockup for Etsy or Shopify?', answer: 'Use clean white or black mockups with a front-and-back view for product pages. Model mockups work best for social ads and lifestyle campaigns.' },
];
</script>

<style scoped>
.tshirt-mockup-page {
  background: var(--bg);
  color: var(--text);
}

/* Container */
.container {
  max-width: var(--max-w);
  margin: 0 auto;
  padding: 0 48px;
}

@media (max-width: 860px) {
  .container {
    padding: 0 24px;
  }
}

/* Section common */
.section {
  padding: 80px 0;
}

.section-header {
  max-width: 640px;
  margin-bottom: 48px;
}

.section-header.center {
  margin-left: auto;
  margin-right: auto;
  text-align: center;
}

.section-eyebrow {
  font-family: var(--font-mono);
  font-size: 0.62rem;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  color: var(--accent);
  margin: 0 0 16px;
}

.section-header h2 {
  font-family: var(--font-display);
  font-size: clamp(2rem, 3.5vw, 3rem);
  line-height: 1.1;
  letter-spacing: -0.02em;
  font-weight: 600;
  margin: 0;
}

.section-header p {
  font-size: 1rem;
  line-height: 1.75;
  color: var(--text-secondary);
  margin: 16px 0 0;
}

/* Hero */
.hero {
  padding: calc(var(--nav-height) + 16px) 48px 80px;
  border-bottom: 1px solid var(--line);
}

.hero-inner {
  max-width: var(--max-w);
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 64px;
  align-items: center;
}

.hero-copy {
  max-width: 520px;
}

.hero-eyebrow {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  color: var(--accent);
  margin: 0 0 24px;
}

.hero-copy h1 {
  font-family: var(--font-display);
  font-size: clamp(2.8rem, 5.5vw, 4.8rem);
  line-height: 1.05;
  letter-spacing: -0.03em;
  font-weight: 600;
  margin: 0;
}

.hero-text {
  font-size: 1.05rem;
  line-height: 1.8;
  color: var(--text-secondary);
  margin: 28px 0 0;
}

.hero-note {
  font-size: 0.9rem;
  color: var(--text-muted);
  margin: 12px 0 0;
}

.hero-actions {
  display: flex;
  gap: 16px;
  margin-top: 32px;
  flex-wrap: wrap;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  padding: 0 24px;
  font-size: 0.88rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-decoration: none;
  transition: all 200ms ease;
}

.action-btn.primary {
  background: var(--dark);
  color: var(--bg);
}

.action-btn.primary:hover {
  background: var(--accent);
  color: var(--dark);
}

.action-btn.secondary {
  background: transparent;
  color: var(--text);
  border: 1px solid var(--line-strong);
}

.action-btn.secondary:hover {
  border-color: var(--dark);
}

.hero-visual {
  display: flex;
  align-items: center;
  justify-content: center;
}

.mockup-preview {
  background: var(--bg-soft);
  border: 1px solid var(--line);
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  width: 100%;
  max-width: 480px;
}

.mockup-preview img {
  width: 85%;
  height: auto;
  object-fit: contain;
}

@media (max-width: 1100px) {
  .hero-inner {
    grid-template-columns: 1fr;
    gap: 48px;
  }
  .hero-visual {
    order: -1;
  }
  .mockup-preview {
    max-width: 360px;
    margin: 0 auto;
  }
}

@media (max-width: 860px) {
  .hero {
    padding: calc(var(--nav-height) + 16px) 24px 60px;
  }
}

/* Template Gallery */
.filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 32px;
}

.filter-btn {
  padding: 8px 18px;
  font-size: 0.82rem;
  font-weight: 500;
  color: var(--text-secondary);
  background: transparent;
  border: 1px solid var(--line);
  cursor: pointer;
  transition: all 200ms ease;
}

.filter-btn:hover {
  border-color: var(--dark);
  color: var(--text);
}

.filter-btn.active {
  background: var(--dark);
  color: var(--bg);
  border-color: var(--dark);
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.gallery-card {
  border: 1px solid var(--line);
  background: var(--bg);
  transition: border-color 200ms ease, box-shadow 300ms ease;
}

.gallery-card:hover {
  border-color: var(--accent);
  box-shadow: var(--shadow-lg);
}

.gallery-visual {
  position: relative;
  aspect-ratio: 4 / 3;
  background: var(--bg-soft);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.gallery-visual img {
  width: 75%;
  height: auto;
  object-fit: contain;
  transition: transform 400ms ease;
}

.gallery-card:hover .gallery-visual img {
  transform: scale(1.04);
}

.gallery-tag {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 4px 10px;
  font-family: var(--font-mono);
  font-size: 0.58rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  background: var(--dark);
  color: var(--bg);
}

.gallery-info {
  padding: 20px;
}

.gallery-info h3 {
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  margin: 0;
}

.gallery-info p {
  font-size: 0.88rem;
  color: var(--text-secondary);
  margin: 6px 0 0;
  line-height: 1.6;
}

@media (max-width: 900px) {
  .gallery-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 560px) {
  .gallery-grid {
    grid-template-columns: 1fr;
  }
}

/* How It Works */
.steps-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

.step-card {
  padding: 28px;
  border: 1px solid var(--line);
  background: var(--bg);
}

.step-number {
  font-family: var(--font-display);
  font-size: 2.2rem;
  font-weight: 600;
  color: var(--accent);
  line-height: 1;
  margin-bottom: 20px;
}

.step-card h3 {
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0 0 10px;
}

.step-card p {
  font-size: 0.9rem;
  color: var(--text-secondary);
  line-height: 1.7;
  margin: 0;
}

@media (max-width: 1024px) {
  .steps-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 560px) {
  .steps-grid {
    grid-template-columns: 1fr;
  }
}

/* Use Cases */
.use-cases-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.use-case-card {
  padding: 28px;
  border: 1px solid var(--line);
  background: var(--bg);
}

.use-case-tag {
  display: inline-block;
  font-family: var(--font-mono);
  font-size: 0.58rem;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: var(--accent);
  border: 1px solid var(--line);
  padding: 6px 14px;
  margin-bottom: 16px;
}

.use-case-card h3 {
  font-size: 1.2rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  margin: 0 0 10px;
}

.use-case-card p {
  font-size: 0.9rem;
  color: var(--text-secondary);
  line-height: 1.7;
  margin: 0;
}

@media (max-width: 900px) {
  .use-cases-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 560px) {
  .use-cases-grid {
    grid-template-columns: 1fr;
  }
}

/* Comparison */
.comparison-table {
  border: 1px solid var(--line);
}

.comparison-row {
  display: grid;
  grid-template-columns: 1fr 1.4fr 1.4fr;
  gap: 0;
  border-bottom: 1px solid var(--line);
}

.comparison-row:last-child {
  border-bottom: 0;
}

.comparison-header {
  background: var(--bg-soft);
}

.comparison-header .comparison-cell {
  font-family: var(--font-mono);
  font-size: 0.6rem;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: var(--text-muted);
  font-weight: 500;
}

.comparison-cell {
  padding: 20px 24px;
  font-size: 0.92rem;
  line-height: 1.6;
  color: var(--text-secondary);
  border-right: 1px solid var(--line);
}

.comparison-cell:last-child {
  border-right: 0;
}

.comparison-cell strong {
  color: var(--text);
  font-weight: 600;
}

@media (max-width: 760px) {
  .comparison-row {
    grid-template-columns: 1fr;
  }
  .comparison-cell {
    border-right: 0;
    border-bottom: 1px solid var(--line);
  }
  .comparison-row:last-child .comparison-cell:last-child {
    border-bottom: 0;
  }
  .comparison-header {
    display: none;
  }
}

/* Long-tail variants */
.variants-grid {
  display: flex;
  flex-direction: column;
  gap: 64px;
}

.variant-block {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 48px;
  align-items: center;
  padding-bottom: 64px;
  border-bottom: 1px solid var(--line);
}

.variant-block:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.variant-block:nth-child(even) {
  direction: rtl;
}

.variant-block:nth-child(even) > * {
  direction: ltr;
}

.variant-block h3 {
  font-family: var(--font-display);
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: -0.02em;
  margin: 0 0 16px;
}

.variant-block > p {
  font-size: 1rem;
  line-height: 1.75;
  color: var(--text-secondary);
  margin: 0;
}

.variant-cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.variant-card {
  aspect-ratio: 4 / 3;
  background: var(--bg-soft);
  border: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.variant-card img {
  width: 80%;
  height: auto;
  object-fit: contain;
  transition: transform 400ms ease;
}

.variant-card:hover img {
  transform: scale(1.03);
}

@media (max-width: 900px) {
  .variant-block {
    grid-template-columns: 1fr;
    gap: 32px;
    padding-bottom: 48px;
  }
  .variant-block:nth-child(even) {
    direction: ltr;
  }
  .variant-cards {
    max-width: 480px;
    margin: 0 auto;
  }
}

/* FAQ */
.faq-list {
  max-width: 720px;
  margin: 0 auto;
}

.faq-item {
  border-bottom: 1px solid var(--line);
}

.faq-item summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 24px 0;
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--text);
  cursor: pointer;
  list-style: none;
}

.faq-item summary::-webkit-details-marker {
  display: none;
}

.faq-icon {
  font-family: var(--font-mono);
  font-size: 1.2rem;
  font-weight: 500;
  color: var(--accent);
  flex-shrink: 0;
  transition: transform 200ms ease;
}

.faq-item[open] .faq-icon {
  transform: rotate(45deg);
}

.faq-item p {
  padding: 0 0 24px;
  font-size: 0.95rem;
  line-height: 1.75;
  color: var(--text-secondary);
  margin: 0;
}

/* Bottom CTA */
.bottom-cta {
  background: var(--dark);
  color: var(--bg);
}

.bottom-cta-inner {
  max-width: 640px;
  margin: 0 auto;
  text-align: center;
}

.bottom-cta-inner h2 {
  font-family: var(--font-display);
  font-size: clamp(2rem, 4vw, 3.2rem);
  line-height: 1.1;
  font-weight: 600;
  letter-spacing: -0.02em;
  margin: 0;
}

.bottom-cta-inner p {
  color: rgba(255, 255, 255, 0.5);
  font-size: 1.05rem;
  line-height: 1.7;
  margin: 16px 0 0;
}

.bottom-cta-actions {
  display: flex;
  gap: 16px;
  margin-top: 32px;
  justify-content: center;
  flex-wrap: wrap;
}

.bottom-cta .action-btn.primary {
  background: var(--bg);
  color: var(--dark);
}

.bottom-cta .action-btn.primary:hover {
  background: var(--accent);
  color: var(--dark);
}

.bottom-cta .action-btn.secondary {
  border-color: rgba(255, 255, 255, 0.25);
  color: var(--bg);
}

.bottom-cta .action-btn.secondary:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: var(--bg);
}

@media (max-width: 560px) {
  .bottom-cta-actions .action-btn {
    width: 100%;
  }
}
</style>

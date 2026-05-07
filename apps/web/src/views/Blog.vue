<template>
  <div class="blog-page">
    <PublicHeader />

    <section class="hero">
      <div class="container">
        <div class="eyebrow">Tutorial hub</div>
        <h1>Digital fashion tutorials, CLO3D guides, and ZPRJ workflow articles</h1>
        <p>
          The blog should capture informational search intent and route readers into mockups, resources, and product pages.
          Start with beginner tutorials, workflow explainers, and software-comparison articles.
        </p>
      </div>
    </section>

    <section class="posts">
      <div class="container post-grid">
        <a href="/blog/how-to-use-clo3d-for-beginners" class="post-card">
          <span class="post-tag">Beginner guide</span>
          <h2>How to Use CLO3D for Beginners</h2>
          <p>Introduce new users to the workflow, terminology, and first garment-design steps.</p>
        </a>
        <a href="/blog/how-to-open-zprj-files" class="post-card">
          <span class="post-tag">Workflow guide</span>
          <h2>How to Open ZPRJ Files</h2>
          <p>Explain what ZPRJ files are, when they matter, and how they fit larger 3D workflows.</p>
        </a>
        <a href="/blog/clo3d-vs-zbrush-for-fashion-design" class="post-card">
          <span class="post-tag">Comparison</span>
          <h2>CLO3D vs ZBrush for Fashion Design</h2>
          <p>Help users compare garment design, sculpting, presentation, and production scenarios.</p>
        </a>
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
.blog-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #ffffff 0%, #fff 100%);
}

.hero,
.posts {
  padding: 56px 0 72px;
}

.eyebrow,
.post-tag {
  text-transform: uppercase;
  letter-spacing: 0.14em;
  font-size: 11px;
  font-weight: 700;
  color: #c9a96e;
}

h1,
.post-card h2 {
  margin-top: 14px;
  font-family: var(--font-display);
  color: #0a0a0a;
  line-height: 0.98;
}

h1 {
  font-size: clamp(42px, 5vw, 68px);
  max-width: 960px;
}

p {
  margin-top: 18px;
  max-width: 760px;
  color: #737373;
  font-size: 17px;
  line-height: 1.8;
}

.post-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}

.post-card {
  display: block;
  padding: 24px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(10, 10, 10, 0.08);
  box-shadow: 0 18px 44px rgba(10, 10, 10, 0.04);
}

.post-card h2 {
  font-size: 34px;
}

.post-card p {
  margin-top: 12px;
}

@media (max-width: 980px) {
  .post-grid {
    grid-template-columns: 1fr;
  }

}
</style>

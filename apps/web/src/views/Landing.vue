<template>
  <div class="landing">
    <nav class="nav" :class="{ scrolled: isScrolled }">
      <div class="nav-inner">
        <router-link to="/" class="nav-logo">
          Cloz<span class="dot"></span>
        </router-link>
        <ul class="nav-links">
          <li><router-link to="/templates">Templates</router-link></li>
          <li><router-link to="/pricing">Pricing</router-link></li>
          <li><a href="#features">Features</a></li>
        </ul>
        <div class="nav-actions">
          <router-link to="/auth" class="btn-ghost">Log In</router-link>
          <router-link to="/auth?signup=true" class="btn-primary">Get Started</router-link>
        </div>
      </div>
    </nav>

    <section class="hero">
      <div class="hero-content">
        <h1 class="hero-title">
          Design Fashion in 3D.
          <span class="highlight">No Studio Required.</span>
        </h1>
        <p class="hero-subtitle">
          Create stunning 3D garment visualizations with our intuitive pattern editor. 
          From concept to showcase in minutes, not days.
        </p>
        <div class="hero-actions">
          <router-link to="/templates" class="btn-accent">
            Start Designing Free
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </router-link>
          <button class="btn-outline" @click="scrollToDemo">
            Watch Demo
          </button>
        </div>
        <div class="hero-stats">
          <div class="stat">
            <span class="stat-value">50K+</span>
            <span class="stat-label">Designers</span>
          </div>
          <div class="stat">
            <span class="stat-value">200+</span>
            <span class="stat-label">Templates</span>
          </div>
          <div class="stat">
            <span class="stat-value">1M+</span>
            <span class="stat-label">Designs Created</span>
          </div>
        </div>
      </div>
      <div class="hero-visual">
        <div class="editor-preview">
          <div class="editor-header">
            <div class="editor-dots">
              <span></span><span></span><span></span>
            </div>
            <span class="editor-title">Pattern Editor</span>
          </div>
          <div class="editor-body">
            <div class="pattern-view">
              <svg viewBox="0 0 200 200" class="pattern-svg">
                <path d="M50,40 Q100,20 150,40 L160,180 Q100,200 40,180 Z" fill="var(--accent-light)" stroke="var(--accent)" stroke-width="2"/>
                <path d="M60,50 L70,170 M140,50 L130,170" stroke="var(--accent)" stroke-width="1" stroke-dasharray="4,4"/>
              </svg>
            </div>
            <div class="preview-3d">
              <div class="model-3d">
                <div class="model-body"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="features" class="features">
      <div class="container">
        <h2 class="section-title">Everything You Need to Design</h2>
        <div class="features-grid">
          <div class="feature-card">
            <div class="feature-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>
            <h3>2D Pattern Editor</h3>
            <p>Edit garment patterns in an intuitive 2D workspace with professional-grade tools.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/>
                <path d="M2 12h20"/>
              </svg>
            </div>
            <h3>Real-time 3D Preview</h3>
            <p>See your designs come to life instantly with our advanced 3D rendering engine.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <circle cx="8.5" cy="8.5" r="1.5"/>
                <polyline points="21 15 16 10 5 21"/>
              </svg>
            </div>
            <h3>Material Library</h3>
            <p>Access hundreds of realistic fabrics and materials with accurate physical properties.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
            </div>
            <h3>Export & Share</h3>
            <p>Export high-quality images, videos, and interactive 3D viewers for your portfolio.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="cta">
      <div class="container">
        <div class="cta-content">
          <h2>Ready to Start Designing?</h2>
          <p>Join thousands of fashion designers creating stunning 3D garments.</p>
          <router-link to="/auth?signup=true" class="btn-accent btn-lg">
            Create Free Account
          </router-link>
        </div>
      </div>
    </section>

    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <router-link to="/" class="footer-logo">Cloz<span class="dot"></span></router-link>
            <p>3D fashion design made simple.</p>
          </div>
          <div class="footer-links">
            <h4>Product</h4>
            <ul>
              <li><router-link to="/templates">Templates</router-link></li>
              <li><router-link to="/pricing">Pricing</router-link></li>
              <li><a href="#features">Features</a></li>
            </ul>
          </div>
          <div class="footer-links">
            <h4>Company</h4>
            <ul>
              <li><a href="#">About</a></li>
              <li><a href="#">Blog</a></li>
              <li><a href="#">Contact</a></li>
            </ul>
          </div>
          <div class="footer-links">
            <h4>Legal</h4>
            <ul>
              <li><a href="#">Privacy</a></li>
              <li><a href="#">Terms</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <p>&copy; 2026 Cloz Design. All rights reserved.</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';

const isScrolled = ref(false);

const handleScroll = () => {
  isScrolled.value = window.scrollY > 50;
};

const scrollToDemo = () => {
  document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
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
}

.nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: var(--nav-height);
  z-index: 1000;
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.nav.scrolled {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(20px) saturate(180%);
  border-bottom: 1px solid var(--border-light);
}

.nav-inner {
  max-width: var(--max-w);
  margin: 0 auto;
  padding: 0 32px;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.nav-logo {
  display: flex;
  align-items: baseline;
  gap: 2px;
  font-family: var(--font-display);
  font-size: 26px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--dark);
}

.nav-logo .dot {
  width: 6px;
  height: 6px;
  background: var(--accent);
  border-radius: 50%;
  display: inline-block;
  margin-left: 1px;
  position: relative;
  top: -1px;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 36px;
  list-style: none;
}

.nav-links a {
  font-size: 14.5px;
  font-weight: 450;
  color: var(--text-secondary);
  transition: color 0.2s;
  letter-spacing: 0.01em;
}

.nav-links a:hover {
  color: var(--text);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.hero {
  padding: calc(var(--nav-height) + 80px) 32px 100px;
  max-width: var(--max-w);
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 64px;
  align-items: center;
}

.hero-title {
  font-family: var(--font-display);
  font-size: 64px;
  font-weight: 600;
  line-height: 1.05;
  letter-spacing: -0.03em;
  color: var(--dark);
}

.hero-title .highlight {
  display: block;
  color: var(--accent);
}

.hero-subtitle {
  margin-top: 24px;
  font-size: 18px;
  color: var(--text-secondary);
  max-width: 480px;
  line-height: 1.6;
}

.hero-actions {
  margin-top: 40px;
  display: flex;
  gap: 16px;
}

.btn-lg {
  padding: 16px 32px;
  font-size: 16px;
}

.hero-stats {
  margin-top: 64px;
  display: flex;
  gap: 48px;
}

.stat {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 32px;
  font-weight: 600;
  color: var(--dark);
  font-family: var(--font-display);
}

.stat-label {
  font-size: 14px;
  color: var(--text-muted);
  margin-top: 4px;
}

.hero-visual {
  position: relative;
}

.editor-preview {
  background: var(--surface);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-xl);
  overflow: hidden;
}

.editor-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border);
  background: var(--bg-warm);
}

.editor-dots {
  display: flex;
  gap: 6px;
}

.editor-dots span {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--border);
}

.editor-dots span:first-child {
  background: #ef4444;
}

.editor-dots span:nth-child(2) {
  background: #f59e0b;
}

.editor-dots span:nth-child(3) {
  background: #10b981;
}

.editor-title {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
}

.editor-body {
  display: grid;
  grid-template-columns: 1fr 1fr;
  height: 400px;
}

.pattern-view {
  padding: 24px;
  background: var(--bg);
  display: flex;
  align-items: center;
  justify-content: center;
}

.pattern-svg {
  width: 100%;
  height: 100%;
  max-width: 200px;
}

.preview-3d {
  padding: 24px;
  background: linear-gradient(135deg, var(--bg-warm) 0%, var(--bg-deep) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.model-3d {
  width: 120px;
  height: 200px;
  position: relative;
}

.model-body {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, var(--accent-light) 0%, var(--accent) 100%);
  border-radius: 60px 60px 40px 40px;
  opacity: 0.8;
}

.features {
  padding: 120px 0;
  background: var(--surface);
  border-top: 1px solid var(--border);
}

.section-title {
  font-family: var(--font-display);
  font-size: 48px;
  font-weight: 600;
  text-align: center;
  margin-bottom: 64px;
  color: var(--dark);
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 32px;
}

.feature-card {
  padding: 32px;
  background: var(--bg);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border);
  transition: transform 0.3s, box-shadow 0.3s;
}

.feature-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}

.feature-icon {
  width: 48px;
  height: 48px;
  background: var(--accent-light);
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent);
  margin-bottom: 20px;
}

.feature-card h3 {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 12px;
  color: var(--dark);
}

.feature-card p {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.6;
}

.cta {
  padding: 120px 0;
  background: var(--dark);
  color: #fff;
  text-align: center;
}

.cta-content h2 {
  font-family: var(--font-display);
  font-size: 48px;
  font-weight: 600;
  margin-bottom: 16px;
}

.cta-content p {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 32px;
}

.footer {
  padding: 64px 0 32px;
  background: var(--bg-warm);
  border-top: 1px solid var(--border);
}

.footer-grid {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: 48px;
  margin-bottom: 48px;
}

.footer-logo {
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 600;
  color: var(--dark);
}

.footer-logo .dot {
  width: 5px;
  height: 5px;
  background: var(--accent);
  border-radius: 50%;
  display: inline-block;
  margin-left: 1px;
}

.footer-brand p {
  margin-top: 12px;
  font-size: 14px;
  color: var(--text-secondary);
}

.footer-links h4 {
  font-size: 14px;
  font-weight: 600;
  color: var(--dark);
  margin-bottom: 16px;
}

.footer-links ul {
  list-style: none;
}

.footer-links li {
  margin-bottom: 8px;
}

.footer-links a {
  font-size: 14px;
  color: var(--text-secondary);
  transition: color 0.2s;
}

.footer-links a:hover {
  color: var(--text);
}

.footer-bottom {
  padding-top: 32px;
  border-top: 1px solid var(--border);
  text-align: center;
}

.footer-bottom p {
  font-size: 14px;
  color: var(--text-muted);
}

@media (max-width: 1024px) {
  .hero {
    grid-template-columns: 1fr;
    text-align: center;
  }

  .hero-subtitle {
    margin-left: auto;
    margin-right: auto;
  }

  .hero-actions {
    justify-content: center;
  }

  .hero-stats {
    justify-content: center;
  }

  .hero-visual {
    order: -1;
  }

  .features-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .footer-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .nav-links {
    display: none;
  }

  .hero-title {
    font-size: 40px;
  }

  .features-grid {
    grid-template-columns: 1fr;
  }

  .footer-grid {
    grid-template-columns: 1fr;
  }
}
</style>

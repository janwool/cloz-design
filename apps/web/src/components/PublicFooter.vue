<template>
  <footer class="site-footer">
    <div class="footer-nav">
      <div class="footer-nav-inner">
        <div class="footer-brand">
          <span class="footer-brand-mark">CZ</span>
          <span class="footer-brand-name">Cloz Design</span>
          <p class="footer-brand-desc">Online 3D garment models, CLO3D resources, and fashion model avatar workflows.</p>
        </div>

        <div class="footer-links">
          <div class="footer-links-col">
            <h4>Explore</h4>
            <a
              v-for="item in publicNavigation"
              :key="item.to"
              :href="item.to"
            >
              {{ item.label }}
            </a>
          </div>
          <div class="footer-links-col">
            <h4>Focus</h4>
            <a
              v-for="item in publicFocusLinks"
              :key="item.to"
              :href="item.to"
            >
              {{ item.label }}
            </a>
          </div>
          <div class="footer-links-col">
            <h4>Account</h4>
            <a href="/auth">Sign In</a>
            <a href="/auth?signup=true">Get Started</a>
            <a href="/dashboard">Dashboard</a>
          </div>
        </div>
      </div>
    </div>

    <div class="footer-bottom">
      <div class="footer-bottom-inner">
        <p>© {{ new Date().getFullYear() }} Cloz Design</p>
        <p class="footer-bottom-tag">Online 3D Clothing Design</p>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { publicFocusLinks, publicNavigation } from '@/constants/publicNavigation';
</script>

<style scoped>
.site-footer {
  background: var(--dark);
  color: var(--bg);
  margin-top: 0;
}

.footer-nav {
  padding: 56px 48px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.footer-nav-inner {
  max-width: var(--max-w);
  margin: 0 auto;
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 80px;
  align-items: start;
}

.footer-brand-mark {
  width: 44px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid rgba(255, 255, 255, 0.25);
  font-family: var(--font-mono);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: -0.06em;
  margin-bottom: 20px;
}

.footer-brand-name {
  display: block;
  font-size: 1.1rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  margin-bottom: 10px;
}

.footer-brand-desc {
  color: rgba(255, 255, 255, 0.4);
  font-size: 0.88rem;
  line-height: 1.6;
  margin: 0;
  max-width: 240px;
}

.footer-links {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 48px;
}

.footer-links-col h4 {
  font-family: var(--font-mono);
  font-size: 0.6rem;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: rgba(255, 255, 255, 0.35);
  margin: 0 0 24px;
  font-weight: 500;
}

.footer-links-col a {
  display: block;
  color: rgba(255, 255, 255, 0.65);
  text-decoration: none;
  font-size: 0.92rem;
  line-height: 2.2;
  transition: color 200ms ease, padding-left 200ms ease;
}

.footer-links-col a:hover {
  color: var(--bg);
  padding-left: 4px;
}

.footer-bottom {
  padding: 28px 48px;
}

.footer-bottom-inner {
  max-width: var(--max-w);
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.footer-bottom p {
  color: rgba(255, 255, 255, 0.3);
  font-size: 0.78rem;
  margin: 0;
  font-family: var(--font-mono);
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.footer-bottom-tag {
  color: rgba(255, 255, 255, 0.2) !important;
}

@media (max-width: 860px) {
  .footer-nav {
    padding: 48px 24px;
  }
  .footer-nav-inner {
    grid-template-columns: 1fr;
    gap: 48px;
  }
  .footer-links {
    grid-template-columns: repeat(2, 1fr);
    gap: 32px;
  }
  .footer-bottom {
    padding: 20px 24px;
  }
  .footer-bottom-inner {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
}
</style>

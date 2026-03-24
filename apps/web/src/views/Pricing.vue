<template>
  <div class="pricing-page">
    <nav class="nav">
      <div class="nav-inner">
        <router-link to="/" class="nav-logo">
          Cloz<span class="dot"></span>
        </router-link>
        <ul class="nav-links">
          <li><router-link to="/templates">Templates</router-link></li>
          <li><router-link to="/pricing" class="active">Pricing</router-link></li>
        </ul>
        <div class="nav-actions">
          <template v-if="authStore.isAuthenticated">
            <router-link to="/dashboard" class="btn-ghost">Dashboard</router-link>
          </template>
          <template v-else>
            <router-link to="/auth" class="btn-ghost">Log In</router-link>
            <router-link to="/auth?signup=true" class="btn-primary">Get Started</router-link>
          </template>
        </div>
      </div>
    </nav>

    <main class="main">
      <div class="container">
        <header class="page-header">
          <h1>Simple, Transparent Pricing</h1>
          <p>Choose the plan that's right for you</p>
        </header>

        <div class="billing-toggle">
          <span :class="{ active: !isYearly }">Monthly</span>
          <button class="toggle" @click="isYearly = !isYearly">
            <span class="toggle-thumb" :class="{ yearly: isYearly }"></span>
          </button>
          <span :class="{ active: isYearly }">
            Yearly
            <span class="save-badge">Save 20%</span>
          </span>
        </div>

        <div class="pricing-grid">
          <div class="pricing-card">
            <div class="card-header">
              <h3>Free</h3>
              <div class="price">
                <span class="currency">$</span>
                <span class="amount">0</span>
                <span class="period">/month</span>
              </div>
              <p>Perfect for getting started</p>
            </div>
            <ul class="features">
              <li>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                3 Projects
              </li>
              <li>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                Basic Templates
              </li>
              <li>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                10 Exports/month
              </li>
              <li class="disabled">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
                Watermarked Exports
              </li>
            </ul>
            <button class="btn-outline btn-full" @click="selectPlan('free')">
              Get Started Free
            </button>
          </div>

          <div class="pricing-card popular">
            <div class="popular-badge">Most Popular</div>
            <div class="card-header">
              <h3>Pro</h3>
              <div class="price">
                <span class="currency">$</span>
                <span class="amount">{{ isYearly ? '15' : '19' }}</span>
                <span class="period">/month</span>
              </div>
              <p>For professional designers</p>
            </div>
            <ul class="features">
              <li>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                Unlimited Projects
              </li>
              <li>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                All Templates
              </li>
              <li>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                100 Exports/month
              </li>
              <li>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                HD Exports
              </li>
              <li>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                AI Features
              </li>
            </ul>
            <button class="btn-accent btn-full" @click="selectPlan('pro')">
              Start Pro Trial
            </button>
          </div>

          <div class="pricing-card">
            <div class="card-header">
              <h3>Business</h3>
              <div class="price">
                <span class="currency">$</span>
                <span class="amount">{{ isYearly ? '39' : '49' }}</span>
                <span class="period">/month</span>
              </div>
              <p>For teams and businesses</p>
            </div>
            <ul class="features">
              <li>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                Everything in Pro
              </li>
              <li>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                Unlimited Exports
              </li>
              <li>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                API Access
              </li>
              <li>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                White-label Viewer
              </li>
              <li>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                Priority Support
              </li>
            </ul>
            <button class="btn-outline btn-full" @click="selectPlan('business')">
              Contact Sales
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@stores';

const router = useRouter();
const authStore = useAuthStore();

const isYearly = ref(false);

const selectPlan = (plan: string) => {
  if (plan === 'free') {
    if (authStore.isAuthenticated) {
      router.push('/dashboard');
    } else {
      router.push('/auth?signup=true');
    }
  } else {
    if (!authStore.isAuthenticated) {
      router.push({
        path: '/auth',
        query: { signup: 'true', plan }
      });
    } else {
      // Redirect to checkout
      console.log('Redirect to checkout for', plan);
    }
  }
};
</script>

<style scoped>
.pricing-page {
  min-height: 100vh;
  background: var(--bg);
}

.nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: var(--nav-height);
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--border-light);
  z-index: 1000;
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
  color: var(--dark);
}

.nav-logo .dot {
  width: 6px;
  height: 6px;
  background: var(--accent);
  border-radius: 50%;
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
}

.nav-links a:hover,
.nav-links a.active {
  color: var(--text);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.main {
  padding-top: var(--nav-height);
}

.container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 64px 32px;
}

.page-header {
  text-align: center;
  margin-bottom: 48px;
}

.page-header h1 {
  font-family: var(--font-display);
  font-size: 48px;
  font-weight: 600;
  color: var(--dark);
  margin-bottom: 12px;
}

.page-header p {
  font-size: 18px;
  color: var(--text-secondary);
}

.billing-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-bottom: 48px;
}

.billing-toggle span {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
  transition: color 0.2s;
}

.billing-toggle span.active {
  color: var(--text);
}

.toggle {
  width: 48px;
  height: 24px;
  background: var(--border);
  border-radius: 12px;
  position: relative;
  cursor: pointer;
  transition: background 0.2s;
}

.toggle:hover {
  background: var(--text-muted);
}

.toggle-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 20px;
  height: 20px;
  background: #fff;
  border-radius: 50%;
  transition: transform 0.2s;
  box-shadow: var(--shadow-sm);
}

.toggle-thumb.yearly {
  transform: translateX(24px);
}

.save-badge {
  margin-left: 8px;
  padding: 2px 8px;
  font-size: 11px;
  font-weight: 600;
  background: var(--success-light);
  color: var(--success);
  border-radius: 100px;
}

.pricing-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.pricing-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 32px;
  position: relative;
  transition: box-shadow 0.3s, transform 0.3s;
}

.pricing-card:hover {
  box-shadow: var(--shadow-lg);
  transform: translateY(-4px);
}

.pricing-card.popular {
  border-color: var(--accent);
  box-shadow: 0 0 0 1px var(--accent);
}

.popular-badge {
  position: absolute;
  top: -12px;
  left: 50%;
  transform: translateX(-50%);
  padding: 6px 16px;
  font-size: 12px;
  font-weight: 600;
  background: var(--accent);
  color: #fff;
  border-radius: 100px;
}

.card-header {
  text-align: center;
  margin-bottom: 32px;
}

.card-header h3 {
  font-size: 20px;
  font-weight: 600;
  color: var(--dark);
  margin-bottom: 16px;
}

.price {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 4px;
  margin-bottom: 8px;
}

.currency {
  font-size: 24px;
  font-weight: 500;
  color: var(--dark);
}

.amount {
  font-size: 48px;
  font-weight: 700;
  color: var(--dark);
  font-family: var(--font-display);
}

.period {
  font-size: 16px;
  color: var(--text-muted);
}

.card-header p {
  font-size: 14px;
  color: var(--text-secondary);
}

.features {
  list-style: none;
  margin-bottom: 32px;
}

.features li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  font-size: 14px;
  color: var(--text);
  border-bottom: 1px solid var(--border-light);
}

.features li:last-child {
  border-bottom: none;
}

.features li svg {
  color: var(--success);
  flex-shrink: 0;
}

.features li.disabled {
  color: var(--text-muted);
}

.features li.disabled svg {
  color: var(--text-muted);
}

.btn-full {
  width: 100%;
  justify-content: center;
}

@media (max-width: 900px) {
  .pricing-grid {
    grid-template-columns: 1fr;
    max-width: 400px;
    margin: 0 auto;
  }
}
</style>

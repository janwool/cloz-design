<template>
  <nav class="public-header" :class="{ 'is-hidden': hidden, scrolled }">
    <div class="public-header__inner">
      <div class="public-header__left">
        <a href="/" class="brand">
          <span class="brand-mark">CZ</span>
          <span class="brand-name">Cloz</span>
        </a>

        <ul class="site-nav">
          <li v-for="item in publicNavigation" :key="item.to">
            <a :href="item.to" :class="{ active: isActive(item.activeBasePath || item.to) }">
              {{ item.label }}
            </a>
          </li>
        </ul>
      </div>

      <div class="public-header__actions">
        <slot name="actions-prefix" />
        <slot name="actions">
          <template v-if="authStore.isAuthenticated">
            <a href="/dashboard" class="btn-ghost">Dashboard</a>
          </template>
          <template v-else>
            <a href="/auth" class="btn-ghost">Log In</a>
            <a href="/auth?signup=true" class="btn-primary">Start Free</a>
          </template>
        </slot>
      </div>
    </div>

    <div class="public-header__mobile-nav">
      <a
        v-for="item in publicNavigation"
        :key="`mobile-${item.to}`"
        :href="item.to"
        :class="{ active: isActive(item.activeBasePath || item.to) }"
      >
        {{ item.label }}
      </a>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useRoute } from '@/router/mpa-compat';
import { useAuthStore } from '@stores';
import { publicNavigation } from '@/constants/publicNavigation';

withDefaults(defineProps<{
  scrolled?: boolean;
}>(), {
  scrolled: false
});

const route = useRoute();
const authStore = useAuthStore();
const hidden = ref(false);

let lastScrollY = 0;
let ticking = false;
let scrollTimeout: ReturnType<typeof setTimeout> | null = null;

const updateHeader = () => {
  const currentScrollY = window.scrollY;
  const threshold = 80;

  if (currentScrollY <= threshold) {
    hidden.value = false;
  } else if (currentScrollY > lastScrollY) {
    hidden.value = true;
  } else {
    hidden.value = false;
  }

  lastScrollY = currentScrollY;
  ticking = false;
};

const onScroll = () => {
  if (!ticking) {
    window.requestAnimationFrame(updateHeader);
    ticking = true;
  }

  if (scrollTimeout) clearTimeout(scrollTimeout);
  scrollTimeout = setTimeout(() => {
    if (window.scrollY > 80) {
      hidden.value = false;
    }
  }, 150);
};

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll);
  if (scrollTimeout) clearTimeout(scrollTimeout);
});

const isActive = (basePath: string) => {
  if (basePath === '/') {
    return route.path === '/';
  }
  return route.path === basePath || route.path.startsWith(`${basePath}/`);
};
</script>

<style scoped>
.public-header {
  position: sticky;
  top: 0;
  z-index: 1000;
  background: var(--bg);
  border-bottom: 1px solid var(--line);
  transition: transform 400ms cubic-bezier(0.22, 1, 0.36, 1),
              opacity 400ms cubic-bezier(0.22, 1, 0.36, 1);
}

.public-header.is-hidden {
  transform: translateY(-100%);
  opacity: 0;
}

.public-header__inner {
  max-width: var(--max-w);
  min-height: var(--nav-height);
  margin: 0 auto;
  padding: 0 48px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
}

.public-header__left {
  display: flex;
  align-items: center;
  gap: 40px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 14px;
  color: var(--text);
  text-decoration: none;
  font-weight: 600;
  font-size: 1.1rem;
  letter-spacing: -0.02em;
}

.brand-mark {
  width: 36px;
  height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid var(--text);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: -0.06em;
}

.site-nav {
  display: flex;
  align-items: center;
  gap: 32px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.site-nav a {
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 0.88rem;
  font-weight: 500;
  letter-spacing: 0.02em;
  transition: color 200ms ease;
}

.site-nav a:hover,
.site-nav a.active {
  color: var(--text);
}

.public-header__actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.public-header__mobile-nav {
  display: none;
}

.public-header :deep(.btn-ghost) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 20px;
  font-size: 0.82rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--text-secondary);
  background: transparent;
  text-decoration: none;
  transition: color 200ms ease;
}

.public-header :deep(.btn-ghost:hover) {
  color: var(--text);
}

.public-header :deep(.btn-primary) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 28px;
  background: var(--dark);
  color: var(--bg);
  font-size: 0.82rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-decoration: none;
  transition: background-color 200ms ease, color 200ms ease;
}

.public-header :deep(.btn-primary:hover) {
  background: var(--accent);
  color: var(--dark);
}

@media (max-width: 980px) {
  .public-header__inner {
    padding: 0 24px;
  }
}

@media (max-width: 860px) {
  .public-header__inner {
    flex-wrap: wrap;
    gap: 16px;
  }
  .site-nav {
    display: none;
  }
  .public-header__mobile-nav {
    display: flex;
    gap: 10px;
    overflow-x: auto;
    padding: 0 24px 16px;
    scrollbar-width: none;
  }
  .public-header__mobile-nav::-webkit-scrollbar {
    display: none;
  }
  .public-header__mobile-nav a {
    flex: 0 0 auto;
    min-height: 36px;
    padding: 0 14px;
    border-radius: 999px;
    border: 1px solid rgba(10, 10, 10, 0.08);
    display: inline-flex;
    align-items: center;
    color: var(--text-secondary);
    text-decoration: none;
    font-size: 0.78rem;
    font-weight: 600;
    letter-spacing: 0.03em;
    background: rgba(255, 255, 255, 0.92);
    white-space: nowrap;
  }
  .public-header__mobile-nav a.active {
    color: var(--bg);
    background: var(--dark);
    border-color: var(--dark);
  }
  .public-header__actions {
    gap: 8px;
  }
}
</style>

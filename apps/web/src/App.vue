<template>
  <router-view />
</template>

<script setup lang="ts">
import { onMounted, watch } from 'vue';
import { useRoute } from '@/router/mpa-compat';
import { useAuthStore } from '@stores/auth';
import { applySeo, buildCanonicalUrl, getDefaultSeo, getSiteUrl, setStructuredData, type SeoConfig } from '@utils/seo';

const authStore = useAuthStore();
const route = useRoute();

const syncRouteSeo = () => {
  const routeSeo = ((route.meta?.seo || {}) as SeoConfig);
  const robots = route.meta?.noindex ? 'noindex, nofollow' : routeSeo.robots;

  applySeo({
    ...getDefaultSeo(),
    ...routeSeo,
    robots,
    canonical: routeSeo.canonical || buildCanonicalUrl(route.path)
  });
};

onMounted(() => {
  authStore.initializeAuth();

  setStructuredData('cloz-site-schema', [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Cloz Design',
      url: getSiteUrl()
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Cloz Design',
      url: getSiteUrl(),
      potentialAction: {
        '@type': 'SearchAction',
        target: `${getSiteUrl()}/mockups?search={search_term_string}`,
        'query-input': 'required name=search_term_string'
      }
    }
  ]);
});

watch(() => route.fullPath, syncRouteSeo, { immediate: true });
</script>

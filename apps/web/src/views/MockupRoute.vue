<template>
  <Templates v-if="routeMode === 'category'" />
  <TemplateDetail v-else-if="routeMode === 'template'" />
  <div v-else class="mockup-route-loading">
    <span>Loading mockup...</span>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useRoute } from '@/router/mpa-compat';
import { api } from '@utils/api';
import Templates from '@views/Templates.vue';
import TemplateDetail from '@views/TemplateDetail.vue';

type RouteMode = 'category' | 'template' | 'loading';

const route = useRoute();
const routeMode = ref<RouteMode>('loading');
const categorySlugs = ref<Set<string>>(new Set());

const fetchCategorySlugs = async () => {
  if (categorySlugs.value.size) return;
  const response = await api.get('/categories');
  categorySlugs.value = new Set(
    (response.data.categories || [])
      .map((category: { slug?: string }) => category.slug)
      .filter(Boolean)
  );
};

const resolveRouteMode = async () => {
  const slug = String(route.params.slug || '');
  if (!slug) {
    routeMode.value = 'template';
    return;
  }

  routeMode.value = 'loading';
  await fetchCategorySlugs();
  routeMode.value = categorySlugs.value.has(slug) ? 'category' : 'template';
};

watch(() => route.params.slug, resolveRouteMode);
onMounted(resolveRouteMode);
</script>

<style scoped>
.mockup-route-loading {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  background: var(--bg);
}
</style>

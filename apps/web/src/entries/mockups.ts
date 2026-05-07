import { createPageApp } from './create-page-app';
import MockupRoute from '@views/MockupRoute.vue';
import Templates from '@views/Templates.vue';

const isMockupDetailRoute = /^\/mockups\/[^/]+\/?$/.test(window.location.pathname);

createPageApp(
  isMockupDetailRoute ? MockupRoute : Templates,
  isMockupDetailRoute ? '/mockups/:slug' : '/mockups'
).mount('#app');

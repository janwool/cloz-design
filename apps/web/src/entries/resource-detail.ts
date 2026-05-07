import { createPageApp } from './create-page-app';
import ResourceDetail from '@views/ResourceDetail.vue';

createPageApp(ResourceDetail, '/resource-detail/:slug').mount('#app');

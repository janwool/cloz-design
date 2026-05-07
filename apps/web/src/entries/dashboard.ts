import { createPageApp } from './create-page-app';
import Dashboard from '@views/Dashboard.vue';

createPageApp(Dashboard, '/dashboard').mount('#app');

import { createPageApp } from './create-page-app';
import Auth from '@views/Auth.vue';

createPageApp(Auth, '/auth').mount('#app');

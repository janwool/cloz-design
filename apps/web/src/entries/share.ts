import { createPageApp } from './create-page-app';
import ShareProject from '@views/ShareProject.vue';

createPageApp(ShareProject, '/share/:projectId').mount('#app');

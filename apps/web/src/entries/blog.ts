import { createPageApp } from './create-page-app';
import Blog from '@views/Blog.vue';

createPageApp(Blog, '/blog').mount('#app');

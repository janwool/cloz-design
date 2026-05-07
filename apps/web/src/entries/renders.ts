import { createPageApp } from './create-page-app';
import RenderLibrary from '@views/RenderLibrary.vue';

createPageApp(RenderLibrary, '/renders').mount('#app');

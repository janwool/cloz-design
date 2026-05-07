import { createPageApp } from './create-page-app';
import Editor from '@views/Editor.vue';

createPageApp(Editor, '/editor/:projectId?').mount('#app');

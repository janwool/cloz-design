import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { RouterLink } from './router/mpa-compat';
import App from './App.vue';
import './styles/global.css';

const app = createApp(App);
app.use(createPinia());
app.component('router-link', RouterLink);
app.mount('#app');

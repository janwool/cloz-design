import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@stores/auth';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Landing',
      component: () => import('@views/Landing.vue')
    },
    {
      path: '/auth',
      name: 'Auth',
      component: () => import('@views/Auth.vue'),
      meta: { guestOnly: true }
    },
    {
      path: '/templates',
      name: 'Templates',
      component: () => import('@views/Templates.vue')
    },
    {
      path: '/templates/:slug',
      name: 'TemplateDetail',
      component: () => import('@views/TemplateDetail.vue')
    },
    {
      path: '/editor/:projectId?',
      name: 'Editor',
      component: () => import('@views/Editor.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/dashboard',
      name: 'Dashboard',
      component: () => import('@views/Dashboard.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/settings',
      name: 'Settings',
      component: () => import('@views/Settings.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/pricing',
      name: 'Pricing',
      component: () => import('@views/Pricing.vue')
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('@views/NotFound.vue')
    }
  ]
});

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next({ name: 'Auth', query: { redirect: to.fullPath } });
  } else if (to.meta.guestOnly && authStore.isAuthenticated) {
    next({ name: 'Dashboard' });
  } else {
    next();
  }
});

export default router;

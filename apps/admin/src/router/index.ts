import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import MainLayout from '@/layout/MainLayout.vue';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    component: MainLayout,
    redirect: '/dashboard',
    meta: { requiresAuth: true },
    children: [
      { path: 'dashboard', name: 'Dashboard', component: () => import('@/views/Dashboard.vue'), meta: { title: '控制台' } },
      { path: 'templates', name: 'Templates', component: () => import('@/views/Templates.vue'), meta: { title: '模板管理' } },
      { path: 'model-projects', name: 'ModelProjects', component: () => import('@/views/ModelProjects.vue'), meta: { title: '模型管理' } },
      { path: 'categories', name: 'Categories', component: () => import('@/views/Categories.vue'), meta: { title: '分类管理' } },
      { path: 'materials', name: 'Materials', component: () => import('@/views/Materials.vue'), meta: { title: '材质管理' } },
      { path: 'users', name: 'Users', component: () => import('@/views/Users.vue'), meta: { title: '用户管理' } },
      { path: 'subscriptions', name: 'Subscriptions', component: () => import('@/views/Subscriptions.vue'), meta: { title: '订阅流水' } },
      { path: 'settings', name: 'Settings', component: () => import('@/views/Settings.vue'), meta: { title: '系统配置' } }
    ]
  },
  {
    path: '/templates/:id/seo-builder',
    name: 'TemplateSeoBuilder',
    component: () => import('@/views/TemplateSeoBuilder.vue'),
    meta: { title: 'SEO 搭建', requiresAuth: true }
  },
  {
    path: '/categories/:id/seo-builder',
    name: 'CategorySeoBuilder',
    component: () => import('@/views/CategorySeoBuilder.vue'),
    meta: { title: '分类 SEO 搭建', requiresAuth: true }
  },
  {
    path: '/model-projects/:id/material-editor',
    name: 'ModelProjectMaterialEditor',
    component: () => import('@/views/ModelProjectMaterialEditor.vue'),
    meta: { title: '模型参数编辑', requiresAuth: true }
  },
  { path: '/login', name: 'Login', component: () => import('@/views/Login.vue'), meta: { title: '登录' } }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// 全局路由守卫
router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('admin_token');
  if (to.meta.requiresAuth && !token) {
    next('/login');
  } else if (to.path === '/login' && token) {
    next('/dashboard');
  } else {
    next();
  }
});

export default router;

import { createRouter, createWebHistory } from 'vue-router';

import LoginView from '@/views/LoginView.vue';

// Only two pages for now: log in and create account.
const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', name: 'login', component: LoginView, meta: { title: 'Log in' } },
  { path: '/create-account', name: 'create-account', component: () => import('@/views/CreateAccountView.vue'), meta: { title: 'Create account' } },
  { path: '/:pathMatch(.*)*', redirect: '/login' },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · TRU Rideshare` : 'TRU Rideshare';
});

export default router;

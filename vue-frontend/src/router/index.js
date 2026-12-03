import { createRouter, createWebHistory } from 'vue-router';

import LoginView from '@/views/LoginView.vue';
import { currentUser } from '@/session';

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', name: 'login', component: LoginView, meta: { title: 'Log in' } },
  { path: '/create-account', name: 'create-account', component: () => import('@/views/CreateAccountView.vue'), meta: { title: 'Create account' } },
  { path: '/explore', name: 'explore', component: () => import('@/views/ExploreView.vue'), meta: { title: 'Explore' } },
  { path: '/bookings', name: 'bookings', component: () => import('@/views/BookingsView.vue'), meta: { title: 'Bookings', requiresAuth: true } },
  { path: '/post-ride', name: 'post-ride', component: () => import('@/views/PostRideView.vue'), meta: { title: 'Post a ride', requiresAuth: true } },
  { path: '/profile', name: 'profile', component: () => import('@/views/ProfileView.vue'), meta: { title: 'Your profile', requiresAuth: true } },
  { path: '/driver-admin', name: 'driver-admin', component: () => import('@/views/DriverAdminView.vue'), meta: { title: 'Driver Verification', requiresAuth: true } },
  { path: '/:pathMatch(.*)*', redirect: '/login' },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Pages marked requiresAuth need a logged-in user (see session.js)
router.beforeEach((to) => {
  if (to.meta.requiresAuth && !currentUser.value) {
    return { name: 'login' };
  }
});

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · TRU Rideshare` : 'TRU Rideshare';
});

export default router;

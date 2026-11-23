import { createRouter, createWebHistory } from 'vue-router';

import { useAuth } from '@/auth';
import AppLayout from '@/layouts/AppLayout.vue';
import ExploreView from '@/views/ExploreView.vue';
import LoginView from '@/views/LoginView.vue';

// Same screens as the Expo app, laid out from the Figma frames:
//   Login, Create account                -> /login, /create-account
//   Home                                 -> /
//   Ride booking                         -> /ride/:id
//   Current bookings + Your rides        -> /bookings (passenger / driver toggle)
//   Post a ride (+ Booking Notifications) -> /post-ride (unsaved-changes dialog)
//   Profile                              -> /profile
const routes = [
  {
    path: '/',
    component: AppLayout,
    children: [
      { path: '', name: 'explore', component: ExploreView, meta: { title: 'Explore' } },
      { path: 'ride/:id', name: 'ride', component: () => import('@/views/RideDetailsView.vue'), props: true, meta: { title: 'Your next ride' } },
      { path: 'bookings', name: 'bookings', component: () => import('@/views/BookingsView.vue'), meta: { title: 'Bookings' } },
      { path: 'post-ride', name: 'post-ride', component: () => import('@/views/PostRideView.vue'), meta: { title: 'Post a ride' } },
      { path: 'profile', name: 'profile', component: () => import('@/views/ProfileView.vue'), meta: { title: 'Profile' } },
    ],
  },
  { path: '/login', name: 'login', component: LoginView, meta: { guest: true, title: 'Log in' } },
  { path: '/create-account', name: 'create-account', component: () => import('@/views/CreateAccountView.vue'), meta: { guest: true, title: 'Create account' } },
  { path: '/:pathMatch(.*)*', redirect: '/' },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: (to, from, saved) => saved ?? { top: 0 },
});

// Logged out you only see Login and Create account; logged in you never see them.
router.beforeEach((to) => {
  const { isSignedIn } = useAuth();
  if (!isSignedIn.value && !to.meta.guest) return { name: 'login', query: to.fullPath !== '/' ? { redirect: to.fullPath } : undefined };
  if (isSignedIn.value && to.meta.guest) return { name: 'explore' };
  return true;
});

router.afterEach((to, from, failure) => {
  if (failure) return; // e.g. Post a ride held the navigation for the unsaved-changes dialog
  document.title = to.meta.title ? `${to.meta.title} · TRU Rideshare` : 'TRU Rideshare';
});

export default router;

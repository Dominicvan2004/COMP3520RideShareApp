<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import Avatar from '@/components/Avatar.vue';
import { useAuth } from '@/auth';
import { getProfile } from '@/api/mockData';
import { icons, navIcons } from '@/theme';

// Signed-in shell. Desktop (>= 900px): top navigation bar. Phone: the Figma's bottom tab bar.
const NAV = [
  { name: 'explore', title: 'Explore', icon: navIcons.explore, match: ['explore', 'ride'] },
  { name: 'bookings', title: 'Bookings', icon: navIcons.bookings, match: ['bookings'] },
  { name: 'post-ride', title: 'Post a ride', icon: navIcons.postRide, match: ['post-ride'] },
  { name: 'profile', title: 'Profile', icon: navIcons.profile, match: ['profile'] },
];

const route = useRoute();
const { user } = useAuth();
const profile = getProfile();

const isActive = (item) => item.match.includes(route.name);
const displayName = computed(() => user.value?.full_name ?? profile.full_name);
const photo = computed(() => (displayName.value === profile.full_name ? profile.photo_url : null));
</script>

<template>
  <div class="app-layout">
    <header class="top-nav">
      <div class="top-nav-inner">
        <RouterLink :to="{ name: 'explore' }" class="wordmark">TRU Rideshare</RouterLink>

        <nav class="top-links" aria-label="Main">
          <RouterLink
            v-for="item in NAV"
            :key="item.name"
            :to="{ name: item.name }"
            class="top-link"
            :class="{ active: isActive(item) }"
            :aria-current="isActive(item) ? 'page' : undefined"
          >
            <img :src="isActive(item) ? item.icon.active : item.icon.default" alt="" width="20" height="20" />
            {{ item.title }}
          </RouterLink>
        </nav>

        <div class="top-actions">
          <button type="button" class="round-button" aria-label="Notifications">
            <img :src="icons.bell" alt="" width="20" height="20" />
          </button>
          <RouterLink :to="{ name: 'profile' }" class="account" :aria-label="`Your profile, ${displayName}`">
            <Avatar :name="displayName" :uri="photo" :size="36" />
          </RouterLink>
        </div>
      </div>
    </header>

    <main class="scene">
      <RouterView />
    </main>

    <nav class="tab-bar" aria-label="Main">
      <RouterLink
        v-for="item in NAV"
        :key="item.name"
        :to="{ name: item.name }"
        class="tab"
        :class="{ active: isActive(item) }"
        :aria-current="isActive(item) ? 'page' : undefined"
      >
        <img :src="isActive(item) ? item.icon.active : item.icon.default" alt="" width="22" height="22" />
        <span class="tab-label">{{ item.title }}</span>
      </RouterLink>
    </nav>
  </div>
</template>

<style scoped>
.app-layout {
  min-height: 100vh;
  min-height: 100dvh;
}

/* ---------- Top navigation (desktop) ---------- */
.top-nav {
  display: none;
  position: sticky;
  top: 0;
  z-index: 20;
  height: var(--top-nav-height);
  background: rgba(16, 17, 20, 0.92);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--color-border);
}

.top-nav-inner {
  height: 100%;
  max-width: var(--page-max-width);
  margin: 0 auto;
  padding: 0 var(--page-gutter);
  display: flex;
  align-items: center;
  gap: 32px;
}

.wordmark {
  font-size: 20px;
  font-weight: var(--weight-bold);
  white-space: nowrap;
}

.top-links {
  flex: 1;
  display: flex;
  gap: 6px;
}

.top-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 14px;
  border-radius: var(--radius-pill);
  font-size: 14px;
  color: var(--color-muted);
  transition: background 0.15s, color 0.15s;
}

.top-link:hover {
  background: var(--color-surface);
  color: var(--color-text);
}

.top-link.active {
  background: var(--color-surface);
  color: var(--color-primary);
  font-weight: var(--weight-semibold);
}

.top-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.round-button {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-pill);
  background: var(--color-surface);
}

.account {
  display: flex;
  border-radius: 50%;
}

/* ---------- Page area ---------- */
.scene {
  padding-bottom: calc(var(--tab-bar-height) + 32px + env(safe-area-inset-bottom));
}

/* ---------- Bottom tab bar (phone), from the Figma ---------- */
.tab-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  display: flex;
  gap: 8px;
  padding: 14px 16px max(env(safe-area-inset-bottom), 10px);
  background: var(--color-background);
  border-top: 1px solid var(--color-border);
}

.tab {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  color: var(--color-muted);
}

.tab.active {
  color: var(--color-primary);
}

.tab-label {
  font-size: 10px;
  line-height: 1.4;
}

.tab.active .tab-label {
  font-weight: var(--weight-semibold);
}

@media (min-width: 900px) {
  .top-nav {
    display: block;
  }

  .tab-bar {
    display: none;
  }

  .scene {
    padding-bottom: 64px;
  }
}
</style>

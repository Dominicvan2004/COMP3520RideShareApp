<script setup>
import { tabIcons } from '@/theme';

// Shell for the signed-in pages. Phone: content scrolls above the Figma's bottom
// tab bar (Explore, Bookings, Post a ride, Profile). Desktop: the same tabs move
// into a top navigation bar. Tabs without a page yet are shown but disabled.
const tabs = [
  { key: 'explore', label: 'Explore', to: { name: 'explore' }, icons: tabIcons.explore },
  { key: 'bookings', label: 'Bookings', to: { name: 'bookings' }, icons: tabIcons.bookings },
  { key: 'post-ride', label: 'Post a ride', to: { name: 'post-ride' }, icons: tabIcons.postRide },
  { key: 'profile', label: 'Profile', to: { name: 'profile' }, icons: tabIcons.profile },
];
</script>

<template>
  <div class="app">
    <nav class="nav" aria-label="Main">
      <span class="wordmark">TRU Rideshare</span>
      <ul class="tabs">
        <li v-for="tab in tabs" :key="tab.key" class="tab-item">
          <RouterLink v-if="tab.to" v-slot="{ href, navigate, isActive }" :to="tab.to" custom>
            <a :href="href" class="tab" :class="{ active: isActive }" :aria-current="isActive ? 'page' : undefined" @click="navigate">
              <img :src="isActive ? tab.icons.active : tab.icons.idle" alt="" class="tab-icon" />
              <span class="tab-label">{{ tab.label }}</span>
            </a>
          </RouterLink>
          <span v-else class="tab disabled" aria-disabled="true" title="Coming soon">
            <img :src="tab.icons.idle" alt="" class="tab-icon" />
            <span class="tab-label">{{ tab.label }}</span>
          </span>
        </li>
      </ul>
    </nav>
    <main class="main">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  min-height: 100dvh;
}

.main {
  max-width: var(--page-max-width);
  margin: 0 auto;
  padding: max(env(safe-area-inset-top), 12px) var(--page-gutter) calc(var(--tab-bar-height) + 40px + env(safe-area-inset-bottom));
}

/* Phone: fixed bottom tab bar (Figma "Bottom navigation" 1:502). */
.nav {
  position: fixed;
  z-index: 10;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 14px 16px max(env(safe-area-inset-bottom), 14px);
  border-top: 1px solid var(--color-border);
  background: var(--color-background);
}

.wordmark {
  display: none;
}

.tabs {
  display: flex;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.tab-item {
  flex: 1;
  min-width: 0;
}

.tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.tab-icon {
  width: 22px;
  height: 22px;
}

.tab-label {
  font-size: 10px;
  line-height: 1.4;
  white-space: nowrap;
  color: var(--color-muted);
}

.tab.active .tab-label {
  font-weight: var(--weight-semibold);
  color: var(--color-primary);
}

.tab.disabled {
  cursor: default;
  opacity: 0.6;
}

/* Desktop: top navigation bar. */
@media (min-width: 900px) {
  .nav {
    position: sticky;
    top: 0;
    bottom: auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: var(--top-nav-height);
    padding: 0 max(var(--page-gutter), calc((100vw - var(--page-max-width)) / 2 + var(--page-gutter)));
    border-top: none;
    border-bottom: 1px solid var(--color-border);
  }

  .wordmark {
    display: block;
    font-size: 20px;
    font-weight: var(--weight-bold);
  }

  .tabs {
    gap: 4px;
  }

  .tab {
    flex-direction: row;
    gap: 8px;
    padding: 9px 14px;
    border-radius: var(--radius-pill);
  }

  .tab:not(.disabled):hover {
    background: var(--color-surface);
  }

  .tab.active {
    background: var(--color-surface);
  }

  .tab-icon {
    width: 18px;
    height: 18px;
  }

  .tab-label {
    font-size: 14px;
  }

  .main {
    padding: 36px var(--page-gutter) 56px;
  }
}
</style>

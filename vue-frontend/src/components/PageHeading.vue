<script setup>
import { icons } from '@/theme';

// Page title + optional subtitle, with an optional back arrow (Figma "Page heading").
// back: a route location to link to, or true to emit "back" instead.
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  back: { type: [Boolean, Object, String], default: false },
});
defineEmits(['back']);
</script>

<template>
  <div class="page-heading">
    <RouterLink v-if="back && back !== true" :to="back" class="back" aria-label="Back">
      <img :src="icons.arrowLeft" alt="" width="22" height="22" />
    </RouterLink>
    <button v-else-if="back === true" type="button" class="back" aria-label="Back" @click="$emit('back')">
      <img :src="icons.arrowLeft" alt="" width="22" height="22" />
    </button>
    <div class="title-row">
      <h1 class="title">{{ title }}</h1>
      <slot name="actions" />
    </div>
    <p v-if="subtitle" class="subtitle">{{ subtitle }}</p>
  </div>
</template>

<style scoped>
.page-heading {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.back {
  display: flex;
  height: 28px;
  align-items: flex-start;
  align-self: flex-start;
}

.title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.title {
  margin: 0;
  font-size: 28px;
  line-height: 1.15;
  font-weight: var(--weight-semibold);
}

.subtitle {
  margin: 0;
  font-size: 14px;
  line-height: 1.4;
  color: var(--color-muted);
  max-width: 640px;
}

@media (min-width: 900px) {
  .title {
    font-size: 36px;
  }

  .subtitle {
    font-size: 15px;
  }
}
</style>

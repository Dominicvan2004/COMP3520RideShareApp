<script setup>
import { computed } from 'vue';

import { statuses } from '@/theme';

// Pill that sits on a ride/booking photo, e.g. "3 seats left" or "Confirmed".
// status is one of `statuses` in theme.js (colors are --status-* in styles/theme.css).
const props = defineProps({
  label: { type: String, required: true },
  icon: { type: String, default: null },
  status: { type: String, default: 'seats' },
});

const palette = computed(() => {
  const key = statuses.includes(props.status) ? props.status : 'seats';
  return { background: `var(--status-${key}-bg)`, color: `var(--status-${key}-text)` };
});
</script>

<template>
  <span class="badge" :style="palette">
    <img v-if="icon" :src="icon" alt="" class="icon" />
    <span class="text">{{ label }}</span>
  </span>
</template>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: var(--radius-pill);
}

.icon {
  width: 12px;
  height: 12px;
}

.text {
  font-size: 10px;
  line-height: 14px;
  font-weight: var(--weight-semibold);
}
</style>

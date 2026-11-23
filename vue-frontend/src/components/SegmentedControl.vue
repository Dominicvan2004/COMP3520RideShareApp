<script setup>
// "Booking views" tabs from the Figma: Upcoming (1) | Past (6).
defineProps({
  options: { type: Array, required: true }, // [{ value, label }]
  label: { type: String, default: 'View' },
});
const value = defineModel({ type: String, required: true });
</script>

<template>
  <div class="segmented" role="tablist" :aria-label="label">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      role="tab"
      class="segment"
      :class="{ active: value === option.value }"
      :aria-selected="value === option.value"
      @click="value = option.value"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<style scoped>
.segmented {
  display: flex;
  gap: 4px;
  height: 44px;
  padding: 4px;
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.segment {
  flex: 1;
  border-radius: var(--radius-sm);
  font-size: 12px;
  font-weight: var(--weight-medium);
  color: var(--color-muted);
  transition: background 0.15s, color 0.15s;
}

.segment.active {
  background: var(--color-primary);
  color: var(--color-white);
}
</style>

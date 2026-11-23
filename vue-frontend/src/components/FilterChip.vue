<script setup>
// Small pill under the search box ("Today, Oct 4", "1 passenger", "Filters").
defineProps({
  label: { type: String, required: true },
  icon: { type: String, default: null },
  selected: { type: Boolean, default: false },
});
defineEmits(['click']);
</script>

<template>
  <button type="button" class="chip" :class="{ selected }" :aria-pressed="selected" @click="$emit('click')">
    <img v-if="icon" :src="icon" alt="" class="icon" />
    <span class="label">{{ label }}</span>
  </button>
</template>

<style scoped>
.chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 8px 11px;
  border-radius: var(--radius-pill);
  background: var(--color-surface);
}

.chip.selected {
  background: var(--color-primary);
}

.chip:active {
  opacity: 0.85;
}

.icon {
  width: 13px;
  height: 13px;
}

.label {
  font-size: 10px;
  line-height: 14px;
  color: var(--color-text);
}
</style>

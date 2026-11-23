<script setup>
// Full-width 54px button from the Figma. variant: 'primary' (blue) or 'secondary' (dark surface).
defineProps({
  title: { type: String, required: true },
  icon: { type: String, default: null },
  variant: { type: String, default: 'primary' },
  disabled: { type: Boolean, default: false },
  type: { type: String, default: 'button' },
});
defineEmits(['click']);
</script>

<template>
  <button
    :type="type"
    class="button"
    :class="variant === 'secondary' ? 'secondary' : 'primary'"
    :disabled="disabled"
    @click="$emit('click', $event)"
  >
    <img v-if="icon" :src="icon" alt="" class="icon" />
    <span class="text">{{ title }}</span>
  </button>
</template>

<style scoped>
.button {
  width: 100%;
  height: 54px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border-radius: var(--radius-md);
  border: 1px solid;
}

.primary {
  background: var(--color-primary);
  border-color: var(--color-primary);
}

.secondary {
  background: var(--color-surface);
  border-color: var(--color-border);
}

.button:active,
.button:disabled {
  opacity: 0.85;
}

.button:disabled {
  cursor: default;
}

.icon {
  width: 19px;
  height: 19px;
}

.text {
  font-size: 14px;
  font-weight: var(--weight-semibold);
  color: var(--color-text);
}
</style>

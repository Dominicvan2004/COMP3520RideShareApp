<script setup>
import { computed } from 'vue';

// Round portrait. Falls back to initials when there is no photo.
const props = defineProps({
  name: { type: String, default: '' },
  uri: { type: String, default: null },
  size: { type: Number, default: 30 },
});

const initials = computed(() =>
  props.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
);

const box = computed(() => ({ width: `${props.size}px`, height: `${props.size}px` }));
</script>

<template>
  <img v-if="uri" :src="uri" :alt="name" class="avatar photo" :style="box" />
  <span v-else class="avatar fallback" :style="{ ...box, fontSize: `${size * 0.38}px` }" :aria-label="name">
    {{ initials }}
  </span>
</template>

<style scoped>
.avatar {
  flex-shrink: 0;
  border-radius: 50%;
}

.photo {
  object-fit: cover;
}

.fallback {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--color-primary);
  color: var(--color-white);
  font-weight: var(--weight-semibold);
}
</style>

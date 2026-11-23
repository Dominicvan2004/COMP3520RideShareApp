<script setup>
import { computed } from 'vue';

import Avatar from './Avatar.vue';
import { icons } from '@/theme';

const props = defineProps({
  name: { type: String, required: true },
  photoUri: { type: String, default: null },
  rating: { type: Number, default: null },
  showArrow: { type: Boolean, default: true },
});

const ratingText = computed(() => (props.rating != null ? ` · ★ ${props.rating.toFixed(1)}` : ''));
</script>

<template>
  <div class="row">
    <Avatar :name="name" :uri="photoUri" :size="30" />
    <span class="text">{{ name }}{{ ratingText }}</span>
    <img v-if="showArrow" :src="icons.arrowUpRight" alt="" class="arrow" />
  </div>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  gap: 9px;
}

.text {
  flex: 1;
  min-width: 0;
  font-size: 12px;
  line-height: 17px;
  font-weight: var(--weight-medium);
  color: var(--color-card-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.arrow {
  width: 19px;
  height: 19px;
}
</style>

<script setup>
import { icons } from '@/theme';

// "Kamloops / London Drugs Downtown  →  Clearwater / Shell Gas Station"
defineProps({
  origin: { type: String, required: true },
  originDetail: { type: String, default: '' },
  destination: { type: String, required: true },
  destinationDetail: { type: String, default: '' },
});
</script>

<template>
  <div class="row">
    <div class="place">
      <span class="name">{{ origin }}</span>
      <span v-if="originDetail" class="detail">{{ originDetail }}</span>
    </div>
    <img :src="icons.routeArrow" alt="to" class="arrow" />
    <div class="place">
      <span class="name">{{ destination }}</span>
      <span v-if="destinationDetail" class="detail">{{ destinationDetail }}</span>
    </div>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.place {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.name,
.detail {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.name {
  font-size: 14px;
  line-height: 20px;
  font-weight: var(--weight-semibold);
  color: var(--color-card-text);
}

.detail {
  font-size: 10px;
  line-height: 14px;
  color: var(--color-card-muted);
}

.arrow {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}
</style>

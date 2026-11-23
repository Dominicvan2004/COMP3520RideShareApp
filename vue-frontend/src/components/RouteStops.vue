<script setup>
import { icons } from '@/theme';

// Vertical pickup → destination list with the Figma route markers.
defineProps({
  origin: { type: String, required: true },
  originDetail: { type: String, default: '' },
  destination: { type: String, required: true },
  destinationDetail: { type: String, default: '' },
});
</script>

<template>
  <div class="route">
    <img :src="icons.routeMarkers" alt="" width="12" height="62" class="markers" />
    <div class="locations">
      <div class="stop">
        <span class="name">{{ origin }}</span>
        <span v-if="originDetail" class="detail">{{ originDetail }}</span>
      </div>
      <div class="stop">
        <span class="name">{{ destination }}</span>
        <span v-if="destinationDetail" class="detail">{{ destinationDetail }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.route {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.markers {
  flex-shrink: 0;
}

.locations {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  line-height: 1.4;
}

.stop {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.name {
  font-size: 15px;
  font-weight: var(--weight-semibold);
  color: var(--color-card-text);
}

.detail {
  font-size: 11px;
  color: var(--color-card-muted);
}
</style>

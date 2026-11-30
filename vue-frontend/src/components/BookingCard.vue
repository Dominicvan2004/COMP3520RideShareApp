<script setup>
import { computed } from 'vue';

import { icons } from '@/theme';
import { formatDeparture, splitPlace } from '@/utils/rides';

// Booking card from the Figma "Your bookings" / "Your trips" screens (1:222, 1:645),
// with only what the database has: no destination photo (rides have none), no arrival
// time, no meeting note and no messaging. The bottom part (driver or passengers) and
// any buttons come in through the default and "actions" slots.
const props = defineProps({
  ride: { type: Object, required: true }, // a /get_rides item
  status: { type: String, required: true }, // confirmed | cancelled | completed
  price: { type: String, required: true },
  meta: { type: String, default: '' }, // "1 seat · Booking #12"
});

const STATUS_LABELS = { confirmed: 'Confirmed', cancelled: 'Cancelled', completed: 'Completed' };

const from = computed(() => splitPlace(props.ride.origin));
const to = computed(() => splitPlace(props.ride.destination));
const when = computed(() => formatDeparture(props.ride.departure_time));
</script>

<template>
  <article class="card" :aria-label="`${from.name} to ${to.name}, ${when}, ${STATUS_LABELS[status] || status}`">
    <span class="status" :class="status">
      <img v-if="status === 'confirmed'" :src="icons.check" alt="" class="status-icon" />
      {{ STATUS_LABELS[status] || status }}
    </span>

    <div class="time-price">
      <p class="time">{{ when }}</p>
      <p class="price">{{ price }}</p>
    </div>

    <div class="route">
      <div class="stop">
        <span class="marker">
          <img :src="icons.circleDot" alt="" class="marker-icon" />
          <span class="line" />
        </span>
        <div class="place">
          <p class="place-name">{{ from.name }}</p>
          <p v-if="from.detail" class="place-detail">{{ from.detail }}</p>
        </div>
      </div>
      <div class="stop">
        <span class="marker">
          <img :src="icons.mapPin" alt="" class="marker-icon" />
        </span>
        <div class="place">
          <p class="place-name">{{ to.name }}</p>
          <p v-if="to.detail" class="place-detail">{{ to.detail }}</p>
        </div>
      </div>
    </div>

    <p v-if="meta" class="meta">{{ meta }}</p>

    <div class="divider" />

    <slot />

    <div v-if="$slots.actions" class="actions">
      <slot name="actions" />
    </div>
  </article>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px;
  border-radius: var(--radius-lg);
  background: var(--color-card);
  color: var(--color-card-text);
}

p {
  margin: 0;
}

.status {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: var(--radius-pill);
  font-size: 11px;
  font-weight: var(--weight-semibold);
}

.status.confirmed {
  background: var(--status-confirmed-bg);
  color: var(--status-confirmed-text);
}

.status.cancelled {
  background: var(--status-cancelled-bg);
  color: var(--status-cancelled-text);
}

.status.completed {
  background: var(--color-card-divider);
  color: var(--color-card-muted);
}

.status-icon {
  width: 13px;
  height: 13px;
}

.time-price {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.time {
  font-size: 13px;
  font-weight: var(--weight-semibold);
}

.price {
  font-size: 24px;
  font-weight: var(--weight-semibold);
}

.route {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.stop {
  display: flex;
  gap: 12px;
}

.marker {
  position: relative;
  flex-shrink: 0;
  width: 14px;
  display: flex;
  justify-content: center;
  padding-top: 4px;
}

.marker-icon {
  width: 14px;
  height: 14px;
}

.line {
  position: absolute;
  top: 22px;
  bottom: -14px;
  left: 50%;
  width: 1px;
  background: var(--color-card-divider);
}

.place {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.place-name {
  font-size: 16px;
  font-weight: var(--weight-semibold);
  overflow-wrap: anywhere;
}

.place-detail {
  font-size: 12px;
  color: var(--color-card-muted);
  overflow-wrap: anywhere;
}

.meta {
  font-size: 12px;
  color: var(--color-card-muted);
}

.divider {
  height: 1px;
  background: var(--color-card-divider);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
}
</style>

<script setup>
import { computed, ref } from 'vue';

import { profilePictureUrl } from '@/api/backend';
import { icons } from '@/theme';
import { formatDeparture, formatPrice, splitPlace } from '@/utils/rides';

// "Available ride" card from the Figma (1:450), filled from a GET /get_rides listing:
// { ride_id, origin, destination, departure_time, price_per_seat, seats_left,
//   driver: { user_id, full_name, has_pfp, rating }, vehicle: { make, model, ... } }
// Rides have no photo, so the top band is a colour block. There's no arrival time
// column, so only the departure time is shown. Explore puts the Book button in the
// "actions" slot.
const props = defineProps({
  ride: { type: Object, required: true },
});

const BANDS = ['band-blue', 'band-teal', 'band-violet', 'band-slate'];

const from = computed(() => splitPlace(props.ride.origin));
const to = computed(() => splitPlace(props.ride.destination));
const when = computed(() => formatDeparture(props.ride.departure_time));
const price = computed(() => formatPrice(props.ride.price_per_seat));
const seatsLabel = computed(() => (props.ride.seats_left === 1 ? '1 seat left' : `${props.ride.seats_left} seats left`));
const band = computed(() => BANDS[(props.ride.ride_id ?? 0) % BANDS.length]);

const driver = computed(() => props.ride.driver ?? {});
const vehicle = computed(() => {
  const v = props.ride.vehicle;
  return v ? `${v.make} ${v.model}` : '';
});
const initials = computed(() =>
  (driver.value.full_name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join(''),
);
const pfpBroken = ref(false);
const showPfp = computed(() => driver.value.has_pfp && !pfpBroken.value);
</script>

<template>
  <article class="card" :aria-label="`${from.name} to ${to.name}, ${when}, ${price} per seat`">
    <div class="band" :class="band">
      <span class="seats">
        <img :src="icons.seatsBadge" alt="" class="seats-icon" />
        {{ seatsLabel }}
      </span>
    </div>
    <div class="info">
      <div class="time-price">
        <p class="time">{{ when }}</p>
        <p class="price">{{ price }}</p>
      </div>
      <div class="locations">
        <div class="place">
          <p class="place-name">{{ from.name }}</p>
          <p v-if="from.detail" class="place-detail">{{ from.detail }}</p>
        </div>
        <img :src="icons.routeArrow" alt="" class="arrow" />
        <div class="place">
          <p class="place-name">{{ to.name }}</p>
          <p v-if="to.detail" class="place-detail">{{ to.detail }}</p>
        </div>
      </div>
      <div class="divider" />
      <div class="driver">
        <img
          v-if="showPfp"
          :src="profilePictureUrl(driver.user_id)"
          alt=""
          class="avatar"
          @error="pfpBroken = true"
        />
        <span v-else class="avatar initials" aria-hidden="true">{{ initials }}</span>
        <p class="driver-name">
          {{ driver.full_name }}<template v-if="driver.rating != null"> · ★ {{ driver.rating }}</template>
        </p>
        <p v-if="vehicle" class="vehicle">{{ vehicle }}</p>
      </div>
      <div v-if="$slots.actions" class="actions">
        <slot name="actions" />
      </div>
    </div>
  </article>
</template>

<style scoped>
.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
}

.card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: var(--radius-lg);
  background: var(--color-card);
  color: var(--color-card-text);
}

.band {
  position: relative;
  height: 85px;
  border-radius: var(--radius-lg);
}

.band-blue {
  background: linear-gradient(135deg, #345bff, #1b2a7a);
}

.band-teal {
  background: linear-gradient(135deg, #1f9d8b, #134a52);
}

.band-violet {
  background: linear-gradient(135deg, #7a5cff, #33246e);
}

.band-slate {
  background: linear-gradient(135deg, #5b6b86, #232a38);
}

.seats {
  position: absolute;
  top: 12px;
  left: 12px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: var(--radius-pill);
  background: var(--status-seats-bg);
  color: var(--status-seats-text);
  font-size: 11px;
  font-weight: var(--weight-medium);
}

.seats-icon {
  width: 13px;
  height: 13px;
}

.info {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px;
}

p {
  margin: 0;
}

.time-price {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.time {
  font-size: 12px;
  color: var(--color-card-muted);
}

.price {
  font-size: 22px;
  font-weight: var(--weight-semibold);
}

.locations {
  display: flex;
  align-items: center;
  gap: 8px;
}

.place {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.place-name {
  font-size: 15px;
  font-weight: var(--weight-semibold);
  overflow-wrap: anywhere;
}

.place-detail {
  font-size: 11px;
  color: var(--color-card-muted);
  overflow-wrap: anywhere;
}

.arrow {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

.divider {
  height: 1px;
  background: var(--color-card-divider);
}

.driver {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 30px;
}

.avatar {
  flex-shrink: 0;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  object-fit: cover;
}

.initials {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-primary);
  color: var(--color-white);
  font-size: 11px;
  font-weight: var(--weight-semibold);
}

.driver-name {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  font-weight: var(--weight-medium);
}

.vehicle {
  font-size: 12px;
  color: var(--color-card-muted);
  text-align: right;
}
</style>

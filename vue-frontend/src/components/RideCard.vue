<script setup>
import { RouterLink } from 'vue-router';

import DriverRow from './DriverRow.vue';
import RouteLine from './RouteLine.vue';
import StatusBadge from './StatusBadge.vue';
import { icons, loginPhoto } from '@/theme';
import { formatPrice, formatRideTimes, seatsLeftLabel } from '@/utils/format';

// "Available ride" card from the Home/Explore Figma screen.
// ride: { ride_id, origin, destination, departure_time, arrival_time, pickup_point, dropoff_point,
//   available_seats, price_per_seat, photo, driver: { full_name, photo_url, rating } }
defineProps({
  ride: { type: Object, required: true },
  link: { type: Boolean, default: true }, // false renders a plain card (used for the Post a ride preview)
});
</script>

<template>
  <component
    :is="link ? RouterLink : 'div'"
    :to="link ? { name: 'ride', params: { id: String(ride.ride_id) } } : undefined"
    class="card"
    :aria-label="`Ride from ${ride.origin} to ${ride.destination}, ${formatPrice(ride.price_per_seat)}`"
  >
    <div class="photo-header">
      <img :src="ride.photo ?? loginPhoto" alt="" class="photo" />
      <StatusBadge class="badge" status="seats" :icon="icons.users" :label="seatsLeftLabel(ride.available_seats)" />
    </div>

    <div class="info">
      <div class="time-and-price">
        <span class="time">{{ formatRideTimes(ride.departure_time, ride.arrival_time) }}</span>
        <span class="price">{{ formatPrice(ride.price_per_seat) }}</span>
      </div>

      <RouteLine
        :origin="ride.origin"
        :origin-detail="ride.pickup_point"
        :destination="ride.destination"
        :destination-detail="ride.dropoff_point"
      />

      <div class="divider" />

      <DriverRow
        :name="ride.driver?.full_name ?? 'Driver'"
        :photo-uri="ride.driver?.photo_url"
        :rating="ride.driver?.rating"
      />
    </div>
  </component>
</template>

<style scoped>
.card {
  display: block;
  background: var(--color-card);
  border-radius: var(--radius-lg);
  overflow: hidden;
  transition: opacity 0.1s;
}

.card:active {
  opacity: 0.9;
}

@media (hover: hover) {
  .card {
    transition: transform 0.15s, box-shadow 0.15s;
  }

  .card:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
  }
}

.photo-header {
  position: relative;
  height: 85px;
}

.photo {
  width: 100%;
  height: 85px;
  object-fit: cover;
  border-radius: var(--radius-lg);
}

.badge {
  position: absolute;
  left: 12px;
  top: 12px;
}

.info {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px;
}

.time-and-price {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.time {
  min-width: 0;
  font-size: 11px;
  line-height: 15px;
  font-weight: var(--weight-medium);
  color: var(--color-card-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.price {
  font-size: 22px;
  font-weight: var(--weight-semibold);
  color: var(--color-card-text);
}

.divider {
  height: 1px;
  background: var(--color-card-divider);
}
</style>

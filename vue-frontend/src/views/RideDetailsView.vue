<script setup>
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import Avatar from '@/components/Avatar.vue';
import PageHeading from '@/components/PageHeading.vue';
import PrimaryButton from '@/components/PrimaryButton.vue';
import RouteStops from '@/components/RouteStops.vue';
import { PREFERENCES, bookRide, getRide } from '@/api/mockData';
import { icons } from '@/theme';
import { formatDeparture, formatDuration, formatPrice, formatTime, seatsLabel } from '@/utils/format';

// Figma frame "Ride booking" (1:304). Desktop: trip on the left, booking summary pinned on the right.
const props = defineProps({ id: { type: String, required: true } });
const router = useRouter();

const ride = computed(() => getRide(props.id));
const seats = ref(1);
const total = computed(() => (ride.value ? seats.value * ride.value.price_per_seat : 0));

const PREFERENCE_ICONS = { smallBag: icons.briefcase, noSmoking: icons.cigaretteOff, quiet: icons.music };

const driverLine = computed(() => {
  const d = ride.value?.driver;
  if (!d) return '';
  return [d.rating != null ? `★ ${d.rating.toFixed(1)}` : null, d.rides_count ? `${d.rides_count} rides` : null, d.vehicle]
    .filter(Boolean)
    .join(' · ');
});

const arrivalLine = computed(() => {
  const r = ride.value;
  if (!r) return '';
  return [r.arrival_time ? `Arrives ${formatTime(r.arrival_time)}` : null, r.meeting_note].filter(Boolean).join(' · ');
});

function change(delta) {
  seats.value = Math.min(Math.max(seats.value + delta, 1), ride.value.available_seats);
}

function book() {
  const booking = bookRide(ride.value.ride_id, seats.value);
  if (booking) router.push({ name: 'bookings', query: { booked: booking.booking_id } });
}

function back() {
  if (window.history.state?.back) router.back();
  else router.push({ name: 'explore' });
}
</script>

<template>
  <div class="page">
    <template v-if="ride">
      <PageHeading title="Your next ride" back @back="back" />

      <div class="split layout">
        <div class="main">
          <img :src="ride.photo" alt="" class="photo" />

          <section class="trip light-card" aria-label="Trip details">
            <div class="departure">
              <span class="when">{{ formatDeparture(ride.departure_time) }}</span>
              <span class="duration">{{ formatDuration(ride.departure_time, ride.arrival_time) }}</span>
            </div>
            <RouteStops
              :origin="ride.origin"
              :origin-detail="ride.pickup_point"
              :destination="ride.destination"
              :destination-detail="ride.dropoff_point"
            />
            <div class="divider" />
            <p class="note">{{ arrivalLine }}</p>
          </section>

          <section class="driver-block" aria-label="Driver">
            <div class="driver">
              <Avatar :name="ride.driver.full_name" :uri="ride.driver.photo_url" :size="44" />
              <div class="driver-info">
                <span class="driver-name">
                  {{ ride.driver.full_name }}
                  <span v-if="ride.driver.verified" class="verified" title="Verified driver">✓</span>
                </span>
                <span class="driver-sub">{{ driverLine }}</span>
              </div>
              <button type="button" class="message" :aria-label="`Message ${ride.driver.full_name}`">
                <img :src="icons.messageCircleBlue" alt="" width="22" height="22" />
              </button>
            </div>
            <ul class="preferences">
              <li v-for="pref in ride.preferences" :key="pref">
                <img :src="PREFERENCE_ICONS[pref]" alt="" width="13" height="13" />
                {{ PREFERENCES[pref] }}
              </li>
            </ul>
          </section>
        </div>

        <aside class="sticky booking">
          <section class="summary light-card" aria-label="Seats and price">
            <div class="seat-selector">
              <div class="availability">
                <span class="question">How many seats?</span>
                <span class="available">{{ seatsLabel(ride.available_seats) }} available</span>
              </div>
              <div class="stepper">
                <button type="button" :disabled="seats <= 1" aria-label="Fewer seats" @click="change(-1)">
                  <img :src="icons.circleMinus" alt="" width="24" height="24" />
                </button>
                <span class="count" aria-live="polite">{{ seats }}</span>
                <button type="button" :disabled="seats >= ride.available_seats" aria-label="More seats" @click="change(1)">
                  <img :src="icons.circlePlusBlue" alt="" width="24" height="24" />
                </button>
              </div>
            </div>
            <div class="divider" />
            <div class="total">
              <span class="total-label">{{ seatsLabel(seats) }} × {{ formatPrice(ride.price_per_seat) }} · fees included</span>
              <span class="total-price">{{ formatPrice(total) }}</span>
            </div>
          </section>

          <PrimaryButton
            :title="ride.available_seats ? `Book ${seatsLabel(seats)} · ${formatPrice(total)}` : 'Fully booked'"
            :icon="icons.arrowRight"
            :disabled="!ride.available_seats"
            @click="book"
          />
          <p class="cancel-note">Free cancellation up to 24 hours before departure.</p>
        </aside>
      </div>
    </template>

    <div v-else class="missing">
      <PageHeading title="Ride not found" subtitle="This ride may have been removed or fully booked." :back="{ name: 'explore' }" />
    </div>
  </div>
</template>

<style scoped>
.layout {
  margin-top: 20px;
}

.main {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.photo {
  width: 100%;
  height: 126px;
  object-fit: cover;
  border-radius: var(--radius-lg);
}

.trip {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px;
}

.departure {
  display: flex;
  align-items: center;
  justify-content: space-between;
  line-height: 1.4;
}

.when {
  font-size: 12px;
  font-weight: var(--weight-semibold);
}

.duration,
.note {
  font-size: 11px;
  color: var(--color-card-muted);
}

.note {
  margin: 0;
  line-height: 1.4;
}

.driver-block {
  display: flex;
  flex-direction: column;
  gap: 13px;
}

.driver {
  display: flex;
  align-items: center;
  gap: 12px;
}

.driver-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
  line-height: 1.4;
}

.driver-name {
  font-size: 15px;
  font-weight: var(--weight-semibold);
}

.verified {
  color: var(--color-primary);
}

.driver-sub {
  font-size: 11px;
  color: var(--color-muted);
}

.message {
  display: flex;
}

.preferences {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.preferences li {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 10px;
  line-height: 1.4;
  color: var(--color-muted);
}

.booking {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.summary {
  display: flex;
  flex-direction: column;
  gap: 13px;
  padding: 16px;
  margin-bottom: 10px;
}

.seat-selector {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.availability {
  display: flex;
  flex-direction: column;
  gap: 2px;
  line-height: 1.4;
}

.question {
  font-size: 13px;
  font-weight: var(--weight-semibold);
}

.available {
  font-size: 10px;
  color: var(--color-card-muted);
}

.stepper {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stepper button {
  display: flex;
}

.stepper button:disabled {
  opacity: 0.35;
  cursor: default;
}

.count {
  min-width: 10px;
  text-align: center;
  font-size: 16px;
  font-weight: var(--weight-semibold);
}

.total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.total-label {
  font-size: 12px;
  line-height: 1.4;
  color: var(--color-card-muted);
}

.total-price {
  font-size: 24px;
  font-weight: var(--weight-semibold);
}

.cancel-note {
  margin: 0;
  font-size: 10px;
  line-height: 1.4;
  color: var(--color-muted);
  text-align: center;
}

@media (min-width: 900px) {
  .layout {
    margin-top: 28px;
  }

  .photo {
    height: 300px;
  }

  .trip {
    padding: 24px;
  }

  .when {
    font-size: 14px;
  }

  .note,
  .duration {
    font-size: 12px;
  }

  .summary {
    padding: 22px;
  }

  .cancel-note {
    font-size: 11px;
  }
}
</style>

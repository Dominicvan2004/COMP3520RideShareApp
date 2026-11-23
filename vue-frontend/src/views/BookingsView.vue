<script setup>
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';

import BookingCard from '@/components/BookingCard.vue';
import PageHeading from '@/components/PageHeading.vue';
import PrimaryButton from '@/components/PrimaryButton.vue';
import RouteStops from '@/components/RouteStops.vue';
import SegmentedControl from '@/components/SegmentedControl.vue';
import StatusBadge from '@/components/StatusBadge.vue';
import ToggleSwitch from '@/components/ToggleSwitch.vue';
import { getBookings, getPastTripCount, getProfile, getTrips } from '@/api/mockData';
import { icons } from '@/theme';
import { firstName, formatDeparture, formatDay, formatPrice, formatTime, seatsLabel } from '@/utils/format';

// Figma frames "Current bookings" (1:222, passenger) and "Your rides" (1:645, driver).
// The "Are you a passenger?" switch flips between the two.
const route = useRoute();
const profile = getProfile();

const asPassenger = ref(route.query.role !== 'driver');
const view = ref('upcoming');
const justBooked = ref(typeof route.query.booked === 'string' ? route.query.booked : '');

const bookings = computed(() => getBookings());
const upcomingBookings = computed(() => bookings.value.filter((b) => b.ride && b.status === 'confirmed'));
const pastBookings = computed(() => bookings.value.filter((b) => !b.ride));
const trips = computed(() => getTrips());

const options = computed(() =>
  asPassenger.value
    ? [
        { value: 'upcoming', label: `Upcoming (${upcomingBookings.value.length})` },
        { value: 'past', label: `Past (${pastBookings.value.length})` },
      ]
    : [
        { value: 'upcoming', label: `Upcoming (${trips.value.length})` },
        { value: 'past', label: `Past (${getPastTripCount()})` },
      ]
);

const firstBooking = computed(() => upcomingBookings.value[0]);
const reminder = computed(() => {
  if (asPassenger.value && firstBooking.value) {
    return {
      title: `Meet at ${firstBooking.value.ride.pickup_point}`,
      text: `Please arrive 10 minutes early. Your driver will meet you outside ${firstBooking.value.ride.pickup_point}.`,
    };
  }
  if (!asPassenger.value && trips.value[0]) return { title: trips.value[0].meeting_title, text: trips.value[0].meeting_note };
  return null;
});

const bookingMeta = (b) =>
  [b.ride.arrival_time ? `Arrives ${formatTime(b.ride.arrival_time)}` : null, seatsLabel(b.seats), `Booking ${b.booking_id}`]
    .filter(Boolean)
    .join(' · ');

const tripMeta = (t) =>
  [t.arrival_time ? `Arrives ${formatTime(t.arrival_time)}` : null, `${t.seats_booked}/${t.seats_total} seats booked`, `Ride ${t.trip_id}`]
    .filter(Boolean)
    .join(' · ');

const driverPerson = (d) => ({
  name: d.full_name,
  photo: d.photo_url,
  title: `${d.full_name}${d.rating != null ? ` · ★ ${d.rating.toFixed(1)}` : ''}`,
  subtitle: [d.vehicle, d.vehicle_color, d.plate].filter(Boolean).join(' · '),
});

const selfPerson = computed(() => ({
  name: profile.full_name,
  photo: profile.vehicle.photo_url,
  title: `${profile.full_name} · ★ ${profile.rating.toFixed(1)}`,
  subtitle: `${profile.rides_shared + profile.rides_taken} rides · ${profile.vehicle.vehicle} ${profile.vehicle.vehicle_color}`,
}));

function switchRole(value) {
  asPassenger.value = value;
  view.value = 'upcoming';
}
</script>

<template>
  <div class="page">
    <div class="header">
      <PageHeading
        :title="asPassenger ? 'Your bookings' : 'Your trips'"
        :subtitle="
          asPassenger
            ? 'Here, you can find all your current bookings, upcoming rides or previous rides:'
            : 'Here, you can find all your current listings, upcoming trips or previous trips:'
        "
      />
      <div class="role-row">
        <div class="role-text">
          <span class="role-title">Are you a passenger?</span>
          <span class="role-sub">{{ asPassenger ? 'Switch off to see the rides you are driving' : 'Switch on to view your upcoming bookings' }}</span>
        </div>
        <ToggleSwitch :model-value="asPassenger" label="Show my passenger bookings" @update:model-value="switchRole" />
      </div>
    </div>

    <p v-if="justBooked && asPassenger" class="banner" role="status">
      <img :src="icons.checkWhite" alt="" width="12" height="12" />
      Booked! Your booking number is {{ justBooked }}.
      <button type="button" aria-label="Dismiss" @click="justBooked = ''">×</button>
    </p>

    <SegmentedControl v-model="view" :options="options" label="Booking views" class="views" />

    <div class="split body">
      <div class="list">
        <!-- Passenger: upcoming -->
        <template v-if="asPassenger && view === 'upcoming'">
          <BookingCard
            v-for="b in upcomingBookings"
            :key="b.booking_id"
            :photo="b.ride.photo"
            :person="driverPerson(b.ride.driver)"
            horizontal
          >
            <template #top>
              <div class="amount-row">
                <span class="when">{{ formatDeparture(b.ride.departure_time) }}</span>
                <span class="amount">{{ formatPrice(b.seats * b.ride.price_per_seat) }}</span>
              </div>
              <RouteStops
                :origin="b.ride.origin"
                :origin-detail="b.ride.pickup_point"
                :destination="b.ride.destination"
                :destination-detail="b.ride.dropoff_point"
              />
              <p class="meta">{{ bookingMeta(b) }}</p>
              <div class="divider" />
            </template>
            <PrimaryButton
              :title="`Message ${firstName(b.ride.driver.full_name)}`"
              :icon="icons.messageCircle"
            />
            <div class="card-links">
              <RouterLink :to="{ name: 'ride', params: { id: String(b.ride.ride_id) } }" class="find">There already? Find your ride</RouterLink>
              <RouterLink :to="{ name: 'ride', params: { id: String(b.ride.ride_id) } }" class="details-link">View booking details→</RouterLink>
            </div>
          </BookingCard>
          <div v-if="!upcomingBookings.length" class="empty panel">
            <p>No upcoming bookings yet.</p>
            <RouterLink :to="{ name: 'explore' }" class="link">Find a ride →</RouterLink>
          </div>
        </template>

        <!-- Passenger: past -->
        <ul v-else-if="asPassenger" class="past">
          <li v-for="b in pastBookings" :key="b.booking_id" class="past-row panel">
            <div class="past-main">
              <span class="past-route">{{ b.past.origin }} → {{ b.past.destination }}</span>
              <span class="past-sub">{{ formatDay(b.past.when) }} · {{ b.past.driver }} · {{ seatsLabel(b.seats) }}</span>
            </div>
            <StatusBadge :status="b.status" :label="b.status === 'completed' ? 'Completed' : 'Cancelled'" />
            <span class="past-amount">{{ formatPrice(b.past.total) }}</span>
          </li>
        </ul>

        <!-- Driver: upcoming -->
        <template v-else-if="view === 'upcoming'">
          <BookingCard v-for="t in trips" :key="t.trip_id" :photo="t.photo" :person="selfPerson" horizontal>
            <template #top>
              <div class="amount-row">
                <span class="when">{{ formatDeparture(t.departure_time) }}</span>
                <span class="amount">{{ formatPrice(t.price_per_seat) }}</span>
              </div>
              <RouteStops
                :origin="t.origin"
                :origin-detail="t.pickup_point"
                :destination="t.destination"
                :destination-detail="t.dropoff_point"
              />
              <p class="meta">{{ tripMeta(t) }}</p>
              <div class="divider" />
            </template>
            <PrimaryButton
              :title="t.seats_booked ? 'Message passengers' : 'No passengers yet'"
              :icon="icons.messageCircle"
              :disabled="!t.seats_booked"
            />
            <div class="card-links">
              <span class="find">Find your passengers</span>
              <span class="details-link">Trip details→</span>
            </div>
          </BookingCard>
          <div v-if="!trips.length" class="empty panel">
            <p>You aren't driving anyone yet.</p>
            <RouterLink :to="{ name: 'post-ride' }" class="link">Post a ride →</RouterLink>
          </div>
        </template>

        <!-- Driver: past -->
        <div v-else class="empty panel">
          <p>You've shared {{ getPastTripCount() }} rides so far. Trip history is coming soon.</p>
        </div>
      </div>

      <aside class="sticky side">
        <div v-if="reminder" class="reminder panel">
          <img :src="icons.mapPinBlue" alt="" width="20" height="20" />
          <div class="reminder-text">
            <span class="reminder-title">{{ reminder.title }}</span>
            <span class="reminder-sub">{{ reminder.text }}</span>
          </div>
        </div>
        <a href="#" class="link help" @click.prevent>Get help →</a>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.header {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.role-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.role-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
  line-height: 1.4;
}

.role-title {
  font-size: 13px;
  font-weight: var(--weight-medium);
}

.role-sub {
  font-size: 11px;
  color: var(--color-muted);
}

.banner {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 16px 0 0;
  padding: 10px 14px;
  border-radius: var(--radius-md);
  background: var(--color-primary);
  font-size: 13px;
}

.banner button {
  margin-left: auto;
  font-size: 18px;
  line-height: 1;
}

.views {
  margin-top: 16px;
}

.body {
  margin-top: 12px;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.amount-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: var(--weight-semibold);
}

.when {
  font-size: 12px;
  line-height: 1.4;
}

.amount {
  font-size: 24px;
}

.meta {
  margin: 0;
  font-size: 11px;
  line-height: 1.4;
  color: var(--color-card-muted);
}

.card-links {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 11px;
  line-height: 1.4;
}

.find {
  color: var(--color-link);
}

.details-link {
  color: var(--color-card-muted);
}

.card-links a:hover {
  text-decoration: underline;
}

.past {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.past-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.past-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
  line-height: 1.4;
}

.past-route {
  font-size: 14px;
  font-weight: var(--weight-semibold);
}

.past-sub {
  font-size: 11px;
  color: var(--color-muted);
}

.past-amount {
  min-width: 40px;
  text-align: right;
  font-size: 16px;
  font-weight: var(--weight-semibold);
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 32px 16px;
  font-size: 13px;
  color: var(--color-muted);
  text-align: center;
}

.empty p {
  margin: 0;
}

.side {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.reminder {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.reminder-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  line-height: 1.4;
}

.reminder-title {
  font-size: 13px;
  font-weight: var(--weight-medium);
}

.reminder-sub {
  font-size: 11px;
  color: var(--color-muted);
}

@media (min-width: 900px) {
  .header {
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
    gap: 32px;
  }

  .role-row {
    flex-shrink: 0;
    width: 380px;
    padding: 14px 16px;
    border-radius: var(--radius-md);
    background: var(--color-surface);
  }

  .views {
    max-width: 420px;
    margin-top: 28px;
  }

  .body {
    margin-top: 20px;
  }

  .when {
    font-size: 14px;
  }

  .meta,
  .card-links {
    font-size: 12px;
  }
}
</style>

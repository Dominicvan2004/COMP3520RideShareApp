<script setup>
import { computed, onMounted, ref } from 'vue';

import BookingCard from '@/components/BookingCard.vue';
import DriverRow from '@/components/DriverRow.vue';
import PageHeading from '@/components/PageHeading.vue';
import RideCardPlaceholder from '@/components/RideCardPlaceholder.vue';
import SegmentedControl from '@/components/SegmentedControl.vue';
import AppLayout from '@/layouts/AppLayout.vue';
import { cancelBooking, errorMessage, getBookings, getTrips } from '@/api/backend';
import { currentUser } from '@/session';
import { bookingStatus, hasDeparted, seatsText, splitBookings, splitTrips } from '@/utils/bookings';
import { formatPrice } from '@/utils/rides';

// Bookings tab. Passengers see "Your bookings" (Figma 1:222): the rides they booked
// (GET /users/{id}/bookings). Drivers see "Your trips" (Figma 1:645): the rides they
// posted and who booked them (GET /users/{id}/trips). Which one shows follows the
// account's role, so the Figma's "Are you a passenger?" switch is left out, as are
// the photo, arrival time, meeting note, messaging and Get help (no data for them).

const user = computed(() => currentUser.value ?? {});
// Fixed when the page loads, so the list and the view always match (trips for drivers,
// bookings for passengers) even if the stored session changes while the page is open.
const isDriver = ref((user.value.role || '').toLowerCase() === 'driver');

const items = ref([]);
const loading = ref(true);
const loadError = ref('');
const view = ref('upcoming');

const confirmingId = ref(null); // booking waiting for "Yes, cancel"
const cancellingId = ref(null);
const cancelError = ref({}); // booking_id -> message

async function load() {
  loading.value = true;
  loadError.value = '';
  const result = isDriver.value ? await getTrips(user.value.user_id) : await getBookings(user.value.user_id);
  loading.value = false;
  if (result.ok && Array.isArray(result.data)) {
    items.value = result.data;
  } else {
    loadError.value = errorMessage(result, isDriver.value ? "Couldn't load your trips." : "Couldn't load your bookings.");
  }
}

onMounted(load);

const groups = computed(() => (isDriver.value ? splitTrips(items.value) : splitBookings(items.value)));
const shown = computed(() => groups.value[view.value]);

const tabs = computed(() => [
  { value: 'upcoming', label: loading.value ? 'Upcoming' : `Upcoming (${groups.value.upcoming.length})` },
  { value: 'past', label: loading.value ? 'Past' : `Past (${groups.value.past.length})` },
]);

const heading = computed(() =>
  isDriver.value
    ? { title: 'Your trips', subtitle: 'Here, you can find the rides you posted, upcoming or past, and who booked them.' }
    : { title: 'Your bookings', subtitle: 'Here, you can find all your current bookings, upcoming rides or previous rides.' },
);

const empty = computed(() => {
  if (isDriver.value) {
    return view.value === 'upcoming'
      ? { title: 'No upcoming trips', text: 'Rides you post show up here.', link: { name: 'post-ride' }, linkText: 'Post a ride' }
      : { title: 'No past trips', text: 'Rides you drove show up here after they leave.' };
  }
  return view.value === 'upcoming'
    ? { title: 'No upcoming bookings', text: 'Book a seat on Explore and it shows up here.', link: { name: 'explore' }, linkText: 'Find a ride' }
    : { title: 'No past bookings', text: 'Rides you took and bookings you cancelled show up here.' };
});

function bookingMeta(booking) {
  return `${seatsText(booking.seats_booked)} · Booking #${booking.booking_id}`;
}

function tripMeta(trip) {
  return `${trip.seats_booked}/${trip.available_seats} seats booked · Ride #${trip.ride_id}`;
}

function canCancel(booking) {
  return bookingStatus(booking) === 'confirmed' && !hasDeparted(booking.ride);
}

async function confirmCancel(booking) {
  cancellingId.value = booking.booking_id;
  cancelError.value = { ...cancelError.value, [booking.booking_id]: '' };
  const result = await cancelBooking(booking.booking_id, user.value.user_id);
  cancellingId.value = null;
  confirmingId.value = null;
  if (result.ok) {
    items.value = items.value.map((b) => (b.booking_id === booking.booking_id ? { ...b, booking_status: 'cancelled' } : b));
  } else {
    cancelError.value = { ...cancelError.value, [booking.booking_id]: errorMessage(result, "Couldn't cancel this booking.") };
  }
}
</script>

<template>
  <AppLayout>
    <div class="bookings">
      <PageHeading :title="heading.title" :subtitle="heading.subtitle" />

      <SegmentedControl v-model="view" :options="tabs" :label="isDriver ? 'Trips' : 'Bookings'" class="tabs" />

      <template v-if="loading">
        <p class="sr-only" role="status">Loading…</p>
        <div class="list">
          <RideCardPlaceholder v-for="n in 2" :key="n" />
        </div>
      </template>

      <p v-else-if="loadError" class="message error" role="alert">
        {{ loadError }}
        <button type="button" class="link" @click="load">Try again</button>
      </p>

      <div v-else-if="!shown.length" class="message" role="status">
        <p class="message-title">{{ empty.title }}</p>
        <p class="message-text">{{ empty.text }}</p>
        <RouterLink v-if="empty.link" :to="empty.link" class="link">{{ empty.linkText }}</RouterLink>
      </div>

      <div v-else-if="isDriver" class="list">
        <BookingCard
          v-for="trip in shown"
          :key="trip.ride_id"
          :ride="trip"
          :status="hasDeparted(trip) ? 'completed' : 'confirmed'"
          :price="formatPrice(trip.price_per_seat)"
          :meta="tripMeta(trip)"
        >
          <div class="passengers">
            <p class="passengers-title">Passengers</p>
            <ul v-if="trip.passengers.length" class="passenger-list">
              <li v-for="p in trip.passengers" :key="p.booking_id" class="passenger">
                <span>{{ p.full_name }}</span>
                <span class="passenger-seats">{{ seatsText(p.seats_booked) }}</span>
              </li>
            </ul>
            <p v-else class="passengers-empty">No one has booked yet.</p>
          </div>
        </BookingCard>
      </div>

      <div v-else class="list">
        <BookingCard
          v-for="booking in shown"
          :key="booking.booking_id"
          :ride="booking.ride"
          :status="bookingStatus(booking)"
          :price="formatPrice(booking.ride.price_per_seat * booking.seats_booked)"
          :meta="bookingMeta(booking)"
        >
          <DriverRow :driver="booking.ride.driver ?? {}" :vehicle="booking.ride.vehicle" />

          <template v-if="canCancel(booking) || cancelError[booking.booking_id]" #actions>
            <p v-if="cancelError[booking.booking_id]" class="card-error" role="alert">{{ cancelError[booking.booking_id] }}</p>
            <template v-if="confirmingId === booking.booking_id">
              <span class="confirm-text">Cancel this booking?</span>
              <button type="button" class="card-link" :disabled="cancellingId === booking.booking_id" @click="confirmingId = null">Keep it</button>
              <button type="button" class="card-link danger" :disabled="cancellingId === booking.booking_id" @click="confirmCancel(booking)">
                {{ cancellingId === booking.booking_id ? 'Cancelling…' : 'Yes, cancel' }}
              </button>
            </template>
            <button v-else-if="canCancel(booking)" type="button" class="card-link danger" @click="confirmingId = booking.booking_id">Cancel booking</button>
          </template>
        </BookingCard>
      </div>
    </div>
  </AppLayout>
</template>

<style scoped>
.bookings {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.tabs {
  max-width: 420px;
}

.list {
  display: grid;
  gap: 14px;
}

.passengers {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

p {
  margin: 0;
}

.passengers-title {
  font-size: 12px;
  font-weight: var(--weight-semibold);
  color: var(--color-card-muted);
}

.passenger-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.passenger {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 14px;
  font-weight: var(--weight-medium);
}

.passenger-seats,
.passengers-empty {
  font-size: 13px;
  font-weight: var(--weight-regular);
  color: var(--color-card-muted);
}

.card-link {
  padding: 0;
  font-size: 13px;
  font-weight: var(--weight-semibold);
  color: var(--color-link);
}

.card-link.danger {
  color: var(--color-danger);
}

.card-link:disabled {
  opacity: 0.6;
  cursor: default;
}

.confirm-text {
  margin-right: auto;
  font-size: 13px;
  color: var(--color-card-muted);
}

.card-error {
  width: 100%;
  font-size: 13px;
  color: var(--color-danger);
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

.message {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  margin: 0;
  padding: 20px;
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  font-size: 14px;
}

.message-title {
  font-weight: var(--weight-semibold);
}

.message-text {
  color: var(--color-muted);
}

.message.error {
  color: var(--color-danger);
}

.link {
  padding: 0;
  font: inherit;
  font-size: 13px;
  color: var(--color-primary);
  text-decoration: underline;
}

@media (min-width: 900px) {
  .list {
    grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
    gap: 20px;
  }
}
</style>

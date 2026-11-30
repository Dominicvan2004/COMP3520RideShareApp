<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';

import FilterChip from '@/components/FilterChip.vue';
import RideCard from '@/components/RideCard.vue';
import RideCardPlaceholder from '@/components/RideCardPlaceholder.vue';
import SegmentedControl from '@/components/SegmentedControl.vue';
import AppLayout from '@/layouts/AppLayout.vue';
import { bookRide, errorMessage, getBookings, getRides } from '@/api/backend';
import { currentUser } from '@/session';
import { icons } from '@/theme';
import { filterRides, parseDeparture, toDateValue } from '@/utils/rides';

// Figma frame "Home" / Explore (1:401), showing the rides drivers posted (GET /get_rides).
// Search: pickup and destination match any part of a ride's origin / destination.
// Chips: date (any date until one is picked), passengers (rides with that many free
// seats) and Filters (sort by soonest or cheapest, and a max price per seat).
// Rides that already left or are full are hidden.
// Passengers can book a ride from its card (POST /book_ride) for the number of
// passengers picked in the chip; it then shows in the Bookings tab. Drivers can't book.

const MAX_PASSENGERS = 4;
const PLACEHOLDER_CARDS = 2;
const SORTS = [
  { value: 'soonest', label: 'Soonest' },
  { value: 'cheapest', label: 'Cheapest' },
];

const origin = ref('');
const destination = ref('');
const date = ref(''); // "YYYY-MM-DD", or '' for any date
const passengers = ref(1);
const sort = ref('soonest');
const maxPrice = ref('');
const showFilters = ref(false);

const rides = ref([]);
const loading = ref(true);
const loadError = ref('');

async function load() {
  loading.value = true;
  loadError.value = '';
  const result = await getRides();
  loading.value = false;
  if (result.ok && Array.isArray(result.data)) {
    rides.value = result.data;
  } else {
    loadError.value = errorMessage(result, "Couldn't load rides.");
  }
}

onMounted(load);
onMounted(loadBooked);

const router = useRouter();
const isPassenger = computed(() => (currentUser.value?.role || '').toLowerCase() === 'passenger');
const bookedRideIds = ref(new Set()); // rides this passenger already has a booking on
const bookingRideId = ref(null);
const bookErrors = ref({}); // ride_id -> message

// Marks the rides the passenger already booked, so their cards say "Booked".
async function loadBooked() {
  if (!currentUser.value || !isPassenger.value) return;
  const result = await getBookings(currentUser.value.user_id);
  if (result.ok && Array.isArray(result.data)) {
    bookedRideIds.value = new Set(
      result.data.filter((b) => (b.booking_status || '').toLowerCase() !== 'cancelled').map((b) => b.ride_id),
    );
  }
}

const seatsWord = computed(() => (passengers.value === 1 ? '1 seat' : `${passengers.value} seats`));

async function book(ride) {
  if (!currentUser.value) {
    router.push({ name: 'login' });
    return;
  }
  bookingRideId.value = ride.ride_id;
  bookErrors.value = { ...bookErrors.value, [ride.ride_id]: '' };
  const result = await bookRide({ ride_id: ride.ride_id, passenger_id: currentUser.value.user_id, seats_booked: passengers.value });
  bookingRideId.value = null;
  if (result.ok) {
    bookedRideIds.value = new Set([...bookedRideIds.value, ride.ride_id]);
  } else {
    bookErrors.value = { ...bookErrors.value, [ride.ride_id]: errorMessage(result, "Couldn't book this ride.") };
  }
}

const maxPriceNumber = computed(() => {
  const n = maxPrice.value === '' || maxPrice.value === null ? NaN : Number(maxPrice.value);
  return Number.isFinite(n) && n >= 0 ? n : null;
});

const results = computed(() =>
  filterRides(rides.value, {
    origin: origin.value,
    destination: destination.value,
    date: date.value,
    passengers: passengers.value,
    maxPrice: maxPriceNumber.value,
    sort: sort.value,
  }),
);

const hasFilters = computed(
  () => !!(origin.value.trim() || destination.value.trim() || date.value || passengers.value > 1 || maxPriceNumber.value != null),
);

const today = toDateValue(new Date());
const dateLabel = computed(() => {
  if (!date.value) return 'Any date';
  const day = parseDeparture(`${date.value} 00:00`).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' });
  return date.value === today ? `Today, ${day}` : day;
});

const passengerLabel = computed(() => (passengers.value === 1 ? '1 passenger' : `${passengers.value} passengers`));
const filtersLabel = computed(() => {
  const count = (sort.value !== 'soonest' ? 1 : 0) + (maxPriceNumber.value != null ? 1 : 0);
  return count ? `Filters (${count})` : 'Filters';
});
const countLabel = computed(() => {
  if (loading.value || loadError.value) return '';
  return results.value.length === 1 ? '1 ride' : `${results.value.length} rides`;
});

function swap() {
  [origin.value, destination.value] = [destination.value, origin.value];
}

function nextPassengerCount() {
  passengers.value = (passengers.value % MAX_PASSENGERS) + 1;
}

// Opens the browser's date picker on any click (not only on its calendar icon).
function openPicker(event) {
  try {
    event.target.showPicker?.();
  } catch {
    // showPicker isn't allowed here; the input still works by typing
  }
}

function clearFilters() {
  origin.value = '';
  destination.value = '';
  date.value = '';
  passengers.value = 1;
  sort.value = 'soonest';
  maxPrice.value = '';
}

function search() {
  // Results update as you type; the search button reloads the latest rides.
  load();
}
</script>

<template>
  <AppLayout>
    <div class="explore">
      <section class="search-column">
        <div class="greeting-row">
          <div class="welcome">
            <h1 class="title">Where to next?</h1>
          </div>
          <button type="button" class="bell" aria-label="Notifications">
            <img :src="icons.bell" alt="" width="20" height="20" />
          </button>
        </div>

        <form class="search-card" role="search" @submit.prevent="search">
          <div class="search-row">
            <img :src="icons.circleDot" alt="" class="search-icon" />
            <input v-model="origin" class="search-input" type="text" placeholder="Where from?" aria-label="Pickup location" />
            <button type="button" class="action" aria-label="Swap pickup and destination" @click="swap">
              <img :src="icons.arrowDownUp" alt="" class="action-icon" />
            </button>
          </div>
          <div class="divider" />
          <div class="search-row">
            <img :src="icons.mapPin" alt="" class="search-icon" />
            <input v-model="destination" class="search-input" type="text" placeholder="Where are you going?" aria-label="Destination" />
            <button type="submit" class="action" aria-label="Search rides">
              <img :src="icons.search" alt="" class="action-icon" />
            </button>
          </div>
        </form>

        <div class="filters">
          <!-- The date input sits invisibly on top of the chip, so a click opens the date picker. -->
          <span class="date-chip">
            <FilterChip :icon="icons.calendarDays" :label="dateLabel" :selected="!!date" tabindex="-1" />
            <input v-model="date" class="date-input" type="date" :min="today" aria-label="Departure date" @click="openPicker" />
          </span>
          <FilterChip :icon="icons.userRoundSmall" :label="passengerLabel" :selected="passengers > 1" @click="nextPassengerCount" />
          <FilterChip :icon="icons.sliders" :label="filtersLabel" :selected="showFilters" @click="showFilters = !showFilters" />
        </div>

        <div v-if="showFilters" class="filter-panel">
          <SegmentedControl v-model="sort" :options="SORTS" label="Sort rides" />
          <label class="price-field">
            <span class="price-label">Max price per seat</span>
            <span class="price-input">
              <span aria-hidden="true">$</span>
              <input v-model="maxPrice" type="number" inputmode="decimal" min="0" step="1" placeholder="Any" aria-label="Max price per seat" />
            </span>
          </label>
        </div>
      </section>

      <section class="results" aria-labelledby="results-title">
        <div class="results-heading">
          <h2 id="results-title" class="results-title">Available rides</h2>
          <span class="count">{{ countLabel }}</span>
        </div>

        <template v-if="loading">
          <p class="sr-only" role="status">Loading rides…</p>
          <div class="ride-list">
            <RideCardPlaceholder v-for="n in PLACEHOLDER_CARDS" :key="n" />
          </div>
        </template>

        <p v-else-if="loadError" class="message error" role="alert">
          {{ loadError }}
          <button type="button" class="link" @click="load">Try again</button>
        </p>

        <div v-else-if="!results.length" class="message" role="status">
          <p class="message-title">{{ rides.length ? 'No rides match your search' : 'No rides yet' }}</p>
          <p class="message-text">
            {{ hasFilters ? 'Try another place, date or fewer passengers.' : 'When drivers post upcoming rides, they show up here.' }}
          </p>
          <button v-if="hasFilters" type="button" class="link" @click="clearFilters">Clear search and filters</button>
        </div>

        <div v-else class="ride-list">
          <RideCard v-for="ride in results" :key="ride.ride_id" :ride="ride">
            <template v-if="isPassenger || !currentUser" #actions>
              <template v-if="bookedRideIds.has(ride.ride_id)">
                <span class="booked">Booked</span>
                <RouterLink :to="{ name: 'bookings' }" class="card-link">View in Bookings</RouterLink>
              </template>
              <template v-else>
                <p v-if="bookErrors[ride.ride_id]" class="book-error" role="alert">{{ bookErrors[ride.ride_id] }}</p>
                <button type="button" class="book" :disabled="bookingRideId === ride.ride_id" @click="book(ride)">
                  {{ bookingRideId === ride.ride_id ? 'Booking…' : `Book ${seatsWord}` }}
                </button>
              </template>
            </template>
          </RideCard>
        </div>
      </section>
    </div>
  </AppLayout>
</template>

<style scoped>
.explore {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.search-column {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.greeting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.welcome {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.title {
  margin: 0;
  font-size: 28px;
  font-weight: var(--weight-semibold);
}

.bell {
  flex-shrink: 0;
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-pill);
  background: var(--color-surface);
}

.search-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px;
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.search-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.search-icon {
  width: 17px;
  height: 17px;
}

.search-input {
  flex: 1;
  min-width: 0;
  padding: 0;
  font-size: 14px;
  line-height: 1.4;
  color: var(--color-text);
  background: transparent;
  border: none;
  outline: none;
}

.search-input::placeholder {
  color: var(--color-muted);
}

.action {
  display: flex;
}

.action-icon {
  width: 18px;
  height: 18px;
}

.divider {
  height: 1px;
  background: var(--color-border);
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.results {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.results-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.results-title {
  margin: 0;
  font-size: 17px;
  line-height: 1.4;
  font-weight: var(--weight-semibold);
}

.ride-list {
  display: grid;
  gap: 14px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

.count {
  font-size: 12px;
  line-height: 24px;
  color: var(--color-muted);
}

.date-chip {
  position: relative;
  display: inline-flex;
}

.date-input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
  border: none;
  padding: 0;
}

.date-input::-webkit-calendar-picker-indicator {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
}

.date-chip:focus-within :deep(.chip) {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.filter-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px;
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.price-field {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.price-label {
  font-size: 13px;
  color: var(--color-muted);
}

.price-input {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 110px;
  height: 40px;
  padding: 0 12px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border);
  background: var(--color-background);
  font-size: 14px;
}

.price-input:focus-within {
  border-color: var(--color-primary);
}

.price-input input {
  flex: 1;
  min-width: 0;
  font: inherit;
  color: var(--color-text);
  background: transparent;
  border: none;
  outline: none;
  padding: 0;
  appearance: textfield;
  -moz-appearance: textfield;
}

.price-input input::-webkit-inner-spin-button,
.price-input input::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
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

.message p {
  margin: 0;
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

.book {
  width: 100%;
  height: 44px;
  border-radius: var(--radius-md);
  background: var(--color-primary);
  color: var(--color-white);
  font-size: 14px;
  font-weight: var(--weight-semibold);
}

.book:disabled {
  opacity: 0.7;
  cursor: default;
}

.booked {
  display: inline-flex;
  padding: 5px 10px;
  border-radius: var(--radius-pill);
  background: var(--status-confirmed-bg);
  color: var(--status-confirmed-text);
  font-size: 12px;
  font-weight: var(--weight-semibold);
}

.card-link {
  font-size: 13px;
  font-weight: var(--weight-semibold);
  color: var(--color-link);
}

.book-error {
  width: 100%;
  margin: 0;
  font-size: 13px;
  color: var(--color-danger);
}

/* Desktop: search on the left (sticky), rides in a grid on the right. */
@media (min-width: 900px) {
  .explore {
    display: grid;
    grid-template-columns: 360px minmax(0, 1fr);
    gap: 40px;
    align-items: start;
  }

  .search-column {
    position: sticky;
    top: calc(var(--top-nav-height) + 36px);
  }

  .title {
    font-size: 36px;
  }

  .results-title {
    font-size: 20px;
  }

  .ride-list {
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 20px;
  }
}
</style>

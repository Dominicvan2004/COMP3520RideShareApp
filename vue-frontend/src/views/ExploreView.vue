<script setup>
import { computed, ref } from 'vue';

import FilterChip from '@/components/FilterChip.vue';
import RideCard from '@/components/RideCard.vue';
import { getRides } from '@/api/mockData';
import { useAuth } from '@/auth';
import { icons } from '@/theme';
import { firstName, formatDay, greeting } from '@/utils/format';

// Figma frame "Home" (1:401). Desktop: search panel on the left, results grid on the right.
const MAX_PASSENGERS = 4;

const { user } = useAuth();
const name = computed(() => firstName(user.value?.full_name));

const origin = ref('Kamloops');
const destination = ref('');
const passengers = ref(1);
const date = ref(''); // yyyy-mm-dd from the date picker, '' = any day
const showFilters = ref(false);
const maxPrice = ref(50);
const sort = ref('departure');
// Origin only filters once search is pressed, so the default "Kamloops"
// doesn't hide rides that start elsewhere in town.
const originFilter = ref('');

const dateLabel = computed(() => (date.value ? formatDay(`${date.value}T12:00:00`) : 'Any date'));
const matches = (value, query) => !query || value.toLowerCase().includes(query.trim().toLowerCase());
const sameDay = (iso, ymd) => {
  const d = new Date(iso);
  const local = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return local === ymd;
};

const rides = computed(() =>
  getRides()
    .filter((r) => r.available_seats >= passengers.value)
    .filter((r) => r.price_per_seat <= maxPrice.value)
    .filter((r) => !date.value || sameDay(r.departure_time, date.value))
    .filter((r) => matches(r.origin, originFilter.value) && matches(r.destination, destination.value))
    .sort((a, b) =>
      sort.value === 'price' ? a.price_per_seat - b.price_per_seat : new Date(a.departure_time) - new Date(b.departure_time)
    )
);

function search() {
  originFilter.value = origin.value;
}

function swap() {
  [origin.value, destination.value] = [destination.value, origin.value];
}

function cyclePassengers() {
  passengers.value = (passengers.value % MAX_PASSENGERS) + 1;
}

const dateInput = ref(null);
function pickDate() {
  const el = dateInput.value;
  if (el?.showPicker) el.showPicker();
  else el?.focus();
}

function resetFilters() {
  origin.value = '';
  originFilter.value = '';
  destination.value = '';
  date.value = '';
  passengers.value = 1;
  maxPrice.value = 50;
}
</script>

<template>
  <div class="page explore">
    <aside class="search-column">
      <header class="greeting-row">
        <div class="welcome">
          <p class="greeting">{{ greeting() }}{{ name ? `, ${name}` : '' }}</p>
          <h1 class="title">Where to next?</h1>
        </div>
        <button type="button" class="bell" aria-label="Notifications">
          <img :src="icons.bell" alt="" width="20" height="20" />
        </button>
      </header>

      <form class="search-card" role="search" @submit.prevent="search">
        <div class="search-row">
          <img :src="icons.circleDot" alt="" width="17" height="17" />
          <input v-model="origin" class="search-input" placeholder="Where from?" aria-label="Where from?" enterkeyhint="search" />
          <button type="button" aria-label="Swap pickup and destination" @click="swap">
            <img :src="icons.arrowDownUp" alt="" width="18" height="18" />
          </button>
        </div>
        <div class="divider" />
        <div class="search-row">
          <img :src="icons.mapPin" alt="" width="17" height="17" />
          <input
            v-model="destination"
            class="search-input"
            placeholder="Where are you going?"
            aria-label="Where are you going?"
            enterkeyhint="search"
          />
          <button type="submit" aria-label="Search rides">
            <img :src="icons.search" alt="" width="18" height="18" />
          </button>
        </div>
        <button type="submit" class="search-button">Search rides</button>
      </form>

      <div class="filters">
        <div class="date-chip">
          <FilterChip :icon="icons.calendarDays" :label="dateLabel" :selected="!!date" @click="pickDate" />
          <input ref="dateInput" v-model="date" type="date" class="date-input" tabindex="-1" aria-label="Departure date" />
        </div>
        <FilterChip
          :icon="icons.userRoundSmall"
          :label="passengers === 1 ? '1 passenger' : `${passengers} passengers`"
          @click="cyclePassengers"
        />
        <FilterChip :icon="icons.sliders" label="Filters" :selected="showFilters" @click="showFilters = !showFilters" />
      </div>

      <div v-if="showFilters" class="filter-panel panel">
        <label class="filter-row">
          <span>Max price per seat</span>
          <strong>${{ maxPrice }}</strong>
        </label>
        <input v-model.number="maxPrice" type="range" min="5" max="50" step="1" aria-label="Max price per seat" />
        <label class="filter-row">
          <span>Sort by</span>
          <select v-model="sort" class="select">
            <option value="departure">Departure time</option>
            <option value="price">Lowest price</option>
          </select>
        </label>
      </div>
    </aside>

    <section class="results" aria-labelledby="results-title">
      <div class="results-heading">
        <h2 id="results-title" class="results-title">Available rides</h2>
        <span class="results-count">{{ rides.length }} nearby</span>
      </div>

      <div v-if="rides.length === 0" class="empty panel">
        <p>No rides match your search yet. Try another destination or date.</p>
        <button type="button" class="link" @click="resetFilters">Clear search</button>
      </div>
      <div v-else class="ride-grid">
        <RideCard v-for="ride in rides" :key="ride.ride_id" :ride="ride" />
      </div>
    </section>
  </div>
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
}

.welcome {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.greeting {
  margin: 0;
  font-size: 12px;
  line-height: 1.4;
  color: var(--color-muted);
}

.title {
  margin: 0;
  font-size: 28px;
  font-weight: var(--weight-semibold);
}

.bell {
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

.search-row button {
  display: flex;
}

.search-input {
  flex: 1;
  min-width: 0;
  font-size: 14px;
  line-height: 1.4;
  color: var(--color-text);
  background: transparent;
  border: none;
  outline: none;
  padding: 0;
}

.search-input::placeholder {
  color: var(--color-muted);
}

.search-button {
  display: none;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.date-chip {
  position: relative;
}

.date-input {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
  color-scheme: dark;
}

.filter-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
  font-size: 12px;
}

.filter-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: var(--color-muted);
}

.filter-row strong {
  color: var(--color-text);
}

input[type='range'] {
  width: 100%;
  accent-color: var(--color-primary);
}

.select {
  padding: 6px 10px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border);
  background: var(--color-background);
  color: var(--color-text);
  font: inherit;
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

.results-count {
  font-size: 12px;
  line-height: 1.4;
  color: var(--color-muted);
}

.ride-grid {
  display: grid;
  gap: 14px;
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

@media (min-width: 640px) {
  .ride-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 900px) {
  .explore {
    display: grid;
    grid-template-columns: 340px minmax(0, 1fr);
    gap: 40px;
    align-items: start;
  }

  .search-column {
    position: sticky;
    top: calc(var(--top-nav-height) + 40px);
  }

  .bell {
    display: none;
  }

  .title {
    font-size: 36px;
  }

  .search-button {
    display: block;
    height: 44px;
    border-radius: var(--radius-md);
    background: var(--color-primary);
    font-size: 14px;
    font-weight: var(--weight-semibold);
  }

  .results {
    padding-top: 6px;
  }

  .results-title {
    font-size: 20px;
  }
}

@media (min-width: 1180px) {
  .ride-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px;
  }
}
</style>

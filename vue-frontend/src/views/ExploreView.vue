<script setup>
import { computed, ref } from 'vue';

import FilterChip from '@/components/FilterChip.vue';
import RideCardPlaceholder from '@/components/RideCardPlaceholder.vue';
import AppLayout from '@/layouts/AppLayout.vue';
import { icons } from '@/theme';

// Figma frame "Home" / Explore (1:401)
// The ride list is placeholders only. Next step: load rides from the FastAPI
// backend in search() and render a real ride card for each one.

const MAX_PASSENGERS = 4;
const PLACEHOLDER_CARDS = 2;

const origin = ref('Kamloops');
const destination = ref('');
const date = ref(new Date());
const passengers = ref(1);

const greeting = computed(() => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
});

const dateLabel = computed(() => {
  const day = date.value.toLocaleDateString('en-CA', { month: 'short', day: 'numeric' });
  const today = new Date();
  return date.value.toDateString() === today.toDateString() ? `Today, ${day}` : day;
});

const passengerLabel = computed(() => (passengers.value === 1 ? '1 passenger' : `${passengers.value} passengers`));

function swap() {
  [origin.value, destination.value] = [destination.value, origin.value];
}

function nextPassengerCount() {
  passengers.value = (passengers.value % MAX_PASSENGERS) + 1;
}

function search() {
  // TODO: call the backend with { origin, destination, date, passengers }.
}
</script>

<template>
  <AppLayout>
    <div class="explore">
      <section class="search-column">
        <div class="greeting-row">
          <div class="welcome">
            <p class="greeting">{{ greeting }}</p>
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
          <FilterChip :icon="icons.calendarDays" :label="dateLabel" selected />
          <FilterChip :icon="icons.userRoundSmall" :label="passengerLabel" @click="nextPassengerCount" />
          <FilterChip :icon="icons.sliders" label="Filters" />
        </div>
      </section>

      <section class="results" aria-labelledby="results-title">
        <div class="results-heading">
          <h2 id="results-title" class="results-title">Available rides</h2>
        </div>
        <p class="sr-only" role="status">Rides will appear here once they load.</p>
        <div class="ride-list">
          <RideCardPlaceholder v-for="n in PLACEHOLDER_CARDS" :key="n" />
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

  .greeting {
    font-size: 14px;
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

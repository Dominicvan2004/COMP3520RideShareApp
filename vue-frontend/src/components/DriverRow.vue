<script setup>
import { computed, ref } from 'vue';

import { profilePictureUrl } from '@/api/backend';

// Driver line on a booking card: picture (or initials), name · rating, and the vehicle
// underneath, from a /get_rides item's driver and vehicle.
const props = defineProps({
  driver: { type: Object, required: true }, // { user_id, full_name, has_pfp, rating }
  vehicle: { type: Object, default: null }, // { make, model, year }
});

const initials = computed(() =>
  (props.driver.full_name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join(''),
);
const vehicleText = computed(() => {
  const v = props.vehicle;
  return v ? [v.make, v.model, v.year].filter(Boolean).join(' ') : '';
});
const pfpBroken = ref(false);
const showPfp = computed(() => props.driver.has_pfp && !pfpBroken.value);
</script>

<template>
  <div class="driver">
    <img v-if="showPfp" :src="profilePictureUrl(driver.user_id)" alt="" class="avatar" @error="pfpBroken = true" />
    <span v-else class="avatar initials" aria-hidden="true">{{ initials }}</span>
    <div class="text">
      <p class="name">
        {{ driver.full_name }}<template v-if="driver.rating != null"> · ★ {{ driver.rating }}</template>
      </p>
      <p v-if="vehicleText" class="vehicle">{{ vehicleText }}</p>
    </div>
  </div>
</template>

<style scoped>
.driver {
  display: flex;
  align-items: center;
  gap: 10px;
}

.avatar {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
}

.initials {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-primary);
  color: var(--color-white);
  font-size: 12px;
  font-weight: var(--weight-semibold);
}

.text {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

p {
  margin: 0;
}

.name {
  font-size: 15px;
  font-weight: var(--weight-medium);
}

.vehicle {
  font-size: 12px;
  color: var(--color-card-muted);
}
</style>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { onBeforeRouteLeave, useRouter } from 'vue-router';

import ConfirmDialog from '@/components/ConfirmDialog.vue';
import FormField from '@/components/FormField.vue';
import PageHeading from '@/components/PageHeading.vue';
import PrimaryButton from '@/components/PrimaryButton.vue';
import RideCard from '@/components/RideCard.vue';
import { getProfile, publishRide, vehicles } from '@/api/mockData';
import { icons, loginPhoto } from '@/theme';
import { formatPrice, seatsLabel } from '@/utils/format';

// Figma frame "Post a ride" (1:125), plus the "Booking Notifications" frame (16:267),
// which is the unsaved-progress warning shown when you leave this page mid-way.
const router = useRouter();
const profile = getProfile();

function tomorrow() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const blank = () => ({
  origin: '',
  destination: '',
  date: tomorrow(),
  time: '08:00',
  seats: 3,
  price: '',
  vehicle: 0,
  note: '',
});

const form = reactive(blank());
const initial = JSON.stringify(form);
const dirty = computed(() => JSON.stringify(form) !== initial);
const submitted = ref(false);
const published = ref(false);

const errors = computed(() => {
  const e = {};
  if (!form.origin.trim()) e.origin = 'Add a pickup spot.';
  if (!form.destination.trim()) e.destination = 'Add a destination.';
  if (!form.date) e.date = 'Pick a date.';
  if (!form.time) e.time = 'Pick a time.';
  if (!(Number(form.price) > 0)) e.price = 'Set a price per seat.';
  return e;
});
const valid = computed(() => Object.keys(errors.value).length === 0);
const showError = (key) => submitted.value && errors.value[key];

const vehicleLabel = (v) => `${v.vehicle} · ${v.vehicle_color} · ${v.plate}`;
const earnings = computed(() => {
  const price = Number(form.price) || 0;
  return `${seatsLabel(form.seats)} × ${formatPrice(price)} = ${formatPrice(form.seats * price)} in shared travel costs`;
});

// Live preview of how the ride will look on Explore.
const preview = computed(() => {
  const [h, m] = (form.time || '08:00').split(':').map(Number);
  const when = new Date(`${form.date || tomorrow()}T00:00:00`);
  when.setHours(h, m, 0, 0);
  return {
    ride_id: 'preview',
    origin: form.origin.trim() || 'Pickup',
    destination: form.destination.trim() || 'Destination',
    pickup_point: '',
    dropoff_point: '',
    departure_time: when.toISOString(),
    arrival_time: null,
    available_seats: form.seats,
    price_per_seat: Number(form.price) || 0,
    photo: loginPhoto,
    driver: { full_name: profile.full_name, photo_url: profile.photo_url, rating: profile.rating },
  };
});

function publish() {
  submitted.value = true;
  if (!valid.value) return false;
  publishRide({ ...form, price: Number(form.price), destinationLabel: form.destination.trim(), originLabel: form.origin.trim() });
  published.value = true;
  return true;
}

function submit() {
  if (publish()) router.push({ name: 'bookings', query: { role: 'driver' } });
}

// ----- Unsaved progress dialog -----
const pendingLeave = ref(null);

onBeforeRouteLeave((to) => {
  if (!dirty.value || published.value) return true;
  pendingLeave.value = to;
  return false;
});

function leaveWithoutSaving() {
  const to = pendingLeave.value;
  published.value = true; // let the navigation through
  pendingLeave.value = null;
  router.push(to);
}

function publishAndLeave() {
  const to = pendingLeave.value;
  pendingLeave.value = null;
  if (publish()) router.push(to);
}

const onBeforeUnload = (e) => {
  if (dirty.value && !published.value) e.preventDefault();
};
onMounted(() => window.addEventListener('beforeunload', onBeforeUnload));
onBeforeUnmount(() => window.removeEventListener('beforeunload', onBeforeUnload));
</script>

<template>
  <div class="page">
    <PageHeading title="Share the journey with your peers." subtitle="Get help with gas, good company and new connections." />

    <form class="split layout" novalidate @submit.prevent="submit">
      <div class="fields">
        <div class="field-group full">
          <FormField v-model="form.origin" label="Pickup" :icon="icons.formCircleDot" placeholder="Old Main, Campus Dr" />
          <p v-if="showError('origin')" class="error">{{ errors.origin }}</p>
        </div>
        <div class="field-group full">
          <FormField v-model="form.destination" label="Destination" :icon="icons.formMapPin" placeholder="Curling centre, Seymour St" />
          <p v-if="showError('destination')" class="error">{{ errors.destination }}</p>
        </div>

        <div class="field-group">
          <FormField v-model="form.date" label="Departure date" :icon="icons.formCalendar" type="date" class="native-picker" />
          <p v-if="showError('date')" class="error">{{ errors.date }}</p>
        </div>
        <div class="field-group">
          <FormField v-model="form.time" label="Time" :icon="icons.clock" type="time" class="native-picker" />
          <p v-if="showError('time')" class="error">{{ errors.time }}</p>
        </div>

        <div class="field-group">
          <label class="label" for="seats">Available seats</label>
          <div class="select-box">
            <img :src="icons.formUsers" alt="" width="18" height="18" />
            <select id="seats" v-model.number="form.seats" class="select">
              <option v-for="n in 6" :key="n" :value="n">{{ seatsLabel(n) }}</option>
            </select>
            <img :src="icons.chevronDown" alt="" width="18" height="18" class="chevron" />
          </div>
        </div>
        <div class="field-group">
          <FormField v-model="form.price" label="Price per seat" type="number" min="1" step="1" inputmode="numeric" placeholder="$6" />
          <p v-if="showError('price')" class="error">{{ errors.price }}</p>
        </div>

        <div class="field-group full">
          <label class="label" for="vehicle">Your vehicle</label>
          <div class="select-box">
            <img :src="icons.carFront" alt="" width="18" height="18" />
            <select id="vehicle" v-model.number="form.vehicle" class="select">
              <option v-for="(v, i) in vehicles" :key="v.plate" :value="i">{{ vehicleLabel(v) }}</option>
            </select>
            <img :src="icons.chevronDown" alt="" width="18" height="18" class="chevron" />
          </div>
        </div>

        <div class="field-group full">
          <label class="label" for="note">Note to passengers</label>
          <textarea
            id="note"
            v-model="form.note"
            class="note"
            rows="3"
            placeholder="One small bag each. Please arrive 10 minutes early."
          />
        </div>
      </div>

      <aside class="sticky publish">
        <p class="preview-label">Preview on Explore</p>
        <RideCard :ride="preview" class="preview" :link="false" />
        <p class="estimate">
          <img :src="icons.info" alt="" width="15" height="15" />
          {{ earnings }}
        </p>
        <PrimaryButton type="submit" title="Publish ride" :icon="icons.publishArrow" />
      </aside>
    </form>

    <ConfirmDialog
      v-if="pendingLeave"
      title="Unsaved progress"
      message="You are about to leave this page without finishing your post. This will lead to your ride not getting published."
      cancel-label="Leave without saving"
      confirm-label="Publish and leave"
      @cancel="leaveWithoutSaving"
      @confirm="publishAndLeave"
      @close="pendingLeave = null"
    >
      <template #confirm-icon>
        <img :src="icons.checkWhite" alt="" width="12" height="12" />
      </template>
    </ConfirmDialog>
  </div>
</template>

<style scoped>
.layout {
  margin-top: 20px;
}

.fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px 12px;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.full {
  grid-column: 1 / -1;
}

.label {
  font-size: 12px;
  line-height: 1.4;
  color: var(--color-muted);
}

.field-group > .label {
  margin-bottom: 1px;
}

.native-picker :deep(input) {
  color-scheme: dark;
}

.select-box {
  position: relative;
  height: 52px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 14px;
  border-radius: 14px;
  border: 1px solid var(--color-border);
  background: var(--color-surface);
}

.select-box:focus-within {
  border-color: var(--color-primary);
}

.select {
  flex: 1;
  min-width: 0;
  height: 100%;
  appearance: none;
  border: none;
  outline: none;
  background: transparent;
  color: var(--color-text);
  font: inherit;
  font-size: 14px;
  cursor: pointer;
}

.select option {
  background: var(--color-surface);
}

.chevron {
  pointer-events: none;
}

.note {
  min-height: 72px;
  padding: 14px;
  border-radius: 14px;
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-text);
  font: inherit;
  font-size: 13px;
  line-height: 1.4;
  resize: vertical;
  outline: none;
}

.note:focus {
  border-color: var(--color-primary);
}

.note::placeholder {
  color: var(--color-muted);
}

.error {
  margin: 0;
  font-size: 11px;
  color: var(--status-cancelled-bg);
}

.publish {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.preview-label,
.preview {
  display: none;
}

.estimate {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 11px;
  line-height: 1.4;
  color: var(--color-muted);
}

@media (min-width: 900px) {
  .layout {
    margin-top: 32px;
  }

  .preview-label {
    display: block;
    margin: 0;
    font-size: 12px;
    color: var(--color-muted);
  }

  .preview {
    display: block;
    pointer-events: none;
  }

  .estimate {
    font-size: 12px;
  }
}
</style>

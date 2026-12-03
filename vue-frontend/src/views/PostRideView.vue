<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { onBeforeRouteLeave, useRouter } from 'vue-router';

import PageHeading from '@/components/PageHeading.vue';
import PrimaryButton from '@/components/PrimaryButton.vue';
import AppLayout from '@/layouts/AppLayout.vue';
import { errorMessage, getProfile, postRide } from '@/api/backend';
import { currentUser, logOut, setCurrentUser } from '@/session';
import { icons } from '@/theme';

const MAX_PLACE = 100;

const router = useRouter();
const userId = currentUser.value?.user_id;

const loading = ref(true);
const loadError = ref('');
const user = ref(currentUser.value ?? {});
const vehicle = ref(null);

const isDriver = computed(() => (user.value.role || '').toLowerCase() === 'driver');
const canPost = computed(() => isDriver.value && !!vehicle.value);
const vehicleLabel = computed(() => {
  const v = vehicle.value;
  return v ? `${v.make} ${v.model} · ${v.year} · ${v.license_plate}` : '';
});
const seatOptions = computed(() => {
  const capacity = vehicle.value?.seats_capacity ?? 0;
  return Array.from({ length: capacity }, (_, i) => i + 1);
});

function pad(n) {
  return String(n).padStart(2, '0');
}

function toDateValue(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function defaultDeparture() {
  const d = new Date();
  d.setHours(d.getHours() + 1, 0, 0, 0);
  return { date: toDateValue(d), time: `${pad(d.getHours())}:00` };
}

const start = defaultDeparture();
const form = reactive({
  origin: '',
  destination: '',
  date: start.date,
  time: start.time,
  seats: 1,
  price: '',
});
const initialDeparture = { date: start.date, time: start.time };
const today = toDateValue(new Date());

async function load() {
  loading.value = true;
  loadError.value = '';
  const result = await getProfile(userId);
  loading.value = false;
  if (result.ok) {
    user.value = result.data.user;
    vehicle.value = result.data.vehicle;
    setCurrentUser(result.data.user);
    if (vehicle.value) form.seats = Math.min(form.seats, vehicle.value.seats_capacity) || 1;
  } else if (result.status === 404) {
    logOut();
    router.push({ name: 'login' });
  } else {
    loadError.value = errorMessage(result, "Couldn't load your vehicle.");
  }
}

onMounted(load);

// ---- Form & Unsaved Progress (TRA-27) ----

const submitted = ref(false);
const saving = ref(false);
const saveError = ref('');
const posted = ref(null);
const bypassGuard = ref(false);

const showUnsavedModal = ref(false);
const pendingNavigation = ref(null);
const modalError = ref('');
const publishingAndLeaving = ref(false);

const hasUnsavedChanges = computed(() => {
  if (!canPost.value || posted.value || bypassGuard.value) return false;
  return (
    form.origin.trim() !== '' ||
    form.destination.trim() !== '' ||
    String(form.price ?? '').trim() !== '' ||
    form.date !== initialDeparture.date ||
    form.time !== initialDeparture.time ||
    Number(form.seats) !== 1
  );
});

const price = computed(() => (form.price === '' || form.price === null ? NaN : Number(form.price)));

const errors = computed(() => {
  const list = [];
  if (!form.origin.trim()) list.push('Enter a pickup location.');
  if (!form.destination.trim()) list.push('Enter a destination.');
  if (!form.date || !form.time) {
    list.push('Choose a departure date and time.');
  } else if (new Date(`${form.date}T${form.time}`) <= new Date()) {
    list.push('Departure time must be in the future.');
  }
  if (!Number.isFinite(price.value) || price.value < 0) list.push('Enter a price per seat ($0 or more).');
  return list;
});

const money = (n) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;
const summary = computed(() => {
  if (!Number.isFinite(price.value) || price.value < 0) return '';
  const seats = form.seats === 1 ? '1 seat' : `${form.seats} seats`;
  return `${seats} × ${money(price.value)} = ${money(price.value * form.seats)} in shared travel costs`;
});

async function submitRideToBackend() {
  submitted.value = true;
  saveError.value = '';
  modalError.value = '';
  if (errors.value.length) return null;

  saving.value = true;
  const result = await postRide({
    driver_id: userId,
    origin: form.origin.trim(),
    destination: form.destination.trim(),
    departure_time: `${form.date} ${form.time}`,
    available_seats: form.seats,
    price_per_seat: Math.round(price.value * 100) / 100,
  });
  saving.value = false;

  if (result.ok) {
    posted.value = result.data;
    return result.data;
  }

  const msg = errorMessage(result, "Couldn't publish your ride.");
  saveError.value = msg;
  modalError.value = msg;
  return null;
}

async function publish() {
  await submitRideToBackend();
}

function proceedToTarget(target) {
  bypassGuard.value = true;
  showUnsavedModal.value = false;
  const dest = target;
  pendingNavigation.value = null;
  if (dest) {
    router.push(dest);
  }
}

function leaveWithoutSaving() {
  proceedToTarget(pendingNavigation.value);
}

async function publishAndLeave() {
  publishingAndLeaving.value = true;
  const created = await submitRideToBackend();
  publishingAndLeaving.value = false;
  if (created) {
    proceedToTarget(pendingNavigation.value ?? { name: 'explore' });
  }
}

function stayOnPage() {
  showUnsavedModal.value = false;
  pendingNavigation.value = null;
  modalError.value = '';
}

onBeforeRouteLeave((to) => {
  if (!hasUnsavedChanges.value) return true;
  pendingNavigation.value = to.fullPath || to.name || { name: 'explore' };
  modalError.value = '';
  showUnsavedModal.value = true;
  return false;
});

function postAnother() {
  const next = defaultDeparture();
  Object.assign(form, { origin: '', destination: '', date: next.date, time: next.time, seats: 1, price: '' });
  initialDeparture.date = next.date;
  initialDeparture.time = next.time;
  submitted.value = false;
  posted.value = null;
  bypassGuard.value = false;
}

const postedWhen = computed(() => {
  if (!posted.value) return '';
  const d = new Date(posted.value.departure_time.replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return posted.value.departure_time;
  const day = d.toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  const time = d.toLocaleTimeString('en-CA', { hour: 'numeric', minute: '2-digit' });
  return `${day}, ${time}`;
});
</script>

<template>
  <AppLayout>
    <div class="post-ride">
      <PageHeading
        title="Share the journey with your peers."
        subtitle="Get help with gas, good company and new connections."
      />

      <p v-if="loading" class="muted" role="status">Loading…</p>

      <p v-else-if="loadError" class="error banner" role="alert">
        {{ loadError }}
        <button type="button" class="link" @click="load">Try again</button>
      </p>

      <section v-else-if="!canPost" class="notice">
        <img :src="icons.carFront" alt="" class="notice-icon" />
        <div class="notice-text">
          <h2 class="notice-title">{{ isDriver ? 'Add your vehicle first' : 'Only drivers can post rides' }}</h2>
          <p class="muted">
            {{
              isDriver
                ? 'Your rides use the vehicle on your profile. Add it there, then come back to post.'
                : 'Switch your role to Driver and add your vehicle on your profile to start sharing rides.'
            }}
          </p>
        </div>
        <RouterLink :to="{ name: 'profile' }" class="notice-link">Go to profile</RouterLink>
      </section>

      <section v-else-if="posted" class="notice done" role="status">
        <div class="notice-text">
          <h2 class="notice-title">Your ride is posted</h2>
          <p class="ride-route">{{ posted.origin }} ? {{ posted.destination }}</p>
          <p class="muted">
            {{ postedWhen }} · {{ posted.available_seats === 1 ? '1 seat' : `${posted.available_seats} seats` }} ·
            {{ money(posted.price_per_seat) }} per seat
          </p>
        </div>
        <div class="done-actions">
          <PrimaryButton title="Post another ride" variant="secondary" @click="postAnother" />
          <PrimaryButton title="Go to Explore" @click="router.push({ name: 'explore' })" />
        </div>
      </section>

      <form v-else class="form" novalidate @submit.prevent="publish">
        <div class="field">
          <label class="label" for="origin">Pickup</label>
          <div class="input">
            <img :src="icons.pickup" alt="" class="input-icon" />
            <input id="origin" v-model="form.origin" class="input-text" type="text" :maxlength="MAX_PLACE" placeholder="e.g. Old Main, Campus Dr" autocomplete="off" />
          </div>
        </div>

        <div class="field">
          <label class="label" for="destination">Destination</label>
          <div class="input">
            <img :src="icons.dropoff" alt="" class="input-icon" />
            <input id="destination" v-model="form.destination" class="input-text" type="text" :maxlength="MAX_PLACE" placeholder="e.g. Kamloops Curling Club, Seymour St" autocomplete="off" />
          </div>
        </div>

        <div class="row">
          <div class="field">
            <label class="label" for="date">Departure date</label>
            <div class="input">
              <img :src="icons.calendar" alt="" class="input-icon" />
              <input id="date" v-model="form.date" class="input-text" type="date" :min="today" />
            </div>
          </div>
          <div class="field">
            <label class="label" for="time">Time</label>
            <div class="input">
              <img :src="icons.clock" alt="" class="input-icon" />
              <input id="time" v-model="form.time" class="input-text" type="time" />
            </div>
          </div>
        </div>

        <div class="row">
          <div class="field">
            <label class="label" for="seats">Available seats</label>
            <div class="input">
              <img :src="icons.seats" alt="" class="input-icon" />
              <select id="seats" v-model.number="form.seats" class="input-text select">
                <option v-for="n in seatOptions" :key="n" :value="n">{{ n === 1 ? '1 seat' : `${n} seats` }}</option>
              </select>
              <img :src="icons.chevronDown" alt="" class="input-icon chevron" />
            </div>
          </div>
          <div class="field">
            <label class="label" for="price">Price per seat</label>
            <div class="input">
              <span class="prefix" aria-hidden="true">$</span>
              <input id="price" v-model="form.price" class="input-text" type="number" inputmode="decimal" min="0" step="0.5" placeholder="6" />
            </div>
          </div>
        </div>

        <div class="field">
          <span class="label" id="vehicle-label">Your vehicle</span>
          <div class="input vehicle" aria-labelledby="vehicle-label">
            <img :src="icons.car" alt="" class="input-icon" />
            <span class="input-text">{{ vehicleLabel }}</span>
            <RouterLink :to="{ name: 'profile' }" class="change">Change</RouterLink>
          </div>
          <p class="hint">Up to {{ vehicle.seats_capacity }} {{ vehicle.seats_capacity === 1 ? 'seat' : 'seats' }} in this vehicle.</p>
        </div>

        <div class="footer">
          <p v-if="summary" class="summary">
            <img :src="icons.info" alt="" class="summary-icon" />
            {{ summary }}
          </p>
          <ul v-if="submitted && errors.length" class="errors" role="alert">
            <li v-for="e in errors" :key="e">{{ e }}</li>
          </ul>
          <p v-if="saveError" class="error" role="alert">{{ saveError }}</p>
          <PrimaryButton type="submit" :title="saving ? 'Publishing…' : 'Publish ride'" :icon="icons.arrowUpRight" :disabled="saving" />
        </div>
      </form>

      <div v-if="showUnsavedModal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="unsaved-title">
        <div class="modal-card">
          <h2 id="unsaved-title" class="modal-title">Unsaved progress</h2>
          <p class="muted">You have unfinished ride details. Would you like to publish before leaving or leave without saving?</p>
          <ul v-if="submitted && errors.length" class="errors" role="alert">
            <li v-for="e in errors" :key="e">{{ e }}</li>
          </ul>
          <p v-if="modalError" class="error" role="alert">{{ modalError }}</p>
          <div class="modal-actions">
            <button type="button" class="modal-btn secondary" :disabled="publishingAndLeaving" @click="leaveWithoutSaving">
              Leave without saving
            </button>
            <button type="button" class="modal-btn primary" :disabled="publishingAndLeaving" @click="publishAndLeave">
              {{ publishingAndLeaving ? 'Publishing…' : 'Publish and leave' }}
            </button>
            <button type="button" class="modal-btn ghost" :disabled="publishingAndLeaving" @click="stayOnPage">
              Stay on page
            </button>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<style scoped>
.post-ride {
  display: flex;
  flex-direction: column;
  gap: 24px;
  max-width: 640px;
}

.muted {
  margin: 0;
  font-size: 14px;
  line-height: 1.4;
  color: var(--color-muted);
}

.form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}

.label {
  font-size: 12px;
  line-height: 17px;
  color: var(--color-muted);
}

.input {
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

.input:focus-within {
  border-color: var(--color-primary);
}

.input-icon {
  flex-shrink: 0;
  width: 18px;
  height: 18px;
}

.input-text {
  flex: 1;
  min-width: 0;
  font: inherit;
  font-size: 14px;
  color: var(--color-text);
  background: transparent;
  border: none;
  outline: none;
  padding: 0;
  color-scheme: dark;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.input-text::placeholder {
  color: var(--color-muted);
}

.input-text::-webkit-calendar-picker-indicator {
  opacity: 0;
  cursor: pointer;
}

.input-text[type='number'] {
  -moz-appearance: textfield;
  appearance: textfield;
}

.input-text[type='number']::-webkit-inner-spin-button,
.input-text[type='number']::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.select {
  appearance: none;
  cursor: pointer;
  height: 100%;
}

.select option {
  background: var(--color-surface);
  color: var(--color-text);
}

.chevron {
  pointer-events: none;
}

.prefix {
  font-size: 14px;
  color: var(--color-text);
}

.vehicle .input-text {
  display: block;
}

.change {
  flex-shrink: 0;
  font-size: 13px;
  font-weight: var(--weight-medium);
  color: var(--color-primary);
}

.hint {
  margin: 0;
  font-size: 12px;
  color: var(--color-muted);
}

.footer {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 4px;
}

.summary {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 12px;
  color: var(--color-muted);
}

.summary-icon {
  width: 14px;
  height: 14px;
}

.errors {
  margin: 0;
  padding-left: 18px;
  font-size: 13px;
  line-height: 1.5;
  color: var(--color-danger);
}

.error {
  margin: 0;
  font-size: 13px;
  color: var(--color-danger);
}

.error.banner {
  padding: 12px 14px;
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.link {
  margin-left: 8px;
  color: var(--color-primary);
  font: inherit;
  text-decoration: underline;
}

.notice {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
}

.notice-icon {
  width: 28px;
  height: 28px;
}

.notice-text {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.notice-title {
  margin: 0;
  font-size: 18px;
  font-weight: var(--weight-semibold);
}

.notice-link {
  align-self: flex-start;
  padding: 10px 16px;
  border-radius: var(--radius-pill);
  background: var(--color-primary);
  font-size: 14px;
  font-weight: var(--weight-semibold);
  color: var(--color-white);
}

.ride-route {
  margin: 0;
  font-size: 15px;
  font-weight: var(--weight-medium);
}

.done-actions {
  display: grid;
  gap: 10px;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(0, 0, 0, 0.65);
}

.modal-card {
  width: 100%;
  max-width: 420px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 20px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
}

.modal-title {
  margin: 0;
  font-size: 18px;
  font-weight: var(--weight-semibold);
}

.modal-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.modal-btn {
  padding: 10px 14px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border);
  font: inherit;
  font-size: 13px;
  font-weight: var(--weight-medium);
  cursor: pointer;
}

.modal-btn.primary {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-white);
}

.modal-btn.secondary {
  background: transparent;
  color: var(--color-text);
}

.modal-btn.ghost {
  background: transparent;
  color: var(--color-muted);
}

@media (min-width: 600px) {
  .done-actions {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 359px) {
  .row {
    grid-template-columns: 1fr;
  }
}
</style>

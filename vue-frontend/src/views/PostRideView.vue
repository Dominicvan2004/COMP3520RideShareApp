<script setup>
import { computed, ref } from 'vue';
import AppLayout from '@/layouts/AppLayout.vue';
import FormField from '@/components/FormField.vue';
import PageHeading from '@/components/PageHeading.vue';
import PrimaryButton from '@/components/PrimaryButton.vue';
import SegmentedControl from '@/components/SegmentedControl.vue';
import { errorMessage, postRide } from '@/api/backend';
import { currentUser } from '@/session';
import { rideIcons } from '@/theme';
import { onBeforeRouteLeave, useRouter } from 'vue-router';

const router = useRouter();

const roleOptions = [
  { value: 'driver', label: 'Driver' },
  { value: 'passenger', label: 'Passenger' },
];

const origin = ref('');
const destination = ref('');
const departureDate = ref('');
const departureTime = ref('');
const seats = ref('3');
const price = ref('15');

const submitted = ref(false);
const saving = ref(false);
const saveError = ref('');
const modalError = ref('');
const saveSuccess = ref(false);
const postedRide = ref(null);

const showUnsavedModal = ref(false);
const pendingNavigationTarget = ref(null);

const errors = computed(() => {
  const list = [];
  if (!origin.value.trim()) list.push('origin');
  if (!destination.value.trim()) list.push('destination');
  if (!departureDate.value) list.push('date');
  if (!departureTime.value) list.push('time');

  const seatNum = parseInt(seats.value, 10);
  if (!seats.value || Number.isNaN(seatNum) || seatNum < 1 || seatNum > 8) {
    list.push('seats');
  }

  const priceNum = parseFloat(price.value);
  if (price.value === '' || Number.isNaN(priceNum) || priceNum < 0) {
    list.push('price');
  }

  return list;
});

const isDirty = computed(() => {
  if (saveSuccess.value) return false;
  return Boolean(
    origin.value.trim() ||
      destination.value.trim() ||
      departureDate.value ||
      departureTime.value ||
      seats.value !== '3' ||
      price.value !== '15'
  );
});

onBeforeRouteLeave((to, from, next) => {
  if (isDirty.value && !saveSuccess.value) {
    pendingNavigationTarget.value = to;
    showUnsavedModal.value = true;
    next(false);
  } else {
    next();
  }
});

function confirmLeave() {
  const target = pendingNavigationTarget.value;
  showUnsavedModal.value = false;
  pendingNavigationTarget.value = null;
  saveSuccess.value = true;
  if (target) {
    router.push(target);
  }
}

function cancelLeave() {
  showUnsavedModal.value = false;
  pendingNavigationTarget.value = null;
}

async function submitRideToBackend() {
  submitted.value = true;
  saveError.value = '';
  modalError.value = '';
  if (errors.value.length) return null;

  saving.value = true;
  const result = await postRide({
    driver_id: currentUser.value?.user_id ?? 1,
    origin: origin.value.trim(),
    destination: destination.value.trim(),
    departure_time: `${departureDate.value}T${departureTime.value}`,
    available_seats: parseInt(seats.value, 10),
    price_per_seat: parseFloat(price.value),
  });
  saving.value = false;

  if (result.ok) {
    saveSuccess.value = true;
    postedRide.value = result.data;
    return result;
  } else {
    saveError.value = errorMessage(result, 'Could not post this ride.');
    modalError.value = saveError.value;
    return result;
  }
}

async function handleSubmit() {
  await submitRideToBackend();
}

async function saveAsDraft() {
  const res = await submitRideToBackend();
  if (res?.ok) {
    confirmLeave();
  }
}
</script>

<template>
  <AppLayout>
    <div v-if="!currentUser" class="signed-out-note">
      <PageHeading title="Post a ride" />
      <p class="message">Log in with a driver account to post a ride.</p>
      <RouterLink :to="{ name: 'login' }" class="login-link">Log in</RouterLink>
    </div>

    <div v-else-if="currentUser.role !== 'driver'" class="driver-only-note">
      <PageHeading title="Post a ride" />
      <p class="message">Your account is currently set as a passenger. Switch to driver in your profile to post rides.</p>
      <RouterLink :to="{ name: 'profile' }" class="profile-link">Go to profile</RouterLink>
    </div>

    <div v-else-if="saveSuccess" class="success-card">
      <PageHeading title="Ride posted!" />
      <p class="success-sub">Your ride is live on Explore for riders to book.</p>
      <div v-if="postedRide" class="ride-summary">
        <p><strong>From:</strong> {{ postedRide.origin }}</p>
        <p><strong>To:</strong> {{ postedRide.destination }}</p>
        <p><strong>Seats:</strong> {{ postedRide.available_seats }}</p>
        <p><strong>Price:</strong> ${{ postedRide.price_per_seat }} / seat</p>
      </div>
      <PrimaryButton label="Post another ride" @click="saveSuccess = false; submitted = false; origin = ''; destination = '';" />
    </div>

    <form v-else class="post-form" @submit.prevent="handleSubmit">
      <PageHeading title="Post a ride" />

      <div class="role-selector">
        <SegmentedControl :options="roleOptions" :model-value="'driver'" disabled />
      </div>

      <div class="fields">
        <FormField
          v-model="origin"
          label="Pickup location"
          placeholder="e.g. TRU Campus, Old Main"
          :icon="rideIcons.origin"
          :error="submitted && errors.includes('origin') ? 'Enter where you are picking up' : ''"
        />

        <FormField
          v-model="destination"
          label="Destination"
          placeholder="e.g. Downtown Kamloops"
          :icon="rideIcons.destination"
          :error="submitted && errors.includes('destination') ? 'Enter where you are driving to' : ''"
        />

        <div class="row">
          <FormField
            v-model="departureDate"
            label="Date"
            type="date"
            :icon="rideIcons.date"
            :error="submitted && errors.includes('date') ? 'Select a date' : ''"
          />

          <FormField
            v-model="departureTime"
            label="Time"
            type="time"
            :icon="rideIcons.time"
            :error="submitted && errors.includes('time') ? 'Select a time' : ''"
          />
        </div>

        <div class="row">
          <FormField
            v-model="seats"
            label="Available seats"
            type="number"
            min="1"
            max="8"
            :icon="rideIcons.seats"
            :error="submitted && errors.includes('seats') ? 'Must be 1 to 8 seats' : ''"
          />

          <FormField
            v-model="price"
            label="Price per seat ($)"
            type="number"
            min="0"
            step="0.50"
            :icon="rideIcons.price"
            :error="submitted && errors.includes('price') ? 'Enter a valid price' : ''"
          />
        </div>
      </div>

      <p v-if="saveError" class="error-msg" role="alert">{{ saveError }}</p>

      <PrimaryButton :label="saving ? 'Posting ride...' : 'Post ride'" type="submit" :disabled="saving" />
    </form>

    <div v-if="showUnsavedModal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-card">
        <h3 id="modal-title" class="modal-title">Unsaved Changes</h3>
        <p class="modal-body">You have unsaved changes in your ride posting. Do you want to save your progress before leaving?</p>
        <p v-if="modalError" class="error-msg" role="alert">{{ modalError }}</p>
        <div class="modal-actions">
          <button type="button" class="modal-btn secondary" @click="confirmLeave">Discard</button>
          <button type="button" class="modal-btn primary" :disabled="saving" @click="saveAsDraft">Save Progress</button>
          <button type="button" class="modal-btn text" @click="cancelLeave">Cancel</button>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<style scoped>
.signed-out-note,
.driver-only-note,
.success-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 440px;
}

.message,
.success-sub {
  margin: 0;
  color: var(--color-muted);
}

.login-link,
.profile-link {
  color: var(--color-primary);
  font-weight: var(--weight-semibold);
}

.ride-summary {
  padding: 16px;
  border-radius: 12px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.post-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 480px;
}

.role-selector {
  margin-top: -4px;
}

.fields {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.row {
  display: flex;
  gap: 12px;
}

.row > * {
  flex: 1;
}

.error-msg {
  color: #b91c1c;
  font-size: 14px;
  margin: 0;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 16px;
}

.modal-card {
  background: var(--color-background);
  border: 1px solid var(--color-border);
  border-radius: 16px;
  padding: 20px;
  max-width: 400px;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
}

.modal-title {
  margin: 0;
  font-size: 18px;
  font-weight: var(--weight-semibold);
}

.modal-body {
  margin: 0;
  font-size: 14px;
  color: var(--color-muted);
  line-height: 1.4;
}

.modal-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 8px;
}

.modal-btn {
  padding: 8px 14px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: var(--weight-medium);
  cursor: pointer;
  border: none;
}

.modal-btn.primary {
  background: var(--color-primary);
  color: var(--color-background);
}

.modal-btn.secondary {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  color: var(--color-text);
}

.modal-btn.text {
  background: transparent;
  color: var(--color-muted);
}
</style>

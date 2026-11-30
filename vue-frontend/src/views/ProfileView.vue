<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

import FormField from '@/components/FormField.vue';
import PageHeading from '@/components/PageHeading.vue';
import PrimaryButton from '@/components/PrimaryButton.vue';
import SegmentedControl from '@/components/SegmentedControl.vue';
import AppLayout from '@/layouts/AppLayout.vue';
import {
  errorMessage,
  getProfile,
  profilePictureUrl,
  removeProfilePicture,
  updateProfile,
  uploadProfilePicture,
} from '@/api/backend';
import { currentUser, logOut as clearSession, setCurrentUser } from '@/session';
import { icons } from '@/theme';
import { fileToSquareJpegBase64 } from '@/utils/image';

// Figma frame "Profile" (1:6), with Amir's changes: no payment methods, Help & safety
// or Location sharing; the user's role is shown; "Edit" turns Personal info into a
// form for email, phone, role and vehicle (the vehicle is required for drivers);
// the profile picture can be added, changed and removed.

const ROLES = [
  { value: 'passenger', label: 'Passenger' },
  { value: 'driver', label: 'Driver' },
];
const MAX_SEATS = 8;
const MIN_YEAR = 1980;
const MAX_YEAR = new Date().getFullYear() + 1;

const router = useRouter();
const userId = currentUser.value?.user_id;

const profile = ref(null); // { user, vehicle, stats } from GET /users/{id}/profile
const loading = ref(true);
const loadError = ref('');

const user = computed(() => profile.value?.user ?? currentUser.value ?? {});
const vehicle = computed(() => profile.value?.vehicle ?? null);
const stats = computed(() => profile.value?.stats ?? {});

const roleLabel = computed(() => {
  const role = (user.value.role || '').toLowerCase();
  return ROLES.find((r) => r.value === role)?.label ?? (role ? role[0].toUpperCase() + role.slice(1) : '');
});
const isDriver = computed(() => (user.value.role || '').toLowerCase() === 'driver');
const initials = computed(() =>
  (user.value.full_name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join(''),
);
const vehicleSummary = computed(() => {
  const v = vehicle.value;
  if (!v) return '';
  const seats = v.seats_capacity === 1 ? '1 seat' : `${v.seats_capacity} seats`;
  return `${v.make} ${v.model} · ${v.year} · ${v.license_plate} · ${seats}`;
});

async function load() {
  loading.value = true;
  loadError.value = '';
  const result = await getProfile(userId);
  loading.value = false;
  if (result.ok) {
    profile.value = result.data;
    setCurrentUser(result.data.user);
  } else if (result.status === 404) {
    // The stored user no longer exists (e.g. the database was reset).
    logOut();
  } else {
    loadError.value = errorMessage(result, "Couldn't load your profile.");
  }
}

onMounted(load);

function logOut() {
  clearSession();
  router.push({ name: 'login' });
}

// ---- Profile picture ----

const pfpVersion = ref(Date.now()); // changes after each upload so the browser re-fetches
const pfpBroken = ref(false);
const pfpBusy = ref(false);
const pfpError = ref('');
const fileInput = ref(null);
const showPicture = computed(() => user.value.has_pfp && !pfpBroken.value);
const pictureUrl = computed(() => profilePictureUrl(userId, pfpVersion.value));

function pickPicture() {
  pfpError.value = '';
  fileInput.value?.click();
}

async function onPictureChosen(event) {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    pfpError.value = 'Choose an image file.';
    return;
  }
  pfpBusy.value = true;
  pfpError.value = '';
  try {
    const base64 = await fileToSquareJpegBase64(file);
    const result = await uploadProfilePicture(userId, base64);
    if (result.ok) {
      setPicture(true);
    } else {
      pfpError.value = errorMessage(result, "Couldn't save your picture.");
    }
  } catch (err) {
    pfpError.value = err.message;
  }
  pfpBusy.value = false;
}

async function removePicture() {
  pfpBusy.value = true;
  pfpError.value = '';
  const result = await removeProfilePicture(userId);
  pfpBusy.value = false;
  if (result.ok) setPicture(false);
  else pfpError.value = errorMessage(result, "Couldn't remove your picture.");
}

function setPicture(hasPfp) {
  pfpVersion.value = Date.now();
  pfpBroken.value = false;
  if (profile.value) profile.value.user.has_pfp = hasPfp;
  setCurrentUser({ ...user.value, has_pfp: hasPfp });
}

// ---- Edit personal info ----

const editing = ref(false);
const submitted = ref(false);
const saving = ref(false);
const saveError = ref('');
const form = reactive({
  email: '',
  phone: '',
  role: 'passenger',
  make: '',
  model: '',
  year: '',
  plate: '',
  seats: '',
});

function startEditing() {
  const v = vehicle.value;
  Object.assign(form, {
    email: user.value.tru_email || '',
    phone: user.value.phone_number || '',
    role: isDriver.value ? 'driver' : 'passenger',
    make: v?.make || '',
    model: v?.model || '',
    year: v ? String(v.year) : '',
    plate: v?.license_plate || '',
    seats: v ? String(v.seats_capacity) : '',
  });
  submitted.value = false;
  saveError.value = '';
  editing.value = true;
}

function cancelEditing() {
  editing.value = false;
}

const phoneDigits = computed(() => form.phone.replace(/\D/g, ''));
const vehicleStarted = computed(() => [form.make, form.model, form.year, form.plate, form.seats].some((f) => f.trim()));
// Drivers must fill in the vehicle. Passengers may leave it empty, but if they
// start filling it in, it has to be complete.
const vehicleNeeded = computed(() => form.role === 'driver' || vehicleStarted.value);

const errors = computed(() => {
  const list = [];
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) list.push('Enter a valid email address.');
  if (!/^\d{10,11}$/.test(phoneDigits.value)) {
    list.push('Enter a phone number with 10 or 11 digits.');
  }
  if (form.role === 'driver' && !vehicleStarted.value) {
    list.push('Drivers need to add their vehicle.');
  } else if (vehicleNeeded.value) {
    if (!form.make.trim()) list.push('Enter the vehicle make.');
    if (!form.model.trim()) list.push('Enter the vehicle model.');
    const year = Number(form.year);
    if (!Number.isInteger(year) || year < MIN_YEAR || year > MAX_YEAR) {
      list.push(`Enter a vehicle year between ${MIN_YEAR} and ${MAX_YEAR}.`);
    }
    const plate = form.plate.trim();
    if (plate.length < 2 || plate.length > 10) list.push('Enter a license plate (2 to 10 characters).');
    const seats = Number(form.seats);
    if (!Number.isInteger(seats) || seats < 1 || seats > MAX_SEATS) {
      list.push(`Enter the number of passenger seats (1 to ${MAX_SEATS}).`);
    }
  }
  return list;
});

async function save() {
  submitted.value = true;
  saveError.value = '';
  if (errors.value.length) return;
  const body = {
    tru_email: form.email.trim(),
    phone_number: phoneDigits.value,
    role: form.role,
  };
  if (vehicleNeeded.value) {
    body.vehicle = {
      make: form.make.trim(),
      model: form.model.trim(),
      year: Number(form.year),
      license_plate: form.plate.trim().toUpperCase(),
      seats_capacity: Number(form.seats),
    };
  }
  saving.value = true;
  const result = await updateProfile(userId, body);
  saving.value = false;
  if (result.ok) {
    profile.value = result.data;
    setCurrentUser(result.data.user);
    editing.value = false;
  } else {
    saveError.value = errorMessage(result, "Couldn't save your changes.");
  }
}

function formatStat(value) {
  return value === null || value === undefined ? '–' : value;
}
</script>

<template>
  <AppLayout>
    <div class="profile">
      <PageHeading title="Your profile" />

      <p v-if="loadError" class="error banner" role="alert">
        {{ loadError }}
        <button type="button" class="link" @click="load">Try again</button>
      </p>

      <div class="columns">
        <section class="summary-column" aria-label="Account summary">
          <div class="summary">
            <div class="portrait-wrap">
              <img
                v-if="showPicture"
                :src="pictureUrl"
                alt="Your profile picture"
                class="portrait"
                width="80"
                height="80"
                @error="pfpBroken = true"
              />
              <div v-else class="portrait initials" aria-hidden="true">{{ initials }}</div>
              <button
                type="button"
                class="portrait-button"
                :aria-label="user.has_pfp ? 'Change profile picture' : 'Add profile picture'"
                :disabled="pfpBusy || !userId"
                @click="pickPicture"
              >
                <img :src="icons.camera" alt="" width="15" height="15" />
              </button>
              <input ref="fileInput" type="file" accept="image/*" class="visually-hidden" tabindex="-1" @change="onPictureChosen" />
            </div>

            <div class="identity">
              <p class="name">{{ user.full_name || ' ' }}</p>
              <span v-if="roleLabel" class="role-pill" :class="{ driver: isDriver }">{{ roleLabel }}</span>
            </div>

            <div class="picture-actions">
              <button type="button" class="link small" :disabled="pfpBusy || !userId" @click="pickPicture">
                {{ pfpBusy ? 'Saving…' : user.has_pfp ? 'Change photo' : 'Add photo' }}
              </button>
              <template v-if="user.has_pfp && !pfpBusy">
                <span class="dot" aria-hidden="true">·</span>
                <button type="button" class="link small muted" @click="removePicture">Remove</button>
              </template>
            </div>
            <p v-if="pfpError" class="error" role="alert">{{ pfpError }}</p>
          </div>

          <div class="stats" aria-label="Ride statistics">
            <div class="stat">
              <p class="stat-value">{{ loading ? '…' : formatStat(stats.rides_taken) }}</p>
              <p class="stat-label">Rides taken</p>
            </div>
            <div class="stat">
              <p class="stat-value">{{ loading ? '…' : formatStat(stats.rating) }}</p>
              <p class="stat-label">Your rating</p>
            </div>
            <div class="stat">
              <p class="stat-value">{{ loading ? '…' : formatStat(stats.rides_shared) }}</p>
              <p class="stat-label">Rides shared</p>
            </div>
          </div>
        </section>

        <section class="details-column" aria-labelledby="personal-info-heading">
          <div class="section-heading">
            <h2 id="personal-info-heading" class="section-title">Personal info</h2>
            <button v-if="!editing" type="button" class="link small" :disabled="loading || !!loadError" @click="startEditing">
              Edit
            </button>
          </div>

          <!-- View mode -->
          <template v-if="!editing">
            <div class="card">
              <div class="row">
                <img :src="icons.mail" alt="" width="17" height="17" />
                <span class="row-label visually-hidden">Email</span>
                <p class="row-text">{{ user.tru_email }}</p>
              </div>
              <div class="divider" />
              <div class="row">
                <img :src="icons.phone" alt="" width="17" height="17" />
                <span class="row-label visually-hidden">Phone number</span>
                <p class="row-text">{{ user.phone_number }}</p>
              </div>
              <div class="divider" />
              <div class="row">
                <img :src="icons.idCard" alt="" width="17" height="17" />
                <span class="row-label visually-hidden">Role</span>
                <p class="row-text">{{ roleLabel }}</p>
              </div>
            </div>

            <div class="option">
              <div class="option-symbol">
                <img :src="icons.carFront" alt="" width="18" height="18" />
              </div>
              <div class="option-details">
                <p class="option-title">Your vehicle</p>
                <p v-if="vehicle" class="option-subtitle">{{ vehicleSummary }}</p>
                <p v-else-if="isDriver && !loading" class="option-subtitle warning">
                  Drivers need a vehicle.
                  <button type="button" class="link" @click="startEditing">Add your vehicle</button>
                </p>
                <p v-else class="option-subtitle">{{ loading ? 'Loading…' : 'No vehicle added' }}</p>
              </div>
            </div>
          </template>

          <!-- Edit mode -->
          <form v-else class="edit-form" novalidate @submit.prevent="save">
            <div class="form-group">
              <FormField
                v-model="form.email"
                label="Email address"
                :icon="icons.mail"
                type="email"
                placeholder="you@mytru.ca"
                autocomplete="email"
                autocapitalize="none"
                spellcheck="false"
              />
              <FormField v-model="form.phone" label="Phone number" :icon="icons.phone" type="tel" placeholder="2505550100" autocomplete="tel" />
              <div class="field">
                <span class="field-label">Role</span>
                <SegmentedControl v-model="form.role" :options="ROLES" label="Role" />
              </div>
            </div>

            <div class="vehicle-group" role="group" aria-labelledby="vehicle-heading">
              <p id="vehicle-heading" class="group-title">
                Your vehicle
                <span class="group-hint" :class="{ required: form.role === 'driver' }">
                  {{ form.role === 'driver' ? 'Required for drivers' : 'Optional' }}
                </span>
              </p>
              <div class="grid">
                <FormField v-model="form.make" label="Make" placeholder="e.g. Honda" />
                <FormField v-model="form.model" label="Model" placeholder="e.g. Civic" />
                <FormField v-model="form.year" label="Year" type="number" inputmode="numeric" :min="MIN_YEAR" :max="MAX_YEAR" placeholder="e.g. 2019" />
                <FormField v-model="form.seats" label="Passenger seats" type="number" inputmode="numeric" min="1" :max="MAX_SEATS" placeholder="e.g. 4" />
              </div>
              <FormField v-model="form.plate" label="License plate" placeholder="e.g. 7XYZ204" maxlength="10" autocapitalize="characters" />
            </div>

            <ul v-if="submitted && errors.length" class="errors" role="alert">
              <li v-for="e in errors" :key="e">{{ e }}</li>
            </ul>
            <p v-if="saveError" class="error" role="alert">{{ saveError }}</p>

            <div class="form-actions">
              <PrimaryButton title="Cancel" variant="secondary" :disabled="saving" @click="cancelEditing" />
              <PrimaryButton type="submit" :title="saving ? 'Saving…' : 'Save changes'" :disabled="saving" />
            </div>
          </form>

          <button type="button" class="log-out" @click="logOut">
            <img :src="icons.logOut" alt="" width="17" height="17" />
            <span>Log out</span>
          </button>
        </section>
      </div>
    </div>
  </AppLayout>
</template>

<style scoped>
.profile {
  display: flex;
  flex-direction: column;
  gap: 17px;
}

.columns {
  display: flex;
  flex-direction: column;
  gap: 17px;
}

.summary-column,
.details-column {
  display: flex;
  flex-direction: column;
  gap: 17px;
  min-width: 0;
}

.details-column {
  gap: 12px;
}

/* Account summary (Figma 1:22) */
.summary {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 10px 0 4px;
}

.portrait-wrap {
  position: relative;
  width: 80px;
  height: 80px;
}

.portrait {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
}

.initials {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  font-size: 26px;
  font-weight: var(--weight-semibold);
  color: var(--color-muted);
}

.portrait-button {
  position: absolute;
  right: -2px;
  bottom: -2px;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--color-primary);
  border: 2px solid var(--color-background);
}

.portrait-button:disabled {
  opacity: 0.6;
  cursor: default;
}

.identity {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.name {
  margin: 0;
  font-size: 24px;
  font-weight: var(--weight-semibold);
  text-align: center;
  word-break: break-word;
}

.role-pill {
  padding: 3px 10px;
  border-radius: var(--radius-pill);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  font-size: 11px;
  line-height: 1.4;
  font-weight: var(--weight-medium);
  color: var(--color-muted);
}

.role-pill.driver {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-white);
}

.picture-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: -4px;
}

.dot {
  color: var(--color-muted);
  font-size: 12px;
}

/* Ride statistics (Figma 1:31) */
.stats {
  display: flex;
  gap: 12px;
  padding: 14px 18px;
  border-radius: var(--radius-lg);
  background: var(--color-card);
}

.stat {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.stat-value {
  margin: 0;
  font-size: 23px;
  font-weight: var(--weight-semibold);
  color: var(--color-card-text);
}

.stat-label {
  margin: 0;
  font-size: 10px;
  line-height: 1.4;
  color: var(--color-card-muted);
  text-align: center;
}

/* Personal info (Figma 1:41) */
.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.section-title {
  margin: 0;
  font-size: 14px;
  line-height: 1.4;
  font-weight: var(--weight-semibold);
}

.link {
  font-weight: var(--weight-medium);
  color: var(--color-primary);
}

.link.small {
  font-size: 12px;
  line-height: 1.4;
}

.link.muted {
  color: var(--color-muted);
}

.link:disabled {
  opacity: 0.6;
  cursor: default;
}

.card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.row-text {
  flex: 1;
  min-width: 0;
  margin: 0;
  font-size: 12px;
  line-height: 1.4;
  word-break: break-word;
}

.divider {
  height: 1px;
  background: var(--color-border);
}

/* Account option row (Figma 1:70 "Your vehicle") */
.option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 0;
}

.option-symbol {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  background: var(--color-surface);
}

.option-details {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
  line-height: 1.4;
}

.option-title {
  margin: 0;
  font-size: 13px;
  font-weight: var(--weight-medium);
}

.option-subtitle {
  margin: 0;
  font-size: 11px;
  color: var(--color-muted);
}

.option-subtitle.warning {
  color: var(--status-pending-bg);
}

/* Edit form */
.edit-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.field-label {
  font-size: 12px;
  line-height: 17px;
  color: var(--color-muted);
}

.vehicle-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
}

.group-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin: 0;
  font-size: 13px;
  font-weight: var(--weight-medium);
}

.group-hint {
  font-size: 11px;
  font-weight: var(--weight-regular);
  color: var(--color-muted);
}

.group-hint.required {
  color: var(--color-primary);
}

.grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 12px;
}

.errors {
  margin: 0;
  padding-left: 18px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--status-cancelled-bg);
}

.error {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--status-cancelled-bg);
  text-align: center;
}

.error.banner {
  text-align: left;
}

.form-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

/* Log out (Figma 1:102) */
.log-out {
  align-self: flex-start;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  font-size: 12px;
  line-height: 1.4;
  color: var(--color-muted);
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

@media (min-width: 900px) {
  .columns {
    display: grid;
    grid-template-columns: 320px minmax(0, 560px);
    gap: 48px;
    align-items: start;
  }

  .summary-column {
    position: sticky;
    top: calc(var(--top-nav-height) + 36px);
    padding: 24px;
    border-radius: var(--radius-lg);
    border: 1px solid var(--color-border);
  }

  .row-text {
    font-size: 14px;
  }

  .section-title {
    font-size: 16px;
  }
}
</style>

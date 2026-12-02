<script setup>
import { computed, onMounted, ref } from 'vue';
import { currentUser } from '@/session';
import { errorMessage, getProfile } from '@/api/backend';

const loading = ref(false);
const statusMessage = ref('');

// Story 1: Driver Licence Verification state
// Uses localStorage fallback until backend verification endpoints exist
const licenceForm = ref({
  licenceNumber: '',
  provinceOrJurisdiction: 'BC',
  expiryDate: '',
});
const licenceStatus = ref('unsubmitted'); // 'unsubmitted' | 'pending' | 'verified' | 'rejected'
const rejectionReason = ref('');

// Admin queue items (local fallback for admin review workflow)
const pendingLicenceQueue = ref([
  {
    id: 101,
    driverName: 'Alex Rivera',
    userId: 12,
    licenceNumber: 'BC-8849201',
    expiryDate: '2028-09-15',
    status: 'pending',
    reason: '',
  },
]);

const userId = computed(() => currentUser.value?.user_id ?? null);
const userRole = computed(() => (currentUser.value?.role || '').toLowerCase());
const isAdmin = computed(() => userRole.value === 'admin');
const isExpired = computed(() => {
  if (!licenceForm.value.expiryDate) return false;
  const today = new Date().toISOString().slice(0, 10);
  return licenceForm.value.expiryDate < today;
});

function storageKey() {
  return `tru_rideshare_licence_${userId.value ?? 'guest'}`;
}

function loadLocalState() {
  try {
    const saved = localStorage.getItem(storageKey());
    if (saved) {
      const parsed = JSON.parse(saved);
      licenceForm.value = parsed.form ?? licenceForm.value;
      licenceStatus.value = parsed.status ?? 'unsubmitted';
      rejectionReason.value = parsed.reason ?? '';
    }
  } catch {
    // ignore storage errors
  }
}

function saveLocalState() {
  try {
    localStorage.setItem(
      storageKey(),
      JSON.stringify({
        form: licenceForm.value,
        status: licenceStatus.value,
        reason: rejectionReason.value,
      })
    );
  } catch {
    // ignore storage errors
  }
}

async function loadDriverProfile() {
  if (!userId.value) return;
  loading.value = true;
  const profileRes = await getProfile(userId.value);
  if (!profileRes.ok) {
    statusMessage.value = errorMessage(profileRes, 'Could not load profile details.');
  }
  loading.value = false;
}

function submitLicence() {
  if (!licenceForm.value.licenceNumber.trim() || !licenceForm.value.expiryDate) {
    statusMessage.value = 'Please enter both a licence number and expiry date.';
    return;
  }
  if (isExpired.value) {
    statusMessage.value = 'Cannot submit an expired driver licence. Please check the expiry date.';
    return;
  }

  licenceStatus.value = 'pending';
  rejectionReason.value = '';
  saveLocalState();
  statusMessage.value = 'Driver licence submitted for verification (status: pending).';
}

function reviewLicence(item, decision) {
  item.status = decision;
  if (item.userId === userId.value) {
    licenceStatus.value = decision;
    rejectionReason.value = decision === 'rejected' ? item.reason || 'Details could not be verified.' : '';
    saveLocalState();
  }
  statusMessage.value = `Licence #${item.id} (${item.driverName}) marked as ${decision}.`;
}

onMounted(() => {
  loadLocalState();
  loadDriverProfile();
});
</script>

<template>
  <section class="page">
    <header class="page-header">
      <h1>Driver Licence Verification</h1>
      <p class="subtitle">
        Submit your driver licence details and track your verification status before publishing rides.
      </p>
    </header>

    <p v-if="statusMessage" class="banner">{{ statusMessage }}</p>
    <p v-if="loading" class="muted">Loading driver profile...</p>

    <div class="card">
      <h2>Your Verification Status</h2>
      <p>
        Current status:
        <span :class="['status-pill', licenceStatus]">{{ licenceStatus }}</span>
      </p>

      <p v-if="licenceStatus === 'rejected' && rejectionReason" class="warn">
        Rejection reason: {{ rejectionReason }}
      </p>

      <p v-if="licenceStatus !== 'verified'" class="notice">
        Driver rides require a verified licence status before publishing to riders.
      </p>

      <form class="form-grid" @submit.prevent="submitLicence">
        <label>
          Driver Licence Number
          <input
            v-model="licenceForm.licenceNumber"
            type="text"
            required
            placeholder="e.g. BC-1234567"
          />
        </label>

        <label>
          Jurisdiction / Province
          <input
            v-model="licenceForm.provinceOrJurisdiction"
            type="text"
            required
            placeholder="BC"
          />
        </label>

        <label>
          Expiry Date
          <input v-model="licenceForm.expiryDate" type="date" required />
        </label>

        <button type="submit">Submit Licence for Verification</button>
      </form>
    </div>

    <!-- Admin Review Queue (shown when currentUser.role === 'admin') -->
    <div v-if="isAdmin" class="card">
      <h2>Admin Verification Queue</h2>
      <p class="muted">Approve or reject submitted driver licences.</p>

      <div v-for="item in pendingLicenceQueue" :key="item.id" class="queue-row">
        <div>
          <strong>{{ item.driverName }}</strong> · {{ item.licenceNumber }} (Expires: {{ item.expiryDate }})
          <div>Status: <strong>{{ item.status }}</strong></div>
        </div>

        <div class="actions">
          <input v-model="item.reason" type="text" placeholder="Optional rejection reason" />
          <button type="button" @click="reviewLicence(item, 'verified')">Approve</button>
          <button type="button" @click="reviewLicence(item, 'rejected')">Reject</button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.page { max-width: 820px; margin: 0 auto; padding: 1.5rem; }
.subtitle, .muted { color: #555; }
.banner { background: #eef6ff; border: 1px solid #bfdbfe; padding: 0.75rem 1rem; border-radius: 6px; margin-bottom: 1rem; }
.notice { background: #fefce8; border: 1px solid #fde047; padding: 0.6rem 0.85rem; border-radius: 6px; }
.warn { color: #9b1c1c; font-weight: 600; }
.card { border: 1px solid #ddd; border-radius: 8px; padding: 1.25rem; margin-bottom: 1rem; }
.form-grid { display: grid; gap: 0.85rem; max-width: 420px; margin-top: 1rem; }
.form-grid label { display: flex; flex-direction: column; gap: 0.3rem; font-weight: 500; }
.status-pill { display: inline-block; padding: 0.15rem 0.6rem; border-radius: 999px; font-weight: 700; text-transform: capitalize; background: #e5e7eb; }
.status-pill.pending { background: #fef3c7; color: #92400e; }
.status-pill.verified { background: #dcfce7; color: #166534; }
.status-pill.rejected { background: #fee2e2; color: #991b1b; }
.queue-row { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: 0.75rem 0; border-bottom: 1px solid #f0f0f0; }
.actions { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
</style>
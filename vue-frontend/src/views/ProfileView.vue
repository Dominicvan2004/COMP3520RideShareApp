<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';

import Avatar from '@/components/Avatar.vue';
import PageHeading from '@/components/PageHeading.vue';
import ToggleSwitch from '@/components/ToggleSwitch.vue';
import { getProfile } from '@/api/mockData';
import { useAuth } from '@/auth';
import { icons } from '@/theme';

// Figma frame "Profile" (1:6). Desktop: identity and stats on the left, settings on the right.
const { user, signOut } = useAuth();
const router = useRouter();
const profile = getProfile();

const name = computed(() => user.value?.full_name || profile.full_name);
const email = computed(() => user.value?.tru_email || profile.email);
const phone = computed(() => user.value?.phone || profile.phone);
// The sample portrait belongs to the sample profile; anyone else gets their initials.
const photo = computed(() => (name.value === profile.full_name ? profile.photo_url : null));

const options = computed(() => [
  { icon: icons.creditCard, title: 'Payment methods', sub: profile.payment },
  { icon: icons.carFrontBlue, title: 'Your vehicle', sub: `${profile.vehicle.vehicle} · ${profile.vehicle.vehicle_color} · ${profile.vehicle.plate}` },
  { icon: icons.shieldCheck, title: 'Help & safety', sub: 'Here for every journey' },
]);

function logOut() {
  signOut();
  router.replace({ name: 'login' });
}
</script>

<template>
  <div class="page">
    <PageHeading title="Your profile">
      <template #actions>
        <button type="button" class="settings" aria-label="Settings">
          <img :src="icons.settings" alt="" width="22" height="22" />
        </button>
      </template>
    </PageHeading>

    <div class="layout">
      <section class="summary" aria-label="Account summary">
        <div class="identity">
          <Avatar :name="name" :uri="photo" :size="80" />
          <h2 class="name">{{ name }}</h2>
          <p class="since">{{ profile.home }} · Member since {{ profile.member_since }}</p>
        </div>

        <dl class="stats light-card">
          <div class="stat">
            <dt>Rides taken</dt>
            <dd>{{ profile.rides_taken }}</dd>
          </div>
          <div class="stat">
            <dt>Your rating</dt>
            <dd>{{ profile.rating.toFixed(1) }}</dd>
          </div>
          <div class="stat">
            <dt>Rides shared</dt>
            <dd>{{ profile.rides_shared }}</dd>
          </div>
        </dl>
      </section>

      <div class="settings-column">
        <section class="section" aria-labelledby="personal-info">
          <div class="section-heading">
            <h3 id="personal-info">Personal info</h3>
            <button type="button" class="link">Edit</button>
          </div>
          <div class="contact panel">
            <div class="contact-row">
              <img :src="icons.mailSmall" alt="" width="17" height="17" />
              <span>{{ email }}</span>
              <img :src="icons.checkBlue" alt="Verified" width="14" height="14" />
            </div>
            <div class="divider" />
            <div class="contact-row">
              <img :src="icons.phoneSmall" alt="" width="17" height="17" />
              <span>{{ phone || 'Add a phone number' }}</span>
              <img v-if="phone" :src="icons.checkBlue" alt="Verified" width="14" height="14" />
            </div>
          </div>
        </section>

        <ul class="options">
          <li v-for="option in options" :key="option.title">
            <button type="button" class="option">
              <span class="option-symbol"><img :src="option.icon" alt="" width="18" height="18" /></span>
              <span class="option-text">
                <span class="option-title">{{ option.title }}</span>
                <span class="option-sub">{{ option.sub }}</span>
              </span>
              <img :src="icons.chevronRight" alt="" width="16" height="16" />
            </button>
          </li>
        </ul>

        <section class="location panel" aria-label="Location sharing">
          <div class="location-row">
            <div class="location-text">
              <span class="location-title">Location sharing</span>
              <span class="location-sub">Share your location when offering or requesting a ride.</span>
            </div>
            <ToggleSwitch v-model="profile.location_sharing" label="Location sharing" />
          </div>
          <div class="divider" />
          <div class="location-status">
            <span class="status-icon"><img :src="icons.mapPinSmallBlue" alt="" width="16" height="16" /></span>
            <p>
              {{
                profile.location_sharing
                  ? 'On — visible to passengers when you offer a ride and to drivers when you request pickup.'
                  : 'Off — drivers and passengers will not see where you are.'
              }}
            </p>
          </div>
        </section>

        <button type="button" class="log-out" @click="logOut">
          <img :src="icons.logOut" alt="" width="17" height="17" />
          Log out
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.settings {
  display: flex;
}

.layout {
  display: flex;
  flex-direction: column;
  gap: 17px;
  margin-top: 17px;
}

.summary {
  display: flex;
  flex-direction: column;
  gap: 17px;
}

.identity {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 0 4px;
}

.identity :deep(.avatar) {
  margin-bottom: 8px;
}

.name {
  margin: 0;
  font-size: 24px;
  font-weight: var(--weight-semibold);
}

.since {
  margin: 0;
  font-size: 11px;
  line-height: 1.4;
  color: var(--color-muted);
}

.stats {
  display: flex;
  gap: 12px;
  margin: 0;
  padding: 18px;
}

.stat {
  flex: 1;
  display: flex;
  flex-direction: column-reverse;
  align-items: center;
  gap: 4px;
}

.stat dd {
  margin: 0;
  font-size: 23px;
  font-weight: var(--weight-semibold);
}

.stat dt {
  font-size: 10px;
  line-height: 1.4;
  color: var(--color-card-muted);
}

.settings-column {
  display: flex;
  flex-direction: column;
  gap: 17px;
}

.section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.section-heading h3 {
  margin: 0;
  font-size: 14px;
  line-height: 1.4;
  font-weight: var(--weight-semibold);
}

.contact {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.contact-row {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  line-height: 1.4;
}

.contact-row span {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

.options {
  margin: 0;
  padding: 0;
  list-style: none;
}

.options li + li {
  border-top: 1px solid var(--color-border);
}

.option {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 3px 0;
  min-height: 50px;
  text-align: left;
}

.option-symbol {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  background: var(--color-surface);
}

.option-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
  line-height: 1.4;
}

.option-title {
  font-size: 13px;
  font-weight: var(--weight-medium);
}

.option-sub {
  font-size: 11px;
  color: var(--color-muted);
}

.location {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.location-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.location-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
  line-height: 1.4;
}

.location-title {
  font-size: 13px;
  font-weight: var(--weight-medium);
}

.location-sub {
  font-size: 11px;
  color: var(--color-muted);
}

.location-status {
  display: flex;
  align-items: center;
  gap: 10px;
}

.status-icon {
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  background: var(--color-surface);
}

.location-status p {
  margin: 0;
  font-size: 11px;
  line-height: 1.4;
  color: var(--color-muted);
}

.log-out {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--color-muted);
  align-self: flex-start;
}

.log-out:hover {
  color: var(--color-text);
}

@media (min-width: 900px) {
  .layout {
    display: grid;
    grid-template-columns: 340px minmax(0, 1fr);
    gap: 40px;
    align-items: start;
    margin-top: 32px;
  }

  .summary {
    position: sticky;
    top: calc(var(--top-nav-height) + 40px);
    padding: 28px 24px 24px;
    border-radius: var(--radius-lg);
    background: var(--color-surface);
  }

  .stats {
    padding: 16px 12px;
  }

  .settings-column {
    gap: 24px;
    max-width: 640px;
  }

  .option {
    min-height: 64px;
  }

  .contact-row,
  .option-sub,
  .location-sub,
  .location-status p {
    font-size: 13px;
  }

  .option-title,
  .location-title {
    font-size: 14px;
  }

  .section-heading h3 {
    font-size: 16px;
  }
}
</style>

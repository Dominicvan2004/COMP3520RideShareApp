<script setup>
import Avatar from './Avatar.vue';
import StatusBadge from './StatusBadge.vue';
import { icons } from '@/theme';

// "Confirmed booking" card from the Figma (Your bookings, Your trips):
// photo with a status pill on top, then a light details panel. The details are a slot
// so each page can fill in its own rows; `person` renders the driver/passenger row.
defineProps({
  photo: { type: String, required: true },
  status: { type: String, default: 'confirmed' },
  statusLabel: { type: String, default: 'Confirmed' },
  person: { type: Object, default: null }, // { name, photo, title, subtitle }
  horizontal: { type: Boolean, default: false },
});
</script>

<template>
  <article class="booking-card light-card" :class="{ horizontal }">
    <div class="photo-wrap">
      <img :src="photo" alt="" class="photo" />
      <StatusBadge
        class="badge"
        :status="status"
        :label="statusLabel"
        :icon="status === 'confirmed' ? icons.checkWhite : null"
      />
    </div>

    <div class="details">
      <slot name="top" />

      <div v-if="person" class="person">
        <Avatar :name="person.name" :uri="person.photo" :size="34" />
        <div class="person-text">
          <span class="person-title">{{ person.title }}</span>
          <span class="person-sub">{{ person.subtitle }}</span>
        </div>
      </div>

      <slot />
    </div>
  </article>
</template>

<style scoped>
.photo-wrap {
  position: relative;
  height: 116px;
}

.photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: var(--radius-lg);
}

.badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 6px 10px;
}

.details {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px;
}

.person {
  display: flex;
  align-items: center;
  gap: 10px;
}

.person-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  line-height: 1.4;
}

.person-title {
  font-size: 13px;
  font-weight: var(--weight-semibold);
}

.person-sub {
  font-size: 10px;
  color: var(--color-card-muted);
}

@media (min-width: 900px) {
  .horizontal {
    display: grid;
    grid-template-columns: minmax(240px, 40%) 1fr;
  }

  .horizontal .photo-wrap {
    height: auto;
    min-height: 100%;
  }

  .horizontal .details {
    padding: 24px;
  }
}
</style>

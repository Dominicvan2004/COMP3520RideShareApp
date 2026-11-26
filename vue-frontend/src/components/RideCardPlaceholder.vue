<script setup>
// Empty "Available ride" card (Figma 1:450) with grey blocks where the ride
// details go. Swap it for a real RideCard once rides come from the backend.
// The driver row has no portrait on purpose: users have no profile photo yet.
</script>

<template>
  <div class="card" aria-hidden="true">
    <div class="photo">
      <span class="seats bar" />
    </div>
    <div class="info">
      <div class="time-price">
        <span class="bar" style="width: 46%; height: 11px" />
        <span class="bar" style="width: 44px; height: 22px" />
      </div>
      <div class="locations">
        <div class="place">
          <span class="bar" style="width: 70%; height: 14px" />
          <span class="bar" style="width: 90%; height: 10px" />
        </div>
        <span class="arrow bar" />
        <div class="place">
          <span class="bar" style="width: 70%; height: 14px" />
          <span class="bar" style="width: 90%; height: 10px" />
        </div>
      </div>
      <div class="divider" />
      <div class="driver">
        <span class="bar" style="width: 38%; height: 12px" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: var(--radius-lg);
  background: var(--color-card);
}

.photo {
  position: relative;
  height: 85px;
  border-radius: var(--radius-lg);
  background: var(--color-card-divider);
}

.seats {
  position: absolute;
  top: 12px;
  left: 12px;
  width: 84px;
  height: 27px;
  border-radius: var(--radius-pill);
  background: var(--color-white);
}

.info {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px;
}

.time-price {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.locations {
  display: flex;
  align-items: center;
  gap: 8px;
}

.place {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.arrow {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

.divider {
  height: 1px;
  background: var(--color-card-divider);
}

.driver {
  display: flex;
  align-items: center;
  min-height: 30px;
}

.bar {
  display: block;
  border-radius: 6px;
  background: var(--color-card-divider);
  animation: pulse 1.6s ease-in-out infinite;
}

.seats.bar {
  background: var(--color-white);
}

@keyframes pulse {
  50% {
    opacity: 0.55;
  }
}

@media (prefers-reduced-motion: reduce) {
  .bar {
    animation: none;
  }
}
</style>

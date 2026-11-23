<script setup>
// Shell for Login and Create account. Phone: the Figma's single column.
// Desktop: the destination photo fills the left half and the form sits on the right.
defineProps({
  photo: { type: String, required: true },
  tagline: { type: String, default: '' },
});
</script>

<template>
  <div class="auth">
    <aside class="side" aria-hidden="true">
      <img :src="photo" alt="" class="side-photo" />
      <div class="side-overlay">
        <span class="side-wordmark">TRU Rideshare</span>
        <p v-if="tagline" class="side-tagline">{{ tagline }}</p>
      </div>
    </aside>
    <div class="form-column">
      <div class="form-inner">
        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth {
  min-height: 100vh;
  min-height: 100dvh;
}

.side {
  display: none;
}

.form-inner {
  max-width: 480px;
  margin: 0 auto;
  padding: max(env(safe-area-inset-top), 12px) 24px 24px;
}

@media (min-width: 900px) {
  .auth {
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(440px, 1fr);
  }

  .side {
    display: block;
    position: sticky;
    top: 0;
    height: 100vh;
    padding: 16px;
  }

  .side-photo {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 28px;
  }

  .side-overlay {
    position: absolute;
    inset: 16px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 36px;
    border-radius: 28px;
    background: linear-gradient(180deg, rgba(16, 17, 20, 0.55) 0%, rgba(16, 17, 20, 0) 35%, rgba(16, 17, 20, 0) 55%, rgba(16, 17, 20, 0.75) 100%);
  }

  .side-wordmark {
    font-size: 25px;
    font-weight: var(--weight-bold);
  }

  .side-tagline {
    margin: 0;
    max-width: 420px;
    font-size: 30px;
    line-height: 1.15;
    font-weight: var(--weight-semibold);
  }

  .form-column {
    display: flex;
    align-items: center;
  }

  .form-inner {
    width: 100%;
    max-width: 440px;
    padding: 48px 32px;
  }

  /* Pieces of the phone layout that the side photo replaces on desktop. */
  .form-inner :deep(.phone-only) {
    display: none;
  }
}
</style>

<script setup>
import { onBeforeUnmount, onMounted } from 'vue';

// "Unsaved progress" sheet from the Figma (Booking Notifications frame): a light card
// with a red close button, a muted "leave" action and a blue "confirm" action.
defineProps({
  title: { type: String, required: true },
  message: { type: String, required: true },
  cancelLabel: { type: String, required: true },
  confirmLabel: { type: String, required: true },
});
const emit = defineEmits(['cancel', 'confirm', 'close']);

const onKey = (e) => e.key === 'Escape' && emit('close');
onMounted(() => window.addEventListener('keydown', onKey));
onBeforeUnmount(() => window.removeEventListener('keydown', onKey));
</script>

<template>
  <Teleport to="body">
    <div class="backdrop" @click.self="emit('close')">
      <div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dialog-title" aria-describedby="dialog-message">
        <button type="button" class="close" aria-label="Close" @click="emit('close')">X</button>
        <h2 id="dialog-title" class="title">{{ title }}</h2>
        <p id="dialog-message" class="message">{{ message }}</p>
        <div class="actions">
          <button type="button" class="pill leave" @click="emit('cancel')">{{ cancelLabel }}</button>
          <button type="button" class="pill confirm" @click="emit('confirm')">
            <slot name="confirm-icon" />
            {{ confirmLabel }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 48px 0 0;
  background: rgba(0, 0, 0, 0.55);
}

.dialog {
  position: relative;
  width: 100%;
  max-width: 460px;
  padding: 16px;
  border-radius: var(--radius-lg);
  background: var(--color-card);
  color: var(--color-card-text);
}

.close {
  position: absolute;
  top: 4px;
  right: 20px;
  width: 27px;
  height: 26px;
  border-radius: var(--radius-pill);
  background: var(--color-danger);
  color: var(--color-white);
  font-size: 10px;
  font-weight: var(--weight-semibold);
}

.title {
  margin: 0 40px 3px 0;
  font-size: 13px;
  font-weight: var(--weight-medium);
  color: #020202;
}

.message {
  margin: 0;
  font-size: 11px;
  line-height: 1.4;
  color: var(--color-muted);
}

.actions {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-top: 18px;
  padding: 0 15px 8px;
}

.pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 10px;
  border-radius: var(--radius-pill);
  font-size: 10px;
  font-weight: var(--weight-semibold);
  color: var(--color-white);
}

.leave {
  background: var(--color-danger-muted);
}

.confirm {
  background: var(--color-primary);
}

@media (min-width: 900px) {
  .backdrop {
    align-items: center;
    padding: 0;
  }

  .dialog {
    padding: 24px;
  }

  .title {
    font-size: 16px;
  }

  .message {
    font-size: 13px;
  }

  .pill {
    padding: 9px 16px;
    font-size: 12px;
  }
}
</style>

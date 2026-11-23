<script setup>
import { useId } from 'vue';

// Labelled input with a leading icon. Extra attributes (type, placeholder,
// autocomplete...) go to the <input>. Use the #trailing slot for a button on the right.
defineOptions({ inheritAttrs: false });
defineProps({
  label: { type: String, required: true },
  icon: { type: String, default: null },
});
const model = defineModel({ type: String, default: '' });
const id = useId();
</script>

<template>
  <div class="field">
    <label class="field-label" :for="id">{{ label }}</label>
    <div class="input">
      <img v-if="icon" :src="icon" alt="" class="input-icon" />
      <input :id="id" v-model="model" class="input-text" v-bind="$attrs" />
      <slot name="trailing" />
    </div>
  </div>
</template>

<style scoped>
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

.input {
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
  width: 18px;
  height: 18px;
}

.input-text {
  flex: 1;
  min-width: 0;
  font-size: 14px;
  color: var(--color-text);
  background: transparent;
  border: none;
  outline: none;
  padding: 0;
}

.input-text::placeholder {
  color: var(--color-muted);
}
</style>

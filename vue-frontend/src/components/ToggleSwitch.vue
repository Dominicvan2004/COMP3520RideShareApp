<script setup>
// 44×24 switch from the Figma ("Toggle"), as a real checkbox.
defineProps({ label: { type: String, required: true } });
const on = defineModel({ type: Boolean, default: false });
</script>

<template>
  <label class="toggle">
    <input v-model="on" type="checkbox" role="switch" :aria-label="label" />
    <span class="track"><span class="knob" /></span>
  </label>
</template>

<style scoped>
.toggle {
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  cursor: pointer;
}

input {
  position: absolute;
  inset: 0;
  opacity: 0;
  margin: 0;
  cursor: pointer;
}

.track {
  width: 44px;
  height: 24px;
  border-radius: 12px;
  background: var(--color-border);
  position: relative;
  transition: background 0.2s;
}

.knob {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--color-white);
  transition: transform 0.2s;
}

input:checked + .track {
  background: var(--color-primary);
}

input:checked + .track .knob {
  transform: translateX(20px);
}

input:focus-visible + .track {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
</style>

<script setup>
import { ref } from 'vue';

import FormField from '@/components/FormField.vue';
import PrimaryButton from '@/components/PrimaryButton.vue';
import AuthLayout from '@/layouts/AuthLayout.vue';
import { describe, logIn as requestLogIn } from '@/api/backend';
import { icons, loginPhoto } from '@/theme';

// Figma frame "Login" (1:584)

const email = ref('');
const password = ref('');
const showPassword = ref(false);
const error = ref('');
const result = ref(null); // last backend response, shown under the form
const loading = ref(false);

async function logIn() {
  if (!email.value.trim() || !password.value) {
    error.value = 'Enter your email and password.';
    return;
  }
  error.value = '';
  loading.value = true;
  // GET /login/{tru_email}/{password}. Nothing is stored: the response is only shown.
  result.value = await requestLogIn(email.value.trim(), password.value);
  loading.value = false;
}
</script>

<template>
  <AuthLayout :photo="loginPhoto" tagline="Shared rides across Kamloops and beyond, for the TRU community.">
    <form class="content" novalidate @submit.prevent="logIn">
      <p class="wordmark phone-only">TRU Rideshare</p>

      <img :src="loginPhoto" alt="" class="photo phone-only" />

      <div class="welcome">
        <h1 class="title">Good company.<br />Great journeys.</h1>
        <p class="subtitle">Log in and find your next shared ride.</p>
      </div>

      <div class="form">
        <FormField
          v-model="email"
          label="Email address"
          :icon="icons.mail"
          type="email"
          placeholder="you@mytru.ca"
          autocomplete="email"
          autocapitalize="none"
          spellcheck="false"
        />
        <FormField
          v-model="password"
          label="Password"
          :icon="icons.lock"
          :type="showPassword ? 'text' : 'password'"
          placeholder="Password"
          autocomplete="current-password"
        >
          <template #trailing>
            <button
              type="button"
              class="icon-button"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
              :aria-pressed="showPassword"
              @click="showPassword = !showPassword"
            >
              <img :src="icons.eyeOff" alt="" class="input-icon" />
            </button>
          </template>
        </FormField>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <p v-if="result" class="result" :class="{ ok: result.ok }" role="status">{{ describe(result) }}</p>
        <button type="button" class="forgot">Forgot password?</button>
      </div>

      <div class="actions">
        <PrimaryButton type="submit" :title="loading ? 'Logging in…' : 'Log in'" :icon="icons.arrowRight" :disabled="loading" />
        <p class="divider-text">or continue with</p>
        <PrimaryButton title="Continue with Google" variant="secondary" />
      </div>

      <p class="footer">
        New to the app?
        <RouterLink :to="{ name: 'create-account' }" class="footer-link">Create account</RouterLink>
      </p>
    </form>
  </AuthLayout>
</template>

<style scoped>
.content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.wordmark {
  margin: 0;
  font-size: 25px;
  font-weight: var(--weight-bold);
}

.photo {
  width: 100%;
  height: 222px;
  object-fit: cover;
  border-radius: var(--radius-lg);
}

.welcome {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.title {
  margin: 0;
  font-size: 34px;
  line-height: 38px;
  font-weight: var(--weight-semibold);
}

.subtitle {
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  color: var(--color-muted);
}

.form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.icon-button {
  display: flex;
}

.input-icon {
  width: 18px;
  height: 18px;
}

.error {
  margin: 0;
  font-size: 12px;
  color: var(--status-cancelled-bg);
}

.result {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  word-break: break-word;
  color: var(--status-cancelled-bg);
}

.result.ok {
  color: var(--color-primary);
}

.forgot {
  align-self: flex-end;
  font-size: 12px;
  font-weight: var(--weight-medium);
  color: var(--color-primary);
}

.actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.divider-text {
  margin: 0;
  font-size: 12px;
  color: var(--color-muted);
  text-align: center;
}

.footer {
  margin: 0;
  font-size: 13px;
  color: var(--color-muted);
  text-align: center;
}

.footer-link {
  font-weight: var(--weight-semibold);
  color: var(--color-primary);
}
</style>

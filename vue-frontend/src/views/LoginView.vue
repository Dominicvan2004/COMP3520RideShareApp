<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';

import FormField from '@/components/FormField.vue';
import PrimaryButton from '@/components/PrimaryButton.vue';
import AuthLayout from '@/layouts/AuthLayout.vue';
import { logIn as requestLogIn } from '@/api/backend';
import { setCurrentUser } from '@/session';
import { icons, loginPhoto } from '@/theme';

// Figma frame "Login" (1:584)

const email = ref('');
const password = ref('');
const showPassword = ref(false);
const error = ref('');
const loading = ref(false);
const router = useRouter();

async function logIn() {
  if (!email.value.trim() || !password.value) {
    error.value = 'Enter your email and password.';
    return;
  }
  error.value = '';
  loading.value = true;
  // GET /login/{tru_email}/{password}. A match is remembered as the logged-in user.
  const result = await requestLogIn(email.value.trim(), password.value);
  loading.value = false;
  if (result.ok) {
    setCurrentUser(result.data);
    router.push({ name: 'explore' });
  } else if (result.status === 0) {
    error.value = "Couldn't reach the server. Check that the backend is running.";
  } else {
    // The backend answers a wrong email or password with a server error, not a 401.
    error.value = 'That email and password don\'t match an account.';
  }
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

<script setup>
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import FormField from '@/components/FormField.vue';
import PageHeading from '@/components/PageHeading.vue';
import PrimaryButton from '@/components/PrimaryButton.vue';
import SegmentedControl from '@/components/SegmentedControl.vue';
import AuthLayout from '@/layouts/AuthLayout.vue';
import { errorMessage, signUp } from '@/api/backend';
import { setCurrentUser } from '@/session';
import { createAccountPhoto, icons } from '@/theme';

// Figma frame "Create account" (1:521)

const fullName = ref('');
const email = ref('');
const phone = ref('');
const password = ref('');
const role = ref('passenger');
const ROLES = [
  { value: 'passenger', label: 'Passenger' },
  { value: 'driver', label: 'Driver' },
];
const showPassword = ref(false);
const agreed = ref(false);
const submitted = ref(false);
const serverError = ref(''); // why the backend refused the signup, e.g. the email is taken
const loading = ref(false);
const router = useRouter();

// The backend stores 10 or 11 digits, so "+1 (250) 555-0100" is sent as 12505550100
const phoneDigits = computed(() => phone.value.replace(/\D/g, ''));
const passwordOk = computed(() => password.value.length >= 8 && password.value.length <= 15 && /\d/.test(password.value));
const errors = computed(() => {
  const list = [];
  if (!fullName.value.trim()) {
    list.push('Enter your full name.');
  } else if (fullName.value.trim().length > 50) {
    list.push('Your name can be at most 50 characters.');
  }
  if (!/^\S+@\S+\.\S+$/.test(email.value.trim())) {
    list.push('Enter a valid email address.');
  }
  if (!/^\d{10,11}$/.test(phoneDigits.value)) {
    list.push('Enter a phone number with 10 or 11 digits.');
  }
  if (!passwordOk.value) {
    list.push('Your password needs 8 to 15 characters, including a number.');
  }
  if (!agreed.value) {
    list.push('Agree to the Terms of service and Privacy policy to continue.');
  }
  return list;
});

async function submit() {
  submitted.value = true;
  serverError.value = '';
  if (errors.value.length) {
    return;
  }
  loading.value = true;
  // POST /add creates the user and returns it, so they're logged in straight away
  const result = await signUp({
    full_name: fullName.value.trim(),
    tru_email: email.value.trim(),
    password: password.value,
    phone_number: phoneDigits.value,
    role: role.value,
  });
  loading.value = false;
  if (result.ok && result.data && result.data.user_id != null) {
    setCurrentUser(result.data);
    router.push({ name: 'explore' });
  } else {
    serverError.value = errorMessage(result, "We couldn't create your account. Please try again.");
  }
}
</script>

<template>
  <AuthLayout :photo="createAccountPhoto" tagline="Better roads, together.">
    <form class="content" novalidate @submit.prevent="submit">
      <PageHeading title="Join the journey." subtitle="One account. More ways to get there." :back="{ name: 'login' }" />

      <div class="welcome-image phone-only">
        <img :src="createAccountPhoto" alt="" class="photo" />
        <span class="community-badge">
          <img :src="icons.users" alt="" width="14" height="14" />
          Better roads, together.
        </span>
      </div>

      <div class="form">
        <FormField v-model="fullName" label="Full name" :icon="icons.userRound" placeholder="Bob John" autocomplete="name" />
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
        <FormField v-model="phone" label="Phone number" :icon="icons.phone" type="tel" placeholder="250 555 0100" autocomplete="tel" />
        <FormField
          v-model="password"
          label="Password"
          :icon="icons.lock"
          :type="showPassword ? 'text' : 'password'"
          placeholder="Password"
          autocomplete="new-password"
        >
          <template #trailing>
            <button
              type="button"
              class="icon-button"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
              :aria-pressed="showPassword"
              @click="showPassword = !showPassword"
            >
              <img :src="icons.eyeOff" alt="" width="18" height="18" />
            </button>
          </template>
        </FormField>
        <p class="hint" :class="{ ok: passwordOk }">8 to 15 characters, including a number.</p>
        <SegmentedControl v-model="role" :options="ROLES" label="Account type" />
      </div>

      <label class="terms">
        <input v-model="agreed" type="checkbox" class="checkbox-input" />
        <span class="checkbox" aria-hidden="true">
          <img v-if="agreed" :src="icons.check" alt="" width="13" height="13" />
        </span>
        <span>
          I agree to the <a href="#" class="terms-link" @click.prevent>Terms of service</a> and
          <a href="#" class="terms-link" @click.prevent>Privacy policy.</a>
        </span>
      </label>

      <ul v-if="submitted && errors.length" class="errors" role="alert">
        <li v-for="e in errors" :key="e">{{ e }}</li>
      </ul>

      <p v-if="serverError" class="result" role="alert">{{ serverError }}</p>

      <PrimaryButton type="submit" :title="loading ? 'Creating account…' : 'Create account'" :icon="icons.arrowRight" :disabled="loading" />

      <p class="footer">
        Already riding with us?
        <RouterLink :to="{ name: 'login' }" class="footer-link">Log in</RouterLink>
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

.welcome-image {
  position: relative;
  height: 116px;
}

.photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: var(--radius-lg);
}

.community-badge {
  position: absolute;
  left: 12px;
  top: 72px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 11px;
  border-radius: var(--radius-pill);
  background: var(--color-white);
  color: var(--color-card-text);
  font-size: 11px;
  font-weight: var(--weight-semibold);
}

.form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.icon-button {
  display: flex;
}

.hint {
  margin: 0;
  font-size: 11px;
  line-height: 1.4;
  color: var(--color-muted);
}

.hint.ok {
  color: var(--color-primary);
}

.terms {
  position: relative;
  display: flex;
  gap: 10px;
  align-items: flex-start;
  font-size: 11px;
  line-height: 1.5;
  color: var(--color-muted);
  cursor: pointer;
}

.checkbox-input {
  position: absolute;
  opacity: 0;
  width: 18px;
  height: 18px;
  margin: 0;
}

.checkbox {
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 5px;
  border: 1px solid var(--color-border);
  background: var(--color-surface);
}

.checkbox-input:checked + .checkbox {
  background: var(--color-primary);
  border-color: var(--color-primary);
}

.checkbox-input:focus-visible + .checkbox {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.terms-link {
  color: var(--color-text);
}

.errors {
  margin: 0;
  padding-left: 18px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--status-cancelled-bg);
}

.result {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  word-break: break-word;
  color: var(--status-cancelled-bg);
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

import { computed, readonly, ref } from 'vue';

// Local session only: there is no backend yet, so any email and password logs you in.
// It lives in memory, so reloading the page logs you out.
const user = ref(null);
const isSignedIn = computed(() => user.value != null);

function nameFromEmail(email) {
  return email
    .trim()
    .split('@')[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(' ');
}

export function useAuth() {
  return {
    user: readonly(user),
    isSignedIn,
    signIn: async (email) => {
      user.value = { full_name: nameFromEmail(email) || 'Rider', tru_email: email.trim() };
    },
    createAccount: async ({ fullName, email, phone }) => {
      user.value = { full_name: fullName.trim(), tru_email: email.trim(), phone: phone.trim() };
    },
    signOut: () => {
      user.value = null;
    },
  };
}

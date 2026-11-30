import { ref } from 'vue';

// The logged-in user, kept in localStorage so a page refresh keeps you signed in.
// Only the user's public fields are stored: never the password or picture bytes.
const KEY = 'tru-rideshare-user';

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export const currentUser = ref(load());

export function setCurrentUser(user) {
  if (!user || typeof user !== 'object') {
    currentUser.value = null;
  } else {
    // eslint-disable-next-line no-unused-vars
    const { password, pfp, ...rest } = user;
    currentUser.value = rest;
  }
  try {
    if (currentUser.value) localStorage.setItem(KEY, JSON.stringify(currentUser.value));
    else localStorage.removeItem(KEY);
  } catch {
    // storage blocked: the user just stays signed in until the tab closes
  }
}

export function logOut() {
  setCurrentUser(null);
}

import { mockDelay, request, USE_MOCK } from './client';
import { users } from './mockData';

function publicUser({ password, ...user }) {
  return user;
}

// Backend: GET /login/{email}/{password}
export async function login(email, password) {
  if (!USE_MOCK) {
    return request(`/login/${encodeURIComponent(email)}/${encodeURIComponent(password)}`);
  }
  const user = users.find((u) => u.tru_email.toLowerCase() === email.trim().toLowerCase());
  // Mock mode accepts any password for a known email, and logs in as Bob otherwise,
  // so the app can be clicked through without typing real credentials.
  return mockDelay(publicUser(user ?? users[0]));
}

// Backend: POST /add
export async function signup({ full_name, tru_email, phone_number, password }) {
  // The backend's User model wants 10-11 digit phone numbers, so strip "+", spaces and brackets.
  const body = { full_name, tru_email, phone_number: phone_number.replace(/\D/g, ''), password, role: 'passenger' };
  if (!USE_MOCK) {
    return request('/add', { method: 'POST', body: JSON.stringify(body) });
  }
  const user = { user_id: users.length + 1, ...body };
  users.push(user);
  return mockDelay(publicUser(user));
}

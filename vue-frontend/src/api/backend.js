// Calls to the FastAPI backend (backend/main.py). No auth, sessions or tokens here:
// each function sends one request and returns { ok, status, data }.
// Requests go to /api on the Vite dev server, which forwards them to the backend
// at VITE_API_URL (see vite.config.js), so the backend needs no CORS setup.
const API_URL = '/api';

async function request(path, options = {}) {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    });
    const text = await res.text();
    let data = text;
    try {
      data = JSON.parse(text);
    } catch {
      // not JSON, keep the raw text
    }
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, data: `Request failed (${err.message}).` };
  }
}

// POST /add  body: User (user_id is optional, SQLite assigns it)
export function signUp({ full_name, tru_email, password, phone_number, role }) {
  return request('/add', {
    method: 'POST',
    body: JSON.stringify({ full_name, tru_email, password, phone_number, role }),
  });
}

// GET /login/{tru_email}/{password}  returns the User, or a server error if no match
export function logIn(tru_email, password) {
  return request(`/login/${encodeURIComponent(tru_email)}/${encodeURIComponent(password)}`);
}

// Turns a result into one line to show on the page.
export function describe({ ok, status, data }) {
  const body = typeof data === 'string' ? data : JSON.stringify(data);
  return `${ok ? 'Success' : 'Failed'}${status ? ` (${status})` : ''}: ${body || 'no response body'}`;
}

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

// GET /users/{id}/profile  returns { user, vehicle, stats }
export function getProfile(userId) {
  return request(`/users/${userId}/profile`);
}

// PUT /users/{id}/profile  body: { tru_email, phone_number, role, vehicle? }
// vehicle: { make, model, year, license_plate, seats_capacity }, required for drivers.
export function updateProfile(userId, body) {
  return request(`/users/${userId}/profile`, { method: 'PUT', body: JSON.stringify(body) });
}

// POST /post_ride  body: { driver_id, origin, destination, departure_time, available_seats, price_per_seat }
// departure_time is "YYYY-MM-DD HH:MM". The backend picks the driver's vehicle and returns the new ride.
export function postRide(body) {
  return request('/post_ride', { method: 'POST', body: JSON.stringify(body) });
}

// GET /get_rides  returns every ride with seats_left, driver { user_id, full_name, has_pfp, rating }
// and vehicle { make, model, year, seats_capacity }
export function getRides() {
  return request('/get_rides');
}

// POST /book_ride  body: { ride_id, passenger_id, seats_booked }. Passengers only.
// Returns the new booking (booking_status "confirmed").
export function bookRide({ ride_id, passenger_id, seats_booked }) {
  return request('/book_ride', { method: 'POST', body: JSON.stringify({ ride_id, passenger_id, seats_booked }) });
}

// GET /users/{id}/bookings  returns the passenger's bookings:
// { booking_id, ride_id, passenger_id, seats_booked, booking_status, ride } (ride = one /get_rides item)
export function getBookings(userId) {
  return request(`/users/${userId}/bookings`);
}

// GET /users/{id}/trips  returns the rides a driver posted: /get_rides items plus
// seats_booked and passengers [{ booking_id, full_name, seats_booked }]
export function getTrips(userId) {
  return request(`/users/${userId}/trips`);
}

// POST /bookings/{id}/cancel  body: { passenger_id }. Sets booking_status to "cancelled".
export function cancelBooking(bookingId, passengerId) {
  return request(`/bookings/${bookingId}/cancel`, { method: 'POST', body: JSON.stringify({ passenger_id: passengerId }) });
}

// Profile picture, stored as bytes in users.pfp.
export function profilePictureUrl(userId, version = '') {
  return `${API_URL}/users/${userId}/pfp${version ? `?v=${version}` : ''}`;
}

// PUT /users/{id}/pfp  body: { image: base64 }
export function uploadProfilePicture(userId, base64) {
  return request(`/users/${userId}/pfp`, { method: 'PUT', body: JSON.stringify({ image: base64 }) });
}

// DELETE /users/{id}/pfp
export function removeProfilePicture(userId) {
  return request(`/users/${userId}/pfp`, { method: 'DELETE' });
}

// The backend's error message ({ detail }) when there is one, otherwise the fallback.
export function errorMessage({ status, data }, fallback) {
  if (status === 0) return "Couldn't reach the server. Check that the backend is running.";
  const detail = data && data.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail) && detail[0]?.msg) return detail[0].msg;
  return fallback;
}

// Turns a result into one line to show on the page.
export function describe({ ok, status, data }) {
  const body = typeof data === 'string' ? data : JSON.stringify(data);
  return `${ok ? 'Success' : 'Failed'}${status ? ` (${status})` : ''}: ${body || 'no response body'}`;
}

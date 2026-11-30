// Helpers for showing and filtering rides from GET /get_rides.
// departure_time is stored as "YYYY-MM-DD HH:MM" in the driver's local time.

export function parseDeparture(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(value || '');
  if (!match) return null;
  const [, y, m, d, h, min] = match.map(Number);
  return new Date(y, m - 1, d, h, min);
}

// "2026-11-30" for a Date, in local time (the same format as <input type="date">).
export function toDateValue(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// "Today, Nov 30 · 09:30" or "Friday, Oct 12 · 09:30"
export function formatDeparture(value, now = new Date()) {
  const date = parseDeparture(value);
  if (!date) return value || '';
  const time = value.slice(11, 16);
  const monthDay = date.toLocaleDateString('en-CA', { month: 'short', day: 'numeric' });
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  let day;
  if (toDateValue(date) === toDateValue(now)) day = `Today, ${monthDay}`;
  else if (toDateValue(date) === toDateValue(tomorrow)) day = `Tomorrow, ${monthDay}`;
  else day = `${date.toLocaleDateString('en-CA', { weekday: 'long' })}, ${monthDay}`;
  return `${day} · ${time}`;
}

// $36, $6.50
export function formatPrice(value) {
  const n = Number(value) || 0;
  return Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`;
}

// "Old Main, Campus Dr" -> { name: "Old Main", detail: "Campus Dr" } (the card's two lines).
export function splitPlace(value) {
  const text = (value || '').trim();
  const comma = text.indexOf(',');
  if (comma === -1) return { name: text, detail: '' };
  return { name: text.slice(0, comma).trim(), detail: text.slice(comma + 1).trim() };
}

// Rides to show on Explore: upcoming, with enough free seats, matching the search text
// (a case-insensitive "contains" on origin and destination), on the chosen date (if any)
// and at or under the max price (if any). Sorted soonest first, or cheapest first.
export function filterRides(rides, { origin = '', destination = '', date = '', passengers = 1, maxPrice = null, sort = 'soonest' } = {}, now = new Date()) {
  const from = origin.trim().toLowerCase();
  const to = destination.trim().toLowerCase();
  const list = rides.filter((ride) => {
    const departs = parseDeparture(ride.departure_time);
    if (!departs || departs < now) return false;
    if ((ride.seats_left ?? ride.available_seats) < passengers) return false;
    if (from && !ride.origin.toLowerCase().includes(from)) return false;
    if (to && !ride.destination.toLowerCase().includes(to)) return false;
    if (date && toDateValue(departs) !== date) return false;
    if (maxPrice != null && ride.price_per_seat > maxPrice) return false;
    return true;
  });
  const byTime = (a, b) => a.departure_time.localeCompare(b.departure_time);
  return list.sort(sort === 'cheapest' ? (a, b) => a.price_per_seat - b.price_per_seat || byTime(a, b) : byTime);
}

// Display helpers shared by the ride and booking screens.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function sameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

// "Today, Oct 4", "Tomorrow, Oct 5" or "Friday, Oct 12"
export function formatDay(date, now = new Date()) {
  const d = new Date(date);
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  let prefix = DAYS[d.getDay()];
  if (sameDay(d, now)) prefix = 'Today';
  else if (sameDay(d, tomorrow)) prefix = 'Tomorrow';
  return `${prefix}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

// "09:30"
export function formatTime(date) {
  const d = new Date(date);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

// "Friday, Oct 12 · 09:30 – 15:45"
export function formatRideTimes(departure, arrival) {
  const times = arrival ? `${formatTime(departure)} – ${formatTime(arrival)}` : formatTime(departure);
  return `${formatDay(departure)} · ${times}`;
}

// 36 -> "$36", 8.5 -> "$8.50"
export function formatPrice(amount) {
  const n = Number(amount);
  return Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`;
}

export function seatsLeftLabel(seats) {
  return seats === 1 ? '1 seat left' : `${seats} seats left`;
}

export function greeting(now = new Date()) {
  const h = now.getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

// "Today, Oct 4 · 09:30"
export function formatDeparture(date) {
  return `${formatDay(date)} · ${formatTime(date)}`;
}

// 135 minutes -> "2h 15m"
export function formatDuration(departure, arrival) {
  if (!arrival) return '';
  const mins = Math.round((new Date(arrival) - new Date(departure)) / 60000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (!h) return `${m}m`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function seatsLabel(seats) {
  return seats === 1 ? '1 seat' : `${seats} seats`;
}

export function firstName(fullName = '') {
  return fullName.trim().split(' ')[0] ?? '';
}

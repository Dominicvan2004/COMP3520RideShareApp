import { parseDeparture } from '@/utils/rides';

// Helpers for the Bookings page (GET /users/{id}/bookings and /users/{id}/trips).

// A ride is past once its departure time has gone by.
export function hasDeparted(ride, now = new Date()) {
  const departs = parseDeparture(ride?.departure_time);
  return !!departs && departs < now;
}

export function isCancelled(booking) {
  return (booking.booking_status || '').toLowerCase() === 'cancelled';
}

// The badge on a card: cancelled bookings say so, rides that left are "completed",
// the rest are "confirmed" (the only other status the backend sets).
export function bookingStatus(booking, now = new Date()) {
  if (isCancelled(booking)) return 'cancelled';
  return hasDeparted(booking.ride, now) ? 'completed' : 'confirmed';
}

// Upcoming: not cancelled and not departed, soonest first.
// Past: departed or cancelled, most recent first.
export function splitBookings(bookings, now = new Date()) {
  const upcoming = [];
  const past = [];
  for (const booking of bookings) {
    if (isCancelled(booking) || hasDeparted(booking.ride, now)) past.push(booking);
    else upcoming.push(booking);
  }
  const byTime = (a, b) => a.ride.departure_time.localeCompare(b.ride.departure_time);
  upcoming.sort(byTime);
  past.sort((a, b) => byTime(b, a));
  return { upcoming, past };
}

// Same split for a driver's trips (rides have no status, only a departure time).
export function splitTrips(trips, now = new Date()) {
  const byTime = (a, b) => a.departure_time.localeCompare(b.departure_time);
  return {
    upcoming: trips.filter((trip) => !hasDeparted(trip, now)).sort(byTime),
    past: trips.filter((trip) => hasDeparted(trip, now)).sort((a, b) => byTime(b, a)),
  };
}

export function seatsText(n) {
  return n === 1 ? '1 seat' : `${n} seats`;
}

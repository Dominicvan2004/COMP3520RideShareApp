import { parseDeparture } from '@/utils/rides';

// Helpers for the Bookings page

// A ride is past once its departure time has gone by
export function hasDeparted(ride, now = new Date()) {
  const departs = parseDeparture(ride?.departure_time);
  return !!departs && departs < now;
}

export function isCancelled(booking) {
  return (booking.booking_status || '').toLowerCase() === 'cancelled';
}

// Card badge: cancelled, completed (ride left) or confirmed
export function bookingStatus(booking, now = new Date()) {
  if (isCancelled(booking)) {
    return 'cancelled';
  }
  return hasDeparted(booking.ride, now) ? 'completed' : 'confirmed';
}

// Upcoming (soonest first) and past or cancelled (most recent first) bookings
export function splitBookings(bookings, now = new Date()) {
  const upcoming = [];
  const past = [];
  for (const booking of bookings) {
    if (isCancelled(booking) || hasDeparted(booking.ride, now)) {
      past.push(booking);
    } else {
      upcoming.push(booking);
    }
  }
  const byTime = (a, b) => a.ride.departure_time.localeCompare(b.ride.departure_time);
  upcoming.sort(byTime);
  past.sort((a, b) => byTime(b, a));
  return { upcoming, past };
}

// Same split for a driver's trips, by departure time only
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

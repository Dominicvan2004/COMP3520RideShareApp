// Sample data so every page has something to show while there is no backend.
// It is reactive and lives in memory: booking a ride or publishing one updates the
// other pages until you reload. Replace these functions with real API calls later.
import { reactive } from 'vue';

import { createAccountPhoto, loginPhoto, photos, portraits } from '@/theme';

function daysFromNow(days, hours, minutes) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
}

const DRIVERS = {
  lila: {
    full_name: 'Lila Fry',
    photo_url: portraits.lila,
    rating: 4.9,
    verified: true,
    rides_count: 128,
    vehicle: 'Toyota Prius',
    vehicle_color: 'Silver',
    plate: '8ABC123',
  },
  leslie: {
    full_name: 'Leslie Chow',
    photo_url: portraits.leslie,
    rating: 2.1,
    verified: false,
    rides_count: 12,
    vehicle: 'Mazda 3',
    vehicle_color: 'Red',
    plate: 'KL4 22P',
  },
  priya: {
    full_name: 'Priya Natt',
    photo_url: null,
    rating: 4.7,
    verified: true,
    rides_count: 41,
    vehicle: 'Subaru Outback',
    vehicle_color: 'Blue',
    plate: 'SP0 W12',
  },
  mark: {
    full_name: 'Mark Monom',
    photo_url: portraits.mark,
    rating: 4.9,
    verified: true,
    rides_count: 7,
    vehicle: 'Honda Civic',
    vehicle_color: 'Gray',
    plate: 'XL1 19D',
  },
};

// Ride preferences a driver can set. Keys are used on rides; icons live in theme.js.
export const PREFERENCES = {
  smallBag: 'Small bag',
  noSmoking: 'No smoking',
  quiet: 'Quiet ride',
};

const state = reactive({
  rides: [
    {
      ride_id: 1,
      origin: 'Kamloops',
      destination: 'Clearwater',
      pickup_point: 'London Drugs Downtown',
      dropoff_point: 'Shell Gas Station',
      departure_time: daysFromNow(3, 9, 30),
      arrival_time: daysFromNow(3, 15, 45),
      meeting_note: 'Meet at the Market St entrance',
      available_seats: 3,
      price_per_seat: 36,
      photo: photos.clearwater,
      preferences: ['smallBag', 'noSmoking', 'quiet'],
      driver: DRIVERS.lila,
    },
    {
      ride_id: 2,
      origin: 'Aberdeen',
      destination: 'TRU',
      pickup_point: 'Costco Kamloops',
      dropoff_point: 'Arts and Education Building',
      departure_time: daysFromNow(0, 11, 15),
      arrival_time: daysFromNow(0, 12, 55),
      meeting_note: 'Meet by the gas station entrance',
      available_seats: 2,
      price_per_seat: 8,
      photo: photos.tru,
      preferences: ['noSmoking'],
      driver: DRIVERS.leslie,
    },
    {
      ride_id: 3,
      origin: 'TRU',
      destination: 'Sun Peaks',
      pickup_point: 'Campus Activity Centre',
      dropoff_point: 'Village Day Lodge',
      departure_time: daysFromNow(5, 7, 45),
      arrival_time: daysFromNow(5, 8, 50),
      meeting_note: 'Ski racks on the roof, bring your own straps',
      available_seats: 4,
      price_per_seat: 14,
      photo: loginPhoto,
      preferences: ['smallBag', 'quiet'],
      driver: DRIVERS.priya,
    },
    {
      ride_id: 4,
      origin: 'Kamloops',
      destination: 'Vernon',
      pickup_point: 'Sahali Centre Mall',
      dropoff_point: 'Village Green Centre',
      departure_time: daysFromNow(1, 16, 0),
      arrival_time: daysFromNow(1, 17, 30),
      meeting_note: 'Look for the blue Subaru by the food court doors',
      available_seats: 1,
      price_per_seat: 18,
      photo: createAccountPhoto,
      preferences: ['noSmoking', 'quiet'],
      driver: DRIVERS.priya,
    },
  ],

  // Rides the signed-in user booked as a passenger.
  bookings: [
    { booking_id: 'HT-2048', ride_id: 1, seats: 1, status: 'confirmed' },
    { booking_id: 'HT-1990', ride_id: null, seats: 1, status: 'completed', past: { origin: 'TRU', destination: 'Kelowna', when: daysFromNow(-9, 14, 0), total: 22, driver: 'Leslie Chow' } },
    { booking_id: 'HT-1874', ride_id: null, seats: 2, status: 'completed', past: { origin: 'Kamloops', destination: 'Sun Peaks', when: daysFromNow(-16, 8, 15), total: 28, driver: 'Priya Natt' } },
    { booking_id: 'HT-1702', ride_id: null, seats: 1, status: 'cancelled', past: { origin: 'Aberdeen', destination: 'TRU', when: daysFromNow(-23, 11, 15), total: 8, driver: 'Leslie Chow' } },
  ],

  // Rides the signed-in user offered as a driver.
  trips: [
    {
      trip_id: 'RT124',
      origin: 'TRU',
      destination: 'Kamloops Curling Centre',
      pickup_point: 'Old Main',
      dropoff_point: 'Seymour St',
      departure_time: daysFromNow(2, 8, 0),
      arrival_time: daysFromNow(2, 8, 15),
      seats_total: 3,
      seats_booked: 0,
      price_per_seat: 6,
      photo: photos.curling,
      meeting_title: 'Meet at Old Main',
      meeting_note: 'Your new buddies will meet you outside, at the basketball courts.',
      status: 'confirmed',
    },
  ],
  pastTripCount: 4,

  profile: {
    full_name: 'Mark Monom',
    photo_url: portraits.profile,
    home: 'Rayleigh',
    member_since: 2025,
    email: 'mark.monom@mytru.ca',
    phone: '+1 (250) 555-0128',
    rides_taken: 7,
    rating: 4.9,
    rides_shared: 2,
    payment: 'Visa ending in 4242',
    vehicle: DRIVERS.mark,
    location_sharing: true,
  },

});

export function getRides() {
  return state.rides;
}

export function getRide(id) {
  return state.rides.find((ride) => String(ride.ride_id) === String(id)) ?? null;
}

export function getBookings() {
  return state.bookings.map((b) => ({ ...b, ride: b.ride_id != null ? getRide(b.ride_id) : null }));
}

export function getBooking(id) {
  return getBookings().find((b) => b.booking_id === id) ?? null;
}

export function bookRide(rideId, seats) {
  const ride = getRide(rideId);
  if (!ride || seats < 1 || seats > ride.available_seats) return null;
  ride.available_seats -= seats;
  const booking = { booking_id: `HT-${2049 + state.bookings.length}`, ride_id: ride.ride_id, seats, status: 'confirmed' };
  state.bookings.unshift(booking);
  return booking;
}

export function getTrips() {
  return state.trips;
}

export function getPastTripCount() {
  return state.pastTripCount;
}

export function publishRide(form) {
  const [h, m] = form.time.split(':').map(Number);
  const departure = new Date(`${form.date}T00:00:00`);
  departure.setHours(h, m, 0, 0);
  const trip = {
    trip_id: `RT${125 + state.trips.length}`,
    origin: form.originLabel || 'TRU',
    destination: form.destinationLabel || form.destination,
    pickup_point: form.origin,
    dropoff_point: form.destination,
    departure_time: departure.toISOString(),
    arrival_time: null,
    seats_total: form.seats,
    seats_booked: 0,
    price_per_seat: form.price,
    photo: loginPhoto,
    meeting_title: `Meet at ${form.origin}`,
    meeting_note: form.note,
    status: 'confirmed',
  };
  state.trips.unshift(trip);
  state.rides.push({
    ride_id: state.rides.length + 1,
    origin: trip.origin,
    destination: trip.destination,
    pickup_point: trip.pickup_point,
    dropoff_point: trip.dropoff_point,
    departure_time: trip.departure_time,
    arrival_time: null,
    meeting_note: form.note,
    available_seats: form.seats,
    price_per_seat: form.price,
    photo: loginPhoto,
    preferences: ['noSmoking'],
    driver: { ...state.profile.vehicle, full_name: state.profile.full_name, photo_url: state.profile.photo_url },
  });
  return trip;
}

export function getProfile() {
  return state.profile;
}

export const vehicles = [DRIVERS.mark];

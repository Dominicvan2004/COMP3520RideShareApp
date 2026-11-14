// Fake data for building screens before the backend is ready.
// Table and field names follow the SQLModel models in the backend
// (backend/database/schemas.py on Dom's branch). Fields marked "not in backend"
// are things the Figma shows that the database can't store yet; the backend
// will need to add them (or we drop them from the UI).

function daysFromNow(days, hours, minutes) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
}

export const users = [
  { user_id: 1, full_name: 'Bob John', tru_email: 'bob@mytru.ca', password: 'password1', phone_number: '1235556767', role: 'passenger' },
  { user_id: 2, full_name: 'Lila Fry', tru_email: 'lila@mytru.ca', password: 'password1', phone_number: '2505550142', role: 'driver' },
  { user_id: 3, full_name: 'Leslie Chow', tru_email: 'leslie@mytru.ca', password: 'password1', phone_number: '2505550199', role: 'driver' },
];

export const vehicles = [
  { vehicle_id: 1, driver_id: 2, make: 'Toyota', model: 'Prius', year: 2019, license_plate: '8ABC123', seats_capacity: 4 },
  { vehicle_id: 2, driver_id: 3, make: 'Honda', model: 'Civic', year: 2017, license_plate: 'KX4 92P', seats_capacity: 4 },
];

export const rides = [
  {
    ride_id: 1,
    driver_id: 2,
    vehicle_id: 1,
    origin: 'Kamloops',
    destination: 'Clearwater',
    departure_time: daysFromNow(3, 9, 30),
    available_seats: 3,
    price_per_seat: 36,
    // not in backend
    arrival_time: daysFromNow(3, 15, 45),
    pickup_point: 'London Drugs Downtown',
    dropoff_point: 'Shell Gas Station',
    photo: require('../../assets/login/destination-photo.png'),
  },
  {
    ride_id: 2,
    driver_id: 3,
    vehicle_id: 2,
    origin: 'Aberdeen',
    destination: 'TRU',
    departure_time: daysFromNow(0, 11, 15),
    available_seats: 2,
    price_per_seat: 8,
    // not in backend
    arrival_time: daysFromNow(0, 12, 55),
    pickup_point: 'Costco Kamloops',
    dropoff_point: 'Arts and Education Building',
    photo: require('../../assets/create-account/destination-photo.jpg'),
  },
];

export const bookings = [
  { booking_id: 1, ride_id: 1, passenger_id: 1, seats_booked: 1, booking_status: 'confirmed' },
];

// rating_score is a whole number (1-5) in the backend.
// These work out to an average of 4.9 for Lila and 2.1 for Leslie.
function ratingsFor(revieweeId, rideId, scores) {
  return scores.map((rating_score) => ({ ride_id: rideId, reviewer_id: 1, reviewee_id: revieweeId, rating_score, comment: '' }));
}

export const ratings = [
  ...ratingsFor(2, 1, [5, 5, 5, 5, 5, 5, 5, 5, 5, 4]),
  ...ratingsFor(3, 2, [2, 2, 2, 2, 2, 2, 2, 2, 2, 3]),
].map((rating, index) => ({ rating_id: index + 1, ...rating }));

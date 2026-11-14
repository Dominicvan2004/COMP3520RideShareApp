import { mockDelay, request, USE_MOCK } from './client';
import { ratings, rides, users, vehicles } from './mockData';

function averageRating(userId) {
  const scores = ratings.filter((r) => r.reviewee_id === userId).map((r) => r.rating_score);
  if (scores.length === 0) return null;
  return scores.reduce((sum, s) => sum + s, 0) / scores.length;
}

// Joins a rides row with its driver and vehicle, the shape the ride cards use.
function withDetails(ride) {
  const driver = users.find((u) => u.user_id === ride.driver_id);
  const vehicle = vehicles.find((v) => v.vehicle_id === ride.vehicle_id);
  return {
    ...ride,
    driver: {
      user_id: driver.user_id,
      full_name: driver.full_name,
      photo_url: null, // not in backend
      rating: averageRating(driver.user_id),
    },
    vehicle,
  };
}

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Rides with free seats, soonest first.
 * filters: { origin, destination, date (rides on or after this day), seats }
 * There is no backend route for this yet, so it always uses mock data.
 */
export async function getRides({ origin, destination, date, seats = 1 } = {}) {
  const matches = (value, query) => !query || value.toLowerCase().includes(query.trim().toLowerCase());
  const from = date ? startOfDay(date) : null;
  const result = rides
    .filter((r) => r.available_seats >= seats)
    .filter((r) => matches(r.origin, origin) && matches(r.destination, destination))
    .filter((r) => !from || new Date(r.departure_time) >= from)
    .sort((a, b) => new Date(a.departure_time) - new Date(b.departure_time))
    .map(withDetails);
  return mockDelay(result);
}

// There is no backend route for this yet, so it always uses mock data.
export async function getRide(rideId) {
  const ride = rides.find((r) => r.ride_id === Number(rideId));
  return mockDelay(ride ? withDetails(ride) : null);
}

// Backend: POST /post_ride
export async function postRide({ driver_id, vehicle_id, origin, destination, departure_time, available_seats, price_per_seat }) {
  const body = { driver_id, vehicle_id, origin, destination, departure_time, available_seats, price_per_seat };
  if (!USE_MOCK) {
    return request('/post_ride', { method: 'POST', body: JSON.stringify(body) });
  }
  const ride = { ride_id: rides.length + 1, ...body };
  rides.push(ride);
  return mockDelay(ride);
}

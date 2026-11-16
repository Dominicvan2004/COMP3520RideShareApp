import { supabase } from './supabase';

// The rides table stores a photo key; the images themselves ship with the app.
const photos = {
  clearwater: require('../../assets/login/destination-photo.png'),
  tru: require('../../assets/create-account/destination-photo.jpg'),
};

// Turns a rides row into the shape the ride cards use.
function withDetails({ driver_name, driver_rating, photo, ...ride }) {
  return {
    ...ride,
    price_per_seat: Number(ride.price_per_seat),
    photo: photos[photo] ?? photos.tru,
    driver: {
      user_id: ride.driver_id,
      full_name: driver_name,
      photo_url: null,
      rating: driver_rating == null ? null : Number(driver_rating),
    },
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
 */
export async function getRides({ origin, destination, date, seats = 1 } = {}) {
  let query = supabase.from('rides').select('*').gte('available_seats', seats).order('departure_time');
  if (origin?.trim()) query = query.ilike('origin', `%${origin.trim()}%`);
  if (destination?.trim()) query = query.ilike('destination', `%${destination.trim()}%`);
  if (date) query = query.gte('departure_time', startOfDay(date).toISOString());
  const { data, error } = await query;
  if (error) throw error;
  return data.map(withDetails);
}

export async function getRide(rideId) {
  const { data, error } = await supabase.from('rides').select('*').eq('ride_id', Number(rideId)).maybeSingle();
  if (error) throw error;
  return data ? withDetails(data) : null;
}

// shortcut: needs an insert policy on rides (RLS only allows reads), add one once Supabase auth is set up.
export async function postRide({ driver_id, vehicle_id, origin, destination, departure_time, available_seats, price_per_seat }) {
  const { data, error } = await supabase
    .from('rides')
    .insert({ driver_id, vehicle_id, origin, destination, departure_time, available_seats, price_per_seat })
    .select()
    .single();
  if (error) throw error;
  return data;
}

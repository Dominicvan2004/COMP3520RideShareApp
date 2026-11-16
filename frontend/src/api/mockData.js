// Fake users for the mock login/signup in auth.js, until auth moves to Supabase.
// Rides now come from the Supabase "rides" table (see rides.js).

export const users = [
  { user_id: 1, full_name: 'Bob John', tru_email: 'bob@mytru.ca', password: 'password1', phone_number: '1235556767', role: 'passenger' },
  { user_id: 2, full_name: 'Lila Fry', tru_email: 'lila@mytru.ca', password: 'password1', phone_number: '2505550142', role: 'driver' },
  { user_id: 3, full_name: 'Leslie Chow', tru_email: 'leslie@mytru.ca', password: 'password1', phone_number: '2505550199', role: 'driver' },
];

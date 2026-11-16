import { supabase } from './supabase';

// Turns Supabase's error messages into something a person can act on.
function friendly(error) {
  const msg = error?.message ?? 'Something went wrong. Please try again.';
  if (/invalid login credentials/i.test(msg)) return new Error('Wrong email or password.');
  if (/email not confirmed/i.test(msg)) return new Error('Confirm your email first, using the link we sent you.');
  if (/already registered/i.test(msg)) return new Error('An account with this email already exists. Log in instead.');
  return new Error(msg);
}

export async function login(email, password) {
  if (!email.trim() || !password) throw new Error('Enter your email and password.');
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw friendly(error);
  return data.session;
}

// The on_auth_user_created trigger copies full_name and phone_number from the metadata into public.profiles.
// Returns { user, session }. session is null when "Confirm email" is on in Supabase.
export async function signup({ full_name, tru_email, phone_number, password }) {
  if (!full_name.trim()) throw new Error('Enter your full name.');
  if (!tru_email.trim()) throw new Error('Enter your email address.');
  if (password.length < 8 || !/\d/.test(password)) {
    throw new Error('Password needs at least 8 characters, including a number.');
  }
  const { data, error } = await supabase.auth.signUp({
    email: tru_email.trim(),
    password,
    options: {
      data: { full_name: full_name.trim(), phone_number: phone_number.replace(/\D/g, '') },
    },
  });
  if (error) throw friendly(error);
  // With email confirmation on, Supabase hides "already registered" and returns a user with no identities.
  if (data.user && data.user.identities?.length === 0) {
    throw new Error('An account with this email already exists. Log in instead.');
  }
  return data;
}

export async function logout() {
  const { error } = await supabase.auth.signOut();
  if (error) throw friendly(error);
}

export async function getProfile(userId) {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw error;
  return data;
}

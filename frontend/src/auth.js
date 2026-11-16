import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { getProfile, login, logout, signup, supabase } from './api';

// The Supabase session is the source of truth. supabase-js keeps it in AsyncStorage,
// so a reload keeps you logged in, and onAuthStateChange tells us about logins and logouts.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setIsLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // Load the public.profiles row whenever the signed-in user changes.
  const userId = session?.user?.id;
  useEffect(() => {
    if (!userId) {
      setProfile(null);
      return;
    }
    let cancelled = false;
    getProfile(userId)
      .then((row) => !cancelled && setProfile(row))
      .catch((e) => console.warn('Could not load profile', e.message));
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const value = useMemo(() => {
    const authUser = session?.user;
    const user = authUser
      ? {
          id: authUser.id,
          email: authUser.email,
          phone_number: authUser.user_metadata?.phone_number ?? null,
          full_name: profile?.full_name ?? authUser.user_metadata?.full_name ?? '',
          ...profile,
        }
      : null;
    return {
      session,
      user,
      isLoading,
      isSignedIn: session != null,
      signIn: login,
      signUp: signup,
      signOut: logout,
    };
  }, [session, profile, isLoading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside <AuthProvider>');
  return auth;
}

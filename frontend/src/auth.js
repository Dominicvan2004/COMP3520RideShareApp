import { createContext, useContext, useMemo, useState } from 'react';

import { login as apiLogin } from './api';

// Fake session for now: it lives in memory, so reloading the app logs you out.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const value = useMemo(
    () => ({
      user,
      isSignedIn: user != null,
      signIn: async (email, password) => setUser(await apiLogin(email, password)),
      signInAs: setUser,
      signOut: () => setUser(null),
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside <AuthProvider>');
  return auth;
}

import { createContext, useContext, useMemo, useState } from 'react';

// Local session only: there is no backend yet, so any email and password logs you in.
// It lives in memory, so reloading the app logs you out.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const value = useMemo(
    () => ({
      user,
      isSignedIn: user != null,
      signIn: async (email) => setUser({ full_name: email.trim().split('@')[0], tru_email: email.trim() }),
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

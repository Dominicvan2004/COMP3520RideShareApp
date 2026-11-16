import { useState } from 'react';
import { router } from 'expo-router';

import LoginScreen from '../screens/LoginScreen';
import { useAuth } from '../auth';

export default function Login() {
  const { signIn } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  // On success the Supabase session changes and the root layout swaps to the tabs.
  const handleLogin = async ({ email, password }) => {
    setBusy(true);
    setError(null);
    try {
      await signIn(email, password);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return (
    <LoginScreen
      onLogin={handleLogin}
      onCreateAccount={() => router.push('/create-account')}
      busy={busy}
      error={error}
    />
  );
}

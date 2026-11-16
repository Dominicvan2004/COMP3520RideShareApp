import { useState } from 'react';
import { router } from 'expo-router';

import CreateAccountScreen from '../screens/CreateAccountScreen';
import { useAuth } from '../auth';

export default function CreateAccount() {
  const { signUp } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const goToLogin = () => (router.canGoBack() ? router.back() : router.replace('/login'));

  const handleCreate = async (details) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const { session } = await signUp(details);
      // With a session, the root layout moves to the tabs on its own.
      // Without one, Supabase wants the email confirmed first.
      if (!session) {
        setNotice(`Almost there. We sent a confirmation link to ${details.tru_email.trim()}. Open it, then log in.`);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <CreateAccountScreen
      onBack={goToLogin}
      onLogin={goToLogin}
      onCreateAccount={handleCreate}
      busy={busy}
      error={error}
      notice={notice}
    />
  );
}

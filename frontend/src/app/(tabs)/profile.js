import { useState } from 'react';

import PlaceholderScreen from '../../components/PlaceholderScreen';
import PrimaryButton from '../../components/PrimaryButton';
import { useAuth } from '../../auth';

export default function Profile() {
  const { user, signOut } = useAuth();
  const [busy, setBusy] = useState(false);

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await signOut();
    } catch (e) {
      console.warn('Sign out failed', e.message);
      setBusy(false);
    }
  };

  return (
    <PlaceholderScreen title="Profile" subtitle={user ? `Logged in as ${user.full_name || user.email}` : undefined}>
      <PrimaryButton title={busy ? 'Logging out…' : 'Log out'} variant="secondary" onPress={handleSignOut} disabled={busy} />
    </PlaceholderScreen>
  );
}

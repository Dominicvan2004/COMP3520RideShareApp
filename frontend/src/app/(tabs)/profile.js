import PlaceholderScreen from '../../components/PlaceholderScreen';
import PrimaryButton from '../../components/PrimaryButton';
import { useAuth } from '../../auth';

export default function Profile() {
  const { user, signOut } = useAuth();
  return (
    <PlaceholderScreen title="Profile" subtitle={user ? `Logged in as ${user.full_name}` : undefined}>
      <PrimaryButton title="Log out" variant="secondary" onPress={signOut} />
    </PlaceholderScreen>
  );
}

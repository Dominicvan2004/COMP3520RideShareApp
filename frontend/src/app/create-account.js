import { router } from 'expo-router';

import CreateAccountScreen from '../screens/CreateAccountScreen';
import { useAuth } from '../auth';

export default function CreateAccount() {
  const { signInAs } = useAuth();
  const goToLogin = () => (router.canGoBack() ? router.back() : router.replace('/login'));
  return (
    <CreateAccountScreen
      onBack={goToLogin}
      onLogin={goToLogin}
      onCreateAccount={({ password, ...details }) => signInAs(details)}
    />
  );
}

import { router } from 'expo-router';

import LoginScreen from '../screens/LoginScreen';
import { useAuth } from '../auth';

export default function Login() {
  const { signIn } = useAuth();
  return (
    <LoginScreen
      onLogin={({ email, password }) => signIn(email, password)}
      onCreateAccount={() => router.push('/create-account')}
    />
  );
}

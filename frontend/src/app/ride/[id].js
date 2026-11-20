import { router, useLocalSearchParams } from 'expo-router';

import PlaceholderScreen from '../../components/PlaceholderScreen';
import PrimaryButton from '../../components/PrimaryButton';
import { icons } from '../../theme';

// Placeholder for the Ride booking screen (Figma 1:304), so ride cards have somewhere to go.
export default function RideDetails() {
  const { origin, destination } = useLocalSearchParams();

  return (
    <PlaceholderScreen
      title={origin && destination ? `${origin} → ${destination}` : 'Ride'}
      subtitle="Ride booking screen is coming soon."
    >
      <PrimaryButton title="Back" icon={icons.arrowLeft} variant="secondary" onPress={() => router.back()} />
    </PlaceholderScreen>
  );
}

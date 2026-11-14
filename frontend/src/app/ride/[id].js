import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';

import PlaceholderScreen from '../../components/PlaceholderScreen';
import PrimaryButton from '../../components/PrimaryButton';
import { getRide } from '../../api';
import { icons } from '../../theme';

// Placeholder for the Ride booking screen (Figma 1:304), so ride cards have somewhere to go.
export default function RideDetails() {
  const { id } = useLocalSearchParams();
  const [ride, setRide] = useState(null);

  useEffect(() => {
    getRide(id).then(setRide);
  }, [id]);

  return (
    <PlaceholderScreen
      title={ride ? `${ride.origin} → ${ride.destination}` : 'Ride'}
      subtitle="Ride booking screen is coming soon."
    >
      <PrimaryButton title="Back" icon={icons.arrowLeft} variant="secondary" onPress={() => router.back()} />
    </PlaceholderScreen>
  );
}

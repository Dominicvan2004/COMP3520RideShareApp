import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';

import DriverRow from './DriverRow';
import RouteLine from './RouteLine';
import StatusBadge from './StatusBadge';
import { colors, fonts, icons, radius } from '../theme';
import { formatPrice, formatRideTimes, seatsLeftLabel } from '../utils/format';

// "Available ride" card from the Home/Explore Figma screen.
// ride: { origin, destination, departure_time, arrival_time, pickup_point, dropoff_point,
//   available_seats, price_per_seat, photo, driver: { full_name, photo_url, rating } }
const DEFAULT_PHOTO = require('../../assets/login/destination-photo.png');
export default function RideCard({ ride, onPress }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ride from ${ride.origin} to ${ride.destination}, ${formatPrice(ride.price_per_seat)}`}
    >
      <View style={styles.photoHeader}>
        <Image source={ride.photo ?? DEFAULT_PHOTO} style={styles.photo} contentFit="cover" />
        <StatusBadge
          style={styles.badge}
          status="seats"
          icon={icons.users}
          label={seatsLeftLabel(ride.available_seats)}
        />
      </View>

      <View style={styles.info}>
        <View style={styles.timeAndPrice}>
          <Text style={styles.time} numberOfLines={1}>
            {formatRideTimes(ride.departure_time, ride.arrival_time)}
          </Text>
          <Text style={styles.price}>{formatPrice(ride.price_per_seat)}</Text>
        </View>

        <RouteLine
          origin={ride.origin}
          originDetail={ride.pickup_point}
          destination={ride.destination}
          destinationDetail={ride.dropoff_point}
        />

        <View style={styles.divider} />

        <DriverRow
          name={ride.driver?.full_name ?? 'Driver'}
          photoUri={ride.driver?.photo_url}
          rating={ride.driver?.rating}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.9,
  },
  photoHeader: {
    height: 85,
  },
  photo: {
    height: 85,
    width: '100%',
    borderRadius: radius.lg,
  },
  badge: {
    position: 'absolute',
    left: 12,
    top: 12,
  },
  info: {
    padding: 14,
    gap: 10,
  },
  timeAndPrice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  time: {
    flexShrink: 1,
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 15,
    color: colors.cardMuted,
  },
  price: {
    fontFamily: fonts.semiBold,
    fontSize: 22,
    color: colors.cardText,
  },
  divider: {
    height: 1,
    backgroundColor: colors.cardDivider,
  },
});

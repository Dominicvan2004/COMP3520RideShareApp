import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';

import { fonts, radius, statusColors } from '../theme';

// Pill that sits on a ride/booking photo, e.g. "3 seats left" or "Confirmed".
// status is a key of statusColors in theme.js.
export default function StatusBadge({ label, icon, status = 'seats', style }) {
  const palette = statusColors[status] ?? statusColors.seats;
  return (
    <View style={[styles.badge, { backgroundColor: palette.background }, style]}>
      {icon && <Image source={icon} style={styles.icon} contentFit="contain" />}
      <Text style={[styles.text, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  icon: {
    width: 12,
    height: 12,
  },
  text: {
    fontFamily: fonts.semiBold,
    fontSize: 10,
    lineHeight: 14,
  },
});

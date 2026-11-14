import { Pressable, StyleSheet, Text } from 'react-native';
import { Image } from 'expo-image';

import { colors, fonts, radius } from '../theme';

// Small pill under the search box ("Today, Oct 4", "1 passenger", "Filters").
export default function FilterChip({ label, icon, selected, onPress }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.chip, selected && styles.selected, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
    >
      {icon && <Image source={icon} style={styles.icon} contentFit="contain" />}
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  selected: {
    backgroundColor: colors.primary,
  },
  pressed: {
    opacity: 0.85,
  },
  icon: {
    width: 13,
    height: 13,
  },
  label: {
    fontFamily: fonts.regular,
    fontSize: 10,
    lineHeight: 14,
    color: colors.text,
  },
});

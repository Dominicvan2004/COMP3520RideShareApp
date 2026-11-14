import { Pressable, StyleSheet, Text } from 'react-native';
import { Image } from 'expo-image';

import { colors, fonts, radius } from '../theme';

// Full-width 54px button from the Figma. variant: 'primary' (blue) or 'secondary' (dark surface).
export default function PrimaryButton({ title, icon, onPress, variant = 'primary', disabled, style }) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' ? styles.secondary : styles.primary,
        (pressed || disabled) && styles.dimmed,
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
    >
      {icon && <Image source={icon} style={styles.icon} contentFit="contain" />}
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  primary: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  dimmed: {
    opacity: 0.85,
  },
  icon: {
    width: 19,
    height: 19,
  },
  text: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.text,
  },
});

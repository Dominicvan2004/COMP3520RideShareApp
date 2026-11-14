import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';

import { colors, fonts } from '../theme';

// Round portrait. Falls back to initials when there is no photo.
export default function Avatar({ name = '', uri, size = 30 }) {
  const box = { width: size, height: size, borderRadius: size / 2 };
  if (uri) {
    return <Image source={{ uri }} style={box} contentFit="cover" />;
  }
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
  return (
    <View style={[styles.fallback, box]}>
      <Text style={[styles.initials, { fontSize: size * 0.38 }]}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  initials: {
    fontFamily: fonts.semiBold,
    color: colors.white,
  },
});

import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';

import Avatar from './Avatar';
import { colors, fonts, icons } from '../theme';

export default function DriverRow({ name, photoUri, rating, showArrow = true }) {
  const ratingText = rating != null ? ` · ★ ${rating.toFixed(1)}` : '';
  return (
    <View style={styles.row}>
      <Avatar name={name} uri={photoUri} size={30} />
      <Text style={styles.text} numberOfLines={1}>
        {name}
        {ratingText}
      </Text>
      {showArrow && <Image source={icons.arrowUpRight} style={styles.arrow} contentFit="contain" />}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  text: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 17,
    color: colors.cardText,
  },
  arrow: {
    width: 19,
    height: 19,
  },
});

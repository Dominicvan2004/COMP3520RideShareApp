import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';

import { colors, fonts, icons } from '../theme';

// "Kamloops / London Drugs Downtown  →  Clearwater / Shell Gas Station"
export default function RouteLine({ origin, originDetail, destination, destinationDetail }) {
  return (
    <View style={styles.row}>
      <Place name={origin} detail={originDetail} />
      <Image source={icons.routeArrow} style={styles.arrow} contentFit="contain" />
      <Place name={destination} detail={destinationDetail} />
    </View>
  );
}

function Place({ name, detail }) {
  return (
    <View style={styles.place}>
      <Text style={styles.name} numberOfLines={1}>{name}</Text>
      {!!detail && <Text style={styles.detail} numberOfLines={1}>{detail}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  place: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.cardText,
  },
  detail: {
    fontFamily: fonts.regular,
    fontSize: 10,
    lineHeight: 14,
    color: colors.cardMuted,
  },
  arrow: {
    width: 18,
    height: 18,
  },
});

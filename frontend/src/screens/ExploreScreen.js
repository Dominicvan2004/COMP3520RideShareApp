import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import FilterChip from '../components/FilterChip';
import RideCard from '../components/RideCard';
import { useAuth } from '../auth';
import { colors, fonts, icons, radius } from '../theme';
import { formatDay, greeting } from '../utils/format';

const MAX_PASSENGERS = 4;

function daysFromNow(days, hours, minutes) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
}

// Sample rides so the ride cards show up while there is no backend.
// Replace with real data once rides come from the database.
const SAMPLE_RIDES = [
  {
    ride_id: 1,
    origin: 'Kamloops',
    destination: 'Clearwater',
    departure_time: daysFromNow(3, 9, 30),
    arrival_time: daysFromNow(3, 15, 45),
    pickup_point: 'London Drugs Downtown',
    dropoff_point: 'Shell Gas Station',
    available_seats: 3,
    price_per_seat: 36,
    photo: require('../../assets/login/destination-photo.png'),
    driver: { full_name: 'Lila Fry', photo_url: null, rating: 4.9 },
  },
  {
    ride_id: 2,
    origin: 'Aberdeen',
    destination: 'TRU',
    departure_time: daysFromNow(0, 11, 15),
    arrival_time: daysFromNow(0, 12, 55),
    pickup_point: 'Costco Kamloops',
    dropoff_point: 'Arts and Education Building',
    available_seats: 2,
    price_per_seat: 8,
    photo: require('../../assets/create-account/destination-photo.jpg'),
    driver: { full_name: 'Leslie Chow', photo_url: null, rating: 2.1 },
  },
];

const matches = (value, query) => !query || value.toLowerCase().includes(query.trim().toLowerCase());

// Home / Explore (Figma node 1:401)
export default function ExploreScreen() {
  const { user } = useAuth();
  const firstName = user?.full_name?.split(' ')[0];

  const [origin, setOrigin] = useState('Kamloops');
  const [destination, setDestination] = useState('');
  const [passengers, setPassengers] = useState(1);
  const [date] = useState(() => new Date());
  // Origin only filters once search is tapped, so the default "Kamloops"
  // doesn't hide rides that start elsewhere in town.
  const [originFilter, setOriginFilter] = useState('');

  const search = () => setOriginFilter(origin);

  const rides = SAMPLE_RIDES.filter((r) => r.available_seats >= passengers)
    .filter((r) => matches(r.origin, originFilter) && matches(r.destination, destination))
    .sort((a, b) => new Date(a.departure_time) - new Date(b.departure_time));

  const swap = () => {
    setOrigin(destination);
    setDestination(origin);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.greetingRow}>
          <View style={styles.welcome}>
            <Text style={styles.greeting}>
              {greeting()}
              {firstName ? `, ${firstName}` : ''}
            </Text>
            <Text style={styles.title}>Where to next?</Text>
          </View>
          <Pressable
            style={styles.bell}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel="Notifications"
          >
            <Image source={icons.bell} style={styles.bellIcon} contentFit="contain" />
          </Pressable>
        </View>

        <View style={styles.searchCard}>
          <View style={styles.searchRow}>
            <Image source={icons.circleDot} style={styles.searchIcon} contentFit="contain" />
            <TextInput
              style={styles.searchInput}
              value={origin}
              onChangeText={setOrigin}
              placeholder="Where from?"
              placeholderTextColor={colors.muted}
              returnKeyType="search"
              onSubmitEditing={() => search()}
            />
            <Pressable onPress={swap} hitSlop={10} accessibilityRole="button" accessibilityLabel="Swap pickup and destination">
              <Image source={icons.arrowDownUp} style={styles.actionIcon} contentFit="contain" />
            </Pressable>
          </View>
          <View style={styles.divider} />
          <View style={styles.searchRow}>
            <Image source={icons.mapPin} style={styles.searchIcon} contentFit="contain" />
            <TextInput
              style={styles.searchInput}
              value={destination}
              onChangeText={setDestination}
              placeholder="Where are you going?"
              placeholderTextColor={colors.muted}
              returnKeyType="search"
              onSubmitEditing={() => search()}
            />
            <Pressable
              onPress={() => search()}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Search rides"
            >
              <Image source={icons.search} style={styles.actionIcon} contentFit="contain" />
            </Pressable>
          </View>
        </View>

        <View style={styles.filters}>
          <FilterChip icon={icons.calendarDays} label={formatDay(date)} selected />
          <FilterChip
            icon={icons.userRoundSmall}
            label={passengers === 1 ? '1 passenger' : `${passengers} passengers`}
            onPress={() => setPassengers((n) => (n % MAX_PASSENGERS) + 1)}
          />
          <FilterChip icon={icons.sliders} label="Filters" />
        </View>

        <View style={styles.results}>
          <View style={styles.resultsHeading}>
            <Text style={styles.resultsTitle}>Available rides</Text>
            <Text style={styles.resultsCount}>{rides.length} nearby</Text>
          </View>

          {rides.length === 0 ? (
            <Text style={styles.empty}>No rides match your search yet. Try another destination or date.</Text>
          ) : (
            rides.map((ride) => (
              <RideCard
                key={ride.ride_id}
                ride={ride}
                onPress={() => router.push({ pathname: '/ride/[id]', params: { id: ride.ride_id, origin: ride.origin, destination: ride.destination } })}
              />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 24,
    gap: 20,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  welcome: {
    flex: 1,
    gap: 6,
  },
  greeting: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 17,
    color: colors.muted,
  },
  title: {
    fontFamily: fonts.semiBold,
    fontSize: 28,
    color: colors.text,
  },
  bell: {
    width: 42,
    height: 42,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  bellIcon: {
    width: 20,
    height: 20,
  },
  searchCard: {
    padding: 14,
    gap: 12,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchIcon: {
    width: 17,
    height: 17,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
    padding: 0,
  },
  actionIcon: {
    width: 18,
    height: 18,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  results: {
    gap: 14,
  },
  resultsHeading: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  resultsTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 17,
    lineHeight: 24,
    color: colors.text,
  },
  resultsCount: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 17,
    color: colors.muted,
  },
  empty: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.muted,
    textAlign: 'center',
    paddingVertical: 24,
  },
});

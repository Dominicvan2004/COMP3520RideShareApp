import { StyleSheet, Text } from 'react-native';
import { Tabs } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts, tabIcons } from '../../theme';

const TABS = [
  { name: 'index', title: 'Explore', icon: tabIcons.explore },
  { name: 'bookings', title: 'Bookings', icon: tabIcons.bookings },
  { name: 'post-ride', title: 'Post a ride', icon: tabIcons.postRide },
  { name: 'profile', title: 'Profile', icon: tabIcons.profile },
];

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 8);
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarStyle: [styles.tabBar, { height: 56 + bottomPadding, paddingBottom: bottomPadding }],
        tabBarItemStyle: styles.tabItem,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ focused }) => (
              <Image
                source={focused ? tab.icon.active : tab.icon.default}
                style={styles.icon}
                contentFit="contain"
              />
            ),
            tabBarLabel: ({ focused, color }) => (
              <Text style={[styles.label, focused && styles.labelFocused, { color }]}>{tab.title}</Text>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.background,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingTop: 14,
  },
  tabItem: {
    gap: 5,
  },
  icon: {
    width: 22,
    height: 22,
  },
  label: {
    fontFamily: fonts.regular,
    fontSize: 10,
    lineHeight: 14,
  },
  labelFocused: {
    fontFamily: fonts.semiBold,
  },
});

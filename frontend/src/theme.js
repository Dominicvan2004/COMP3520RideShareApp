export const colors = {
  background: '#101114',
  surface: '#1c1e23',
  border: '#30333b',
  muted: '#979ca8',
  primary: '#345bff',
  text: '#ffffff',

  // Light ride/booking cards that sit on the dark background
  card: '#f5f6f8',
  cardText: '#111318',
  cardMuted: '#666c78',
  cardDivider: '#dfe2e8',
  white: '#ffffff',
};

// Booking/ride status badges. "confirmed" and "seats" come from the Figma
// (Current bookings, Home). The others are not in the design yet.
export const statusColors = {
  confirmed: { background: colors.primary, text: colors.white },
  seats: { background: colors.white, text: colors.cardText },
  pending: { background: '#f5a524', text: colors.cardText },
  cancelled: { background: '#e5484d', text: colors.white },
  completed: { background: colors.surface, text: colors.muted },
};

export const spacing = {
  xxs: 2,
  xs: 5,
  sm: 8,
  md: 10,
  lg: 14,
  xl: 20,
  xxl: 24,
};

export const radius = {
  sm: 10,
  md: 14,
  lg: 22,
  pill: 100,
};

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
};

export const icons = {
  mail: require('../assets/login/mail.svg'),
  lock: require('../assets/login/lock-keyhole.svg'),
  eyeOff: require('../assets/login/eye-off.svg'),
  arrowRight: require('../assets/login/arrow-right.svg'),
  arrowLeft: require('../assets/create-account/arrow-left.svg'),
  users: require('../assets/create-account/users.svg'),
  userRound: require('../assets/create-account/user-round.svg'),
  phone: require('../assets/create-account/phone.svg'),
  check: require('../assets/create-account/check.svg'),

  bell: require('../assets/explore/bell.svg'),
  circleDot: require('../assets/explore/circle-dot.svg'),
  arrowDownUp: require('../assets/explore/arrow-down-up.svg'),
  mapPin: require('../assets/explore/map-pin.svg'),
  search: require('../assets/explore/search.svg'),
  calendarDays: require('../assets/explore/calendar-days.svg'),
  userRoundSmall: require('../assets/explore/user-round.svg'),
  sliders: require('../assets/explore/sliders-horizontal.svg'),
  routeArrow: require('../assets/explore/arrow-right.svg'),
  arrowUpRight: require('../assets/explore/arrow-up-right.svg'),
};

export const tabIcons = {
  explore: { default: require('../assets/tabs/explore.svg'), active: require('../assets/tabs/explore-active.svg') },
  bookings: { default: require('../assets/tabs/bookings.svg'), active: require('../assets/tabs/bookings-active.svg') },
  postRide: { default: require('../assets/tabs/post-ride.svg'), active: require('../assets/tabs/post-ride-active.svg') },
  profile: { default: require('../assets/tabs/profile.svg'), active: require('../assets/tabs/profile-active.svg') },
};

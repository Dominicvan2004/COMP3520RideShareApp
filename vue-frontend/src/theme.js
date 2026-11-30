// Icons and photos for use from JS. Colors, spacing, radius and fonts live as
// CSS variables in styles/theme.css. The files live in src/assets.

import mail from '@/assets/login/mail.svg';
import lock from '@/assets/login/lock-keyhole.svg';
import eyeOff from '@/assets/login/eye-off.svg';
import arrowRight from '@/assets/login/arrow-right.svg';
import arrowLeft from '@/assets/create-account/arrow-left.svg';
import users from '@/assets/create-account/users.svg';
import userRound from '@/assets/create-account/user-round.svg';
import phone from '@/assets/create-account/phone.svg';
import check from '@/assets/create-account/check.svg';
import bell from '@/assets/explore/bell.svg';
import circleDot from '@/assets/explore/circle-dot.svg';
import mapPin from '@/assets/explore/map-pin.svg';
import arrowDownUp from '@/assets/explore/arrow-down-up.svg';
import search from '@/assets/explore/search.svg';
import calendarDays from '@/assets/explore/calendar-days.svg';
import userRoundSmall from '@/assets/explore/user-round.svg';
import sliders from '@/assets/explore/sliders-horizontal.svg';
import routeArrow from '@/assets/explore/route-arrow.svg';
import seatsBadge from '@/assets/explore/seats-badge.svg';
import carFront from '@/assets/profile/car-front.svg';
import logOut from '@/assets/profile/log-out.svg';
import camera from '@/assets/profile/camera.svg';
import idCard from '@/assets/profile/id-card.svg';
import clock from '@/assets/post-ride/clock.svg';
import chevronDown from '@/assets/post-ride/chevron-down.svg';
import info from '@/assets/post-ride/info.svg';
import arrowUpRight from '@/assets/post-ride/arrow-up-right.svg';
import pickup from '@/assets/post-ride/circle-dot.svg';
import dropoff from '@/assets/post-ride/map-pin.svg';
import calendar from '@/assets/post-ride/calendar.svg';
import seats from '@/assets/post-ride/users.svg';
import car from '@/assets/post-ride/car.svg';
import tabExplore from '@/assets/tabs/explore.svg';
import tabExploreActive from '@/assets/tabs/explore-active.svg';
import tabBookings from '@/assets/tabs/bookings.svg';
import tabBookingsActive from '@/assets/tabs/bookings-active.svg';
import tabPostRide from '@/assets/tabs/post-ride.svg';
import tabPostRideActive from '@/assets/tabs/post-ride-active.svg';
import tabProfile from '@/assets/tabs/profile.svg';
import tabProfileActive from '@/assets/tabs/profile-active.svg';

export { default as loginPhoto } from '@/assets/login/destination-photo.png';
export { default as createAccountPhoto } from '@/assets/create-account/destination-photo.jpg';

export const icons = {
  mail,
  lock,
  eyeOff,
  arrowRight,
  arrowLeft,
  users,
  userRound,
  phone,
  check,
  bell,
  circleDot,
  mapPin,
  arrowDownUp,
  search,
  calendarDays,
  userRoundSmall,
  sliders,
  routeArrow,
  seatsBadge,
  carFront,
  logOut,
  camera,
  idCard,
  // Post a ride form (grey field icons)
  clock,
  chevronDown,
  info,
  arrowUpRight,
  pickup,
  dropoff,
  calendar,
  seats,
  car,
};

// Bottom tab bar icons (grey when inactive, blue when active).
export const tabIcons = {
  explore: { idle: tabExplore, active: tabExploreActive },
  bookings: { idle: tabBookings, active: tabBookingsActive },
  postRide: { idle: tabPostRide, active: tabPostRideActive },
  profile: { idle: tabProfile, active: tabProfileActive },
};

// Icons and photos for use from JS. Colors, spacing, radius and fonts live as
// CSS variables in styles/theme.css. The files live in src/assets
// (src/assets/figma holds the ones exported from the Figma file).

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
import arrowDownUp from '@/assets/explore/arrow-down-up.svg';
import mapPin from '@/assets/explore/map-pin.svg';
import search from '@/assets/explore/search.svg';
import calendarDays from '@/assets/explore/calendar-days.svg';
import userRoundSmall from '@/assets/explore/user-round.svg';
import sliders from '@/assets/explore/sliders-horizontal.svg';
import routeArrow from '@/assets/explore/arrow-right.svg';
import arrowUpRight from '@/assets/explore/arrow-up-right.svg';

import navSearch from '@/assets/figma/nav-search.svg';
import navSearchActive from '@/assets/figma/nav-search-active.svg';
import navTicket from '@/assets/figma/nav-ticket.svg';
import navTicketActive from '@/assets/figma/nav-ticket-active.svg';
import navCirclePlus from '@/assets/figma/nav-circle-plus.svg';
import navCirclePlusActive from '@/assets/figma/nav-circle-plus-active.svg';
import navUserRound from '@/assets/figma/nav-user-round.svg';
import navUserRoundActive from '@/assets/figma/nav-user-round-active.svg';

import routeMarkers from '@/assets/figma/route-markers.svg';
import messageCircle from '@/assets/figma/message-circle-white.svg';
import messageCircleBlue from '@/assets/figma/message-circle-blue.svg';
import checkWhite from '@/assets/figma/check-white.svg';
import checkBlue from '@/assets/figma/check-blue.svg';
import mapPinBlue from '@/assets/figma/map-pin-blue.svg';
import mapPinSmallBlue from '@/assets/figma/map-pin-status.svg';
import briefcase from '@/assets/figma/briefcase-business.svg';
import cigaretteOff from '@/assets/figma/cigarette-off.svg';
import music from '@/assets/figma/music-2.svg';
import circleMinus from '@/assets/figma/circle-minus.svg';
import circlePlusBlue from '@/assets/figma/circle-plus-blue.svg';
import formCircleDot from '@/assets/figma/circle-dot.svg';
import formMapPin from '@/assets/figma/map-pin.svg';
import formCalendar from '@/assets/figma/calendar-days.svg';
import clock from '@/assets/figma/clock-3.svg';
import formUsers from '@/assets/figma/users.svg';
import chevronDown from '@/assets/figma/chevron-down.svg';
import chevronRight from '@/assets/figma/chevron-right.svg';
import carFront from '@/assets/figma/car-front.svg';
import carFrontBlue from '@/assets/figma/car-front-blue.svg';
import info from '@/assets/figma/info.svg';
import publishArrow from '@/assets/figma/arrow-up-right.svg';
import settings from '@/assets/figma/settings-2.svg';
import mailSmall from '@/assets/figma/mail.svg';
import phoneSmall from '@/assets/figma/phone.svg';
import creditCard from '@/assets/figma/credit-card.svg';
import shieldCheck from '@/assets/figma/shield-check.svg';
import logOut from '@/assets/figma/log-out.svg';

export { default as loginPhoto } from '@/assets/login/destination-photo.png';
export { default as createAccountPhoto } from '@/assets/create-account/destination-photo.jpg';

export const photos = {
  clearwater: new URL('./assets/figma/ride-photo-clearwater.jpg', import.meta.url).href,
  tru: new URL('./assets/figma/ride-photo-tru.jpg', import.meta.url).href,
  curling: new URL('./assets/figma/trip-photo-curling.jpg', import.meta.url).href,
};

export const portraits = {
  lila: new URL('./assets/figma/portrait-lila.png', import.meta.url).href,
  leslie: new URL('./assets/figma/portrait-leslie.png', import.meta.url).href,
  mark: new URL('./assets/figma/portrait-mark.png', import.meta.url).href,
  profile: new URL('./assets/figma/portrait-profile.png', import.meta.url).href,
};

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
  arrowDownUp,
  mapPin,
  search,
  calendarDays,
  userRoundSmall,
  sliders,
  routeArrow,
  arrowUpRight,

  routeMarkers,
  messageCircle,
  messageCircleBlue,
  checkWhite,
  checkBlue,
  mapPinBlue,
  mapPinSmallBlue,
  briefcase,
  cigaretteOff,
  music,
  circleMinus,
  circlePlusBlue,
  formCircleDot,
  formMapPin,
  formCalendar,
  clock,
  formUsers,
  chevronDown,
  chevronRight,
  carFront,
  carFrontBlue,
  info,
  publishArrow,
  settings,
  mailSmall,
  phoneSmall,
  creditCard,
  shieldCheck,
  logOut,
};

export const navIcons = {
  explore: { default: navSearch, active: navSearchActive },
  bookings: { default: navTicket, active: navTicketActive },
  postRide: { default: navCirclePlus, active: navCirclePlusActive },
  profile: { default: navUserRound, active: navUserRoundActive },
};

// Badge statuses; each has --status-<name>-bg and --status-<name>-text in styles/theme.css.
export const statuses = ['confirmed', 'seats', 'pending', 'cancelled', 'completed'];

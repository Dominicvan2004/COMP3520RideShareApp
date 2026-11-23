# TRU Rideshare (Vue web version)

Web version of TRU Rideshare, built with Vite, Vue 3 and Vue Router from the Figma mobile design
(file "TRU Rideshare"). It was ported from the Expo / React Native app, which still lives on the
`Amir` branch.

```
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Pages

The web app keeps the same screens as the Expo app (Figma "Chats" is not built). Below 900px wide the app uses the Figma phone layout (bottom tab bar);
from 900px up it switches to a desktop layout (top navigation, multi-column pages).

| Figma frame                         | Route                  | Desktop layout                                   |
| ----------------------------------- | ---------------------- | ------------------------------------------------ |
| Login                               | `/login`               | Photo on the left half, form on the right        |
| Create account                      | `/create-account`      | Same split as Login, with validation             |
| Home                                | `/`                    | Search panel pinned left, ride cards in a grid   |
| Ride booking                        | `/ride/:id`            | Trip on the left, seats and price pinned right   |
| Current bookings + Your rides       | `/bookings`            | "Are you a passenger?" switch flips the two      |
| Post a ride                         | `/post-ride`           | Form left, live Explore preview + publish right  |
| Booking Notifications               | (dialog)               | "Unsaved progress" dialog when leaving Post a ride |
| Profile                             | `/profile`             | Identity and stats left, settings right          |

Logged out you can only reach login and create account; logged in you can't reach them.

## Layout

```
src/
  main.js              app entry (fonts, global CSS, router)
  router/index.js      routes + login guard
  layouts/AppLayout.vue   signed-in shell: top nav (desktop) / tab bar (phone)
  layouts/AuthLayout.vue  login + create account shell
  views/               one file per page
  components/          shared pieces (RideCard, BookingCard, RouteStops, ToggleSwitch...)
  styles/theme.css     design tokens as CSS variables (from the Figma)
  styles/page.css      shared page scaffolding (.page, .light-card, .panel, .split)
  theme.js             icon and photo imports
  assets/              SVG icons and photos (assets/figma = exported from the Figma file)
  api/mockData.js      in-memory sample data (rides, bookings, trips, profile)
  auth.js              in-memory login (no backend yet)
  utils/format.js      date, price and seat label helpers
```

All data is mock and lives in memory: booking a ride or publishing a ride
updates the other pages until you reload. Reloading also logs you out.

`.env` holds the Supabase URL and anon key as `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`
(read them with `import.meta.env`). Nothing uses them yet.

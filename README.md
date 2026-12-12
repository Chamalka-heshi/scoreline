# Scoreline ⚽🏀

A sports discovery app built with **React Native (Expo) + TypeScript** for IN3210 Assignment 2.
Users sign in, scroll through an endless feed of teams from TheSportsDB, open team details and save favourites.

| | |
|---|---|
| **Index number** | 234079K |
| **Domain** (last digit **9**) | Sports – "Scoreline" |
| **Twist** (second-last digit **7**) | Infinite scroll |
| **Bonus** | Dark mode toggle remembered after restart |

---

## Screenshots

Taken on an iPhone running the app in Expo Go (dark mode).

<table>
  <tr>
    <th>Splash</th>
    <th>Login</th>
    <th>Home (infinite feed)</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/splash.png" alt="Animated splash screen" width="220" /></td>
    <td><img src="docs/screenshots/login.jpg" alt="Login screen with validation and demo account" width="220" /></td>
    <td><img src="docs/screenshots/home.jpg" alt="Home feed with league progress and sport filters" width="220" /></td>
  </tr>
  <tr>
    <th>Team details</th>
    <th>Favourites</th>
    <th>Twist: loading the next league</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/details.png" alt="Team details loaded by id, with favourite toggle and facts" width="220" /></td>
    <td><img src="docs/screenshots/favourites.png" alt="Favourites tab with three saved teams" width="220" /></td>
    <td><img src="docs/screenshots/infinite-scroll.png" alt="Bottom of the feed loading the NFL page, with back-to-top button" width="220" /></td>
  </tr>
  <tr>
    <th>Favourites (empty state)</th>
    <th>Profile</th>
    <th></th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/favourites-empty.jpg" alt="Favourites empty state with call to action" width="220" /></td>
    <td><img src="docs/screenshots/profile.png" alt="Profile with favourites count, theme selector and logout" width="220" /></td>
    <td></td>
  </tr>
</table>

---

## Setup

**Requirements:** Node.js 20+, npm, and either the **Expo Go** app on a phone or an Android emulator / iOS simulator.

```bash
git clone https://github.com/Chamalka-heshi/scoreline.git
cd scoreline
npm ci                 # install exact dependency versions from the lockfile
npx expo start         # start the dev server, then scan the QR code with Expo Go
```

Press `a` for an Android emulator or `i` for an iOS simulator.

**Demo login** (DummyJSON test user):

| Username | Password |
|---|---|
| `emilys` | `emilyspass` |

Registration calls DummyJSON's `POST /users/add`. DummyJSON does not really save new users, so after registering, the app returns to Login with the username filled in. Sign in with the demo account above.

### Scripts

| Command | What it does |
|---|---|
| `npm start` | Expo dev server |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (`expo lint`) |
| `npm test` | Jest unit and integration tests |
| `npm run verify` | Typecheck, lint and tests in one go |

---

## Tech stack

| Concern | Library | Where it is used |
|---|---|---|
| Language | TypeScript (strict) | everywhere |
| Framework | Expo SDK 58 / React Native 0.88 | `App.tsx`, `app.json` |
| Navigation | React Navigation v7 (native-stack and bottom-tabs) | `src/navigation/` |
| State and async logic | Redux Toolkit and RTK Query | `src/app/store.ts`, `src/features/*/api` |
| Forms and validation | react-hook-form and Zod | `src/features/auth/validation`, auth screens |
| Secure token storage | expo-secure-store (iOS Keychain / Android Keystore) | `src/features/auth/services/tokenStorage.ts` |
| Saving favourites and theme | AsyncStorage, written by RTK listener middleware | `src/app/persistence.ts`, `src/shared/storage` |
| Images | expo-image (cached) | `TeamBadge`, `TeamDetailsScreen` |
| Haptics | expo-haptics | `src/shared/utils/haptics.ts` |
| Font | Plus Jakarta Sans (`@expo-google-fonts/plus-jakarta-sans`), one file per weight | `src/shared/theme/tokens.ts`, `App.tsx` |
| Splash | expo-splash-screen (native) handing over to an animated splash | `app.json`, `src/shared/ui/AnimatedSplash.tsx` |
| Icons | Feather (`@expo/vector-icons`) | all icons |
| Testing | Jest (`jest-expo`) | `**/__tests__/` |
| APIs | [DummyJSON](https://dummyjson.com) (auth), [TheSportsDB](https://www.thesportsdb.com/free_sports_api) (teams) | `src/shared/config/api.ts` |

---

## Architecture overview

```
src/
├── app/                 # store, typed hooks, persistence listener
├── navigation/          # RootNavigator (auth gate), AuthNavigator, MainTabs, types.ts
├── features/
│   ├── auth/            # api, screens, services/tokenStorage, store, validation
│   ├── teams/           # api, components, hooks/useTeamsFeed, screens, utils/pagination
│   ├── favourites/      # components/FavouriteButton, hooks, screens, store
│   ├── onboarding/      # first-launch welcome slides, persisted 'seen' flag
│   └── profile/         # profile screen, logout, theme selector
└── shared/              # config, storage, theme (tokens + provider), ui (Button, Screen, StateView…)
```

The app is split into three layers, and each feature has its own copy of them:

```
  Screens / components  ──►  hooks (useTeamsFeed, useFavourite)  ──►  Redux store
         (UI only)               (screen logic)                    ├─ RTK Query APIs ──► DummyJSON / TheSportsDB
                                                                   ├─ slices (auth, favourites, theme)
                                                                   └─ listener middleware ──► AsyncStorage
                                                   auth token ──► SecureStore (Keychain / Keystore)
```

### Navigation

```
RootNavigator (auth gate)
├── AuthNavigator (stack):     Welcome (first launch only) ─► Login ─► Register
└── MainTabs (bottom tabs)
    ├── HomeTab (stack):       Teams ─► TeamDetails { teamId }
    ├── FavouritesTab (stack): FavouritesList ─► TeamDetails { teamId }
    └── ProfileTab
```

Route params are typed in `src/navigation/types.ts`. `TeamDetails` gets **only `teamId`** and loads its own data with `useGetTeamByIdQuery`.

---

## State management choice: Redux Toolkit + RTK Query

- **RTK Query** handles everything that comes from the server (login, register, `auth/me`, team feed, team lookup). It gives loading and error flags, caching, request de-duplication and `refetch` for retry buttons without hand-written thunks or reducers.
- **Plain slices** hold the app's own state: `auth` (user and status), `favourites` and `theme`.
- **Listener middleware** (`src/app/persistence.ts`) watches favourite and theme actions and writes them to AsyncStorage. Reducers stay pure and screens never touch storage.

---

## Twist: infinite scroll

TheSportsDB's free API has **no page/offset parameters**. Each league query returns a small set of teams. So:

1. **One page = one league.** `utils/pagination.ts` holds an ordered list of 21 leagues. Page `n` loads the `n`th league.
2. **One shared cache entry.** In `teamsApi.getTeamsFeed`, `serializeQueryArgs` gives every page the same cache key, and `merge` adds each new page onto the existing list.
3. **No duplicates.** `mergeUniqueTeams` skips any team id already in the list, because one club can appear in more than one league. Stale or repeated responses (`incoming.page <= current.page`) are ignored.
4. **Loading more.** `FlatList.onEndReached` calls `loadMore()` in `useTeamsFeed`. It does nothing while a request is in flight, after an error or on the last page. `FeedFooter` names the league being fetched ("Loading NBA…"), shows an inline **Retry** button if a page fails, and says when every league has been loaded.
5. **Progress you can see.** The Home header shows "3 of 21 leagues loaded · scroll for more", so the user knows there is more below.
6. **Pull-to-refresh** re-fetches page 0. Because `merge` returns the incoming data for page 0, the list is **replaced**, not appended.

These rules are covered by `pagination.test.ts` and `teamsApi.test.ts`.

---

## Key decisions

1. **I used RTK Query rather than writing thunks.** Nearly every request in this app just fetches something and shows it. With thunks I would have needed a slice, three action cases and my own loading and error flags for each request. RTK Query already gives me `isLoading`, `isError` and `refetch`, so a screen only decides what to show in each case, and my retry buttons simply call `refetch`. The biggest win was the infinite scroll: `serializeQueryArgs` and `merge` let me keep every page in a single cache entry instead of writing my own pagination reducer.

2. **I grouped the code by feature, not by file type.** I didn't want one big `screens/` folder and one big `api/` folder. Each feature (`auth`, `teams`, `favourites`, `onboarding`, `profile`) has its own api, store, screens, components and hooks, so a change to favourites only touches the favourites folder. Screens only draw the UI and get their data from hooks. Anything used by more than one feature, like the theme tokens, `AppButton` and `StateView`, lives in `src/shared`.

3. **I stayed on Expo and used expo-secure-store for the token.** The brief allows Expo, and Expo meant I could test on my own phone with Expo Go instead of setting up Android Studio and Xcode. `expo-secure-store` saves the token in the iOS Keychain and Android Keystore, which is the same place `react-native-keychain` would use. I set it to `WHEN_UNLOCKED_THIS_DEVICE_ONLY` so the token is never copied into backups. Favourites and the theme are not secret, so they go in AsyncStorage. Logging out deletes the token and clears the auth state.

4. **Each page of the feed is one league.** TheSportsDB's free API has no page or offset parameter, which was a problem for my infinite-scroll twist. I didn't want to download one huge list and cut it into pieces, because that would only look like infinite scroll. So I made an ordered list of 21 leagues and load one league per page as the user scrolls. Some clubs play in more than one league, so `mergeUniqueTeams` drops any team id that is already in the list.

5. **Storage is handled by listener middleware.** Reducers must stay pure, and I didn't want screens calling AsyncStorage directly. A listener watches the favourite, theme and onboarding actions and saves the new state after each one. When the app starts, `hydratePersistedState` reads everything back while the splash screen is still showing, so the app never flashes empty favourites or the wrong theme.

---

## Release builds (deployment-ready)

The app is configured to be built for the stores. Nothing has been published.

| What | Where |
|---|---|
| App IDs `com.chamalkaheshi.scoreline` (Android `package`, iOS `bundleIdentifier`) | `app.json` |
| Version `1.0.0`, Android `versionCode` 1, iOS `buildNumber` 1 | `app.json` |
| Branded icon, adaptive icon (with monochrome for Android 13+ themed icons), splash and favicon | `assets/` |
| Build profiles: `preview` makes an installable **APK**; `production` makes a Play Store **AAB** and raises the build number automatically | `eas.json` |
| Unused Android permissions blocked (`RECORD_AUDIO`, `SYSTEM_ALERT_WINDOW`), iOS export-compliance flag set | `app.json` |
| Error boundary, so an unexpected error shows a "Try again" screen instead of closing the app | `src/shared/ui/ErrorBoundary.tsx` |
| No secrets in the repo. The auth token lives only in SecureStore. Both APIs are public | `src/shared/config/api.ts` |

To build an APK later (needs a free Expo account):

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview
```

> The app ID can still be changed freely until the app is first uploaded to a store.

## Testing

37 Jest tests across 7 suites:

| Suite | Type | What it checks |
|---|---|---|
| `auth/validation/__tests__/authSchemas.test.ts` | Unit | Login and register rules: required fields, password length and number, email format, passwords must match, whitespace is trimmed |
| `favourites/store/__tests__/favouritesSlice.test.ts` | Reducer | Toggling a favourite on and off, newest first, removing, Undo putting a team back in place, loading from storage without duplicates |
| `teams/utils/__tests__/pagination.test.ts` | Unit | Merging without duplicates or changing the input, mapping pages to leagues, `hasMore`, team mapper defaults |
| `teams/utils/__tests__/sports.test.ts` | Unit | Counting teams per sport for the filter chips, sport labels and icons, the club-age label |
| `shared/utils/__tests__/greeting.test.ts` | Unit | Time-of-day greeting |
| `onboarding/store/__tests__/onboardingSlice.test.ts` | Reducer | The welcome shows on a fresh install, is marked seen, and the flag is restored |
| `teams/api/__tests__/teamsApi.test.ts` | Integration | The real store with mocked `fetch`: the next page is added without duplicates, pull-to-refresh replaces the list |

```bash
npm test
```

---

## UI and accessibility

- All colours, spacing, font sizes, corner radii and icon sizes come from `src/shared/theme/tokens.ts`. Light and dark palettes share the same token names.
- Every tappable element is at least **48 dp** (`MIN_TOUCH`). Buttons have `accessibilityLabel` and `accessibilityRole`.
- The team grid uses `useColumns`, so tablets and landscape screens get more columns.
- Every data screen has loading, error-with-retry and empty states through the shared `StateView` component.

### Launch experience

1. **Native splash.** The pulse logo on brand green, configured in `app.json` and shown while JavaScript loads.
2. **Animated splash** (`AnimatedSplash.tsx`). It first draws an identical screen, then hides the native one, so there's no flash. The logo **beats like a heartbeat**, the name slides in, and once the session and saved data are ready the logo zooms away to reveal the app. **Tap the logo** to make it beat again, or **tap anywhere** to skip. With the phone's *Reduce Motion* setting on, it uses a plain fade instead. If checking the session is slow, it says so.
3. **Welcome slides (first launch only).** Three swipeable pages with animated page dots, *Skip*, and *Next / Get started*. A persisted flag means they never show again.

### Interaction details

| Detail | Why |
|---|---|
| **Skeleton cards** while the feed and details load | The layout appears straight away, so nothing jumps when data arrives |
| **Cards shrink slightly under the finger** (`PressableScale`) | Taps feel physical, not just a colour change |
| **The favourite star pops** and the phone gives a short **haptic** buzz | Clear confirmation that a team was saved |
| **Undo toast** when a favourite is removed | A mis-tap on a small star shouldn't lose a saved team. Undo puts it back in its old position |
| **Sport filter chips** built from the teams loaded so far | Narrows the feed. If a filter matches nothing yet, the app offers to load the next league rather than fetching in the background without asking |
| **Back-to-top button**, and tapping the Home tab again scrolls up | Long infinite lists need a quick way back |
| **"Read more"** on long team descriptions | TheSportsDB descriptions can run to several paragraphs |
| **Auto / Light / Dark** selector | Auto follows the phone's setting. A manual choice is saved |
| **Confirmation before logging out** | Logging out is a step users don't want to trigger by accident |

---

## AI usage

See [AI_USAGE.md](AI_USAGE.md).

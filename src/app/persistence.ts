import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';

import {
  favouriteRemoved,
  favouriteRestored,
  favouritesHydrated,
  favouriteToggled,
  type FavouriteTeam,
} from '../features/favourites/store/favouritesSlice';
import { onboardingCompleted, onboardingHydrated } from '../features/onboarding/store/onboardingSlice';
import { readJson, STORAGE_KEYS, writeJson } from '../shared/storage/appStorage';
import { themeModeSet, type ThemeMode } from '../shared/theme/themeSlice';

/**
 * Persistence is a side effect, so it lives in listener middleware rather than
 * in reducers (which must stay pure) or in screens (which should not know
 * about storage).
 */
export const persistenceListener = createListenerMiddleware();

interface PersistedSlices {
  favourites: { ids: string[]; byId: Record<string, FavouriteTeam> };
  theme: { mode: ThemeMode };
}

persistenceListener.startListening({
  matcher: isAnyOf(favouriteToggled, favouriteRemoved, favouriteRestored),
  effect: async (_action, api) => {
    const { favourites } = api.getState() as PersistedSlices;
    const ordered = favourites.ids.map((id) => favourites.byId[id]);
    await writeJson(STORAGE_KEYS.favourites, ordered);
  },
});

persistenceListener.startListening({
  actionCreator: themeModeSet,
  effect: async (action) => {
    await writeJson(STORAGE_KEYS.themeMode, action.payload);
  },
});

persistenceListener.startListening({
  actionCreator: onboardingCompleted,
  effect: async () => {
    await writeJson(STORAGE_KEYS.onboardingSeen, true);
  },
});

const isThemeMode = (value: unknown): value is ThemeMode =>
  value === 'system' || value === 'light' || value === 'dark';

type HydrationAction =
  | ReturnType<typeof favouritesHydrated>
  | ReturnType<typeof themeModeSet>
  | ReturnType<typeof onboardingHydrated>;

/**
 * Loads persisted favourites, theme and the onboarding flag on launch.
 * favouritesHydrated is dispatched last because the app treats it as "storage is ready".
 */
export const hydratePersistedState = async (dispatch: (action: HydrationAction) => unknown): Promise<void> => {
  const [favourites, mode, onboardingSeen] = await Promise.all([
    readJson<FavouriteTeam[]>(STORAGE_KEYS.favourites),
    readJson<unknown>(STORAGE_KEYS.themeMode),
    readJson<unknown>(STORAGE_KEYS.onboardingSeen),
  ]);
  dispatch(onboardingHydrated(onboardingSeen === true));
  if (isThemeMode(mode)) dispatch(themeModeSet(mode));
  dispatch(favouritesHydrated(Array.isArray(favourites) ? favourites : []));
};

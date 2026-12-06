import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';

import {
  favouriteRemoved,
  favouritesHydrated,
  favouriteToggled,
  type FavouriteTeam,
} from '../features/favourites/store/favouritesSlice';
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
  matcher: isAnyOf(favouriteToggled, favouriteRemoved),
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

const isThemeMode = (value: unknown): value is ThemeMode =>
  value === 'system' || value === 'light' || value === 'dark';

/** Loads persisted favourites + theme into the store on launch. */
export const hydratePersistedState = async (
  dispatch: (action: ReturnType<typeof favouritesHydrated> | ReturnType<typeof themeModeSet>) => unknown,
): Promise<void> => {
  const [favourites, mode] = await Promise.all([
    readJson<FavouriteTeam[]>(STORAGE_KEYS.favourites),
    readJson<unknown>(STORAGE_KEYS.themeMode),
  ]);
  dispatch(favouritesHydrated(Array.isArray(favourites) ? favourites : []));
  if (isThemeMode(mode)) dispatch(themeModeSet(mode));
};

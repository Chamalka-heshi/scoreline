import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { Team } from '../../teams/types';

/**
 * A lightweight snapshot of a team, so the Favourites tab renders instantly
 * (and offline) after a restart without re-fetching every team.
 */
export interface FavouriteTeam {
  id: string;
  name: string;
  sport: string;
  league: string;
  country: string;
  badgeUrl: string | null;
}

export interface FavouritesState {
  /** Ids in the order they were added (newest first). */
  ids: string[];
  byId: Record<string, FavouriteTeam>;
  hydrated: boolean;
}

export const initialFavouritesState: FavouritesState = { ids: [], byId: {}, hydrated: false };

export const toFavourite = (team: Team | FavouriteTeam): FavouriteTeam => ({
  id: team.id,
  name: team.name,
  sport: team.sport,
  league: team.league,
  country: team.country,
  badgeUrl: team.badgeUrl,
});

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState: initialFavouritesState,
  reducers: {
    favouriteToggled(state, action: PayloadAction<FavouriteTeam>) {
      const team = action.payload;
      if (state.byId[team.id]) {
        delete state.byId[team.id];
        state.ids = state.ids.filter((id) => id !== team.id);
      } else {
        state.byId[team.id] = team;
        state.ids.unshift(team.id);
      }
    },
    favouriteRemoved(state, action: PayloadAction<string>) {
      delete state.byId[action.payload];
      state.ids = state.ids.filter((id) => id !== action.payload);
    },
    /** Undo for a removal: puts the team back at the position it was taken from. */
    favouriteRestored(state, action: PayloadAction<{ team: FavouriteTeam; index: number }>) {
      const { team, index } = action.payload;
      if (state.byId[team.id]) return;
      state.byId[team.id] = team;
      const at = Math.min(Math.max(index, 0), state.ids.length);
      state.ids.splice(at, 0, team.id);
    },
    favouritesHydrated(state, action: PayloadAction<FavouriteTeam[]>) {
      state.ids = [];
      state.byId = {};
      for (const team of action.payload) {
        if (!state.byId[team.id]) {
          state.byId[team.id] = team;
          state.ids.push(team.id);
        }
      }
      state.hydrated = true;
    },
  },
});

export const { favouriteToggled, favouriteRemoved, favouriteRestored, favouritesHydrated } =
  favouritesSlice.actions;
export default favouritesSlice.reducer;

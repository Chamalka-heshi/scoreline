import { useCallback } from 'react';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { favouriteToggled, toFavourite, type FavouriteTeam } from '../store/favouritesSlice';
import type { Team } from '../../teams/types';

export const useIsFavourite = (id: string): boolean =>
  useAppSelector((s) => Boolean(s.favourites.byId[id]));

/** Returns a stable toggle callback usable from cards, details and the favourites list. */
export const useToggleFavourite = () => {
  const dispatch = useAppDispatch();
  return useCallback(
    (team: Team | FavouriteTeam) => dispatch(favouriteToggled(toFavourite(team))),
    [dispatch],
  );
};

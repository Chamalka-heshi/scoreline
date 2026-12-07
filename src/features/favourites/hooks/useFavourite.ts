import { useCallback } from 'react';

import { useAppDispatch, useAppSelector, useAppStore } from '../../../app/hooks';
import { useToast } from '../../../shared/ui/Toast';
import { haptics } from '../../../shared/utils/haptics';
import type { Team } from '../../teams/types';
import { favouriteRestored, favouriteToggled, toFavourite, type FavouriteTeam } from '../store/favouritesSlice';

export const useIsFavourite = (id: string): boolean =>
  useAppSelector((s) => Boolean(s.favourites.byId[id]));

/**
 * Stable toggle used by cards, details and the favourites list.
 * Adding gives a success buzz; removing shows a toast with Undo, because
 * a mis-tap on a small star shouldn't silently lose a saved team.
 */
export const useToggleFavourite = () => {
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const showToast = useToast();

  return useCallback(
    (team: Team | FavouriteTeam) => {
      const snapshot = toFavourite(team);
      // Read at tap time (not via a selector) so the callback stays stable for memoised cards.
      const index = store.getState().favourites.ids.indexOf(snapshot.id);
      dispatch(favouriteToggled(snapshot));

      if (index === -1) {
        haptics.success();
        showToast({ message: `${snapshot.name} added to favourites`, icon: 'star' });
        return;
      }

      haptics.light();
      showToast({
        message: `Removed ${snapshot.name}`,
        icon: 'trash-2',
        action: {
          label: 'Undo',
          onPress: () => {
            haptics.select();
            dispatch(favouriteRestored({ team: snapshot, index }));
          },
        },
      });
    },
    [dispatch, store, showToast],
  );
};

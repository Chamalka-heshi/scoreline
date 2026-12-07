import reducer, {
  favouriteRemoved,
  favouriteRestored,
  favouritesHydrated,
  favouriteToggled,
  initialFavouritesState,
  type FavouriteTeam,
} from '../favouritesSlice';

const team = (id: string, name = `Team ${id}`): FavouriteTeam => ({
  id,
  name,
  sport: 'Soccer',
  league: 'English Premier League',
  country: 'England',
  badgeUrl: null,
});

describe('favouritesSlice', () => {
  it('adds a team on first toggle and removes it on the second', () => {
    const added = reducer(initialFavouritesState, favouriteToggled(team('1')));
    expect(added.ids).toEqual(['1']);
    expect(added.byId['1'].name).toBe('Team 1');

    const removed = reducer(added, favouriteToggled(team('1')));
    expect(removed.ids).toEqual([]);
    expect(removed.byId['1']).toBeUndefined();
  });

  it('keeps newest favourites first', () => {
    let state = reducer(initialFavouritesState, favouriteToggled(team('1')));
    state = reducer(state, favouriteToggled(team('2')));
    expect(state.ids).toEqual(['2', '1']);
  });

  it('removes a favourite by id', () => {
    let state = reducer(initialFavouritesState, favouriteToggled(team('1')));
    state = reducer(state, favouriteToggled(team('2')));
    state = reducer(state, favouriteRemoved('1'));
    expect(state.ids).toEqual(['2']);
  });

  it('hydrates from storage, ignoring duplicates, and marks itself hydrated', () => {
    const state = reducer(initialFavouritesState, favouritesHydrated([team('1'), team('2'), team('1')]));
    expect(state.ids).toEqual(['1', '2']);
    expect(state.hydrated).toBe(true);
  });

  it('undo puts a removed team back where it was', () => {
    let state = reducer(initialFavouritesState, favouritesHydrated([team('a'), team('b'), team('c')]));
    state = reducer(state, favouriteToggled(team('b')));
    expect(state.ids).toEqual(['a', 'c']);
    state = reducer(state, favouriteRestored({ team: team('b'), index: 1 }));
    expect(state.ids).toEqual(['a', 'b', 'c']);
  });

  it('undo is ignored if the team was already re-added', () => {
    let state = reducer(initialFavouritesState, favouriteToggled(team('1')));
    state = reducer(state, favouriteRestored({ team: team('1'), index: 0 }));
    expect(state.ids).toEqual(['1']);
  });
});

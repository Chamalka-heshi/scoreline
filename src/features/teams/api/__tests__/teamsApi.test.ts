import { createStore } from '../../../../app/store';
import { LEAGUE_PAGES } from '../../utils/pagination';
import { teamsApi } from '../teamsApi';

const apiTeam = (id: string) => ({
  idTeam: id,
  strTeam: `Team ${id}`,
  strTeamShort: null,
  strSport: 'Soccer',
  strLeague: 'League',
  strCountry: 'Country',
  strStadium: null,
  strLocation: null,
  intFormedYear: null,
  strWebsite: null,
  strDescriptionEN: null,
  strBadge: null,
  strBanner: null,
  strFanart1: null,
});

/** Fake TheSportsDB: page 0 => teams 1,2 ; page 1 => teams 2,3 (2 is a duplicate). */
const responses: Record<string, string[]> = {
  [LEAGUE_PAGES[0]]: ['1', '2'],
  [LEAGUE_PAGES[1]]: ['2', '3'],
};

beforeEach(() => {
  global.fetch = jest.fn(async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : 'url' in input ? input.url : input.toString());
    const ids = responses[url.searchParams.get('l') ?? ''] ?? [];
    return new Response(JSON.stringify({ teams: ids.map(apiTeam) }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;
});

// Reset RTK Query after each test so its cache-expiry timers don't outlive Jest.
const stores: ReturnType<typeof createStore>[] = [];
const makeStore = () => {
  const store = createStore();
  stores.push(store);
  return store;
};
afterEach(async () => {
  stores.splice(0).forEach((store) => store.dispatch(teamsApi.util.resetApiState()));
  // RTK's autoBatch enhancer schedules a requestAnimationFrame; let it flush.
  await new Promise((resolve) => setTimeout(resolve, 50));
});

const feedIds = (store: ReturnType<typeof createStore>) =>
  teamsApi.endpoints.getTeamsFeed.select(0)(store.getState()).data?.teams.map((t) => t.id);

describe('teamsApi infinite feed', () => {
  it('appends the next page into the same list without duplicates', async () => {
    const store = makeStore();

    await store.dispatch(teamsApi.endpoints.getTeamsFeed.initiate(0));
    expect(feedIds(store)).toEqual(['1', '2']);

    await store.dispatch(teamsApi.endpoints.getTeamsFeed.initiate(1));
    expect(feedIds(store)).toEqual(['1', '2', '3']);

    const feed = teamsApi.endpoints.getTeamsFeed.select(1)(store.getState()).data;
    expect(feed?.page).toBe(1);
    expect(feed?.hasMore).toBe(true);
  });

  it('replaces the list when page 0 is fetched again (pull-to-refresh)', async () => {
    const store = makeStore();
    await store.dispatch(teamsApi.endpoints.getTeamsFeed.initiate(0));
    await store.dispatch(teamsApi.endpoints.getTeamsFeed.initiate(1));

    await store.dispatch(teamsApi.endpoints.getTeamsFeed.initiate(0, { forceRefetch: true }));
    expect(feedIds(store)).toEqual(['1', '2']);
  });
});

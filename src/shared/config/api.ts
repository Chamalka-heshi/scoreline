export const API_CONFIG = {
  dummyJsonBaseUrl: 'https://dummyjson.com/',
  /** TheSportsDB public free-tier key ("123"). */
  sportsDbBaseUrl: 'https://www.thesportsdb.com/api/v1/json/123/',
  /** DummyJSON lets the client choose token lifetime; one day keeps demo sessions alive. */
  tokenLifetimeMins: 60 * 24,
} as const;

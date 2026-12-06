import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { API_CONFIG } from '../../../shared/config/api';
import type { ApiTeamsResponse, Team } from '../types';
import { getLeagueForPage, hasMorePages, mergeUniqueTeams, FIRST_PAGE } from '../utils/pagination';
import { mapApiTeam } from '../utils/teamMapper';

/** Accumulated state of the infinite list, kept as ONE cache entry. */
export interface TeamsFeed {
  teams: Team[];
  /** Last page successfully merged into `teams`. */
  page: number;
  hasMore: boolean;
}

export const teamsApi = createApi({
  reducerPath: 'teamsApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_CONFIG.sportsDbBaseUrl }),
  endpoints: (build) => ({
    /**
     * Infinite-scroll feed. The arg is the page index (one league per page).
     *  - serializeQueryArgs: every page shares the same cache key, so results accumulate.
     *  - merge: page 0 replaces the list (pull-to-refresh); later pages append
     *    with de-duplication by team id.
     *  - forceRefetch: fetch again whenever the requested page changes.
     */
    getTeamsFeed: build.query<TeamsFeed, number>({
      query: (page) => ({
        url: 'search_all_teams.php',
        params: { l: getLeagueForPage(page) ?? '' },
      }),
      transformResponse: (response: ApiTeamsResponse, _meta, page): TeamsFeed => ({
        teams: mergeUniqueTeams([], (response.teams ?? []).map(mapApiTeam)),
        page,
        hasMore: hasMorePages(page),
      }),
      serializeQueryArgs: ({ endpointName }) => endpointName,
      merge: (current, incoming, { arg }) => {
        if (arg === FIRST_PAGE) return incoming;
        // Ignore stale/duplicate page responses (e.g. a retried request).
        if (incoming.page <= current.page) return current;
        current.teams = mergeUniqueTeams(current.teams, incoming.teams);
        current.page = incoming.page;
        current.hasMore = incoming.hasMore;
        return current;
      },
      forceRefetch: ({ currentArg, previousArg }) => currentArg !== previousArg,
    }),

    /** Details screen loads its own data from just the id. */
    /** Returns null when the id does not exist, so the screen can show "not found". */
    getTeamById: build.query<Team | null, string>({
      query: (id) => ({ url: 'lookupteam.php', params: { id } }),
      transformResponse: (response: ApiTeamsResponse) => {
        const raw = response.teams?.[0];
        return raw ? mapApiTeam(raw) : null;
      },
    }),
  }),
});

export const { useGetTeamsFeedQuery, useGetTeamByIdQuery } = teamsApi;

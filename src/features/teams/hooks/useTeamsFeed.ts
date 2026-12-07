import { useCallback, useState } from 'react';

import { useAppDispatch } from '../../../app/hooks';
import { teamsApi, useGetTeamsFeedQuery } from '../api/teamsApi';
import { FIRST_PAGE, getLeagueForPage, LEAGUE_PAGES } from '../utils/pagination';

/**
 * Encapsulates the infinite-scroll behaviour so the screen only renders:
 *  - `loadMore`   requests the next page (guarded against duplicate calls)
 *  - `refresh`    pull-to-refresh: refetches page 0 which REPLACES the list
 *  - `retry`      re-requests the page that failed (initial or "load more")
 */
export const useTeamsFeed = () => {
  const dispatch = useAppDispatch();
  const [page, setPage] = useState(FIRST_PAGE);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data, error, isLoading, isFetching, isError, refetch } = useGetTeamsFeedQuery(page);

  const teams = data?.teams ?? [];
  const hasMore = data?.hasMore ?? true;
  const isLoadingMore = isFetching && !isRefreshing && page > FIRST_PAGE;

  const loadMore = useCallback(() => {
    // Never request a page while one is in flight, after an error (the user
    // retries explicitly) or once the last page has been reached.
    if (!data || isFetching || isError || !data.hasMore) return;
    setPage(data.page + 1);
  }, [data, isFetching, isError]);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      // Fetch page 0 into the shared cache entry; `merge` replaces the list.
      await dispatch(
        teamsApi.endpoints.getTeamsFeed.initiate(FIRST_PAGE, { forceRefetch: true, subscribe: false }),
      );
      setPage(FIRST_PAGE);
    } finally {
      setIsRefreshing(false);
    }
  }, [dispatch]);

  return {
    teams,
    hasMore,
    error,
    /** First page loading with nothing to show yet. */
    isInitialLoading: isLoading,
    /** Failed before any data arrived: show a full-screen error. */
    isInitialError: isError && teams.length === 0,
    /** A later page failed: keep the list and show an inline retry footer. */
    isLoadMoreError: isError && teams.length > 0,
    isLoadingMore,
    isRefreshing,
    /** Progress through the league "pages", shown in the Home header. */
    leaguesLoaded: data ? data.page + 1 : 0,
    totalLeagues: LEAGUE_PAGES.length,
    /** The league the next scroll will bring in, for the "up next" hint. */
    nextLeague: data?.hasMore ? getLeagueForPage(data.page + 1) : undefined,
    loadMore,
    refresh,
    retry: refetch,
  };
};

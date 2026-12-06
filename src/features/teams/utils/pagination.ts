import type { Team } from '../types';

/**
 * TheSportsDB's free API has no real pagination: each league request returns
 * at most 10 teams. We therefore treat every league as one "page" and walk
 * through this ordered list as the user scrolls.
 */
export const LEAGUE_PAGES = [
  'English Premier League',
  'NBA',
  'Spanish La Liga',
  'NFL',
  'German Bundesliga',
  'MLB',
  'Italian Serie A',
  'NHL',
  'French Ligue 1',
  'Indian Premier League',
  'Dutch Eredivisie',
  'American Major League Soccer',
  'Portuguese Primeira Liga',
  'Scottish Premier League',
  'English League Championship',
  'Brazilian Serie A',
  'Argentinian Primera Division',
  'Japanese J1 League',
  'Australian A-League',
  'Turkish Super Lig',
  'Belgian Pro League',
] as const;

export const FIRST_PAGE = 0;

export const getLeagueForPage = (page: number): string | undefined => LEAGUE_PAGES[page];

export const hasMorePages = (page: number, totalPages: number = LEAGUE_PAGES.length): boolean =>
  page + 1 < totalPages;

/**
 * Appends `incoming` to `existing`, skipping any team whose id is already in
 * the list (a club can appear in more than one league), so the rendered list
 * never contains duplicates and FlatList keys stay unique.
 */
export const mergeUniqueTeams = (existing: readonly Team[], incoming: readonly Team[]): Team[] => {
  const seen = new Set(existing.map((t) => t.id));
  const merged = [...existing];
  for (const team of incoming) {
    if (!seen.has(team.id)) {
      seen.add(team.id);
      merged.push(team);
    }
  }
  return merged;
};

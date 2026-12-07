import type Feather from '@expo/vector-icons/Feather';

type FeatherName = keyof typeof Feather.glyphMap;

/** Feather has no sport icons, so each sport gets the closest shape. */
const SPORT_ICONS: Record<string, FeatherName> = {
  Soccer: 'circle',
  Basketball: 'target',
  'American Football': 'shield',
  Baseball: 'disc',
  'Ice Hockey': 'zap',
  Cricket: 'award',
};

export const sportIcon = (sport: string): FeatherName => SPORT_ICONS[sport] ?? 'activity';

/** Soccer is "Football" everywhere except the API. */
export const sportLabel = (sport: string): string => (sport === 'Soccer' ? 'Football' : sport);

/**
 * Counts teams per sport, most common first (ties alphabetical),
 * so filter chips list what's actually in the loaded feed.
 */
export const countBySport = (teams: readonly { sport: string }[]): { sport: string; count: number }[] => {
  const counts = new Map<string, number>();
  for (const { sport } of teams) counts.set(sport, (counts.get(sport) ?? 0) + 1);
  return [...counts.entries()]
    .map(([sport, count]) => ({ sport, count }))
    .sort((a, b) => b.count - a.count || a.sport.localeCompare(b.sport));
};

/** "Founded 1878" → "148 years" (given the current year, for testability). */
export const yearsSince = (formedYear: number, currentYear: number): string => {
  const years = currentYear - formedYear;
  if (years <= 0) return 'New this year';
  return years === 1 ? '1 year' : `${years} years`;
};

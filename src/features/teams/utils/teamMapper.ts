import type { ApiTeam, Team } from '../types';

const toNumber = (value: string | null): number | null => {
  if (!value) return null;
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? n : null;
};

const toUrl = (value: string | null): string | null => {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
};

/** Converts TheSportsDB's loosely-typed team into our clean Team model. */
export const mapApiTeam = (raw: ApiTeam): Team => ({
  id: raw.idTeam,
  name: raw.strTeam,
  shortName: raw.strTeamShort || null,
  sport: raw.strSport || 'Unknown sport',
  league: raw.strLeague || 'Unknown league',
  country: raw.strCountry || 'Unknown country',
  badgeUrl: raw.strBadge || null,
  bannerUrl: raw.strBanner || raw.strFanart1 || null,
  stadium: raw.strStadium || null,
  location: raw.strLocation || null,
  formedYear: toNumber(raw.intFormedYear),
  website: toUrl(raw.strWebsite),
  description: raw.strDescriptionEN?.trim() || 'No description available.',
});

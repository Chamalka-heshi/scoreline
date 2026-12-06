/** Raw team object returned by TheSportsDB (only the fields we use). */
export interface ApiTeam {
  idTeam: string;
  strTeam: string;
  strTeamShort: string | null;
  strSport: string | null;
  strLeague: string | null;
  strCountry: string | null;
  strStadium: string | null;
  strLocation: string | null;
  intFormedYear: string | null;
  strWebsite: string | null;
  strDescriptionEN: string | null;
  strBadge: string | null;
  strBanner: string | null;
  strFanart1: string | null;
}

/** Response shape shared by search_all_teams.php and lookupteam.php. */
export interface ApiTeamsResponse {
  teams: ApiTeam[] | null;
}

/** App-level team model: clean, non-nullable where it matters. */
export interface Team {
  id: string;
  name: string;
  shortName: string | null;
  sport: string;
  league: string;
  country: string;
  badgeUrl: string | null;
  bannerUrl: string | null;
  stadium: string | null;
  location: string | null;
  formedYear: number | null;
  website: string | null;
  description: string;
}


import type { ApiTeam, Team } from '../../types';
import { getLeagueForPage, hasMorePages, LEAGUE_PAGES, mergeUniqueTeams } from '../pagination';
import { mapApiTeam } from '../teamMapper';

const team = (id: string): Team => ({
  id,
  name: `Team ${id}`,
  shortName: null,
  sport: 'Soccer',
  league: 'League',
  country: 'Country',
  badgeUrl: null,
  bannerUrl: null,
  stadium: null,
  location: null,
  formedYear: null,
  website: null,
  description: '',
});

describe('mergeUniqueTeams', () => {
  it('appends new teams in order', () => {
    const merged = mergeUniqueTeams([team('1'), team('2')], [team('3'), team('4')]);
    expect(merged.map((t) => t.id)).toEqual(['1', '2', '3', '4']);
  });

  it('never produces duplicate ids across pages', () => {
    const merged = mergeUniqueTeams([team('1'), team('2')], [team('2'), team('3'), team('3')]);
    expect(merged.map((t) => t.id)).toEqual(['1', '2', '3']);
  });

  it('does not mutate the existing list', () => {
    const existing = [team('1')];
    mergeUniqueTeams(existing, [team('2')]);
    expect(existing).toHaveLength(1);
  });
});

describe('page helpers', () => {
  it('maps each page index to a league', () => {
    expect(getLeagueForPage(0)).toBe(LEAGUE_PAGES[0]);
    expect(getLeagueForPage(LEAGUE_PAGES.length)).toBeUndefined();
  });

  it('reports whether another page exists', () => {
    expect(hasMorePages(0, 3)).toBe(true);
    expect(hasMorePages(1, 3)).toBe(true);
    expect(hasMorePages(2, 3)).toBe(false);
  });
});

describe('mapApiTeam', () => {
  const raw: ApiTeam = {
    idTeam: '133604',
    strTeam: 'Arsenal',
    strTeamShort: 'ARS',
    strSport: 'Soccer',
    strLeague: 'English Premier League',
    strCountry: 'England',
    strStadium: 'Emirates Stadium',
    strLocation: 'London',
    intFormedYear: '1892',
    strWebsite: 'www.arsenal.com',
    strDescriptionEN: '  Arsenal Football Club...  ',
    strBadge: 'https://r2.thesportsdb.com/badge.png',
    strBanner: null,
    strFanart1: 'https://r2.thesportsdb.com/fanart.jpg',
  };

  it('normalises numbers, urls and fallbacks', () => {
    const team = mapApiTeam(raw);
    expect(team.id).toBe('133604');
    expect(team.formedYear).toBe(1892);
    expect(team.website).toBe('https://www.arsenal.com');
    expect(team.description).toBe('Arsenal Football Club...');
    expect(team.bannerUrl).toBe(raw.strFanart1);
  });

  it('fills sensible defaults for missing fields', () => {
    const team = mapApiTeam({ ...raw, strSport: null, intFormedYear: '0', strDescriptionEN: null, strWebsite: '' });
    expect(team.sport).toBe('Unknown sport');
    expect(team.formedYear).toBeNull();
    expect(team.description).toBe('No description available.');
    expect(team.website).toBeNull();
  });
});

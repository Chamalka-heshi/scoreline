import { countBySport, sportIcon, sportLabel, yearsSince } from '../sports';

describe('countBySport', () => {
  it('counts teams per sport, most common first', () => {
    const teams = [{ sport: 'Basketball' }, { sport: 'Soccer' }, { sport: 'Soccer' }];
    expect(countBySport(teams)).toEqual([
      { sport: 'Soccer', count: 2 },
      { sport: 'Basketball', count: 1 },
    ]);
  });

  it('breaks ties alphabetically so chip order is stable between renders', () => {
    const teams = [{ sport: 'Ice Hockey' }, { sport: 'Baseball' }];
    expect(countBySport(teams).map((s) => s.sport)).toEqual(['Baseball', 'Ice Hockey']);
  });

  it('returns an empty list for no teams', () => {
    expect(countBySport([])).toEqual([]);
  });
});

describe('sport labels and icons', () => {
  it('shows Soccer as Football and leaves other sports alone', () => {
    expect(sportLabel('Soccer')).toBe('Football');
    expect(sportLabel('Basketball')).toBe('Basketball');
  });

  it('falls back to a generic icon for unknown sports', () => {
    expect(sportIcon('Curling')).toBe('activity');
  });
});

describe('yearsSince', () => {
  it('formats the age of a club', () => {
    expect(yearsSince(1878, 2026)).toBe('148 years');
    expect(yearsSince(2025, 2026)).toBe('1 year');
    expect(yearsSince(2026, 2026)).toBe('New this year');
  });
});

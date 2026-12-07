import { greetingForHour } from '../greeting';

describe('greetingForHour', () => {
  it.each([
    [2, 'Late night scouting'],
    [9, 'Good morning'],
    [14, 'Good afternoon'],
    [19, 'Good evening'],
    [22, 'Evening kick-off'],
  ])('hour %i → %s', (hour, expected) => {
    expect(greetingForHour(hour)).toBe(expected);
  });
});

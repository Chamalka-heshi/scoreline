/** Time-of-day greeting for the Home header. Takes the hour so it is easy to test. */
export const greetingForHour = (hour: number): string => {
  if (hour < 5) return 'Late night scouting';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 21) return 'Good evening';
  return 'Evening kick-off';
};

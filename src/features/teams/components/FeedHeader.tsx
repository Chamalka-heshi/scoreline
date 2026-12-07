import { ScrollView, Text, View } from 'react-native';

import { useTheme } from '../../../shared/theme/ThemeProvider';
import { Chip } from '../../../shared/ui/Chip';
import { greetingForHour } from '../../../shared/utils/greeting';
import { sportIcon, sportLabel } from '../utils/sports';

interface Props {
  firstName?: string;
  leaguesLoaded: number;
  totalLeagues: number;
  sports: { sport: string; count: number }[];
  selectedSport: string | null;
  onSelectSport: (sport: string | null) => void;
}

/**
 * Top of the Home feed. Kept deliberately short: who it's for, where you are
 * in the infinite feed, and a way to narrow it. Everything else lives on the cards.
 */
export const FeedHeader = ({
  firstName,
  leaguesLoaded,
  totalLeagues,
  sports,
  selectedSport,
  onSelectSport,
}: Props) => {
  const { colors, spacing, typography } = useTheme();
  const greeting = greetingForHour(new Date().getHours());

  return (
    <View style={{ gap: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.lg }}>
      <View style={{ gap: spacing.xs, paddingHorizontal: spacing.xs }}>
        <Text style={[typography.caption, { color: colors.textMuted }]} testID="home-greeting">
          {firstName ? `${greeting}, ${firstName}` : greeting}
        </Text>
        <Text style={[typography.hero, { color: colors.text }]} accessibilityRole="header">
          Find your team
        </Text>
        <Text
          style={[typography.caption, { color: colors.textMuted }]}
          accessibilityLabel={`${leaguesLoaded} of ${totalLeagues} leagues loaded. Scroll for more.`}
        >
          {leaguesLoaded} of {totalLeagues} leagues loaded · scroll for more
        </Text>
      </View>

      {sports.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: spacing.sm, paddingHorizontal: spacing.xs }}
          accessibilityLabel="Filter by sport"
        >
          <Chip label="All" selected={selectedSport === null} onPress={() => onSelectSport(null)} />
          {sports.map(({ sport }) => (
            <Chip
              key={sport}
              label={sportLabel(sport)}
              icon={sportIcon(sport)}
              selected={selectedSport === sport}
              onPress={() => onSelectSport(selectedSport === sport ? null : sport)}
            />
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
};

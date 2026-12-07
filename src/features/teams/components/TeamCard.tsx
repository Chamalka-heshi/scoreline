import Feather from '@expo/vector-icons/Feather';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../../shared/theme/ThemeProvider';
import { PressableScale } from '../../../shared/ui/PressableScale';
import { Skeleton } from '../../../shared/ui/Skeleton';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import { useIsFavourite, useToggleFavourite } from '../../favourites/hooks/useFavourite';
import type { FavouriteTeam } from '../../favourites/store/favouritesSlice';
import type { Team } from '../types';
import { sportIcon, sportLabel } from '../utils/sports';
import { TeamBadge } from './TeamBadge';

interface Props {
  team: Team | FavouriteTeam;
  onPress: (teamId: string) => void;
}

/** Card used by both the Home feed and the Favourites tab. */
const TeamCardComponent = ({ team, onPress }: Props) => {
  const { colors, spacing, radius, typography } = useTheme();
  const isFavourite = useIsFavourite(team.id);
  const toggleFavourite = useToggleFavourite();

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${team.name}, ${sportLabel(team.sport)}, ${team.league}`}
      accessibilityHint="Opens team details"
      onPress={() => onPress(team.id)}
      testID={`team-card-${team.id}`}
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.lg,
          paddingVertical: spacing.md,
          paddingLeft: spacing.md,
          paddingRight: spacing.xs,
          gap: spacing.md,
        },
      ]}
    >
      <TeamBadge uri={team.badgeUrl} />

      <View style={[styles.body, { gap: 2 }]}>
        <Text style={[typography.heading, { color: colors.text }]} numberOfLines={1}>
          {team.name}
        </Text>
        <View style={[styles.meta, { gap: spacing.xs }]}>
          <Feather name={sportIcon(team.sport)} size={12} color={colors.textMuted} />
          <Text style={[typography.caption, styles.shrink, { color: colors.textMuted }]} numberOfLines={1}>
            {sportLabel(team.sport)} · {team.country}
          </Text>
        </View>
      </View>

      <FavouriteButton active={isFavourite} teamName={team.name} onPress={() => toggleFavourite(team)} />
    </PressableScale>
  );
};

export const TeamCard = memo(TeamCardComponent);

/** Same footprint as a real card, so nothing jumps when data arrives. */
export const TeamCardSkeleton = () => {
  const { colors, spacing, radius } = useTheme();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.md, gap: spacing.md },
      ]}
    >
      <Skeleton width={56} height={56} radius={radius.md} />
      <View style={[styles.body, { gap: spacing.sm }]}>
        <Skeleton width="60%" height={16} />
        <Skeleton width="40%" height={12} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, flex: 1 },
  body: { flex: 1 },
  meta: { flexDirection: 'row', alignItems: 'center' },
  shrink: { flexShrink: 1 },
});

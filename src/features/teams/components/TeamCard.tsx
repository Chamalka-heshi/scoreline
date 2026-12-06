import { Feather } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../../shared/theme/ThemeProvider';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import { useIsFavourite, useToggleFavourite } from '../../favourites/hooks/useFavourite';
import type { FavouriteTeam } from '../../favourites/store/favouritesSlice';
import type { Team } from '../types';
import { TeamBadge } from './TeamBadge';

interface Props {
  team: Team | FavouriteTeam;
  onPress: (teamId: string) => void;
}

const SPORT_ICONS: Record<string, keyof typeof Feather.glyphMap> = {
  Soccer: 'circle',
  Basketball: 'target',
  'American Football': 'shield',
  Baseball: 'disc',
  'Ice Hockey': 'zap',
  Cricket: 'award',
};

/** Card used by both the Home feed and the Favourites tab. */
const TeamCardComponent = ({ team, onPress }: Props) => {
  const { colors, spacing, radius, typography } = useTheme();
  const isFavourite = useIsFavourite(team.id);
  const toggleFavourite = useToggleFavourite();
  const description = 'description' in team ? team.description : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${team.name}, ${team.league}`}
      accessibilityHint="Opens team details"
      onPress={() => onPress(team.id)}
      testID={`team-card-${team.id}`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: pressed ? colors.surfaceAlt : colors.surface,
          borderColor: colors.border,
          borderRadius: radius.lg,
          padding: spacing.md,
          gap: spacing.md,
        },
      ]}
    >
      <TeamBadge uri={team.badgeUrl} />

      <View style={[styles.body, { gap: spacing.xs }]}>
        <Text style={[typography.bodyBold, { color: colors.text }]} numberOfLines={1}>
          {team.name}
        </Text>
        <View style={[styles.meta, { gap: spacing.xs }]}>
          <Feather name={SPORT_ICONS[team.sport] ?? 'activity'} size={12} color={colors.primary} />
          <Text style={[typography.caption, { color: colors.primary }]} numberOfLines={1}>
            {team.sport} · {team.country}
          </Text>
        </View>
        <Text style={[typography.caption, { color: colors.textMuted }]} numberOfLines={description ? 2 : 1}>
          {description ?? team.league}
        </Text>
      </View>

      <FavouriteButton active={isFavourite} teamName={team.name} onPress={() => toggleFavourite(team)} />
    </Pressable>
  );
};

export const TeamCard = memo(TeamCardComponent);

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, flex: 1 },
  body: { flex: 1 },
  meta: { flexDirection: 'row', alignItems: 'center' },
});

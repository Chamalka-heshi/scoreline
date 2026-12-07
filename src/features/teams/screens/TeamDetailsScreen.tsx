import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { useLayoutEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { TeamDetailsScreenProps } from '../../../navigation/types';
import { useTheme } from '../../../shared/theme/ThemeProvider';
import { MIN_TOUCH } from '../../../shared/theme/tokens';
import { AppButton } from '../../../shared/ui/AppButton';
import { CONTENT_MAX_WIDTH } from '../../../shared/ui/Screen';
import { Skeleton } from '../../../shared/ui/Skeleton';
import { StateView } from '../../../shared/ui/StateView';
import { getErrorMessage } from '../../../shared/utils/errorMessage';
import { useIsFavourite, useToggleFavourite } from '../../favourites/hooks/useFavourite';
import { useGetTeamByIdQuery } from '../api/teamsApi';
import { TeamBadge } from '../components/TeamBadge';
import { sportIcon, sportLabel, yearsSince } from '../utils/sports';

const BADGE_SIZE = 88;
/** Descriptions from TheSportsDB can run to many paragraphs: show a taste first. */
const ABOUT_PREVIEW_LINES = 4;

interface InfoRowProps {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value: string;
}

const InfoRow = ({ icon, label, value }: InfoRowProps) => {
  const { colors, spacing, typography } = useTheme();
  return (
    <View style={[styles.infoRow, { gap: spacing.md, paddingVertical: spacing.sm }]}>
      <Feather name={icon} size={18} color={colors.primary} />
      <View style={styles.flex}>
        <Text style={[typography.overline, { color: colors.textMuted }]}>{label}</Text>
        <Text style={[typography.bodyBold, { color: colors.text }]}>{value}</Text>
      </View>
    </View>
  );
};

/** Mirrors the real layout so the screen doesn't jump when data lands. */
const DetailsSkeleton = () => {
  const { colors, spacing } = useTheme();
  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]} testID="state-loading">
      <Skeleton height={180} radius={0} />
      <View style={[styles.content, { padding: spacing.lg, gap: spacing.md, marginTop: -BADGE_SIZE / 2 }]}>
        <Skeleton width={BADGE_SIZE} height={BADGE_SIZE} radius={20} />
        <Skeleton width="65%" height={28} />
        <Skeleton width="40%" height={14} />
        <Skeleton height={48} radius={12} />
        <Skeleton height={140} radius={16} />
        <Skeleton height={14} />
        <Skeleton height={14} />
        <Skeleton width="80%" height={14} />
      </View>
    </View>
  );
};

export const TeamDetailsScreen = ({ route, navigation }: TeamDetailsScreenProps) => {
  const { teamId } = route.params;
  const { colors, spacing, radius, typography } = useTheme();
  const { data: team, error, isLoading, isError, refetch } = useGetTeamByIdQuery(teamId);
  const isFavourite = useIsFavourite(teamId);
  const toggleFavourite = useToggleFavourite();
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [aboutIsLong, setAboutIsLong] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({ title: team?.shortName ?? team?.name ?? '' });
  }, [navigation, team]);

  if (isLoading) return <DetailsSkeleton />;
  if (isError) return <StateView kind="error" message={getErrorMessage(error)} onRetry={refetch} />;
  if (!team) {
    return (
      <StateView
        kind="empty"
        icon="alert-circle"
        title="Team not found"
        message="This team may have been removed from TheSportsDB."
        action={{ title: 'Go back', onPress: () => navigation.goBack() }}
      />
    );
  }

  const age = team.formedYear ? yearsSince(team.formedYear, new Date().getFullYear()) : null;

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.scroll}>
      {team.bannerUrl ? (
        <Image
          source={{ uri: team.bannerUrl }}
          style={[styles.banner, { backgroundColor: colors.surfaceAlt }]}
          contentFit="cover"
          transition={250}
          accessibilityIgnoresInvertColors
        />
      ) : (
        // No artwork: a tinted panel with an oversized sport mark keeps the header from looking broken.
        <View style={[styles.banner, styles.center, { backgroundColor: colors.primarySoft }]}>
          <Feather name={sportIcon(team.sport)} size={96} color={colors.primary} style={styles.watermark} />
        </View>
      )}

      <View style={[styles.content, { paddingHorizontal: spacing.lg, gap: spacing.lg }]}>
        <View style={{ marginTop: -BADGE_SIZE / 2, gap: spacing.sm }}>
          <View
            style={[
              styles.badgeRing,
              { backgroundColor: colors.surface, borderColor: colors.background, borderRadius: radius.lg + 4 },
            ]}
          >
            <TeamBadge uri={team.badgeUrl} size={BADGE_SIZE} />
          </View>
          <Text style={[typography.overline, { color: colors.primary }]}>
            {sportLabel(team.sport)} · {team.league}
          </Text>
          <Text style={[typography.hero, { color: colors.text }]} accessibilityRole="header">
            {team.name}
          </Text>
        </View>

        <AppButton
          title={isFavourite ? 'Saved to favourites' : 'Add to favourites'}
          icon={isFavourite ? 'check' : 'star'}
          variant={isFavourite ? 'secondary' : 'primary'}
          onPress={() => toggleFavourite(team)}
          testID="details-favourite-button"
        />

        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
          ]}
        >
          <InfoRow icon="flag" label="Country" value={team.country} />
          {team.formedYear ? (
            <InfoRow icon="calendar" label="Founded" value={age ? `${team.formedYear} (${age})` : String(team.formedYear)} />
          ) : null}
          {team.stadium ? <InfoRow icon="home" label="Home ground" value={team.stadium} /> : null}
          {team.location ? <InfoRow icon="map-pin" label="Location" value={team.location} /> : null}
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text style={[typography.heading, { color: colors.text }]}>About</Text>
          <Text
            style={[typography.body, styles.description, { color: colors.textMuted }]}
            numberOfLines={aboutExpanded ? undefined : ABOUT_PREVIEW_LINES}
            onTextLayout={(e) => {
              // Only offer "Read more" when the text really is cut off.
              if (!aboutExpanded && e.nativeEvent.lines.length >= ABOUT_PREVIEW_LINES) setAboutIsLong(true);
            }}
          >
            {team.description}
          </Text>
          {aboutIsLong ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => setAboutExpanded((v) => !v)}
              style={styles.readMore}
              hitSlop={8}
            >
              <Text style={[typography.bodyBold, { color: colors.primary }]}>
                {aboutExpanded ? 'Show less' : 'Read more'}
              </Text>
              <Feather name={aboutExpanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.primary} />
            </Pressable>
          ) : null}
        </View>

        {team.website ? (
          <Pressable
            accessibilityRole="link"
            onPress={() => {
              if (team.website) void Linking.openURL(team.website);
            }}
            style={styles.readMore}
          >
            <Feather name="external-link" size={16} color={colors.primary} />
            <Text style={[typography.bodyBold, { color: colors.primary }]}>Official website</Text>
          </Pressable>
        ) : null}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingBottom: 40 },
  banner: { width: '100%', height: 180 },
  watermark: { opacity: 0.35 },
  content: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  badgeRing: { alignSelf: 'flex-start', borderWidth: 4, padding: 0 },
  card: { borderWidth: 1 },
  infoRow: { flexDirection: 'row', alignItems: 'center' },
  description: { lineHeight: 23 },
  readMore: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: MIN_TOUCH, alignSelf: 'flex-start' },
});

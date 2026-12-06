import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useLayoutEffect } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { TeamDetailsScreenProps } from '../../../navigation/types';
import { useTheme } from '../../../shared/theme/ThemeProvider';
import { AppButton } from '../../../shared/ui/AppButton';
import { CONTENT_MAX_WIDTH } from '../../../shared/ui/Screen';
import { StateView } from '../../../shared/ui/StateView';
import { getErrorMessage } from '../../../shared/utils/errorMessage';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import { useIsFavourite, useToggleFavourite } from '../../favourites/hooks/useFavourite';
import { useGetTeamByIdQuery } from '../api/teamsApi';
import { TeamBadge } from '../components/TeamBadge';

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
      <Text style={[typography.caption, styles.infoLabel, { color: colors.textMuted }]}>{label}</Text>
      <Text style={[typography.bodyBold, styles.infoValue, { color: colors.text }]}>{value}</Text>
    </View>
  );
};

export const TeamDetailsScreen = ({ route, navigation }: TeamDetailsScreenProps) => {
  const { teamId } = route.params;
  const { colors, spacing, radius, typography } = useTheme();
  const { data: team, error, isLoading, isError, refetch } = useGetTeamByIdQuery(teamId);
  const isFavourite = useIsFavourite(teamId);
  const toggleFavourite = useToggleFavourite();

  useLayoutEffect(() => {
    navigation.setOptions({
      title: team?.name ?? 'Team',
      headerRight: team
        ? () => (
            <FavouriteButton active={isFavourite} teamName={team.name} onPress={() => toggleFavourite(team)} />
          )
        : undefined,
    });
  }, [navigation, team, isFavourite, toggleFavourite]);

  if (isLoading) return <StateView kind="loading" message="Loading team…" />;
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

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.scroll}>
      {team.bannerUrl ? (
        <Image source={{ uri: team.bannerUrl }} style={styles.banner} contentFit="cover" transition={200} />
      ) : (
        <View style={[styles.banner, { backgroundColor: colors.primarySoft }]} />
      )}

      <View style={[styles.content, { padding: spacing.lg, gap: spacing.lg }]}>
        <View style={[styles.titleRow, { gap: spacing.md }]}>
          <TeamBadge uri={team.badgeUrl} size={72} />
          <View style={styles.flex}>
            <Text style={[typography.title, { color: colors.text }]}>{team.name}</Text>
            <Text style={[typography.body, { color: colors.textMuted }]}>{team.league}</Text>
          </View>
        </View>

        <View style={[styles.chips, { gap: spacing.sm }]}>
          {[team.sport, team.country, team.shortName].filter(Boolean).map((chip) => (
            <View
              key={chip}
              style={[styles.chip, { backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingHorizontal: spacing.md }]}
            >
              <Text style={[typography.caption, { color: colors.text }]}>{chip}</Text>
            </View>
          ))}
        </View>

        <AppButton
          title={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
          icon="star"
          variant={isFavourite ? 'secondary' : 'primary'}
          onPress={() => toggleFavourite(team)}
          testID="details-favourite-button"
        />

        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.md },
          ]}
        >
          {team.stadium ? <InfoRow icon="home" label="Stadium" value={team.stadium} /> : null}
          {team.location ? <InfoRow icon="map-pin" label="Location" value={team.location} /> : null}
          {team.formedYear ? <InfoRow icon="calendar" label="Founded" value={String(team.formedYear)} /> : null}
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text style={[typography.heading, { color: colors.text }]}>About</Text>
          <Text style={[typography.body, styles.description, { color: colors.textMuted }]}>{team.description}</Text>
        </View>

        {team.website ? (
          <AppButton
            title="Visit official website"
            icon="external-link"
            variant="secondary"
            onPress={() => {
              if (team.website) void Linking.openURL(team.website);
            }}
          />
        ) : null}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { paddingBottom: 32 },
  banner: { width: '100%', aspectRatio: 1000 / 185, maxHeight: 200 },
  content: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: { minHeight: 32, justifyContent: 'center' },
  card: { borderWidth: 1 },
  infoRow: { flexDirection: 'row', alignItems: 'center' },
  infoLabel: { width: 72 },
  infoValue: { flex: 1, textAlign: 'right' },
  description: { lineHeight: 22 },
});

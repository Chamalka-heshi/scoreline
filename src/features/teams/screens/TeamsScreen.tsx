import Feather from '@expo/vector-icons/Feather';
import { useScrollToTop } from '@react-navigation/native';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
  type ListRenderItem,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import { useAppSelector } from '../../../app/hooks';
import type { HomeScreenProps } from '../../../navigation/types';
import { useColumns } from '../../../shared/hooks/useColumns';
import { useTheme } from '../../../shared/theme/ThemeProvider';
import { MIN_TOUCH } from '../../../shared/theme/tokens';
import { StateView } from '../../../shared/ui/StateView';
import { getErrorMessage } from '../../../shared/utils/errorMessage';
import { haptics } from '../../../shared/utils/haptics';
import { FeedFooter } from '../components/FeedFooter';
import { FeedHeader } from '../components/FeedHeader';
import { TeamCard, TeamCardSkeleton } from '../components/TeamCard';
import { useTeamsFeed } from '../hooks/useTeamsFeed';
import type { Team } from '../types';
import { countBySport, sportLabel } from '../utils/sports';

/** Show the "back to top" button once the user is a couple of screens deep. */
const SHOW_TOP_BUTTON_AFTER = 900;
const SKELETON_COUNT = 6;

export const TeamsScreen = ({ navigation }: HomeScreenProps<'Teams'>) => {
  const { colors, spacing, radius } = useTheme();
  const columns = useColumns();
  const feed = useTeamsFeed();
  const firstName = useAppSelector((s) => s.auth.user?.firstName);
  const [selectedSport, setSelectedSport] = useState<string | null>(null);
  const [showTopButton, setShowTopButton] = useState(false);
  const listRef = useRef<FlatList<Team>>(null);

  // Tapping the Home tab while already on Home scrolls back to the top (platform convention).
  useScrollToTop(listRef);

  const sports = useMemo(() => countBySport(feed.teams), [feed.teams]);
  const visibleTeams = useMemo(
    () => (selectedSport ? feed.teams.filter((t) => t.sport === selectedSport) : feed.teams),
    [feed.teams, selectedSport],
  );

  const openTeam = useCallback(
    (teamId: string) => navigation.navigate('TeamDetails', { teamId }),
    [navigation],
  );

  const renderItem: ListRenderItem<Team> = useCallback(
    ({ item }) => (
      <View style={[styles.cell, { padding: spacing.xs }]}>
        <TeamCard team={item} onPress={openTeam} />
      </View>
    ),
    [openTeam, spacing.xs],
  );

  const onScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const shouldShow = e.nativeEvent.contentOffset.y > SHOW_TOP_BUTTON_AFTER;
    setShowTopButton((current) => (current === shouldShow ? current : shouldShow));
  }, []);

  const scrollToTop = () => {
    haptics.select();
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  };

  if (feed.isInitialLoading) {
    return (
      <View style={[styles.skeletons, { backgroundColor: colors.background, padding: spacing.md }]} testID="state-loading">
        {Array.from({ length: SKELETON_COUNT }, (_, i) => (
          <View key={i} style={{ padding: spacing.xs }}>
            <TeamCardSkeleton />
          </View>
        ))}
      </View>
    );
  }

  if (feed.isInitialError) {
    return <StateView kind="error" message={getErrorMessage(feed.error)} onRetry={feed.retry} />;
  }

  // A filter can hide everything loaded so far. Rather than silently fetching league after
  // league in the background, let the user decide: pull in the next league, or clear the filter.
  const filteredOut = selectedSport !== null && visibleTeams.length === 0;
  const filterLabel = selectedSport ? sportLabel(selectedSport).toLowerCase() : '';

  return (
    <View style={styles.flex}>
      <FlatList
        ref={listRef}
        // Changing numColumns requires a fresh FlatList instance.
        key={`cols-${columns}`}
        testID="teams-list"
        data={visibleTeams}
        keyExtractor={(team) => team.id}
        renderItem={renderItem}
        numColumns={columns}
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={[styles.content, { padding: spacing.md }]}
        onEndReached={filteredOut ? undefined : feed.loadMore}
        onEndReachedThreshold={0.6}
        onScroll={onScroll}
        scrollEventThrottle={64}
        refreshControl={
          <RefreshControl
            refreshing={feed.isRefreshing}
            onRefresh={feed.refresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListHeaderComponent={
          <FeedHeader
            firstName={firstName}
            leaguesLoaded={feed.leaguesLoaded}
            totalLeagues={feed.totalLeagues}
            sports={sports}
            selectedSport={selectedSport}
            onSelectSport={setSelectedSport}
          />
        }
        ListEmptyComponent={
          filteredOut ? (
            <StateView
              kind="empty"
              icon="filter"
              title={`No ${filterLabel} teams yet`}
              message={
                feed.nextLeague
                  ? `None of the leagues loaded so far play ${filterLabel}. Next up: ${feed.nextLeague}.`
                  : 'No league in the feed plays this sport.'
              }
              action={
                feed.nextLeague
                  ? { title: 'Load next league', onPress: feed.loadMore }
                  : { title: 'Show all sports', onPress: () => setSelectedSport(null) }
              }
            />
          ) : (
            <StateView
              kind="empty"
              icon="search"
              title="No teams to show"
              message="TheSportsDB returned an empty league. Pull down to try again."
            />
          )
        }
        ListFooterComponent={
          <FeedFooter
            isLoadingMore={feed.isLoadingMore}
            isError={feed.isLoadMoreError}
            hasMore={feed.hasMore}
            count={feed.teams.length}
            nextLeague={feed.nextLeague}
            onRetry={feed.retry}
          />
        }
        initialNumToRender={10}
        windowSize={11}
        removeClippedSubviews
      />

      {showTopButton ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to top"
          onPress={scrollToTop}
          testID="scroll-to-top"
          style={({ pressed }) => [
            styles.topButton,
            {
              right: spacing.lg,
              bottom: spacing.lg,
              borderRadius: radius.pill,
              backgroundColor: pressed ? colors.primaryPressed : colors.primary,
            },
          ]}
        >
          <Feather name="arrow-up" size={22} color={colors.onPrimary} />
        </Pressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1, width: '100%', maxWidth: 1100, alignSelf: 'center' },
  cell: { flex: 1 },
  skeletons: { flex: 1 },
  topButton: {
    position: 'absolute',
    width: MIN_TOUCH + 4,
    height: MIN_TOUCH + 4,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
});

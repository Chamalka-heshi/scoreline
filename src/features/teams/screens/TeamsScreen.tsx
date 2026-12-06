import { useCallback } from 'react';
import { FlatList, RefreshControl, StyleSheet, View, type ListRenderItem } from 'react-native';

import type { HomeScreenProps } from '../../../navigation/types';
import { useColumns } from '../../../shared/hooks/useColumns';
import { useTheme } from '../../../shared/theme/ThemeProvider';
import { StateView } from '../../../shared/ui/StateView';
import { getErrorMessage } from '../../../shared/utils/errorMessage';
import { FeedFooter } from '../components/FeedFooter';
import { TeamCard } from '../components/TeamCard';
import { useTeamsFeed } from '../hooks/useTeamsFeed';
import type { Team } from '../types';

export const TeamsScreen = ({ navigation }: HomeScreenProps<'Teams'>) => {
  const { colors, spacing } = useTheme();
  const columns = useColumns();
  const feed = useTeamsFeed();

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

  if (feed.isInitialLoading) {
    return <StateView kind="loading" message="Loading teams…" />;
  }

  if (feed.isInitialError) {
    return <StateView kind="error" message={getErrorMessage(feed.error)} onRetry={feed.retry} />;
  }

  return (
    <FlatList
      // Changing numColumns requires a fresh FlatList instance.
      key={`cols-${columns}`}
      testID="teams-list"
      data={feed.teams}
      keyExtractor={(team) => team.id}
      renderItem={renderItem}
      numColumns={columns}
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { padding: spacing.md }]}
      onEndReached={feed.loadMore}
      onEndReachedThreshold={0.5}
      refreshControl={
        <RefreshControl
          refreshing={feed.isRefreshing}
          onRefresh={feed.refresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
      ListEmptyComponent={
        <StateView
          kind="empty"
          icon="search"
          title="No teams found"
          message="We couldn’t find any teams right now. Pull down to refresh."
        />
      }
      ListFooterComponent={
        <FeedFooter
          isLoadingMore={feed.isLoadingMore}
          isError={feed.isLoadMoreError}
          hasMore={feed.hasMore}
          count={feed.teams.length}
          onRetry={feed.retry}
        />
      }
      initialNumToRender={10}
      windowSize={11}
      removeClippedSubviews
    />
  );
};

const styles = StyleSheet.create({
  content: { flexGrow: 1, width: '100%', maxWidth: 1100, alignSelf: 'center' },
  cell: { flex: 1 },
});

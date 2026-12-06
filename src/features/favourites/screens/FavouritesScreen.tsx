import { useCallback, useMemo } from 'react';
import { FlatList, StyleSheet, View, type ListRenderItem } from 'react-native';

import { useAppSelector } from '../../../app/hooks';
import type { FavouritesScreenProps } from '../../../navigation/types';
import { useColumns } from '../../../shared/hooks/useColumns';
import { useTheme } from '../../../shared/theme/ThemeProvider';
import { StateView } from '../../../shared/ui/StateView';
import { TeamCard } from '../../teams/components/TeamCard';
import type { FavouriteTeam } from '../store/favouritesSlice';

export const FavouritesScreen = ({ navigation }: FavouritesScreenProps<'FavouritesList'>) => {
  const { colors, spacing } = useTheme();
  const columns = useColumns();
  const { ids, byId } = useAppSelector((s) => s.favourites);
  const favourites = useMemo(() => ids.map((id) => byId[id]), [ids, byId]);

  const openTeam = useCallback(
    (teamId: string) => navigation.navigate('TeamDetails', { teamId }),
    [navigation],
  );

  const renderItem: ListRenderItem<FavouriteTeam> = useCallback(
    ({ item }) => (
      <View style={[styles.cell, { padding: spacing.xs }]}>
        <TeamCard team={item} onPress={openTeam} />
      </View>
    ),
    [openTeam, spacing.xs],
  );

  return (
    <FlatList
      key={`fav-cols-${columns}`}
      testID="favourites-list"
      data={favourites}
      keyExtractor={(team) => team.id}
      renderItem={renderItem}
      numColumns={columns}
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { padding: spacing.md }]}
      ListEmptyComponent={
        <StateView
          kind="empty"
          icon="star"
          title="No favourites yet"
          message="Tap the star on any team to save it here. Favourites are kept even after you close the app."
          action={{ title: 'Browse teams', onPress: () => navigation.navigate('HomeTab', { screen: 'Teams' }) }}
        />
      }
    />
  );
};

const styles = StyleSheet.create({
  content: { flexGrow: 1, width: '100%', maxWidth: 1100, alignSelf: 'center' },
  cell: { flex: 1 },
});

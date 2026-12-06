import { Feather } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../../shared/theme/ThemeProvider';
import { AppButton } from '../../../shared/ui/AppButton';

interface Props {
  isLoadingMore: boolean;
  isError: boolean;
  hasMore: boolean;
  count: number;
  onRetry: () => void;
}

/** Bottom of the infinite list: "loading more", inline retry, or end marker. */
export const FeedFooter = ({ isLoadingMore, isError, hasMore, count, onRetry }: Props) => {
  const { colors, spacing, typography } = useTheme();

  if (isLoadingMore) {
    return (
      <View style={[styles.row, { padding: spacing.lg, gap: spacing.sm }]} testID="loading-more">
        <ActivityIndicator color={colors.primary} />
        <Text style={[typography.caption, { color: colors.textMuted }]}>Loading more teams…</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={[styles.column, { padding: spacing.lg, gap: spacing.sm }]}>
        <Text style={[typography.caption, { color: colors.danger }]}>Couldn’t load more teams.</Text>
        <AppButton title="Retry" icon="refresh-cw" variant="secondary" onPress={onRetry} />
      </View>
    );
  }

  if (!hasMore && count > 0) {
    return (
      <View style={[styles.row, { padding: spacing.xl, gap: spacing.sm }]}>
        <Feather name="check-circle" size={16} color={colors.textMuted} />
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          You’ve seen all {count} teams
        </Text>
      </View>
    );
  }

  return <View style={{ height: spacing.xl }} />;
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  column: { alignItems: 'center' },
});

import Feather from '@expo/vector-icons/Feather';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { AppButton } from './AppButton';

type Props =
  | { kind: 'loading'; message?: string }
  | { kind: 'error'; message: string; onRetry: () => void }
  | {
      kind: 'empty';
      title: string;
      message: string;
      icon?: keyof typeof Feather.glyphMap;
      action?: { title: string; onPress: () => void };
    };

/** One component for the three non-data states every screen needs. */
export const StateView = (props: Props) => {
  const { colors, spacing, typography } = useTheme();

  const iconBubble = (name: keyof typeof Feather.glyphMap, tint: string, bg: string) => (
    <View style={[styles.bubble, { backgroundColor: bg, marginBottom: spacing.xs }]}>
      <Feather name={name} size={32} color={tint} />
    </View>
  );

  return (
    <View style={[styles.container, { padding: spacing.xl, gap: spacing.md }]} testID={`state-${props.kind}`}>
      {props.kind === 'loading' ? (
        <>
          <ActivityIndicator size="large" color={colors.primary} />
          {props.message ? (
            <Text style={[typography.body, { color: colors.textMuted }]}>{props.message}</Text>
          ) : null}
        </>
      ) : null}

      {props.kind === 'error' ? (
        <>
          {iconBubble('wifi-off', colors.danger, colors.dangerSoft)}
          <Text style={[typography.title, { color: colors.text }]}>That didn’t load</Text>
          <Text style={[typography.body, styles.center, { color: colors.textMuted }]}>{props.message}</Text>
          <AppButton title="Try again" icon="refresh-cw" onPress={props.onRetry} testID="retry-button" />
        </>
      ) : null}

      {props.kind === 'empty' ? (
        <>
          {iconBubble(props.icon ?? 'inbox', colors.primary, colors.primarySoft)}
          <Text style={[typography.title, styles.center, { color: colors.text }]}>{props.title}</Text>
          <Text style={[typography.body, styles.center, { color: colors.textMuted }]}>{props.message}</Text>
          {props.action ? (
            <AppButton title={props.action.title} variant="secondary" onPress={props.action.onPress} />
          ) : null}
        </>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center', maxWidth: 360 },
  bubble: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
});

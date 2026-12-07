import Feather from '@expo/vector-icons/Feather';
import { Component, type ErrorInfo, type PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { darkColors, lightColors, spacing, typography } from '../theme/tokens';
import { AppButton } from './AppButton';

interface State {
  error: Error | null;
}

/**
 * Last line of defence in a release build: an unexpected render error shows a calm
 * "try again" screen instead of closing the app. Sits outside the theme provider on purpose,
 * so it can still render if the error came from there; it uses tokens directly.
 */
export class ErrorBoundary extends Component<PropsWithChildren<{ dark?: boolean }>, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // A crash-reporting service (e.g. Sentry) would be called here in production.
    if (__DEV__) console.error('Unhandled UI error', error, info.componentStack);
  }

  private reset = () => this.setState({ error: null });

  render() {
    if (!this.state.error) return this.props.children;
    const colors = this.props.dark ? darkColors : lightColors;

    return (
      <View style={[styles.root, { backgroundColor: colors.background, padding: spacing.xl, gap: spacing.md }]}>
        <Feather name="alert-triangle" size={40} color={colors.danger} />
        <Text style={[typography.title, { color: colors.text }]}>Something went wrong</Text>
        <Text style={[typography.body, styles.center, { color: colors.textMuted }]}>
          Scoreline hit an unexpected problem. Your favourites are safe.
        </Text>
        <AppButton title="Try again" icon="refresh-cw" onPress={this.reset} />
      </View>
    );
  }
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
});

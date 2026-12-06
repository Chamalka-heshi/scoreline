import { DarkTheme, DefaultTheme, NavigationContainer, type Theme as NavTheme } from '@react-navigation/native';
import { useMemo } from 'react';

import { useAppSelector } from '../app/hooks';
import { useTheme } from '../shared/theme/ThemeProvider';
import { StateView } from '../shared/ui/StateView';
import { AuthNavigator } from './AuthNavigator';
import { MainTabs } from './MainTabs';

/**
 * Auth gate: while the stored token is being validated we show a splash,
 * then render either the auth flow or the main app. Because the two trees
 * are swapped (not pushed), the user can't "go back" to Login after signing in.
 */
export const RootNavigator = () => {
  const theme = useTheme();
  const status = useAppSelector((s) => s.auth.status);
  const favouritesHydrated = useAppSelector((s) => s.favourites.hydrated);
  const isBooting = status === 'restoring' || !favouritesHydrated;

  const navTheme = useMemo<NavTheme>(() => {
    const base = theme.dark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: theme.colors.primary,
        background: theme.colors.background,
        card: theme.colors.surface,
        text: theme.colors.text,
        border: theme.colors.border,
        notification: theme.colors.favourite,
      },
    };
  }, [theme]);

  return (
    <NavigationContainer theme={navTheme}>
      {isBooting ? (
        <StateView kind="loading" message="Starting Scoreline…" />
      ) : status === 'signedIn' ? (
        <MainTabs />
      ) : (
        <AuthNavigator />
      )}
    </NavigationContainer>
  );
};

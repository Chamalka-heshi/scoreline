import { createContext, useContext, useMemo, type PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';

import { useAppSelector } from '../../app/hooks';
import { darkTheme, lightTheme, type Theme } from './tokens';

const ThemeContext = createContext<Theme>(lightTheme);

/** Resolves the persisted theme mode ('system' | 'light' | 'dark') to a Theme. */
export const ThemeProvider = ({ children }: PropsWithChildren) => {
  const mode = useAppSelector((s) => s.theme.mode);
  const systemScheme = useColorScheme();

  const theme = useMemo(() => {
    const isDark = mode === 'dark' || (mode === 'system' && systemScheme === 'dark');
    return isDark ? darkTheme : lightTheme;
  }, [mode, systemScheme]);

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): Theme => useContext(ThemeContext);

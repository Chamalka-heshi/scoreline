import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { useAppDispatch } from './src/app/hooks';
import { hydratePersistedState } from './src/app/persistence';
import { store } from './src/app/store';
import { restoreSession } from './src/features/auth/store/authSlice';
import { RootNavigator } from './src/navigation/RootNavigator';
import { ThemeProvider, useTheme } from './src/shared/theme/ThemeProvider';

/** Loads persisted favourites/theme and validates the saved token, once. */
const Bootstrap = () => {
  const dispatch = useAppDispatch();
  const { dark } = useTheme();

  useEffect(() => {
    void hydratePersistedState(dispatch);
    void dispatch(restoreSession());
  }, [dispatch]);

  return (
    <>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <RootNavigator />
    </>
  );
};

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ThemeProvider>
          <Bootstrap />
        </ThemeProvider>
      </SafeAreaProvider>
    </Provider>
  );
}

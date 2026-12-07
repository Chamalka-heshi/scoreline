// Import each weight from its own path: the package index would bundle all 14 font files.
import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { PlusJakartaSans_800ExtraBold } from '@expo-google-fonts/plus-jakarta-sans/800ExtraBold';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { useAppDispatch, useAppSelector } from './src/app/hooks';
import { hydratePersistedState } from './src/app/persistence';
import { store } from './src/app/store';
import { restoreSession } from './src/features/auth/store/authSlice';
import { RootNavigator } from './src/navigation/RootNavigator';
import { ThemeProvider, useTheme } from './src/shared/theme/ThemeProvider';
import { AnimatedSplash } from './src/shared/ui/AnimatedSplash';
import { ErrorBoundary } from './src/shared/ui/ErrorBoundary';
import { ToastProvider } from './src/shared/ui/Toast';

// Keep the native splash up until our animated splash is drawn on top of it.
SplashScreen.preventAutoHideAsync().catch(() => undefined);

/** Loads persisted data and validates the saved token, then lets the splash reveal the app. */
const Bootstrap = () => {
  const dispatch = useAppDispatch();
  const { dark } = useTheme();
  const ready = useAppSelector((s) => s.auth.status !== 'restoring' && s.favourites.hydrated);
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    void hydratePersistedState(dispatch);
    void dispatch(restoreSession());
  }, [dispatch]);

  return (
    <>
      {/* Light icons on the green splash, then whatever suits the chosen theme. */}
      <StatusBar style={!splashDone || dark ? 'light' : 'dark'} />
      <RootNavigator />
      {splashDone ? null : <AnimatedSplash ready={ready} onFinish={() => setSplashDone(true)} />}
    </>
  );
};

export default function App() {
  // If fonts fail to load we still start: text falls back to the system font.
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });
  if (!fontsLoaded && !fontError) return null; // native splash is still showing

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ThemeProvider>
          <ErrorBoundary>
            <ToastProvider>
              <Bootstrap />
            </ToastProvider>
          </ErrorBoundary>
        </ThemeProvider>
      </SafeAreaProvider>
    </Provider>
  );
}

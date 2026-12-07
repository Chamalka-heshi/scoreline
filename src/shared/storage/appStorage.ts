import AsyncStorage from '@react-native-async-storage/async-storage';

/** Keys for non-sensitive app data. Tokens never go here (see tokenStorage). */
export const STORAGE_KEYS = {
  favourites: 'scoreline.favourites.v1',
  themeMode: 'scoreline.themeMode.v1',
  onboardingSeen: 'scoreline.onboardingSeen.v1',
} as const;

export const readJson = async <T>(key: string): Promise<T | null> => {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    // Corrupt or unreadable data should never crash the app on launch.
    return null;
  }
};

export const writeJson = async (key: string, value: unknown): Promise<void> => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Persistence failures are non-fatal; state is still correct in memory.
  }
};

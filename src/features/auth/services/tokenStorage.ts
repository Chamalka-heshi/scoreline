import * as SecureStore from 'expo-secure-store';

/**
 * The auth token lives ONLY in the OS secure enclave:
 * iOS Keychain / Android Keystore (via expo-secure-store).
 * It is never written to AsyncStorage or Redux-persisted storage.
 */
const TOKEN_KEY = 'scoreline.authToken';

export const tokenStorage = {
  save: (token: string): Promise<void> =>
    SecureStore.setItemAsync(TOKEN_KEY, token, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    }),
  get: (): Promise<string | null> => SecureStore.getItemAsync(TOKEN_KEY),
  clear: (): Promise<void> => SecureStore.deleteItemAsync(TOKEN_KEY),
};

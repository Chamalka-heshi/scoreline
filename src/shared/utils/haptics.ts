import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/**
 * Thin wrapper so screens don't care whether the device supports haptics.
 * Failures (web, simulators, battery saver) are ignored: feedback is a nicety, not logic.
 */
const safely = (run: () => Promise<void>) => {
  if (Platform.OS === 'web') return;
  run().catch(() => undefined);
};

export const haptics = {
  /** Light tap: chips, tabs, small toggles. */
  select: () => safely(() => Haptics.selectionAsync()),
  /** A firmer bump when something is saved. */
  success: () => safely(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  /** Soft thud when something is removed. */
  light: () => safely(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
};

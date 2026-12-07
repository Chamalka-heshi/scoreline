import Feather from '@expo/vector-icons/Feather';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { AccessibilityInfo, Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../theme/ThemeProvider';
import { MIN_TOUCH, motion } from '../theme/tokens';

interface ToastOptions {
  message: string;
  icon?: keyof typeof Feather.glyphMap;
  action?: { label: string; onPress: () => void };
}

type ShowToast = (options: ToastOptions) => void;

const ToastContext = createContext<ShowToast>(() => undefined);

/** Clears the bottom tab bar so the toast never covers navigation. */
const TAB_BAR_CLEARANCE = 64;

/**
 * App-wide snackbar. Only one toast is shown at a time: a new one replaces the old,
 * which is what users expect after quickly starring several teams.
 */
export const ToastProvider = ({ children }: PropsWithChildren) => {
  const { colors, spacing, radius, typography } = useTheme();
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<(ToastOptions & { key: number }) | null>(null);
  const [anim] = useState(() => new Animated.Value(0));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hide = useCallback(() => {
    Animated.timing(anim, { toValue: 0, duration: motion.fast, useNativeDriver: true }).start(() =>
      setToast(null),
    );
  }, [anim]);

  const show = useCallback<ShowToast>(
    (options) => {
      if (timer.current) clearTimeout(timer.current);
      setToast({ ...options, key: Date.now() });
      AccessibilityInfo.announceForAccessibility(options.message);
      anim.setValue(0);
      Animated.spring(anim, { toValue: 1, useNativeDriver: true, speed: 18, bounciness: 5 }).start();
      timer.current = setTimeout(hide, motion.toastDuration);
    },
    [anim, hide],
  );

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const value = useMemo(() => show, [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        <Animated.View
          key={toast.key}
          pointerEvents="box-none"
          style={[
            styles.wrapper,
            {
              bottom: insets.bottom + TAB_BAR_CLEARANCE,
              paddingHorizontal: spacing.lg,
              opacity: anim,
              transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
            },
          ]}
        >
          <View
            accessibilityLiveRegion="polite"
            testID="toast"
            style={[
              styles.toast,
              { backgroundColor: colors.text, borderRadius: radius.md, paddingLeft: spacing.lg, gap: spacing.sm },
            ]}
          >
            {toast.icon ? <Feather name={toast.icon} size={18} color={colors.background} /> : null}
            <Text style={[typography.body, styles.message, { color: colors.background }]} numberOfLines={2}>
              {toast.message}
            </Text>
            {toast.action ? (
              <Pressable
                accessibilityRole="button"
                testID="toast-action"
                onPress={() => {
                  toast.action?.onPress();
                  hide();
                }}
                style={({ pressed }) => [styles.action, { paddingHorizontal: spacing.lg, opacity: pressed ? 0.6 : 1 }]}
              >
                <Text style={[typography.bodyBold, { color: colors.favourite }]}>{toast.action.label}</Text>
              </Pressable>
            ) : (
              <View style={{ width: spacing.lg }} />
            )}
          </View>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
};

export const useToast = (): ShowToast => useContext(ToastContext);

const styles = StyleSheet.create({
  wrapper: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: MIN_TOUCH + 4,
    width: '100%',
    maxWidth: 520,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  message: { flex: 1, paddingVertical: 12 },
  action: { minHeight: MIN_TOUCH, minWidth: MIN_TOUCH, justifyContent: 'center' },
});

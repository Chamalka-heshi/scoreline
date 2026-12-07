import Feather from '@expo/vector-icons/Feather';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { brand } from '../theme/tokens';
import { haptics } from '../utils/haptics';

interface Props {
  /** True once the session and saved data have loaded. */
  ready: boolean;
  onFinish: () => void;
}

/** Same size as the logo drawn by the native splash (imageWidth 120 x 80% artwork). */
const LOGO_SIZE = 96;
/** Long enough to see the intro, short enough not to feel like waiting. */
const MIN_VISIBLE_MS = 1300;
/** Only mention loading if it is actually slow (e.g. validating the session on a bad network). */
const SLOW_HINT_MS = 2500;

/**
 * Picks up exactly where the native splash leaves off (same colour, same logo, same spot),
 * then brings it to life: the pulse beats, the name slides in, and the whole thing zooms
 * away once the app is ready. Tapping the logo makes it beat; tapping anywhere else skips.
 */
export const AnimatedSplash = ({ ready, onFinish }: Props) => {
  const { typography, spacing } = useTheme();
  const [beat] = useState(() => new Animated.Value(1));
  const [lift] = useState(() => new Animated.Value(0));
  const [exit] = useState(() => new Animated.Value(0));
  const [introDone, setIntroDone] = useState(false);
  const [showSlowHint, setShowSlowHint] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const exiting = useRef(false);

  const heartbeat = useCallback(
    () =>
      Animated.sequence([
        Animated.timing(beat, { toValue: 1.18, duration: 140, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(beat, { toValue: 0.96, duration: 120, useNativeDriver: true }),
        Animated.timing(beat, { toValue: 1.1, duration: 120, useNativeDriver: true }),
        Animated.spring(beat, { toValue: 1, speed: 12, bounciness: 8, useNativeDriver: true }),
      ]),
    [beat],
  );

  // Hand over from the native splash only once this identical view is on screen: no flash.
  const onLayout = () => {
    SplashScreen.hideAsync().catch(() => undefined);
  };

  useEffect(() => {
    let cancelled = false;
    const started = Date.now();

    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return;
      setReduceMotion(reduce);
      const intro = reduce
        ? Animated.timing(lift, { toValue: 1, duration: 200, useNativeDriver: true })
        : Animated.sequence([
            heartbeat(),
            Animated.spring(lift, { toValue: 1, speed: 10, bounciness: 6, useNativeDriver: true }),
          ]);
      intro.start(() => {
        const wait = Math.max(0, MIN_VISIBLE_MS - (Date.now() - started));
        setTimeout(() => !cancelled && setIntroDone(true), wait);
      });
    });

    const slow = setTimeout(() => !cancelled && setShowSlowHint(true), SLOW_HINT_MS);
    return () => {
      cancelled = true;
      clearTimeout(slow);
    };
  }, [heartbeat, lift]);

  const leave = useCallback(() => {
    if (exiting.current) return;
    exiting.current = true;
    Animated.timing(exit, {
      toValue: 1,
      duration: reduceMotion ? 180 : 420,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(onFinish);
  }, [exit, onFinish, reduceMotion]);

  useEffect(() => {
    if (ready && introDone) leave();
  }, [ready, introDone, leave]);

  const onLogoPress = () => {
    haptics.select();
    heartbeat().start();
  };

  // Exit: the logo rushes towards the viewer while the green fades, revealing the app.
  const zoom = exit.interpolate({ inputRange: [0, 1], outputRange: [1, reduceMotion ? 1 : 8] });
  const fade = exit.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] });
  const logoUp = lift.interpolate({ inputRange: [0, 1], outputRange: [0, -28] });
  const nameIn = lift.interpolate({ inputRange: [0, 1], outputRange: [16, 0] });

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.root, { opacity: fade }]}
      onLayout={onLayout}
      testID="animated-splash"
    >
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={() => ready && leave()}
        accessibilityRole="button"
        accessibilityLabel={ready ? 'Scoreline. Tap to continue' : 'Scoreline is loading'}
      />

      <View style={styles.center} pointerEvents="box-none">
        <Animated.View style={{ transform: [{ translateY: logoUp }, { scale: Animated.multiply(beat, zoom) }] }}>
          <Pressable onPress={onLogoPress} hitSlop={24} accessibilityElementsHidden importantForAccessibility="no">
            <Feather name="activity" size={LOGO_SIZE} color={brand.onBackground} />
          </Pressable>
        </Animated.View>

        <Animated.View
          pointerEvents="none"
          style={[styles.wordmark, { opacity: lift, transform: [{ translateY: nameIn }], gap: spacing.xs }]}
        >
          <Text style={[typography.hero, { color: brand.onBackground }]}>Scoreline</Text>
          <Text style={[typography.caption, { color: brand.onBackgroundMuted }]}>Every club. One feed.</Text>
        </Animated.View>
      </View>

      {showSlowHint && !ready ? (
        <View style={[styles.hint, { gap: spacing.sm }]} pointerEvents="none">
          <ActivityIndicator color={brand.onBackground} />
          <Text style={[typography.caption, { color: brand.onBackgroundMuted }]}>Checking your session…</Text>
        </View>
      ) : null}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  root: { backgroundColor: brand.background, zIndex: 10 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  // Absolutely placed under the logo so the logo itself never moves off the native splash position.
  wordmark: { position: 'absolute', top: '50%', marginTop: LOGO_SIZE / 2 - 8, alignItems: 'center' },
  hint: { position: 'absolute', bottom: 64, left: 0, right: 0, alignItems: 'center' },
});

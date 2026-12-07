import Feather from '@expo/vector-icons/Feather';
import { useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type FlatList,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppDispatch } from '../../../app/hooks';
import type { AuthScreenProps } from '../../../navigation/types';
import { useTheme } from '../../../shared/theme/ThemeProvider';
import { brand, MIN_TOUCH } from '../../../shared/theme/tokens';
import { PressableScale } from '../../../shared/ui/PressableScale';
import { haptics } from '../../../shared/utils/haptics';
import { onboardingCompleted } from '../store/onboardingSlice';

interface Slide {
  key: string;
  icon: keyof typeof Feather.glyphMap;
  title: string;
  body: string;
}

const SLIDES: Slide[] = [
  {
    key: 'discover',
    icon: 'activity',
    title: 'Every club,\none feed',
    body: 'Football, basketball, hockey and more, from 21 leagues around the world.',
  },
  {
    key: 'scroll',
    icon: 'chevrons-down',
    title: 'Just keep\nscrolling',
    body: 'A new league loads as you reach the bottom. Pull down any time to start fresh.',
  },
  {
    key: 'favourites',
    icon: 'star',
    title: 'Build your\nshortlist',
    body: 'Tap the star on any team to save it. Your favourites stay on this phone.',
  },
];

/** White on brand green, so the intro continues straight on from the splash screen. */
const ON_BRAND = brand.onBackground;
const ON_BRAND_MUTED = brand.onBackgroundMuted;

/** First-launch intro: swipe or tap through three pages, or skip straight to login. */
export const WelcomeScreen = ({ navigation }: AuthScreenProps<'Welcome'>) => {
  const dispatch = useAppDispatch();
  const { spacing, radius, typography } = useTheme();
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const [scrollX] = useState(() => new Animated.Value(0));
  const listRef = useRef<FlatList<Slide>>(null);
  const isLast = index === SLIDES.length - 1;

  const finish = () => {
    haptics.success();
    dispatch(onboardingCompleted());
    navigation.replace('Login');
  };

  const next = () => {
    if (isLast) return finish();
    haptics.select();
    listRef.current?.scrollToIndex({ index: index + 1, animated: true });
  };

  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const page = Math.round(e.nativeEvent.contentOffset.x / width);
    if (page !== index) {
      haptics.select();
      setIndex(page);
    }
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: brand.background }]} edges={['top', 'bottom']}>
      <View style={[styles.topBar, { paddingHorizontal: spacing.lg }]}>
        <Text style={[typography.overline, { color: ON_BRAND_MUTED }]}>Scoreline</Text>
        {!isLast ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Skip introduction"
            onPress={finish}
            style={styles.skip}
            testID="welcome-skip"
          >
            <Text style={[typography.bodyBold, { color: ON_BRAND }]}>Skip</Text>
          </Pressable>
        ) : (
          <View style={styles.skip} />
        )}
      </View>

      <Animated.FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(s) => s.key}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: false })}
        scrollEventThrottle={16}
        onMomentumScrollEnd={onMomentumEnd}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item, index: i }) => {
          const range = [(i - 1) * width, i * width, (i + 1) * width];
          // Each page's art grows in as it slides to the centre and fades as it leaves.
          const scale = scrollX.interpolate({ inputRange: range, outputRange: [0.6, 1, 0.6], extrapolate: 'clamp' });
          const opacity = scrollX.interpolate({ inputRange: range, outputRange: [0, 1, 0], extrapolate: 'clamp' });
          const shift = scrollX.interpolate({ inputRange: range, outputRange: [40, 0, -40], extrapolate: 'clamp' });

          return (
            <View style={[styles.slide, { width, paddingHorizontal: spacing.xl }]} accessible accessibilityLabel={`${item.title.replace('\n', ' ')}. ${item.body}`}>
              <Animated.View
                style={[
                  styles.art,
                  { borderRadius: radius.pill, opacity, transform: [{ scale }] },
                ]}
              >
                <Feather name={item.icon} size={72} color={ON_BRAND} />
              </Animated.View>
              <Animated.View style={{ gap: spacing.md, opacity, transform: [{ translateX: shift }] }}>
                <Text style={[typography.hero, styles.title, { color: ON_BRAND }]}>{item.title}</Text>
                <Text style={[typography.body, { color: ON_BRAND_MUTED }]}>{item.body}</Text>
              </Animated.View>
            </View>
          );
        }}
      />

      <View style={[styles.bottom, { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg }]}>
        <View style={[styles.dots, { gap: spacing.sm }]} accessibilityLabel={`Page ${index + 1} of ${SLIDES.length}`}>
          {SLIDES.map((s, i) => {
            const range = [(i - 1) * width, i * width, (i + 1) * width];
            const dotWidth = scrollX.interpolate({ inputRange: range, outputRange: [8, 28, 8], extrapolate: 'clamp' });
            const dotOpacity = scrollX.interpolate({ inputRange: range, outputRange: [0.4, 1, 0.4], extrapolate: 'clamp' });
            return (
              <Animated.View
                key={s.key}
                style={[styles.dot, { width: dotWidth, opacity: dotOpacity, borderRadius: radius.pill }]}
              />
            );
          })}
        </View>

        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={isLast ? 'Get started' : 'Next page'}
          onPress={next}
          testID="welcome-next"
          style={[styles.cta, { borderRadius: radius.pill, paddingHorizontal: spacing.xl, gap: spacing.sm }]}
        >
          <Text style={[typography.bodyBold, { color: brand.background }]}>{isLast ? 'Get started' : 'Next'}</Text>
          <Feather name={isLast ? 'check' : 'arrow-right'} size={18} color={brand.background} />
        </PressableScale>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: MIN_TOUCH },
  skip: { minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, alignItems: 'flex-end', justifyContent: 'center' },
  slide: { flex: 1, justifyContent: 'center', gap: 40 },
  art: {
    width: 160,
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  title: { fontSize: 36, lineHeight: 42 },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dots: { flexDirection: 'row', alignItems: 'center' },
  dot: { height: 8, backgroundColor: ON_BRAND },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: MIN_TOUCH + 4,
    backgroundColor: ON_BRAND,
  },
});

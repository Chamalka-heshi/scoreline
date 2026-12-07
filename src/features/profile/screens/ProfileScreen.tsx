import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { useTheme } from '../../../shared/theme/ThemeProvider';
import { themeModeSet, type ThemeMode } from '../../../shared/theme/themeSlice';
import { MIN_TOUCH } from '../../../shared/theme/tokens';
import { AppButton } from '../../../shared/ui/AppButton';
import { Screen } from '../../../shared/ui/Screen';
import { haptics } from '../../../shared/utils/haptics';
import { logout } from '../../auth/store/authSlice';

const THEME_OPTIONS: { mode: ThemeMode; label: string; icon: keyof typeof Feather.glyphMap }[] = [
  { mode: 'system', label: 'Auto', icon: 'smartphone' },
  { mode: 'light', label: 'Light', icon: 'sun' },
  { mode: 'dark', label: 'Dark', icon: 'moon' },
];

export const ProfileScreen = () => {
  const dispatch = useAppDispatch();
  const { colors, spacing, radius, typography } = useTheme();
  const user = useAppSelector((s) => s.auth.user);
  const mode = useAppSelector((s) => s.theme.mode);
  const ids = useAppSelector((s) => s.favourites.ids);

  const fullName = user ? `${user.firstName} ${user.lastName}` : 'Guest';

  const confirmLogout = () =>
    Alert.alert('Log out?', 'Your favourites stay saved on this device.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => dispatch(logout()) },
    ]);

  const sectionCard = [
    styles.card,
    { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md },
  ];

  return (
    <Screen scroll>
      <View style={[styles.center, { gap: spacing.xs, marginTop: spacing.lg, marginBottom: spacing.xl }]}>
        {user?.image ? (
          <Image
            source={{ uri: user.image }}
            style={[styles.avatar, { backgroundColor: colors.surfaceAlt, borderColor: colors.primary }]}
            accessibilityIgnoresInvertColors
          />
        ) : (
          <View style={[styles.avatar, styles.center, { backgroundColor: colors.primarySoft, borderColor: colors.primary }]}>
            <Feather name="user" size={40} color={colors.primary} />
          </View>
        )}
        <Text style={[typography.title, { color: colors.text, marginTop: spacing.sm }]} testID="profile-name">
          {fullName}
        </Text>
        {user ? (
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            @{user.username} · {user.email}
          </Text>
        ) : null}
      </View>

      <View style={{ gap: spacing.lg }}>
        <View style={[sectionCard, styles.row]}>
          <Feather name="star" size={20} color={colors.favourite} />
          <Text style={[typography.body, styles.flex, { color: colors.text, marginLeft: spacing.md }]}>Favourite teams</Text>
          <Text style={[typography.heading, { color: colors.text }]} testID="favourites-count">
            {ids.length}
          </Text>
        </View>

        <View style={sectionCard}>
          <Text style={[typography.overline, { color: colors.textMuted }]}>Appearance</Text>
          <View
            accessibilityRole="radiogroup"
            style={[styles.segmented, { backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: 4 }]}
          >
            {THEME_OPTIONS.map((option) => {
              const selected = mode === option.mode;
              return (
                <Pressable
                  key={option.mode}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  accessibilityLabel={`${option.label} theme`}
                  testID={`theme-${option.mode}`}
                  onPress={() => {
                    if (selected) return;
                    haptics.select();
                    dispatch(themeModeSet(option.mode));
                  }}
                  style={[
                    styles.segment,
                    {
                      borderRadius: radius.sm + 2,
                      backgroundColor: selected ? colors.surface : 'transparent',
                      gap: spacing.xs,
                    },
                    selected && styles.segmentShadow,
                  ]}
                >
                  <Feather name={option.icon} size={16} color={selected ? colors.primary : colors.textMuted} />
                  <Text style={[typography.bodyBold, { color: selected ? colors.text : colors.textMuted }]}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            {mode === 'system' ? 'Follows your phone’s setting.' : 'Remembered next time you open Scoreline.'}
          </Text>
        </View>

        <AppButton title="Log out" icon="log-out" variant="danger" onPress={confirmLogout} testID="logout" />
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 96, height: 96, borderRadius: 48, borderWidth: 3 },
  card: { borderWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  segmented: { flexDirection: 'row' },
  segment: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: MIN_TOUCH },
  segmentShadow: {
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
});

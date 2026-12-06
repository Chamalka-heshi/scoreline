import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { StyleSheet, Switch, Text, View } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { useTheme } from '../../../shared/theme/ThemeProvider';
import { themeModeSet } from '../../../shared/theme/themeSlice';
import { MIN_TOUCH } from '../../../shared/theme/tokens';
import { AppButton } from '../../../shared/ui/AppButton';
import { Screen } from '../../../shared/ui/Screen';
import { logout } from '../../auth/store/authSlice';

export const ProfileScreen = () => {
  const dispatch = useAppDispatch();
  const { colors, spacing, radius, typography, dark } = useTheme();
  const user = useAppSelector((s) => s.auth.user);
  const favouritesCount = useAppSelector((s) => s.favourites.ids.length);

  const fullName = user ? `${user.firstName} ${user.lastName}` : 'Guest';

  return (
    <Screen scroll>
      <View style={[styles.center, { gap: spacing.sm, marginVertical: spacing.xl }]}>
        {user?.image ? (
          <Image source={{ uri: user.image }} style={[styles.avatar, { backgroundColor: colors.surfaceAlt }]} />
        ) : (
          <View style={[styles.avatar, styles.center, { backgroundColor: colors.primarySoft }]}>
            <Feather name="user" size={40} color={colors.primary} />
          </View>
        )}
        <Text style={[typography.title, { color: colors.text }]} testID="profile-name">{fullName}</Text>
        {user ? <Text style={[typography.body, { color: colors.textMuted }]}>@{user.username} · {user.email}</Text> : null}
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg, paddingHorizontal: spacing.lg },
        ]}
      >
        <View style={[styles.row, { gap: spacing.md }]}>
          <Feather name="star" size={20} color={colors.favourite} />
          <Text style={[typography.body, styles.flex, { color: colors.text }]}>Favourite teams</Text>
          <Text style={[typography.bodyBold, { color: colors.text }]}>{favouritesCount}</Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={[styles.row, { gap: spacing.md }]}>
          <Feather name={dark ? 'moon' : 'sun'} size={20} color={colors.primary} />
          <Text style={[typography.body, styles.flex, { color: colors.text }]}>Dark mode</Text>
          <Switch
            accessibilityLabel="Dark mode"
            testID="dark-mode-switch"
            value={dark}
            onValueChange={(on) => {
              dispatch(themeModeSet(on ? 'dark' : 'light'));
            }}
            trackColor={{ true: colors.primary, false: colors.border }}
          />
        </View>
      </View>

      <View style={{ marginTop: spacing.xl }}>
        <AppButton title="Log out" icon="log-out" variant="danger" onPress={() => dispatch(logout())} testID="logout" />
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 96, height: 96, borderRadius: 48 },
  card: { borderWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: MIN_TOUCH + 8 },
  divider: { height: StyleSheet.hairlineWidth },
  flex: { flex: 1 },
});

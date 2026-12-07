import Feather from '@expo/vector-icons/Feather';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { AuthScreenProps } from '../../../navigation/types';
import { useTheme } from '../../../shared/theme/ThemeProvider';
import { fonts, MIN_TOUCH } from '../../../shared/theme/tokens';
import { AppButton } from '../../../shared/ui/AppButton';
import { FormTextField } from '../../../shared/ui/FormTextField';
import { Screen } from '../../../shared/ui/Screen';
import { getErrorMessage } from '../../../shared/utils/errorMessage';
import { useLoginMutation } from '../api/authApi';
import { loginSchema, type LoginFormValues } from '../validation/authSchemas';

export const DEMO_CREDENTIALS = { username: 'emilys', password: 'emilyspass' } as const;

export const LoginScreen = ({ navigation, route }: AuthScreenProps<'Login'>) => {
  const { colors, spacing, radius, typography } = useTheme();
  const [login, { isLoading, error }] = useLoginMutation();
  const registeredUsername = route.params?.registeredUsername;

  const { control, handleSubmit, reset } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: registeredUsername ?? '', password: '' },
    mode: 'onTouched',
  });

  // On success the auth slice flips to signedIn and RootNavigator swaps to the app.
  const onSubmit = handleSubmit(async (values) => {
    await login(values).unwrap().catch(() => undefined);
  });

  return (
    <Screen scroll edges={['top', 'bottom']}>
      <View style={[styles.header, { gap: spacing.sm, marginVertical: spacing.xxl }]}>
        <View style={[styles.logo, { backgroundColor: colors.primarySoft, borderRadius: radius.lg }]}>
          <Feather name="activity" size={32} color={colors.primary} />
        </View>
        <Text style={[typography.overline, { color: colors.primary }]}>Scoreline</Text>
        <Text style={[typography.hero, styles.centerText, { color: colors.text }]}>Every club. One feed.</Text>
        <Text style={[typography.body, styles.centerText, { color: colors.textMuted }]}>
          Log in to scout teams from 21 leagues and keep a shortlist of your favourites.
        </Text>
      </View>

      {registeredUsername ? (
        <View
          style={[styles.banner, { backgroundColor: colors.primarySoft, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.lg }]}
          accessibilityRole="alert"
        >
          <Feather name="check-circle" size={18} color={colors.primary} />
          <Text style={[typography.caption, styles.flex, { color: colors.text }]}>
            Account created. DummyJSON only simulates sign-up, so use the demo account below to log in.
          </Text>
        </View>
      ) : null}

      <View style={{ gap: spacing.lg }}>
        <FormTextField
          control={control}
          name="username"
          label="Username"
          icon="user"
          placeholder="e.g. emilys"
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="username"
          testID="login-username"
        />
        <FormTextField
          control={control}
          name="password"
          label="Password"
          icon="lock"
          secure
          placeholder="Your password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={() => void onSubmit()}
          testID="login-password"
        />

        {error ? (
          <Text accessibilityRole="alert" style={[typography.bodyBold, { color: colors.danger }]} testID="login-error">
            {getErrorMessage(error, 'Login failed. Please try again.')}
          </Text>
        ) : null}

        <AppButton title="Log in" icon="log-in" onPress={onSubmit} loading={isLoading} testID="login-submit" />

        <Pressable
          accessibilityRole="button"
          onPress={() => reset(DEMO_CREDENTIALS)}
          style={[styles.link, { borderRadius: radius.md, backgroundColor: colors.surfaceAlt, padding: spacing.md }]}
        >
          <Text style={[typography.caption, { color: colors.textMuted, textAlign: 'center' }]}>
            Demo account: <Text style={{ color: colors.text, fontFamily: fonts.semibold }}>emilys / emilyspass</Text> (tap to fill)
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="link"
          onPress={() => navigation.navigate('Register')}
          style={styles.link}
          testID="go-register"
        >
          <Text style={[typography.body, { color: colors.textMuted }]}>
            New here? <Text style={{ color: colors.primary, fontFamily: fonts.bold }}>Create an account</Text>
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  header: { alignItems: 'center' },
  logo: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center' },
  banner: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  flex: { flex: 1 },
  centerText: { textAlign: 'center' },
  link: { minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
});

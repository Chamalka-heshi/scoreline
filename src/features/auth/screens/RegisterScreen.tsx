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
import { useRegisterMutation } from '../api/authApi';
import { registerSchema, type RegisterFormValues } from '../validation/authSchemas';

export const RegisterScreen = ({ navigation }: AuthScreenProps<'Register'>) => {
  const { colors, spacing, typography } = useTheme();
  const [register, { isLoading, error }] = useRegisterMutation();

  const { control, handleSubmit } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
    mode: 'onTouched',
  });

  const onSubmit = handleSubmit(async ({ confirmPassword: _confirm, ...payload }) => {
    try {
      const user = await register(payload).unwrap();
      // DummyJSON simulates sign-up (POST /users/add), so we redirect to Login.
      navigation.navigate('Login', { registeredUsername: user.username });
    } catch {
      // Error message is rendered from the mutation state below.
    }
  });

  return (
    <Screen scroll>
      <Text style={[typography.body, { color: colors.textMuted, marginBottom: spacing.lg }]}>
        Create your Scoreline account to save favourite teams.
      </Text>

      <View style={{ gap: spacing.lg }}>
        <View style={[styles.row, { gap: spacing.md }]}>
          <View style={styles.flex}>
            <FormTextField control={control} name="firstName" label="First name" icon="user" autoComplete="given-name" />
          </View>
          <View style={styles.flex}>
            <FormTextField control={control} name="lastName" label="Last name" icon="user" autoComplete="family-name" />
          </View>
        </View>
        <FormTextField
          control={control}
          name="username"
          label="Username"
          icon="at-sign"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <FormTextField
          control={control}
          name="email"
          label="Email"
          icon="mail"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <FormTextField
          control={control}
          name="password"
          label="Password"
          icon="lock"
          secure
          placeholder="At least 8 chars, a letter and a number"
          textContentType="newPassword"
        />
        <FormTextField
          control={control}
          name="confirmPassword"
          label="Confirm password"
          icon="lock"
          secure
          returnKeyType="go"
          onSubmitEditing={() => void onSubmit()}
        />

        {error ? (
          <Text accessibilityRole="alert" style={[typography.bodyBold, { color: colors.danger }]}>
            {getErrorMessage(error, 'Registration failed. Please try again.')}
          </Text>
        ) : null}

        <AppButton title="Create account" icon="user-plus" onPress={onSubmit} loading={isLoading} />

        <Pressable accessibilityRole="link" onPress={() => navigation.goBack()} style={styles.link}>
          <Text style={[typography.body, { color: colors.textMuted }]}>
            Already have an account? <Text style={{ color: colors.primary, fontFamily: fonts.bold }}>Log in</Text>
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  flex: { flex: 1 },
  link: { minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
});

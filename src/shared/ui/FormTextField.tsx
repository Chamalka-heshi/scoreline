import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';

import { useTheme } from '../theme/ThemeProvider';
import { iconSize, MIN_TOUCH } from '../theme/tokens';

interface Props<T extends FieldValues> extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  icon: keyof typeof Feather.glyphMap;
  secure?: boolean;
}

/** A labelled text input bound to react-hook-form, showing its validation error. */
export const FormTextField = <T extends FieldValues>({
  control,
  name,
  label,
  icon,
  secure = false,
  ...inputProps
}: Props<T>) => {
  const { colors, spacing, radius, typography } = useTheme();
  const [hidden, setHidden] = useState(secure);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
        <View style={{ gap: spacing.xs }}>
          <Text style={[typography.caption, { color: colors.textMuted }]}>{label}</Text>
          <View
            style={[
              styles.inputRow,
              {
                borderColor: error ? colors.danger : colors.border,
                backgroundColor: colors.surface,
                borderRadius: radius.md,
                paddingHorizontal: spacing.md,
                gap: spacing.sm,
              },
            ]}
          >
            <Feather name={icon} size={iconSize.md} color={colors.textMuted} />
            <TextInput
              {...inputProps}
              accessibilityLabel={label}
              value={value ?? ''}
              onChangeText={onChange}
              onBlur={onBlur}
              secureTextEntry={hidden}
              placeholderTextColor={colors.textMuted}
              style={[styles.input, { fontFamily: typography.body.fontFamily, fontSize: typography.body.fontSize, color: colors.text }]}
            />
            {secure ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
                onPress={() => setHidden((h) => !h)}
                hitSlop={8}
                style={styles.eye}
              >
                <Feather name={hidden ? 'eye' : 'eye-off'} size={iconSize.md} color={colors.textMuted} />
              </Pressable>
            ) : null}
          </View>
          {error?.message ? (
            <Text accessibilityRole="alert" style={[typography.caption, { color: colors.danger }]}>
              {error.message}
            </Text>
          ) : null}
        </View>
      )}
    />
  );
};

const styles = StyleSheet.create({
  inputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, minHeight: MIN_TOUCH },
  input: { flex: 1, paddingVertical: 12 },
  eye: { minWidth: 32, minHeight: 32, alignItems: 'center', justifyContent: 'center' },
});

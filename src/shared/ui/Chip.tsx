import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { fonts, MIN_TOUCH } from '../theme/tokens';
import { haptics } from '../utils/haptics';

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: keyof typeof Feather.glyphMap;
  count?: number;
}

/** Filter chip. Visually 40dp tall, with hitSlop bringing the touch area to 48dp. */
export const Chip = ({ label, selected, onPress, icon, count }: Props) => {
  const { colors, spacing, radius, typography } = useTheme();
  const fg = selected ? colors.onPrimary : colors.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={count === undefined ? label : `${label}, ${count} teams`}
      hitSlop={4}
      onPress={() => {
        haptics.select();
        onPress();
      }}
      style={({ pressed }) => [
        styles.chip,
        {
          gap: spacing.xs,
          paddingHorizontal: spacing.md,
          borderRadius: radius.pill,
          backgroundColor: selected ? colors.primary : colors.surface,
          borderColor: selected ? colors.primary : colors.border,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      {icon ? <Feather name={icon} size={14} color={fg} /> : null}
      <Text style={[typography.caption, styles.label, { color: fg }]}>{label}</Text>
      {count !== undefined ? (
        <Text style={[typography.caption, { color: selected ? colors.onPrimary : colors.textMuted }]}>{count}</Text>
      ) : null}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', minHeight: MIN_TOUCH - 8, borderWidth: 1 },
  label: { fontFamily: fonts.semibold },
});

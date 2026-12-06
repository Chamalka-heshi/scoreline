import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '../../../shared/theme/ThemeProvider';
import { iconSize, MIN_TOUCH } from '../../../shared/theme/tokens';

interface Props {
  active: boolean;
  onPress: () => void;
  teamName: string;
}

/** 48x48 star toggle used on cards, the details header and favourites. */
export const FavouriteButton = ({ active, onPress, teamName }: Props) => {
  const { colors, radius } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={active ? `Remove ${teamName} from favourites` : `Add ${teamName} to favourites`}
      onPress={onPress}
      hitSlop={4}
      testID="favourite-toggle"
      style={({ pressed }) => [styles.button, { opacity: pressed ? 0.6 : 1 }]}
    >
      {/* Feather has no filled star, so "active" is shown as a filled circle. */}
      <View
        style={[
          styles.circle,
          {
            borderRadius: radius.pill,
            backgroundColor: active ? colors.favourite : 'transparent',
            borderColor: active ? colors.favourite : colors.border,
          },
        ]}
      >
        <Feather name="star" size={iconSize.md} color={active ? colors.onPrimary : colors.textMuted} />
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  circle: { width: 36, height: 36, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});

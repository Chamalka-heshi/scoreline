import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '../../../shared/theme/ThemeProvider';

interface Props {
  uri: string | null;
  size?: number;
}

/** Team crest with a Feather fallback when the API has no badge. */
export const TeamBadge = ({ uri, size = 56 }: Props) => {
  const { colors, radius } = useTheme();
  const box = { width: size, height: size, borderRadius: radius.md, backgroundColor: colors.surfaceAlt };

  if (!uri) {
    return (
      <View style={[styles.center, box]}>
        <Feather name="shield" size={size * 0.45} color={colors.textMuted} />
      </View>
    );
  }

  return (
    <View style={[styles.center, box]}>
      <Image
        // TheSportsDB serves smaller variants under /small.
        source={{ uri: `${uri}/small` }}
        style={{ width: size * 0.8, height: size * 0.8 }}
        contentFit="contain"
        transition={150}
        accessibilityIgnoresInvertColors
      />
    </View>
  );
};

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
});

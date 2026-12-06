import { Text } from 'react-native';

import { useAppSelector } from '../app/hooks';
import { useTheme } from '../shared/theme/ThemeProvider';

/** Shows the signed-in user's first name in the Home header. */
export const HeaderGreeting = () => {
  const { colors, typography } = useTheme();
  const firstName = useAppSelector((s) => s.auth.user?.firstName);
  if (!firstName) return null;

  return (
    <Text style={[typography.bodyBold, { color: colors.primary, marginRight: 4 }]} testID="header-greeting">
      Hi, {firstName}
    </Text>
  );
};

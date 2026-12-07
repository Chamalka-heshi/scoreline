import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAppSelector } from '../app/hooks';
import { LoginScreen } from '../features/auth/screens/LoginScreen';
import { RegisterScreen } from '../features/auth/screens/RegisterScreen';
import { WelcomeScreen } from '../features/onboarding/screens/WelcomeScreen';
import { fonts } from '../shared/theme/tokens';
import type { AuthStackParamList } from './types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export const AuthNavigator = () => {
  // Read once on mount: finishing the welcome navigates to Login itself.
  const onboardingSeen = useAppSelector((s) => s.onboarding.seen);

  return (
    <Stack.Navigator
      initialRouteName={onboardingSeen ? 'Login' : 'Welcome'}
      screenOptions={{
        headerTitleStyle: { fontFamily: fonts.bold, fontSize: 18 },
        headerShadowVisible: false,
        headerBackButtonDisplayMode: 'minimal',
      }}
    >
      <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false, animation: 'fade' }} />
      <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false, animation: 'fade' }} />
      <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Create account' }} />
    </Stack.Navigator>
  );
};

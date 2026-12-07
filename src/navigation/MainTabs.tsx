import Feather from '@expo/vector-icons/Feather';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { ProfileScreen } from '../features/profile/screens/ProfileScreen';
import { TeamDetailsScreen } from '../features/teams/screens/TeamDetailsScreen';
import { TeamsScreen } from '../features/teams/screens/TeamsScreen';
import { useAppSelector } from '../app/hooks';
import { useTheme } from '../shared/theme/ThemeProvider';
import { fonts } from '../shared/theme/tokens';
import { haptics } from '../shared/utils/haptics';
import type { FavouritesStackParamList, HomeStackParamList, MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const FavouritesStack = createNativeStackNavigator<FavouritesStackParamList>();

/** Shared header look: scoreboard-style title, no hairline under the header. */
const stackScreenOptions = {
  headerTitleStyle: { fontFamily: fonts.bold, fontSize: 18 },
  headerShadowVisible: false,
  headerBackButtonDisplayMode: 'minimal',
} as const;

const HomeStackNavigator = () => (
  <HomeStack.Navigator screenOptions={stackScreenOptions}>
    <HomeStack.Screen
      name="Teams"
      component={TeamsScreen}
      options={{ title: 'Scoreline' }}
    />
    <HomeStack.Screen name="TeamDetails" component={TeamDetailsScreen} options={{ title: 'Team' }} />
  </HomeStack.Navigator>
);

const FavouritesStackNavigator = () => (
  <FavouritesStack.Navigator screenOptions={stackScreenOptions}>
    <FavouritesStack.Screen name="FavouritesList" component={FavouritesScreen} options={{ title: 'Favourites' }} />
    <FavouritesStack.Screen name="TeamDetails" component={TeamDetailsScreen} options={{ title: 'Team' }} />
  </FavouritesStack.Navigator>
);

const TAB_ICONS: Record<keyof MainTabParamList, keyof typeof Feather.glyphMap> = {
  HomeTab: 'home',
  FavouritesTab: 'star',
  ProfileTab: 'user',
};

export const MainTabs = () => {
  const { colors } = useTheme();
  const favouritesCount = useAppSelector((s) => s.favourites.ids.length);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarIcon: ({ color, size }) => <Feather name={TAB_ICONS[route.name]} size={size} color={color} />,
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 11 },
        headerTitleStyle: { fontFamily: fonts.bold, fontSize: 18 },
        headerShadowVisible: false,
      })}
      screenListeners={{ tabPress: () => haptics.select() }}
    >
      <Tab.Screen name="HomeTab" component={HomeStackNavigator} options={{ title: 'Home', headerShown: false }} />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesStackNavigator}
        options={{
          title: 'Favourites',
          headerShown: false,
          tabBarBadge: favouritesCount > 0 ? favouritesCount : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.favourite },
        }}
      />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
};

import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

/**
 * Unauthenticated flow. Welcome is the first-launch intro (shown once).
 * Login can receive a just-registered username to prefill.
 */
export type AuthStackParamList = {
  Welcome: undefined;
  Login: { registeredUsername?: string } | undefined;
  Register: undefined;
};

/** Home tab stack: list -> details. Details receives only the id. */
export type HomeStackParamList = {
  Teams: undefined;
  TeamDetails: { teamId: string };
};

/** Favourites tab stack: also opens details by id. */
export type FavouritesStackParamList = {
  FavouritesList: undefined;
  TeamDetails: { teamId: string };
};

export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  FavouritesTab: NavigatorScreenParams<FavouritesStackParamList>;
  ProfileTab: undefined;
};

export type AuthScreenProps<T extends keyof AuthStackParamList> = NativeStackScreenProps<
  AuthStackParamList,
  T
>;

export type HomeScreenProps<T extends keyof HomeStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<HomeStackParamList, T>,
  BottomTabScreenProps<MainTabParamList>
>;

export type FavouritesScreenProps<T extends keyof FavouritesStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<FavouritesStackParamList, T>,
  BottomTabScreenProps<MainTabParamList>
>;

/** Shared details route type: both stacks declare TeamDetails with the same params. */
export type TeamDetailsScreenProps =
  | HomeScreenProps<'TeamDetails'>
  | FavouritesScreenProps<'TeamDetails'>;

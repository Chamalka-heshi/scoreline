import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';

import { authApi } from '../features/auth/api/authApi';
import authReducer from '../features/auth/store/authSlice';
import favouritesReducer from '../features/favourites/store/favouritesSlice';
import onboardingReducer from '../features/onboarding/store/onboardingSlice';
import { teamsApi } from '../features/teams/api/teamsApi';
import themeReducer from '../shared/theme/themeSlice';
import { persistenceListener } from './persistence';

export const rootReducer = combineReducers({
  auth: authReducer,
  favourites: favouritesReducer,
  theme: themeReducer,
  onboarding: onboardingReducer,
  [authApi.reducerPath]: authApi.reducer,
  [teamsApi.reducerPath]: teamsApi.reducer,
});

export const createStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefault) =>
      getDefault()
        .prepend(persistenceListener.middleware)
        .concat(authApi.middleware, teamsApi.middleware),
  });

export const store = createStore();
setupListeners(store.dispatch);

export type RootState = ReturnType<typeof rootReducer>;
export type AppStore = ReturnType<typeof createStore>;
export type AppDispatch = AppStore['dispatch'];

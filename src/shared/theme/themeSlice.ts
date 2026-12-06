import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/** 'system' follows the OS setting until the user picks explicitly. */
export type ThemeMode = 'system' | 'light' | 'dark';

export interface ThemeState {
  mode: ThemeMode;
}

const initialState: ThemeState = { mode: 'system' };

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    themeModeSet(state, action: PayloadAction<ThemeMode>) {
      state.mode = action.payload;
    },
  },
});

export const { themeModeSet } = themeSlice.actions;
export default themeSlice.reducer;

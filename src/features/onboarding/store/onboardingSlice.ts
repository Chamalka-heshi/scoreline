import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/** Whether the first-launch welcome has been seen. Persisted, so it only shows once. */
export interface OnboardingState {
  seen: boolean;
}

export const initialOnboardingState: OnboardingState = { seen: false };

const onboardingSlice = createSlice({
  name: 'onboarding',
  initialState: initialOnboardingState,
  reducers: {
    onboardingCompleted(state) {
      state.seen = true;
    },
    onboardingHydrated(state, action: PayloadAction<boolean>) {
      state.seen = action.payload;
    },
  },
});

export const { onboardingCompleted, onboardingHydrated } = onboardingSlice.actions;
export default onboardingSlice.reducer;

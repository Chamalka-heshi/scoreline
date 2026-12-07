import reducer, { initialOnboardingState, onboardingCompleted, onboardingHydrated } from '../onboardingSlice';

describe('onboardingSlice', () => {
  it('starts unseen so a fresh install shows the welcome', () => {
    expect(initialOnboardingState.seen).toBe(false);
  });

  it('is marked seen once the user finishes or skips it', () => {
    expect(reducer(initialOnboardingState, onboardingCompleted()).seen).toBe(true);
  });

  it('restores the saved flag on launch', () => {
    expect(reducer(initialOnboardingState, onboardingHydrated(true)).seen).toBe(true);
  });
});

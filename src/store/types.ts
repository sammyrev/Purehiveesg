import type { AuthState } from "./auth_slice";
import type { OnboardingState } from "./onboarding_slice";

export type RootState = {
  auth: AuthState;
  onboarding: OnboardingState;
};

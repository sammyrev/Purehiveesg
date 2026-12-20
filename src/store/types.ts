import type { AuthState } from "./auth_slice";
import type { OnboardingState } from "./onboarding_slice";
import type { TeamSliceState } from "./team_slice";

export type RootState = {
  auth: AuthState;
  onboarding: OnboardingState;
  team: TeamSliceState;
};

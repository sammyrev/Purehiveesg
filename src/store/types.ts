import type { AuthState } from "./auth_slice";
import type { IntroState } from "./intro_slice";
import type { OnboardingState } from "./onboarding_slice";
import type { ResourceState } from "./resource_slice";
import type { TeamSliceState } from "./team_slice";
import type { WorkspaceState } from "./workspace_slice";

export type RootState = {
  auth: AuthState;
  onboarding: OnboardingState;
  intro: IntroState;
  team: TeamSliceState;
  workspace: WorkspaceState;
  resource: ResourceState;
};

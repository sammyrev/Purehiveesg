import { configureStore } from "@reduxjs/toolkit";
import auth_reducer from "./auth_slice";
import intro_reducer from "./intro_slice";
import onboarding_reducer from "./onboarding_slice";
import resource_reducer from "./resource_slice";
import team_reducer from "./team_slice";
import workspace_reducer from "./workspace_slice";

export const make_store = () => {
  return configureStore({
    reducer: {
      auth: auth_reducer,
      onboarding: onboarding_reducer,
      intro: intro_reducer,
      team: team_reducer,
      workspace: workspace_reducer,
      resource: resource_reducer,
    },
  });
};

export type AppStore = ReturnType<typeof make_store>;
export type AppDispatch = AppStore["dispatch"];

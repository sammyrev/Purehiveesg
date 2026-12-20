import { configureStore } from "@reduxjs/toolkit";
import auth_reducer from "./auth_slice";
import onboarding_reducer from "./onboarding_slice";
import team_reducer from "./team_slice";

export const make_store = () => {
  return configureStore({
    reducer: {
      auth: auth_reducer,
      onboarding: onboarding_reducer,
      team: team_reducer,
    },
  });
};

export type AppStore = ReturnType<typeof make_store>;
export type AppDispatch = AppStore["dispatch"];

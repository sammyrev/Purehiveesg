"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { make_store } from "@/store";
import { restore_session } from "@/store/auth_slice";
import { TenantHost } from "@/components/TenantHost";
import { IntroGuide } from "@/components/IntroGuide";
import { run_in_background } from "@/lib/background";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState(make_store);

  useEffect(() => {
    run_in_background(store.dispatch(restore_session()));
  }, [store]);

  return (
    <Provider store={store}>
      {children}
      <TenantHost />
      <IntroGuide />
    </Provider>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useEffect, type FormEvent } from "react";
import { clear_auth_error, log_in } from "./auth_slice";
import { useAppDispatch, useAppSelector } from "./hooks";
import { form_text } from "@/lib/form";

/** The password step of the one login page. Admins, supervisors and operatives all sign in here; the dashboard is chosen by role after the authenticator code. */
export const useLogin = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const signing_in = useAppSelector((state) => state.auth.status === "loading");
  const error = useAppSelector((state) => state.auth.error);

  useEffect(() => {
    dispatch(clear_auth_error());
  }, [dispatch]);

  const submit_login = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form_data = new FormData(event.currentTarget);
    const result = await dispatch(
      log_in({
        email: form_text(form_data, "email").trim(),
        password: form_text(form_data, "password"),
      }),
    );
    if (!log_in.fulfilled.match(result)) return;

    if (result.payload === "email_verification_required") {
      router.push("/verify-email");
      return;
    }

    if (result.payload === "authenticator_setup_required") {
      router.push("/authenticator?mode=setup");
      return;
    }
    router.push("/authenticator?mode=verify");
  };

  return { submit_login, signing_in, error };
};

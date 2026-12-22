"use client";

import { useRouter } from "next/navigation";
import { useEffect, type FormEvent } from "react";
import type { AuthUser } from "@/lib/api_types";
import { clear_auth_error, log_in } from "./auth_slice";
import { useAppDispatch, useAppSelector } from "./hooks";

/** Shared password step for the admin, supervisor and operator login pages. */
export const useLogin = (role: AuthUser["role"]) => {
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
        email: String(form_data.get("email") ?? "").trim(),
        password: String(form_data.get("password") ?? ""),
        role,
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
    router.push(role === "admin" ? "/authenticator?mode=verify" : `/authenticator?mode=verify&role=${role}`);
  };

  return { submit_login, signing_in, error };
};

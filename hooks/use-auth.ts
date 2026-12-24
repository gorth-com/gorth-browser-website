import { useCallback, useRef, useState } from "react";
import {
  login as requestLogin,
  logout,
  me,
  register as requestRegister,
  useAuthAccount,
} from "@/queries/auth";

type AuthUser = NonNullable<Awaited<ReturnType<typeof me>>>;

export interface AuthContextValue {
  account: AuthUser | null;
  loading: boolean;
  signingIn: boolean;
  error: Error | null;
  authenticated: boolean;
  refresh: () => Promise<AuthUser | null>;
  login: (returnTo?: string) => void;
  register: (returnTo?: string) => void;
  logout: (returnTo?: string) => Promise<void>;
}

export function useAuth() {
  const { data, isPending, error: sessionError } = useAuthAccount();
  const locked = useRef(false);
  const [signingIn, setSigningIn] = useState(false);
  const [actionError, setActionError] = useState<Error | null>(null);

  const begin = useCallback(async (returnTo: string, registration: boolean) => {
    if (locked.current) return;
    locked.current = true;
    setSigningIn(true);
    setActionError(null);
    try {
      await (registration ? requestRegister(returnTo) : requestLogin(returnTo));
    } catch {
      const error = new Error("Sign in is unavailable. Please try again.");
      locked.current = false;
      setSigningIn(false);
      setActionError(error);
      throw error;
    }
  }, []);
  const login = useCallback(
    (returnTo = "/") => begin(returnTo, false),
    [begin],
  );
  const register = useCallback(
    (returnTo = "/") => begin(returnTo, true),
    [begin],
  );

  return {
    account: data?.user ?? null,
    authenticated: Boolean(data?.user),
    loading: isPending,
    signingIn,
    error: actionError ?? sessionError ?? null,
    refresh: me,
    login,
    register,
    logout,
  } satisfies AuthContextValue;
}

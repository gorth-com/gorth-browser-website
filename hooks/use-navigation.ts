import { useNavigate } from "@gorth-com/primitive/cores/tanstack/router";
import { resolveAccountReturnPath as resolveInternalPath } from "@gorth-com/structure/utils/formatter";

import type {
  AuthSidebarProps,
  UserProps,
} from "@gorth-com/primitive/utils/interface";
import { toast } from "@gorth-com/primitive/custom/toast";
import { useAuthAccount } from "@/queries/auth";
import { authClient, sessionRetry } from "@/lib/auth/client";

export function useNavigation(): { user: UserProps; auth: AuthSidebarProps } {
  const navigate = useNavigate();
  const { data, isPending } = useAuthAccount();
  function login(returnTo: unknown = "/account") {
    // UI callbacks may pass a click/select event instead of a destination.
    void navigate({
      to: "/auth/sign-in",
      search: { returnTo: resolveInternalPath(returnTo) },
    });
  }
  return {
    user: data?.user
      ? {
          name: data.user.name,
          email: data.user.email,
          avatar: data.user.image,
        }
      : { name: "Visitor", email: "visitor@gorth.org", avatar: null },
    auth: {
      loading: isPending,
      authenticated: Boolean(data?.user),
      login,
      register: login,
      async logout() {
        try {
          const result = await authClient.signOut();
          if (result.error) throw new Error("Sign out failed");
          sessionRetry.reset();
          window.location.replace("/");
        } catch {
          toast.add({
            type: "error",
            title: "Unable to sign out",
            description: "Please try again.",
          });
        }
      },
    },
  };
}

"use client";

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@gorth-com/primitive/cores/tanstack/router";
import InternalServerErrorPage from "@/pages/internal-server-error/index";
import { Spinner } from "@gorth-com/primitive/pattern/spinner";
import { useAuth } from "@/hooks/use-auth";

export default function Page() {
  const navigate = useNavigate();
  const { authenticated, loading, signingIn, error, register } = useAuth();
  const started = useRef(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (loading || error || failed) return;
    if (authenticated) {
      void navigate({ to: "/", replace: true });
      return;
    }
    if (started.current || signingIn) return;
    started.current = true;
    async function start() {
      try {
        await register("/");
      } catch {
        setFailed(true);
      }
    }
    void start();
  }, [authenticated, loading, signingIn, error, failed, register, navigate]);

  if (error || failed) return <InternalServerErrorPage />;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-background"
      role="status"
      aria-label="Loading"
    >
      <Spinner variant="infinite" size={32} aria-hidden="true" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}

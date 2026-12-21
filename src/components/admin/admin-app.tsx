"use client";

import { useEffect, useState } from "react";
import { Logo } from "@/components/ui/logo";
import { useAdminStore } from "@/stores/admin-store";
import { AuthForms } from "./auth-forms";
import { Dashboard } from "./dashboard";

export function AdminApp() {
  const token = useAdminStore((s) => s.token);
  const [ready, setReady] = useState(false);

  // Read the saved token only in the browser, so server and client render the same first.
  useEffect(() => {
    void Promise.resolve(useAdminStore.persist.rehydrate()).then(() => setReady(true));
  }, []);

  return (
    <main className="mx-auto min-h-svh w-full max-w-[1200px] px-6 py-8">
      <Logo />
      {ready && (token ? <Dashboard token={token} /> : <AuthForms />)}
    </main>
  );
}

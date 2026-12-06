import type { SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "../../lib/supabase";
import { AuthContext, type AuthStatus, type AuthValue, type WeddingSummary } from "./authContext";

const SELECTED_WEDDING_KEY = "selectedWeddingId";

interface Access {
  weddings: WeddingSummary[];
  isAdmin: boolean;
}

// RLS decides what comes back: own weddings for normal accounts, all weddings for admins.
async function fetchAccess(client: SupabaseClient): Promise<Access> {
  const [weddings, admin] = await Promise.all([
    client.from("weddings").select("id, name").order("created_at"),
    client.from("platform_admins").select("user_id").maybeSingle(),
  ]);
  if (weddings.error) throw weddings.error;
  if (admin.error) console.error("Admin status could not be loaded", admin.error);
  return { weddings: (weddings.data ?? []) as WeddingSummary[], isAdmin: Boolean(admin.data) };
}

function storedWeddingId(): string | null {
  try {
    return localStorage.getItem(SELECTED_WEDDING_KEY);
  } catch {
    return null;
  }
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  // undefined = session not checked yet, null = signed out.
  const [session, setSession] = useState<{ userId: string; email: string | null } | null | undefined>(
    undefined,
  );
  // null = not loaded yet, "error" = loading failed.
  const [access, setAccess] = useState<Access | "error" | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(storedWeddingId);

  useEffect(() => {
    const client = supabase;
    if (!client) return;

    // Only update state here. Calling Supabase inside this callback can deadlock the client.
    const { data } = client.auth.onAuthStateChange((_event, next) => {
      if (!next) setAccess(null);
      setSession(next ? { userId: next.user.id, email: next.user.email ?? null } : null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.userId;
  useEffect(() => {
    const client = supabase;
    if (!client || !userId) return;

    let active = true;
    fetchAccess(client)
      .then((result) => {
        if (active) setAccess(result);
      })
      .catch((caught: unknown) => {
        console.error("Weddings could not be loaded", caught);
        if (active) setAccess("error");
      });
    return () => {
      active = false;
    };
  }, [userId]);

  function selectWedding(id: string) {
    setSelectedId(id);
    try {
      localStorage.setItem(SELECTED_WEDDING_KEY, id);
    } catch {
      // Private mode: the choice just isn't remembered.
    }
  }

  const loaded = access && access !== "error" ? access : null;
  const weddings = loaded?.weddings ?? [];
  // Fall back to the first wedding if the remembered one is gone or not accessible.
  const weddingId = weddings.find((w) => w.id === selectedId)?.id ?? weddings[0]?.id ?? null;

  let status: AuthStatus;
  if (!supabase) status = "not_configured";
  else if (session === undefined) status = "loading";
  else if (session === null) status = "signed_out";
  else if (access === "error") status = "error";
  else if (!loaded) status = "loading";
  else status = weddingId ? "ready" : "no_wedding";

  const value: AuthValue = {
    status,
    userId: session?.userId ?? null,
    email: session?.email ?? null,
    isAdmin: loaded?.isAdmin ?? false,
    weddings,
    weddingId,
    selectWedding,
    reloadWeddings: async (selectId) => {
      if (!supabase) return;
      setAccess(await fetchAccess(supabase));
      if (selectId) selectWedding(selectId);
    },
    signOut: async () => {
      await supabase?.auth.signOut();
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

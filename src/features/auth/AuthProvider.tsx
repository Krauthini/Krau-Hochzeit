import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "../../lib/supabase";
import { AuthContext, type AuthStatus, type AuthValue } from "./authContext";

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>(() => (supabase ? "loading" : "not_configured"));
  const [email, setEmail] = useState<string | null>(null);
  const [weddingId, setWeddingId] = useState<string | null>(null);

  useEffect(() => {
    const client = supabase;
    if (!client) return;

    let active = true;
    // Fires once with the current session on start, then on every login or logout.
    const { data } = client.auth.onAuthStateChange(async (_event, session) => {
      if (!session) {
        setEmail(null);
        setWeddingId(null);
        setStatus("signed_out");
        return;
      }

      setEmail(session.user.email ?? null);
      // RLS only returns rows for weddings this user belongs to.
      const { data: membership, error } = await client
        .from("wedding_members")
        .select("wedding_id")
        .eq("user_id", session.user.id)
        .limit(1)
        .maybeSingle();

      if (!active) return;
      if (error) {
        console.error("Membership could not be loaded", error);
        setStatus("error");
        return;
      }

      const row = membership as { wedding_id: string } | null;
      setWeddingId(row?.wedding_id ?? null);
      setStatus(row ? "ready" : "no_wedding");
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const value: AuthValue = {
    status,
    email,
    weddingId,
    signOut: async () => {
      await supabase?.auth.signOut();
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

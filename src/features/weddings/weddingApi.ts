import { supabase } from "../../lib/supabase";

function client() {
  if (!supabase) throw new Error("Supabase is not configured");
  return supabase;
}

/** Creates a wedding owned by the current account and returns its id. */
export async function createWedding(name: string): Promise<string> {
  const { data, error } = await client().rpc("create_wedding", { wedding_name: name });
  if (error) throw error;
  return data as string;
}

/** Adds an existing account to a wedding. Returns false if no account has that email. */
export async function addWeddingMember(weddingId: string, email: string): Promise<boolean> {
  const { error } = await client().rpc("add_wedding_member", {
    wid: weddingId,
    member_email: email,
  });
  if (error?.message === "user_not_found") return false;
  if (error) throw error;
  return true;
}

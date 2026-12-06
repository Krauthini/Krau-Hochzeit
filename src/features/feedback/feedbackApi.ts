import { supabase } from "../../lib/supabase";
import type { FeedbackInput, FeedbackItem, FeedbackStatus } from "../../types/feedback";

// Each function throws on failure. The caller decides what to show the user.
function client() {
  if (!supabase) throw new Error("Supabase is not configured");
  return supabase;
}

export async function fetchFeedbackItems(): Promise<FeedbackItem[]> {
  const { data, error } = await client()
    .from("feedback_items")
    .select("id, kind, title, details, status, created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as FeedbackItem[];
}

export async function insertFeedbackItem(weddingId: string, input: FeedbackInput): Promise<void> {
  const { error } = await client()
    .from("feedback_items")
    .insert({ wedding_id: weddingId, ...input });
  if (error) throw error;
}

export async function updateFeedbackStatus(id: string, status: FeedbackStatus): Promise<void> {
  const { error } = await client().from("feedback_items").update({ status }).eq("id", id);
  if (error) throw error;
}

export async function deleteFeedbackItem(id: string): Promise<void> {
  const { error } = await client().from("feedback_items").delete().eq("id", id);
  if (error) throw error;
}

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
// Despite its name, this is the publishable key (sb_publishable_...). It is safe in the browser
// because Row Level Security restricts what it can read and write. Never use the secret key here.
const publishableKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Null when .env.local is missing, so the app can show a helpful message instead of crashing.
export const supabase: SupabaseClient | null =
  url && publishableKey ? createClient(url, publishableKey) : null;

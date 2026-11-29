import "server-only";
import { createClient } from "@supabase/supabase-js";

// Cookie-free client for public data (catalog reads, newsletter and contact inserts).
// Row Level Security decides what it may do. Safe inside "use cache" because it never reads the request.
export function createAnonClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

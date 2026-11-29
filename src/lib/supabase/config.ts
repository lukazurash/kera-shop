// True when the public Supabase keys are set. Without them the store runs on the demo catalog,
// and features that need the database (accounts, orders, admin) say so instead of pretending.
export function isSupabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

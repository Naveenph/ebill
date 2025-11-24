import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://fhuyeymnqoxxbvwyrxlo.supabase.co";
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZodXlleW1ucW94eGJ2d3lyeGxvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM4MDAxODQsImV4cCI6MjA3OTM3NjE4NH0.prTG_ELODQU4KVjMLe7snrECewVKqu8JGnuxDqS95Wc";

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase configuration");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
export const USERS_TABLE = "eb_users";


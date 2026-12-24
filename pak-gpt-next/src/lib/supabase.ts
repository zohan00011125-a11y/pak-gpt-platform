import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { appConfig } from "./config";

let client: SupabaseClient | null = null;

export function supabaseConfigured(): boolean {
  return Boolean(appConfig.supabaseUrl && appConfig.supabaseAnonKey);
}

export function getSupabase(): SupabaseClient | null {
  if (!supabaseConfigured()) return null;
  if (!client) client = createClient(appConfig.supabaseUrl, appConfig.supabaseAnonKey);
  return client;
}

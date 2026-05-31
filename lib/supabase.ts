import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

// Public Client - Used in public routes and client component interactions
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Service Role Client - Server-Only!
 * Uses the service_role secret bypasses RLS and allows elevated administrative tasks.
 * Must be used in server components, API routes, or server actions under the admin routes.
 */
export function getSupabaseService() {
  if (typeof window !== "undefined") {
    throw new Error("CRITICAL: The service role client cannot be instantiated or used on the client-side.");
  }
  
  if (!supabaseServiceKey) {
    throw new Error("CRITICAL: SUPABASE_SERVICE_ROLE_KEY environment variable is not defined.");
  }
  
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      persistSession: false, // Don't persist session under service role to prevent state bleed
      autoRefreshToken: false
    }
  });
}

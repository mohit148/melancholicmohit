// Server-only client using the service-role key. NEVER import this in a "use client" file
// or expose it to the browser bundle. Used by /api/admin/* and /api/upload routes.
import { createClient } from "@supabase/supabase-js";

export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

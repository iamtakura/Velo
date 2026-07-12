import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl) {
  throw new Error(
    "Deployment Error: NEXT_PUBLIC_SUPABASE_URL environment variable is missing. " +
    "Ensure it is set in Vercel project settings or .env.local locally."
  );
}

if (!supabaseAnonKey) {
  throw new Error(
    "Deployment Error: NEXT_PUBLIC_SUPABASE_ANON_KEY environment variable is missing. " +
    "Ensure it is set in Vercel project settings or .env.local locally."
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

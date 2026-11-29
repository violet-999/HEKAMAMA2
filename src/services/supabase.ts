import { createClient } from '@supabase/supabase-js'
// Publishable key only. Never put a service_role key in frontend code.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
)

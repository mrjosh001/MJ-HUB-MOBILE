import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL || ''
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || ''

// Fail closed. Never fall back to the production MJ HUB Supabase project.
export const isSupabaseConfigured = Boolean(url && key && !url.includes('YOUR_') && !key.includes('YOUR_'))
export const supabase = createClient(
  isSupabaseConfigured ? url : 'https://mobile-project-not-configured.supabase.co',
  isSupabaseConfigured ? key : 'mobile-project-not-configured',
  { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage: window.localStorage } },
)

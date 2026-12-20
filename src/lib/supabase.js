import { createClient } from '@supabase/supabase-js'

// The URL and the publishable key are public by design. Row Level Security in the database protects the data.
const URL_ = import.meta.env.VITE_SUPABASE_URL || 'https://jecmnpuxmklvbwhfvajr.supabase.co'
const KEY_ = import.meta.env.VITE_SUPABASE_KEY || 'sb_publishable_r56Bozg0iZ2SDYMd74qxZg_s6t_d9gB'

export const supabase = createClient(URL_, KEY_, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
})

export const IMAGE_BUCKET = 'product-images'
export const SUPABASE_HOST = new URL(URL_).host

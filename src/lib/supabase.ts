import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Cliente Supabase instanciado se as variáveis existirem
export const supabase = (supabaseUrl && supabaseAnonKey && !supabaseUrl.includes('exemplo-seu-projeto'))
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

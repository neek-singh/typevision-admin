import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  const missing = [];
  if (!supabaseUrl) missing.push('NEXT_PUBLIC_SUPABASE_URL');
  if (!supabaseAnonKey) missing.push('NEXT_PUBLIC_SUPABASE_ANON_KEY');
  
  throw new Error(
    `[Supabase Initialization Failure]: Missing required key(s): ${missing.join(', ')}. ` +
    `Ensure environment variables are loaded in .env.local or production panel settings.`
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);


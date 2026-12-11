// 1. Create a Supabase project at https://supabase.com
// 2. Paste your Project URL and anon/public key below.
// Never put a service_role key in browser code.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'YOUR_SUPABASE_PROJECT_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

export const isConfigured = !SUPABASE_URL.startsWith('YOUR_') && !SUPABASE_ANON_KEY.startsWith('YOUR_');
export const supabase = createClient(
  isConfigured ? SUPABASE_URL : 'https://placeholder.supabase.co',
  isConfigured ? SUPABASE_ANON_KEY : 'placeholder-anon-key'
);
export function showSetupMessage(element) {
  if (element) element.textContent = 'Connect Supabase first: add your Project URL and anon key in js/supabase.js.';
}

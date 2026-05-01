import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import { authStorage } from './authStorage';

// Same project as sync-supabase-hub (src/integrations/supabase/client.ts)
const SUPABASE_URL = 'https://sxoyeytjuhgshakandzs.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN4b3lleXRqdWhnc2hha2FuZHpzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM5NTI4NjQsImV4cCI6MjA4OTUyODg2NH0.9yTZf-Qve4Zqh2mXx1uuHApHVmgBtyVMLESPkno5k3M';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: authStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

/** Optional: public web app origin for email confirmation and password reset links (add to Supabase Auth URL allow list). */
export function getAuthSiteBaseUrl(): string | undefined {
  const raw = process.env.EXPO_PUBLIC_SITE_URL;
  if (!raw || raw.length === 0) return undefined;
  return raw.replace(/\/$/, '');
}

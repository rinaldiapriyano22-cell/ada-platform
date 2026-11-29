// ADA Supabase client bootstrap. Browser may contain the publishable key only.
(function () {
  'use strict';
  if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    console.error('[ADA] Supabase JS library failed to load.');
    return;
  }
  if (!window.ADA_SUPABASE_URL || !window.ADA_SUPABASE_PUBLISHABLE_KEY) {
    console.error('[ADA] Supabase URL or publishable key is missing.');
    return;
  }
  window.adaSupabase = window.supabase.createClient(
    window.ADA_SUPABASE_URL,
    window.ADA_SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    }
  );
  console.info('[ADA] Supabase client initialized.');
})();

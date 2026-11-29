// Initialize Supabase JS v2 for the public ADA website.
(function () {
  if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    console.error('Supabase JS library failed to load.');
    return;
  }
  if (!window.ADA_SUPABASE_URL || !window.ADA_SUPABASE_PUBLISHABLE_KEY) {
    console.error('ADA Supabase configuration is incomplete.');
    return;
  }
  window.adaSupabase = window.supabase.createClient(
    window.ADA_SUPABASE_URL,
    window.ADA_SUPABASE_PUBLISHABLE_KEY
  );
  console.info('ADA Supabase client initialized.');
})();

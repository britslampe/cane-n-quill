window.supabase = window.supabase.createClient(
  'https://YOUR_PROJECT_REF.supabase.co', // ← add API URL
  'YOUR_PUBLISHABLE_KEY',
  { auth: { detectSessionInUrl: true } }
);

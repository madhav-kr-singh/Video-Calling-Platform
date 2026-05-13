const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

async function initializeDatabase() {
  // Simple connectivity check
  const { error } = await supabase.from('rooms').select('id').limit(1);
  if (error && error.code !== 'PGRST116') {
    // PGRST116 = "Results contain 0 rows" – that is fine
    console.error('❌ Supabase connection check failed:', error.message);
    throw new Error(error.message);
  }
  console.log('✅ Supabase database connected');
  return supabase;
}

module.exports = { supabase, initializeDatabase };

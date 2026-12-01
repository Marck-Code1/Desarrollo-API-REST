const { createClient } = require("@supabase/supabase-js");

function createSupabaseClient({ url, key }) {
  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

module.exports = createSupabaseClient;

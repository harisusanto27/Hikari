const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error(
    "Error: SUPABASE_URL dan SUPABASE_ANON_KEY harus diisi di file .env!",
  );
}

const supabase = createClient(supabaseUrl, supabaseKey);

module.exports = supabase;

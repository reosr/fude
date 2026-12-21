const { createClient } = require("@supabase/supabase-js");
const url = "https://pehkzhezdstqjtnhxjzn.supabase.co";
const secret = "sb_secret_SyPeTP9VxbG_ylSfZotBzA_auIQ9Khb";
const admin = createClient(url, secret, { auth: { persistSession: false } });
(async () => {
  const email = "test-migrate-1@example.com";
  const password = "TestPass123!";
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  console.log("create:", data?.user?.id, error?.message);
})();

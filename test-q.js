const { createClient } = require("@supabase/supabase-js");
const url = "https://pehkzhezdstqjtnhxjzn.supabase.co";
const secret = "sb_secret_SyPeTP9VxbG_ylSfZotBzA_auIQ9Khb";
const admin = createClient(url, secret, { auth: { persistSession: false } });
(async () => {
  const uid = "96c20645-4a57-4b59-bf79-c5677e7bd46b";
  const { data, error } = await admin.from("fude_learning_progress").select("*").eq("user_id", uid).maybeSingle();
  console.log("error:", error?.message);
  console.log("data:", JSON.stringify(data));
})();

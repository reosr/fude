const { createClient } = require("@supabase/supabase-js");
const url = "https://pehkzhezdstqjtnhxjzn.supabase.co";
const secret = "sb_secret_SyPeTP9VxbG_ylSfZotBzA_auIQ9Khb";
const admin = createClient(url, secret, { auth: { persistSession: false } });
const uid = "77be4f6e-ab24-4109-8325-6248fc0c1c50";
(async () => {
  for (const t of ["fude_profiles","fude_learning_progress","fude_jlpt_results","fude_irodori_progress","fude_study_progress","fude_gacha_data"]) {
    const { error } = await admin.from(t).delete().eq("user_id", uid);
    console.log(t, error?.message || "ok");
  }
})();

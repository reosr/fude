import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";

const envText = readFileSync(".env.local", "utf8");
for (const line of envText.split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m) process.env[m[1]] = m[2];
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const admin = createClient(supabaseUrl, secretKey, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});

const testEmail = `diag-cf-${Date.now()}@example.com`;
console.log("test email", testEmail);
const userData = { full_name: "Diag CF", name: "Diag CF", provider: "google" };

// create first
const created = await admin.auth.admin.createUser({
  email: testEmail,
  email_confirm: true,
  user_metadata: userData,
});
console.log("createUser error:", created.error?.message);
const userId = created.data?.user?.id;
const alreadyExists = created.error && /already|exists|registered/i.test(created.error.message);
console.log("alreadyExists:", alreadyExists);

// generateLink
const link = await admin.auth.admin.generateLink({
  type: "magiclink",
  email: testEmail,
  options: { data: userData },
});
console.log("generateLink error:", link.error?.message);
console.log("action_link:", link.data?.properties?.action_link);
const tokenHash = link.data?.properties?.hashed_token;

// verifyOtp
const anon = createClient(supabaseUrl, anonKey, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});
const { data: verifyData, error: verifyError } = await anon.auth.verifyOtp({
  type: "magiclink",
  token_hash: tokenHash,
});
console.log("verifyOtp error:", verifyError?.message);
console.log("verifyOtp user:", verifyData?.user?.id, verifyData?.user?.email);
console.log("verifyOtp session:", verifyData?.session ? "YES" : "NO");

// cleanup
if (userId) {
  const del = await admin.auth.admin.deleteUser(userId);
  console.log("delete error:", del.error?.message);
}

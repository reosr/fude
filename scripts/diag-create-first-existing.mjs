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

// Pre-create a confirmed user first
const testEmail = `diag-cfe-${Date.now()}@example.com`;
const pre = await admin.auth.admin.createUser({ email: testEmail, email_confirm: true, user_metadata: { full_name: "Pre", provider: "google" } });
const userId = pre.data?.user?.id;
console.log("pre-created user:", userId);

const userData = { full_name: "Diag CFE", name: "Diag CFE", provider: "google" };

// create-first approach (user already exists)
const created = await admin.auth.admin.createUser({ email: testEmail, email_confirm: true, user_metadata: userData });
console.log("createUser error:", created.error?.message);
const alreadyExists = created.error && /already|exists|registered/i.test(created.error.message);
console.log("alreadyExists:", alreadyExists);

const link = await admin.auth.admin.generateLink({ type: "magiclink", email: testEmail, options: { data: userData } });
console.log("generateLink error:", link.error?.message);
console.log("action_link:", link.data?.properties?.action_link);
const tokenHash = link.data?.properties?.hashed_token;

const anon = createClient(supabaseUrl, anonKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
const { data: verifyData, error: verifyError } = await anon.auth.verifyOtp({ type: "magiclink", token_hash: tokenHash });
console.log("verifyOtp error:", verifyError?.message);
console.log("verifyOtp session:", verifyData?.session ? "YES" : "NO");

if (userId) {
  const del = await admin.auth.admin.deleteUser(userId);
  console.log("delete error:", del.error?.message);
}

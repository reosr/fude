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

const testEmail = `diag-new-${Date.now()}@example.com`;
console.log("test email", testEmail);

const userData = { full_name: "Diag User", name: "Diag User", provider: "google" };

let link = await admin.auth.admin.generateLink({
  type: "magiclink",
  email: testEmail,
  options: { data: userData },
});
console.log("generateLink error:", link.error?.message);
console.log("hashed_token:", link.data?.properties?.hashed_token ? "YES" : "NO");
const tokenHash = link.data?.properties?.hashed_token;

// Find the created user id for cleanup
const { data: listData } = await admin.auth.admin.listUsers();
const createdUser = (listData?.users || []).find((u) => u.email === testEmail);
console.log("created user id:", createdUser?.id);

// verifyOtp with anon client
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
if (createdUser?.id) {
  const del = await admin.auth.admin.deleteUser(createdUser.id);
  console.log("delete error:", del.error?.message);
}

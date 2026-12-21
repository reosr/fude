"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { connectAndSyncFudeNow } from "@/lib/supabase/sync-engine";

export default function TestLogin() {
  const [status, setStatus] = useState("");
  const [email, setEmail] = useState("test-migrate-1@example.com");
  const [password, setPassword] = useState("TestPass123!");
  async function login() {
    const supabase = createClient();
    setStatus("signing in...");
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { setStatus("login error: " + error.message); return; }
    const uid = data.user?.id;
    setStatus("logged in " + uid + ", syncing...");
    try {
      await connectAndSyncFudeNow(uid!);
      setStatus("synced OK: " + uid);
    } catch (e) {
      setStatus("sync error: " + (e instanceof Error ? e.message : String(e)));
    }
  }
  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setStatus("signed out");
  }
  async function checkCloud() {
    const supabase = createClient();
    const { data: prog } = await supabase.from("fude_learning_progress").select("*").maybeSingle();
    setStatus("cloud progress: " + JSON.stringify(prog));
  }
  return (
    <div style={{padding:20}}>
      <h1>Test Login</h1>
      <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="email" /><br/>
      <input value={password} onChange={e=>setPassword(e.target.value)} type="password" placeholder="password" /><br/>
      <button onClick={login}>Login & Sync</button>
      <button onClick={logout}>Logout</button>
      <button onClick={checkCloud}>Check Cloud</button>
      <p>{status}</p>
    </div>
  );
}

"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { connectAndSyncFudeNow } from "@/lib/supabase/sync-engine";
import { getLocalFudeSnapshot } from "@/lib/supabase/sync";

export default function TestLogin() {
  const [status, setStatus] = useState("");
  const [email, setEmail] = useState("test-migrate-14@example.com");
  const [password, setPassword] = useState("TestPass123!");
  async function login() {
    const supabase = createClient();
    setStatus("signing in...");
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { setStatus("login error: " + error.message); return; }
    const uid = data.user?.id;
    const snap = getLocalFudeSnapshot();
    console.log("SNAPSHOT before sync:", JSON.stringify({xp: snap.totalXp, base: snap.xpBase, events: snap.xpEvents, storedXp: snap.stored.xp, progress: snap.currentBab}));
    setStatus("logged in " + uid + " xp=" + snap.totalXp + " base=" + snap.xpBase + " prog=" + snap.currentBab + ", syncing...");
    try {
      await connectAndSyncFudeNow(uid!);
      const snap2 = getLocalFudeSnapshot();
      console.log("SNAPSHOT after sync:", JSON.stringify({xp: snap2.totalXp, base: snap2.xpBase, events: snap2.xpEvents, progress: snap2.currentBab}));
      setStatus("synced OK: xp=" + snap2.totalXp + " base=" + snap2.xpBase + " prog=" + snap2.currentBab);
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

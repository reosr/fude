"use client";
import { useEffect, useState } from "react";
import { resetFudeLocalAccountData } from "@/lib/supabase/reset-local";

export default function TestLogout() {
  const [info, setInfo] = useState("");
  useEffect(() => {
    localStorage.setItem("fude_xp", "99999");
    localStorage.setItem("fude_progress", "42");
    localStorage.setItem("fude_sync_user_id", "test-user");
    setInfo("before: xp=" + localStorage.getItem("fude_xp") + " progress=" + localStorage.getItem("fude_progress"));
  }, []);
  const run = async () => {
    try {
      await resetFudeLocalAccountData();
      setInfo("reset done, reloading...");
      window.location.reload();
    } catch (e) {
      setInfo("error: " + (e instanceof Error ? e.message : String(e)));
    }
  };
  return (
    <div style={{ padding: 20 }}>
      <p>{info}</p>
      <button onClick={run}>Logout (reset+reload)</button>
    </div>
  );
}
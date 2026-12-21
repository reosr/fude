"use client";
import { useEffect, useState } from "react";
import { resetFudeLocalAccountData } from "@/lib/supabase/reset-local";

export default function TestLogout() {
  const [info, setInfo] = useState("");
  useEffect(() => {
    if (!localStorage.getItem("fude_test_seeded")) {
      localStorage.setItem("fude_xp", "99999");
      localStorage.setItem("fude_progress", "42");
      localStorage.setItem("fude_sync_user_id", "test-user");
      localStorage.setItem("fude_test_seeded", "1");
    }
    setInfo("before: xp=" + localStorage.getItem("fude_xp") + " progress=" + localStorage.getItem("fude_progress") + " sync=" + localStorage.getItem("fude_sync_user_id"));
  }, []);
  const run = async () => {
    try {
      localStorage.removeItem("fude_test_seeded");
      await resetFudeLocalAccountData();
      setInfo("after reset: xp=" + localStorage.getItem("fude_xp") + " progress=" + localStorage.getItem("fude_progress") + " sync=" + localStorage.getItem("fude_sync_user_id"));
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
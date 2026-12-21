"use client";
import { useEffect, useState } from "react";
import { resetFudeLocalAccountData } from "@/lib/supabase/reset-local";

export default function TestReset() {
  const [before, setBefore] = useState("");
  const [after, setAfter] = useState("");
  useEffect(() => {
    localStorage.setItem("fude_xp", "99999");
    localStorage.setItem("fude_progress", "42");
    localStorage.setItem("fude_sync_user_id", "test-user");
    setBefore("xp=" + localStorage.getItem("fude_xp") + " progress=" + localStorage.getItem("fude_progress"));
  }, []);
  const run = async () => {
    await resetFudeLocalAccountData();
    setAfter("xp=" + localStorage.getItem("fude_xp") + " progress=" + localStorage.getItem("fude_progress") + " sync=" + localStorage.getItem("fude_sync_user_id"));
  };
  return (
    <div style={{ padding: 20 }}>
      <p>before: {before}</p>
      <button onClick={run}>Reset</button>
      <p>after: {after}</p>
    </div>
  );
}
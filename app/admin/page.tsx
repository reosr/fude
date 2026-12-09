import { Suspense } from "react";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import AnalyticsDashboard from "@/components/admin/AnalyticsDashboard";
import { createClient } from "@/lib/supabase/server";

async function AdminContent() {
  // Admin authentication is request-specific; do not prerender this route.
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/");
  }

  const { data: adminRecord, error: adminError } = await supabase
    .from("fude_analytics_admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !adminRecord) {
    notFound();
  }

  return <AnalyticsDashboard />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl rounded-2xl border border-[#37332D] bg-[#1D1B19] p-8 text-center text-sm text-[#A3A099]">
          Memeriksa akses admin...
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { BarChart3 } from "lucide-react";
import { useAdminAccess } from "@/components/AdminAccessProvider";

const subscribeNoop = () => () => {};

export default function AdminQuickLink() {
  const pathname = usePathname();
  const { isAdmin, isLoading } = useAdminAccess();
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  if (!hydrated || isLoading || !isAdmin) return null;
  if (pathname === "/admin" || pathname?.startsWith("/admin/")) return null;

  return (
    <Link
      href="/admin"
      aria-label="Buka panel admin"
      className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+6.75rem)] right-3 z-[70] inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--fude-border)] bg-[var(--fude-surface-nav)]/95 px-3.5 text-xs font-bold text-[var(--fude-text)] shadow-lg shadow-black/25 backdrop-blur-xl transition-colors hover:bg-[var(--fude-surface-raised)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)] md:bottom-20 md:right-6"
    >
      <BarChart3 size={17} className="text-[var(--fude-primary-text)]" />
      <span>Admin</span>
    </Link>
  );
}

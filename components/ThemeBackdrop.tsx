"use client";

import { useEffect, useState } from "react";
import KosakataBackdrop from "@/components/KosakataBackdrop";

export default function ThemeBackdrop() {
  const [theme, setTheme] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    const read = () => setTheme(root.getAttribute("data-fude-theme"));
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ["data-fude-theme"] });
    return () => observer.disconnect();
  }, []);

  if (theme !== "kitsune") return null;
  return <KosakataBackdrop />;
}
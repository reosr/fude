import Link from "next/link";

const CONTACT_EMAIL = "fude.jp@gmail.com";

export default function SiteFooter() {
  return (
    <footer className="mt-10 border-t border-[var(--fude-border)] pb-2 pt-5 text-xs text-[var(--fude-text-muted)]">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} Fude</p>
        <nav aria-label="Tautan footer" className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link
            href="/privasi"
            className="transition-colors hover:text-[var(--fude-text)]"
          >
            Kebijakan Privasi
          </Link>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="transition-colors hover:text-[var(--fude-text)]"
          >
            Kontak
          </a>
        </nav>
      </div>
    </footer>
  );
}

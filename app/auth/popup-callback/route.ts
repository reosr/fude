
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");

  let success = false;

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    success = !error;
  }

  const origin = url.origin;
  const message = success
    ? "fude-google-auth-success"
    : "fude-google-auth-error";

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Login Fude</title>
</head>
<body>
  <p>Login selesai. Jendela ini akan ditutup...</p>
  <script>
    (() => {
      const targetOrigin = ${JSON.stringify(origin)};
      const message = ${JSON.stringify(message)};
      let notified = false;

      // Utama: komunikasi antartab/ popup satu origin, termasuk saat COOP
      // membuat window.opener tidak lagi tersedia setelah kembali dari Google.
      try {
        const channel = new BroadcastChannel("fude-google-auth");
        channel.postMessage({ type: message });
        notified = true;
        window.setTimeout(() => channel.close(), 1000);
      } catch {
        // Browser lama dapat memakai postMessage sebagai jalur cadangan.
      }

      // Cadangan untuk browser yang masih mempertahankan window.opener.
      try {
        if (window.opener && !window.opener.closed) {
          window.opener.postMessage({ type: message }, targetOrigin);
          notified = true;
        }
      } catch {
        // Hubungan opener dapat dibatasi oleh kebijakan isolasi browser.
      }

      if (!notified) {
        document.body.textContent =
          "Login selesai. Kembali ke tab Fude; jendela ini akan ditutup otomatis.";
      }

      // Tab utama juga memiliki popup watcher sebagai jalur pemulihan.
      // Jangan pernah membuka halaman Fude di dalam jendela popup.
      window.setTimeout(() => window.close(), 250);
    })();
  </script>
</body>
</html>`;

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

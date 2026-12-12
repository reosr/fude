# Fude security review — 12 December 2026

## Scope and limits

This review inspected the current `main` tree, selected Next.js routes and client components, Supabase server helpers, analytics/authentication routes, security-related SQL migrations, and repository configuration.

It did not execute a local production build, query Supabase directly, inspect Vercel environment-variable values, or complete a full historical secret scan. The GitHub Actions runner reported immediate failures without step logs, so automated build verification is currently unavailable.

## Current protections observed

- `/api/tts` validates language and text length, applies per-IP shared database rate limits (60/minute and 900/hour), rejects cross-origin browser requests, and fails closed when the rate-limit service is unavailable.

- The GitHub repository is private.
- The root `.gitignore` excludes `.env*` and `*.pem`.
- No `.env*`, `.pem`, or browser `.map` files were present in the current tracked tree at review time.
- The browser Supabase client uses the publishable key. The analytics service route reads `SUPABASE_SECRET_KEY` on the server.
- `lib/supabase/server.ts` and `app/api/analytics/route.ts` are marked with Next.js `server-only`.
- The `/admin` page checks the signed-in user and admin table on the server before rendering the dashboard.
- Account/progress tables have explicit grants and row-level security policies in the committed migrations.
- Analytics ingestion validates same-origin requests, limits request size, uses a server-side secret for HMAC buckets, and applies database-backed rate limits.
- Production browser source maps are disabled and the `X-Powered-By` response header is disabled.
- Dependabot configuration and a scheduled `npm audit` workflow have been added.

## Data that is intentionally delivered to browsers

The following routes currently load learning content in Client Components or as client-side dynamic imports:

| Area | Observed client-side sources |
|---|---|
| Minna learning | `app/belajar/page.tsx` loads the selected `bab-chunk-*.json`, plus grammar quiz data and the kana/bab indexes. |
| JLPT | The level and set lists load the compact `data/jlpt-index.json`; `app/jlpt/[level]/[setId]` requests only the selected set from `GET /api/jlpt/[level]/[setId]`. The original `data/jlpt.json` remains the canonical source for generating the split files and validation. |
| Vocabulary / flashcards | The browser requests only the selected track/category from `GET /api/vocabulary`. Cross-track duplicate/meaning merging and verb-type lookup happen server-side; the browser no longer imports the full verb dictionary or the complete practical vocabulary file. |
| Reading | `app/baca/page.tsx` loads the story index and dynamically imports story details for display. |
| Irodori | Lesson pages are Client Components and contain lesson/dialogue content in their route modules. |

Dynamic imports defer delivery until a feature is opened, but they do not make the imported content secret. Once content is rendered or downloaded by a browser, a visitor can save it or inspect the network response. Server endpoints can reduce how much material is delivered at once, but cannot prevent copying of material a visitor is allowed to view.

The unreferenced backup/draft JSON files in `data/` are not automatically exposed as public static files merely because they exist in the repository. Next.js only includes imported modules in relevant build output; this review did not perform a production bundle trace to enumerate every emitted chunk.

## Follow-up priorities

1. Keep the full-history secret scan workflow enabled and review any findings before rotating affected credentials. Removing a secret from the latest file does not remove it from prior Git commits.
2. **Completed on 12 December 2026:** The JLPT bank now uses a compact metadata index and one server-loaded JSON file per set. The API validates the level/set identifier, and `outputFileTracingIncludes` includes the set files in the server deployment. The `prebuild` hook regenerates them from `data/jlpt.json`. This reduces routine browser delivery to the selected set; it does not prevent visitors from retrieving other publicly available sets.
3. **Implemented on 12 December 2026:** Vocabulary and flashcard pages request only their selected track/category from a server endpoint. The endpoint merges Minna/N3/Irodori/practical sources before filtering, preserving cross-source duplicate handling, meaning merging, source labels, and Irodori audio. Verb types are added server-side so the 1.2 MB verb dictionary is no longer sent to the browser. Regression/build verification is still required.
4. **Completed on 12 December 2026:** `/api/tts` now uses the existing database-backed rate-limit RPC with HMAC-hashed client IP buckets (60 requests/minute and 900/hour), rejects cross-origin browser requests, and fails closed if the shared rate limiter or server credentials are unavailable. This limits abusive bursts and upstream usage; it is not a complete defense against distributed traffic or IP rotation.
5. Review the Content Security Policy report-only logs before considering enforcement. Enforcing CSP without checking Next.js runtime scripts, styles, fonts, images, Supabase, and Google OAuth can break login or pages.
6. Review Vercel environment variables manually. Keep service-role/database credentials server-only, rotate any credential ever committed to Git history, and never use `NEXT_PUBLIC_` for secrets.

## Important distinction

Obfuscation, minification, disabled source maps, and private GitHub visibility make casual copying harder, but they do not make browser-delivered JavaScript or displayed learning content impossible to retrieve. Protect sensitive operations and credentials on the server; treat public learning material as retrievable by its users.

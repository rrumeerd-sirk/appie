# appie

Unofficial, single-file web client for the Albert Heijn ("Appie") app, built
from static reverse-engineering of the official Android app (v9.51.0). Every
GraphQL operation used is a verbatim document extracted from the app's
Flutter/Dart AOT snapshot — not invented.

## Use it

1. Deploy `cors-proxy-worker.js` as a free Cloudflare Worker (`api.ah.nl` sends
   no CORS headers at all, so a browser can't call it directly — the real app
   is native and never hits that wall). Takes ~2 minutes, no account/key gate.
2. Open `index.html` and set `PROXY_BASE` near the top of its `<script>` to
   your Worker's URL (`https://<name>.<subdomain>.workers.dev`).
3. Serve/host `index.html` however you like (GitHub Pages, a static host, or
   just open the file locally) and open it in a browser.

Section 1 ("guest" button) authenticates with the confirmed anonymous-token
endpoint. For a real account, capture your own access token (via mitmproxy /
HTTP Toolkit while using the official app once) and paste it under "Use my
real AH account".

## What's in it

Product search (with photos + hover-for-details), this week's bonus/offers,
recipe search + full recipe detail, favorite lists, member profile, basket,
orders, and store lookup by id.

A built-in debug log (bottom of the page) records every request's URL,
status, timing, and error body — useful for diagnosing without devtools.

## Confidence levels

- Every GraphQL operation **document** (the query/mutation text) is
  **observed** — copied verbatim from the shipped binary.
- Some **variables** sent for a few operations (adding to a basket, adding to
  a favorites list, and the bonus-category filters) are **best-effort
  guesses** at input-object field names, since only the operation documents
  were recoverable from static analysis, not the GraphQL schema's input
  types. If one of those 400s, the on-page debug log shows the exact
  rejected field.
- The real login-exchange endpoint (`SsoCodeRequest` → `login.ah.nl` →
  `OAuth2Token`) wasn't recoverable from static analysis — hence the
  paste-your-own-token flow instead of a native login form.

Not affiliated with or endorsed by Albert Heijn. For personal /
interoperability use.

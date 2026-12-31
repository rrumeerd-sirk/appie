// Cloudflare Worker: minimal CORS-adding reverse proxy for api.ah.nl.
//
// Why you need this: api.ah.nl is a backend built for a native Android app,
// not a browser. It has no CORS headers at all, so a page hosted on GitHub
// Pages (or anywhere else) gets "Failed to fetch" the moment it calls it
// directly — the browser blocks the response before your JS ever sees it.
// This worker sits in between: your page calls the worker (same-origin-ish,
// CORS-friendly), the worker forwards the request to api.ah.nl server-side
// (no CORS rules apply server-to-server) and adds the missing CORS headers
// to the reply.
//
// Deploy (free, ~2 minutes, no CLI needed):
//   1. https://dash.cloudflare.com -> Workers & Pages -> Create -> Create Worker
//   2. Give it a name (e.g. "appie-proxy"), click "Deploy" to create the
//      placeholder, then "Edit code".
//   3. Replace the entire contents with this file, click "Save and deploy".
//   4. You'll get a URL like https://appie-proxy.<you>.workers.dev
//   5. In index.html, set PROXY_BASE to that URL (see the comment near the
//      top of the <script> block) instead of leaving it empty.
//
// Security note: this worker only forwards to api.ah.nl and only reads
// headers it needs (Authorization, Content-Type) — it doesn't log or store
// anything, but it IS a server you don't fully control the uptime/ownership
// story of long-term (it's still yours, on your Cloudflare account — just
// know that's a dependency now, unlike the pure single-file version).

const UPSTREAM = "https://api.ah.nl";
const ALLOWED_ORIGIN = "*"; // tighten to your GitHub Pages origin if you want,
                            // e.g. "https://yourusername.github.io"

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,Authorization",
    "Access-Control-Max-Age": "86400",
  };
}

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    const url = new URL(request.url);
    const upstreamUrl = UPSTREAM + url.pathname + url.search;

    const forwardHeaders = new Headers();
    for (const key of ["content-type", "authorization"]) {
      const v = request.headers.get(key);
      if (v) forwardHeaders.set(key, v);
    }

    const upstreamRes = await fetch(upstreamUrl, {
      method: request.method,
      headers: forwardHeaders,
      body: ["GET", "HEAD"].includes(request.method) ? undefined : await request.text(),
    });

    const res = new Response(upstreamRes.body, {
      status: upstreamRes.status,
      headers: upstreamRes.headers,
    });
    for (const [k, v] of Object.entries(corsHeaders())) res.headers.set(k, v);
    return res;
  },
};

// Private partner demo for Mumzworld (Dec 2026): maison-jaber.com/hikaya/mumzworld?k=<key>
//
// Only people who have the full link can open it. Without the right key the address answers
// "page not found". The key itself is NOT in this repo (it is public), only its SHA-256.
// It is a click-through demo with a sample order: nothing typed or uploaded leaves the browser.
// To cancel the link: change KEY_HASH, or delete this file.
// The page lives in tools/partner-demo/mumzworld.html (see build.py there).

import HTML from "../shared/mumzworld-demo.js";

const KEY_HASH = "d7247a35216401588fba67ea80a45e332d5e89f1b8ad6afcb30a35723f20718e";
const HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Referrer-Policy": "no-referrer",
  "Cache-Control": "private, no-store",
};

const sha256 = async (s) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))]
    .map((b) => b.toString(16).padStart(2, "0")).join("");

export default async (request) => {
  const key = new URL(request.url).searchParams.get("k") || "";
  if (key.length < 100 && (await sha256(key)) === KEY_HASH) return new Response(HTML, { headers: HEADERS });
  return new Response(
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Page not found</title><body style="font:17px/1.6 system-ui,sans-serif;background:#F7F1E8;color:#261C17;display:grid;place-items:center;min-height:90vh;text-align:center"><div><h1>Page not found</h1><p><a href="/hikaya/" style="color:#573624">Go to Hikaya</a></p></div>',
    { status: 404, headers: HEADERS },
  );
};

export const config = { path: ["/hikaya/mumzworld", "/hikaya/mumzworld/"] };

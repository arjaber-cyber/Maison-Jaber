// Supabase Edge Function: ripe-booth (Jan 2027)
// Ripe Market cover booth: puts a child on one of three adventure covers, real look or 3D cartoon.
// Separate from cover-preview-live. Own table (ripe_covers) and own folder (cover-previews/ripe/).
//   POST { action:"start", key, request_id, name, age, gender, look, phone, photos:[b64 x1-3], consent:true }
//   POST { action:"status", key, id }
//   POST { action:"name", key, name, to:"ar"|"en" }   suggests the name in the cover's letters (the parent checks it)
//   POST { action:"cover", id, t }   the parent's own cover page (from the QR code); t = share_token
//   POST { action:"lab-run", key, batch, name, age, gender, look, photo_path }   synthetic test children only
//   GET  ?sheet=<batch uuid>   image links of a lab batch
// app_flags: ripe_booth_mode (off|live), ripe_booth_key, ripe_booth_daily_cap (covers per 24h).
// The title and logos are NOT painted by the AI: the page draws them, so names are always spelled right.
import { createClient } from "npm:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const OPENAI = Deno.env.get("OPENAI_API_KEY") ?? "";
const BUCKET = "cover-previews";
const BASES = "https://raw.githubusercontent.com/arjaber-cyber/maison-jaber/next/ripe-booth/hikaya/images/ripe-booth";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Access-Control-Allow-Methods": "POST, GET, OPTIONS" };
const json = (s: number, b: unknown) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" } });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const toBytes = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
function toDataUrl(b: Uint8Array) { let s = ""; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return "data:image/jpeg;base64," + btoa(s); }
async function up(path: string, bytes: Uint8Array) {
  const { error } = await sb.storage.from(BUCKET).upload(path, bytes, { contentType: "image/jpeg", upsert: true });
  if (error) throw new Error("storage: " + error.message);
}
async function down(path: string) {
  const { data, error } = await sb.storage.from(BUCKET).download(path);
  if (error) throw new Error("storage: " + error.message);
  return new Uint8Array(await data.arrayBuffer());
}
const baseCache: Record<string, Uint8Array> = {};
async function base(name: string) {
  if (!baseCache[name]) {
    const r = await fetch(`${BASES}/${name}.jpg`);
    if (!r.ok) throw new Error("base artwork " + r.status);
    baseCache[name] = new Uint8Array(await r.arrayBuffer());
  }
  return baseCache[name];
}
function cost(u: any) {
  const d = u?.input_tokens_details ?? {};
  const img = d.image_tokens ?? 0, txt = d.text_tokens ?? 0;
  return (txt * 5 + img * 8 + (u?.output_tokens ?? 0) * 30) / 1e6;
}
const storyFor = (age: number) => age < 4 ? "farm" : age < 7 ? "market" : "island";

const SCENE: Record<string, { pose: string; keep: string; girl: string }> = {
  farm: { pose: "sitting on the grass with one arm around the lamb, the duckling between the feet, laughing", keep: "the lamb, the duckling, the bunny, the fence, the barn, the flowers and the trees",
    girl: "a teal linen blouse with soft ruffled cuffs, comfortable long beige trousers and brown boots" },
  market: { pose: "running toward the viewer, one hand reaching up to the glowing golden butterfly", keep: "the glowing butterfly and its golden trail, the market stalls, the lanterns, the fruit, the flowers and the arches",
    girl: "a teal linen tunic with soft ruffled cuffs over long beige trousers, and brown boots" },
  island: { pose: "sitting on the grassy hill, both hands holding the open treasure map, looking up with excitement", keep: "the treasure map, the backpack, the floating castle island with waterfalls, the hot-air balloon, the clouds and the flowers",
    girl: "a teal linen blouse with soft ruffled cuffs, long beige trousers, brown boots and the same backpack" },
};

function prompt(j: any, refs: number) {
  const s = SCENE[j.story], girl = j.gender === "girl", toon = j.look === "toon";
  const who = j.age >= 18 ? (girl ? "woman" : "man") : girl ? "girl" : "boy";
  const style = toon
    ? `STYLE (as important as likeness): RE-RENDER THE WHOLE PICTURE as a 3D CG CARTOON, like a frame from a modern big-studio 3D animated family film. Image 1 is only the guide for layout and colours; its painted, realistic rendering must disappear completely. If a viewer could mistake the hero for a real child or a painting of a real child, it is wrong. The hero is a caricatured cartoon character who still clearly resembles the photo: head about one third larger than in real life; very large, round, glossy eyes, about twice the natural size, with big irises and bright catchlights; tiny button nose; thick simplified eyebrows; round full cheeks; small chin; short rounded limbs and chunky simplified shoes and hands; smooth poreless CG skin with a soft glow; hair sculpted into chunky, clean 3D clumps, never individual photographic hairs; clean simplified 3D fabric. Render the animals, plants and objects in the same smooth 3D cartoon style. Original character: do not copy any existing film character.`
    : `STYLE: exactly the painterly-realistic storybook style of image 1: true-to-life proportions and features, warm golden light, gentle brush texture. The face must look hand-painted in the same light as the scene, never like a pasted photo and never like a cartoon.`;
  const head = girl
    ? `If she wears a hijab in the photo, keep a neat, simple hijab in a soft colour, covering the hair as in the photo. Remove any other headwear and show her own natural hair.`
    : `He wears nothing on his head: remove any cap, hat, ghutra, agal, hood or sunglasses and show his own hair; where the photo hides it, paint short neat hair matching his eyebrows.`;
  return `TASK: personalise a children's storybook cover. Image 1 is the finished cover artwork. ${refs > 1 ? `Images 2 to ${refs + 1} are photos of the same` : "Image 2 is a photo of a"} real ${j.age}-year-old ${who}. Use the photo${refs > 1 ? "s" : ""} ONLY as the reference for who this person is.

Replace the boy in image 1 with this ${who}, who becomes the hero: ${s.pose}.

LIKENESS (most important): the family must recognise them instantly. Match face shape, eye shape and colour, eyebrows, nose, mouth, ears, freckles, glasses if worn, and hair colour, texture, length and style from the photo. Do not keep any facial feature or the curly hair of the boy in image 1.
SKIN: paint exactly the skin tone of the photo on face, neck, ears, arms and hands. Do not lighten, darken or change its undertone; the warm light of the scene must not turn it orange.
AGE: they look ${j.age} years old, with the body size and proportions of that age.
${girl ? `GIRL: she reads clearly and naturally as a ${who}, never boyish. OUTFIT: ${s.girl}. Modest and neat.` : `BOY: he reads clearly and naturally as a ${who}, never girly. OUTFIT: the same teal shirt, beige shorts and brown shoes as image 1${j.age >= 13 ? ", with long trousers instead of shorts" : ""}.`}
HEAD: ${head}

${style}

KEEP THE SCENE: same composition, camera and colours as image 1, with ${s.keep}. The hero is central and a little LARGER (about 15%) than the boy in image 1, so the face is big and easy to recognise. Grow the hero DOWNWARD, toward the bottom of the picture, never upward. The head is attached naturally, with correct neck and proportions. Hands have five natural fingers.
KEEP CLEAR (the title is printed there later): the top quarter of the picture is calm open sky. The highest point of the hero's hair is at least 25% of the picture height below the top edge. Move the hero down if needed. The bottom strip stays plain and empty.
Exactly one person. NO TEXT: no title, letters, numbers, logos or watermarks anywhere.
OUTPUT: one square image.`;
}

async function generate(row: any, photos: Uint8Array[]) {
  const t0 = Date.now();
  const set = (v: any) => sb.from("ripe_covers").update(v).eq("id", row.id);
  try {
    await set({ status: "running" });
    const fd = new FormData();
    fd.append("model", "gpt-image-2"); fd.append("prompt", prompt(row, photos.length));
    fd.append("image[]", new Blob([await base(row.story === "market" && row.look === "real" ? "market-real-v2" : `${row.story}-${row.look}`)], { type: "image/jpeg" }), "cover.jpg");
    photos.forEach((p, i) => fd.append("image[]", new Blob([p], { type: "image/jpeg" }), `photo${i + 1}.jpg`));
    fd.append("size", "1024x1024"); fd.append("quality", "medium"); fd.append("n", "1");
    fd.append("output_format", "jpeg"); fd.append("output_compression", "90");
    const r = await fetch("https://api.openai.com/v1/images/edits", { method: "POST", headers: { Authorization: `Bearer ${OPENAI}` }, body: fd });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j?.error?.message ?? `HTTP ${r.status}`), { code: j?.error?.code });
    const path = `ripe/${row.source}/${row.id}.jpg`;
    await up(path, toBytes(j.data[0].b64_json));
    await set({ status: "ok", result_path: path, ms: Date.now() - t0, cost_usd: cost(j.usage), error: null });
  } catch (e: any) {
    const m = String(e?.message ?? e).slice(0, 400);
    await set({ status: e?.code === "moderation_blocked" || /safety/i.test(m) ? "blocked" : "error", error: m, ms: Date.now() - t0 });
  }
}

async function photoOk(photo: Uint8Array) {
  const call = (path: string, body: unknown) => fetch("https://api.openai.com/v1/" + path, { method: "POST", signal: AbortSignal.timeout(12000), headers: { Authorization: `Bearer ${OPENAI}`, "Content-Type": "application/json" }, body: JSON.stringify(body) }).then((r) => r.ok ? r.json() : null).catch(() => null);
  const m = await call("moderations", { model: "omni-moderation-latest", input: [{ type: "image_url", image_url: { url: toDataUrl(photo) } }] });
  return !m?.results?.[0]?.flagged;
}

async function sheet(batch: string) {
  const { data } = await sb.from("ripe_covers").select("child_name,age,gender,look,story,status,ms,photo_paths,result_path").eq("batch", batch).eq("source", "lab").order("created_at");
  const sign = async (p?: string | null) => p ? (await sb.storage.from(BUCKET).createSignedUrl(p, 3600)).data?.signedUrl : null;
  return json(200, await Promise.all((data ?? []).map(async ({ photo_paths, result_path, ...r }: any) => ({ ...r, photo: await sign(photo_paths[0]), cover: await sign(result_path) }))));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method === "GET") {
    const b = new URL(req.url).searchParams.get("sheet") ?? "";
    return UUID.test(b) ? await sheet(b) : json(404, { error: "not found" });
  }
  const b = await req.json().catch(() => ({}));
  if (b.action === "cover") {
    if (!UUID.test(String(b.id)) || !/^[0-9a-f]{32}$/.test(String(b.t))) return json(404, { code: "not_found" });
    const { data: r } = await sb.from("ripe_covers").select("status,result_path,story,child_name,purged_at").eq("id", b.id).eq("share_token", b.t).maybeSingle();
    if (!r || r.status !== "ok" || r.purged_at || !r.result_path) return json(404, { code: "not_found" });
    const { data: s } = await sb.storage.from(BUCKET).createSignedUrl(r.result_path, 3600);
    return json(200, { url: s?.signedUrl, story: r.story, name: r.child_name });
  }
  const { data: f } = await sb.from("app_flags").select("key,value").like("key", "ripe_booth_%");
  const flag = Object.fromEntries((f ?? []).map((r: any) => [r.key, String(r.value ?? "")]));
  if (!flag.ripe_booth_key || b.key !== flag.ripe_booth_key) return json(401, { code: "key" });

  if (b.action === "status") {
    if (!UUID.test(String(b.id))) return json(404, { code: "not_found" });
    const { data: r } = await sb.from("ripe_covers").select("id,status,result_path,story,look,share_token").eq("id", b.id).maybeSingle();
    if (!r) return json(404, { code: "not_found" });
    if (r.status !== "ok") return json(200, { id: r.id, status: r.status });
    const { data: s } = await sb.storage.from(BUCKET).createSignedUrl(r.result_path, 3600);
    return json(200, { id: r.id, status: "ok", url: s?.signedUrl, story: r.story, look: r.look, t: r.share_token });
  }

  if (b.action === "name") {
    const n = String(b.name ?? "").trim().slice(0, 20), ar = b.to === "ar";
    if (!/^[A-Za-z\u0621-\u06D3' -]+$/.test(n)) return json(400, { code: "name" });
    const r = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", signal: AbortSignal.timeout(7000), headers: { Authorization: `Bearer ${OPENAI}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "gpt-4.1-mini", temperature: 0, max_tokens: 20, messages: [
        { role: "system", content: `You write children's first names in ${ar ? "Arabic script, without diacritics" : "English (Latin letters)"}. Use the most common spelling in the Gulf (UAE/Saudi). Reply with the name only: no quotes, punctuation or explanation. If the input is not a name, reply with nothing.` },
        { role: "user", content: n }] }) }).then((x) => x.ok ? x.json() : null).catch(() => null);
    const out = String(r?.choices?.[0]?.message?.content ?? "").trim();
    return json(200, { name: (ar ? /^[\u0621-\u064A][\u0621-\u064A ]{0,19}$/ : /^[A-Za-z][A-Za-z' -]{0,19}$/).test(out) ? out : "" });
  }

  const lab = b.action === "lab-run";
  if (!lab && b.action !== "start") return json(400, { code: "action" });
  if (!lab && flag.ripe_booth_mode !== "live") return json(403, { code: "off" });
  const name = String(b.name ?? "").trim(), age = Math.round(Number(b.age)), look = b.look === "toon" ? "toon" : "real";
  if (!/^(?:[A-Za-z][A-Za-z' -]{0,19}|[\u0621-\u064A][\u0621-\u0652\u0670-\u06D3 ]{0,19})$/.test(name)) return json(400, { code: "name" });
  if (!(age >= 1 && age <= 110)) return json(400, { code: "age" });
  if (b.gender !== "boy" && b.gender !== "girl") return json(400, { code: "gender" });
  const row: any = { id: crypto.randomUUID(), source: lab ? "lab" : "booth", story: storyFor(age), look, child_name: name, age, gender: b.gender };
  let photos: Uint8Array[];
  if (lab) {
    if (!UUID.test(String(b.batch)) || !/^lab\/kids\/[0-9a-f-]{36}\.jpg$/.test(String(b.photo_path))) return json(400, { code: "lab" });
    row.batch = b.batch; row.photo_paths = [b.photo_path];
    photos = [await down(b.photo_path)];
  } else {
    if (b.consent !== true) return json(400, { code: "consent" });
    if (!/^[A-Za-z0-9-]{8,64}$/.test(String(b.request_id))) return json(400, { code: "request" });
    const { data: prev } = await sb.from("ripe_covers").select("id").eq("request_id", b.request_id).maybeSingle();
    if (prev) return json(200, { id: prev.id, replay: true });
    const { count } = await sb.from("ripe_covers").select("id", { count: "exact", head: true }).eq("source", "booth").gte("created_at", new Date(Date.now() - 864e5).toISOString());
    if ((count ?? 0) >= Number(flag.ripe_booth_daily_cap || 300)) return json(429, { code: "full" });
    const list = (Array.isArray(b.photos) ? b.photos : []).slice(0, 3).map((p: any) => String(p).replace(/^data:image\/\w+;base64,/, ""));
    if (!list.length || list.some((p: string) => !p || p.length > 2_500_000)) return json(400, { code: "photo" });
    try { photos = list.map(toBytes); } catch { return json(400, { code: "photo" }); }
    if (!(await Promise.all(photos.map(photoOk))).every(Boolean)) return json(422, { code: "photo_rejected" });
    row.request_id = b.request_id; row.phone = String(b.phone ?? "").replace(/[^\d+]/g, "").slice(0, 16) || null; row.consent_at = new Date().toISOString();
    row.photo_paths = photos.map((_, i) => `ripe/photos/${row.id}-${i + 1}.jpg`);
    await Promise.all(photos.map((p, i) => up(row.photo_paths[i], p)));
  }
  const { error } = await sb.from("ripe_covers").insert(row);
  if (error) return json(500, { code: "db" });
  // deno-lint-ignore no-explicit-any
  (globalThis as any).EdgeRuntime.waitUntil(generate(row, photos));
  return json(202, { id: row.id });
});

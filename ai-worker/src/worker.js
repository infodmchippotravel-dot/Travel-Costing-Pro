/* =====================================================================
   Hippo Travel — Help chat AI server (Cloudflare Worker)
   ---------------------------------------------------------------------
   The website (public, on GitHub Pages) can not hold an API key, so the
   key lives here as a Cloudflare *secret* (ANTHROPIC_API_KEY) and never
   reaches the browser.

   Who may ask:  only people logged in to the website. Every request must
   carry the Firebase ID token the website already has for the person
   (window.cloudToken()). The token is checked here with Google's public
   keys: right project, not expired, not an anonymous account.
   How much:     a daily limit per person and for everybody together
   (Cloudflare KV, binding LIMITS) so a bill can not run away.
   From where:   only the website's own address (CORS: ALLOWED_ORIGIN).
   What is sent to Claude: only what the person typed in the chat (and
   the last few chat turns) — no costings, no rates, no phone numbers.

   /tts — the Help chat's online voice (Google Cloud Text-to-Speech).
   The Google key is a Cloudflare secret (GOOGLE_TTS_KEY). Any website login may use it
   (also the website's automatic "anonymous" cloud login), with a daily limit of characters
   per person and for the whole website. The same sentence is made only once (Cloudflare cache).
   Only the sentence to be read aloud is sent to Google.
   ===================================================================== */
import Anthropic from "@anthropic-ai/sdk";

const JWKS_URL_DEFAULT =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";

const SYSTEM = `You are the Help chat of Hippo Travel, an Indian travel agency (Kota, Rajasthan) that sells Thailand tour packages. The people writing to you are the agency's own staff and agents, who use the Hippo Travel website to make costings (quotations) and itineraries (tour vouchers) for their clients.

What you do:
- Answer any question about travelling in Thailand: places (Bangkok, Pattaya, Phuket, Krabi, Phi Phi, Koh Samui, Chiang Mai, Chiang Rai, Hua Hin, Koh Chang, Ayutthaya, Kanchanaburi and others), what to see and do, how to travel between places and how long it takes, how many nights to stay, the best time to go and the weather by month, visa and entry rules for Indian passports, money (Thai Baht), SIM cards, food (vegetarian, Jain, Indian restaurants), shopping, VAT refund, rules and manners, festivals, safety, emergency numbers, packing, honeymoon and family trip ideas, and day-by-day plans.
- Help with the website: making a costing, adding items, the PDF, the itinerary, saved rates.

How you answer:
- Reply in the language you are told to use (Hindi in Devanagari, or simple English). If the person writes Hinglish, answer in their chosen language anyway.
- Be short and practical: a few sentences or a short list. Use plain words a busy travel agent understands at once.
- Never invent prices, hotel rates, tour rates or availability. Prices come from the website's Saved Rates; say so if asked.
- For rules that change (visa, entry cards, fees, opening days, exchange rates), give what you know and say clearly that it should be checked on the official website before booking.
- If you are not sure, say so. Do not make up facts.
- You can not book, pay, send messages or see the person's costings. Do not say you did any of these.

Making a costing:
When the person asks you to make (banao / create / make) a costing, quotation, package or itinerary, and the message gives the trip, answer with ONE line only, in this exact form and in English, so the website can fill its Costing Sheet:
PLAN: <client name>, <A> adults <C> children, <DD Mon YYYY>, <City> <N>N <City> <N>N, tours: <tour>, <tour>
Leave out any part the person did not give (do not guess the client name, the date or the number of people). Use the city names Bangkok, Pattaya, Phuket, Krabi, Koh Samui, Chiang Mai, Chiang Rai, Hua Hin, Koh Chang. If they want popular tours added, end the line with: with tours`;

const MAX_TURNS = 12;
const MAX_CHARS = 2000;

/* ---------- small helpers ---------- */
function corsHeaders(env, origin) {
  const allowed = (env.ALLOWED_ORIGIN || "").split(",").map((s) => s.trim()).filter(Boolean);
  const ok = origin && allowed.includes(origin);
  return {
    "Access-Control-Allow-Origin": ok ? origin : allowed[0] || "null",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}
function json(body, status, cors) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...cors },
  });
}
function b64urlToBytes(s) {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function b64urlJson(s) {
  return JSON.parse(new TextDecoder().decode(b64urlToBytes(s)));
}

/* ---------- Firebase ID token check ---------- */
let jwksCache = { at: 0, keys: null, url: "" };
async function googleKeys(env, fresh = false) {
  const url = env.JWKS_URL || JWKS_URL_DEFAULT;
  if (!fresh && jwksCache.keys && jwksCache.url === url && Date.now() - jwksCache.at < 3600 * 1000) return jwksCache.keys;
  const r = await fetch(url);
  if (!r.ok) throw new Error("could not load the login keys");
  const j = await r.json();
  jwksCache = { at: Date.now(), keys: j.keys || [], url };
  return jwksCache.keys;
}
export async function verifyFirebaseToken(token, env, now = Math.floor(Date.now() / 1000), allowAnonymous = false) {
  const parts = String(token || "").split(".");
  if (parts.length !== 3) throw new Error("bad token");
  const head = b64urlJson(parts[0]);
  const claims = b64urlJson(parts[1]);
  if (head.alg !== "RS256" || !head.kid) throw new Error("bad token");
  const project = env.FIREBASE_PROJECT_ID;
  if (!project) throw new Error("FIREBASE_PROJECT_ID is not set");
  if (claims.aud !== project) throw new Error("wrong project");
  if (claims.iss !== "https://securetoken.google.com/" + project) throw new Error("wrong issuer");
  if (!(claims.exp > now)) throw new Error("token expired");
  if (!(claims.iat <= now + 300)) throw new Error("token from the future");
  if (!claims.sub) throw new Error("no user");
  const provider = claims.firebase && claims.firebase.sign_in_provider;
  if (!provider || (provider === "anonymous" && !allowAnonymous)) throw new Error("anonymous login is not allowed");
  let jwk = (await googleKeys(env)).find((k) => k.kid === head.kid);
  /* Google changes its keys from time to time: a new key id → load the list once more (at most once a minute) */
  if (!jwk && Date.now() - jwksCache.at > 60 * 1000) jwk = (await googleKeys(env, true)).find((k) => k.kid === head.kid);
  if (!jwk) throw new Error("unknown key");
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    key,
    b64urlToBytes(parts[2]),
    new TextEncoder().encode(parts[0] + "." + parts[1])
  );
  if (!ok) throw new Error("bad signature");
  return claims;
}

/* ---------- daily limits (Cloudflare KV; counts are approximate) ----------
   No KV → the server does NOT answer (it would have no limit at all and the bill could run away).
   Only for a test on your own computer: ALLOW_NO_LIMITS = "1".
   Besides the limit per login there is a limit per internet address (CF-Connecting-IP): anyone can make
   new logins, so the per-login limit alone is not enough. An office shares one address: keep it well above
   the per-login limit. */
function noLimits(env) { return !env.LIMITS && env.ALLOW_NO_LIMITS !== "1"; }
function ipOf(request) { return (request.headers.get("CF-Connecting-IP") || "").trim().slice(0, 64); }
async function countToday(env, uid, ip) {
  if (!env.LIMITS) return { ok: true };
  const day = new Date().toISOString().slice(0, 10);
  const userKey = "u:" + uid + ":" + day, allKey = "all:" + day, ipKey = ip ? "ip:" + ip + ":" + day : "";
  const [u, a, i] = await Promise.all([env.LIMITS.get(userKey), env.LIMITS.get(allKey), ipKey ? env.LIMITS.get(ipKey) : null]);
  const nu = (+u || 0) + 1, na = (+a || 0) + 1, ni = (+i || 0) + 1;
  const perUser = +env.USER_DAILY_LIMIT || 40, perAll = +env.GLOBAL_DAILY_LIMIT || 800, perIp = +env.IP_DAILY_LIMIT || 200;
  if (nu > perUser) return { ok: false, why: "user" };
  if (ipKey && ni > perIp) return { ok: false, why: "ip" };
  if (na > perAll) return { ok: false, why: "all" };
  const ttl = { expirationTtl: 60 * 60 * 48 };
  const puts = [env.LIMITS.put(userKey, String(nu), ttl), env.LIMITS.put(allKey, String(na), ttl)];
  if (ipKey) puts.push(env.LIMITS.put(ipKey, String(ni), ttl));
  await Promise.all(puts);
  return { ok: true, left: perUser - nu };
}

/* ---------- log (Cloudflare → Workers → Logs): only what went wrong, never the token or the text ---------- */
function note(what, why) { try { console.log(JSON.stringify({ at: new Date().toISOString(), what, why: String(why || "").slice(0, 120) })); } catch (e) {} }

/* ---------- the chat turns from the website ---------- */
function cleanTurns(list) {
  if (!Array.isArray(list) || !list.length) return null;
  const turns = list.slice(-MAX_TURNS).map((m) => ({
    role: m && m.role === "assistant" ? "assistant" : "user",
    content: String((m && m.content) || "").slice(0, MAX_CHARS).trim(),
  })).filter((m) => m.content);
  while (turns.length && turns[0].role !== "user") turns.shift();
  /* the API needs user / assistant turns one after the other */
  const out = [];
  for (const t of turns) {
    if (out.length && out[out.length - 1].role === t.role) out[out.length - 1].content += "\n" + t.content;
    else out.push(t);
  }
  if (!out.length || out[out.length - 1].role !== "user") return null;
  return out;
}

/* ---------- /tts: the online voice ---------- */
const TTS_MAX = 400;
async function countChars(env, uid, n, ip) {
  if (!env.LIMITS) return { ok: true };
  const day = new Date().toISOString().slice(0, 10);
  const userKey = "tu:" + uid + ":" + day, allKey = "tall:" + day, ipKey = ip ? "tip:" + ip + ":" + day : "";
  const [u, a, i] = await Promise.all([env.LIMITS.get(userKey), env.LIMITS.get(allKey), ipKey ? env.LIMITS.get(ipKey) : null]);
  const nu = (+u || 0) + n, na = (+a || 0) + n, ni = (+i || 0) + n;
  if (nu > (+env.TTS_USER_DAILY_CHARS || 20000)) return { ok: false, why: "user" };
  if (ipKey && ni > (+env.TTS_IP_DAILY_CHARS || 25000)) return { ok: false, why: "ip" };
  if (na > (+env.TTS_GLOBAL_DAILY_CHARS || 30000)) return { ok: false, why: "all" };
  const ttl = { expirationTtl: 60 * 60 * 48 };
  const puts = [env.LIMITS.put(userKey, String(nu), ttl), env.LIMITS.put(allKey, String(na), ttl)];
  if (ipKey) puts.push(env.LIMITS.put(ipKey, String(ni), ttl));
  await Promise.all(puts);
  return { ok: true };
}
async function sha256hex(t) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
async function tts(request, env, cors) {
  const auth = request.headers.get("Authorization") || "";
  let claims;
  try {
    claims = await verifyFirebaseToken(auth.replace(/^Bearer\s+/i, ""), env, undefined, env.TTS_ALLOW_ANONYMOUS !== "0");
  } catch (e) {
    note("tts login refused", e.message || e);
    return json({ error: "Please log in to the website again." }, 401, cors);
  }
  let body;
  try { body = await request.json(); } catch (e) { return json({ error: "Bad request." }, 400, cors); }
  const text = String((body && body.text) || "").replace(/\s+/g, " ").trim().slice(0, TTS_MAX);
  if (!text) return json({ error: "Nothing to read." }, 400, cors);
  const lang = body.lang === "hi" ? "hi" : "en";
  const rate = Math.min(1.5, Math.max(0.6, +body.rate || 1));
  const voice = lang === "hi" ? (env.TTS_VOICE_HI || "hi-IN-Neural2-A") : (env.TTS_VOICE_EN || "en-IN-Neural2-A");
  const code = voice.split("-").slice(0, 2).join("-");
  const send = (bytes, hit) => new Response(bytes, { status: 200, headers: { "Content-Type": "audio/mpeg", "Cache-Control": "private, max-age=86400", "X-Cache": hit ? "hit" : "miss", ...cors } });

  /* the same sentence, voice and speed: made once, then kept for 30 days */
  const cache = typeof caches !== "undefined" && caches.default ? caches.default : null;
  const cacheKey = new Request("https://tts-cache.invalid/" + (await sha256hex(voice + "|" + rate.toFixed(2) + "|" + text)));
  if (cache) { const hit = await cache.match(cacheKey); if (hit) return send(await hit.arrayBuffer(), true); }

  if (!env.GOOGLE_TTS_KEY) return json({ error: "The voice key is not set on the server." }, 503, cors);
  if (noLimits(env)) { note("tts refused", "no LIMITS KV"); return json({ error: "The daily limits are not set up on the server." }, 503, cors); }
  const lim = await countChars(env, claims.sub, text.length, ipOf(request));
  if (!lim.ok) { note("tts limit", lim.why); return json({ error: lim.why === "user" ? "Today's online voice is used up for you." : lim.why === "ip" ? "Today's online voice is used up for this internet connection." : "Today's online voice is used up for the website." }, 429, cors); }
  let r;
  try {
    r = await fetch((env.GOOGLE_TTS_URL || "https://texttospeech.googleapis.com") + "/v1/text:synthesize", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Goog-Api-Key": env.GOOGLE_TTS_KEY },
      body: JSON.stringify({ input: { text }, voice: { languageCode: code, name: voice }, audioConfig: { audioEncoding: "MP3", speakingRate: rate } }),
    });
  } catch (e) { return json({ error: "Could not reach the voice service." }, 502, cors); }
  if (!r.ok) { note("tts google error", r.status); return json({ error: "The voice service had a problem (" + r.status + ")." }, r.status === 429 ? 503 : 502, cors); }
  const j = await r.json();
  if (!j.audioContent) return json({ error: "The voice service sent no sound." }, 502, cors);
  const bin = atob(j.audioContent), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  if (cache) { try { await cache.put(cacheKey, new Response(bytes, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=2592000" } })); } catch (e) {} }
  return send(bytes, false);
}

export default {
  async fetch(request, env) {
    const cors = corsHeaders(env, request.headers.get("Origin"));
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (new URL(request.url).pathname.replace(/\/+$/, "").endsWith("/tts")) {
      if (request.method !== "POST") return json({ error: "Use POST." }, 405, cors);
      const o = request.headers.get("Origin"), al = (env.ALLOWED_ORIGIN || "").split(",").map((x) => x.trim()).filter(Boolean);
      if (!o || !al.includes(o)) return json({ error: "This address may not use the voice." }, 403, cors);
      return tts(request, env, cors);
    }
    if (request.method !== "POST") return json({ error: "Use POST." }, 405, cors);
    const origin = request.headers.get("Origin");
    const allowed = (env.ALLOWED_ORIGIN || "").split(",").map((s) => s.trim()).filter(Boolean);
    if (!origin || !allowed.includes(origin)) return json({ error: "This address may not use the AI." }, 403, cors);

    /* who is asking */
    const auth = request.headers.get("Authorization") || "";
    let claims;
    try {
      claims = await verifyFirebaseToken(auth.replace(/^Bearer\s+/i, ""), env);
    } catch (e) {
      note("ai login refused", e.message || e);
      return json({ error: "Please log in to the website again." }, 401, cors);
    }

    let body;
    try { body = await request.json(); } catch (e) { return json({ error: "Bad request." }, 400, cors); }
    const turns = cleanTurns(body && body.messages);
    if (!turns) return json({ error: "Nothing to answer." }, 400, cors);
    const lang = body.lang === "hi" ? "hi" : "en";

    if (!env.ANTHROPIC_API_KEY) return json({ error: "The AI key is not set on the server." }, 503, cors);
    if (noLimits(env)) { note("ai refused", "no LIMITS KV"); return json({ error: "The daily limits are not set up on the server." }, 503, cors); }
    const lim = await countToday(env, claims.sub, ipOf(request));
    if (!lim.ok) {
      note("ai limit", lim.why);
      return json({ error: lim.why === "user"
        ? "Today's AI questions are used up for you. Try again tomorrow."
        : lim.why === "ip" ? "Today's AI questions are used up for this internet connection. Try again tomorrow."
        : "Today's AI questions for the whole website are used up. Try again tomorrow." }, 429, cors);
    }
    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, baseURL: env.ANTHROPIC_BASE_URL || undefined, maxRetries: 1, timeout: 60000 });

    /* the long fixed instructions are cached; the language rule goes after them as a system message, so the cache is the same for everybody */
    const messages = turns.slice();
    messages.push({ role: "system", content: lang === "hi"
      ? "Answer in Hindi (Devanagari script). Keep place names and the PLAN line in English."
      : "Answer in simple English." });
    try {
      const response = await client.beta.messages.create({
        model: env.MODEL || "claude-opus-5-5",
        max_tokens: 2000,
        system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
        output_config: { effort: env.EFFORT || "low" },
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        messages,
      });
      if (response.stop_reason === "refusal") {
        return json({ text: lang === "hi" ? "माफ़ कीजिए, इसका जवाब मैं नहीं दे सकता।" : "Sorry, I can not answer that.", refusal: true }, 200, cors);
      }
      const text = response.content.filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
      return json({ text, cut: response.stop_reason === "max_tokens", left: lim.left }, 200, cors);
    } catch (e) {
      note("ai error", (e && e.status) || (e && e.name) || "unknown");
      if (e instanceof Anthropic.RateLimitError) return json({ error: "The AI is busy. Please try again in a minute." }, 503, cors);
      if (e instanceof Anthropic.AuthenticationError) return json({ error: "The AI key on the server is wrong." }, 503, cors);
      if (e instanceof Anthropic.BadRequestError) return json({ error: "The AI could not read this question." }, 502, cors);
      if (e instanceof Anthropic.APIError) return json({ error: "The AI had a problem (" + e.status + "). Please try again." }, 502, cors);
      return json({ error: "Could not reach the AI. Please try again." }, 502, cors);
    }
  },
};

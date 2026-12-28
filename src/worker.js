// پەیوەندی د گەل (Telegram) ژ سێرڤەرێ: بتنێ بۆ سەرتراشێ چوویە ژوور
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const NO = { "Content-Type": "application/json", "Cache-Control": "no-store" };
// هەمی داخوازی ژ هەمان دۆمەینی دچن: لەزترە، چونكی (browser) پێشی هەر داخوازیەكێ پرسیارا (CORS) ناكەت
const db = (env, path, req) => fetch(env.SUPABASE_URL + "/rest/v1/" + path, {
  method: req.method, body: req.body,
  headers: { apikey: env.SUPABASE_KEY, "Content-Type": "application/json", ...(req.auth ? { Authorization: req.auth } : {}), ...(req.prefer ? { Prefer: req.prefer } : {}) }
});
export default {
  async fetch(req, env) {
    const url = new URL(req.url), auth0 = req.headers.get("Authorization") || "";
    if (url.pathname === "/api/site") {
      const t = new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10), z = new Date(Date.now() + 3 * 36e5 + 15 * 864e5).toISOString().slice(0, 10), o = { method: "GET", auth: auth0 };
      try {
        const r = await Promise.all(["settings?select=*", "services?select=*&order=sort,id", "hours?select=*", "days_off?select=day&day=gte." + t, "day_hours?select=*&day=gte." + t].map(p => db(env, p, o))
          .concat(db(env, "rpc/busy_times", { method: "POST", body: JSON.stringify({ p_from: t, p_to: z }) })));
        if (r.some(x => !x.ok)) return json({ message: "net" }, r.some(x => x.status === 401) ? 401 : 502);
        const [s, services, hours, off, days, busy] = await Promise.all(r.map(x => x.json()));
        return json({ settings: s[0], services, hours, off: off.map(x => x.day), days, busy });
      } catch { return json({ message: "net" }, 502); }
    }
    if (url.pathname.startsWith("/api/db/")) {
      const p = url.pathname.slice(8);
      if (!/^(rpc\/)?[a-z_]+$/.test(p) || !["GET", "POST", "PATCH", "DELETE"].includes(req.method)) return json({ message: "net" }, 400);
      try {
        const r = await db(env, p + url.search, { method: req.method, body: req.method === "GET" ? undefined : await req.text(), auth: auth0, prefer: req.headers.get("Prefer") });
        return new Response(r.status === 204 ? null : r.body, { status: r.status, headers: NO });
      } catch { return json({ message: "net" }, 502); }
    }
    if (url.pathname !== "/api/telegram") return env.ASSETS.fetch(req);
    if (req.method !== "POST") return json({ ok: false, code: 405 }, 405);
    const auth = req.headers.get("Authorization") || "";
    if (!auth.startsWith("Bearer ")) return json({ ok: false, code: "login" }, 401);
    const who = await fetch(env.SUPABASE_URL + "/rest/v1/rpc/is_admin", { method: "POST", headers: { apikey: env.SUPABASE_KEY, Authorization: auth, "Content-Type": "application/json" }, body: "{}" });
    if (!who.ok || (await who.json()) !== true) return json({ ok: false, code: "login" }, 401);
    let b; try { b = await req.json(); } catch { return json({ ok: false, code: 400 }, 400); }
    if (!["getUpdates", "sendMessage"].includes(b.method) || !/^\d{6,}:[\w-]{30,}$/.test(b.token || "")) return json({ ok: false, code: "format" }, 400);
    try {
      const r = await fetch(`https://api.telegram.org/bot${b.token}/${b.method}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b.method === "sendMessage" ? { chat_id: String(b.chat_id || ""), text: String(b.text || "").slice(0, 500) } : {}) });
      const j = await r.json();
      return json(j.ok ? { ok: true, result: j.result } : { ok: false, code: j.error_code, text: j.description });
    } catch { return json({ ok: false, code: "net" }, 502); }
  }
};

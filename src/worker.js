// پەیوەندی د گەل (Telegram) ژ سێرڤەرێ: بتنێ بۆ سەرتراشێ چوویە ژوور
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
export default {
  async fetch(req, env) {
    if (new URL(req.url).pathname !== "/api/telegram") return env.ASSETS.fetch(req);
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

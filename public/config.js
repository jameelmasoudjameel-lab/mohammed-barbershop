// ڤان هەردو بهایان ژ (Supabase > Project Settings > API) بینە.
// هەتا ڤالا بن، (website) ب شێوێ نموونە كار دكەت.
window.CONFIG = {
  SUPABASE_URL: "https://zxvjznfdczetbbxdjiwh.supabase.co",
  SUPABASE_KEY: "sb_publishable_vDrk21BCPdpvC8KYeWU5Kg_PcPBpgr_"   // (publishable / anon key) - never the secret key
};
// داتایێن سایتی زوی دهێنە داخوازكرن، بەری (JS)ێن دی بار ببن
if(CONFIG.SUPABASE_URL&&!/barber/.test(location.pathname))window.SITE=fetch("/api/site").catch(()=>null);

"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const n=s=>`<span class="n">${esc(s)}</span>`;
let lang=(()=>{try{return localStorage.getItem("barber-lang")==="ar"?"ar":"ku"}catch{return"ku"}})();
// CT: ناڤەرۆكا سەرتراش ژ داشبۆردی دگوهۆڕیت: نڤیسین، بەش، وێنێ بەرگی و ڕەنگ
let CT={};
const clean=v=>String(v).replace(/[<>&"]/g,""),dflt=(k,l)=>l==="ar"?AR[k]??(console.warn("AR?",k),k):k;
// داشبۆرد نڤیسینێن خۆ یێن جێگیر هەنە: گوهۆڕینا نڤیسینێن سایتی كارتێكرنێ ل وێ ناكەت
const BARBER=!!document.getElementById("app");
const t=k=>{const o=BARBER?null:CT.texts?.[k]?.[lang];return o?clean(o):dflt(k,lang)};
const COLORS=["#cb1b2b","#8a5a12","#1c6b4a","#1d4f91","#5b2a86","#1f1f1f"];
function setContent(s){CT=s?.content||{};const c=COLORS.includes(CT.color)?CT.color:COLORS[0];document.documentElement.style.setProperty("--red",c)}
// جهـ و مەزناهیا وێنێ بەرگی
const COVER="img/cover-4.webp",cvSrc=c=>ART.own(c.cover)?esc(c.cover):COVER,cvStyle=c=>{const p=c.pos||{},q=(v,d,a,b)=>Math.min(b,Math.max(a,Number.isFinite(+v)&&v!=null?+v:d)),x=q(p.x,c.cover?50:0,0,100),y=q(p.y,c.cover?30:0,0,100);return `object-position:${x}% ${y}%;transform-origin:${x}% ${y}%;transform:scale(${q(p.z,1,1,2.5)})`};
// ئایا وەك ئەپ یێ ڤەكریە؟
const APP=navigator.standalone===true||matchMedia("(display-mode:standalone)").matches;if(APP)document.documentElement.classList.add("standalone");
const noApp=()=>{try{return !APP&&!localStorage.getItem("barber-app")}catch{return false}};
const calm=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
// گوهۆڕین بێ (flicker): بتنێ ئەو پارچە دهێنە نویكرن یێن گوهۆڕین تێدا هەین
function morph(el,html){const x=document.createElement("template");x.innerHTML=html;syncKids(el,x.content)}
function syncKids(a,b){
  const l=[...b.childNodes];
  l.forEach((y,i)=>{
    const k=y.dataset?.k;if(k){const f=[...a.children].find(c=>c.dataset.k===k);if(f&&f!==a.childNodes[i])a.insertBefore(f,a.childNodes[i]||null)}
    const x=a.childNodes[i];
    if(!x)a.append(y);
    else if(x.nodeName!==y.nodeName||x.dataset?.k!==k)x.replaceWith(y);
    else if(x.nodeType===3){if(x.data!==y.data)x.data=y.data}
    else if(x.nodeType===1&&!x.isEqualNode(y)){
      for(const q of[...x.attributes])if(!y.hasAttribute(q.name)&&!(q.name==="open"))x.removeAttribute(q.name);
      for(const q of y.attributes)if(x.getAttribute(q.name)!==q.value&&!(q.name==="open")){x.setAttribute(q.name,q.value);if(q.name==="value")x.value=q.value}
      syncKids(x,y)}
    if(x?.type==="checkbox")x.checked=x.hasAttribute("checked");
  });
  while(a.childNodes.length>l.length)a.lastChild.remove();
}
const DOW=[0,1,2,3,4,5,6], WEEK=[6,0,1,2,3,4,5];
const dn=k=>t(["ئێكشەمبی","دووشەمبی","سێشەمبی","چارشەمبی","پێنجشەمبی","ئەینی","شەمبی"][k]);
const sdn=k=>dn(k).slice(0,lang==="ar"?9:5).replace(/شەمبی$|شەم$|شە$|ش$/,"")||dn(k);
const money=v=>`<span class="cash">${n(Number(v||0).toLocaleString("en-US"))} د.ع</span>`;
const mins=m=>n(m)+" "+t("خولەك");
const langSwitch=()=>`<div class="lang" role="group" aria-label="Language"><button type="button" data-lang="ku" aria-pressed="${lang==="ku"}">كوردی</button><button type="button" data-lang="ar" aria-pressed="${lang==="ar"}">عربي</button></div>`;
const langBtn=()=>`<button type="button" class="lbtn" data-lang="${lang==="ku"?"ar":"ku"}">${lang==="ku"?"عربي":"كوردی"}</button>`;
function applyLang(){document.documentElement.lang=lang==="ar"?"ar":"ku-Arab-IQ";$$("[data-t]").forEach(e=>e.textContent=t(e.dataset.t));$$("[data-lbtn]").forEach(e=>{e.dataset.lang=lang==="ku"?"ar":"ku";e.textContent=lang==="ku"?"عربي":"كوردی"});$$("[data-langbox]").forEach(e=>e.innerHTML=langSwitch())}
document.addEventListener("click",e=>{const l=e.target.closest?.("[data-lang]")?.dataset.lang;if(l&&l!==lang){lang=l;try{localStorage.setItem("barber-lang",l)}catch{}applyLang();window.rerender?.()}});
addEventListener("storage",e=>{if(e.key==="barber-lang"){lang=e.newValue==="ar"?"ar":"ku";applyLang();window.rerender?.()}});
const inLang=(o,k="name")=>lang==="ar"&&o[k+"_ar"]||o[k]||"";
const svcNames=(b,D)=>{const l=(b.service_ids||[]).map(i=>D.services.find(s=>s.id==i));return l.length&&l.every(Boolean)?l.map(s=>inLang(s)).join(" + "):b.service_name};
// هەمی دەم ب دەمێ عیراقێ نە (UTC+3)
const now=()=>new Date(Date.now()+3*36e5);
const today=()=>now().toISOString().slice(0,10);
const nowMin=()=>now().getUTCHours()*60+now().getUTCMinutes();
const addDays=(d,k)=>{const x=new Date(d+"T00:00:00Z");x.setUTCDate(x.getUTCDate()+k);return x.toISOString().slice(0,10)};
const dow=d=>new Date(d+"T00:00:00Z").getUTCDay();
const dm=d=>{const[,m,a]=d.split("-");return +a+"/"+ +m};
const dayName=d=>d===today()?t("ئەڤرۆ"):d===addDays(today(),1)?t("سوباهی"):d===addDays(today(),2)?t("دوو سوباهی"):dn(dow(d));
// 12 دەمژمێری؛ ئەو دەمێن د گەل سپێدێ تێكەل دبن ب 24 دەمژمێری دیار دبن (نموونە: 22:00)
let late=1320;
const useHours=h=>{const o=h.filter(x=>!x.closed).map(x=>x.open_min);if(o.length)late=Math.min(...o)+720};
const hm=m=>`${m>=late?Math.floor(m/60):Math.floor(m/60)%12||12}:${String(m%60).padStart(2,"0")}`;
const time=m=>n(hm(m));
const toInput=m=>m==null?"":String(Math.floor(m/60)%24).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
const fromInput=v=>v?(+v.slice(0,2))*60+ +v.slice(3):null;
const cleanPhone=v=>v.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/[^\d+]/g,"");
const intl=p=>p.replace(/^\+|^00/,"").replace(/^0/,"964");
function ask(text,yes){return new Promise(r=>{const d=document.createElement("dialog");d.innerHTML=`<form method="dialog"><p class="q">${esc(text)}</p><div class="two"><button class="btn red" value="y">${esc(yes)}</button><button class="btn soft" value="">${t("نەخێر")}</button></div></form>`;d.onclose=()=>{d.remove();r(d.returnValue==="y")};document.body.append(d);d.showModal()})}
let toastT;
function toast(html,go){$(".toast")?.remove();const b=document.createElement("button");b.className="toast";b.setAttribute("role","status");b.innerHTML=html;b.onclick=()=>{b.remove();go?.()};($$("dialog[open]").at(-1)||document.body).append(b);clearTimeout(toastT);toastT=setTimeout(()=>b.remove(),go?7000:3000)}

// ژمارا موبایلێ یا عیراقێ: 07 + 9 ژمارە. ژمارێن دەستكرد (وەك 0750 000 0000 یان 0750 123 4567) ناهێنە وەرگرتن
const iqPhone=v=>{const p="0"+cleanPhone(v).replace(/^(\+|00)?964/,"").replace(/^0+/,"");if(!/^07[3-9]\d{8}$/.test(p))return"";const b=p.slice(4);
  return /(\d)\1{4}/.test(b)||"01234567890".includes(b)||"9876543210".includes(b)||new Set(b).size<3?"":p};
const ERR={fake:"ئەڤ ژمارە یا ڕاستی دیار نابیت. ژمارا خۆ یا موبایلێ بنڤیسە.",taken:"ئەڤ دەمە نوكە هاتە گرتن. دەمەكێ دی هەلبژێرە.",past:"ئەڤ دەمە یێ بۆری. دەمەكێ دی هەلبژێرە.",closed:"سەرتراشخانە د ڤی دەمی دا یا گرتیە. دەمەكێ دی هەلبژێرە.",phone:"ژمارا موبایلێ یا دروست نینە. دڤێت 11 ژمارە بن و ب 07 دەست پێ بكەت.",name:"ناڤێ خۆ بنڤیسە.",many:"ب ڤێ ژمارێ 3 ژڤانێن ڤەكری هەنە. ئێكێ ژ وان هەلوەشینە پاشی یێ نوی بگرە.",service:"ئەڤ خزمەتە نوكە بەردەست نینە.",note:"ئەگەرێ هەلوەشاندنێ بنڤیسە.",gone:"ئەڤ ژڤانە نوكە ناهێتە هەلوەشاندن.",mix:"ئەڤ خزمەتە پێكڤە ناهێنە گرتن.",login:"ناڤێ بكارئینەری یان (Password) یێ خەلەتە.",weak_password:"(Password) یێ لاوازە. ئێكێ درێژتر بنڤیسە.",same_password:"(Password)ێ نوی دڤێت یێ جودا بیت.",net:"پەیوەندی چێ نەبوو. ئینتەرنێتێ بپشكنە و دوبارە هەول بدە."};
const errText=e=>t(ERR[e?.message]||ERR.net);

// دەمێن ڤالا یێن ڕۆژەكێ
// دەمێن ڕۆژەكێ: ئەگەر سەرتراشی بۆ وی ڕۆژی دەمەكێ تایبەت دانابیت، ئەو كار پێ دهێتە كرن
function hoursFor(d,day){const w=d.hours.find(x=>x.dow===dow(day)),o=(d.days||[]).find(x=>x.day===day);return o?{...w,closed:false,open_min:o.open_min,close_min:o.close_min}:w}
// سەرناڤێ بەشی د گەل هێلا جوداكەر
const sh=(x,end="")=>`<div class="sh"><h2>${x}</h2><i></i>${end?`<span>${end}</span>`:""}</div>`;
const CATS={main:"پرچ و رهـ",kid:"زارۆك",groom:"زاڤا"};
const cats=()=>CT.cats?.length?CT.cats:Object.entries(CATS).map(([id,ku])=>({id,ku,ar:AR[ku]}));
const catName=c=>esc(lang==="ar"&&c.ar||c.ku),catOf=s=>(cats().find(c=>c.id===(s.category||"main"))||cats()[0]).id;
function openRanges(day,d,busy,slack=0){
  const h=hoursFor(d,day);
  if(!h||h.closed||d.off.includes(day))return[];
  let r=[[h.open_min,h.close_min]];
  const cut=busy.filter(b=>b.day===day).map(b=>[b.start_min,b.start_min+b.dur_min]);
  if(h.break_start!=null&&h.break_end!=null)cut.push([h.break_start,h.break_end]);
  if(day===today())cut.push([0,nowMin()-slack]);
  for(const[a,b]of cut)r=r.flatMap(([x,y])=>b<=x||a>=y?[[x,y]]:[[x,a],[b,y]].filter(([p,q])=>q>p));
  return day<today()?[]:r;
}
// دەمێن گونجای: ژ دوماهیا ژڤانێ بەری وێ دەست پێ دكەن، و چ ڤالاهیێن هند بچووك ناهێلن كو چ خزمەت تێدا جهـ نەبن
function slotsIn([a,b],dur,day,d,slack=0){
  const st=d.settings.step_min,min=Math.min(dur,...d.services.filter(s=>s.active).map(s=>s.dur_min)),live=day===today()&&a===nowMin()-slack;
  a=Math.ceil(a/st)*st;
  if(a+dur>b)return[];
  const good=m=>{const x=m-a,y=b-m-dur;return(x===0||live||x>=min)&&(y===0||y>=min)},o=new Set([a]);
  for(let m=a;m+dur<=b;m+=st)if(good(m))o.add(m);
  return[...o].sort((x,y)=>x-y);
}
const freeSlots=(day,dur,d,busy,slack=0)=>openRanges(day,d,busy,slack).flatMap(r=>slotsIn(r,dur,day,d,slack));
const fits=(day,at,dur,d,busy,slack=0)=>openRanges(day,d,busy,slack).some(([a,b])=>at>=a&&at+dur<=b);
const range=(a,b)=>`${n(hm(a))} ${t("هەتا")} ${n(hm(b))}`;
// ڕۆژ ب ڕێز: پارچێن ڤالا، گرتی و بێهنڤەدانێ ل دویڤ ئێك
function dayBlocks(day,d,busy,slack=0){
  const h=hoursFor(d,day),o=openRanges(day,d,busy,slack).map(([a,b])=>({k:"free",a,b}));
  busy.filter(x=>x.day===day).forEach(x=>o.push({k:"busy",a:x.start_min,b:x.start_min+x.dur_min,x}));
  if(h&&!h.closed&&!d.off.includes(day)&&h.break_start!=null)o.push({k:"rest",a:h.break_start,b:h.break_end});
  return o.sort((p,q)=>p.a-q.a);
}

const MONTHS=["كانوینا دووێ","شوبات","ئادار","نیسان","ئایار","حزێران","تەمووز","ئاب","ئەیلوول","چریا ئێكێ","چریا دووێ","كانوینا ئێكێ"];
const longDay=d=>`${dayName(d)}، ${n(+d.slice(8))} ${t(MONTHS[+d.slice(5,7)-1])}`;
const svg=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I={app:svg('<rect x="6" y="2.500" width="12" height="19" rx="3"/><path d="M12 8v6M9.500 11.500 12 14l2.500-2.500M10.500 18.500h3"/>'),next:svg('<path d="m15 5-7 7 7 7"/>'),prev:svg('<path d="m9 5 7 7-7 7"/>'),pin:svg('<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/>'),insta:svg('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M16.8 7.2h.01"/>'),tel:svg('<path d="M6 3h3.500l1.700 4.500-2.200 1.600a12 12 0 0 0 5.900 5.900l1.600-2.200L21 14.500V18a3 3 0 0 1-3.200 3A16.500 16.500 0 0 1 3 6.200 3 3 0 0 1 6 3Z"/>'),chat:svg('<path d="M4 20l1.300-4A8.500 8.500 0 1 1 8.300 19L4 20Z"/>'),plus:svg('<path d="M12 5v14M5 12h14"/>'),arrow:svg('<path d="M19 12H5m6-6-6 6 6 6"/>'),cal:'<svg class="f" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2.5a1 1 0 0 1 2 0V4h6V2.5a1 1 0 1 1 2 0V4a4 4 0 0 1 4 4v1H3V8a4 4 0 0 1 4-4zM3 11h18v6a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/></svg>',clock:'<svg class="f" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zM13 7a1 1 0 1 0-2 0v5c0 .4.2.7.500.9l3 2a1 1 0 0 0 1.100-1.700L13 11.500z"/></svg>',home:'<svg class="f" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.200 3.200a3 3 0 0 1 3.600 0l5.500 4.200A3 3 0 0 1 20.500 9.800V17a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4V9.800a3 3 0 0 1 1.200-2.400z"/></svg>',ok:svg('<path d="m5 12.5 4.500 4.500L19 7.500"/>')};
// كالێندەر: info(d) => {c: "ok"|"off"|"full"|"x", s: نڤیسینا بچووك}
function calendar(month,sel,lo,hi,info){
  const [y,m]=month.split("-").map(Number),first=month+"-01",len=new Date(Date.UTC(y,m,0)).getUTCDate(),pad=(dow(first)+1)%7;
  const cells=Array.from({length:len},(_,i)=>{const d=addDays(first,i),q=info(d);
    return `<button type="button" class="${q.c}${d===today()?" now":""}" data-day="${d}" ${q.dis?"disabled":""} aria-pressed="${d===sel}" aria-label="${dn(dow(d))} ${i+1}${q.l?"، "+q.l:""}"><b>${i+1}</b>${q.s?`<small>${q.s}</small>`:""}</button>`}).join("");
  return `<div class="cal"><header><button type="button" class="ic" data-mon="-1" aria-label="${t("هەیڤا بۆری")}" ${month<=lo.slice(0,7)?"disabled":""}>${I.prev}</button><h2>${t(MONTHS[m-1])} ${n(y)}</h2><button type="button" class="ic" data-mon="1" aria-label="${t("هەیڤا بهێت")}" ${month>=hi.slice(0,7)?"disabled":""}>${I.next}</button></header>
  <div class="wd" aria-hidden="true">${WEEK.map(k=>`<span>${sdn(k)}</span>`).join("")}</div><div class="grid">${"<i></i>".repeat(pad)}${cells}</div></div>`;
}
// كالێندەرێ كڕیاری: ژ ڤێ حەفتیێ دەست پێ دكەت، بێ ڕۆژێن بۆری یێن هەیڤێ
function rolling(sel,hi,info){
  const a=addDays(today(),-((dow(today())+1)%7)),out=[];let d=a;
  while(d<=hi||dow(d)!==6){const q=info(d),i=+d.slice(8),m=t(MONTHS[+d.slice(5,7)-1]);
    out.push(`<button type="button" class="${q.c}${d===today()?" now":""}" data-day="${d}" ${q.dis?"disabled":""} aria-pressed="${d===sel}" aria-label="${dn(dow(d))} ${i} ${m}${q.l?"، "+q.l:""}"><b>${i}</b></button>`);d=addDays(d,1)}
  const x=today().slice(0,7),y=hi.slice(0,7),nm=k=>t(MONTHS[+k.slice(5)-1]);
  return `<div class="cal cust"><header class="mid"><h2>${x===y?nm(x):nm(x)+" و "+nm(shiftMonth(x,1))}</h2></header>
  <div class="wd" aria-hidden="true">${WEEK.map(k=>`<span>${sdn(k)}</span>`).join("")}</div><div class="grid">${out.join("")}</div></div>`;
}
const shiftMonth=(mo,k)=>{const[y,m]=mo.split("-").map(Number);return new Date(Date.UTC(y,m-1+k,1)).toISOString().slice(0,7)};

const DEMO=!(window.CONFIG?.SUPABASE_URL&&window.CONFIG?.SUPABASE_KEY);
const api=DEMO?demoApi():liveApi();

function liveApi(){
  const U=CONFIG.SUPABASE_URL.replace(/\/$/,""),K=CONFIG.SUPABASE_KEY,SK="barber-session";
  const sess=()=>{try{return JSON.parse(localStorage.getItem(SK))}catch{return null}};
  const keep=s=>localStorage.setItem(SK,JSON.stringify({a:s.access_token,r:s.refresh_token,x:Date.now()+s.expires_in*1000}));
  const auth=(g,b)=>fetch(`${U}/auth/v1/token?grant_type=${g}`,{method:"POST",headers:{apikey:K,"Content-Type":"application/json"},body:JSON.stringify(b)});
  let refreshing;
  async function token(){
    const s=sess();if(!s)return null;
    if(s.x-Date.now()>6e4)return s.a;
    refreshing??=auth("refresh_token",{refresh_token:s.r}).then(async r=>{if(r.ok)keep(await r.json());else if(r.status<500)localStorage.removeItem(SK)}).finally(()=>refreshing=null);
    await refreshing;return sess()?.a||null;
  }
  async function q(path,{method="GET",body,prefer,admin}={}){
    const h={apikey:K,"Content-Type":"application/json"};
    if(admin){const t=await token();if(!t)throw Error("session");h.Authorization="Bearer "+t}
    if(prefer)h.Prefer=prefer;
    const go=u=>fetch(u+path,{method,headers:h,body:body&&JSON.stringify(body)});
    let r;try{r=await go("/api/db/");if(r.status===429||!(r.headers.get("Content-Type")||"json").includes("json"))r=await go(U+"/rest/v1/")}catch{throw Error("net")}
    const t=await r.text();let j;try{j=t?JSON.parse(t):null}catch{throw Error("net")}
    if(!r.ok)throw Error(j?.code==="23P01"?"taken":j?.message||"net");
    return j;
  }
  const rpc=(f,b)=>q("rpc/"+f,{method:"POST",body:b}),A={admin:true};
  return{
    async site(admin){
      try{let r;if(admin){const k=await token();if(!k)throw 0;r=await fetch("/api/site",{headers:{Authorization:"Bearer "+k}})}else{r=await(window.SITE||fetch("/api/site"));window.SITE=null}
        if(!r?.ok)throw 0;return await r.json()}catch{const[p,busy]=await Promise.all([this.pub(admin),this.busy(today(),addDays(today(),15))]);return{...p,busy}}},
    hasSession:()=>!!sess(),
    async pub(admin){const o=admin?A:{};const[s,v,h,f,y]=await Promise.all([q("settings?select=*",o),q("services?select=*&order=sort,id",o),q("hours?select=*",o),q("days_off?select=day&day=gte."+today(),o),q("day_hours?select=*&day=gte."+today(),o)]);return{settings:s[0],services:v,hours:h,days:y,off:f.map(x=>x.day)}},
    busy:(a,b)=>rpc("busy_times",{p_from:a,p_to:b}),
    book:b=>rpc("book",{p_services:b.service_ids,p_day:b.day,p_start:b.start_min,p_name:b.name,p_phone:b.phone}),
    mine:ids=>rpc("my_bookings",{p_ids:ids}),
    cancel:(id,note)=>rpc("cancel_booking",note==null?{p_id:id}:{p_id:id,p_note:note}),
    cancelled:t=>q(`bookings?select=*&status=eq.cancelled&note=neq.&cancelled_at=gt.${encodeURIComponent(t)}&order=cancelled_at.desc&limit=20`,A),
    async upload(blob){const k=Date.now()+".jpg",r=await fetch(`${U}/storage/v1/object/photos/${k}`,{method:"POST",headers:{apikey:K,Authorization:"Bearer "+await token(),"Content-Type":"image/jpeg","Cache-Control":"max-age=31536000"},body:blob}).catch(()=>{throw Error("net")});if(!r.ok)throw Error("net");return `${U}/storage/v1/object/public/photos/${k}`},
    token,
    signedIn:async()=>{if(!await token())return false;return q("rpc/is_admin",{method:"POST",body:{},admin:true})},
    history:(kind,off)=>q(`bookings?select=*&source=neq.block${kind==="off"?"&status=eq.cancelled&order=cancelled_at.desc.nullslast,created_at.desc":(kind==="on"?"&status=neq.cancelled":"")+"&order=created_at.desc"}&limit=30&offset=${off}`,A),
    async past(a,b){const out=[];for(let i=0;;i+=1000){const l=await q(`bookings?select=id,day,start_min,dur_min,price,status,source,service_ids&day=gte.${a}&day=lte.${b}&status=neq.cancelled&source=neq.block&order=id&limit=1000&offset=${i}`,A);out.push(...l);if(l.length<1000)return out}},
    email(){try{return JSON.parse(decodeURIComponent(escape(atob(sess().a.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))))).email}catch{return""}},
    username:()=>q("rpc/my_username",{method:"POST",body:{},...A}),
    setUsername:u=>q("rpc/set_username",{method:"POST",body:{p_username:u},...A}),
    async setPassword(now,next){let r;try{r=await fetch(U+"/auth/v1/user",{method:"PUT",headers:{apikey:K,Authorization:"Bearer "+await token(),"Content-Type":"application/json"},body:JSON.stringify({password:next,current_password:now})})}catch{throw Error("net")}if(!r.ok){const j=await r.json().catch(()=>({}));throw Error(["weak_password","same_password"].includes(j.error_code)?j.error_code:"net")}},
    async login(email,password){let r;if(!email.includes("@")){try{email=await rpc("login_email",{p_username:email.toLowerCase()})}catch(e){throw Error(e.message==="net"?"net":"login")}if(!email)throw Error("login")}try{r=await auth("password",{email,password})}catch{throw Error("net")}if(!r.ok)throw Error("login");keep(await r.json())},
    logout(){localStorage.removeItem(SK)},
    bookings:(a,b)=>q(`bookings?select=*&day=gte.${a}&day=lte.${b}&status=neq.cancelled&order=day,start_min`,A),
    fresh:t=>q(`bookings?select=*&source=eq.web&status=neq.cancelled&created_at=gt.${encodeURIComponent(t)}&order=created_at`,A),
    status:(id,status)=>q("bookings?id=eq."+id,{method:"PATCH",body:status==="cancelled"?{status,cancelled_at:new Date().toISOString()}:{status},...A}),
    add:async b=>(await q("bookings",{method:"POST",body:b,prefer:"return=representation",...A}))[0],
    saveService:s=>s.id?q("services?id=eq."+s.id,{method:"PATCH",body:s,...A}):q("services",{method:"POST",body:s,...A}),
    delService:id=>q("services?id=eq."+id,{method:"DELETE",...A}),
    saveHours:h=>q("hours?on_conflict=dow",{method:"POST",body:h,prefer:"resolution=merge-duplicates",...A}),
    setDay:(day,o)=>o?q("day_hours?on_conflict=day",{method:"POST",body:{day,...o},prefer:"resolution=merge-duplicates",...A}):q("day_hours?day=eq."+day,{method:"DELETE",...A}),
    async setBlocks(day,l){await q(`bookings?day=eq.${day}&source=eq.block&status=neq.cancelled`,{method:"PATCH",body:{status:"cancelled"},...A});if(l.length)await q("bookings",{method:"POST",body:l.map(([a,b])=>({day,start_min:a,dur_min:b-a,source:"block"})),...A})},
    setOff:(day,on)=>on?q("days_off?on_conflict=day",{method:"POST",body:{day},prefer:"resolution=ignore-duplicates",...A}):q("days_off?day=eq."+day,{method:"DELETE",...A}),
    saveSettings:s=>q("settings?id=eq.1",{method:"PATCH",body:s,...A}),
    telegram:async()=>(await q("telegram?select=token,chat_id",A))[0],
    saveTelegram:t=>q("telegram?id=eq.1",{method:"PATCH",body:t,...A})
  };
}

function demoApi(){
  const KEY="barber-demo-13";
  const id=()=>crypto.randomUUID?.()||String(Math.random()).slice(2);
  function seed(){
    const services=[["پرچ","قص شعر",10000,30,"cut","main"],["رهـ","لحية",5000,15,"beard","main"],["پاقژكرنا سەروچاڤا","تنظيف الوجه",10000,30,"face","main"],["قەلەمكرنا پرچ و رهـ","تحديد الشعر واللحية",5000,15,"line","main",true],["پرچێ زارۆكان","قص شعر أطفال",7000,30,"kid","kid"],["خزمەتا زاڤای","تجهيز العريس",50000,90,"groom","groom"],["فیركرنا پرچێ","فير للشعر",2000,15,"dryer","main"]]
      .map(([name,name_ar,price,dur_min,icon,category,solo],i)=>({id:i+1,name,name_ar,icon,category,solo:!!solo,note:"",price,dur_min,active:true,sort:i}));
    const d={settings:{id:1,content:{},name:"سەرتراشخانا محەمەد",instagram_url:"https://www.instagram.com/muhammed_a_salih/",name_ar:"حلاقة محمد",tagline_ar:"احجز موعدك وتعال بلا انتظار.",tagline:"دەمێ خۆ بگرە و بێ چاڤەڕێبوون وەرە.",phone:"+964 750 792 3603",address:"",map_url:"https://maps.app.goo.gl/92sYwdF4HN72xZQg7",step_min:15,horizon_days:14},services,
      hours:[0,1,2,3,4,5,6].map(k=>({dow:k,closed:k===0,open_min:k===5?840:600,close_min:1320,break_start:null,break_end:null})),off:[],bookings:[],telegram:{token:"",chat_id:""}};
    const N=["ئازاد","هەڤال","دلۆڤان","ڕێبەر","شڤان","نەچیر","بەروار","هۆگر","ژیار","سەردار"];let k=7;const R=m=>(k=(k*1103515245+12345)%2147483648,Math.floor(k/65536)%m);
    for(let o=-29;o<=4;o++){const day=addDays(today(),o);if(d.hours[dow(day)].closed)continue;let m=d.hours[dow(day)].open_min+R(3)*30;
      while(m<1230){const s=services[R(6)];if(m+s.dur_min>1320)break;
        d.bookings.push({id:id(),day,start_min:m,dur_min:s.dur_min,service_name:s.name,service_ids:[s.id],price:s.price,customer:N[R(10)],phone:"0750000"+String(1000+R(8999)),status:o<0?(R(12)?"done":"noshow"):"booked",source:"web",created_at:"2020-01-01T00:00:00Z"});
        m+=o===3?s.dur_min:s.dur_min+[0,0,30,60,90,0,120][R(o>1?7:5)]}}
    const f=addDays(today(),3),h=d.hours[dow(f)];if(!h.closed){let m=h.open_min;d.bookings.filter(b=>b.day===f).forEach(b=>m=Math.max(m,b.start_min+b.dur_min));const p=d.bookings.find(b=>b.day===f);if(p&&p.start_min>h.open_min)d.bookings.push({...p,id:id(),start_min:h.open_min,dur_min:p.start_min-h.open_min});if(m<h.close_min)d.bookings.push({...p,id:id(),start_min:m,dur_min:h.close_min-m})}
    return d;
  }
  const get=()=>{try{const v=JSON.parse(localStorage.getItem(KEY));if(v)return v}catch{}const s=mem||seed();put(s);return s};
  let mem;const put=v=>{mem=v;try{localStorage.setItem(KEY,JSON.stringify(v))}catch{}};
  const edit=f=>{const d=get(),r=f(d);put(d);return r};
  const live=b=>b.status!=="cancelled";
  const clash=(d,b)=>d.bookings.some(x=>live(x)&&x.day===b.day&&x.start_min<b.start_min+b.dur_min&&b.start_min<x.start_min+x.dur_min);
  const insert=(d,b)=>{if(clash(d,b))throw Error("taken");const r={id:id(),status:"booked",source:"admin",created_at:new Date().toISOString(),...b};d.bookings.push(r);return r};
  return{
    hasSession:()=>true,site:async()=>{const d=get();return structuredClone({settings:d.settings,services:d.services,hours:d.hours,days:d.days||[],off:d.off,busy:d.bookings.filter(x=>live(x)&&x.day>=today()&&x.day<=addDays(today(),15)).map(({day,start_min,dur_min})=>({day,start_min,dur_min}))})},
    pub:async()=>{const d=get();return{settings:d.settings,services:d.services,hours:d.hours,days:d.days||[],off:d.off}},
    busy:async(a,b)=>get().bookings.filter(x=>live(x)&&x.day>=a&&x.day<=b),
    book:async b=>edit(d=>{const l=d.services.filter(x=>b.service_ids.includes(x.id)&&x.active);if(!l.length||l.length!==b.service_ids.length)throw Error("service");
      if(d.bookings.filter(x=>x.status==="booked"&&x.phone===b.phone&&x.day>=today()).length>=3)throw Error("many");
      return insert(d,{day:b.day,start_min:b.start_min,dur_min:l.reduce((a,x)=>a+x.dur_min,0),service_ids:l.map(x=>x.id),service_name:l.map(x=>x.name).join(" + "),price:l.reduce((a,x)=>a+x.price,0),customer:b.name,phone:b.phone,source:"web"}).id}),
    mine:async ids=>get().bookings.filter(b=>ids.includes(b.id)&&b.day>=today()),
    cancel:async(i,note)=>edit(d=>{Object.assign(d.bookings.find(b=>b.id===i),{status:"cancelled",note,cancelled_at:new Date().toISOString()})}),
    cancelled:async t=>get().bookings.filter(b=>b.cancelled_at>t&&b.note).reverse(),
    upload:b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)}),
    signedIn:async()=>true,async login(u,p){if(p==="xxxx")throw Error("login")},logout(){},
    history:async(k,o)=>structuredClone(get().bookings).filter(b=>b.source!=="block"&&(k==="all"||(k==="off")===(b.status==="cancelled"))).sort((a,b)=>(k==="off"?(b.cancelled_at||"")>(a.cancelled_at||""):b.created_at===a.created_at?b.day>a.day:b.created_at>a.created_at)?1:-1).slice(o,o+30),
    past:async(a,b)=>structuredClone(get().bookings).filter(x=>live(x)&&x.source!=="block"&&x.day>=a&&x.day<=b),email:()=>"demo@demo",username:async()=>get().user||"mohammed",setUsername:async u=>edit(d=>{d.user=u}),setPassword:async()=>{},
    bookings:async(a,b)=>structuredClone(get().bookings).filter(x=>live(x)&&x.day>=a&&x.day<=b).sort((x,y)=>x.day<y.day?-1:x.day>y.day?1:x.start_min-y.start_min),
    fresh:async t=>get().bookings.filter(b=>live(b)&&b.source==="web"&&b.created_at>t),
    status:async(i,s)=>edit(d=>{const b=d.bookings.find(b=>b.id===i);b.status=s;if(s==="cancelled")b.cancelled_at=new Date().toISOString()}),
    add:async b=>edit(d=>({...insert(d,b)})),
    saveService:async s=>edit(d=>{const o=d.services.find(x=>x.id===s.id);if(o)Object.assign(o,s);else d.services.push({...s,id:Date.now()})}),
    delService:async i=>edit(d=>{d.services=d.services.filter(s=>s.id!==i)}),
    saveHours:async h=>edit(d=>{d.hours=d.hours.map(x=>h.find(y=>y.dow===x.dow)||x)}),
    setDay:async(day,o)=>edit(d=>{d.days=(d.days||[]).filter(x=>x.day!==day);if(o)d.days.push({day,...o})}),
    setBlocks:async(day,l)=>edit(d=>{d.bookings=d.bookings.filter(b=>!(b.day===day&&b.source==="block"));l.forEach(([a,b])=>insert(d,{day,start_min:a,dur_min:b-a,source:"block",customer:"",phone:"",service_name:"",price:0}))}),
    setOff:async(day,on)=>edit(d=>{d.off=d.off.filter(x=>x!==day);if(on)d.off.push(day)}),
    saveSettings:async s=>edit(d=>{Object.assign(d.settings,s)}),
    telegram:async()=>get().telegram,saveTelegram:async t=>edit(d=>{d.telegram=t})
  };
}

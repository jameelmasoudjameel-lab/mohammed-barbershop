"use strict";
let D,tab="day",day=today(),month=today().slice(0,7),B=[],span=7,seen=new Date().toISOString(),told=new Set();
const main=$("#main"),dlg=$("#dlg");
const TABS={day:["ژڤان",'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>'],stats:["ئامار",'<path d="M5 20v-7M12 20V5M19 20v-10"/>'],services:["خزمەت",'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.500 8 20 19M8.500 16 20 5"/>'],hours:["دەم",'<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>'],settings:["ڕێكخستن",'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>']};
$("#demo").hidden=!DEMO;
let per="day";
const real=b=>b.source!=="block", sum=l=>l.reduce((a,b)=>a+(b.price||0),0);
const came=b=>real(b)&&(b.status==="done"||b.status==="booked"&&(b.day<today()||b.day===today()&&b.start_min+b.dur_min<=nowMin()));
const hmin=m=>n(Math.floor(m/60)+":"+String(m%60).padStart(2,"0"));
const hoursOf=d=>hoursFor(D,d), isOff=d=>{const h=hoursOf(d);return !h||h.closed||D.off.includes(d)};
async function act(f,ok){try{await f();if(ok)toast(ok);await render();return true}catch(e){console.error(e);if(e.message==="session")return start();toast(e.message==="taken"?t("ئەڤ دەمە د گەل ژڤانەكێ دی تێكەل دبیت."):errText(e));return false}}
const sheet=(html,submit)=>{dlg.innerHTML=html;if(!dlg.open)dlg.showModal();const f=$("form",dlg);if(f)f.onsubmit=e=>{e.preventDefault();submit(f.elements)}};
const field=(k,l,v,x="")=>`<label class="field">${l}<input name="${k}" value="${esc(v)}" ${x}></label>`;

async function start(){
  const ok=await api.signedIn().catch(()=>false);
  $("#login").hidden=ok;$("#app").hidden=!ok;if(!ok)return;
  await render();
}
$("#login").onsubmit=async e=>{e.preventDefault();$("#lerr").textContent="";try{await api.login($("#em").value.trim(),$("#pw").value);$("#pw").value="";await start();if($("#app").hidden){api.logout();$("#lerr").textContent=t("ئەڤ هژمارە نە یا سەرتراشیە.")}}catch(x){$("#lerr").textContent=errText(x)}};
$("#nav").onclick=e=>{const t=e.target.closest("[data-tab]")?.dataset.tab;if(t){tab=t;scrollTo(0,0);act(async()=>{})}};
const flow=makeFlow($("#flow"),{admin:true,onExit:()=>closeFlow(),onDone:b=>{day=b.day;month=day.slice(0,7);tab="day";closeFlow();toast(t("ژڤان هاتە زێدەكرن"))}});
async function openFlow(){try{D=await api.pub(true);await flow.load(D);flow.open({day})}catch(e){return toast(errText(e))}$("#app").hidden=true;$("#flow").hidden=false}
function closeFlow(){$("#flow").hidden=true;$("#app").hidden=false;scrollTo(0,0);act(async()=>{})}
window.rerender=()=>{if(!$("#flow").hidden)flow.draw();if(D)render()};

async function render(){
  D=await api.pub(true);useHours(D.hours);
  $("#nav").innerHTML=Object.entries(TABS).map(([k,[x,p]])=>`<button role="tab" data-tab="${k}" aria-selected="${tab===k}">${svg(p)}<span>${t(x)}</span></button>`).join("");
  const html=await({day:vDay,stats:vStats,services:vServices,hours:vHours,settings:vSettings})[tab]();
  const top=tab==="day"?await nextUp():"";
  $("#ahead").innerHTML=`<div class="adh"><img class="logo" src="logo.svg" alt="Mohammed Barbershop">${langSwitch()}</div><h1 class="ttl">${tab==="day"?longDay(today()):t(TABS[tab][0])}</h1>`;
  main.innerHTML=top+html;
}
let nextB=null;
async function nextUp(){
  const m=nowMin(),b=nextB=(await api.bookings(today(),today())).find(b=>real(b)&&b.status==="booked"&&b.start_min+b.dur_min>m);
  if(!b)return `<div class="nx none">${t("ئەڤرۆ چ كڕیارێن دی نینن")}</div>`;const w=b.start_min-m;
  return `<section>${sh(t(w<=0?"كڕیارێ نوكە":"كڕیارێ بهێت"),`${w<=0?t("نوكە"):`${t("پشتی")} ${w>=60?n(Math.floor(w/60)+":"+String(w%60).padStart(2,"0"))+" "+t("دەمژمێر"):mins(w)}`}`)}<div class="nx">
  <div class="who">${ART.icon(D.services.find(s=>s.id==b.service_ids?.[0])?.icon)}<div class="g"><b>${esc(b.customer)}</b><small>${esc(svcNames(b,D))}</small></div><strong>${time(b.start_min)}</strong></div>
  <div class="two"><button class="btn sm wht" data-nst="done">${t("هات")}</button><button class="btn sm gl" data-nst="noshow">${t("نەهات")}</button></div></div></section>`;
}

async function vDay(){
  const a=month+"-01",z=addDays(shiftMonth(month,1)+"-01",-1);
  B=await api.bookings(day<a?day:a,day>z?day:z);
  const l=B.filter(b=>b.day===day),c=l.filter(real),off=isOff(day),h=hoursOf(day),fr=openRanges(day,D,l);
  const small=Math.min(...D.services.filter(s=>s.active).map(s=>s.dur_min),30),full=d=>!openRanges(d,D,B).some(([a,b])=>b-a>=small),lo=addDays(today(),-365),hi=addDays(today(),60),info=d=>{const k=B.filter(b=>b.day===d&&real(b)).length;return{c:isOff(d)?"off":d<today()?"x":full(d)?"full":"ok",s:k?n(k)+" "+t("كەس"):"",l:(isOff(d)?t("بێهنڤەدان")+"، ":"")+k+" "+t("كەس")}},cal=calendar(month,day,lo,hi,info);
  const w0=addDays(today(),-((dow(today())+1)%7)),from=per==="day"?today():per==="week"?w0:today().slice(0,8)+"01",S=await api.bookings(from,today()),ok=S.filter(came),wait=S.filter(b=>b.day===today()&&real(b)&&b.status==="booked"&&!came(b)).length;
  const sumCard=`<section>${sh(t("كار و پارە"))}<div class="card sumc"><div class="seg three">${[["day","ئەڤرۆ"],["week","ئەڤ حەفتیە"],["month","ئەڤ هەیڤە"]].map(([k,x])=>`<button data-per="${k}" aria-pressed="${per===k}">${t(x)}</button>`).join("")}</div>
  <dl><dt>${t("كڕیارێن هاتین")}</dt><dd>${n(ok.length)}</dd><dt>${t("دەمێ شولی")}</dt><dd>${hmin(ok.reduce((a,b)=>a+b.dur_min,0))} ${t("دەمژمێر")}</dd><dt>${t("پارێ هاتی")}</dt><dd class="xl">${money(sum(ok))}</dd></dl>${wait?`<p class="mute">${n(wait)} ${t("كڕیار ئەڤرۆ هێشتا ل ڕێكێ نە")}</p>`:""}</div>`;
  const m=nowMin(),nl=`<div class="nowl"><b>${time(m)}</b><i></i></div>`;let shown=day!==today();
  const rows=dayBlocks(day,D,l).map(z=>{let pre="";if(!shown&&z.b>m){shown=true;pre=nl}
    return pre+(z.k==="free"?`<button class="blk open" data-add><b>${range(z.a,z.b)}</b><span>${t("ڤالا")}، ${mins(z.b-z.a)}</span>${I.plus}</button>`:z.k==="rest"?`<div class="blk busy"><b>${range(z.a,z.b)}</b><span>${t("بێهنڤەدان")}</span></div>`:card(z.x))}).join("");
  return sumCard+`</section><section>${sh(t("كالێندەر"))}${cal}</section><section class="flds">${sh(longDay(day),`${n(c.length)} ${t("كەس")}، ${money(sum(c.filter(b=>b.status!=="noshow")))}`)}<button class="btn" data-add>${I.plus}${t("ژڤانەكی زێدە بكە")}</button>
  <button class="dayb" data-dayedit><span class="g"><b>${off?t("ئەز ل ڤێ ڕۆژێ كار ناكەم"):`${t("بەردەستم")} ${range(h.open_min,h.close_min)}`}</b><small>${t("دەمێن ڤێ ڕۆژێ بگوهۆڕە")}</small></span>${I.next}</button>
  <div class="blks">${rows||`<p>${off?t("ئەڤ ڕۆژە یا گرتیە."):t("چ ژڤان نینن.")}</p>`}</div></section>
${"Notification"in window&&Notification.permission==="default"&&!DEMO?`<button class="btn soft sm" data-bell>${t("ئاگەهداریێن موبایلێ ڤەكە")}</button>`:""}`;
}
function card(b){
  const r=`<b>${range(b.start_min,b.start_min+b.dur_min)}</b>`;
  if(!real(b))return `<button class="blk busy" data-b="${b.id}">${r}<span>${esc(b.customer||t("دەمێ گرتی"))}</span></button>`;
  return `<button class="blk man ${b.status}" data-b="${b.id}">${r}<strong>${esc(b.customer)}</strong><span>${esc(svcNames(b,D))}</span><em>${b.status==="booked"?money(b.price):`<i class="tag ${b.status}">${b.status==="done"?t("هات"):t("نەهات")}</i>`}</em></button>`;
}
function openBooking(b){
  const st=(s,t,c)=>`<button class="btn sm ${c}" data-st="${s}" data-id="${b.id}">${t}</button>`;
  sheet(`<div class="stack"><div><h2>${esc(b.customer||t("دەمێ گرتی"))}</h2><p class="mute">${real(b)?esc(svcNames(b,D))+"، "+money(b.price)+"<br>":""}${longDay(b.day)}، ${range(b.start_min,b.start_min+b.dur_min)}</p></div>
  ${b.phone?`<div class="two"><a class="btn soft sm" href="tel:${esc(b.phone)}">${I.tel}${n(b.phone)}</a><a class="btn soft sm" href="https://wa.me/${esc(intl(b.phone))}" target="_blank" rel="noopener">${I.chat}(WhatsApp)</a></div>`:""}
  ${real(b)?(b.status==="booked"?`<div class="two">${st("done",t("هات"),"")}${st("noshow",t("نەهات"),"soft")}</div>`:st("booked",t("ڤەگەڕینە چاڤەڕێ"),"soft")):""}${st("cancelled",real(b)?t("ژڤانی هەلوەشینە"):t("ڤی دەمی ڤەكە"),"red")}</div>`);
}

async function vStats(){
  const from=addDays(today(),1-span),L=(await api.bookings(from,today())).filter(real),l=L.filter(b=>b.status!=="noshow"),ok=L.filter(came),ns=L.filter(b=>b.status==="noshow").length;
  const group=f=>l.reduce((a,b)=>(a[f(b)]=(a[f(b)]||0)+1,a),{});
  const bars=(t,e)=>{const m=Math.max(1,...e.map(x=>x[1]));return `<div class="card"><h2>${t}</h2><div class="bars">${e.map(([k,v])=>`<div><span>${k}</span><i style="--v:${v/m}">${n(v)}</i></div>`).join("")}</div></div>`};
  const byDay=group(b=>b.day),byDow=group(b=>dow(b.day)),byHr=group(b=>Math.floor(b.start_min/60)),byS=l.flatMap(b=>b.service_ids?.length?b.service_ids.map(i=>D.services.find(s=>s.id==i)):[]).filter(Boolean).reduce((a,s)=>(a[inLang(s)]=(a[inLang(s)]||0)+1,a),{});
  const op=D.hours.filter(h=>!h.closed),a=Math.floor(Math.min(...op.map(h=>h.open_min))/60),z=Math.ceil(Math.max(...op.map(h=>h.close_min))/60);
  const hrs=op.length?Array.from({length:z-a},(_,i)=>[a+i,byHr[a+i]||0]):[],quiet=[...hrs].sort((x,y)=>x[1]-y[1]).slice(0,3).sort((x,y)=>x[0]-y[0]);
  return `<div class="seg">${[7,30].map(k=>`<button data-span="${k}" aria-pressed="${span===k}">${n(k)} ${t("ڕۆژێن بۆری")}</button>`).join("")}</div>
  <div class="card figs"><div>${t("كڕیار")}<b>${n(ok.length)}</b></div><div>${t("نەهاتین")}<b>${n(ns)}</b></div><div>${t("داهات")}<b>${money(sum(ok))}</b></div></div>
  <div class="card"><p class="mute">${t("دەمێن هەرە ڤالا")}</p><h2>${quiet.map(([k])=>time(k*60)).join("، ")}</h2></div>
  ${bars(span===7?t("كڕیار ل هەر ڕۆژەكێ"):t("كڕیار ل دویڤ ڕۆژێن حەفتیێ"),span===7?Array.from({length:7},(_,i)=>addDays(from,i)).map(d=>[(d===today()?t("ئەڤرۆ"):dn(dow(d)))+" "+n(dm(d)),byDay[d]||0]):WEEK.map(k=>[dn(k),byDow[k]||0]))}
  ${bars(t("كڕیار ل دویڤ دەمژمێرێ"),hrs.map(([k,v])=>[time(k*60),v]))}${bars(t("كڕیار ل دویڤ خزمەتێ"),Object.entries(byS).sort((x,y)=>y[1]-x[1]).map(([k,v])=>[esc(k),v]))}`;
}

const vServices=()=>`<button class="btn" data-addsvc>${I.plus}${t("خزمەتەكێ زێدە بكە")}</button><ul class="list">${[...D.services].sort((a,b)=>a.sort-b.sort).map(s=>`<li><button data-svc="${s.id}">${ART.icon(s.icon)}<span class="g"><b>${esc(inLang(s))}</b><small>${t(CATS[s.category||"main"])}، ${mins(s.dur_min)}${s.active?"":"، "+t("ڤەشارتی")}</small></span><span class="v">${money(s.price)}</span>${I.next}</button></li>`).join("")||`<li><div>${t("ب دوگما (+) خزمەتا ئێكێ زێدە بكە.")}</div></li>`}</ul>`;
function editService(s){
  sheet(`<form><h2>${s.id?t("گوهۆڕینا خزمەتێ"):t("خزمەتەكا نوی")}</h2>${field("name",t("ناڤ ب كوردی"),s.name,'required maxlength="80"')}${field("name_ar",t("ناڤ ب عەرەبی"),s.name_ar,'maxlength="80"')}<fieldset class="pics"><legend>${t("وێنە")}</legend>${ART.keys.map((k,i)=>`<label><input type="radio" name="icon" value="${k}" aria-label="${k}" ${k===(s.icon||"cut")?"checked":""}>${ART.icon(k)}</label>`).join("")}</fieldset><div class="two"><label class="field">${t("بەش")}<select name="category">${Object.entries(CATS).map(([k,v])=>`<option value="${k}" ${k===(s.category||"main")?"selected":""}>${t(v)}</option>`).join("")}</select></label>${field("price",t("بها (د.ع)"),s.price,'type="number" inputmode="numeric" min="0" required dir="ltr"')}${field("dur",t("دەم (خولەك)"),s.dur_min??30,'type="number" inputmode="numeric" min="15" step="15" max="480" required dir="ltr"')}</div>
  <label class="swl">${t("ب تنێ بهێتە گرتن")}<input class="sw" type="checkbox" name="solo" ${s.solo?"checked":""}></label><label class="swl">${t("بۆ كڕیاران دیار بیت")}<input class="sw" type="checkbox" name="active" ${s.active===false?"":"checked"}></label><button class="btn">${t("پاشەكەفت بكە")}</button>${s.id?`<button type="button" class="btn red" data-del="${s.id}">${t("خزمەتێ ژێ ببە")}</button>`:""}</form>`,
  async f=>{if(await act(()=>api.saveService({...(s.id?{id:s.id}:{sort:D.services.length}),name:f.name.value.trim(),price:+f.price.value,dur_min:+f.dur.value,name_ar:f.name_ar.value.trim(),icon:f.icon.value,category:f.category.value,solo:f.solo.checked,active:f.active.checked}),t("هاتە پاشەكەفتكرن")))dlg.close()});
}

const vHours=()=>`<ul class="list">${WEEK.map(k=>{const h=D.hours.find(x=>x.dow===k);return `<li><div><button class="g" data-h="${k}" style="text-align:start"><b>${dn(k)}</b><small>${h.closed?t("بێهنڤەدان"):time(h.open_min)+" "+t("هەتا")+" "+time(h.close_min)}</small></button><input class="sw" type="checkbox" data-on="${k}" aria-label="${dn(k)}" ${h.closed?"":"checked"}></div></li>`}).join("")}</ul><p class="mute" style="padding-inline:.3rem">${t("بۆ گوهۆڕینا دەمی، ل سەر ناڤێ ڕۆژێ كلیك بكە. بۆ گرتنا ڕۆژەكێ بتنێ، كالێندەرێ ب كار بینە.")}</p>`;
function editHours(k){
  const h=D.hours.find(x=>x.dow===k),tf=(nm,l,v,r)=>field(nm,l,toInput(v),`type="time" ${r?"required":""}`);
  sheet(`<form><h2>${dn(k)}</h2><div class="two">${tf("o",t("ڤەكرن"),h.open_min,1)}${tf("c",t("گرتن"),h.close_min,1)}${tf("bs",t("بێهنڤەدان ژ"),h.break_start)}${tf("be",t("هەتا"),h.break_end)}</div><label class="swl">${t("بۆ هەمی ڕۆژێن كاری")}<input class="sw" type="checkbox" name="all"></label><button class="btn">${t("پاشەكەفت بكە")}</button></form>`,async f=>{
    const g=x=>fromInput(f[x].value),r={open_min:g("o"),close_min:g("c")||1440,break_start:g("bs"),break_end:g("be")};
    if(r.close_min<=r.open_min)return toast(t("دەمێ گرتنێ دڤێت پشتی یێ ڤەكرنێ بیت."));
    if((r.break_start==null)!==(r.break_end==null)||r.break_start!=null&&r.break_end<=r.break_start)return toast(t("دەمێ بێهنڤەدانێ یێ دروست نینە."));
    if(await act(()=>api.saveHours(f.all.checked?D.hours.filter(x=>!x.closed||x.dow===k).map(x=>({dow:x.dow,closed:x.dow===k?false:x.closed,...r})):[{dow:k,closed:false,...r}]),t("دەم هاتنە پاشەكەفتكرن")))dlg.close()});
}

async function vSettings(){
  const s=D.settings,tl=await api.telegram()||{};
  return `<form id="fSet" class="card stack"><h2>${t("سەرتراشخانە")}</h2>${field("name",t("ناڤ ب كوردی"),s.name,'required maxlength="80"')}${field("name_ar",t("ناڤ ب عەرەبی"),s.name_ar,'maxlength="80"')}${field("tagline",t("ڕستا ب كوردی"),s.tagline,'maxlength="160"')}${field("tagline_ar",t("ڕستا ب عەرەبی"),s.tagline_ar,'maxlength="160"')}${field("phone",t("ژمارا موبایلێ"),s.phone,'type="tel" dir="ltr"')}${field("map_url",t("لینكێ (Google Maps)"),s.map_url,'type="url" pattern="https://.*" dir="ltr"')}${field("ig","(Instagram)",s.instagram_url,'type="url" pattern="https://.*" dir="ltr"')}
  <div class="two"><label class="field">${t("ناڤبەرا دەمان")}<select name="step">${[15,30,60].map(v=>`<option value="${v}" ${v===s.step_min?"selected":""}>${v} ${t("خولەك")}</option>`).join("")}</select></label>${field("hor",t("چەند ڕۆژ بهێنە گرتن"),s.horizon_days,'type="number" inputmode="numeric" min="1" max="14" required dir="ltr"')}</div><button class="btn">${t("پاشەكەفت بكە")}</button></form>
  <form id="fTg" class="card stack"><h2>${t("ئاگەهداری ب (Telegram)")}</h2><ol class="how"><li>${t("د (Telegram) دا (@BotFather) ڤەكە، (/newbot) بنڤیسە و ناڤێ سەرتراشخانێ بدێ.")}</li><li>${t("(Token)ێ ل ڤێرێ دانە.")}</li><li>${t("(bot)ێ خۆ ڤەكە و (Start) بكە، پاشی «هژمارا من ببینە».")}</li></ol>
  ${field("token","(Bot token)",tl.token,'type="password" dir="ltr" autocomplete="off"')}${field("chat_id","(Chat ID)",tl.chat_id,'dir="ltr"')}<button type="button" class="btn soft" data-tgfind>${t("هژمارا من ببینە")}</button><button class="btn">${t("پاشەكەفت بكە و تاقی بكە")}</button></form>
  <div class="two"><a class="btn soft sm" href="index.html">${t("پەرێ كڕیاران")}</a><button class="btn red sm" id="out">${t("دەركەڤە")}</button></div>`;
}
const tgToken=v=>(v.match(/\d{6,}:[\w-]{30,}/)||[""])[0];
const TGERR=e=>t({format:"(Token) یێ دروست نینە. نموونە: 123456789:ABC... هەمیێ كۆپی بكە.",401:"(Telegram) ڤی (Token)ی ناناسیت. وێ ژ (BotFather) دوبارە كۆپی بكە.",404:"(Telegram) ڤی (Token)ی ناناسیت. وێ ژ (BotFather) دوبارە كۆپی بكە.",400:"(Chat ID) خەلەتە. ل (bot)ێ خۆ (Start) بكە، پاشی «هژمارا من ببینە».",403:"(bot) نەشێت نامەیێ بۆ تە بهنێریت. ڤەكە و (Start) بكە.",409:"ئەڤ (bot)ە ل جهەكێ دی كار دكەت. ئێكێ نوی چێكە.",login:"دوبارە بچە ژوور، پاشی هەول بدە."}[e?.message]||ERR.net);
const tg=async(token,method,b)=>{if(!token)throw Error("format");let r;try{r=await(await fetch("/api/telegram",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+await api.token?.()},body:JSON.stringify({token,method,...b})})).json()}catch{throw Error("net")}if(!r.ok)throw Error(r.code);return r.result};


// دەمێن ئێك ڕۆژێ: كار دكەم یان نە، ژ كەنگی هەتا كەنگی، و كیژ دەم نەشێم
function editDay(){
  const w=hoursOf(day)||{open_min:600,close_min:1320},l=B.filter(b=>b.day===day),bk=l.filter(real),bad=new Set();
  let on=!isOff(day),o=w.open_min,c=w.close_min;const hit=(m,x)=>x.start_min<m+30&&m<x.start_min+x.dur_min;
  for(let m=0;m<1440;m+=30)if(l.some(x=>!real(x)&&hit(m,x)))bad.add(m);
  const first=m=>Math.floor(m/30)*30;
  const draw=()=>{const chips=[];for(let m=first(o);m<c;m+=30){const k=bk.some(x=>hit(m,x));chips.push(`<button type="button" data-h30="${m}" aria-pressed="${!k&&bad.has(m)}" ${k?"disabled":""}>${time(m)}${k?`<small>${t("گرتی")}</small>`:""}</button>`)}
    dlg.innerHTML=`<form><div><h2>${t("دەمێن ڤێ ڕۆژێ")}</h2><p class="mute">${longDay(day)}</p></div><label class="swl">${t("ئەز ل ڤێ ڕۆژێ كار دكەم")}<input class="sw" type="checkbox" name="on" ${on?"checked":""}></label>
    ${on?`<div class="two">${field("o",t("بەردەستم ژ"),toInput(o),'type="time" required')}${field("c",t("هەتا"),toInput(c),'type="time" required')}</div><div><b>${t("كیژ دەم تو نەشێی كار بكەی؟")}</b><p class="mute">${t("كلیك ل وان دەمان بكە؛ دێ سۆر بن و كڕیار نەشێن بگرن.")}</p></div><div class="h30">${chips.join("")}</div>`:""}
    <button class="btn">${t("پاشەكەفت بكە")}</button></form>`;
    const f=$("form",dlg);f.on.onchange=()=>{on=f.on.checked;draw()};
    for(const k of["o","c"])if(f[k])f[k].onchange=()=>{const a=fromInput(f.o.value),b=fromInput(f.c.value)||1440;if(a!=null&&b>a){o=a;c=b;draw()}};
    $$("[data-h30]",dlg).forEach(b=>b.onclick=()=>{const m=+b.dataset.h30;bad.has(m)?bad.delete(m):bad.add(m);b.setAttribute("aria-pressed",bad.has(m))});
    f.onsubmit=async e=>{e.preventDefault();
      if(on){o=fromInput(f.o.value);c=fromInput(f.c.value)||1440;if(o==null||c<=o)return toast(t("دەمێ گرتنێ دڤێت پشتی یێ ڤەكرنێ بیت."))}
      else if(bk.some(x=>x.status==="booked")&&!await ask(t("ل ڤێ ڕۆژێ ژڤان هەنە و دێ مینن. ڕۆژێ بگرم؟"),t("بگرە")))return;
      const wk=D.hours.find(x=>x.dow===dow(day)),same=wk&&!wk.closed&&wk.open_min===o&&wk.close_min===c,runs=[];
      if(on)for(let m=first(o);m<c;m+=30)if(bad.has(m)&&!bk.some(x=>hit(m,x))){const a=Math.max(m,o),z=Math.min(m+30,c),p=runs.at(-1);if(p&&p[1]===a)p[1]=z;else runs.push([a,z])}
      if(await act(async()=>{await api.setOff(day,!on);if(on){await api.setDay(day,same?null:{open_min:o,close_min:c});await api.setBlocks(day,runs)}},t("هاتە پاشەكەفتكرن")))dlg.close()}};
  draw();dlg.showModal();
}
dlg.addEventListener("click",async e=>{
  if(e.target===dlg)return dlg.close();const d=e.target.closest("button")?.dataset;if(!d)return;
  if(d.st){if(d.st==="cancelled"&&!await ask(t("پشتڕاستی؟ دەم دێ بۆ كڕیارێن دی ڤەبیت."),t("بەلێ")))return;if(await act(()=>api.status(d.id,d.st)))dlg.close()}
  else if(d.del&&await ask(t("ڤێ خزمەتێ ژێ ببەم؟"),t("ژێ ببە"))&&await act(()=>api.delService(+d.del),t("خزمەت هاتە ژێبرن")))dlg.close();
});
main.onclick=async e=>{
  const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(d.nst)act(()=>api.status(nextB.id,d.nst));else if(d.per){per=d.per;act(async()=>{})}else if("add"in d)openFlow();else if("addsvc"in d)editService({});
  else if(d.day){day=d.day;act(async()=>{})}
  else if(d.mon){month=shiftMonth(month,+d.mon);act(async()=>{})}
  else if(d.b)openBooking(B.find(x=>x.id===d.b));
  else if("dayedit"in d)editDay();
  else if(d.span){span=+d.span;act(async()=>{})}
  else if(d.svc)editService(D.services.find(s=>s.id==d.svc));
  else if(d.h)editHours(+d.h);
  else if("bell"in d){await Notification.requestPermission();render()}
  else if(b.id==="out"){api.logout();if(DEMO)location.href="index.html";else start()}
  else if("tgfind"in d){const f=$("#fTg").elements,k=tgToken(f.token.value);try{const u=await tg(k,"getUpdates"),c=[...u].reverse().map(x=>x.message?.chat).find(Boolean);f.token.value=k;if(!c)return toast(t("هێشتا چ نامە نینن. (bot)ێ خۆ ڤەكە و (Start) بكە، پاشی دوبارە هەول بدە."));f.chat_id.value=c.id;toast(t("هاتە دیتن")+": "+esc(c.first_name||c.title||c.id))}catch(e){toast(TGERR(e))}}
};
main.onchange=e=>{const k=e.target.dataset.on;if(k!=null){const h=D.hours.find(x=>x.dow==k);act(()=>api.saveHours([{...h,closed:!e.target.checked}]))}};
main.onsubmit=e=>{
  e.preventDefault();const f=e.target.elements;
  if(e.target.id==="fSet")act(()=>api.saveSettings({name:f.name.value.trim(),tagline:f.tagline.value.trim(),name_ar:f.name_ar.value.trim(),tagline_ar:f.tagline_ar.value.trim(),phone:f.phone.value.trim(),map_url:f.map_url.value.trim(),instagram_url:f.ig.value.trim(),step_min:+f.step.value,horizon_days:+f.hor.value}),t("هاتە پاشەكەفتكرن"));
  else{const v={token:tgToken(f.token.value),chat_id:f.chat_id.value.trim()};if(f.token.value.trim()&&!v.token)return toast(TGERR(Error("format")));
    let bad;act(async()=>{await api.saveTelegram(v);if(v.token&&v.chat_id)try{await tg(v.token,"sendMessage",{chat_id:v.chat_id,text:"✅ "+D.settings.name})}catch(e){bad=e}}).then(ok=>ok&&toast(bad?TGERR(bad):v.token&&v.chat_id?t("نامەیا تاقیكرنێ هاتە هنارتن. (Telegram) ببینە."):t("هاتە پاشەكەفتكرن")))}
};

let ac;addEventListener("pointerdown",()=>{ac??=new AudioContext()},{once:true});
function beep(){if(!ac)return;[660,880].forEach((q,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.18;o.frequency.value=q;g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.3)})}
setInterval(async()=>{if($("#app").hidden)return;try{
  const l=(await api.fresh(seen)).filter(b=>!told.has(b.id));if(!l.length)return;
  l.forEach(b=>told.add(b.id));const b=l.at(-1);seen=b.created_at;beep();
  toast(`<b>${t("ژڤانەكێ نوی")}: ${esc(b.customer)}</b><br>${esc(svcNames(b,D))}، ${dayName(b.day)} ${time(b.start_min)}`,()=>{tab="day";day=b.day;month=day.slice(0,7);render()});
  if("Notification"in window&&Notification.permission==="granted")try{new Notification(t("ژڤانەكێ نوی")+": "+b.customer,{body:`${b.service_name}، ${dayName(b.day)} ${hm(b.start_min)}`,icon:"icon.svg"})}catch{}
  if(tab==="day"&&!dlg.open)render()}catch{}},DEMO?3000:15000);
applyLang();
start().catch(e=>{console.error(e);toast(ERR.net)});

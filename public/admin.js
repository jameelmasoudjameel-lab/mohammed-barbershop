"use strict";
let D,tab="day",day=today(),month=today().slice(0,7),B=[],span=7,seen=new Date().toISOString(),told=new Set();
const main=$("#main"),dlg=$("#dlg");
const TABS={day:["ژڤان",'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>'],stats:["ئامار",'<path d="M5 20v-7M12 20V5M19 20v-10"/>'],services:["خزمەت",'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.500 8 20 19M8.500 16 20 5"/>'],site:["سایت",'<rect x="6" y="3" width="12" height="18" rx="3"/><path d="M6 15l3.500-3 3 2.500 2-1.500 3.500 3M10 6h4"/>'],settings:["ڕێكخستن",'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>']};
$("#demo").hidden=!DEMO;
let per="day",calOpen=false,anim=true,SD=null;
const V2=()=>D.settings.content!=null;
const real=b=>b.source!=="block", sum=l=>l.reduce((a,b)=>a+(b.price||0),0);
const came=b=>real(b)&&(b.status==="done"||b.status==="booked"&&(b.day<today()||b.day===today()&&b.start_min+b.dur_min<=nowMin()));
const hmin=m=>n(Math.floor(m/60)+":"+String(m%60).padStart(2,"0"));
const hoursOf=d=>hoursFor(D,d), isOff=d=>{const h=hoursOf(d);return !h||h.closed||D.off.includes(d)};
async function act(f,ok){try{await f();if(ok)toast(ok);await render();return true}catch(e){console.error(e);if(e.message==="session")return start();toast(e.message==="taken"?t("ئەڤ دەمە د گەل ژڤانەكێ دی تێكەل دبیت."):errText(e));return false}}
const sheet=(html,submit)=>{dlg.innerHTML=html;if(!dlg.open)dlg.showModal();const f=$("form",dlg);if(f)f.onsubmit=e=>{e.preventDefault();submit(f.elements)}};
const field=(k,l,v,x="")=>`<label class="field">${l}<input name="${k}" value="${esc(v)}" ${x}></label>`;

async function start(){
  try{$("#em").value||=localStorage.getItem("barber-email")||""}catch{}
  const ok=await api.signedIn().catch(()=>false);
  $("#login").hidden=ok;$("#app").hidden=!ok;if(!ok)return;
  await render();
}
$("#login").onsubmit=async e=>{e.preventDefault();$("#lerr").textContent="";try{try{localStorage.setItem("barber-email",$("#em").value.trim())}catch{}await api.login($("#em").value.trim(),$("#pw").value);$("#pw").value="";await start();if($("#app").hidden){api.logout();$("#lerr").textContent=t("ئەڤ هژمارە نە یا سەرتراشیە.")}}catch(x){$("#lerr").textContent=errText(x)}};
$("#nav").onclick=e=>{const t=e.target.closest("[data-tab]")?.dataset.tab;if(t){tab=t;anim=true;SD=null;scrollTo(0,0);act(async()=>{})}};
const flow=makeFlow($("#flow"),{admin:true,onExit:()=>closeFlow(),onDone:b=>{day=b.day;month=day.slice(0,7);tab="day";closeFlow();toast(t("ژڤان هاتە زێدەكرن"))}});
async function openFlow(at){try{D=await api.pub(true);await flow.load(D);flow.open({day,at})}catch(e){return toast(errText(e))}$("#app").hidden=true;$("#flow").hidden=false}
function closeFlow(){$("#flow").hidden=true;$("#app").hidden=false;scrollTo(0,0);act(async()=>{})}
window.rerender=()=>{if(!$("#flow").hidden)flow.draw();if(D)render()};

async function render(){
  D=await api.pub(true);useHours(D.hours);setContent(D.settings);
  $("#nav").innerHTML=Object.entries(TABS).map(([k,[x,p]])=>`<button role="tab" data-tab="${k}" aria-selected="${tab===k}">${svg(p)}<span>${t(x)}</span></button>`).join("");
  const html=await({day:vDay,stats:vStats,services:vServices,site:vSite,settings:vSettings})[tab]();
  const top=tab==="day"?await nextUp():"";
  $("#ahead").innerHTML=`<div class="adh"><img class="logo" src="logo.svg" alt="Mohammed Barbershop">${langSwitch()}</div><h1 class="ttl">${tab==="day"?longDay(today()):t(TABS[tab][0])}</h1>`;
  main.className="page adm"+(anim?" enter":"");anim=false;main.innerHTML=top+html;$(".strip [aria-pressed=true]")?.scrollIntoView({inline:"center",block:"nearest"});
}
let nextB=null;
async function nextUp(){
  const m=nowMin(),b=nextB=(await api.bookings(today(),today())).find(b=>real(b)&&b.status==="booked"&&b.start_min+b.dur_min>m);
  if(!b)return `<div class="nx none">${t("ئەڤرۆ چ كڕیارێن دی نینن")}</div>`;const w=b.start_min-m;
  return `<section>${sh(t(w<=0?"كڕیارێ نوكە":"كڕیارێ بهێت"),`${w<=0?t("نوكە"):`${t("پشتی")} ${w>=60?n(Math.floor(w/60)+":"+String(w%60).padStart(2,"0"))+" "+t("دەمژمێر"):mins(w)}`}`)}<div class="nx">
  <div class="who">${ART.icon(D.services.find(s=>s.id==b.service_ids?.[0])?.icon)}<div class="g"><b>${esc(b.customer)}</b><small>${esc(svcNames(b,D))}</small></div><strong>${time(b.start_min)}</strong></div>
  <div class="two${b.phone?" call":""}">${b.phone?`<a class="btn sm gl" href="tel:${esc(b.phone)}" aria-label="${t("زەنگ لێ بدە")}">${I.tel}</a>`:""}<button class="btn sm wht" data-nst="done">${t("هات")}</button><button class="btn sm gl" data-nst="noshow">${t("نەهات")}</button></div></div></section>`;
}

async function vDay(){
  const a=month+"-01",z=addDays(shiftMonth(month,1)+"-01",-1);
  B=await api.bookings(day<a?day:a,day>z?day:z);
  const l=B.filter(b=>b.day===day),c=l.filter(real),off=isOff(day),h=hoursOf(day),fr=openRanges(day,D,l);
  const small=Math.min(...D.services.filter(s=>s.active).map(s=>s.dur_min),30),full=d=>!openRanges(d,D,B).some(([a,b])=>b-a>=small),lo=addDays(today(),-365),hi=addDays(today(),60),info=d=>{const k=B.filter(b=>b.day===d&&real(b)).length;return{c:isOff(d)?"off":d<today()?"x":full(d)?"full":"ok",s:k?n(k)+" "+t("كەس"):"",l:(isOff(d)?t("بێهنڤەدان")+"، ":"")+k+" "+t("كەس")}},cal=calendar(month,day,lo,hi,info);
  const w0=addDays(today(),-((dow(today())+1)%7)),from=per==="day"?today():per==="week"?w0:today().slice(0,8)+"01",S=await api.bookings(from,today()),S2=await api.bookings(today(),addDays(today(),14)),ok=S.filter(came),wait=S.filter(b=>b.day===today()&&real(b)&&b.status==="booked"&&!came(b)).length;
  const sumCard=`<section>${sh(t("كار و پارە"))}<div class="card sumc"><div class="seg three">${[["day","ئەڤرۆ"],["week","ئەڤ حەفتیە"],["month","ئەڤ هەیڤە"]].map(([k,x])=>`<button data-per="${k}" aria-pressed="${per===k}">${t(x)}</button>`).join("")}</div>
  <dl><dt>${t("كڕیارێن هاتین")}</dt><dd>${n(ok.length)}</dd><dt>${t("دەمێ شولی")}</dt><dd>${hmin(ok.reduce((a,b)=>a+b.dur_min,0))} ${t("دەمژمێر")}</dd><dt>${t("پارێ هاتی")}</dt><dd class="xl">${money(sum(ok))}</dd></dl>${wait?`<p class="mute">${n(wait)} ${t("كڕیار ئەڤرۆ هێشتا ل ڕێكێ نە")}</p>`:""}</div>`;
  const m=nowMin(),nl=`<div class="nowl"><b>${time(m)}</b><i></i></div>`;let shown=day!==today();
  const rows=dayBlocks(day,D,l).map(z=>{let pre="";if(!shown&&z.b>m){shown=true;pre=nl}
    return pre+(z.k==="free"?`<button class="blk open" data-add data-at="${Math.ceil(z.a/15)*15}"><b>${range(z.a,z.b)}</b><span>${t("ڤالا")}، ${mins(z.b-z.a)}</span>${I.plus}</button>`:z.k==="rest"?`<div class="blk busy"><b>${range(z.a,z.b)}</b><span>${t("بێهنڤەدان")}</span></div>`:card(z.x))}).join("");
  const strip=`<div class="strip">${Array.from({length:15},(_,i)=>addDays(today(),i)).concat(day>addDays(today(),14)||day<today()?[day]:[]).sort().map(d=>{const q=isOff(d),k=S2.filter(b=>b.day===d&&real(b)).length;return `<button data-day="${d}" class="${q?"off":""}" aria-pressed="${d===day}"><small>${d===today()?t("ئەڤرۆ"):dn(dow(d))}</small><b>${n(+d.slice(8))}</b><i>${q?t("بێهنڤەدان"):k?`${n(k)} ${t("كەس")}`:"-"}</i></button>`}).join("")}</div>`;
  const X=V2()?await api.cancelled(new Date(Date.now()-2*864e5).toISOString()):[];
  CX=X;return `<div class="two acts"><button class="btn red2" data-add>${I.plus}${t("ژڤانەكی بگرە")}</button><button class="btn wht" data-dayedit>${I.clock}${t("دەمێن ڤێ ڕۆژێ")}</button></div>
  <section>${sh(`${longDay(day)}`,`<button class="calb" data-cal aria-expanded="${calOpen}" aria-label="${t(calOpen?"كالێندەرێ بگرە":"كالێندەر ڤەكە")}">${I.cal}</button>`)}${calOpen?cal:strip}</section>
  <section class="flds"><div class="dsum"><span>${off?t("ئەز ل ڤێ ڕۆژێ كار ناكەم"):`${t("بەردەستم")} ${range(h.open_min,h.close_min)}`}</span><span>${n(c.length)} ${t("كەس")}، ${money(sum(c.filter(b=>b.status!=="noshow")))}</span></div>
  <div class="blks">${rows||`<p>${off?t("ئەڤ ڕۆژە یا گرتیە."):t("چ ژڤان نینن.")}</p>`}</div></section>
  ${X.length?`<section>${sh(t("هەلوەشاندی"),n(X.length))}<div class="blks">${X.map(b=>`<button class="ap gone" data-cxl="${b.id}"><span class="apt">${time(b.start_min)}<small>${dayName(b.day)}</small></span><span class="g"><b>${esc(b.customer)}</b><small>${esc(b.note)}</small></span></button>`).join("")}</div></section>`:""}
  ${sumCard}
${"Notification"in window&&Notification.permission==="default"&&!DEMO?`<button class="btn soft sm" data-bell>${t("ئاگەهداریێن موبایلێ ڤەكە")}</button>`:""}`;
}
let CX=[];
function card(b){
  if(!real(b))return `<button class="blk busy" data-b="${b.id}"><b>${range(b.start_min,b.start_min+b.dur_min)}</b><span>${esc(b.customer||t("دەمێ گرتی"))}</span></button>`;
  const begun=b.day<today()||b.day===today()&&b.start_min<=nowMin(),st=(s,x,c)=>`<button class="${c}" data-st="${s}" data-id="${b.id}">${x}</button>`;
  return `<article class="ap ${b.status}"><button class="apm" data-b="${b.id}"><span class="apt">${time(b.start_min)}<small>${n(hm(b.start_min+b.dur_min))}</small></span>${ART.icon(D.services.find(s=>s.id==b.service_ids?.[0])?.icon)}<span class="g"><b>${esc(b.customer)}</b><small>${esc(svcNames(b,D))}</small></span>${b.status==="booked"?money(b.price):`<i class="tag ${b.status}">${b.status==="done"?t("هات"):t("نەهات")}</i>`}</button>
  ${b.status==="booked"?`<div class="apa">${b.phone?`<a href="tel:${esc(b.phone)}">${I.tel}${t("زەنگ لێ بدە")}</a>`:""}${begun?st("done",t("هات"),"y")+st("noshow",t("نەهات"),""):st("cancelled",t("هەلوەشینە"),"r")}</div>`:""}</article>`;
}
function openBooking(b){
  const st=(s,t,c)=>`<button class="btn sm ${c}" data-st="${s}" data-id="${b.id}">${t}</button>`;
  sheet(`<div class="stack"><div><h2>${esc(b.customer||t("دەمێ گرتی"))}</h2><p class="mute">${real(b)?esc(svcNames(b,D))+"، "+money(b.price)+"<br>":""}${longDay(b.day)}، ${range(b.start_min,b.start_min+b.dur_min)}</p>${b.note?`<p class="q2">${esc(b.note)}</p>`:""}</div>
  ${b.phone?`<div class="two"><a class="btn soft sm" href="tel:${esc(b.phone)}">${I.tel}${n(b.phone)}</a><a class="btn soft sm" href="https://wa.me/${esc(intl(b.phone))}" target="_blank" rel="noopener">${I.chat}(WhatsApp)</a></div>`:""}
  ${real(b)&&b.status!=="cancelled"?(b.status==="booked"?`<div class="two">${st("done",t("هات"),"")}${st("noshow",t("نەهات"),"soft")}</div>`:st("booked",t("ڤەگەڕینە چاڤەڕێ"),"soft")):""}${b.status==="cancelled"?"":st("cancelled",real(b)?t("ژڤانی هەلوەشینە"):t("ڤی دەمی ڤەكە"),"red")}</div>`);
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

const inOrder=()=>[...D.services].sort((a,b)=>a.sort-b.sort||a.id-b.id);
const mv=(k,i,len)=>`<span class="mv"><button type="button" data-${k}="${i}" data-by="-1" aria-label="${t("بەرەڤ ژۆر")}" ${i?"":"disabled"}>${svg('<path d="m6 15 6-6 6 6"/>')}</button><button type="button" data-${k}="${i}" data-by="1" aria-label="${t("بەرەڤ ژێر")}" ${i<len-1?"":"disabled"}>${svg('<path d="m6 9 6 6 6-6"/>')}</button></span>`;
const vServices=()=>`<button class="btn" data-addsvc>${I.plus}${t("خزمەتەكێ زێدە بكە")}</button><ul class="list">${inOrder().map((s,i,l)=>`<li class="mvr"><button data-svc="${s.id}">${ART.icon(s.icon)}<span class="g"><b>${esc(inLang(s))}</b><small>${catName(cats().find(c=>c.id===catOf(s)))}، ${mins(s.dur_min)}${s.active?"":"، "+t("ڤەشارتی")}</small></span><span class="v">${money(s.price)}</span></button>${mv("ms",i,l.length)}</li>`).join("")||`<li><div>${t("ب دوگما (+) خزمەتا ئێكێ زێدە بكە.")}</div></li>`}</ul>`;
// وێنە پێشی باركرنێ دهێتە بچووككرن
async function shrink(file,max){const b=await createImageBitmap(file,{imageOrientation:"from-image"}),k=Math.min(1,max/Math.max(b.width,b.height)),c=document.createElement("canvas");c.width=b.width*k;c.height=b.height*k;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);return new Promise(r=>c.toBlob(r,"image/jpeg",.85))}
async function photo(input,max){const f=input.files[0];if(!f)return;const l=input.closest("label");l.classList.add("busyp");try{return await api.upload(await shrink(f,max))}catch(e){console.error(e);toast(t("وێنە نەهاتە باركرن. دوبارە هەول بدە."))}finally{l.classList.remove("busyp");input.value=""}}
function editService(s){
  const pic=(k,on)=>`<label><input type="radio" name="icon" value="${esc(k)}" ${on?"checked":""}>${ART.icon(k)}</label>`,cur=s.icon||"cut";
  sheet(`<form><h2>${s.id?t("گوهۆڕینا خزمەتێ"):t("خزمەتەكا نوی")}</h2>${field("name",t("ناڤ ب كوردی"),s.name,'required maxlength="80"')}${field("name_ar",t("ناڤ ب عەرەبی"),s.name_ar,'maxlength="80"')}<fieldset class="pics"><legend>${t("وێنە")}</legend>${ART.own(cur)?pic(cur,1):""}${ART.keys.map(k=>pic(k,k===cur)).join("")}${V2()?`<label class="upl" aria-label="${t("وێنەیەكێ نوی")}"><input type="file" accept="image/*" data-up>${I.plus}</label>`:""}</fieldset><label class="field">${t("بەش")}<select name="category">${cats().map(c=>`<option value="${esc(c.id)}" ${c.id===catOf(s)?"selected":""}>${catName(c)}</option>`).join("")}</select></label><div class="two">${field("price",t("بها (د.ع)"),s.price,'type="number" inputmode="numeric" min="0" required dir="ltr"')}${field("dur",t("دەم (خولەك)"),s.dur_min??30,'type="number" inputmode="numeric" min="15" step="15" max="480" required dir="ltr"')}</div>
  <label class="swl">${t("بۆ كڕیاران دیار بیت")}<input class="sw" type="checkbox" name="active" ${s.active===false?"":"checked"}></label><button class="btn">${t("پاشەكەفت بكە")}</button>${s.id?`<button type="button" class="btn red" data-del="${s.id}">${t("خزمەتێ ژێ ببە")}</button>`:""}</form>`,
  async f=>{if(await act(()=>api.saveService({...(s.id?{id:s.id}:{sort:Math.max(-1,...D.services.map(x=>x.sort))+1}),name:f.name.value.trim(),price:+f.price.value,dur_min:+f.dur.value,name_ar:f.name_ar.value.trim(),icon:f.icon.value,category:f.category.value,active:f.active.checked}),t("هاتە پاشەكەفتكرن")))dlg.close()});
  const up=$("[data-up]",dlg);if(up)up.onchange=async()=>{const u=await photo(up,900);if(u)up.parentElement.insertAdjacentHTML("beforebegin",pic(u,1))};
}

// ناڤەرۆكا سایتی: بەرگ، بەش، ڕەنگ و هەمی نڤیسین
const TEXTS=[["بەرگ",["بخێر هاتی","دەمێ ب دلێ خۆ هەلبژێرە،","كورسیا تە یا ئامادەیە.","ژڤانەكی بگرە","ژڤانەكێ دی بگرە"]],
 ["گرتنا ژڤانی",["خزمەتێن خۆ هەلبژێرە","دەمەكێ گونجای هەلبژێرە","ناڤ و ژمارا خۆ بنڤیسە","خزمەت","ڕۆژ و دەم","ناڤ و ژمارە","خزمەتەكێ هەلبژێرە","دەمەكی هەلبژێرە","بەردەوام ببە","ژڤانی بگرە","زانیاریێن تە","بەردەست","گرتی یان بێهنڤەدان","یێ تە","دەمێ پێدڤی"]],
 ["ژڤانێ گرتی",["ژڤانێ تە هاتە گرتن","ل دەمێ خۆ وەرە، جهێ تە یێ پاراستیە.","ل سەر پەرێ سەرەكی دێ بینی كا چەند مایە بۆ ژڤانێ تە.","ڤەگەڕە پەرێ سەرەكی","ژڤانێ تە","نوكە دەمێ تە یە، كەرەم كە."]],
 ["هەلوەشاندن",["هەلوەشینە","بۆچی تە ڤێت هەلوەشینی؟","ئەگەرێ خۆ بنڤیسە، دا سەرتراش بزانیت.","كارەك بۆ من چێبوو","ئەز نەساخم","دێ دەمەكێ دی گرم","ژڤانی هەلوەشینە","نەهەلوەشینە","ژڤان هاتە هەلوەشاندن","سەرتراشی ئەڤ ژڤانە هەلوەشاند."]]];
function vSite(){
  if(!V2())return `<div class="card"><p>${t("بۆ گوهۆڕینا سایتی، بەری هەر تشتی (update-2.sql) ل (Supabase) كار پێ بكە.")}</p></div>`;
  SD??=structuredClone({...CT,texts:CT.texts||{},cats:cats()});
  const tx=(k,l)=>SD.texts[k]?.[l]||"",pv=k=>`<span data-pv="${esc(k)}">${esc(tx(k,lang)||dflt(k,lang))}</span>`;
  const row=k=>`<div class="tx"><b>${esc(dflt(k,lang))}</b><label><small>${t("كوردی")}</small><input data-tx="${esc(k)}" data-l="ku" maxlength="120" placeholder="${esc(k)}" value="${esc(tx(k,"ku"))}"></label><label><small>${t("عەرەبی")}</small><input data-tx="${esc(k)}" data-l="ar" maxlength="120" placeholder="${esc(dflt(k,"ar"))}" value="${esc(tx(k,"ar"))}"></label></div>`;
  const L=TEXTS[0][1];
  return `<section>${sh(t("بەرگ"))}<div class="card stack"><div class="cover"><img src="${ART.own(SD.cover)?esc(SD.cover):"img/cover-3.jpg"}" alt=""><div><strong>${pv(L[0])}</strong>${pv(L[1])}${pv(L[2])}<i>${pv(L[3])}</i></div></div>
  <div class="two"><label class="btn soft sm file">${t("وێنەی بگوهۆڕە")}<input type="file" accept="image/*" data-cover></label><button class="btn soft sm" data-cover0 ${SD.cover?"":"disabled"}>${t("وێنێ ئێكێ")}</button></div></div></section>
  <section>${sh(t("ڕەنگ"))}<div class="card cols">${COLORS.map(c=>`<button data-col="${c}" style="--c:${c}" aria-label="${c}" aria-pressed="${(SD.color||COLORS[0])===c}">${I.ok}</button>`).join("")}</div></section>
  <section>${sh(t("بەشێن خزمەتان"))}<div class="card stack">${SD.cats.map((c,i)=>`<div class="catr"><div><input data-cat="${i}" data-l="ku" maxlength="40" aria-label="${t("ناڤ ب كوردی")}" placeholder="${t("ناڤ ب كوردی")}" value="${esc(c.ku)}"><input data-cat="${i}" data-l="ar" maxlength="40" aria-label="${t("ناڤ ب عەرەبی")}" placeholder="${t("ناڤ ب عەرەبی")}" value="${esc(c.ar||"")}"></div>${mv("mc",i,SD.cats.length)}<button class="del" data-delcat="${i}" aria-label="${t("ژێ ببە")}" ${SD.cats.length>1?"":"disabled"}>${svg('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>')}</button></div>`).join("")}<button class="btn soft sm" data-addcat>${I.plus}${t("بەشەكێ زێدە بكە")}</button></div></section>
  <section>${sh(t("نڤیسینێن سایتی"))}<p class="mute hint">${t("هەر نڤیسینەكا تە بڤێت بگوهۆڕە. ئەگەر ڤالا بیت، یا بەرێ دمینیت.")}</p>${TEXTS.map(([g,l],i)=>`<details class="card" ${i?"":"open"}><summary>${t(g)}${svg('<path d="m6 9 6 6 6-6"/>')}</summary><div class="stack">${l.map(row).join("")}</div></details>`).join("")}</section>
  <div class="cta"><button class="btn" data-savesite>${t("پاشەكەفت بكە")}</button></div>`;
}
const redraw=()=>{main.innerHTML=vSite()};
async function saveSite(){
  const texts={};for(const[k,o]of Object.entries(SD.texts)){const v={};for(const l of["ku","ar"])if(o[l]?.trim())v[l]=clean(o[l].trim());if(v.ku||v.ar)texts[k]=v}
  const c=SD.cats.map(x=>({id:x.id,ku:x.ku.trim(),ar:(x.ar||"").trim()})).filter(x=>x.ku),v={texts,cats:c,color:SD.color,cover:SD.cover};
  await act(async()=>{await api.saveSettings({content:v});SD=null},t("هاتە پاشەكەفتكرن"));
}

const vHours=()=>`<ul class="list">${WEEK.map(k=>{const h=D.hours.find(x=>x.dow===k);return `<li><div><button class="g" data-h="${k}" style="text-align:start"><b>${dn(k)}</b><small>${h.closed?t("بێهنڤەدان"):time(h.open_min)+" "+t("هەتا")+" "+time(h.close_min)}</small></button><input class="sw" type="checkbox" data-on="${k}" aria-label="${dn(k)}" ${h.closed?"":"checked"}></div></li>`}).join("")}</ul><p class="mute hint">${t("بۆ گوهۆڕینا دەمی، ل سەر ناڤێ ڕۆژێ كلیك بكە. بۆ گرتنا ڕۆژەكێ بتنێ، كالێندەرێ ب كار بینە.")}</p>`;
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
  return `<section>${sh(t("دەمێن كاری"))}${vHours()}</section><section>${sh(t("پەیوەندی و ژڤان"))}<form id="fSet" class="card stack">${field("name",t("ناڤ ب كوردی"),s.name,'required maxlength="80"')}${field("name_ar",t("ناڤ ب عەرەبی"),s.name_ar,'maxlength="80"')}${field("phone",t("ژمارا موبایلێ"),s.phone,'type="tel" dir="ltr"')}${field("map_url",t("لینكێ (Google Maps)"),s.map_url,'type="url" pattern="https://.*" dir="ltr"')}${field("ig","(Instagram)",s.instagram_url,'type="url" pattern="https://.*" dir="ltr"')}
  <div class="two"><label class="field">${t("ناڤبەرا دەمان")}<select name="step">${[15,30,60].map(v=>`<option value="${v}" ${v===s.step_min?"selected":""}>${v} ${t("خولەك")}</option>`).join("")}</select></label>${field("hor",t("چەند ڕۆژ بهێنە گرتن"),s.horizon_days,'type="number" inputmode="numeric" min="1" max="14" required dir="ltr"')}</div><button class="btn">${t("پاشەكەفت بكە")}</button></form></section>
  <section>${sh(t("ئاگەهداری ب (Telegram)"))}<form id="fTg" class="card stack"><ol class="how"><li>${t("د (Telegram) دا (@BotFather) ڤەكە، (/newbot) بنڤیسە و ناڤێ سەرتراشخانێ بدێ.")}</li><li>${t("(Token)ێ ل ڤێرێ دانە.")}</li><li>${t("(bot)ێ خۆ ڤەكە و (Start) بكە، پاشی «هژمارا من ببینە».")}</li></ol>
  ${field("token","(Bot token)",tl.token,'type="password" dir="ltr" autocomplete="off"')}${field("chat_id","(Chat ID)",tl.chat_id,'dir="ltr"')}<button type="button" class="btn soft" data-tgfind>${t("هژمارا من ببینە")}</button><button class="btn">${t("پاشەكەفت بكە و تاقی بكە")}</button></form></section>
  <div class="two"><a class="btn soft sm" href="./">${t("پەرێ كڕیاران")}</a><button class="btn red sm" id="out">${t("دەركەڤە")}</button></div>`;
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
  if(d.nst)act(()=>api.status(nextB.id,d.nst));else if(d.per){per=d.per;act(async()=>{})}else if("add"in d)openFlow(d.at?+d.at:undefined);else if("cal"in d){calOpen=!calOpen;act(async()=>{})}else if("addsvc"in d)editService({});
  else if(d.day){day=d.day;act(async()=>{})}
  else if(d.mon){month=shiftMonth(month,+d.mon);act(async()=>{})}
  else if(d.st){if(d.st==="cancelled"&&!await ask(t("پشتڕاستی؟ دەم دێ بۆ كڕیارێن دی ڤەبیت."),t("بەلێ")))return;act(()=>api.status(d.id,d.st),d.st==="cancelled"?t("ژڤان هاتە هەلوەشاندن"):"")}
  else if(d.cxl)openBooking(CX.find(x=>x.id===d.cxl));
  else if(d.ms){const l=inOrder(),i=+d.ms,[x]=l.splice(i,1);l.splice(i+ +d.by,0,x);act(async()=>{await Promise.all(l.map((s,k)=>s.sort!==k&&api.saveService({id:s.id,sort:k})))})}
  else if(d.mc){const i=+d.mc,[x]=SD.cats.splice(i,1);SD.cats.splice(i+ +d.by,0,x);redraw()}
  else if("addcat"in d){SD.cats.push({id:"c"+Date.now(),ku:"",ar:""});redraw();$$("[data-cat][data-l=ku]").at(-1).focus()}
  else if(d.delcat){if(await ask(t("ڤی بەشی ژێ ببەم؟ خزمەتێن وی دێ چنە بەشێ ئێكێ."),t("ژێ ببە"))){SD.cats.splice(+d.delcat,1);redraw()}}
  else if(d.col){SD.color=d.col;document.documentElement.style.setProperty("--red",d.col);redraw()}
  else if("cover0"in d){delete SD.cover;redraw()}
  else if("savesite"in d)saveSite();
  else if(d.b)openBooking(B.find(x=>x.id===d.b));
  else if("dayedit"in d)editDay();
  else if(d.span){span=+d.span;act(async()=>{})}
  else if(d.svc)editService(D.services.find(s=>s.id==d.svc));
  else if(d.h)editHours(+d.h);
  else if("bell"in d){await Notification.requestPermission();render()}
  else if(b.id==="out"){api.logout();if(DEMO)location.href="./";else start()}
  else if("tgfind"in d){const f=$("#fTg").elements,k=tgToken(f.token.value);try{const u=await tg(k,"getUpdates"),c=[...u].reverse().map(x=>x.message?.chat).find(Boolean);f.token.value=k;if(!c)return toast(t("هێشتا چ نامە نینن. (bot)ێ خۆ ڤەكە و (Start) بكە، پاشی دوبارە هەول بدە."));f.chat_id.value=c.id;toast(t("هاتە دیتن")+": "+esc(c.first_name||c.title||c.id))}catch(e){toast(TGERR(e))}}
};
main.oninput=e=>{const x=e.target,d=x.dataset;if(d.tx){(SD.texts[d.tx]??={})[d.l]=x.value;if(d.l===lang)$$("[data-pv]").forEach(p=>{if(p.dataset.pv===d.tx)p.textContent=x.value.trim()||dflt(d.tx,lang)})}else if(d.cat)SD.cats[+d.cat][d.l]=x.value};
main.onchange=async e=>{if("cover"in e.target.dataset){const u=await photo(e.target,1900);if(u&&SD){SD.cover=u;redraw()}return}const k=e.target.dataset.on;if(k!=null){const h=D.hours.find(x=>x.dow==k);act(()=>api.saveHours([{...h,closed:!e.target.checked}]))}};
main.onsubmit=e=>{
  e.preventDefault();const f=e.target.elements;
  if(e.target.id==="fSet")act(()=>api.saveSettings({name:f.name.value.trim(),name_ar:f.name_ar.value.trim(),phone:f.phone.value.trim(),map_url:f.map_url.value.trim(),instagram_url:f.ig.value.trim(),step_min:+f.step.value,horizon_days:+f.hor.value}),t("هاتە پاشەكەفتكرن"));
  else{const v={token:tgToken(f.token.value),chat_id:f.chat_id.value.trim()};if(f.token.value.trim()&&!v.token)return toast(TGERR(Error("format")));
    let bad;act(async()=>{await api.saveTelegram(v);if(v.token&&v.chat_id)try{await tg(v.token,"sendMessage",{chat_id:v.chat_id,text:"✅ "+D.settings.name})}catch(e){bad=e}}).then(ok=>ok&&toast(bad?TGERR(bad):v.token&&v.chat_id?t("نامەیا تاقیكرنێ هاتە هنارتن. (Telegram) ببینە."):t("هاتە پاشەكەفتكرن")))}
};

let seenX=new Date().toISOString();
let ac;addEventListener("pointerdown",()=>{ac??=new AudioContext()},{once:true});
function beep(){if(!ac)return;[660,880].forEach((q,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.18;o.frequency.value=q;g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.3)})}
setInterval(async()=>{if($("#app").hidden)return;try{
  if(V2()){const x=(await api.cancelled(seenX))[0];if(x){seenX=x.cancelled_at;beep();toast(`<b>${t("كڕیاری هەلوەشاند")}: ${esc(x.customer)}</b><br>${dayName(x.day)} ${time(x.start_min)}، ${esc(x.note)}`,()=>{tab="day";day=x.day;month=day.slice(0,7);render()});if(tab==="day"&&!dlg.open)render()}}
  const l=(await api.fresh(seen)).filter(b=>!told.has(b.id));if(!l.length)return;
  l.forEach(b=>told.add(b.id));const b=l.at(-1);seen=b.created_at;beep();
  toast(`<b>${t("ژڤانەكێ نوی")}: ${esc(b.customer)}</b><br>${esc(svcNames(b,D))}، ${dayName(b.day)} ${time(b.start_min)}`,()=>{tab="day";day=b.day;month=day.slice(0,7);render()});
  if("Notification"in window&&Notification.permission==="granted")try{new Notification(t("ژڤانەكێ نوی")+": "+b.customer,{body:`${b.service_name}، ${dayName(b.day)} ${hm(b.start_min)}`,icon:"icon.svg"})}catch{}
  if(tab==="day"&&!dlg.open)render()}catch{}},DEMO?3000:15000);
applyLang();
start().catch(e=>{console.error(e);toast(ERR.net)});

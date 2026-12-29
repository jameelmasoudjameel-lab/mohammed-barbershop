"use strict";
let D,tab="day",day=today(),month=today().slice(0,7);
const main=$("#main"),dlg=$("#dlg");
const TABS={day:["ژڤان",'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>'],history:["مێژوو",'<path d="M4 12a8 8 0 1 0 2.500-5.800L4 8.500M4 4v4.500h4.500M12 8v4.500l3 1.500"/>',"كێ گرت و كێ هەلوەشاند"],stats:["ئامار",'<path d="M5 20v-7M12 20V5M19 20v-10"/>',"پارە و كڕیار"],services:["خزمەت",'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.500 8 20 19M8.500 16 20 5"/>',"وێنە، بها و دەم"],settings:["ڕێكخستن",'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>',"هەر تشت ل ڤێرێ دهێتە گوهۆڕین"]};
$("#demo").hidden=!DEMO;
let per="day",calOpen=false,anim=true,SD=null;
const V2=()=>D.settings.content!=null;
const real=b=>b.source!=="block", sum=l=>l.reduce((a,b)=>a+(b.price||0),0);
const came=b=>real(b)&&(b.status==="done"||b.status==="booked"&&(b.day<today()||b.day===today()&&b.start_min+b.dur_min<=nowMin()));
const hmin=m=>n(Math.floor(m/60)+":"+String(m%60).padStart(2,"0"));
const hoursOf=d=>hoursFor(D,d), isOff=d=>{const h=hoursOf(d);return !h||h.closed||D.off.includes(d)};
// هەمی ژڤان د بیرێ دا نە: گوهۆڕینا ڕۆژێ و پەری ئێكسەرە و چاڤەڕێی ئینتەرنێتێ نابیت
let BK=new Map(),CX=[],got=new Set(),lastLoad=0,ready=false;
const FROM=()=>addDays(today(),-31),TO=()=>addDays(today(),61);
const inR=(a,b)=>[...BK.values()].filter(x=>x.day>=a&&x.day<=b).sort((x,y)=>x.day<y.day?-1:x.day>y.day?1:x.start_min-y.start_min);
async function load(){
  const ago=new Date(Date.now()-2*864e5).toISOString(),[d,p,f,x]=await Promise.all([api.site(true),api.bookings(FROM(),addDays(today(),-1)),api.bookings(today(),TO()),api.cancelled(ago).catch(()=>[])]);
  D=d;useHours(D.hours);setContent(D.settings);const old=inR("0",addDays(FROM(),-1));BK=new Map([...old,...p,...f].map(b=>[b.id,b]));
  if(ready)news(f,x);else{f.forEach(b=>told.add(b.id));x.forEach(b=>toldX.add(b.id))}
  CX=x;ready=true;lastLoad=Date.now();
}
const told=new Set(),toldX=new Set();
async function needMonth(mo){if(mo+"-01">=FROM()||got.has(mo))return;got.add(mo);try{(await api.bookings(mo+"-01",addDays(shiftMonth(mo,1)+"-01",-1))).forEach(b=>BK.set(b.id,b));paint()}catch(e){got.delete(mo);toast(errText(e))}}
const failed=e=>{console.error(e);if(e.message==="session"){start();return}toast(e.message==="taken"?t("ئەڤ دەمە د گەل ژڤانەكێ دی تێكەل دبیت."):errText(e))};
async function act(f,ok){try{await f();if(ok)toast(ok);await load();paint();return true}catch(e){failed(e);return false}}
// ئێكسەر ل سەر شاشێ، پاشی ل داتابەیسێ؛ ئەگەر سەرنەگرت دزڤڕیتەڤە
async function quick(go,undo,call,ok){go();paint();if(ok)toast(ok);try{await call();return true}catch(e){undo();paint();failed(e);return false}}
const setStatus=(id,st,ok)=>{const o=BK.get(id);if(!o)return;return quick(()=>st==="cancelled"?BK.delete(id):BK.set(id,{...o,status:st}),()=>BK.set(id,o),()=>api.status(id,st),ok)};
// پەنجەرە: هەمی ئێك شێواز هەنە، ب (X)، پاشەكەفتكرن و بەتالكرن
let SH=null;
function sheet(o){
  const y=dlg.open&&SH?.k===o.k?$(".db",dlg)?.scrollTop:0;SH=o;
  dlg.innerHTML=`<form><header class="dh"><div><h2>${o.title}</h2>${o.sub?`<p class="mute">${o.sub}</p>`:""}</div><button type="button" class="ic" data-x="1" aria-label="${t("بگرە")}">${svg('<path d="M6 6l12 12M18 6 6 18"/>')}</button></header><div class="db">${o.body}</div>${o.save?`<footer class="df"><button class="btn">${t(o.ok||"پاشەكەفت بكە")}</button><button type="button" class="btn soft" data-x>${t("بەتال بكە")}</button></footer>`:""}</form>`;
  if(!dlg.open)dlg.showModal();$(".db",dlg).scrollTop=y;
  const f=$("form",dlg);f.onsubmit=e=>{e.preventDefault();o.save?.(f.elements)};o.init?.(f);
}
const done=ok=>{if(ok)SH?.back?SH.back():dlg.close()};
dlg.addEventListener("close",()=>{SH=null;SD=null;if(D)setContent(D.settings);$$(".toast",dlg).forEach(x=>document.body.append(x))});
const field=(k,l,v,x="",d="")=>`<label class="field">${l}${d?`<small>${d}</small>`:""}<input name="${k}" value="${esc(v)}" ${x}></label>`;

async function start(){
  try{$("#em").value||=localStorage.getItem("barber-email")||""}catch{}
  const show=ok=>{$("#login").hidden=ok;$("#app").hidden=!ok};
  if(!api.hasSession())return show(false);
  show(true);if(!ready){header();main.innerHTML=`<div class="sk"></div><div class="sk s2"></div><div class="sk s3"></div>`}
  let ok=false;try{[ok]=await Promise.all([api.signedIn(),load()])}catch(e){if(api.hasSession()&&e.message!=="session"){main.innerHTML=`<div class="card stack"><p>${t(ERR.net)}</p><button class="btn" data-again>${t("دوبارە هەول بدە")}</button></div>`;return}}
  show(ok);if(ok){anim=true;paint()}else ready=false;
}
$("#eye").onchange=e=>$("#pw").type=e.target.checked?"text":"password";
$("#login").onsubmit=async e=>{e.preventDefault();$("#lerr").textContent="";try{try{localStorage.setItem("barber-email",$("#em").value.trim())}catch{}await api.login($("#em").value.trim(),$("#pw").value);$("#pw").value="";await start();if($("#app").hidden){api.logout();$("#lerr").textContent=t("ئەڤ هژمارە نە یا سەرتراشیە.")}}catch(x){$("#lerr").textContent=errText(x)}};
$("#nav").onclick=e=>{const t=e.target.closest("[data-tab]")?.dataset.tab;if(t){if(t==="history")HX=null;tab=t;anim=true;SD=null;scrollTo(0,0);paint()}};
const flow=makeFlow($("#flow"),{admin:true,getBusy:()=>inR(today(),TO()),onExit:()=>closeFlow(),onDone:b=>{if(b.row){told.add(b.row.id);BK.set(b.row.id,b.row)}day=b.day;month=day.slice(0,7);tab="day";hr=null;closeFlow();toast(t("ژڤان هاتە زێدەكرن"))}});
function openFlow(at){flow.set(D,inR(today(),TO()));$("#app").hidden=true;$("#flow").hidden=false;flow.open({day,at})}
function closeFlow(){$("#flow").hidden=true;$("#app").hidden=false;scrollTo(0,0);anim=true;paint()}
window.rerender=()=>{if(!$("#flow").hidden)flow.draw();if(D)paint();else header()};

function header(){
  morph($("#nav"),Object.entries(TABS).map(([k,[x,p]])=>`<button role="tab" data-tab="${k}" aria-selected="${tab===k}">${svg(p)}<span>${t(x)}</span></button>`).join(""));
  morph($("#ahead"),`<div class="fr"><img class="logo" src="logo.svg" alt="Mohammed Barbershop"><div><h1>${t(TABS[tab][0])}</h1><small>${tab==="day"?longDay(today()):t(TABS[tab][2])}</small></div>${langBtn()}</div>`);
}
function paint(){
  if(!D||!ready)return;header();
  const html=({day:vDay,history:vHistory,stats:vStats,services:vServices,settings:vSettings})[tab]();
  if(anim){main.className="page adm enter";main.innerHTML=html;anim=false}else morph(main,html);
}
// دەم وەك یێن كڕیاری: دەمژمێر، پاشی 15 خولەك
let hr=null,qt=null;
function hourGrid(l){
  const h=hoursOf(day);if(!h||isOff(day))return"";
  const fr=openRanges(day,D,l,14),st=15,ok=m=>fr.some(([a,b])=>m>=a&&m+st<=b),cells=[],hs=[];
  for(let k=Math.floor(h.open_min/60);k<Math.ceil(h.close_min/60);k++)hs.push(k);
  const free=k=>[0,15,30,45].map(x=>k*60+x).filter(ok);
  if(hr!=null&&!free(hr).length)hr=null;if(hr!=null&&!free(hr).includes(qt))qt=free(hr)[0];
  hs.forEach(k=>{const f=free(k),x=l.find(b=>b.start_min<k*60+60&&b.start_min+b.dur_min>k*60),old=day<today()||day===today()&&(k+1)*60<=nowMin();
    cells.push(`<button type="button" class="hr${f.length?"":x?" bk":""}" ${f.length&&!old?`data-hr="${k}"`:x?`data-b="${x.id}"`:"disabled"} aria-pressed="${hr===k}"><b>${time(hr===k?qt:f.length?f[0]:Math.max(k*60,h.open_min))}</b>${x&&!f.length?`<small>${esc(real(x)?x.customer:t("بێهنڤەدان"))}</small>`:""}</button>`)});
  if(hr!=null){const i=hs.indexOf(hr);cells.splice(Math.min(hs.length,(Math.floor(i/4)+1)*4),0,`<div class="qs" data-k="q${hr}" style="--n:4;--x:${i%4}">${[0,15,30,45].map(x=>hr*60+x).map(m=>`<button type="button" data-qt="${m}" ${ok(m)?"":"disabled"} aria-pressed="${m===qt}">${time(m)}</button>`).join("")}<div class="qa"><button type="button" class="btn sm red2" data-add data-at="${qt}">${I.plus}${t("ژڤانەكی بگرە")}</button><button type="button" class="btn sm wht" data-rest>${t("بكە بێهنڤەدان")}</button></div></div>`)}
  return `<div class="hrs adh4">${cells.join("")}</div>`;
}
const svcOf=b=>D.services.find(s=>s.id==b.service_ids?.[0]);
const callBtn=b=>b.phone?`<a href="tel:${esc(b.phone)}">${I.tel}${t("زەنگ لێ بدە")}</a>`:"",stBtn=(b,s,x,c="")=>`<button type="button" class="${c}" data-st="${s}" data-id="${b.id}">${x}</button>`;
// كارتا ژڤانی: هەمان كارتا خزمەتان یا پەرێ كڕیاران
function card(b,next){
  if(!real(b))return `<button type="button" class="blk busy" data-k="${b.id}" data-b="${b.id}"><b>${range(b.start_min,b.start_min+b.dur_min)}</b><span>${t("بێهنڤەدان")}</span></button>`;
  const begun=next||b.day<today()||b.day===today()&&b.start_min<=nowMin();
  return `<article class="ap ${b.status}${next?" next":""}" data-k="${next?"n":""}${b.id}"><button type="button" class="apm" data-b="${b.id}">${ART.icon(svcOf(b)?.icon,1)}<span class="sct"><b>${esc(b.customer)}</b><small>${esc(svcNames(b,D))}</small>${b.status==="booked"?money(b.price):`<i class="tag ${b.status}">${t(b.status==="done"?"هات":"نەهات")}</i>`}</span><span class="apt">${time(b.start_min)}<small>${n(hm(b.start_min+b.dur_min))}</small></span></button>
  ${b.status==="booked"?`<div class="apa">${callBtn(b)}${begun?stBtn(b,"done",t("هات"),"y")+stBtn(b,"noshow",t("نەهات")):stBtn(b,"cancelled",t("هەلوەشینە"),"r")}</div>`:""}</article>`;
}
function vDay(){
  const m=nowMin(),nx=inR(today(),today()).find(b=>real(b)&&b.status==="booked"&&b.start_min+b.dur_min>m),w=nx?nx.start_min-m:0;
  const a=month+"-01",z=addDays(shiftMonth(month,1)+"-01",-1),B=inR(day<a?day:a,day>z?day:z),l=inR(day,day),c=l.filter(real),off=isOff(day);
  const small=Math.min(...D.services.filter(s=>s.active).map(s=>s.dur_min),30),full=d=>!openRanges(d,D,B).some(([a,b])=>b-a>=small),cnt=d=>inR(d,d).filter(real).length;
  const info=d=>{const k=B.filter(b=>b.day===d&&real(b)).length;return{c:isOff(d)?"off":d<today()?"x":full(d)?"full":"ok",s:k?n(k):"",l:(isOff(d)?t("بێهنڤەدان")+"، ":"")+k+" "+t("كڕیار")}};
  const other=day!==today()&&day!==addDays(today(),1);
  const quick=[0,1].map(i=>{const d=addDays(today(),i);return `<button type="button" data-day="${d}" aria-pressed="${d===day}"><b>${dayName(d)}</b><small>${dn(dow(d))} ${n(dm(d))}</small><span>${isOff(d)?t("بێهنڤەدان"):`${n(cnt(d))} ${t("كڕیار")}`}</span></button>`}).join("")+`<button type="button" class="qcal" data-cal aria-pressed="${other}" aria-expanded="${calOpen}">${I.cal}<b>${other?longDay(day):t("ڕۆژەكا دی هەلبژێرە")}</b>${svg('<path d="m6 9 6 6 6-6"/>')}</button>`;
  let shown=day!==today()||!l.length;
  const rows=dayBlocks(day,D,l).filter(z=>z.k!=="free").map(z=>{let pre="";if(!shown&&z.b>m){shown=true;pre=`<div class="nowl" data-k="now"><b>${time(m)}</b><i></i></div>`}
    return pre+(z.k==="rest"?`<div class="blk busy"><b>${range(z.a,z.b)}</b><span>${t("بێهنڤەدان")}</span></div>`:card(z.x))}).join("");
  return `${noApp()?`<div class="inb" data-k="inb"><img src="img/barber-192.png?3" alt=""><button type="button" class="g" data-install><b>${t("بكە ئەپ ل سەر شاشێ")}</b><small>${t("ب ئێك كلیك ڤەدبیت، بێ (App Store)")}</small></button><button type="button" class="ic" data-noinstall aria-label="${t("بگرە")}">${svg('<path d="M6 6l12 12M18 6 6 18"/>')}</button></div>`:""}${nx?`<section data-k="nx">${sh(t(w<=0?"كڕیارێ نوكە":"كڕیارێ بهێت"),w<=0?t("نوكە"):`${t("پشتی")} ${w>=60?n(Math.floor(w/60)+":"+String(w%60).padStart(2,"0"))+" "+t("دەمژمێر"):mins(w)}`)}${card(nx,1)}</section>`:""}
  <section data-k="dy">${sh(t("ڕۆژ"))}<div class="quick">${quick}</div>${calOpen?calendar(month,day,addDays(today(),-365),addDays(today(),60),info).replace('class="cal"','class="cal cust"'):""}</section>
  <section class="flds" data-k="tm">${sh(longDay(day),off?t("بێهنڤەدان"):`${n(c.length)} ${t("كڕیار")}`)}${off?`<p class="mute">${t("ئەز ل ڤێ ڕۆژێ كار ناكەم")}</p>`:hourGrid(l)}
  <div class="two acts">${off||day<today()?"":`<button type="button" class="btn red2" data-add>${I.plus}${t("ژڤانەكی بگرە")}</button>`}<button type="button" class="btn wht" data-dayedit>${I.clock}${t("دەمێن ڤێ ڕۆژێ")}</button></div></section>
  <section data-k="ls">${sh(t("ژڤانێن ڤێ ڕۆژێ"))}<div class="blks">${rows||`<p class="mute">${t("چ ژڤان نینن.")}</p>`}</div></section>`;
}
function openBooking(b){
  if(!b)return;const at=x=>{const z=new Date(Date.parse(x)+3*36e5).toISOString();return `${n(dm(z.slice(0,10)))}، ${time(+z.slice(11,13)*60+ +z.slice(14,16))}`};
  sheet({k:"bk",title:real(b)?esc(b.customer):t("بێهنڤەدان"),sub:`${longDay(b.day)}، ${range(b.start_min,b.start_min+b.dur_min)}`,body:`${real(b)?`<div class="tick-l">${(b.service_ids||[]).map(i=>D.services.find(s=>s.id==i)).filter(Boolean).map(s=>`<div>${ART.icon(s.icon)}<span>${esc(inLang(s))}</span><b>${money(s.price)}</b></div>`).join("")||`<div><span>${esc(b.service_name)}</span></div>`}</div><dl><dt>${t("بها")}</dt><dd>${money(b.price)}</dd><dt>${t("هاتە گرتن")}</dt><dd>${at(b.created_at)}</dd>${b.cancelled_at?`<dt>${t("هاتە هەلوەشاندن")}</dt><dd class="cash">${at(b.cancelled_at)}</dd>`:""}</dl>`:""}${b.note?`<p class="q2">${esc(b.note)}</p>`:""}
  ${b.phone?`<div class="two"><a class="btn soft sm" href="tel:${esc(b.phone)}">${I.tel}${n(b.phone)}</a><a class="btn soft sm" href="https://wa.me/${esc(intl(b.phone))}" target="_blank" rel="noopener">${I.chat}(WhatsApp)</a></div>`:""}
  ${b.status==="cancelled"||!BK.has(b.id)?"":(real(b)?(b.status==="booked"?`<div class="two">${stBtn(b,"done",t("هات"),"btn sm")}${stBtn(b,"noshow",t("نەهات"),"btn sm soft")}</div>`:stBtn(b,"booked",t("ڤەگەڕینە چاڤەڕێ"),"btn sm soft")):"")+stBtn(b,"cancelled",t(real(b)?"ژڤانی هەلوەشینە":"ڤی دەمی ڤەكە"),"btn sm red")}`});
}

// ----- مێژوو: هەر گرتن و هەلوەشاندنەك
let HX=null,hk="all",hEnd=false,hBusy=false;
async function more(){if(hBusy)return;hBusy=true;const k=hk;try{const l=await api.history(k,HX?.length||0);if(k!==hk)return;const have=new Set((HX||[]).map(b=>b.id));HX=[...(HX||[]),...l.filter(b=>!have.has(b.id))];hEnd=l.length<30}catch(e){HX??=[];hEnd=true;failed(e)}finally{hBusy=false;if(k!==hk){HX=null;more()}else if(tab==="history")paint()}}
function vHistory(){
  if(!HX){more()}
  const local=x=>new Date(Date.parse(x)+3*36e5).toISOString(),clock=z=>time(+z.slice(11,13)*60+ +z.slice(14,16));let last="";
  const rows=(HX||[]).map(b=>{const x=b.status==="cancelled",z=local((hk==="off"||x)&&b.cancelled_at||b.created_at),g=local(hk==="off"&&b.cancelled_at||b.created_at),d=g.slice(0,10),head=d===last?"":`<h3 data-k="h${d}">${d===today()?t("ئەڤرۆ"):`${dn(dow(d))} ${n(dm(d))}`}</h3>`;last=d;
    return head+`<button type="button" class="hx${x?" off":""}" data-k="${b.id}" data-hx="${b.id}"><i>${x?svg('<path d="M6 6l12 12M18 6 6 18"/>'):I.ok}</i><span class="g"><b>${esc(b.customer)}</b><small>${esc(svcNames(b,D))}</small><small>${t("دەمێ ژڤانی")}: ${dayName(b.day)} ${n(dm(b.day))}، ${time(b.start_min)}</small>${x&&b.note?`<em>${esc(b.note)}</em>`:""}</span><span class="hxr"><strong>${t(x?(b.note?"كڕیاری هەلوەشاند":"سەرتراشی هەلوەشاند"):b.source==="web"?"كڕیاری گرت":"سەرتراشی گرت")}</strong><small>${x&&z.slice(0,10)!==d?n(dm(z.slice(0,10)))+"، ":""}${clock(z)}</small></span></button>`}).join("");
  return `<div class="seg three">${[["all","هەمی"],["on","گرتی"],["off","هەلوەشاندی"]].map(([k,x])=>`<button type="button" data-hk="${k}" aria-pressed="${hk===k}">${t(x)}</button>`).join("")}</div>
  <div class="hxs" data-k="hx-${hk}">${HX?rows||`<p class="mute">${t("چ ژڤان نینن.")}</p>`:`<div class="sk s2"></div><div class="sk s2"></div><div class="sk s2"></div>`}</div>${HX&&!hEnd?`<button type="button" class="btn soft" data-more>${t("پتر نیشان بدە")}</button>`:""}`;
}

// ----- ئامار: ڕۆژانە، حەفتیانە، هەیڤانە
let ST=null,sBusy=false,met="money",si=null;
const S0=()=>shiftMonth(today().slice(0,7),-5)+"-01";
async function loadStats(){if(sBusy||ST)return;sBusy=true;try{ST=await api.past(S0(),addDays(FROM(),-1))}catch(e){failed(e)}finally{sBusy=false;if(tab==="stats")paint()}}
function vStats(){
  if(!ST)loadStats();
  const w0=addDays(today(),-((dow(today())+1)%7)),mo=today().slice(0,7);
  const bk=per==="day"?Array.from({length:7},(_,i)=>{const d=addDays(today(),i-6);return{a:d,b:d,x:d===today()?t("ئەڤرۆ"):sdn(dow(d)),y:`${d===today()?"":dn(dow(d))} ${n(dm(d))}`,z:1}})
    :per==="week"?Array.from({length:6},(_,i)=>{const a=addDays(w0,(i-5)*7);return{a,b:addDays(a,6),x:i===5?t("ئەڤ حەفتیە"):n(dm(a)),y:i===5?n(dm(a)):n(dm(addDays(a,6)))}})
    :Array.from({length:6},(_,i)=>{const m=shiftMonth(mo,i-5);return{a:m+"-01",b:addDays(shiftMonth(m,1)+"-01",-1),x:t(MONTHS[+m.slice(5)-1]),y:n(m.slice(0,4))}});
  const all=[...(ST||[]),...inR(FROM(),today())].filter(came),wait=per!=="day"&&!ST;
  bk.forEach(q=>{q.l=all.filter(b=>b.day>=q.a&&b.day<=q.b);q.money=sum(q.l);q.men=q.l.length});
  const i=si==null||si>=bk.length?bk.length-1:si,c=bk[i],p=bk[i-1],mx=Math.max(1,...bk.map(q=>q[met])),val=q=>met==="money"?q.money.toLocaleString("en-US")+" د.ع":q.men+" "+t("كڕیار");
  const df=p&&p[met]&&i<bk.length-1?Math.round((c[met]-p[met])/p[met]*100):null,by={};c.l.forEach(b=>(b.service_ids||[]).forEach(k=>by[k]=(by[k]||0)+1));
  const topS=Object.entries(by).map(([k,v])=>[D.services.find(s=>s.id==k),v]).filter(x=>x[0]).sort((a,b)=>b[1]-a[1]).slice(0,3);
  return `<div class="seg three">${[["day","ڕۆژانە"],["week","حەفتیانە"],["month","هەیڤانە"]].map(([k,x])=>`<button type="button" data-per="${k}" aria-pressed="${per===k}">${t(x)}</button>`).join("")}</div>
  <div class="figs2"><button type="button" class="card" data-met="money" aria-pressed="${met==="money"}"><small>${t("پارێ هاتی")}</small><b class="cash">${n(c.money.toLocaleString("en-US"))}</b><small>د.ع</small></button><button type="button" class="card" data-met="men" aria-pressed="${met==="men"}"><small>${t("كڕیارێن هاتین")}</small><b>${n(c.men)}</b><small>${t("كڕیار")}</small></button></div>
  <div class="card chart"><header><div><h2>${t(met==="money"?"پارە":"كڕیار")}</h2><small>${per==="day"?(i===bk.length-1?c.x:"")+c.y:per==="week"?`${n(dm(c.a))} ${t("هەتا")} ${n(dm(c.b))}`:c.x+" "+c.y}</small></div>${df==null||df>999?"":`<span class="df2 ${df<0?"dn":""}">${n((df>0?"+":"")+df+"%")}<small>${t("ژ یا بەرێ")}</small></span>`}</header>
  ${wait?`<div class="sk s3"></div>`:`<div class="cols2" data-k="${per+met}">${bk.map((q,k)=>`<button type="button" data-si="${k}" aria-pressed="${k===i}" aria-label="${clean(q.x.replace(/<[^>]+>/g,""))}: ${val(q)}"><span class="plot"><i style="--v:${q[met]/mx}">${k===i?`<b class="n">${met==="money"?(q.money>=1000?(q.money/1000).toLocaleString("en-US",{maximumFractionDigits:0})+"k":q.money):q.men}</b>`:""}</i></span><small>${q.x}</small></button>`).join("")}</div>`}</div>
  ${topS.length?`<div class="card tops"><h2>${t("خزمەتێن پتر دهێنە خواستن")}</h2>${topS.map(([s,v])=>`<div>${ART.icon(s.icon)}<span class="g"><b>${esc(inLang(s))}</b><i style="--v:${v/topS[0][1]}"></i></span><strong>${n(v)}</strong></div>`).join("")}</div>`:""}`;
}

// ----- خزمەت: وەكی پەرێ كڕیاران
const inOrder=()=>[...D.services].sort((a,b)=>a.sort-b.sort||a.id-b.id);
const groups=()=>cats().map(c=>[c,inOrder().filter(s=>catOf(s)===c.id)]);
const mv=(k,i,len,x="")=>`<span class="mv"><button type="button" data-${k}="${i}" ${x} data-by="-1" aria-label="${t("بەرەڤ ژۆر")}" ${i?"":"disabled"}>${svg('<path d="m6 15 6-6 6 6"/>')}</button><button type="button" data-${k}="${i}" ${x} data-by="1" aria-label="${t("بەرەڤ ژێر")}" ${i<len-1?"":"disabled"}>${svg('<path d="m6 9 6 6 6-6"/>')}</button></span>`;
const vServices=()=>`<button type="button" class="btn red2 add" data-addsvc>${I.plus}${t("خزمەتەكێ زێدە بكە")}</button>${groups().filter(x=>x[1].length).map(([c,l])=>`<section data-k="${esc(c.id)}">${sh(catName(c))}<div class="scs">${l.map((s,i)=>`<div class="sc sv2${s.active?"":" hid"}" data-k="v${s.id}"><button type="button" data-svc="${s.id}">${ART.icon(s.icon,1)}<span class="sct"><b>${esc(inLang(s))}</b><small>${s.active?mins(s.dur_min):t("ڤەشارتی")}</small>${money(s.price)}</span></button>${l.length>1?mv("ms",i,l.length,`data-c="${esc(c.id)}"`):""}</div>`).join("")}</div></section>`).join("")}`;
// وێنە پێشی باركرنێ دهێتە بچووككرن. (img) لادانا وێنێ ژ (EXIF) ب درستی دخوینیت، دا وێنە درێژ نەبیت
async function shrink(file,max){const u=URL.createObjectURL(file),b=new Image();try{b.src=u;await b.decode();const w=b.naturalWidth,h=b.naturalHeight,k=Math.min(1,max/Math.max(w,h)),c=document.createElement("canvas");c.width=Math.round(w*k);c.height=Math.round(h*k);const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);return await new Promise(r=>c.toBlob(r,"image/jpeg",.86))}finally{URL.revokeObjectURL(u)}}
async function photo(input,max){const f=input.files[0];if(!f)return;const l=input.closest("label");l.classList.add("busyp");try{return await api.upload(await shrink(f,max))}catch(e){console.error(e);toast(t("وێنە نەهاتە باركرن. دوبارە هەول بدە."))}finally{l.classList.remove("busyp");input.value=""}}
function editService(s){
  const pic=(k,on)=>`<label><input type="radio" name="icon" value="${esc(k)}" ${on?"checked":""}>${ART.icon(k)}</label>`,cur=s.icon||"cut";
  sheet({k:"svc",title:t(s.id?"گوهۆڕینا خزمەتێ":"خزمەتەكا نوی"),body:`${field("name",t("ناڤێ خزمەتێ ب كوردی"),s.name,'required maxlength="80"')}${field("name_ar",t("ناڤێ خزمەتێ ب عەرەبی"),s.name_ar,'maxlength="80"')}<div class="two">${field("price",t("بها (د.ع)"),s.price,'type="number" inputmode="numeric" min="0" required dir="ltr"')}${field("dur",t("دەم (خولەك)"),s.dur_min??30,'type="number" inputmode="numeric" min="15" step="15" max="480" required dir="ltr"')}</div><label class="field">${t("د كیژ بەشی دا دیار بیت؟")}<select name="category">${cats().map(c=>`<option value="${esc(c.id)}" ${c.id===catOf(s)?"selected":""}>${catName(c)}</option>`).join("")}</select></label><fieldset class="pics"><legend>${t("وێنێ خزمەتێ")}</legend>${ART.own(cur)?pic(cur,1):""}${ART.keys.map(k=>pic(k,k===cur)).join("")}<label class="upl" aria-label="${t("وێنەیەكێ نوی")}"><input type="file" accept="image/*" data-up>${I.plus}</label></fieldset>
  <label class="swl">${t("بۆ كڕیاران دیار بیت")}<input class="sw" type="checkbox" name="active" ${s.active===false?"":"checked"}></label>${s.id?`<button type="button" class="btn red sm" data-del="${s.id}">${t("خزمەتێ ژێ ببە")}</button>`:""}`,
  save:async f=>done(await act(()=>api.saveService({...(s.id?{id:s.id}:{sort:Math.max(-1,...D.services.map(x=>x.sort))+1}),name:f.name.value.trim(),price:+f.price.value,dur_min:+f.dur.value,name_ar:f.name_ar.value.trim(),icon:f.icon.value,category:f.category.value,active:f.active.checked}),t("هاتە پاشەكەفتكرن"))),
  init:f=>{const up=$("[data-up]",f);up.onchange=async()=>{const u=await photo(up,640);if(u)up.parentElement.insertAdjacentHTML("beforebegin",pic(u,1))}}});
}

// ----- ڕێكخستن: هەر تشتەك د پەنجەرەكا خۆ دا
const MENU=[["سایتێ كڕیاران",[["cover","بەرگ","وێنە، بخێرهاتن و دوگما پەرێ ئێكێ",'<rect x="6" y="3" width="12" height="18" rx="3"/><path d="M6 15l3.500-3 3 2.500 2-1.500 3.500 3"/>'],["color","ڕەنگ","ڕەنگێ دوگمە و بهایان",'<path d="M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/>'],["cats","بەشێن خزمەتان","وەك: پرچ و رهـ، زارۆك، زاڤا",'<path d="M4 6h16M4 12h16M4 18h10"/>'],["texts","نڤیسینێن سایتی","هەر ڕستەكا كڕیار دبینیت",'<path d="M5 6h14M12 6v13M9 19h6"/>']]],
 ["كار و ژڤان",[["hours","دەمێن كاری","ڕۆژ، ڤەكرن، گرتن و بێهنڤەدان",'<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>'],["rules","ڕێكێن ژڤانی","ناڤبەرا دەمان و چەند ڕۆژ",'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/>'],["shop","زانیاریێن سەرتراشخانێ","ناڤ، موبایل، جهـ و (Instagram)",'<path d="M4 10l1.500-5h13L20 10M5 10v9h14v-9M4 10h16M10 19v-5h4v5"/>']]],
 ["هژمار",[["account","ناڤ و (Password)","زانیاریێن چوونا ژوور",'<circle cx="12" cy="8" r="4"/><path d="M4.500 20c1-4 4-6 7.500-6s6.500 2 7.500 6"/>'],["telegram","(Telegram)","ئاگەهداریا ژڤانێن نوی",'<path d="M21 4 3 11l6 2.500L11.500 20l3-4 4.500 3L21 4z"/>']]]];
const vSettings=()=>MENU.map(([g,l])=>`<section>${sh(t(g))}<div class="menu">${l.map(([k,x,d,p])=>`<button type="button" data-open="${k}"><i>${svg(p)}</i><span class="g"><b>${t(x)}</b><small>${t(d)}</small></span>${I.next}</button>`).join("")}</div></section>`).join("")+`${"Notification"in window&&Notification.permission==="default"&&!DEMO?`<button type="button" class="btn soft sm" data-bell>${t("ئاگەهداریێن موبایلێ ڤەكە")}</button>`:""}${APP?"":`<button type="button" class="btn wht sm" data-install>${I.app}${t("بكە ئەپ ل سەر شاشێ")}</button>`}<div class="two last"><a class="btn wht sm" href="./">${t("پەرێ كڕیاران")}</a><button type="button" class="btn red sm" id="out">${t("دەركەڤە")}</button></div>`;
const saveC=(patch,ok)=>act(()=>api.saveSettings({content:{...CT,...patch}}),ok||t("هاتە پاشەكەفتكرن"));
const draft=()=>SD??=structuredClone({...CT,texts:CT.texts||{},cats:cats(),pos:CT.pos});
const packTexts=()=>{const o={};for(const[k,x]of Object.entries(SD.texts)){const v={};for(const l of["ku","ar"])if(x[l]?.trim())v[l]=clean(x[l].trim());if(v.ku||v.ar)o[k]=v}return o};
// هەر نڤیسینەك ب وەسفا جهێ خۆ: ناڤونیشان جێگیرن و ل گەل نڤیسینێ ناهێنە گوهۆڕین
const TEXTS=[["بەرگ",[["بخێر هاتی","سەرناڤێ مەزن ل سەر بەرگی"],["دەمێ ب دلێ خۆ هەلبژێرە،","ڕێزا ئێكێ ل بن سەرناڤی"],["كورسیا تە یا ئامادەیە.","ڕێزا دووێ ل بن سەرناڤی"],["ژڤانەكی بگرە","دوگما سۆر ل سەر بەرگی"],["ژڤانەكێ دی بگرە","دوگما سۆر، دەمێ كڕیاری ژڤانەك هەبیت"]]],
 ["گرتنا ژڤانی",[["خزمەتێن خۆ هەلبژێرە","سەرناڤێ پێنگاڤا 1"],["دەمەكێ گونجای هەلبژێرە","سەرناڤێ پێنگاڤا 2"],["ناڤ و ژمارا خۆ بنڤیسە","سەرناڤێ پێنگاڤا 3"],["خزمەت","ناڤێ كورت یێ پێنگاڤا 1"],["ڕۆژ و دەم","ناڤێ كورت یێ پێنگاڤا 2"],["ناڤ و ژمارە","ناڤێ كورت یێ پێنگاڤا 3"],["خزمەتەكێ هەلبژێرە","دوگمە، بەری هەلبژارتنا خزمەتێ"],["دەمەكی هەلبژێرە","دوگمە، بەری هەلبژارتنا دەمی"],["بەردەوام ببە","دوگما چوونا پێنگاڤا دی"],["ژڤانی بگرە","دوگما دوماهیێ"],["زانیاریێن تە","سەرناڤ ل سەر ناڤ و ژمارێ"]]],
 ["پشتی گرتنێ",[["ژڤانێ تە هاتە گرتن","سەرناڤێ پەرێ سەركەفتنێ"],["ل دەمێ خۆ وەرە، جهێ تە یێ پاراستیە.","ڕستا ل بن سەرناڤی"],["ل سەر پەرێ سەرەكی دێ بینی كا چەند مایە بۆ ژڤانێ تە.","ڕستا ل بن پسوولێ"],["ڤەگەڕە پەرێ سەرەكی","دوگما ڤەگەڕیانێ"],["نوكە دەمێ تە یە، كەرەم كە.","دەمێ ژڤان دگەهیت"]]],
 ["هەلوەشاندن",[["بۆچی تە ڤێت هەلوەشینی؟","سەرناڤێ پەنجەرێ"],["ئەگەرێ خۆ بنڤیسە، دا سەرتراش بزانیت.","ڕستا ل بن سەرناڤی"],["كارەك بۆ من چێبوو","ئەگەرێ ئامادە 1"],["ئەز نەساخم","ئەگەرێ ئامادە 2"],["دێ دەمەكێ دی گرم","ئەگەرێ ئامادە 3"],["سەرتراشی ئەڤ ژڤانە هەلوەشاند.","دەمێ سەرتراش هەلدوەشینیت"]]]];
const txv=(k,l)=>draft().texts[k]?.[l]||"";
const txRow=([k,d])=>`<div class="tx"><b>${t(d)}</b><label><small>${t("كوردی")}</small><input data-tx="${esc(k)}" data-l="ku" maxlength="120" placeholder="${esc(k)}" value="${esc(txv(k,"ku"))}"></label><label><small>${t("عەرەبی")}</small><input data-tx="${esc(k)}" data-l="ar" maxlength="120" placeholder="${esc(dflt(k,"ar"))}" value="${esc(txv(k,"ar"))}"></label></div>`;
const OPEN={
  cover(){const S=draft(),L=TEXTS[0][1],pv=k=>`<span data-pv="${esc(k)}">${esc(txv(k,lang)||dflt(k,lang))}</span>`,p=S.pos||{},sl=(k,x,a,b,st,v)=>`<label class="rng"><span>${t(x)}</span><input type="range" data-pos="${k}" min="${a}" max="${b}" step="${st}" value="${v}"></label>`;
    sheet({k:"cover",title:t("بەرگ"),sub:t("هەر گوهۆڕینەك ئێكسەر ل سەر نموونێ دیار دبیت."),body:`<div class="phone"><img src="${cvSrc(S)}" style="${cvStyle(S)}" alt=""><div><strong>${pv(L[0][0])}</strong>${pv(L[1][0])}${pv(L[2][0])}<i>${pv(L[3][0])}</i></div></div>
    <div class="two"><label class="btn soft sm file">${t("وێنەی بگوهۆڕە")}<input type="file" accept="image/*" data-cover></label><button type="button" class="btn soft sm" data-cover0 ${S.cover||S.pos?"":"disabled"}>${t("وێنێ ئێكێ")}</button></div>
    <div class="rngs">${sl("z","نێزیككرن",1,2.5,.05,p.z??1)}${sl("y","ژۆر و ژێر",0,100,1,p.y??(S.cover?30:0))}${sl("x","ڕاست و چەپ",0,100,1,p.x??(S.cover?50:0))}</div>${L.map(txRow).join("")}`,save:async()=>done(await saveC({cover:S.cover,pos:S.pos,texts:packTexts()}))})},
  color(){const S=draft();sheet({k:"color",title:t("ڕەنگ"),sub:t("ڕەنگێ دوگمە و بهایان"),body:`<div class="cols">${COLORS.map(c=>`<button type="button" data-col="${c}" style="--c:${c}" aria-label="${c}" aria-pressed="${(S.color||COLORS[0])===c}">${I.ok}</button>`).join("")}</div><div class="smp"><span class="cash">10,000 د.ع</span><span class="btn red2 sm">${t("ژڤانەكی بگرە")}</span></div>`,save:async()=>done(await saveC({color:S.color}))})},
  cats(){const S=draft();sheet({k:"cats",title:t("بەشێن خزمەتان"),sub:t("ناڤێ بەشی ب كوردی و عەرەبی. ب تیران ڕێز بكە."),body:`${S.cats.map((c,i)=>`<div class="catr"><div><input data-cat="${i}" data-l="ku" maxlength="40" aria-label="${t("ناڤ ب كوردی")}" placeholder="${t("ناڤ ب كوردی")}" value="${esc(c.ku)}"><input data-cat="${i}" data-l="ar" maxlength="40" aria-label="${t("ناڤ ب عەرەبی")}" placeholder="${t("ناڤ ب عەرەبی")}" value="${esc(c.ar||"")}"></div>${mv("mc",i,S.cats.length)}<button type="button" class="del" data-delcat="${i}" aria-label="${t("ژێ ببە")}" ${S.cats.length>1?"":"disabled"}>${svg('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>')}</button></div>`).join("")}<button type="button" class="btn soft sm" data-addcat>${I.plus}${t("بەشەكێ زێدە بكە")}</button>`,save:async()=>done(await saveC({cats:S.cats.map(x=>({id:x.id,ku:clean(x.ku.trim()),ar:clean((x.ar||"").trim())})).filter(x=>x.ku)}))})},
  texts(){draft();sheet({k:"texts",title:t("نڤیسینێن سایتی"),sub:t("ئەگەر ڤالا بیت، یا بەرێ دمینیت."),body:TEXTS.slice(1).map(([g,l],i)=>`<details ${i?"":"open"}><summary>${t(g)}${svg('<path d="m6 9 6 6 6-6"/>')}</summary><div class="stack">${l.map(txRow).join("")}</div></details>`).join(""),save:async()=>done(await saveC({texts:packTexts()}))})},
  hours(){sheet({k:"hours",title:t("دەمێن كاری"),sub:t("ل سەر ڕۆژێ كلیك بكە دا دەمی بگوهۆڕی."),body:`<div class="menu flat">${WEEK.map(k=>{const h=D.hours.find(x=>x.dow===k);return `<div><button type="button" class="g" data-h="${k}"><b>${dn(k)}</b><small>${h.closed?t("بێهنڤەدان"):range(h.open_min,h.close_min)}</small></button><input class="sw" type="checkbox" data-on="${k}" aria-label="${dn(k)}" ${h.closed?"":"checked"}></div>`}).join("")}</div>`})},
  rules(){const s=D.settings;sheet({k:"rules",title:t("ڕێكێن ژڤانی"),body:`<label class="field">${t("ناڤبەرا دەمان")}<small>${t("دەمێن كڕیار دبینیت: هەر چەند خولەكان")}</small><select name="step">${[15,30,60].map(v=>`<option value="${v}" ${v===s.step_min?"selected":""}>${v} ${t("خولەك")}</option>`).join("")}</select></label>${field("hor",t("چەند ڕۆژ بهێنە گرتن"),s.horizon_days,'type="number" inputmode="numeric" min="1" max="14" required dir="ltr"',t("كڕیار هەتا چەند ڕۆژان پێشوەخت بگریت (1 هەتا 14)"))}`,save:async f=>done(await act(()=>api.saveSettings({step_min:+f.step.value,horizon_days:+f.hor.value}),t("هاتە پاشەكەفتكرن")))})},
  shop(){const s=D.settings;sheet({k:"shop",title:t("زانیاریێن سەرتراشخانێ"),body:`${field("name",t("ناڤ ب كوردی"),s.name,'required maxlength="80"')}${field("name_ar",t("ناڤ ب عەرەبی"),s.name_ar,'maxlength="80"')}${field("phone",t("ژمارا موبایلێ"),s.phone,'type="tel" dir="ltr"')}${field("map_url",t("لینكێ (Google Maps)"),s.map_url,'type="url" pattern="https://.*" dir="ltr"')}${field("ig",t("لینكێ (Instagram)"),s.instagram_url,'type="url" pattern="https://.*" dir="ltr"')}`,save:async f=>done(await act(()=>api.saveSettings({name:f.name.value.trim(),name_ar:f.name_ar.value.trim(),phone:f.phone.value.trim(),map_url:f.map_url.value.trim(),instagram_url:f.ig.value.trim()}),t("هاتە پاشەكەفتكرن")))})},
  async account(){let u="",old=false;try{u=await api.username()||""}catch{old=true}
    sheet({k:"account",title:t("ناڤ و (Password)"),sub:t("ب ڤان دچیە ژوور. (Password)ێ خۆ نەدە كەسێ."),body:`${old?`<p class="q2">${t("بۆ گوهۆڕینا ناڤی، بەری هەر تشتی (update-3.sql) ل (Supabase) كار پێ بكە.")}</p>`:field("user",t("ناڤێ بكارئینەری"),u,'dir="ltr" autocomplete="username" autocapitalize="none" pattern="[A-Za-z0-9._\\-]{3,30}" required',t("ب پیتێن ئینگلیزی، 3 پیت یان پتر"))}${field("cur",t("(Password)ێ نوكە"),"",'type="password" dir="ltr" autocomplete="current-password" required',t("دا بزانین تو خودانی"))}${field("nw",t("(Password)ێ نوی"),"",'type="password" dir="ltr" autocomplete="new-password" minlength="8"',t("8 پیت یان پتر. ئەگەر تە نەڤێت بگوهۆڕی، ڤالا بهێلە."))}${field("nw2",t("(Password)ێ نوی دوبارە"),"",'type="password" dir="ltr" autocomplete="new-password"')}`,
    save:async f=>{if(f.nw.value!==f.nw2.value)return toast(t("هەردوو (Password) نە وەكی ئێكن."));const nu=f.user?.value.trim().toLowerCase();
      try{await api.login(api.email(),f.cur.value)}catch(e){return toast(e.message==="login"?t("(Password)ێ نوكە یێ خەلەتە."):errText(e))}
      try{if(nu&&nu!==u){await api.setUsername(nu);try{localStorage.setItem("barber-email",nu)}catch{}u=nu}if(f.nw.value)await api.setPassword(f.cur.value,f.nw.value);toast(t("هاتە پاشەكەفتكرن"));dlg.close()}catch(e){toast(e.message==="used"?t("ئەڤ ناڤە یێ گرتیە."):errText(e))}}})},
  async telegram(){let s={};try{s=await api.telegram()||{}}catch(e){return failed(e)}
    sheet({k:"tg",title:"(Telegram)",sub:t("ئاگەهداریا ژڤانێن نوی"),ok:"پاشەكەفت بكە و تاقی بكە",body:`<ol class="how"><li>${t("د (Telegram) دا (@BotFather) ڤەكە، (/newbot) بنڤیسە و ناڤێ سەرتراشخانێ بدێ.")}</li><li>${t("(Token)ێ ل ڤێرێ دانە.")}</li><li>${t("(bot)ێ خۆ ڤەكە و (Start) بكە، پاشی «هژمارا من ببینە».")}</li></ol>${field("token","(Bot token)",s.token,'type="password" dir="ltr" autocomplete="off"')}${field("chat_id","(Chat ID)",s.chat_id,'dir="ltr"')}<button type="button" class="btn soft sm" data-tgfind>${t("هژمارا من ببینە")}</button>`,
    save:async f=>{const v={token:tgToken(f.token.value),chat_id:f.chat_id.value.trim()};if(f.token.value.trim()&&!v.token)return toast(TGERR(Error("format")));
      try{await api.saveTelegram(v)}catch(e){return failed(e)}
      if(v.token&&v.chat_id)try{await tg(v.token,"sendMessage",{chat_id:v.chat_id,text:"✅ "+D.settings.name})}catch(e){return toast(TGERR(e))}
      toast(t(v.token&&v.chat_id?"نامەیا تاقیكرنێ هاتە هنارتن. (Telegram) ببینە.":"هاتە پاشەكەفتكرن"));dlg.close()}})}
};
// هەلبژارتنا دەمی ب هەمان شێوازێ كڕیاری
const h12=m=>n(`${Math.floor(m/60)%12||12}:${String(m%60).padStart(2,"0")}`),ap=m=>m>=1440?t("نیڤشەڤ"):t(m<720?"بەری نیڤرۆ":"پشتی نیڤرۆ");
const tpv=v=>v==null?`<b>-</b>`:`<b>${h12(v)}</b><small>${ap(v)}</small>`;
const tp=(k,l,v,opt)=>`<div class="field"><span>${l}</span><button type="button" class="tpb" data-tp="${k}" ${opt?"data-opt":""}>${tpv(v)}</button><input type="hidden" name="${k}" value="${v??""}"></div>`;
function bindTp(root,done){
  let open=null;
  const show=()=>{$(".tpp",root)?.remove();$$(".tpb",root).forEach(b=>b.classList.toggle("on",b.dataset.tp===open));if(!open)return;
    const b=$(`[data-tp="${open}"]`,root),inp=root.elements?root.elements[open]:$(`[name="${open}"]`,root),v=inp.value===""?null:+inp.value,cur=v==null?-1:Math.floor(v/60),a=v!=null&&v<360?0:6,hs=Array.from({length:25-a},(_,i)=>a+i);
    const cells=hs.map(k=>`<button type="button" class="hr" data-th="${k}" aria-pressed="${k===cur}"><b>${h12(k===cur?v:k*60)}</b><small>${ap(k*60)}</small></button>`);
    if(cur>=0&&cur<24){const i=hs.indexOf(cur);cells.splice(Math.min(hs.length,(Math.floor(i/4)+1)*4),0,`<div class="qs" style="--n:4;--x:${i%4}">${[0,15,30,45].map(x=>`<button type="button" data-tq="${cur*60+x}" aria-pressed="${v===cur*60+x}">${h12(cur*60+x)}</button>`).join("")}</div>`)}
    const p=document.createElement("div");p.className="tpp hrs";p.innerHTML=cells.join("")+("opt"in b.dataset&&v!=null?`<button type="button" class="btn soft sm" data-tn>${t("بێ بێهنڤەدان")}</button>`:"");b.closest(".two").after(p)};
  const set=(v,close)=>{const inp=root.elements[open];inp.value=v??"";$(`[data-tp="${open}"]`,root).innerHTML=tpv(v);const k=open;if(close)open=null;show();done?.(k,v)};
  root.addEventListener("click",e=>{const d=e.target.closest("button")?.dataset;if(!d)return;
    if(d.tp){open=open===d.tp?null:d.tp;show()}else if(d.th)set(+d.th*60,+d.th===24);else if(d.tq)set(+d.tq,true);else if("tn"in d)set(null,true)});
}
const tval=x=>x.value===""?null:+x.value;
function editHours(k){
  const h=D.hours.find(x=>x.dow===k);
  sheet({k:"hour",back:OPEN.hours,title:dn(k),sub:t("دەمێن كاری"),body:`<div class="two">${tp("o",t("ڤەكرن"),h.open_min)}${tp("c",t("گرتن"),h.close_min)}</div><div class="two">${tp("bs",t("بێهنڤەدان ژ"),h.break_start,1)}${tp("be",t("هەتا"),h.break_end,1)}</div><label class="swl">${t("بۆ هەمی ڕۆژێن كاری")}<input class="sw" type="checkbox" name="all"></label>`,init:f=>bindTp(f),save:async f=>{
    const r={open_min:tval(f.o),close_min:tval(f.c),break_start:tval(f.bs),break_end:tval(f.be)};
    if(r.close_min<=r.open_min)return toast(t("دەمێ گرتنێ دڤێت پشتی یێ ڤەكرنێ بیت."));
    if((r.break_start==null)!==(r.break_end==null)||r.break_start!=null&&r.break_end<=r.break_start)return toast(t("دەمێ بێهنڤەدانێ یێ دروست نینە."));
    done(await act(()=>api.saveHours(f.all.checked?D.hours.filter(x=>!x.closed||x.dow===k).map(x=>({dow:x.dow,closed:x.dow===k?false:x.closed,...r})):[{dow:k,closed:false,...r}]),t("دەم هاتنە پاشەكەفتكرن")))}});
}
const tgToken=v=>(v.match(/\d{6,}:[\w-]{30,}/)||[""])[0];
const TGERR=e=>t({format:"(Token) یێ دروست نینە. نموونە: 123456789:ABC... هەمیێ كۆپی بكە.",401:"(Telegram) ڤی (Token)ی ناناسیت. وێ ژ (BotFather) دوبارە كۆپی بكە.",404:"(Telegram) ڤی (Token)ی ناناسیت. وێ ژ (BotFather) دوبارە كۆپی بكە.",400:"(Chat ID) خەلەتە. ل (bot)ێ خۆ (Start) بكە، پاشی «هژمارا من ببینە».",403:"(bot) نەشێت نامەیێ بۆ تە بهنێریت. ڤەكە و (Start) بكە.",409:"ئەڤ (bot)ە ل جهەكێ دی كار دكەت. ئێكێ نوی چێكە.",login:"دوبارە بچە ژوور، پاشی هەول بدە."}[e?.message]||ERR.net);
const tg=async(token,method,b)=>{if(!token)throw Error("format");let r;try{r=await(await fetch("/api/telegram",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+await api.token?.()},body:JSON.stringify({token,method,...b})})).json()}catch{throw Error("net")}if(!r.ok)throw Error(r.code);return r.result};


// دەمێن ئێك ڕۆژێ: كار دكەم یان نە، ژ كەنگی هەتا كەنگی، و كیژ دەم نەشێم
function editDay(){
  const w=hoursOf(day)||{open_min:600,close_min:1320},l=inR(day,day),bk=l.filter(real),bad=new Set();
  let on=!isOff(day),o=w.open_min,c=w.close_min;const hit=(m,x)=>x.start_min<m+30&&m<x.start_min+x.dur_min;
  for(let m=0;m<1440;m+=30)if(l.some(x=>!real(x)&&hit(m,x)))bad.add(m);
  const first=m=>Math.floor(m/30)*30;
  const draw=()=>{const chips=[];for(let m=first(o);m<c;m+=30){const k=bk.some(x=>hit(m,x));chips.push(`<button type="button" class="hr${k?" bk":""}" data-h30="${m}" aria-pressed="${!k&&bad.has(m)}" ${k?"disabled":""}><b>${time(m)}</b>${k?`<small>${t("گرتی")}</small>`:""}</button>`)}
    sheet({k:"day",title:t("دەمێن ڤێ ڕۆژێ"),sub:longDay(day),init,save,body:`<label class="swl">${t("ئەز ل ڤێ ڕۆژێ كار دكەم")}<input class="sw" type="checkbox" name="on" ${on?"checked":""}></label>
    ${on?`<div class="two">${tp("o",t("بەردەستم ژ"),o)}${tp("c",t("هەتا"),c)}</div><div><b>${t("كیژ دەم تو نەشێی كار بكەی؟")}</b><p class="mute">${t("كلیك ل وان دەمان بكە؛ دێ سۆر بن و كڕیار نەشێن بگرن.")}</p></div><div class="hrs h30">${chips.join("")}</div>`:""}`})};
  const init=f=>{f.on.onchange=()=>{on=f.on.checked;draw()};
    bindTp(f,()=>{const a=tval(f.o),b=tval(f.c);if(b>a){o=a;c=b;const x=$(".tpp",f);if(!x)draw()}});
    $$("[data-h30]",dlg).forEach(b=>b.onclick=()=>{const m=+b.dataset.h30;bad.has(m)?bad.delete(m):bad.add(m);b.setAttribute("aria-pressed",bad.has(m))});
  },save=async f=>{
      if(on){o=tval(f.o);c=tval(f.c);if(c<=o)return toast(t("دەمێ گرتنێ دڤێت پشتی یێ ڤەكرنێ بیت."))}
      else if(bk.some(x=>x.status==="booked")&&!await ask(t("ل ڤێ ڕۆژێ ژڤان هەنە و دێ مینن. ڕۆژێ بگرم؟"),t("بگرە")))return;
      const wk=D.hours.find(x=>x.dow===dow(day)),same=wk&&!wk.closed&&wk.open_min===o&&wk.close_min===c,runs=[];
      if(on)for(let m=first(o);m<c;m+=30)if(bad.has(m)&&!bk.some(x=>hit(m,x))){const a=Math.max(m,o),z=Math.min(m+30,c),p=runs.at(-1);if(p&&p[1]===a)p[1]=z;else runs.push([a,z])}
      if(await act(async()=>{await api.setOff(day,!on);if(on){await api.setDay(day,same?null:{open_min:o,close_min:c});await api.setBlocks(day,runs)}},t("هاتە پاشەكەفتكرن")))dlg.close()};
  draw();
}
async function changeSt(d){
  if(d.st==="cancelled"&&!await ask(t("پشتڕاستی؟ دەم دێ بۆ كڕیارێن دی ڤەبیت."),t("بەلێ")))return;
  if(dlg.open)dlg.close();setStatus(d.id,d.st,d.st==="cancelled"?t("ژڤان هاتە هەلوەشاندن"):"");
}
dlg.addEventListener("click",async e=>{
  if(e.target===dlg){if(!SH?.save)dlg.close();return}
  const b=e.target.closest("button"),d=b?.dataset;if(!d)return;
  if("x"in d){if(!d.x&&SH?.back)SH.back();else dlg.close()}
  else if(d.st)changeSt(d);
  else if(d.del){if(await ask(t("ڤێ خزمەتێ ژێ ببەم؟"),t("ژێ ببە")))done(await act(()=>api.delService(+d.del),t("خزمەت هاتە ژێبرن")))}
  else if(d.h)editHours(+d.h);
  else if(d.col){SD.color=d.col;document.documentElement.style.setProperty("--red",d.col);OPEN.color()}
  else if("cover0"in d){delete SD.cover;delete SD.pos;OPEN.cover()}
  else if(d.mc){const i=+d.mc,[x]=SD.cats.splice(i,1);SD.cats.splice(i+ +d.by,0,x);OPEN.cats()}
  else if("addcat"in d){SD.cats.push({id:"c"+Date.now(),ku:"",ar:""});OPEN.cats();$$("[data-cat][data-l=ku]",dlg).at(-1).focus()}
  else if(d.delcat){if(await ask(t("ڤی بەشی ژێ ببەم؟ خزمەتێن وی دێ چنە بەشێ ئێكێ."),t("ژێ ببە"))){SD.cats.splice(+d.delcat,1);OPEN.cats()}}
  else if("tgfind"in d){const f=$("form",dlg).elements,k=tgToken(f.token.value);try{const u=await tg(k,"getUpdates"),c=[...u].reverse().map(x=>x.message?.chat).find(Boolean);f.token.value=k;if(!c)return toast(t("هێشتا چ نامە نینن. (bot)ێ خۆ ڤەكە و (Start) بكە، پاشی دوبارە هەول بدە."));f.chat_id.value=c.id;toast(t("هاتە دیتن")+": "+esc(c.first_name||c.title||c.id))}catch(e){toast(TGERR(e))}}
});
dlg.addEventListener("input",e=>{const x=e.target,d=x.dataset;
  if(d.tx){(SD.texts[d.tx]??={})[d.l]=x.value;if(d.l===lang)$$("[data-pv]",dlg).forEach(p=>{if(p.dataset.pv===d.tx)p.textContent=x.value.trim()||dflt(d.tx,lang)})}
  else if(d.cat)SD.cats[+d.cat][d.l]=x.value;
  else if(d.pos){SD.pos={...(SD.pos||{}),[d.pos]:+x.value};$(".phone img",dlg).style.cssText=cvStyle(SD);$("[data-cover0]",dlg).disabled=false}});
dlg.addEventListener("change",async e=>{const x=e.target,d=x.dataset;
  if("cover"in d){const u=await photo(x,1900);if(u&&SD){SD.cover=u;delete SD.pos;OPEN.cover()}}
  else if(d.on){const h=D.hours.find(q=>q.dow==d.on),o=h.closed;await quick(()=>h.closed=!o,()=>h.closed=o,()=>api.saveHours([{...h,closed:!o}]));if(SH?.k==="hours")OPEN.hours()}});
main.onclick=async e=>{
  const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(d.st)changeSt(d);
  else if("again"in d)start();
  else if("add"in d)openFlow(d.at?+d.at:undefined);
  else if("cal"in d){calOpen=!calOpen;month=day.slice(0,7);paint();needMonth(month)}
  else if(d.day){day=d.day;hr=null;if(b.closest(".quick"))calOpen=false;paint();needMonth(day.slice(0,7))}
  else if(d.mon){month=shiftMonth(month,+d.mon);paint();needMonth(month)}
  else if(d.hr){const k=+d.hr;hr=hr===k?null:k;qt=null;paint()}
  else if(d.qt){qt=+d.qt;paint()}
  else if("rest"in d){// ژ دەمێ هەلبژارتی هەتا دوماهیا وێ دەمژمێرێ یان ژڤانێ بهێت
    const r=openRanges(day,D,inR(day,day),14).find(([a,b])=>qt>=a&&qt<b),x={day,start_min:qt,dur_min:Math.min(r[1],hr*60+60)-qt,source:"block"},id="tmp"+Date.now();hr=null;
    quick(()=>BK.set(id,{...x,id,customer:"",status:"booked",price:0}),()=>BK.delete(id),async()=>{const b=await api.add(x);BK.delete(id);BK.set(b.id,b);paint()})}
  else if("dayedit"in d)editDay();
  else if(d.b)openBooking(BK.get(d.b));
  else if(d.hx)openBooking(BK.get(d.hx)||HX.find(x=>x.id===d.hx));
  else if(d.hk){if(hk!==d.hk){hk=d.hk;HX=null;hEnd=false;paint()}}
  else if("more"in d)more();
  else if(d.per){per=d.per;si=null;paint()}
  else if(d.met){met=d.met;paint()}
  else if(d.si){si=+d.si;paint()}
  else if("addsvc"in d)editService({});
  else if(d.svc)editService(D.services.find(s=>s.id==d.svc));
  else if(d.ms){const g=groups(),l=g.find(([c])=>c.id===d.c)[1],i=+d.ms,[x]=l.splice(i,1);l.splice(i+ +d.by,0,x);
    const ch=g.flatMap(q=>q[1]).map((s,k)=>[s,k,s.sort]).filter(([s,k])=>s.sort!==k);quick(()=>ch.forEach(([s,k])=>s.sort=k),()=>ch.forEach(([s,,o])=>s.sort=o),()=>Promise.all(ch.map(([s,k])=>api.saveService({id:s.id,sort:k}))))}
  else if(d.open)OPEN[d.open]();
  else if("bell"in d){await Notification.requestPermission();paint()}
  else if(b.id==="out"){api.logout();ready=false;HX=ST=null;if(DEMO)location.href="./";else start()}
};

let ac;addEventListener("pointerdown",()=>{ac??=new AudioContext()},{once:true});
function beep(){if(!ac)return;[660,880].forEach((q,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.18;o.frequency.value=q;g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.3)})}
// ژڤانێن نوی و هەلوەشاندن
function news(f,x){
  const go=b=>()=>{if(dlg.open)dlg.close();tab="day";day=b.day;month=day.slice(0,7);hr=null;$("#flow").hidden=true;$("#app").hidden=false;anim=true;paint()};
  const nb=f.filter(b=>b.source==="web"&&!told.has(b.id)),nx=x.filter(b=>!toldX.has(b.id));f.forEach(b=>told.add(b.id));x.forEach(b=>toldX.add(b.id));
  if(nx.length){const b=nx[0];beep();toast(`<b>${t("كڕیاری هەلوەشاند")}: ${esc(b.customer)}</b><br>${dayName(b.day)} ${time(b.start_min)}، ${esc(b.note)}`,go(b))}
  if(nb.length){const b=nb.at(-1);beep();toast(`<b>${t("ژڤانەكێ نوی")}: ${esc(b.customer)}</b><br>${esc(svcNames(b,D))}، ${dayName(b.day)} ${time(b.start_min)}`,go(b));
    if("Notification"in window&&Notification.permission==="granted")try{new Notification(t("ژڤانەكێ نوی")+": "+b.customer,{body:`${b.service_name}، ${dayName(b.day)} ${hm(b.start_min)}`,icon:"icon.svg"})}catch{}}
  return nb.length+nx.length;
}
let polling=false;
async function poll(){
  if(!ready||polling||document.hidden)return;polling=true;
  try{
    if(Date.now()-lastLoad>18e4){await load()}
    else{const since=new Date(Date.now()-36e5).toISOString(),[f,x]=await Promise.all([api.fresh(since),api.cancelled(new Date(Date.now()-2*864e5).toISOString()).catch(()=>CX)]);
      f.forEach(b=>{if(!told.has(b.id))BK.set(b.id,b)});x.forEach(b=>BK.delete(b.id));CX=x;if(news(f,x)&&tab==="history"){HX=null;more()}}
    if(tab==="day"&&!dlg.open&&!$("#app").hidden)paint();
  }catch{}finally{polling=false}
}
setInterval(poll,DEMO?3000:12000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden){lastLoad=0;poll()}});
applyLang();
start().catch(e=>{console.error(e);toast(t(ERR.net))});

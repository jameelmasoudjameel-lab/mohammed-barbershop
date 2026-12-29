"use strict";
let D,mine=[],doneB=null;
// ژڤانێن ڤێ مۆبایلێ ل سەر ئامیری دمینن هەتا دەمێ وان خلاس دبیت یان دهێنە هەلوەشاندن
const MK="barber-mine",saved=()=>{try{return(JSON.parse(localStorage.getItem(MK))||[]).map(x=>typeof x==="string"?{id:x}:x)}catch{return[]}},save=v=>{try{localStorage.setItem(MK,JSON.stringify(v))}catch{}};
// ژڤانێن ژ (Safari) هاتینە ئەپێ (سەحكە app.js)
{const q=new URLSearchParams(location.search).get("t");if(q){let had=[];try{had=JSON.parse(localStorage.getItem("barber-imp"))||[]}catch{}
  const add=q.split(",").filter(x=>/^[\w-]{6,40}$/.test(x)&&!had.includes(x)&&!saved().some(b=>b.id===x)).slice(0,5);
  if(add.length)save([...saved(),...add.map(id=>({id}))]);try{localStorage.setItem("barber-imp",JSON.stringify([...had,...add].slice(-40)))}catch{}history.replaceState(null,"","/")}}
const ended=b=>b.day<today()||b.day===today()&&b.start_min+(b.dur_min||30)<=nowMin();
const V2=()=>D.settings.content!=null;
$("#demo").hidden=!DEMO;
const view=v=>{for(const k of["home","flow","done"])$("#"+k).hidden=k!==v;$("meta[name=theme-color]").content=v==="home"?"#1a1614":"#f2f2f2";scrollTo(0,0)};
const flow=makeFlow($("#flow"),{onExit:()=>goHome(),onDone:b=>{const{html,...x}=b;save([...saved(),x]);mine=saved().filter(q=>q.day&&!ended(q));doneB=b;drawDone();view("done");loadMine()}});
const goHome=()=>{doneB=null;drawHome(true);view("home")},book=()=>{flow.open();view("flow");refresh()};
async function loadMine(){
  let l=saved();
  if(l.length)try{l=(await api.mine(l.map(b=>b.id))).filter(b=>!b.status||["booked","cancelled"].includes(b.status))}catch{}
  mine=l.filter(b=>b.day&&!ended(b)).sort((a,b)=>a.day+String(a.start_min).padStart(4,0)<b.day+String(b.start_min).padStart(4,0)?-1:1);save(mine);
  if(!$("#home").hidden&&!doneB)drawHome();
}
// ژمارەكا بەرەڤاژی هەتا دەمێ ژڤانی
const due=b=>Date.parse(b.day+"T00:00:00Z")+b.start_min*6e4-3*36e5;
function left(ms){
  if(ms<=0)return `<p class="cdn">${t("نوكە دەمێ تە یە، كەرەم كە.")}</p>`;
  const s=Math.floor(ms/1000),c=[[Math.floor(s/86400),"ڕۆژ"],[Math.floor(s/3600)%24,"دەمژمێر"],[Math.floor(s/60)%60,"خولەك"],[s%60,"چركە"]];if(!c[0][0])c.shift();
  return c.map(([v,x])=>`<span><b class="n">${String(v).padStart(2,"0")}</b><small>${t(x)}</small></span>`).join("");
}
const cd=b=>`<div class="cd" role="timer" data-cd="${due(b)}">${left(due(b)-Date.now())}</div>`;
setInterval(()=>$$("[data-cd]").forEach(e=>{const h=left(e.dataset.cd-Date.now());if(e._h!==h){e._h=h;e.innerHTML=h}}),1000);
const ticket=b=>b.status==="cancelled"?`<article class="tk" data-k="${b.id}"><p class="tkx">${t("سەرتراشی ئەڤ ژڤانە هەلوەشاند.")}</p><p>${longDay(b.day)}، ${time(b.start_min)}</p><button type="button" data-seen="${b.id}">${t("باشە")}</button></article>`
  :`<article class="tk" data-k="${b.id}"><header><div><small>${t("ژڤانێ تە")}</small><b>${dayName(b.day)}</b><small>${dn(dow(b.day))} ${n(dm(b.day))}</small></div><strong>${time(b.start_min)}</strong></header>${cd(b)}<footer><p>${esc(svcNames(b,D))}</p><button type="button" data-x="${b.id}">${t("هەلوەشینە")}</button></footer></article>`;
// بەرگ: وێنە، زمان، پەیوەندی، ژڤانێن من و دوگما گرتنێ
function drawHome(anim){
  const s=D.settings,web=u=>/^https:\/\//.test(u||""),act=mine.filter(b=>b.status!=="cancelled").length;document.title=inLang(s);
  const el=$("#home");if(anim){el.className="";void el.offsetWidth;el.className="in"}
  morph(el,`<img class="cv" data-k="cv" src="${cvSrc(CT)}" style="${cvStyle(CT)}" alt="" fetchpriority="high" decoding="sync"><header>${langSwitch()}<nav>${APP?"":`<button type="button" data-install aria-label="${t("بكە ئەپ ل سەر شاشێ")}">${I.app}</button>`}${s.phone?`<a href="tel:${esc(cleanPhone(s.phone))}" aria-label="${t("پەیوەندی")}">${I.tel}</a>`:""}${web(s.map_url)?`<a href="${esc(s.map_url)}" target="_blank" rel="noopener" aria-label="${t("جهـ")}">${I.pin}</a>`:""}${web(s.instagram_url)?`<a href="${esc(s.instagram_url)}" target="_blank" rel="noopener" aria-label="Instagram">${I.insta}</a>`:""}</nav></header>
  <h1 class="vh">${esc(inLang(s))}</h1>
  ${mine.length?`<div class="tks${mine.length>1?" many":""}">${mine.map(ticket).join("")}</div>`:`<div class="cl"><b>${t("بخێر هاتی")}</b><span>${t("دەمێ ب دلێ خۆ هەلبژێرە،")}<br>${t("كورسیا تە یا ئامادەیە.")}</span></div>`}
  ${act<3?`<button class="btn" data-book>${t(act?"ژڤانەكێ دی بگرە":"ژڤانەكی بگرە")}</button>`:""}`);
}
function drawDone(){if(doneB)$("#done").innerHTML=`<div class="page fin"><div class="tick">${I.ok}</div><h1>${t("ژڤانێ تە هاتە گرتن")}</h1><p class="mute">${t("ل دەمێ خۆ وەرە، جهێ تە یێ پاراستیە.")}</p><div class="pass"><img class="logo" src="logo.svg" alt="Mohammed Barbershop">${cd(doneB)}<div class="cut"></div>${doneB.html}</div><p class="mute">${t("ل سەر پەرێ سەرەكی دێ بینی كا چەند مایە بۆ ژڤانێ تە.")}</p>${APP?"":`<button type="button" class="btn wht" data-install>${I.app}${t("بكە ئەپ ل سەر شاشێ")}</button>`}<button class="btn" data-home>${t("ڤەگەڕە پەرێ سەرەكی")}</button></div>`}
// هەلوەشاندن: كڕیار دڤێت ئەگەرەكی بنڤیسیت
const why=()=>new Promise(r=>{const d=document.createElement("dialog"),q=["كارەك بۆ من چێبوو","ئەز نەساخم","دێ دەمەكێ دی گرم"];
  d.innerHTML=`<form><div><h2>${t("بۆچی تە ڤێت هەلوەشینی؟")}</h2><p class="mute">${t("ئەگەرێ خۆ بنڤیسە، دا سەرتراش بزانیت.")}</p></div><div class="chips">${q.map(x=>`<button type="button" data-q>${t(x)}</button>`).join("")}</div><label class="field"><span class="vh">${t("ئەگەر")}</span><textarea name="note" rows="3" maxlength="300"></textarea></label><button class="btn red" disabled>${t("ژڤانی هەلوەشینە")}</button><button type="button" class="btn soft" data-no>${t("نەهەلوەشینە")}</button></form>`;
  const f=$("form",d),a=f.note,ok=()=>$(".btn.red",d).disabled=a.value.trim().length<3;let v=null;a.oninput=ok;
  d.onclick=e=>{const b=e.target.closest("button");if(e.target===d||b&&"no"in b.dataset)d.close();else if(b&&"q"in b.dataset){a.value=b.textContent;ok()}};
  f.onsubmit=e=>{e.preventDefault();v=a.value.trim();d.close()};d.onclose=()=>{d.remove();r(v)};document.body.append(d);d.showModal()});
document.addEventListener("click",async e=>{
  const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if("home"in d)goHome();
  else if("book"in d)book();
  else if(d.seen){mine=mine.filter(x=>x.id!==d.seen);save(mine);drawHome()}
  else if(d.x){let note;if(V2()){note=await why();if(!note)return}else if(!await ask(t("تو دخوازی ڤی ژڤانی هەلوەشینی؟"),t("هەلوەشینە")))return;
    try{await api.cancel(d.x,note);save(saved().filter(x=>x.id!==d.x));toast(t("ژڤان هاتە هەلوەشاندن"));await loadMine();await flow.refresh()}catch(q){toast(errText(q));loadMine()}}
});
window.rerender=()=>{if(!D)return;if(!$("#flow").hidden)flow.draw();else if(!$("#done").hidden)drawDone();drawHome()};
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&D){refresh().catch(()=>{});if(mine.length)loadMine()}});
setInterval(()=>{if(!document.hidden&&D&&mine.length&&!$("#home").hidden&&!$("dialog[open]"))loadMine()},30000);
// داتایێن دوماهیێ ل سەر مۆبایلێ دمینن، دا سایت ئێكسەر ڤەببیت؛ پاشی ب بێدەنگی دهێنە نویكرن
const CK="barber-site-"+(DEMO?"demo":"1"),cache=()=>{try{const c=JSON.parse(localStorage.getItem(CK));return c?.settings?c:null}catch{return null}};
let snap="";
async function refresh(){
  const d=await api.site(),k=JSON.stringify({...d,busy:0});const first=!D;
  if(first||k!==snap){snap=k;D=d;setContent(d.settings);try{localStorage.setItem(CK,JSON.stringify(d))}catch{}}
  flow.set(D,d.busy);
  if(first)boot();else window.rerender();
}
function boot(){mine=saved().filter(b=>b.day&&!ended(b));drawHome(true);view("home");
  (window.requestIdleCallback||setTimeout)(()=>D.services.forEach(s=>{new Image().src=ART.src(s.icon,1)}))}
applyLang();
{const c=cache();if(c){D=c;snap=JSON.stringify({...c,busy:0});setContent(c.settings);flow.set(c,c.busy);boot()}}
refresh().then(()=>loadMine()).catch(e=>{console.error(e);if(!D)$("#home").innerHTML=`<div class="page fin"><img class="logo" src="logo.svg" alt="Mohammed Barbershop"><p>${t(ERR.net)}</p></div>`});

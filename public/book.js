"use strict";
let D,mine=[],doneB=null;
const MK="barber-mine",saved=()=>{try{return JSON.parse(localStorage.getItem(MK))||[]}catch{return[]}},save=v=>{try{localStorage.setItem(MK,JSON.stringify(v))}catch{}};
$("#demo").hidden=!DEMO;
const view=v=>{for(const k of["home","flow","done"])$("#"+k).hidden=k!==v;$("meta[name=theme-color]").content=v==="home"?"#26211e":"#f2f2f2";scrollTo(0,0)};
const flow=makeFlow($("#flow"),{extra:tickets,onExit:()=>goHome(),onDone:async b=>{save([...saved(),b.id]);doneB=b;drawDone();view("done");await loadMine().catch(()=>{})}});
const goHome=()=>{doneB=null;drawHome();view("home")},book=o=>{flow.open(o);view("flow")};
async function loadMine(){const ids=saved();mine=ids.length?await api.mine(ids):[];save(mine.map(b=>b.id))}
function tickets(){return mine.map(b=>`<div class="ticket"><div><small>${t("ژڤانێ تە")}</small><b>${longDay(b.day)}</b><p>${esc(svcNames(b,D))}</p></div><strong>${time(b.start_min)}</strong><button type="button" data-x="${b.id}">${t("ژڤانی هەلوەشینە")}</button></div>`).join("")}
// بەرگ: وێنە، لۆگۆ، زمان، پەیوەندی و دوگما گرتنێ
function drawHome(){
  const s=D.settings,web=u=>/^https:\/\//.test(u||""),l=D.services.filter(x=>x.active).sort((a,b)=>a.sort-b.sort),main=l.filter(x=>(x.category||"main")==="main"),and=lang==="ar"?" و":" و ";document.title=inLang(s);
  const lines=[...main.slice(2).map(x=>inLang(x)),["kid","groom"].filter(k=>l.some(x=>x.category===k)).map(k=>t(CATS[k])).join(and)].filter(Boolean);
  $("#home").innerHTML=`<img class="cv" src="img/cover.jpg" alt=""><header>${langSwitch()}<nav>${s.phone?`<a href="tel:${esc(cleanPhone(s.phone))}" aria-label="${t("پەیوەندی")}">${I.tel}</a>`:""}${web(s.map_url)?`<a href="${esc(s.map_url)}" target="_blank" rel="noopener" aria-label="${t("جهـ")}">${I.pin}</a>`:""}${web(s.instagram_url)?`<a href="${esc(s.instagram_url)}" target="_blank" rel="noopener" aria-label="Instagram">${I.insta}</a>`:""}</nav></header>
  <h1><img src="logo.svg" alt="${esc(inLang(s))}"></h1>
  <div class="cl"><b>${t(CATS.main)}</b>${lines.map(x=>`<span>${esc(x)}</span>`).join("")}</div>
  <button class="btn" data-book>${t("ژڤانەكی بگرە")}</button>`;
}
function drawDone(){if(doneB)$("#done").innerHTML=`<div class="page fin"><div class="tick">${I.ok}</div><h1>${t("ژڤانێ تە هاتە گرتن")}</h1><p class="mute">${t("ل دەمێ خۆ وەرە، جهێ تە یێ پاراستیە.")}</p><div class="pass"><img class="logo" src="logo.svg" alt="Mohammed Barbershop"><div class="cut"></div>${doneB.html}</div><button class="btn" data-home>${t("ڤەگەڕە پەرێ سەرەكی")}</button></div>`}
document.addEventListener("click",async e=>{
  const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if("home"in d)goHome();
  else if("book"in d)book();
  else if(d.x){if(!await ask(t("تو دخوازی ڤی ژڤانی هەلوەشینی؟"),t("هەلوەشینە")))return;
    try{await api.cancel(d.x);await loadMine();await flow.refresh();flow.draw();toast(t("ژڤان هاتە هەلوەشاندن"))}catch(q){toast(errText(q))}}
});
window.rerender=()=>{if(!D)return;if(!$("#flow").hidden)flow.draw();else if(!$("#done").hidden)drawDone();drawHome()};
applyLang();
(async()=>{D=await api.pub();await flow.load(D);await loadMine();drawHome();view("home")})().catch(e=>{console.error(e);$("#home").innerHTML=`<div class="page fin"><img class="logo" src="logo.svg" alt="Mohammed Barbershop"><p>${t(ERR.net)}</p></div>`});

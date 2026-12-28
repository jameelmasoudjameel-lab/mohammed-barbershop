"use strict";
let D,mine=[],doneB=null;
const MK="barber-mine",saved=()=>{try{return JSON.parse(localStorage.getItem(MK))||[]}catch{return[]}},save=v=>{try{localStorage.setItem(MK,JSON.stringify(v))}catch{}};
$("#demo").hidden=!DEMO;
const view=v=>{for(const k of["home","flow","done"])$("#"+k).hidden=k!==v;$("meta[name=theme-color]").content=v==="home"?"#1f1f1f":"#f2f2f2";scrollTo(0,0)};
const flow=makeFlow($("#flow"),{extra:tickets,onExit:()=>goHome(),onDone:async b=>{save([...saved(),b.id]);doneB=b;drawDone();view("done");await loadMine().catch(()=>{})}});
const goHome=()=>{doneB=null;drawHome();view("home");requestAnimationFrame(()=>drawHome.start?.())},book=o=>{flow.open(o);view("flow")};
async function loadMine(){const ids=saved();mine=ids.length?await api.mine(ids):[];save(mine.map(b=>b.id))}
function tickets(){return mine.map(b=>`<div class="ticket"><div><small>${t("ژڤانێ تە")}</small><b>${longDay(b.day)}</b><p>${esc(svcNames(b,D))}</p></div><strong>${time(b.start_min)}</strong><button type="button" data-x="${b.id}">${t("ژڤانی هەلوەشینە")}</button></div>`).join("")}
// پەرێ دەستپێكێ: وێنەیێ پشتێ ل دویڤ سلایدێ دهێتە گوهۆڕین
let slideAt=0,slideT;
function drawHome(){
  const s=D.settings,web=u=>/^https:\/\//.test(u||""),l=D.services.filter(x=>x.active).sort((a,b)=>a.sort-b.sort);document.title=inLang(s);
  $("#home").innerHTML=`<div class="bgs" aria-hidden="true">${l.map(x=>`<div>${ART.bg(x.icon)}</div>`).join("")}</div>
  <header class="htop">${langSwitch()}<div class="hic">${s.phone?`<a href="tel:${esc(cleanPhone(s.phone))}" aria-label="${esc(s.phone)}">${I.tel}</a>`:""}${web(s.map_url)?`<a href="${esc(s.map_url)}" target="_blank" rel="noopener" aria-label="${t("جهێ مە")} (Google Maps)">${I.pin}</a>`:""}${web(s.instagram_url)?`<a href="${esc(s.instagram_url)}" target="_blank" rel="noopener" aria-label="Instagram">${I.insta}</a>`:""}</div></header>
  <div class="brand"><img src="logo.png" alt="Mohammed Barbershop"><h1>${esc(inLang(s))}</h1></div>
  <div class="slider" id="slider" tabindex="0" aria-label="${t("خزمەتێن مە")}">${l.map((x,i)=>`<button data-slide="${i}" data-id="${x.id}" aria-label="${esc(inLang(x))}">${ART.icon(x.icon)}</button>`).join("")}</div>
  <div class="cap2" id="cap"></div><div class="dots" id="dots" aria-hidden="true">${l.map(()=>"<i></i>").join("")}</div>
  <div class="hgo"><button class="btn go" data-book>${t("ژڤانەكی بگرە")}<i>${I.arrow}</i></button></div>`;
  const sl=$("#slider"),cs=[...sl.children],bgs=$$(".bgs div"),dots=$$("#dots i");let cur=-1,q;
  const go=(i,how="smooth")=>{const r=sl.getBoundingClientRect(),c=cs[i].getBoundingClientRect();sl.scrollBy({left:c.left+c.width/2-r.left-r.width/2,behavior:how})};
  const paint=()=>{const r=sl.getBoundingClientRect();if(!r.width)return;let best=0,bd=9;cs.forEach((e,i)=>{const w=e.offsetWidth,off=(e.getBoundingClientRect().left+e.getBoundingClientRect().width/2-r.left-r.width/2)/w,k=Math.max(-1,Math.min(1,off));e.style.setProperty("--d",k.toFixed(3));e.style.setProperty("--k",Math.abs(k).toFixed(3));if(Math.abs(off)<bd){bd=Math.abs(off);best=i}});
    if(best!==cur){cur=slideAt=best;bgs.forEach((e,i)=>e.classList.toggle("on",i===best));dots.forEach((e,i)=>e.classList.toggle("on",i===best));$("#cap").innerHTML=`<b>${esc(inLang(l[best]))}</b>`}};
  sl.onscroll=()=>{q??=requestAnimationFrame(()=>{q=null;paint()})};
  drawHome.go=go;drawHome.start=()=>{if(!cs.length)return;if(slideAt>=cs.length)slideAt=0;go(slideAt,"instant");paint();clearInterval(slideT);
    if(!matchMedia("(prefers-reduced-motion:reduce)").matches)slideT=setInterval(()=>{if(document.hidden||$("#home").hidden)return;go((cur+1)%cs.length)},4200)};
  for(const ev of["pointerdown","touchstart","keydown","wheel"])sl.addEventListener(ev,()=>clearInterval(slideT),{passive:true});
  if(!$("#home").hidden)requestAnimationFrame(drawHome.start);
}
function drawDone(){if(doneB)$("#done").innerHTML=`<div class="page fin"><div class="tick">${I.ok}</div><h1>${t("ژڤانێ تە هاتە گرتن")}</h1><p class="mute">${t("ل دەمێ خۆ وەرە، جهێ تە یێ پاراستیە.")}</p><div class="pass"><img class="logo" src="logo.png" alt="Mohammed Barbershop"><div class="cut"></div>${doneB.html}</div><button class="btn" data-home>${t("ڤەگەڕە پەرێ سەرەكی")}</button></div>`}
document.addEventListener("click",async e=>{
  const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if("home"in d)goHome();
  else if("book"in d)book();
  else if(d.slide){clearInterval(slideT);if(+d.slide===slideAt)book({pick:[+d.id]});else drawHome.go(+d.slide)}
  else if(d.x){if(!await ask(t("تو دخوازی ڤی ژڤانی هەلوەشینی؟"),t("هەلوەشینە")))return;
    try{await api.cancel(d.x);await loadMine();await flow.refresh();flow.draw();toast(t("ژڤان هاتە هەلوەشاندن"))}catch(q){toast(errText(q))}}
});
window.rerender=()=>{if(!D)return;if(!$("#flow").hidden)flow.draw();else if(!$("#done").hidden)drawDone();drawHome()};
applyLang();
(async()=>{D=await api.pub();await flow.load(D);await loadMine();drawHome();view("home");requestAnimationFrame(()=>drawHome.start?.())})().catch(e=>{console.error(e);$("#home").innerHTML=`<div class="page fin"><img class="logo" src="logo.png" alt="Mohammed Barbershop"><p>${t(ERR.net)}</p></div>`});

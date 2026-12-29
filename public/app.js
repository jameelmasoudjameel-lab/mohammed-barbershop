"use strict";
// ئەپ: دانان ل سەر شاشێ، نویكرنا وەشانێ، دوگما (Back) و ئاگەهداریا بێ ئینتەرنێتی
const UA=navigator.userAgent,IOS=/iP(hone|ad|od)/.test(UA)||/Macintosh/.test(UA)&&navigator.maxTouchPoints>1,ANDROID=/Android/.test(UA),INAPP=/Instagram|FBAN|FBAV|Telegram|Snapchat|TikTok|musical_ly/i.test(UA);
let ask1=null;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();ask1=e});
addEventListener("appinstalled",()=>{ask1=null;if(BARBER)try{localStorage.setItem("barber-app","1")}catch{}$$("dialog.inst").forEach(d=>d.close());toast(t("ئەپ هاتە دانان ل سەر شاشێ"));window.rerender?.()});
const shareIcon=svg('<path d="M12 15V4M8 7.500 12 3.500l4 4M7 11H5.500v9h13v-9H17"/>'),plusIcon=svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/>'),dotsIcon=svg('<path d="M12 5.500v.01M12 12v.01M12 18.500v.01" stroke-width="3.500"/>'),hdots=svg('<path d="M5.500 12h.01M12 12h.01M18.500 12h.01" stroke-width="3.500"/>'),moreIcon=svg('<path d="m6 9 6 6 6-6"/>');
// (iPhone) ڕێ نادەت سایت بخۆ ئەپێ دانیت؛ لەوا پێنگاڤ ل دویڤ وەشانا (Safari) نیشان ددەین
const SAF=/CriOS|FxiOS|EdgiOS/.test(UA)?0:+(UA.match(/Version\/(\d+)/)||[])[1]||0;
async function install(){
  if(ask1){const p=ask1;ask1=null;p.prompt();await p.userChoice.catch(()=>{});return}
  // (iPhone): ئەپ و (Safari) بیرا جودا هەنە، لەوا ژڤانێن ڤێ مۆبایلێ د لینكی دا دچنە ئەپێ
  const back=location.pathname+location.search+location.hash;let moved=false;
  if(IOS&&!BARBER){const ids=saved().map(b=>b.id).filter(Boolean);if(ids.length){history.replaceState(null,"","/?t="+ids.join(","));moved=true}}
  const li=(i,x)=>`<li><i>${i}</i><span>${t(x)}</span></li>`,d=document.createElement("dialog");d.className="inst";
  const steps=INAPP?[li(dotsIcon,"ڤێ پەرێ د (Safari) یان (Chrome) دا ڤەكە: كلیك ل سێ خالان بكە، پاشی (Open in browser)."),li(plusIcon,"پاشی دوبارە ل ڤێ دوگمێ كلیك بكە.")]
    :IOS?[...(SAF>=26?[li(hdots,"ل خوارێ ل سێ خالان كلیك بكە."),li(shareIcon,"(Share) هەلبژێرە.")]:[li(shareIcon,"ل دوگما (Share) كلیك بكە.")]),li(moreIcon,"بەرەڤ خوارێ هەڕە یان (More) ڤەكە."),li(plusIcon,"(Add to Home Screen)، پاشی (Add).")]
    :ANDROID?[li(dotsIcon,"ل سێ خالان ل سەری (یان ل خوارێ) كلیك بكە."),li(plusIcon,"(Install app) یان (Add to Home screen) هەلبژێرە."),li(I.ok,"(Install) لێ بدە. تەمام!")]
    :[li(I.tel,"ڤی لینكی ل سەر مۆبایلێ ڤەكە و ل ڤێ دوگمێ كلیك بكە.")];
  d.innerHTML=`<div class="stack"><div class="ih"><img src="img/${BARBER?"barber":"app"}-192.png?3" alt=""><div><h2>${t("بكە ئەپ ل سەر شاشێ")}</h2><p class="mute">${t("بێ (App Store) و بێ پارە")}</p></div></div><ol class="is">${steps.join("")}</ol><button type="button" class="btn${IOS?" soft sm":""}">${t("باشە")}</button>${IOS&&SAF&&!INAPP?`<div class="ptr ${SAF>=26?"r":""}">${svg('<path d="M12 4v15M5.500 12.500 12 19l6.500-6.500"/>')}</div>`:""}</div>`;
  d.onclick=e=>{if(e.target===d||e.target.closest(".btn"))d.close()};d.onclose=()=>{d.remove();if(moved)history.replaceState(null,"",back)};document.body.append(d);d.showModal();
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-install],[data-noinstall]");if(!b)return;if("install"in b.dataset)install();else{try{localStorage.setItem("barber-app","1")}catch{}window.rerender?.()}});

// وەشانا نوی: دەمێ مۆبایل دزڤڕیتە ئەپێ و چ كار ڤەكری نینە، ب بێدەنگی دهێتە نویكرن
const idle=()=>!$("dialog[open]")&&$("#flow").hidden&&!(document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));
if("serviceWorker"in navigator&&(location.protocol==="https:"||window.SWTEST)){
  const had=!!navigator.serviceWorker.controller;let fresh=false;
  navigator.serviceWorker.addEventListener("controllerchange",()=>{if(had){fresh=true;if(document.hidden&&idle())location.reload()}});
  navigator.serviceWorker.register("/sw.js").then(r=>document.addEventListener("visibilitychange",()=>{if(fresh&&idle())location.reload();else if(!document.hidden)r.update().catch(()=>{})})).catch(()=>{});
}
// (Android): دوگما (Back) پەنجەرێ یان پێنگاڤێ دگریت، ئەپێ ناگریت
if(ANDROID){
  const root=()=>!$("dialog[open]")&&$("#flow").hidden&&(BARBER?!$("#login").hidden||tab==="day":$("#done").hidden);
  let mute=false;const sync=()=>setTimeout(()=>{const g=!!history.state?.g;if(root()){if(g){mute=true;history.back()}}else if(!g)history.pushState({g:1},"")},60);
  document.addEventListener("click",sync);document.addEventListener("close",sync,true);
  addEventListener("popstate",()=>{if(mute){mute=false;return}const d=$$("dialog[open]").at(-1);
    if(d)d.close();else if(!$("#flow").hidden)$("#flow [data-back]")?.click();else if(BARBER){if(tab!=="day")$('[data-tab="day"]')?.click()}else if(!$("#done").hidden)$("#done [data-home]")?.click();sync()});
}
const net=()=>{let b=$("#offl");if(navigator.onLine){b?.remove();return}if(!b){b=document.createElement("div");b.id="offl";b.setAttribute("role","status");document.body.append(b)}b.textContent=t("ئینتەرنێت نینە")};
addEventListener("online",()=>{net();document.dispatchEvent(new Event("visibilitychange"))});addEventListener("offline",net);net();

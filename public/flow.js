"use strict";
// گرتنا ژڤانی ب 3 پێنگاڤان: هەم بۆ كڕیاری، هەم بۆ سەرتراشی د داشبۆردی دا
function makeFlow(root,{admin=false,onDone,onExit,extra=()=>""}){
  let D,busy=[],pick=[],day=null,at=null,step=1,name="",phone="",err="",sending=false;
  const last=()=>addDays(today(),admin?60:D.settings.horizon_days),slack=()=>admin?D.settings.step_min-1:0;
  const hoursOf=d=>hoursFor(D,d),isOff=d=>{const h=hoursOf(d);return !h||h.closed||D.off.includes(d)};
  const list=()=>D.services.filter(s=>s.active).sort((a,b)=>a.sort-b.sort),chosen=()=>list().filter(s=>pick.includes(s.id));
  const dur=()=>chosen().reduce((a,s)=>a+s.dur_min,0),cost=()=>chosen().reduce((a,s)=>a+s.price,0);
  const free=d=>freeSlots(d,dur(),D,busy,slack());
  const loadBusy=async()=>{busy=await api.busy(today(),last())};
  const details=()=>`<div class="tick-l">${chosen().map(s=>`<div>${ART.icon(s.icon)}<span>${esc(inLang(s))}</span><b>${money(s.price)}</b></div>`).join("")}</div><dl><dt>${t("ڕۆژ")}</dt><dd>${longDay(day)}</dd><dt>${t("دەم")}</dt><dd class="cash">${range(at,at+dur())}</dd><dt>${t("بها")}</dt><dd>${money(cost())}</dd></dl>`;
  const steps=()=>`<ol class="steps">${["خزمەت","ڕۆژ و دەم","ناڤ و ژمارە"].map((x,i)=>{const k=i+1;return `<li class="${k<step?"past":k===step?"now":""}" ${k===step?'aria-current="step"':""}><button type="button" data-step="${k}" ${k<step?"":"disabled"}><i></i><span>${k<step?I.ok:n(k)} ${t(x)}</span></button></li>`}).join("")}</ol>`;
  const ask2=(a,b)=>`<div class="ask"><h2>${t(a)}</h2><p>${t(b)}</p></div>`;
  const bar=(txt,on,extra="")=>`<div class="cta">${extra}<button class="btn go" data-go ${on?"":"disabled"}>${txt}<i>${I.arrow}</i></button></div>`;
  const total=()=>pick.length?`<p class="tot"><span>${n(pick.length)} ${t("خزمەت")}، ${mins(dur())}</span><b>${money(cost())}</b></p>`:"";

  const catOf=s=>s.category||"main",row=s=>`<li><button type="button" class="sv" data-s="${s.id}" aria-pressed="${pick.includes(s.id)}">${ART.icon(s.icon)}<span class="g"><b>${esc(inLang(s))}</b><small>${mins(s.dur_min)}</small></span><strong>${money(s.price)}</strong><span class="chk">${I.ok}</span></button></li>`;
  function vServices(){
    const secs=Object.keys(CATS).map(k=>[k,list().filter(s=>catOf(s)===k)]).filter(x=>x[1].length);
    return extra()+ask2("چ خزمەت دخوازی؟","تو دشێی ژ ئێكێ پتر هەلبژێری.")+(secs.map(([k,l])=>`<section>${sh(t(CATS[k]))}<ul class="svl">${l.map(row).join("")}</ul></section>`).join("")||`<p>${t("هێشتا خزمەت نەهاتینە زێدەكرن.")}</p>`)+bar(t(pick.length?"بەردەوام ببە":"خزمەتەكێ هەلبژێرە"),pick.length,total());
  }
  function vDate(){
    const w0=addDays(today(),-((dow(today())+1)%7)),info=d=>d<today()||d>last()?{c:"x",dis:1}:isOff(d)?{c:"off",dis:1,l:t("بێهنڤەدان")}:free(d).length?{c:"ok",l:t("كاركرن")}:{c:"full",l:t("تژی")},cal=rolling(day,admin?addDays(today(),60):addDays(w0,34),info).replace(/<\/div>$/,`<div class="key"><span style="--c:#fff">${t("بەردەست")}</span><span style="--c:var(--tk)">${t("گرتی یان بێهنڤەدان")}</span><span style="--c:var(--red)">${t("یێ تە")}</span></div></div>`);
    let times="";
    if(day){
      // خشتێ دەمان: هەر ڕێز دەمژمێرەكە، هەر خانە 15 خولەكن
      const h=hoursOf(day),st=D.settings.step_min,l=free(day),mine=m=>at!=null&&m>=at&&m<at+dur(),rows=[];
      for(let k=Math.floor(h.open_min/60);k<Math.ceil(h.close_min/60);k++){const c=[];for(let m=k*60;m<k*60+60;m+=st)if(m>=h.open_min&&m<h.close_min)c.push(m);
        if(day===today()&&(k+1)*60<=nowMin()-slack())continue;
        rows.push(`<div class="tr" style="--c:${60/st}">${c.map(m=>{const ok=l.includes(m);return `<button type="button" data-m="${m}" ${ok?"":"disabled"} aria-pressed="${m===at}" class="${mine(m)&&m!==at?"in":""}" aria-label="${hm(m)}${ok?"":"، "+t("گرتی")}">${time(m)}</button>`}).join("")}</div>`)}
      times=`<section>${sh(longDay(day),`${n(l.length)} ${t("دەمێن ڤالا")}`)}${l.length?`<div class="tt">${rows.join("")}</div><div class="key"><span style="--c:#fff">${t("ڤالا")}</span><span style="--c:var(--tk)">${t("گرتی")}</span><span style="--c:var(--red)">${t("یێ تە")}</span></div>`:`<p>${t("چ دەم بۆ ئەڤرۆ نەماینە.")}</p>`}</section>`;
    }
    return ask2("كەنگی دێ هێی؟","ئەڤرۆ یان سوباهی بگرە، یان ڕۆژەكا دی ژ كالێندەری.")+`<section>${sh(t("ڕۆژ"))}<div class="quick">${[0,1].map(i=>{const d=addDays(today(),i),off=isOff(d),k=off?0:free(d).length;return `<button type="button" data-day="${d}" ${k?"":"disabled"} aria-pressed="${d===day}"><b>${dayName(d)}</b><small>${dn(dow(d))} ${n(dm(d))}</small><span>${k?`${n(k)} ${t("دەمێن ڤالا")}`:t(off?"بێهنڤەدان":"گرتی")}</span></button>`}).join("")}</div>${cal}</section>`+times
      +bar(t(at==null?"دەمەكی هەلبژێرە":"بەردەوام ببە"),at!=null,`<p class="tot"><span>${t("دەمێ پێدڤی")}: ${mins(dur())}</span>${at==null?"":`<b class="cash">${range(at,at+dur())}</b>`}</p>`);
  }
  const vWho=()=>`<form id="who" novalidate>${ask2("ژڤان ب ناڤێ كێ بیت؟","ناڤ و ژمارێ بنڤیسە، پاشی ژڤانی بگرە.")}<section>${sh(t("ژڤانێ تە"))}<div class="card">${details()}</div></section>
    <section class="flds">${sh(t("زانیاریێن تە"))}<label class="field">${t("ناڤ")}<input id="cname" autocomplete="${admin?"off":"name"}" maxlength="60" value="${esc(name)}"></label><label class="field">${t("ژمارا موبایلێ")} ${admin?t("(نە پێدڤیە)"):""}<input id="cphone" type="tel" dir="ltr" autocomplete="${admin?"off":"tel"}" maxlength="20" placeholder="0750 123 4567" value="${esc(phone)}"></label><p class="err" id="err" role="alert">${err?t(ERR[err]):""}</p></section>${bar(t("ژڤانی بگرە"),!sending)}</form>`;

  function draw(top){
    root.innerHTML=`<header class="bar3"><button class="ic glass" data-back aria-label="${t("ڤەگەڕە")}">${I.prev}</button>${admin?`<h1>${t("ژڤانەكێ نوی")}</h1>`:'<img class="logo" src="logo.png" alt="Mohammed Barbershop">'}${langSwitch()}</header><div class="page">${steps()}${step===1?vServices():step===2?vDate():vWho()}</div>`;
    if(top)scrollTo(0,0);
  }
  function toStep(k){step=k;err="";if(k===2&&(!day||!free(day).length)){day=at=null;for(let i=0;addDays(today(),i)<=last()&&!day;i++){const d=addDays(today(),i);if(!isOff(d)&&free(d).length)day=d}}
    if(k===2&&at!=null&&!fits(day,at,dur(),D,busy,slack()))at=null;draw(true)}
  async function send(){
    name=$("#cname").value.trim();phone=$("#cphone").value.trim();const p=cleanPhone(phone);
    err=!name?"name":(p||!admin)&&!/^\+?\d{10,15}$/.test(p)?"phone":"";if(err){$("#err").textContent=t(ERR[err]);$(err==="name"?"#cname":"#cphone").focus();return}
    if(sending)return;sending=true;$("[data-go]").disabled=true;
    const l=chosen(),ids=l.map(s=>s.id),b={day,start_min:at,price:cost(),html:details()};
    try{
      if(admin)await api.add({day,start_min:at,dur_min:dur(),service_ids:ids,service_name:l.map(s=>s.name).join(" + "),price:cost(),customer:name,phone:p,source:"admin"});
      else b.id=await api.book({service_ids:ids,day,start_min:at,name,phone:p});
      sending=false;pick=[];day=at=null;step=1;await loadBusy().catch(()=>{});onDone(b);
    }catch(x){sending=false;if(["taken","past","closed"].includes(x.message)){at=null;await loadBusy().catch(()=>{});toStep(2);toast(errText(x))}else{$("#err").textContent=errText(x);$("[data-go]").disabled=false}}
  }
  root.addEventListener("click",e=>{
    const b=e.target.closest("button");if(!b)return;const d=b.dataset;
    if(d.s){const i=+d.s,s=list().find(x=>x.id===i),old=pick;
      if(pick.includes(i))pick=pick.filter(x=>x!==i);
      else{pick=s.solo?[i]:[...pick.filter(x=>{const z=list().find(q=>q.id===x);return z&&!z.solo&&catOf(z)===catOf(s)}),i];if(old.some(x=>!pick.includes(x)))toast(t("ئەڤ خزمەتە پێكڤە ناهێنە گرتن؛ یا بەرێ هاتە لادان."))}
      draw()}
    else if(d.day){day=d.day;at=null;draw()}
    else if(d.m){at=+d.m;draw()}
    else if(d.step)toStep(+d.step);
    else if("back"in d){if(step===1)onExit?.();else toStep(step-1)}
    else if("go"in d&&step<3){e.preventDefault();toStep(step+1)}
  });
  root.addEventListener("submit",e=>{e.preventDefault();send()});
  root.addEventListener("input",()=>{if(step===3){name=$("#cname").value;phone=$("#cphone").value}});
  setInterval(async()=>{if(document.hidden||root.hidden||step!==2||!D)return;try{await loadBusy();if(at!=null&&!fits(day,at,dur(),D,busy,slack())){at=null;toast(t(ERR.taken))}draw()}catch{}},DEMO?4000:15000);
  return{draw,refresh:loadBusy,async load(data){D=data;useHours(D.hours);await loadBusy()},
    open(o={}){pick=o.pick||[];at=o.at??null;day=o.day&&o.day>=today()&&o.day<=last()&&!isOff(o.day)?o.day:null;err="";if(admin)name=phone="";step=o.step||1;draw(true)}};
}

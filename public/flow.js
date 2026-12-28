"use strict";
// گرتنا ژڤانی ب 3 پێنگاڤان: هەم بۆ كڕیاری، هەم بۆ سەرتراشی د داشبۆردی دا
function makeFlow(root,{admin=false,onDone,onExit,getBusy}){
  let D,busy=[],pick=[],day=null,at=null,step=1,held=false,name="",phone="",err="",sending=false;
  const last=()=>addDays(today(),admin?60:D.settings.horizon_days),slack=()=>admin?D.settings.step_min-1:0;
  const hoursOf=d=>hoursFor(D,d),isOff=d=>{const h=hoursOf(d);return !h||h.closed||D.off.includes(d)};
  const list=()=>D.services.filter(s=>s.active).sort((a,b)=>a.sort-b.sort),chosen=()=>list().filter(s=>pick.includes(s.id));
  const dur=()=>chosen().reduce((a,s)=>a+s.dur_min,0),cost=()=>chosen().reduce((a,s)=>a+s.price,0);
  const free=d=>freeSlots(d,dur(),D,busy,slack());
  // true: ئەگەر دەمێن گرتی هاتبنە گوهۆڕین
  const loadBusy=async()=>{const b=getBusy?getBusy():await api.busy(today(),last()),k=x=>JSON.stringify(x.map(q=>[q.day,q.start_min,q.dur_min]).sort()),ch=k(b)!==k(busy);busy=b;return ch};
  const details=()=>`<div class="tick-l">${chosen().map(s=>`<div>${ART.icon(s.icon)}<span>${esc(inLang(s))}</span><b>${money(s.price)}</b></div>`).join("")}</div><dl><dt>${t("ڕۆژ")}</dt><dd>${longDay(day)}</dd><dt>${t("دەم")}</dt><dd class="cash">${range(at,at+dur())}</dd><dt>${t("بها")}</dt><dd>${money(cost())}</dd></dl>`;
  const TITLES=["خزمەتێن خۆ هەلبژێرە","دەمەكێ گونجای هەلبژێرە","ناڤ و ژمارا خۆ بنڤیسە"];
  const steps=()=>`<ol class="steps">${["خزمەت","ڕۆژ و دەم","ناڤ و ژمارە"].map((x,i)=>{const k=i+1;return `<li class="${k<step?"past":k===step?"now":""}" ${k===step?'aria-current="step"':""}><button type="button" data-step="${k}" aria-label="${k} ${t(x)}" ${k<step?"":"disabled"}><i>${k<step?I.ok:k}</i>${k===step?`<span>${t(x)}</span>`:""}</button></li>`}).join("")}</ol>`;
  const bar=(txt,on,extra="")=>`<div class="cta">${extra}<button class="btn go" data-go ${on?"":"disabled"}>${txt}<i>${I.arrow}</i></button></div>`;
  const total=()=>pick.length?`<p class="tot"><span>${n(pick.length)} ${t("خزمەت")}، ${mins(dur())}</span><b>${money(cost())}</b></p>`:"";

  const row=s=>`<button type="button" class="sc" data-k="s${s.id}" data-s="${s.id}" aria-pressed="${pick.includes(s.id)}">${ART.icon(s.icon,1)}<span class="sct"><b>${esc(inLang(s))}</b><small>${mins(s.dur_min)}</small>${money(s.price)}</span><span class="chk">${I.ok}</span></button>`;
  const bar1=()=>bar(t(pick.length?"بەردەوام ببە":"خزمەتەكێ هەلبژێرە"),pick.length,total());
  function vServices(){
    const secs=cats().map(c=>[c,list().filter(s=>catOf(s)===c.id)]).filter(x=>x[1].length);
    return (secs.map(([c,l])=>`<section>${sh(catName(c))}<div class="scs">${l.map(row).join("")}</div></section>`).join("")||`<p>${t("هێشتا خزمەت نەهاتینە زێدەكرن.")}</p>`)+bar1();
  }
  function vDate(){
    const w0=addDays(today(),-((dow(today())+1)%7)),info=d=>d<today()||d>last()?{c:"x",dis:1}:isOff(d)?{c:"off",dis:1,l:t("بێهنڤەدان")}:free(d).length?{c:"ok",l:t("كاركرن")}:{c:"full",l:t("تژی")},cal=rolling(day,admin?addDays(today(),60):addDays(w0,34),info).replace(/<\/div>$/,`<div class="key"><span style="--c:#fff">${t("بەردەست")}</span><span style="--c:var(--tk)">${t("گرتی یان بێهنڤەدان")}</span><span style="--c:var(--red)">${t("یێ تە")}</span></div></div>`);
    let times="";
    if(day){
      // هەر دوگمەك دەمژمێرەكە و زویترین دەمێ ڤالا تێدا نیشان ددەت؛ 15 خولەك ل بن یا هەلبژارتی ڤەدبن
      const h=hoursOf(day),st=D.settings.step_min,l=free(day),hs=[],cur=at==null?-1:Math.floor(at/60);
      for(let k=Math.floor(h.open_min/60);k<Math.ceil(h.close_min/60);k++)if(!(day===today()&&(k+1)*60<=nowMin()-slack()))hs.push(k);
      const cells=hs.map(k=>{const m=l.find(x=>Math.floor(x/60)===k),lab=m??Math.max(k*60,h.open_min);return `<button type="button" class="hr" ${m==null?"disabled":`data-m="${k===cur?at:m}"`} aria-pressed="${k===cur}">${time(k===cur?at:lab)}</button>`});
      if(cur>=0){const i=hs.indexOf(cur),q=[];for(let m=cur*60;m<cur*60+60;m+=st)if(m>=h.open_min&&m<h.close_min)q.push(m);
        if(i>=0&&q.length>1)cells.splice(Math.min(hs.length,(Math.floor(i/4)+1)*4),0,`<div class="qs" data-k="q${cur}" style="--n:${q.length};--x:${i%4}">${q.map(m=>`<button type="button" data-m="${m}" ${l.includes(m)?"":"disabled"} aria-pressed="${m===at}">${time(m)}</button>`).join("")}</div>`)}
      times=`<section class="pop" data-k="${day}">${sh(longDay(day))}${l.length?`<div class="hrs">${cells.join("")}</div>`:`<p>${t("چ دەم بۆ ئەڤرۆ نەماینە.")}</p>`}</section>`;
    }
    return `<section>${sh(t("ڕۆژ"))}<div class="quick">${[0,1].map(i=>{const d=addDays(today(),i),off=isOff(d),k=off?0:free(d).length;return `<button type="button" data-day="${d}" ${k?"":"disabled"} aria-pressed="${d===day}"><b>${dayName(d)}</b><small>${dn(dow(d))} ${n(dm(d))}</small><span>${k?`${n(k)} ${t("دەمێن ڤالا")}`:t(off?"بێهنڤەدان":"گرتی")}</span></button>`}).join("")}</div>${cal}</section>`+times
      +bar(t(at==null?"دەمەكی هەلبژێرە":"بەردەوام ببە"),at!=null,`<p class="tot"><span>${t("دەمێ پێدڤی")}: ${mins(dur())}</span>${at==null?"":`<b class="cash">${range(at,at+dur())}</b>`}</p>`);
  }
  const vWho=()=>`<form id="who" novalidate><section>${sh(t("ژڤانێ تە"))}<div class="card">${details()}</div></section>
    <section class="flds">${sh(t("زانیاریێن تە"))}<label class="field">${t("ناڤ")} ${admin?t("(نە پێدڤیە)"):""}<input id="cname" autocomplete="${admin?"off":"name"}" maxlength="60" value="${esc(name)}"></label><label class="field">${t("ژمارا موبایلێ")} ${admin?t("(نە پێدڤیە)"):""}<input id="cphone" type="tel" dir="ltr" autocomplete="${admin?"off":"tel"}" maxlength="20" placeholder="07XX XXX XXXX" value="${esc(phone)}"><small class="ph-h" id="phint"></small></label><p class="err" id="err" role="alert">${err?t(ERR[err]):""}</p></section>${bar(t("ژڤانی بگرە"),!sending)}</form>`;

  function hint(){const e=$("#phint");if(!e)return;const p=cleanPhone(phone).replace(/^(\+|00)?964/,"0").replace(/^00+/,"0"),ok=iqPhone(phone);e.className="ph-h"+(ok?" ok":"");e.innerHTML=ok?`${I.ok}${n(ok.slice(0,4)+" "+ok.slice(4,7)+" "+ok.slice(7))}`:`${t("11 ژمارە، ب 07 دەست پێ دكەت")} <span class="n">${Math.min(p.length,99)}/11</span>`}
  function draw(top,back){
    const html=`<header class="fh"><div class="fr"><button class="ic" data-back aria-label="${t("ڤەگەڕە")}">${I.prev}</button><h1>${t(TITLES[step-1])}</h1>${langBtn()}</div>${steps()}</header><div class="page${top?back?" enter back":" enter":""}" data-k="p${step}">${step===1?vServices():step===2?vDate():vWho()}</div>`;
    if(top){morph(root,html.replace(/data-k="p\d"/,`data-k="n${Date.now()}"`));root.lastElementChild.dataset.k="p"+step;scrollTo(0,0)}else{const c=$(".page",root)?.className;morph(root,c?html.replace('<div class="page"',`<div class="${c}"`):html)}
    hint();
  }
  function toStep(k){const back=k<step;if(k===2&&held&&!back){held=false;if(at!=null&&fits(day,at,dur(),D,busy,slack()))k=3}step=k;err="";if(k===2&&(!day||!free(day).length)){day=at=null;for(let i=0;addDays(today(),i)<=last()&&!day;i++){const d=addDays(today(),i);if(!isOff(d)&&free(d).length)day=d}}
    if(k===2&&at!=null&&!fits(day,at,dur(),D,busy,slack()))at=null;draw(true,back)}
  async function send(){
    name=$("#cname").value.trim();phone=$("#cphone").value.trim();const p=cleanPhone(phone);
    err=name.replace(/[^\p{L}]/gu,"").length<2&&!(admin&&!name)?"name":(p||!admin)&&!iqPhone(phone)?(/^(\+?964|00964|0)?7[3-9]\d{8}$/.test(p)?"fake":"phone"):"";if(err){$("#err").textContent=t(ERR[err]);$(err==="name"?"#cname":"#cphone").focus();return}
    if(sending)return;sending=true;$("[data-go]").disabled=true;
    const l=chosen(),ids=l.map(s=>s.id),b={day,start_min:at,dur_min:dur(),service_ids:ids,service_name:l.map(s=>s.name).join(" + "),price:cost(),html:details()};
    try{
      if(admin)b.row=await api.add({day,start_min:at,dur_min:dur(),service_ids:ids,service_name:l.map(s=>s.name).join(" + "),price:cost(),customer:name||"كڕیار",phone:iqPhone(phone),source:"admin"});
      else b.id=await api.book({service_ids:ids,day,start_min:at,name,phone:iqPhone(phone)});
      sending=false;pick=[];day=at=null;step=1;busy=[...busy,{day:b.day,start_min:b.start_min,dur_min:b.dur_min}];onDone(b);loadBusy().catch(()=>{});
    }catch(x){sending=false;if(["taken","past","closed"].includes(x.message)){at=null;await loadBusy().catch(()=>{});toStep(2);toast(errText(x))}else{$("#err").textContent=errText(x);$("[data-go]").disabled=false}}
  }
  root.addEventListener("click",e=>{
    const b=e.target.closest("button");if(!b)return;const d=b.dataset;
    if(d.s){const i=+d.s,V2=D.settings.content!=null,s=list().find(x=>x.id===i);
      // هەمی خزمەت پێكڤە دهێنە هەلبژارتن
      if(pick.includes(i))pick=pick.filter(x=>x!==i);
      else pick=V2?[...pick,i]:s.solo?[i]:[...pick.filter(x=>{const z=list().find(q=>q.id===x);return z&&!z.solo&&catOf(z)===catOf(s)}),i];
      draw()}
    else if(d.day){day=d.day;at=null;draw()}
    else if(d.m){at=+d.m;draw()}
    else if(d.step)toStep(+d.step);
    else if("back"in d){if(step===1)onExit?.();else toStep(step-1)}
    else if("go"in d&&step<3){e.preventDefault();toStep(step+1)}
  });
  root.addEventListener("submit",e=>{e.preventDefault();send()});
  root.addEventListener("input",()=>{if(step===3){name=$("#cname").value;phone=$("#cphone").value;hint();if($("#err").textContent)$("#err").textContent=""}});
  setInterval(async()=>{if(document.hidden||root.hidden||step!==2||!D)return;try{if(!await loadBusy())return;if(at!=null&&!fits(day,at,dur(),D,busy,slack())){at=null;toast(t(ERR.taken))}draw()}catch{}},DEMO?4000:15000);
  return{draw,refresh:loadBusy,set(data,b){D=data;useHours(D.hours);if(b)busy=b},
    open(o={}){pick=o.pick||[];at=o.at??null;day=o.day&&o.day>=today()&&o.day<=last()&&!isOff(o.day)?o.day:null;err="";held=at!=null;if(admin)name=phone="";step=o.step||1;draw(true)}};
}

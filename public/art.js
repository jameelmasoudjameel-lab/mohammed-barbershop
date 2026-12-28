"use strict";
// وێنەیێن خزمەتان: ناڤێ فایلی د (img) دا، یان لینكێ وێنەیەكێ سەرتراشی بار كری
const ART={keys:["cut","beard","face","line","dryer","kid","groom"],own:k=>/^(https:\/\/|data:image\/)/.test(k||""),src:(k,big)=>ART.own(k)?esc(k):`img/${ART.keys.includes(k)?k:"cut"}${big?"-m":"-s"}.webp`,
  icon:(k,big)=>`<img class="ph" src="${ART.src(k,big)}" alt="" width="104" height="104" decoding="sync">`};

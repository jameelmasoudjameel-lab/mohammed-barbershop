"use strict";
// وێنەیێن خزمەتان: فایل د (img) دا نە
const ART={keys:["cut","beard","kid","face","line","dryer","groom"],slide:k=>`<img class="ph" src="img/s-${ART.keys.includes(k)?k:"cut"}.jpg" alt="">`,icon:k=>`<img class="ph" src="img/${ART.keys.includes(k)?k:"cut"}.jpg" alt="" loading="lazy">`};

# پشتی هەر گوهۆڕینەكێ: ژمارا وەشانێ د (HTML) و (sw.js) دا نوی دكەت، دا مۆبایل فایلێن كەڤن ب كار نەئینن
import re,hashlib,glob
rx=r'((?:src|href)="[a-z]+\.(?:js|css))(?:\?v=\w+)?"'
html=sorted(glob.glob("public/*.html"))
parts=[open(f,"rb").read() for f in sorted(glob.glob("public/*.js")+glob.glob("public/*.css")) if not f.endswith("sw.js")]
parts+=[re.sub(rx,r'\1"',open(f).read()).encode() for f in html]+[re.sub(r'V="\w*"','',open("public/sw.js").read()).encode()]
h=hashlib.sha1(b"".join(parts)).hexdigest()[:8]
for f in html:
    s=open(f).read(); s=re.sub(rx,r'\1?v='+h+'"',s); open(f,"w").write(s)
s=open("public/sw.js").read(); open("public/sw.js","w").write(re.sub(r'V="\w*"','V="'+h+'"',s,count=1))
print(h)

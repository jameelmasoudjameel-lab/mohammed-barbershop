# پشتی هەر گوهۆڕینەكێ: ژمارا وەشانێ د (HTML) دا نوی دكەت، دا مۆبایل فایلێن كەڤن ب كار نەئینن
import re,hashlib,glob
h=hashlib.sha1(b"".join(open(f,"rb").read() for f in sorted(glob.glob("public/*.js")+glob.glob("public/*.css")))).hexdigest()[:8]
for f in glob.glob("public/*.html"):
    s=open(f).read(); s=re.sub(r'((?:src|href)="[a-z]+\.(?:js|css))(?:\?v=\w+)?"',r'\1?v='+h+'"',s); open(f,"w").write(s)
print(h)

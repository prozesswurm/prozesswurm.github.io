# Zerlegt das Originalbild von Doktor Kuddelmuddel in bewegliche Teile. Es wird nur ausgeschnitten, nichts neu gezeichnet.
from PIL import Image,ImageDraw,ImageChops
import io,base64,json
R=''  # im Hauptordner aufrufen
I=Image.open(R+'lernwerkstatt/kuddel-full.png').convert('RGBA');S=I.size
def maske(p,kreise=(),minus=()):
    m=Image.new('L',(S[0]*3,S[1]*3));d=ImageDraw.Draw(m)
    if p:d.polygon([(x*3,y*3) for x,y in p],fill=255)
    for q in minus:d.polygon([(x*3,y*3) for x,y in q],fill=0)
    for x,y,r in kreise:d.ellipse([(x-r)*3,(y-r)*3,(x+r)*3,(y+r)*3],fill=255)
    return m.resize(S,Image.LANCZOS)
armL=[(0,170),(120,185),(148,208),(153,216),(166,250),(170,290),(164,322),(140,380),(0,385)]
armR=[(480,230),(380,225),(362,216),(347,250),(337,290),(334,325),(350,365),(372,400),(480,402)]
uL=[(110,288),(150,205),(153,216),(166,250),(170,290),(164,322),(130,372),(100,380)];fL=[(0,170),(120,185),(112,290),(100,382),(0,385)]
uR=[(392,320),(362,216),(347,250),(337,290),(334,325),(350,365),(370,400),(382,397)];fR=[(480,230),(380,225),(392,318),(381,400),(480,402)]
kopf=[(140,0),(370,0),(370,194),(300,196),(288,190),(284,203),(271,213),(255,217),(238,212),(225,199),(219,190),(205,196),(140,194)]
teile={'rumpf':maske([(0,186),(480,186),(480,520),(0,520)],[(158,246,24),(349,250,22)],[armL,armR,[(130,180),(222,180),(219,190),(200,197),(130,197)],[(287,180),(380,180),(380,199),(300,199),(289,191)]]),
'kopf':maske(kopf),'uL':maske(uL,[(158,246,22),(110,336,27)]),'fL':maske(fL,[(110,336,27)]),'uR':maske(uR,[(349,250,21),(384,358,25)]),'fR':maske(fR,[(384,358,25)])}
aus={}
for n,m in teile.items():
    t=I.copy();t.putalpha(ImageChops.multiply(I.getchannel('A'),m));b=t.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox();b=(max(0,b[0]-2),max(0,b[1]-2),min(S[0],b[2]+2),min(S[1],b[3]+2))
    f=io.BytesIO();t.crop(b).save(f,'WEBP',quality=90);aus[n]={'x':b[0],'y':b[1],'b':b[2]-b[0],'h':b[3]-b[1],'d':'data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode()}
for n,t in aus.items():
    open(f'assets/img/kuddel-teile/{n.lower()}.webp','wb').write(base64.b64decode(t.pop('d').split(',')[1]))
print(json.dumps(aus))  # Lage der Teile, steht in nurmalkurz.js

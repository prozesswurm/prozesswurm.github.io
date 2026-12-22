# Eigene Musik und Klänge fürs Reel, alles gerechnet (keine fremden Aufnahmen)
import numpy as np,json,wave
R=44100;D=20;N=R*D;L=np.zeros(N+R*2);X=np.zeros(N+R*2);r=np.random.default_rng(5)
def an(b,s,t):
    i=int(t*R)
    if i<len(b): b[i:i+len(s)]+=s[:len(b)-i]
def ton(f,d,a,art='s',bis=None):
    t=np.arange(int(d*R))/R;fr=f*(bis/f)**(t/d) if bis else np.full_like(t,f);p=2*np.pi*np.cumsum(fr)/R
    s={'s':np.sin(p),'t':2/np.pi*np.arcsin(np.sin(p)),'q':np.sign(np.sin(p))*.5,'w':((p/np.pi)%2-1)*.6}[art]
    return s*a*np.exp(-4.5*t/d)*np.minimum(1,t/.004)
m=lambda n:440*2**((n-69)/12)
S=.5;akk=[(50,[62,66,69,73]),(47,[59,62,66,69]),(43,[59,62,67,71]),(45,[57,61,64,69])]
mel=[78,None,74,76,None,73,69,None, 71,74,None,78,76,None,74,None, 79,None,78,74,None,71,74,None, 76,73,None,69,73,76,None,81]
for k in range(int(D/S)):
    t=k*S;b,ak=akk[(k//4)%4];leise=.75 if t<3 else 1
    if t<19:
        an(L,ton(120,.22,.5*leise,'s',42),t)                                    # Bass-Schlag
        if k%2: s=r.normal(0,1,int(.13*R));an(L,s*np.exp(-np.arange(len(s))/R*38)*.12,t)   # Klatscher
        for q in range(2): an(L,ton(m(b-12+(12 if q else 0)),.24,.2,'t'),t+q*S/2)
        for q in range(4):                                                       # Schellen
            s=r.normal(0,1,int(.06*R));s=np.diff(s,2,prepend=[0,0]);an(L,s*np.exp(-np.arange(len(s))/R*70)*(.03 if q%2 else .018),t+q*S/4)
        for q in range(2):
            n=mel[(k*2+q)%32]
            if n: an(L,ton(m(n),.42,.13*leise,'t'),t+q*S/2);an(L,ton(m(n)*2,.3,.045,'s'),t+q*S/2)
            an(L,ton(m(ak[(k*2+q)%4]+12),.2,.05,'s'),t+q*S/2+S/4)
for n in [62,66,69,74,78]: an(L,ton(m(n),1.6,.12,'t'),19)
FX={'sprung':lambda:[(ton(250,.16,.12,'t',460),0)],'sprung2':lambda:[(ton(380,.18,.12,'t',720),0)],'haken':lambda:[(ton(1040,.05,.06,'q'),0),(ton(1390,.1,.12),.045)],'idee':lambda:[(ton(f,.25,.15),i*.07) for i,f in enumerate([587,740,880,1175])],
'sortiert':lambda:[(ton(330,.08,.2,'q',160),0),(ton(700,.13,.16,'t',950),.04)],'treffer':lambda:[(ton(200,.14,.3,'q',420),0),(ton(660,.25,.2,'t',990),.08)],'stein':lambda:[(ton(587,.14,.14,'t'),0),(ton(880,.28,.14,'t'),.1)]}
for t,a in json.load(open('ereignisse.json')):
    if a=='broeckelt':
        s=r.normal(0,1,int(.5*R));s=np.convolve(s,np.ones(18)/18,'same');an(X,s*np.exp(-np.arange(len(s))/R*7)*.9,t);an(X,ton(140,.35,.4,'q',45),t)
    elif a in FX:
        for s,d in FX[a](): an(X,s,t+d)
for t in (3,6,9,12,16):                                                          # Wisch beim Schnitt
    s=r.normal(0,1,int(.22*R));s=np.convolve(s,np.ones(6)/6,'same');an(X,s*np.sin(np.linspace(0,np.pi,len(s)))**2*.18,t-.12)
y=(L*.8+X*.75)[:N];y*=np.minimum(1,(D-np.arange(N)/R)/.5);y=np.tanh(y*1.3);y*=.8/abs(y).max()
w=wave.open('ton.wav','wb');w.setparams((1,2,R,N,'NONE',''));w.writeframes((y*32767).astype('<i2').tobytes())

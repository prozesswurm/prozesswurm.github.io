{
const T=TEILE,B={};for(const k in T){B[k]=new Image();B[k].src=T[k].d}
const wurm=new Image();wurm.src=WURM;
const cv=document.getElementById('feld'),c=cv.getContext('2d'),$=i=>document.getElementById(i);
const W=640;let H=900,m=1,dpr=1,BODEN=820;
let dinge=[],blaetter=[],ideen=[],fetzen=[],blase=null,zeit=45,an=false,ende=0,gefangen=0,uhr=0,beweglich=true,wind=0,zug=null,ruettel=0,ruecken=0;
const k={x:320,y:700,vx:0,vy:0,r:62,w:0,dreh:0,fliegt:false};
// Gelenke: Feder zieht zur Ruhelage, Schwung bringt sie aus dem Takt
const G={kopf:{a:0,v:0,s:90,d:7},uL:{a:0,v:0,s:46,d:4.4},fL:{a:0,v:0,s:60,d:4},uR:{a:0,v:0,s:46,d:4.4},fR:{a:0,v:0,s:60,d:4}};
const zuf=(a,b)=>a+Math.random()*(b-a);
function eck(x,y,b,h,r,f){c.beginPath();c.roundRect?c.roundRect(x,y,b,h,r):c.rect(x,y,b,h);c.fillStyle=f;c.fill()}
function kreis(x,y,r,f){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=f;c.fill()}
function linie(p,f,d){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.strokeStyle=f;c.lineWidth=d;c.lineCap=c.lineJoin='round';c.stroke()}
function wort(t,x,y,g,f){c.font=`800 ${g}px "Bricolage Grotesque",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=f;c.fillText(t,x,y)}
function groesse(){const r=cv.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);cv.width=r.width*dpr;cv.height=r.height*dpr;m=r.width/W;H=r.height/m;const alt=BODEN;BODEN=H-64;const d=BODEN-alt;dinge.forEach(q=>{q.y+=d});blaetter.forEach(q=>q.y+=d);k.y+=d}
function neu(){
 dinge=[];blaetter=[];ideen=[];fetzen=[];gefangen=0;wind=0;zeit=45;ende=0;blase=null;
 const D=(art,x,hoch,b,h)=>dinge.push({art,x,y:BODEN-hoch,b,h,vx:0,vy:0,w:0,a:0,z:0,heim:x});
 const o=[250,420,590].filter(q=>q<BODEN-190);
 D('papier',70,o[0],64,52);['#D9765A','#E3B24C','#5E9C93','#8B6CC2','#D9765A'].forEach((f,i)=>{D('ordner',470+i*27,o[0],24,74);dinge[dinge.length-1].f=f});
 D('tasse',150,o[0],32,34);
 if(o[1]){D('pflanze',92,o[1],50,78);D('papier',170,o[1],64,44);D('fan',520,o[1],70,88);D('lampe',430,o[1],44,72)}
 if(o[2]){D('drucker',110,o[2],100,64);D('pokal',205,o[2],36,56);D('papier',470,o[2],64,60);D('globus',555,o[2],54,68)}
 D('korb',70,0,58,66);D('papier',575,0,70,70);
 k.x=320;k.y=BODEN-k.r-34;k.vx=k.vy=k.w=k.dreh=0;k.fliegt=false;
}
const chaos=()=>Math.min(100,Math.round(dinge.filter(d=>d.z).length/dinge.length*78+Math.min(22,blaetter.length*.16)));
function sag(t,wer,d){blase={t,wer:wer||'k',bis:uhr+(d||1.6)}}
const UPS=['Ups.','Das war schon so.','Huiii!','Nur mal kurz!','Wer stellt das denn dahin?','Gleich hab ich den Stift.','Oh. Schön.'];
let naechsterSpruch=0;
function wirf(d,vx,vy){if(d.z)return;d.z=1;d.vx=vx*.75+zuf(-60,60);d.vy=Math.min(-120,vy*.5-zuf(80,240));d.w=zuf(-7,7);ruettel=Math.min(1,ruettel+.35);
 const n=d.art==='papier'?20:d.art==='drucker'?26:d.art==='ordner'?5:d.art==='korb'?8:0;for(let i=0;i<n&&blaetter.length<170;i++)blaetter.push({x:d.x,y:d.y-d.h/2,vx:zuf(-190,190)+d.vx*.4,vy:zuf(-420,-60),a:zuf(0,6),p:zuf(0,6),b:zuf(17,25),f:Math.random()<.8?'#FFFDF6':['#F6D977','#F5B8A0','#BFE3A8'][i%3],ruht:false,boden:BODEN-zuf(0,18)});
 if(d.art==='fan')wind=d.x>320?-1:1;for(let i=0;i<7;i++)fetzen.push({x:d.x,y:d.y-d.h/2,vx:zuf(-260,260),vy:zuf(-300,40),t:.6,f:['#F6D34F','#fff','#D9765A'][i%3]});
 const ch=chaos();if(an&&ch<=80&&Math.random()<.75)ideen.push({x:d.x,y:d.y-d.h,t:5,p:zuf(0,6)});
 if(uhr>naechsterSpruch){sag(UPS[Math.floor(Math.random()*UPS.length)]);naechsterSpruch=uhr+2.4}
 if(ch>80&&!wirf.voll){wirf.voll=true;sag('Wo sind denn meine Ideen hin?','k',2.6)}}
function stoss(d,a){return Math.abs(d.x-a.x)<(d.b/2+a.r)&&Math.abs(d.y-d.h/2-a.y)<(d.h/2+a.r)}
function schritt(dt){
 let ax=0,ay=0;
 if(zug){const z=ziehen();k.zx=z.x;k.zy=z.y}
 else if(k.fliegt){const ox=k.vx,oy=k.vy;k.vy+=1150*dt;k.x+=k.vx*dt;k.y+=k.vy*dt;k.dreh+=k.w*dt;const u=BODEN-k.r-34;
  if(k.x<k.r-6){k.x=k.r-6;k.vx=-k.vx*.55;k.w=-k.w*.7;ruettel=.5}if(k.x>W-k.r+6){k.x=W-k.r+6;k.vx=-k.vx*.55;k.w=-k.w*.7;ruettel=.5}if(k.y<k.r+20){k.y=k.r+20;k.vy=Math.abs(k.vy)*.6}
  if(k.y>u){k.y=u;if(k.vy>170){k.vy=-k.vy*.46;ruettel=Math.max(ruettel,.35)}else k.vy=0;k.vx*=Math.pow(.42,dt);const ziel=Math.round(k.dreh/(Math.PI*2))*Math.PI*2;k.w+=((ziel-k.dreh)*46-k.w*9)*dt;if(Math.abs(k.vx)<14&&k.vy===0&&Math.abs(k.dreh-ziel)<.03){k.fliegt=false;k.vx=k.w=0;k.dreh=0}}
  ax=(k.vx-ox)/dt;ay=(k.vy-oy-1150*dt)/dt;
  for(const d of dinge)if(!d.z&&stoss(d,{x:k.x,y:k.y,r:k.r*.62})){wirf(d,k.vx,k.vy);k.vx*=.8;k.vy*=.86}}
 for(const d of dinge){if(d.z!==1)continue;d.vy+=1150*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.a+=d.w*dt;if(d.x<20||d.x>W-20){d.vx*=-.6;d.x=Math.max(20,Math.min(W-20,d.x))}
  if(d.y>BODEN-4){d.y=BODEN-4;if(d.vy>150){d.vy*=-.32;d.vx*=.6;d.w*=.6}else{d.z=2;d.a=Math.round(d.a/(Math.PI/2))*Math.PI/2+zuf(-.12,.12)}}
  for(const q of dinge)if(!q.z&&stoss(q,{x:d.x,y:d.y-d.h/2,r:Math.min(d.b,d.h)*.12}))wirf(q,d.vx,d.vy)}
 for(const p of blaetter){if(p.ruht&&!(wind&&Math.random()<dt*.25))continue;if(p.ruht){p.ruht=false;p.vy=zuf(-420,-160);p.vx=wind*zuf(120,300)}p.vy=Math.min(75,p.vy+520*dt);p.vx+=(wind*70-p.vx)*dt*.9;p.x+=(p.vx+Math.sin(uhr*4+p.p)*46)*dt;p.y+=p.vy*dt;p.a+=Math.sin(uhr*3+p.p)*3*dt;p.x=Math.max(8,Math.min(W-8,p.x));if(p.y>p.boden){p.y=p.boden;p.ruht=true}}
 for(const i of ideen){i.t-=dt;i.y-=26*dt;i.x+=Math.sin(uhr*3+i.p)*24*dt;if(i.y<70)i.y=70;if(k.fliegt&&Math.hypot(i.x-k.x,i.y-k.y)<k.r+30)fang(i)}ideen=ideen.filter(i=>i.t>0);
 fetzen.forEach(f=>{f.t-=dt;f.vy+=700*dt;f.x+=f.vx*dt;f.y+=f.vy*dt});fetzen=fetzen.filter(f=>f.t>0);
 // Gelenke
 const tempo=Math.hypot(k.vx,k.vy),R={kopf:0,uL:0,fL:0,uR:0,fR:0};
 if(zug){const l=Math.min(1,ziehen().l/170);R.kopf=-.12*Math.sign(zug.x-k.x||1)*l;R.uL=.55*l;R.fL=.4*l;R.uR=-.55*l;R.fR=-.4*l;if(l>.7){R.kopf+=Math.sin(uhr*42)*.05;R.fL+=Math.sin(uhr*38)*.12;R.fR+=Math.cos(uhr*40)*.12}}
 else if(k.fliegt&&tempo>120){const q=Math.min(1,tempo/700);R.uL=.7*q+Math.sin(uhr*15)*.75*q;R.fL=Math.sin(uhr*15+1)*.7*q;R.uR=-.7*q+Math.sin(uhr*14+2)*.75*q;R.fR=Math.cos(uhr*15)*.7*q;R.kopf=Math.sin(uhr*9)*.16*q}
 else if(ende){R.uL=-.5;R.fL=-.35;R.uR=.45;R.fR=.3;R.kopf=Math.sin(uhr*2.4)*.09}
 else{R.kopf=Math.sin(uhr*1.7)*.07;R.uL=Math.sin(uhr*2.1)*.1;R.fL=Math.sin(uhr*2.9)*.16;R.uR=Math.sin(uhr*1.9+1)*.1;R.fR=Math.sin(uhr*3.1+2)*.16}
 const st=Math.max(-1,Math.min(1,ax/9000)),sv=Math.max(-1,Math.min(1,ay/9000));
 for(const n in G){const g=G[n];g.v+=((R[n]-g.a)*g.s-g.v*g.d)*dt;if(k.fliegt){g.v+=-st*(n==='kopf'?5:9);if(n!=='kopf')g.v+=sv*(n[1]==='L'?-8:8)}g.a+=g.v*dt;const x=n==='kopf'?.32:1.35;if(Math.abs(g.a)>x){g.a=x*Math.sign(g.a);g.v*=-.3}}
 ruettel=Math.max(0,ruettel-dt*3);
 if(an&&!ende){zeit-=dt;if(zeit<=0)schluss()}if(ende)ende+=dt;
}
function fang(i){if(i.t<=0)return;i.t=0;gefangen++;for(let n=0;n<12;n++)fetzen.push({x:i.x,y:i.y,vx:zuf(-220,220),vy:zuf(-260,60),t:.7,f:n%2?'#FFD75A':'#FFF3B8'})}
function ziehen(){let dx=k.x-zug.x,dy=k.y-zug.y;const l=Math.min(190,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);return{l,x:-Math.cos(a)*l*.45,y:Math.min(6,-Math.sin(a)*l*.3),vx:Math.cos(a)*l*6.2,vy:Math.sin(a)*l*6.2}}
function schluss(){an=false;ende=.01;zug=null;k.zx=k.zy=0;sag('Was ist denn hier passiert?','p',3);setTimeout(()=>{if(ende)sag('Ich? Ich hab nur kurz einen Stift geholt.','k',4)},3000);setTimeout(()=>{if(ende)tafel(true)},6600)}
function tafel(fertig){$('tafel').hidden=false;$('titel').textContent=fertig?(gefangen?gefangen+(gefangen===1?' gute Idee':' gute Ideen')+' aus dem Chaos gefischt':'Viel Chaos, keine Idee'):'Nur mal kurz';$('text').textContent=fertig?'Chaos am Ende: '+chaos()+' Prozent. '+(chaos()>80?'Zu viel. Da findet man die beste Idee nicht mehr.':chaos()<25?'Zu brav. Da kommt niemand auf neue Ideen.':'Genau die richtige Mischung.'):'Zieh Doktor Kuddelmuddel zurück und lass los. Tipp auf die goldenen Ideen.';$('los').textContent=fertig?'Nochmal':'Anstellen'}
/* Zeichnen */
function teil(n,px,py,a){c.translate(px,py);c.rotate(a);c.translate(-px,-py);const t=T[n];if(B[n].complete)c.drawImage(B[n],t.x,t.y,t.b,t.h)}
function kuddel(){
 const x=k.x+(k.zx||0),y=k.y+(k.zy||0),s=.36;c.fillStyle='rgba(30,25,50,.22)';const ho=Math.max(0,BODEN-34-k.r-y);c.beginPath();c.ellipse(x,BODEN+4,Math.max(20,62-ho*.06),8,0,0,7);c.fill();
 c.save();c.translate(x,y);c.rotate(k.dreh);
 eck(-40,-34,80,74,16,'#2F6F68');eck(-34,-28,68,62,12,'#3E9C90'); // Lehne
 c.save();c.scale(s,s);c.translate(-252,-478);const g=beweglich?G:{kopf:{a:0},uL:{a:0},fL:{a:0},uR:{a:0},fR:{a:0}};
 const wi=beweglich?g.kopf.a*.25:0;c.translate(252,500);c.rotate(wi);c.translate(-252,-500);
 c.save();teil('rumpf',0,0,0);c.restore();
 c.save();teil('uL',158,246,g.uL.a);teil('fL',110,336,g.fL.a);c.restore();
 c.save();teil('uR',349,250,g.uR.a);teil('fR',384,358,g.fR.a);c.restore();
 c.save();teil('kopf',254,206,g.kopf.a);c.restore();c.restore();
 eck(-52,4,104,22,11,'#2B5F59');eck(-52,4,104,9,5,'#4FB3A5');[-1,1].forEach(q=>{eck(q*54-6,-22,12,34,5,'#2C2838');eck(q*54-13,-26,26,9,4,'#3C3750')});
 eck(-6,24,12,42,3,'#4A4560');linie([[-44,80],[0,64],[44,80]],'#3C3750',9);linie([[0,64],[0,82]],'#3C3750',8);[-44,0,44].forEach(q=>{kreis(q,86,8,'#1F1B2C');kreis(q,86,3,'#8E89A5')});
 c.restore()}
function ding(d){c.save();c.translate(d.x,d.y-d.h/2);if(d.z){c.rotate(d.a)}const b=d.b,h=d.h,x=-b/2,y=-h/2;
 if(d.art==='papier')for(let i=0;i<h/7;i++){eck(x+(i%3)*2-2,y+h-7-i*7,b,6,1,i%2?'#FFFDF6':'#EFE7D6')}
 else if(d.art==='ordner'){eck(x,y,b,h,3,d.f);eck(x+4,y+10,b-8,24,2,'#FFF8E6');kreis(0,y+h-14,5,'rgba(0,0,0,.3)')}
 else if(d.art==='tasse'){eck(x,y,b-6,h,6,'#FFF');c.beginPath();c.arc(x+b-5,0,8,-1.4,1.4);c.strokeStyle='#FFF';c.lineWidth=4;c.stroke();eck(x+3,y+3,b-12,6,3,'#6B3F1C')}
 else if(d.art==='pflanze'){[[-.7,1],[-.25,1.15],[.25,1.15],[.7,1]].forEach(q=>{c.save();c.translate(0,y+42);c.rotate(q[0]);c.beginPath();c.ellipse(0,-22*q[1],8,24,0,0,7);c.fillStyle=q[0]<0?'#3F9A55':'#58B56C';c.fill();c.restore()});c.beginPath();c.moveTo(x+6,y+40);c.lineTo(x+b-6,y+40);c.lineTo(x+b-13,y+h);c.lineTo(x+13,y+h);c.fillStyle='#D9765A';c.fill()}
 else if(d.art==='fan'){eck(-6,y+50,12,h-56,2,'#56606E');eck(x+12,y+h-9,b-24,9,4,'#56606E');kreis(0,y+34,34,'rgba(255,255,255,.55)');c.save();c.translate(0,y+34);c.rotate(d.z?uhr*24:.4);for(let i=0;i<3;i++){c.rotate(2.094);c.beginPath();c.ellipse(0,-16,8,15,.3,0,7);c.fillStyle='#5E9C93';c.fill()}c.restore();c.beginPath();c.arc(0,y+34,34,0,7);c.strokeStyle='#56606E';c.lineWidth=4;c.stroke();kreis(0,y+34,5,'#D2504A')}
 else if(d.art==='lampe'){linie([[0,y+h-5],[-12,y+36],[6,y+16]],'#4A4560',5);eck(x+6,y+h-8,b-12,8,3,'#4A4560');c.beginPath();c.moveTo(-10,y+22);c.lineTo(20,y+26);c.lineTo(12,y+2);c.lineTo(-2,y);c.fillStyle='#E3B24C';c.fill()}
 else if(d.art==='drucker'){eck(x+14,y-16,b-28,26,2,'#FFFDF6');eck(x,y,b,h,8,'#DDE3E8');eck(x,y+h*.55,b,h*.45,8,'#B9C3CC');eck(x+12,y+h*.62,b-24,7,3,'#3C4650');kreis(x+b-16,y+14,5,'#58B56C')}
 else if(d.art==='pokal'){eck(x+8,y+h-10,b-16,10,2,'#7A5230');eck(-4,y+26,8,22,2,'#E3B24C');c.beginPath();c.moveTo(x+3,y);c.lineTo(x+b-3,y);c.quadraticCurveTo(x+b-6,y+34,0,y+34);c.quadraticCurveTo(x+6,y+34,x+3,y);c.fillStyle='#F6C94A';c.fill()}
 else if(d.art==='globus'){eck(x+12,y+h-8,b-24,8,4,'#7A5230');eck(-3,y+50,6,12,1,'#7A5230');kreis(0,y+27,26,'#7CC4DE');c.fillStyle='#58B56C';c.beginPath();c.ellipse(-8,y+20,11,8,.5,0,7);c.ellipse(10,y+34,8,10,.2,0,7);c.fill()}
 else if(d.art==='korb'){c.beginPath();c.moveTo(x,y);c.lineTo(x+b,y);c.lineTo(x+b-9,y+h);c.lineTo(x+9,y+h);c.fillStyle='#8B6CC2';c.fill();[0,1,2].forEach(i=>linie([[x+14+i*15,y+8],[x+16+i*13,y+h-6]],'rgba(255,255,255,.35)',3))}
 c.restore()}
function raum(){const v=c.createLinearGradient(0,0,0,BODEN);v.addColorStop(0,'#F7D9A8');v.addColorStop(1,'#F3C188');c.fillStyle=v;c.fillRect(0,0,W,H);
 c.fillStyle='rgba(255,255,255,.16)';for(let x=0;x<W;x+=80)c.fillRect(x,0,40,BODEN);
 eck(258,BODEN-560,124,170,8,'#FFF8E6');eck(266,BODEN-552,108,154,5,'#8FD0E4');c.fillStyle='#BFE6B8';c.fillRect(266,BODEN-440,108,42);kreis(345,BODEN-520,15,'#FCDD7E');linie([[320,BODEN-552],[320,BODEN-398]],'#FFF8E6',6);
 if(BODEN>690){eck(270,BODEN-650,100,50,25,'#FFF8E6');wort(Math.max(0,Math.ceil(zeit))+' s',320,BODEN-624,26,'#3A2D22')}
 [250,420,590].filter(q=>q<BODEN-190).forEach(q=>{[[24,220],[400,216]].forEach(r=>{eck(r[0],BODEN-q,r[1],13,3,'#A4683C');eck(r[0]+4,BODEN-q+13,r[1]-8,5,2,'rgba(80,40,15,.25)');eck(r[0]+24,BODEN-q+13,9,22,2,'#7E4D2A');eck(r[0]+r[1]-33,BODEN-q+13,9,22,2,'#7E4D2A')})});
 c.fillStyle='#8A5A3C';c.fillRect(0,BODEN,W,H-BODEN);c.fillStyle='#A26D49';c.fillRect(0,BODEN,W,9);for(let x=40;x<W;x+=110)linie([[x,BODEN+12],[x-22,H]],'rgba(60,30,12,.25)',3)}
function sprech(x,y,t,f){c.font='800 21px "Bricolage Grotesque",sans-serif';const b=c.measureText(t).width+34,l=Math.max(8,Math.min(W-b-8,x-b/2));y=Math.max(92,y);eck(l+4,y-40,b,44,16,'rgba(30,25,50,.2)');eck(l,y-45,b,44,16,'#fff');c.beginPath();c.moveTo(x-9,y-3);c.lineTo(x+9,y-3);c.lineTo(x,y+12);c.fillStyle='#fff';c.fill();wort(t,l+b/2,y-22,21,f)}
function malen(){c.setTransform(dpr*m,0,0,dpr*m,0,0);const r=ruettel*7;c.save();if(!ruhig)c.translate(Math.sin(uhr*80)*r,Math.cos(uhr*70)*r);raum();dinge.filter(d=>d.z!==2).forEach(ding);dinge.filter(d=>d.z===2).forEach(ding);
 blaetter.forEach(p=>{c.save();c.translate(p.x,p.y);c.rotate(p.a);c.scale(1,p.ruht?.45:.55+Math.abs(Math.sin(uhr*3+p.p))*.45);c.fillStyle=p.f;c.fillRect(-p.b/2,-p.b*.65,p.b,p.b*1.3);c.fillStyle='rgba(90,80,110,.35)';c.fillRect(-p.b*.32,-p.b*.35,p.b*.64,2);c.fillRect(-p.b*.32,-p.b*.08,p.b*.5,2);c.restore()});
 if(zug){const z=ziehen();linie([[k.x+z.x,k.y+z.y],[k.x,k.y-10]],'rgba(106,63,163,.5)',7);for(let i=1;i<13;i++){const t=i*.075,x=k.x+z.vx*t,y=k.y+z.vy*t+575*t*t;if(x<0||x>W||y>BODEN)break;kreis(x,y,7-i*.35,'#6A3FA3')}}
 kuddel();
 if(ende){const q=Math.min(1,ende/1.1),x=-120+230*(1-Math.pow(1-q,3)),h=Math.abs(Math.sin(Math.min(ende,1.1)*11))*8;if(wurm.complete)c.drawImage(wurm,x-90,BODEN-140-h,160,146)}
 ideen.forEach(i=>{const p=1+Math.sin(uhr*6+i.p)*.08;c.save();c.translate(i.x,i.y);c.scale(p,p);c.globalAlpha=Math.min(1,i.t*1.5);kreis(0,0,31,'rgba(255,214,90,.4)');for(let n=0;n<8;n++){const a=n*.785+uhr;linie([[Math.cos(a)*25,Math.sin(a)*25],[Math.cos(a)*32,Math.sin(a)*32]],'#F2A81E',4)}kreis(0,-2,18,'#FFD75A');kreis(-6,-8,5,'#FFF6CF');eck(-8,14,16,12,3,'#7C6A4B');c.restore()});c.globalAlpha=1;
 fetzen.forEach(f=>{c.globalAlpha=Math.min(1,f.t*2);c.fillStyle=f.f;c.fillRect(f.x-4,f.y-4,9,7)});c.globalAlpha=1;
 if(blase&&uhr<blase.bis){if(blase.wer==='p')sprech(130,BODEN-160,blase.t,'#14532A');else sprech(k.x+(k.zx||0),k.y-186,blase.t,'#5B3290')}
 c.restore();
 const ch=chaos();$('chaosbalken').style.width=ch+'%';$('chaoswort').textContent=ch<25?'zu brav':ch<=80?'genau richtig':'zu viel';$('ideen').textContent=gefangen}
/* Bedienung */
const ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches;
const pos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/m,y:(e.clientY-r.top)/m}};
cv.addEventListener('pointerdown',e=>{if(!an)return;const p=pos(e);const i=ideen.find(i=>Math.hypot(i.x-p.x,i.y-p.y)<52);if(i){fang(i);return}if(Math.hypot(k.vx,k.vy)<260&&Math.hypot(p.x-k.x,p.y-k.y+30)<150){zug=p;k.vx=k.vy=k.w=0;k.dreh=0;cv.setPointerCapture(e.pointerId)}});
cv.addEventListener('pointermove',e=>{if(zug)zug=pos(e)});
function los(){if(!zug)return;const z=ziehen();zug=null;k.zx=k.zy=0;if(z.l<18)return;k.vx=z.vx;k.vy=z.vy;k.w=z.vx/150;k.fliegt=true;if(uhr>naechsterSpruch){sag('Nur mal kurz!');naechsterSpruch=uhr+2}}
cv.addEventListener('pointerup',los);cv.addEventListener('pointercancel',()=>{zug=null;k.zx=k.zy=0});
$('los').onclick=()=>{neu();wirf.voll=false;an=true;$('tafel').hidden=true;sag('Ich hol nur kurz einen Stift.','k',2.4);naechsterSpruch=uhr+2.4};
$('steif').onclick=()=>{beweglich=!beweglich;$('steif').setAttribute('aria-pressed',beweglich);$('steif').textContent=beweglich?'Beweglich':'Steif wie bisher'};
let vor=0;function bild(t){const dt=Math.min(.033,(t-vor)/1000||0);vor=t;uhr+=dt;for(let i=0;i<3;i++)schritt(dt/3);malen();requestAnimationFrame(bild)}
neu();addEventListener('resize',groesse);groesse();tafel(false);requestAnimationFrame(bild);
}

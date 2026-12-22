/* Nur mal kurz: Wurfspiel mit Doktor Kuddelmuddel (seit 22.12.2026).
   Eigene Welt, eigene Gegner, eigene Klänge, alles hier gezeichnet und gerechnet. Doktor Kuddelmuddel ist das
   Originalbild, in Teile geschnitten (_bau/spieltest/kuddel_teile.py) und an den Gelenken bewegt, nichts neu gezeichnet.
   Speichert nichts im Browser. Gezählt werden nur drei Ereignisse (gestartet, geschafft, geteilt).
   Spielpause der Lernwerkstatt: eingebettet mit #pause=1 bis 6 läuft genau ein Level, danach geht es zurück zur Lektion.
   Physik: assets/js/matter.min.js (Matter.js 0.20.0, MIT-Lizenz), liegt auf der eigenen Seite. */
(function () {
"use strict";
if (!document.getElementById("nk-feld") || !window.Matter) return;
/* KERN-ANFANG */
const START={x:215,y:-165},ZUG_MAX=150,TEMPO=24;
const STOFF={karton:{hp:11,d:.0009,pkt:50},holz:{hp:17,d:.0011,pkt:70},ordner:{hp:14,d:.0013,pkt:60},glas:{hp:4,d:.0009,pkt:40}};
const GEGNER={formular:{b:56,h:71,hp:5},stempel:{b:54,h:68,hp:6},waechter:{b:60,h:77,hp:9}};
const LEVEL=[
 {name:'Formular 27b',schuss:3,bau(o){o.w('holz',700,0,26,120);o.w('holz',874,0,26,120);o.w('holz',690,120,220,24);o.g('formular',800,0);o.g('stempel',800,144)}},
 {name:'Bitte Nummer ziehen',schuss:3,bau(o){o.w('karton',720,0,80,80);o.w('karton',900,0,80,80);o.w('holz',700,80,300,22);o.w('glas',740,102,20,110);o.w('glas',940,102,20,110);o.w('holz',720,212,260,22);o.g('formular',850,102);o.g('stempel',850,0);o.g('formular',850,234)}},
 {name:'Sitzung zur Sitzung',schuss:3,bau(o){[680,800,920,1040].forEach(x=>o.w('ordner',x,0,30,100));o.w('holz',670,100,205,22);o.w('holz',876,100,205,22);o.g('formular',740,122);o.g('waechter',875,122);o.g('formular',1010,122);o.g('stempel',750,0);o.w('glas',690,122,16,130);o.w('glas',1050,122,16,130);o.w('holz',676,252,404,20)}},
 {name:'Genehmigung der Genehmigung',schuss:4,bau(o){for(let i=0;i<4;i++)o.w('karton',690+i*96,0,90,80);for(let i=0;i<3;i++)if(i!==1)o.w('karton',738+i*96,80,90,80);o.g('waechter',879,80);o.w('holz',730,160,300,22);o.w('karton',786,182,80,70);o.w('karton',896,182,80,70);o.w('holz',780,252,202,20);o.g('stempel',881,272);o.g('formular',756,182);o.g('formular',1010,182)}},
 {name:'Das Archiv',schuss:4,bau(o){[680,790,900,1010].forEach((x,i)=>{for(let k=0;k<3;k++)o.w('ordner',x,k*84,44,84);if(i<3)o.g(i%2?'stempel':'formular',x+77,0)});o.w('holz',676,252,190,20);o.w('holz',868,252,190,20);o.g('waechter',770,272);o.g('stempel',960,272)}},
 {name:'Der Dienstweg',schuss:4,bau(o){o.w('ordner',640,0,50,90);o.w('ordner',640,90,50,90);o.w('karton',640,180,50,50);o.w('holz',800,0,26,130);o.w('holz',980,0,26,130);o.w('holz',786,130,234,22);o.w('glas',806,152,18,120);o.w('glas',982,152,18,120);o.w('holz',786,272,234,22);o.w('karton',850,294,106,60);o.g('waechter',903,354);o.g('formular',903,152);o.g('stempel',903,0);o.g('formular',735,0)}}
];
function neueWelt(M,nr){
 const e=M.Engine.create({enableSleeping:true,positionIterations:10,velocityIterations:8}),S={M,e,nr,t:0,teile:[],k:null,schuesse:LEVEL[nr].schuss,punkte:0,ev:[],knall:false,ruhe:0,flug:0};
 const fest=(x,y,b,h)=>M.Composite.add(e.world,M.Bodies.rectangle(x,y,b,h,{isStatic:true,friction:.9,label:'fest'}));
 fest(600,60,3600,120);fest(1420,-900,60,2000);
 const o={w(m,x,y,b,h){const s=STOFF[m],q=M.Bodies.rectangle(x+b/2,-y-h/2,b,h,{density:s.d,friction:.75,frictionStatic:1.1,restitution:.02,slop:.03,label:'block'});q.d={art:'block',m,b,h,hp:s.hp,max:s.hp};S.teile.push(q);M.Composite.add(e.world,q)},
  g(a,x,y){const s=GEGNER[a],q=M.Bodies.rectangle(x,-y-s.h/2,s.b,s.h,{density:.0009,friction:.8,restitution:.05,label:'gegner'});q.d={art:'gegner',m:a,b:s.b,h:s.h,hp:s.hp,max:s.hp};S.teile.push(q);M.Composite.add(e.world,q)}};
 LEVEL[nr].bau(o);
 M.Events.on(e,'collisionStart',v=>{for(const p of v.pairs){const a=p.bodyA.parent,b=p.bodyB.parent,n=p.collision.normal,vn=Math.abs((a.vv.x-b.vv.x)*n.x+(a.vv.y-b.vv.y)*n.y);if(vn<2.2||S.t<50)continue;if(a===S.k||b===S.k)S.ev.push({a:'rums',v:vn});treffer(a,b,vn);treffer(b,a,vn)}});
 function treffer(q,von,v){if(!q.d||q.d.weg)return;const f=von.isStatic?.75:Math.min(1.5,.35+von.mass/q.mass*.5);q.d.hp-=(v-1.4)*f;if(q.d.hp<=0){q.d.weg=true;if(von===S.k)S.durch=true}}
 return S}
function gegnerDa(S){return S.teile.filter(q=>q.d.art==='gegner').length}
function schiessen(S,vx,vy){const M=S.M;S.schuesse--;S.knall=false;S.ruhe=0;S.flug=1;S.k=M.Bodies.circle(START.x,START.y,46,{density:.0021,friction:.5,restitution:.32,frictionAir:.0015,label:'kuddel'});M.Composite.add(S.e.world,S.k);M.Body.setVelocity(S.k,{x:vx,y:vy});M.Body.setAngularVelocity(S.k,.05);S.teile.forEach(q=>M.Sleeping.set(q,false))}
function knallen(S){if(!S.k||S.knall||S.flug<4)return false;S.knall=true;const p=S.k.position;for(const q of S.teile){const dx=q.position.x-p.x,dy=q.position.y-p.y,l=Math.hypot(dx,dy);if(l<230){S.M.Sleeping.set(q,false);const s=(1-l/230)*13;S.M.Body.setVelocity(q,{x:q.velocity.x+dx/l*s,y:q.velocity.y+dy/l*s-2});q.d.hp-=s*.55;if(q.d.hp<=0)q.d.weg=true}}S.ev.push({a:'knall',x:p.x,y:p.y});return true}
function rechnen(S){const M=S.M;S.t++;for(const q of M.Composite.allBodies(S.e.world))q.vv={x:q.velocity.x,y:q.velocity.y};S.durch=false;const vk=S.k&&{...S.k.vv};M.Engine.update(S.e,1000/60);
 if(S.durch&&S.k)M.Body.setVelocity(S.k,{x:vk.x*.76,y:vk.y*.8});
 for(const q of S.teile)if(q.position.x>1390&&q.position.y>-20||q.position.y>200)q.d.weg=true;
 S.teile=S.teile.filter(q=>{if(!q.d.weg)return true;M.Composite.remove(S.e.world,q);const p=q.d.art==='gegner'?500:STOFF[q.d.m].pkt;S.punkte+=p;S.ev.push({a:'weg',x:q.position.x,y:q.position.y,d:q.d,p,w:q.angle,v:q.velocity});return false});
 if(S.k){S.flug++;const s=S.k.speed;S.ruhe=s<.7?S.ruhe+1:0;const p=S.k.position;if(S.ruhe>45||S.flug>560||p.x<-250){M.Composite.remove(S.e.world,S.k);S.k=null;S.ev.push({a:'zurueck'})}}}
function still(S){return !S.k&&S.teile.every(q=>q.isSleeping||q.speed<.35)}
/* KERN-ENDE */
{
const M=Matter,T={"rumpf": {"x": 132, "y": 183, "b": 238, "h": 340}, "kopf": {"x": 145, "y": 6, "b": 220, "h": 214}, "uL": {"x": 80, "y": 212, "b": 103, "h": 165}, "fL": {"x": 6, "y": 180, "b": 134, "h": 197}, "uR": {"x": 325, "y": 220, "b": 87, "h": 176}, "fR": {"x": 356, "y": 242, "b": 118, "h": 154}},B={};for(const k in T){B[k]=new Image();B[k].src="../../assets/img/kuddel-teile/"+k.toLowerCase()+".webp"}
const wurm=new Image();wurm.src="../../assets/img/prozesswurm-gross.webp";
const cv=document.getElementById('nk-feld'),c=cv.getContext('2d',{alpha:false}),$=i=>document.getElementById('nk-'+i);
const ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches,zuf=(a,b)=>a+Math.random()*(b-a);
let schaerfe=2,langsam=0,offen=false,gezaehlt=false,S,nr=0,frei=0,uhr=0,dpr=1,bw=1,bh=1,cam={x:0,y:0,w:1180},zug=null,lage='bereit',warte=0,schau=0,teilchen=[],texte=[],blase=null,ruettel=0,gesamt=[],finale=0,zeitlupe=0,wurmDa=0;
const pm=window.parent!==window&&location.hash.match(/^#pause=([1-6])$/),pause=pm?+pm[1]:0,melde=t=>window.parent.postMessage(t,location.origin),uebt=()=>(nr===0||pause)&&!gesamt[nr];
const G={kopf:{a:0,v:0,s:90,d:7},uL:{a:0,v:0,s:46,d:4.4},fL:{a:0,v:0,s:60,d:4},uR:{a:0,v:0,s:46,d:4.4},fR:{a:0,v:0,s:60,d:4}};
/* Ton */
let audio=null,ton=true;function an(){try{audio=audio||new(window.AudioContext||webkitAudioContext)();if(audio.state==='suspended')audio.resume()}catch(e){}}
function klang(f,d,a,l,w,b){if(!ton||!audio)return;const t=audio.currentTime+(w||0),o=audio.createOscillator(),g=audio.createGain();o.type=a;o.frequency.setValueAtTime(f,t);if(b)o.frequency.exponentialRampToValueAtTime(b,t+d);g.gain.setValueAtTime(l,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+d+.02)}
let rausch=null;function krach(d,l,tief){if(!ton||!audio)return;if(!rausch){rausch=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);const q=rausch.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=Math.random()*2-1}const t=audio.currentTime,s=audio.createBufferSource(),g=audio.createGain(),f=audio.createBiquadFilter();s.buffer=rausch;f.type='lowpass';f.frequency.value=tief;g.gain.setValueAtTime(l,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(audio.destination);s.start(t,Math.random()*.4,d)}
/* Formen */
function eck(x,y,b,h,r,f){c.beginPath();c.roundRect?c.roundRect(x,y,b,h,r):c.rect(x,y,b,h);c.fillStyle=f;c.fill()}
function kreis(x,y,r,f){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=f;c.fill()}
function linie(p,f,d){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.strokeStyle=f;c.lineWidth=d;c.lineCap=c.lineJoin='round';c.stroke()}
function wort(t,x,y,g,f){c.font=`800 ${g}px "Bricolage Grotesque",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=f;c.fillText(t,x,y)}
function augen(y,a,r,blick,boese){[-1,1].forEach(s=>{kreis(s*a,y,r,'#fff');kreis(s*a+blick*r*.35,y+1,r*.48,'#1E1A2A');linie(boese?[[s*(a+r),y-r-4],[s*(a-r*.8),y-r+2]]:[[s*(a+r),y-r-1],[s*(a-r*.8),y-r-5]],'#1E1A2A',3.4)})}
function groesse(){const r=cv.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,schaerfe);bw=r.width;bh=r.height;cv.width=bw*dpr;cv.height=bh*dpr}
const bereich=document.getElementById('nk');
function vollbild(a){offen=a;bereich.classList.toggle('vollbild',a);document.documentElement.classList.toggle('spiel-offen',a);groesse();kamera(0,true)}
function zaehlen(p,t){if(window.goatcounter&&window.goatcounter.count){try{window.goatcounter.count({path:p,title:t,event:true})}catch(e){/* egal */}}}
function schliessen(){if(pause){melde('pause-zu');return}S.k&&M.Composite.remove(S.e.world,S.k);S.k=null;finale=0;zug=null;blase=null;lage='tafel';vollbild(false);tafel('','',null,'Weiterspielen',()=>start(nr),0)}
/* Kulisse: Amtsflur mit großen Fenstern */
function hinten(){const vh=cam.w*bh/bw,x0=cam.x,y0=cam.y;
 const v=c.createLinearGradient(0,-1100,0,0);v.addColorStop(0,'#2E6E7E');v.addColorStop(1,'#7FC0B8');c.fillStyle=v;c.fillRect(x0,y0,cam.w,vh);
 const p=x0*.35;for(let i=-1;i<6;i++){const x=i*330+p;if(x>x0+cam.w||x+250<x0)continue;for(let e=0;e<3;e++){const y=-470-e*430;eck(x,y,240,330,6,'#D7F0EC');eck(x+10,y+10,220,310,3,'#BFE7F0');c.fillStyle='#fff';c.beginPath();c.ellipse(x+80+i%2*60,y+90,46,15,0,0,7);c.ellipse(x+110+i%2*60,y+78,34,16,0,0,7);c.fill();c.fillStyle='#8CCBB2';c.beginPath();c.moveTo(x+10,y+320);c.lineTo(x+10,y+250);c.quadraticCurveTo(x+80,y+205,x+130,y+262);c.quadraticCurveTo(x+180,y+225,x+230,y+255);c.lineTo(x+230,y+320);c.fill();linie([[x+120,y+10],[x+120,y+320]],'#D7F0EC',8)}}
 c.fillStyle='#24596A';c.fillRect(x0,-96,cam.w,96);c.fillStyle='rgba(255,255,255,.14)';c.fillRect(x0,-96,cam.w,7);
 // Schild
 const s=x0*.12;eck(540+s,-690,330,74,8,'#FFF3CF');eck(540+s,-690,330,12,4,'#D9503F');wort('Amt für Ordnung',705+s,-648,34,'#24404A');linie([[570+s,-690],[570+s,-760]],'#24404A',4);linie([[840+s,-690],[840+s,-760]],'#24404A',4);
 c.fillStyle='#E8C48E';c.fillRect(x0,0,cam.w,Math.max(0,y0+vh));c.fillStyle='#F6DDB2';c.fillRect(x0,0,cam.w,12);for(let i=Math.floor((x0-60)/120);i*120<x0+cam.w+90;i++)linie([[i*120,18],[i*120-60,260]],'rgba(120,75,30,.22)',4)}
/* Bauteile */
function block(q){const d=q.d,b=d.b,h=d.h,x=-b/2,y=-h/2,k=1-d.hp/d.max;c.save();c.translate(q.position.x,q.position.y);c.rotate(q.angle);
 if(d.m==='karton'){eck(x,y,b,h,3,'#D79C61');c.fillStyle='#EBC58F';c.fillRect(x,y,b,8);c.fillStyle='rgba(255,246,224,.75)';c.fillRect(-9,y,18,Math.min(h,30));c.strokeStyle='#8A562B';c.lineWidth=3;c.strokeRect(x+1.5,y+1.5,b-3,h-3);if(h>60)wort('AKTEN',0,h/2-17,15,'#7A4A22')}
 else if(d.m==='holz'){const lang=b>h;eck(x,y,b,h,3,'#F2C763');c.strokeStyle='#A36E1E';c.lineWidth=2.4;c.strokeRect(x+1.2,y+1.2,b-2.4,h-2.4);c.beginPath();for(let i=10,n=0;i<(lang?b:h)-4;i+=10,n++){const l=n%5?6:11;if(lang){c.moveTo(x+i,y+1);c.lineTo(x+i,y+l)}else{c.moveTo(x+1,y+i);c.lineTo(x+l,y+i)}}c.lineWidth=1.8;c.stroke()}
 else if(d.m==='ordner'){const f=['#3F7FC4','#D9503F','#2F9A72','#8B5FC0'][q.id%4];eck(x,y,b,h,4,f);c.fillStyle='rgba(0,0,0,.16)';c.fillRect(x,y,5,h);eck(x+7,y+11,b-14,h*.36,2,'#FFF8E6');linie([[x+12,y+20],[x+b-12,y+20]],'#9AA3AF',2);kreis(0,h/2-16,b*.17,'rgba(0,0,0,.35)');kreis(0,h/2-16,b*.09,'#fff')}
 else{eck(x,y,b,h,2,'rgba(214,244,250,.72)');c.strokeStyle='#6FB4C6';c.lineWidth=2.6;c.strokeRect(x+1.3,y+1.3,b-2.6,h-2.6);linie([[x+4,y+h*.35],[x+b-4,y+h*.2]],'rgba(255,255,255,.9)',3)}
 if(k>.25)linie([[x+b*.2,y+2],[x+b*.45,y+h*.3],[x+b*.3,y+h*.55]],'rgba(50,30,15,.6)',2.4);if(k>.6)linie([[x+b*.85,y+h-2],[x+b*.55,y+h*.6],[x+b*.75,y+h*.4]],'rgba(50,30,15,.6)',2.4);c.restore()}
function gegner(q){const d=q.d,gr={formular:46,stempel:44,waechter:50}[d.m],mm=d.b/gr,b=gr,h=d.h/mm,x=-b/2,y=-h/2,k=S.k?S.k.position:START,bl=Math.sign(k.x-q.position.x)||-1,angst=S.k&&Math.hypot(k.x-q.position.x,k.y-q.position.y)<330,z=angst&&!ruhig?Math.sin(uhr*50)*1.4:0;c.save();c.translate(q.position.x+z,q.position.y);c.rotate(q.angle);c.scale(mm,mm);
 if(d.m==='formular'){linie([[-10,h/2-9],[-10,h/2-2]],'#2B2438',5);linie([[10,h/2-9],[10,h/2-2]],'#2B2438',5);eck(x,y+4,b,h-11,3,'#FFFDF3');c.strokeStyle='#54606E';c.lineWidth=2.6;c.strokeRect(x+1.3,y+5.3,b-2.6,h-13.6);eck(-11,y-2,22,11,3,'#8896A3');wort('27b',0,y+17,12,'#D9503F');augen(y+31,9,7,bl,!angst);linie(angst?[[-5,y+46],[5,y+46]]:[[-7,y+46],[0,y+43],[7,y+46]],'#2B2438',3)}
 else if(d.m==='stempel'){eck(x,h/2-15,b,10,3,'#2B2438');eck(x+3,h/2-6,b-6,6,1,'#D9503F');c.beginPath();c.moveTo(x+6,h/2-14);c.quadraticCurveTo(-9,2,-10,y+20);c.lineTo(10,y+20);c.quadraticCurveTo(9,2,b/2-6,h/2-14);c.fillStyle='#A8582C';c.fill();kreis(0,y+15,16,'#C46C3A');augen(y+15,7.5,6.4,bl,!angst);linie([[-6,h/2-22],[6,h/2-22]],'#4A2410',3)}
 else{eck(x,y,b,h,5,'#4B5A6B');c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x,y,6,h);eck(x+9,y+6,b-15,12,2,'#FFF8E6');wort('PST',2,y+12.5,10,'#4B5A6B');augen(y+31,10,7.6,bl,!angst);linie(angst?[[-6,y+46],[8,y+46]]:[[-8,y+47],[2,y+44],[11,y+47]],'#fff',3.2);c.beginPath();c.moveTo(-1,h/2-15);c.lineTo(5,h/2-15);c.lineTo(8,h/2-3);c.lineTo(2,h/2);c.lineTo(-4,h/2-3);c.fillStyle='#D9503F';c.fill()}
 c.restore()}
/* Doktor Kuddelmuddel: Originalbild in Teilen, an den Gelenken bewegt */
function teil(n,px,py,a){c.translate(px,py);c.rotate(a);c.translate(-px,-py);const t=T[n];if(B[n].complete)c.drawImage(B[n],t.x,t.y,t.b,t.h)}
function kuddel(x,y,w){c.save();c.translate(x,y);c.rotate(w);c.scale(.66,.66);c.translate(0,-22);
 eck(-40,-34,80,74,16,'#8E2F5C');eck(-34,-28,68,62,12,'#C2477F');c.save();c.scale(.36,.36);c.translate(-252,-478);c.translate(252,500);c.rotate(G.kopf.a*.25);c.translate(-252,-500);
 c.save();teil('rumpf',0,0,0);c.restore();c.save();teil('uL',158,246,G.uL.a);teil('fL',110,336,G.fL.a);c.restore();c.save();teil('uR',349,250,G.uR.a);teil('fR',384,358,G.fR.a);c.restore();c.save();teil('kopf',254,206,G.kopf.a);c.restore();c.restore();
 eck(-52,4,104,22,11,'#7A2850');eck(-52,4,104,9,5,'#DB6A9C');[-1,1].forEach(q=>{eck(q*54-6,-22,12,34,5,'#2C2838');eck(q*54-13,-26,26,9,4,'#3C3750')});eck(-6,24,12,42,3,'#4A4560');linie([[-44,80],[0,64],[44,80]],'#3C3750',9);linie([[0,64],[0,82]],'#3C3750',8);[-44,0,44].forEach(q=>{kreis(q,86,8,'#1F1B2C');kreis(q,86,3,'#8E89A5')});c.restore()}
function gelenke(dt){const R={kopf:0,uL:0,fL:0,uR:0,fR:0},k=S.k,t=k?k.speed:0;let sx=0,sy=0;
 if(zug){const l=Math.min(1,zieh().l/ZUG_MAX);R.kopf=.12*l+Math.sin(uhr*42)*.05*l;R.uL=.55*l;R.fL=.4*l+Math.sin(uhr*38)*.12*l;R.uR=-.55*l;R.fR=-.4*l+Math.cos(uhr*40)*.12*l}
 else if(k){const q=Math.min(1,t/14);R.uL=.7*q+Math.sin(uhr*15)*.75*q;R.fL=Math.sin(uhr*15+1)*.7*q;R.uR=-.7*q+Math.sin(uhr*14+2)*.75*q;R.fR=Math.cos(uhr*15)*.7*q;R.kopf=Math.sin(uhr*9)*.16*q;if(k.vv){sx=(k.velocity.x-k.vv.x)*.8;sy=(k.velocity.y-k.vv.y)*.8}}
 else if(finale){R.uL=.9+Math.sin(uhr*9)*.3;R.fL=.3;R.uR=-.9+Math.sin(uhr*9+1)*.3;R.fR=-.3;R.kopf=Math.sin(uhr*5)*.12}
 else{R.kopf=Math.sin(uhr*1.7)*.08;R.uL=Math.sin(uhr*2.1)*.12;R.fL=Math.sin(uhr*2.9)*.2;R.uR=Math.sin(uhr*1.9+1)*.12;R.fR=Math.sin(uhr*3.1+2)*.2}
 sx=Math.max(-1,Math.min(1,sx/6));sy=Math.max(-1,Math.min(1,sy/6));for(const n in G){const g=G[n];g.v+=((R[n]-g.a)*g.s-g.v*g.d)*dt-sx*(n==='kopf'?3:5);if(n!=='kopf')g.v+=sy*(n[1]==='L'?-5:5);g.a+=g.v*dt;const x=n==='kopf'?.32:1.35;if(Math.abs(g.a)>x){g.a=x*Math.sign(g.a);g.v*=-.3}}}
/* Abschuss */
function zieh(){let dx=START.x-zug.x,dy=START.y-zug.y;const l=Math.min(ZUG_MAX,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);return{l,a,x:START.x-Math.cos(a)*l*.62,y:Math.min(START.y+44,START.y-Math.sin(a)*l*.62),vx:Math.cos(a)*l/ZUG_MAX*TEMPO,vy:Math.sin(a)*l/ZUG_MAX*TEMPO}}
function rampe(){eck(118,-117,176,117,6,'#C9543F');[0,1].forEach(i=>{eck(128,-109+i*54,156,47,3,'#DF6D55');eck(186,-93+i*54,40,8,4,'#7E2B1D')});eck(108,-124,196,10,3,'#8E3323');}
function feder(px,py,a){const ax=START.x-Math.cos(a)*150,ay=Math.min(-126,START.y-Math.sin(a)*150),dx=px-ax,dy=py-ay,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,p=[[ax,ay]];for(let i=1;i<14;i++){const s=i%2?17:-17;p.push([ax+dx*i/14*.72+nx*s,ay+dy*i/14*.72+ny*s])}linie(p,'#5B6B7B',7);linie(p,'#B9C8D4',3);c.save();c.translate(ax,ay);c.rotate(Math.atan2(dy,dx));eck(-9,-26,14,52,4,'#33414F');c.restore();c.save();c.translate(ax+dx*.74,ay+dy*.74);c.rotate(Math.atan2(dy,dx));eck(-6,-28,13,56,6,'#D9503F');c.restore()}
function sprech(x,y,t,f){const g=Math.max(21,14*cam.w/bw);c.font=`800 ${g}px "Bricolage Grotesque",sans-serif`;const b=c.measureText(t).width+g*1.6,h=g*2.1,l=Math.max(cam.x+10,Math.min(cam.x+cam.w-b-10,x-b/2));y=Math.max(cam.y+h+14,y);eck(l+4,y-h+5,b,h,h*.36,'rgba(20,40,50,.25)');eck(l,y-h,b,h,h*.36,'#fff');c.beginPath();const q=Math.max(l+20,Math.min(l+b-20,x));c.moveTo(q-g*.45,y-2);c.lineTo(q+g*.45,y-2);c.lineTo(q,y+g*.6);c.fillStyle='#fff';c.fill();wort(t,l+b/2,y-h/2+1,g,f)}
const sag=(t,d,wer)=>{blase={t,bis:uhr+(d||1.8),wer:wer||'k'}};
function truemmer(x,y,d,w){const F={karton:['#D79C61','#EBC58F','#B97C43'],holz:['#F2C763','#D9A53A'],ordner:['#3F7FC4','#FFF8E6','#D9503F'],glas:['#D6F4FA','#fff','#A9DCE8'],formular:['#FFFDF3','#fff','#D9503F'],stempel:['#C46C3A','#D9503F','#2B2438'],waechter:['#4B5A6B','#FFF8E6']}[d.m],n=ruhig?6:Math.min(26,8+d.b*d.h/500);
 for(let i=0;i<n;i++)teilchen.push({x:x+zuf(-.5,.5)*d.b,y:y+zuf(-.5,.5)*d.h,vx:zuf(-5,5),vy:zuf(-9,1),a:zuf(0,6),w:zuf(-.3,.3),t:zuf(.7,1.6),b:zuf(6,d.m==='glas'?14:20),h:zuf(4,11),f:F[i%F.length]});
 const p=d.m==='karton'||d.m==='ordner'||d.art==='gegner'?(ruhig?3:12):0;for(let i=0;i<p;i++)teilchen.push({x,y,vx:zuf(-6,6),vy:zuf(-13,-3),a:zuf(0,6),w:zuf(-.12,.12),t:zuf(2.4,4.2),b:17,h:22,f:Math.random()<.8?'#FFFDF6':'#F6D977',papier:1,p:zuf(0,6)});if(teilchen.length>340)teilchen.splice(0,teilchen.length-340)}
const WEG={formular:'Zerrissen!',stempel:'Abgelehnt!',waechter:'Aufgelockert!'},SPR=['Ups. War das wichtig?','Das war schon so!','Nur mal kurz!','Endlich Platz für Ideen!'];
function ereignisse(){for(const e of S.ev){if(e.a==='rums'){ruettel=Math.min(1,ruettel+e.v/40);krach(.13,Math.min(.22,e.v/90),500)}
 else if(e.a==='weg'){truemmer(e.x,e.y,e.d);if(e.d.art==='gegner'){let ty=e.y-40;const ab=Math.max(30,19*cam.w/bw);while(texte.some(q=>Math.abs(q.y-ty)<ab&&Math.abs(q.x-e.x)<ab*8))ty-=ab;texte.push({t:WEG[e.d.m]+' +'+e.p,x:e.x,y:ty,z:1.5});klang(240,.12,'square',.05,0,520);klang(780,.2,'triangle',.08,.08,1180);ruettel=Math.min(1,ruettel+.3);if(gegnerDa(S)===0){zeitlupe=ruhig?0:.9;texte.push({t:'Alles frei!',x:e.x,y:e.y-110,z:2.2,g:1})}else if(!blase||uhr>blase.bis)sag(SPR[Math.floor(Math.random()*SPR.length)])}else{krach(e.d.m==='glas'?.25:.2,.13,e.d.m==='glas'?7000:1300);if(e.d.m==='glas')klang(1900,.18,'triangle',.05,0,2600)}}
 else if(e.a==='knall'){ruettel=1;krach(.4,.3,900);klang(120,.35,'triangle',.2,0,40);for(let i=0;i<(ruhig?10:46);i++){const a=zuf(0,6.3),v=zuf(3,14);teilchen.push({x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-3,a,w:zuf(-.2,.2),t:zuf(1.2,2.8),b:16,h:21,f:['#FFFDF6','#F6D34F','#F5B8A0','#BFE3A8','#C7A8F0'][i%5],papier:1,p:zuf(0,6)})}sag('Papierknall!',1.2)}}S.ev=[]}
/* Ablauf */
function start(n){nr=n;S=neueWelt(M,n);for(let i=0;i<6;i++)rechnen(S);S.ev=[];lage='zeigen';schau=1.5;warte=0;finale=0;wurmDa=0;zug=null;teilchen=[];texte=[];blase=null;$('tafel').hidden=true;$('level').textContent=LEVEL[n].name;knoepfe();anzeige()}
function anzeige(){$('punkte').textContent=gesamt.reduce((a,b,i)=>a+(i!==nr&&b?b.p:0),0)+S.punkte;const a=$('anlaeufe');a.textContent='';for(let i=0;i<LEVEL[nr].schuss;i++){const e=document.createElement('i');if(i>=S.schuesse)e.className='weg';a.append(e)}a.setAttribute('aria-label',S.schuesse+' Anläufe übrig')}
function knoepfe(){if(pause)return;const b=$('wahl');b.textContent='';LEVEL.forEach((l,i)=>{const k=document.createElement('button');k.type='button';k.textContent=i+1;k.disabled=i>frei;k.setAttribute('aria-label',`Level ${i+1}: ${l.name}`+(gesamt[i]?`, ${gesamt[i].b} von 3 Glühbirnen`:''));if(i===nr)k.setAttribute('aria-current','true');const s=document.createElement('small');s.textContent=gesamt[i]?'●'.repeat(gesamt[i].b)+'○'.repeat(3-gesamt[i].b):'';k.append(s);k.onclick=()=>{an();start(i)};b.append(k)})}
function geschafft(){const rest=S.schuesse,b=rest>=LEVEL[nr].schuss-1?3:rest>=1?2:1;S.punkte+=rest*500;if(!gesamt[nr]||gesamt[nr].p<S.punkte)gesamt[nr]={p:S.punkte,b:Math.max(b,gesamt[nr]?gesamt[nr].b:0)};frei=Math.max(frei,Math.min(LEVEL.length-1,nr+1));[523,659,784,1047].forEach((f,i)=>klang(f,.25,'triangle',.1,i*.1));knoepfe();anzeige();
 if(pause){lage='finale';finale=.01;sag('Gut durchgelüftet. Weiter geht’s!',2.6,'p');setTimeout(()=>{if(!finale)return;lage='tafel';tafel('Pause vorbei',S.punkte+' Punkte',null,'Weiterlernen',()=>melde('pause-weiter'),b)},2700)}
 else if(nr===LEVEL.length-1){zaehlen('spiel/nurmalkurz-geschafft','Nur mal kurz geschafft');lage='finale';finale=.01;sag('Ein paar Regeln hätten wir brauchen können.',3,'p');setTimeout(()=>finale&&sag('Stimmt. Die mit der Kaffeepause!',3),3100);setTimeout(()=>finale&&tafel('Der Amtsflur ist frei',gesamt.reduce((a,x)=>a+(x?x.p:0),0)+' Punkte. Ein bisschen Chaos muss sein, ein paar Regeln auch.',gesamt.reduce((a,x)=>a+(x?x.b:0),0)+' von '+LEVEL.length*3+' Glühbirnen','Nochmal von vorn',()=>start(0),0,true),6500)}
 else{lage='tafel';tafel(['','Knapp, aber weg','Schön durcheinander','Mit einem Schlag'][b],S.punkte+' Punkte',null,'Weiter',()=>start(nr+1),b)}}
function daneben(){lage='tafel';klang(280,.6,'sawtooth',.05,0,70);tafel('Die Ordnung hält noch','Ziel mal auf die dünnen Stützen. Und tipp im Flug für den Papierknall.',null,'Nochmal',()=>start(nr),0);if(pause)$('teilen').hidden=false}
function tafel(t,x,k,b,f,birnen,teilbar){$('titel').textContent=t;$('text').textContent=x;$('klein').textContent=k||'';$('klein').hidden=!k;const e=$('birnen');e.textContent='';e.hidden=!birnen;if(birnen){for(let i=0;i<3;i++){const s=document.createElement('i');if(i>=birnen)s.className='aus';e.append(s)}e.setAttribute('aria-label',birnen+' von 3 Glühbirnen')}$('los').textContent=b;$('teilen').hidden=!teilbar;$('los').onclick=()=>{an();if(!offen)vollbild(true);if(!gezaehlt){gezaehlt=true;zaehlen('spiel/nurmalkurz-gestartet','Nur mal kurz gestartet')}f()};$('tafel').hidden=false;if(offen)$('los').focus({preventScroll:true})}
/* Kamera: zum Zielen alles sehen, im Flug nah dran */
function kamera(dt,sofort){let w=1180,x=0;const hoch=bh/bw,nah=hoch>1?760:900;if(lage==='zeigen'&&schau>.55){w=nah;x=1120-nah*.98+60}else if(S.k&&S.flug>3){w=nah;x=S.k.position.x-w*.42}else if(lage==='rollt'){w=nah+80;x=1180-w}else if(finale){w=nah;x=60}
 x=Math.max(-10,Math.min(1290-w,x));const vh=w*hoch;let y=-vh*.84;if(S.k&&S.k.position.y<y+120)y=S.k.position.y-120;const a=sofort?1:1-Math.exp(-dt*(S.k?5.5:3.2));cam.w+=(w-cam.w)*a;cam.x+=(x-cam.x)*a;cam.y+=(y-cam.y)*a}
function schritt(dt){uhr+=dt;ruettel=Math.max(0,ruettel-dt*2.6);const f=dt*60;teilchen.forEach(p=>{p.t-=dt;p.vy+=(p.papier?.16:.42)*f;if(p.papier){p.vy=Math.min(p.vy,1.9);p.vx*=1-.04*f;p.x+=Math.sin(uhr*4+p.p)*1.1*f}p.x+=p.vx*f;p.y+=p.vy*f;p.a+=p.w*f;if(p.y>-4){p.y=-4;p.vy*=-.25;p.vx*=.5;p.w=0}});teilchen=teilchen.filter(p=>p.t>0);texte.forEach(t=>{t.z-=dt;t.y-=dt*34});texte=texte.filter(t=>t.z>0);gelenke(dt)}
let vor=0,rest=0;function bild(t){const dt=Math.min(.05,(t-vor)/1000||0);vor=t;if(!offen&&(cv.getBoundingClientRect().bottom<0||cv.getBoundingClientRect().top>innerHeight)){requestAnimationFrame(bild);return}
 if(offen){langsam=dt>.024?langsam+1:Math.max(0,langsam-.5);if(langsam>45&&dpr>1){schaerfe=Math.max(1,dpr-.5);langsam=0;groesse()}}zeitlupe=Math.max(0,zeitlupe-dt);const tempo=zeitlupe>0?.3:1;schritt(dt*tempo);
 if(lage!=='pause'){rest+=dt*tempo;while(rest>1/60){rest-=1/60;rechnen(S);ereignisse()}}
 if(lage==='zeigen'){schau-=dt;if(schau<=0){lage='bereit';if(uebt())sag(pause?'Zieh mich zurück und lass los!':'Ich will nur kurz ein Formular abgeben.',pause?3.4:2.6)}}
 if(lage==='flug'&&!S.k){lage='rollt';warte=0;anzeige()}
 if(lage==='flug'||lage==='rollt'){anzeigeLauf();if(gegnerDa(S)===0){warte+=dt;if(warte>1.5&&(!S.k||warte>2.6)){if(S.k){M.Composite.remove(S.e.world,S.k);S.k=null}geschafft()}}else if(lage==='rollt'){warte+=dt;if(still(S)&&warte>.35||warte>4.5){if(S.schuesse>0){lage='bereit'}else daneben()}}}
 if(finale)finale+=dt;kamera(dt);malen();requestAnimationFrame(bild)}
let letzteP=-1;function anzeigeLauf(){if(S.punkte!==letzteP){letzteP=S.punkte;anzeige()}}
function malen(){const m=bw/cam.w*dpr,r=ruhig?0:ruettel*8;c.setTransform(m,0,0,m,(-cam.x+Math.sin(uhr*83)*r)*m,(-cam.y+Math.cos(uhr*71)*r)*m);hinten();rampe();
 const z=zug?zieh():null;feder(z?z.x:START.x,z?z.y:START.y,z?z.a:-.35);S.teile.forEach(q=>q.d.art==='block'?block(q):0);S.teile.forEach(q=>q.d.art==='gegner'?gegner(q):0);
 if(z&&z.l>14){let x=z.x,y=z.y,vx=z.vx,vy=z.vy;for(let i=1;i<46;i++){x+=vx;y+=vy;vy+=.278;if(i%4===0&&y<0){c.globalAlpha=1-i/60;kreis(x,y,8.5-i*.09,'#fff');c.globalAlpha=1}}}
 if(S.k)kuddel(S.k.position.x,S.k.position.y,S.k.angle);else if(z)kuddel(z.x,z.y,-.1*z.l/ZUG_MAX);else if(S.schuesse>0||finale||lage==='tafel')kuddel(START.x,START.y+Math.abs(finale?Math.sin(uhr*7)*-14:0),0);
 if(finale){const q=Math.min(1,finale/1.1),e=1-Math.pow(1-q,3);if(wurm.complete)c.drawImage(wurm,760-e*200,-150-Math.abs(Math.sin(Math.min(finale,1.1)*11))*8,165,150)}
 teilchen.forEach(p=>{c.globalAlpha=Math.min(1,p.t*2);c.save();c.translate(p.x,p.y);c.rotate(p.a);if(p.papier)c.scale(1,.5+Math.abs(Math.sin(uhr*5+p.p))*.5);c.fillStyle=p.f;c.fillRect(-p.b/2,-p.h/2,p.b,p.h);c.restore()});c.globalAlpha=1;
 const g=Math.max(24,15*cam.w/bw);texte.forEach(t=>{c.globalAlpha=Math.min(1,t.z*2);const s=t.g?g*1.7:g;c.font=`800 ${s}px "Bricolage Grotesque",sans-serif`;c.textAlign='center';c.lineWidth=s*.28;c.strokeStyle='#fff';c.lineJoin='round';c.strokeText(t.t,t.x,t.y);c.fillStyle=t.g?'#D9503F':'#24404A';c.fillText(t.t,t.x,t.y)});c.globalAlpha=1;
 if(blase&&uhr<blase.bis){if(blase.wer==='p')sprech(660,-172,blase.t,'#14532A');else{const p=S.k?S.k.position:z||START;sprech(p.x,p.y-132,blase.t,'#5B3290')}}
 if(lage==='bereit'&&!zug&&uebt()&&S.schuesse===LEVEL[nr].schuss){const q=(uhr%1.8)/1.8,x=START.x-20-q*120,y=START.y+20+q*66;c.globalAlpha=1-q;kreis(x,y,22,'rgba(255,255,255,.55)');kreis(x,y,12,'#fff');c.globalAlpha=1}}
/* Bedienung */
const pos=e=>{const r=cv.getBoundingClientRect();return{x:cam.x+(e.clientX-r.left)*cam.w/bw,y:cam.y+(e.clientY-r.top)*cam.w/bw}};let griff=null;
cv.addEventListener('pointerdown',e=>{if(!offen)return;an();if(lage==='flug'&&S.k){knallen(S);return}if(lage==='zeigen'){schau=.5;return}if(lage!=='bereit')return;griff=pos(e);zug={x:START.x,y:START.y};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!zug)return;const p=pos(e);const v=zieh().l;zug={x:START.x+p.x-griff.x,y:START.y+p.y-griff.y};const n=zieh().l;if(Math.floor(n/18)>Math.floor(v/18))klang(150+n*1.6,.05,'square',.02)});
function los(){if(!zug)return;const z=zieh();zug=null;if(z.l<26)return;lage='flug';warte=0;schiessen(S,z.vx,z.vy);klang(110,.4,'triangle',.16,0,640);krach(.16,.08,2500);anzeige();if(Math.random()<.6)sag('Nur mal kurz!',1.2)}
cv.addEventListener('pointerup',los);cv.addEventListener('pointercancel',()=>zug=null);
let tw=-.45,tk=.85;cv.addEventListener('keydown',e=>{const w={ArrowUp:[-.05,0],ArrowDown:[.05,0],ArrowRight:[0,.05],ArrowLeft:[0,-.05]}[e.key];if(e.key===' '||e.key==='Enter'){e.preventDefault();an();if(lage==='flug')knallen(S);else if(lage==='bereit'&&zug)los();return}if(!w||lage!=='bereit')return;e.preventDefault();tw=Math.max(-1.3,Math.min(.2,tw+w[0]));tk=Math.max(.3,Math.min(1,tk+w[1]));zug={x:START.x-Math.cos(tw)*tk*ZUG_MAX,y:START.y-Math.sin(tw)*tk*ZUG_MAX}});
$('ton').onclick=()=>{ton=!ton;$('ton').setAttribute('aria-pressed',ton);};$('neu').onclick=()=>{an();start(nr)};
$('zu').onclick=schliessen;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&offen)schliessen()});
$('teilen').onclick=()=>{if(pause){melde('pause-weiter');return}const url='https://www.prozesswurm.de/spiel/nur-mal-kurz/',text='Ich hab mit Doktor Kuddelmuddel das Amt für Ordnung aufgemischt: '+gesamt.reduce((a,x)=>a+(x?x.p:0),0)+' Punkte und '+gesamt.reduce((a,x)=>a+(x?x.b:0),0)+' von '+LEVEL.length*3+' Glühbirnen. Schaffst du mehr?';zaehlen('spiel/nurmalkurz-geteilt','Nur mal kurz geteilt');if(navigator.share)navigator.share({title:'Nur mal kurz',text,url}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(text+' '+url).then(()=>{$('teilen').textContent='Text kopiert'},()=>{})};
bereich.addEventListener('touchmove',e=>{if(offen)e.preventDefault()},{passive:false});bereich.addEventListener('contextmenu',e=>{if(offen)e.preventDefault()});
addEventListener('resize',()=>{groesse();kamera(0,true)});groesse();start(0);lage='tafel';kamera(0,true);
tafel('','',null,'Spielen',()=>start(0),0);
if(pause){gezaehlt=true;$('teilen').textContent='Weiterlernen';vollbild(true);start(pause-1);cv.focus({preventScroll:true});melde('pause-bereit')}
/* PRUEFSTELLE */requestAnimationFrame(bild);
}
})();

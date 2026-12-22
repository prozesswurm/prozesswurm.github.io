/* Kern: Bauwerke, Schaden, Flug. Läuft auch ohne Bildschirm zum automatischen Prüfen. */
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

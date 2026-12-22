const fs=require('fs');const q=fs.readFileSync('/home/claude/prozesswurm.github.io/assets/js/huepfspiel.js','utf8');
const kern=q.slice(q.indexOf("/* KERN-ANFANG */"),q.indexOf("/* KERN-ENDE */"));const {neuerStand,rechnen}=new Function(kern+";return{neuerStand,rechnen}")();
const Z=[[1,0,0],[1,1,1],[1,1,0],[0,0,0],[0,1,1],[-1,0,0],[-1,1,1],[0,1,0],[-1,1,0]];
function setz(nr,x,y){const S=neuerStand(nr);S.p.x=x*40;S.p.y=-(y||0)*40-58;for(let i=0;i<12;i++)rechnen(S,{rechts:true},1/120);S.ereignisse=[];return S}
function zug(S,z){const T=structuredClone(S);for(let i=0;i<15;i++)rechnen(T,{links:z[0]<0,rechts:z[0]>0,sprung:!!z[1],sprungNeu:!!z[2]&&i===0},1/120);return T}
function plan(S0,n,wert,breite){let m=[[S0,[]]];for(let t=0;t<n;t++){const M=new Map();for(const[S,w]of m)Z.forEach((z,i)=>{if(z[2]&&!(S.p.boden||S.p.doppelt))return;const T=zug(S,z);if(T.nerven<3)return;const v=wert(T),s=[Math.round(T.p.x/20),Math.round(T.p.y/20),T.p.doppelt,T.punkte].join();if(!M.has(s)||M.get(s)[2]<v)M.set(s,[T,[...w,i],v])});m=[...M.values()].sort((a,b)=>b[2]-a[2]).slice(0,breite)}return m[0]}
const aus={};const nimm=(n,nr,x,y,zuege,wert,b)=>{const[S,w]=plan(setz(nr,x,y),zuege,wert,b||150);aus[n]={nr,x,y:y||0,w};console.log(n,'Punkte',S.punkte,'x',(S.p.x/40).toFixed(1),S.boss&&S.boss.leben,w.map(i=>'rJj.uLl|m'[i]).join(''))};
nimm('mauer',2,51.8,0,24,S=>{const w=S.w.platten.find(p=>p.art==='mauer');return S.punkte*5-(w.weg?0:Math.abs(S.p.x+18-w.x-52)*2)+(w.uhr?600+w.uhr*300:0)+(w.weg?600+S.p.x*.4:0)});
nimm('wiese',0,45.8,0,24,S=>S.p.x+S.punkte*9);nimm('halle',1,57.8,0,24,S=>S.p.x+S.punkte*4);nimm('termin',2,33.2,0,28,S=>S.p.x+S.punkte*2);
nimm('boss',3,2,0,40,S=>-S.boss.leben*3000-Math.abs(S.p.x+18-S.boss.x-62)-Math.abs(S.p.y+240)*.5,120);
fs.writeFileSync('/home/claude/reel/szenen.json',JSON.stringify(aus));

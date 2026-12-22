import json,base64
R='/home/claude/prozesswurm.github.io/';b=lambda f,m:f'data:{m};base64,'+base64.b64encode(open(R+f,'rb').read()).decode()
js=open('spiel.js',encoding='utf-8').read().replace('=TEILE','='+open('teile.json').read()).replace('=WURM','="'+b('assets/img/prozesswurm-gross.webp','image/webp')+'"')
F=lambda n,w,f:f'@font-face{{font-family:"{n}";font-weight:{w};src:url({b("assets/fonts/"+f,"font/woff2")})}}'
h='''<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nur mal kurz</title>
<meta name="claude:search" content="Spielbarer Entwurf eines Schleuderspiels: Doktor Kuddelmuddel saust auf seinem Bürostuhl durch ein ordentliches Büro und wirft Papier, Ordner und Pflanzen durcheinander. Man zieht ihn zurück, lässt los und fängt goldene Ideen.">
<style>'''+F('Bricolage Grotesque',800,'bricolage-grotesque-latin-800-normal.woff2')+F('Atkinson Hyperlegible',400,'atkinson-hyperlegible-latin-400-normal.woff2')+F('Atkinson Hyperlegible',700,'atkinson-hyperlegible-latin-700-normal.woff2')+'''
*{box-sizing:border-box;margin:0}[hidden]{display:none!important}body{background:#4B2C82;color:#fff;font:400 16px/1.4 "Atkinson Hyperlegible",Arial,sans-serif;height:100dvh;overflow:hidden;display:flex;flex-direction:column;align-items:center;gap:8px;padding:8px 10px 10px}
header{width:min(100%,620px);display:flex;align-items:center;gap:12px}.mess{flex:1}.mess p{display:flex;justify-content:space-between;font-size:14px;font-weight:700}
.balken{position:relative;height:16px;border-radius:9px;background:#2D1A52;overflow:hidden}.balken i{position:absolute;left:25%;width:55%;top:0;bottom:0;background:#6B52A0}.balken b{position:absolute;left:0;top:0;bottom:0;width:0;background:#F6C94A;border-radius:9px}
.zahl{font:800 26px/1 "Bricolage Grotesque";color:#FFD75A;text-align:center}.zahl small{display:block;font:700 13px "Atkinson Hyperlegible";color:#fff}
button{font:700 16px "Atkinson Hyperlegible",Arial,sans-serif;min-height:44px;border-radius:12px;border:0;padding:0 16px;cursor:pointer}button:focus-visible{outline:3px solid #fff;outline-offset:2px}
#steif{background:#6B52A0;color:#fff}#buehne{position:relative;flex:1;min-height:0;width:min(100%,620px)}canvas{position:absolute;inset:0;width:100%;height:100%;border-radius:18px;touch-action:none;display:block}
#tafel{position:absolute;left:14px;right:14px;top:16px;margin:auto;max-width:400px;background:#FFF8E6;color:#2D1A52;border-radius:18px;padding:18px;text-align:center;box-shadow:0 10px 30px rgba(45,26,82,.35)}#tafel h1{font:800 30px/1.05 "Bricolage Grotesque";text-wrap:balance}#tafel p{margin:8px 0 14px}#los{background:#6A3FA3;color:#fff;font-size:19px;min-height:52px;padding:0 34px}
.ki{position:absolute;right:10px;bottom:8px;font-size:12px;font-weight:700;background:rgba(15,20,16,.55);border-radius:99px;padding:1px 9px;pointer-events:none}</style></head><body>
<header><div class="mess"><p><span>Chaos</span><span id="chaoswort">zu brav</span></p><div class="balken"><i></i><b id="chaosbalken"></b></div></div><div class="zahl"><span id="ideen">0</span><small>Ideen</small></div><button id="steif" type="button" aria-pressed="true">Beweglich</button></header>
<div id="buehne"><canvas id="feld" role="img" aria-label="Büro mit Doktor Kuddelmuddel auf dem Bürostuhl"></canvas><div id="tafel"><h1 id="titel"></h1><p id="text"></p><button id="los" type="button">Anstellen</button></div><span class="ki">Mit KI erstellt</span></div>
<script>'''+js+'</script></body></html>'
open('index.html','w',encoding='utf-8').write(h)

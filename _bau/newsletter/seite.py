"""Baut aus inhalt.py einer Sonderausgabe die Website-Quelle (gleicher Text wie in der E-Mail).
Aufruf im Hauptordner: python3 _bau/newsletter/seite.py _bau/newsletter/ausgabe-JJJJ-MM-TT <nr>   (jeder Abschnitt braucht "id")"""
import sys, re, json, html, os
from PIL import Image
sys.path.insert(0, sys.argv[1])
from inhalt import *
W = "https://www.prozesswurm.de/"
def lk(s):
    s = re.sub(r'<a href="' + re.escape(W) + r'([^"]*)"', r'<a href="{{p}}\1"', s)
    s = re.sub(r'<a href="(https?://[^"]+)"', r'<a href="\1" rel="noopener"', s)
    return s.replace("info@prozesswurm.de", '<span class="nowrap">info@prozesswurm.de</span>')
def bl(b):
    k = b[0]
    if k == "p": return f"<p>{lk(b[1])}</p>"
    if k == "h3": return f"<h3>{b[1]}</h3>"
    if k in ("ul", "ol"): return f"<{k}>" + "".join(f"<li>{lk(i)}</li>" for i in b[1]) + f"</{k}>"
    if k == "kud": return f'<aside class="kuddel"><img src="{{{{p}}}}assets/img/kuddelmuddel.webp" width="196" height="240" alt=""><p><b>Doktor Kuddelmuddel:</b> „{b[1]}“</p></aside>'
    if k == "wurm": return f"<p><b>Der Prozesswurm:</b> „{b[1]}“</p>"
    if k == "btn": return "<p>" + lk(f'<a class="more" href="{b[2]}">{b[1]} →</a>') + "</p>"
    if k == "src": return f'<p class="muted">{"Quelle" if len(b[1]) == 1 else "Quellen"}: ' + " · ".join(f'<a href="{u}" rel="noopener">{t}</a>' for t, u in b[1]) + "</p>"
    if k == "img":
        n = f"assets/img/mw-{BILD_ORDNER}-{b[1][:-4]}.webp"; w, h = Image.open(n).size
        cap = f"<figcaption>{b[3]}</figcaption>" if b[3] else ""
        return f'<figure class="article-figure"><div class="ai-figure"><img src="{{{{p}}}}{n}" width="{w}" height="{h}" alt="{html.escape(b[2])}" loading="lazy" decoding="async"></div>{cap}</figure>'
    raise ValueError(k)
kopf = dict(pfad=f"montags-wurm/{SLUG}/", seitentitel=globals().get("SEITENTITEL", UNTERTITEL), titel=UNTERTITEL, beschreibung=BESCHREIBUNG, menue="montags-wurm", bild=f"assets/img/mw-{BILD_ORDNER}-titel.webp")
worte = len(re.sub(r"<[^>]+>", " ", " ".join(str(b[1]) for s in ABSCHNITTE for b in s["blocks"] if b[0] != "img")).split())
o = [f"<!--{json.dumps(kopf, ensure_ascii=False)}-->", '<article class="article">\n  <div class="wrap narrow">',
 '    <a class="back-link" href="{{p}}montags-wurm/"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>Alle Ausgaben</a>',
 f'    <p class="eyebrow">Der Montags-Wurm · {AUSGABE_NAME}{DATUM}</p>\n    <h1>{UNTERTITEL}</h1>\n    <p class="article-meta">Etwa {max(1, round(worte / 200))} Minuten Lesezeit</p>',
 '    <p class="lead">' + re.sub(r"</?b>", "", EINSTIEG[0][1]) + "</p>\n    " + bl(EINSTIEG[1]),
 '    <nav class="toc" aria-label="In dieser Ausgabe"><b>Heute drin</b><ol>' + "".join(f'<li><a href="#{s["id"]}">{s["name"]}</a></li>' for s in ABSCHNITTE) + "</ol></nav>"]
for s in ABSCHNITTE:
    o.append(f'    <section id="{s["id"]}">\n      <p class="section-label">{s["name"]}</p>\n      <h2>{s["headline"]}</h2>\n      ' + "\n      ".join(bl(b) for b in s["blocks"]) + "\n    </section>")
o.append(f'    <p class="signoff">{lk(SCHLUSS)}<br><b>Dein Prozesswurm</b></p>\n  </div>\n</article>\n\n<section class="section" aria-labelledby="newsletter-titel">\n  <div class="wrap narrow">{{{{newsletter}}}}</div>\n</section>\n')
open(f"_bau/website/seiten/{sys.argv[2]}-mw-{BILD_ORDNER}.html", "w").write("\n".join(o))

# Filme und Reels bauen

Ordner, die mit _ beginnen, veröffentlicht GitHub Pages nicht. Hier liegen die Skripte, mit denen die
Lernfilme (lernwerkstatt/filme/<id>.mp4) und die Überblicks-Reels gebaut wurden (Dezember 2026).

## Vorbereitung (einmal pro Sitzung)

    pip install --break-system-packages cairocffi fonttools brotli
    cp ../../lernwerkstatt/wurm-full.png ../../lernwerkstatt/kuddel-full.png .
    # Schriften aus assets/fonts (woff2) in ttf umwandeln und nach ~/.fonts legen:
    python3 -c "from fontTools.ttLib import TTFont; import os
    for f in ['bricolage-grotesque-latin-800-normal','atkinson-hyperlegible-latin-400-normal','atkinson-hyperlegible-latin-700-normal']:
        t=TTFont('../../assets/fonts/'+f+'.woff2'); t.flavor=None; t.save(os.path.expanduser('~/.fonts/'+f+'.ttf'))"
    fc-cache -f

## Dateien

- lib_head.py: Farben, Schriften, Grundformen (Kasten, Ring, Linie, Haken, Kreuz, Person). Text mit maxw wird verkleinert statt abgeschnitten.
- lib_body.py: Grafik-Vorlagen (T_chain, T_transform, T_split, T_branch, T_check, T_cycle, T_stairs, T_warn, T_hub, T_curve, T_bars, T_timeline, T_board, T_bubbles, T_target, T_projproc, T_handover, T_eigner, T_5why, T_5s, T_form, T_shelf, T_wait2) und der Ablauf der Überblicks-Reels mit Kreis-Szene.
- videos.py: Überblicks-Reels „Prozessmanagement mit KI“, „Lean mit KI“, „Change Management“, „Projektmanagement“.
  Aufruf: python3 videos.py stills pm | python3 videos.py video pm  (pm, lean, change, proj)
- reel.py / reel_pm.py: die ersten beiden Reels „Lean in 10 Handgriffen“ und „Prozessmanagement in 10 Begriffen“.
- film.py + filme.py: Lernfilme mit Doktor Kuddelmuddel und Prozesswurm (Titel, Kuddelmuddel spricht,
  Prozesswurm antwortet, drei Punkte, Team-Szene „Die Mischung macht's“, Merksatz). 30 Sekunden, ohne Ton.
  Aufruf: python3 filme.py stills b09 | python3 filme.py video b09 | python3 filme.py poster b09
  Neuer Film: Eintrag in FILME ergänzen (id = Lektions-ID), bauen, mp4 nach lernwerkstatt/filme/,
  Vorschaubild als webp (720 x 1280), id in const FILME in lernwerkstatt/index.html ergänzen,
  danach node _bau/lektionsseiten.mjs.
- amor.py: Reel „Der Prozess hat ein Date“.

## Regeln

- Figuren nur als Originalbild skalieren, nie verändern. Kuddelmuddel im hellen Kasten mit lila Rand.
- Kuddelmuddel ist nie nur der Verlierer: jeder Lernfilm endet mit der Team-Szene.
- Format 1080 x 1920, 30 Bilder pro Sekunde. Für die Website auf 720 x 1280 verkleinern (crf 23 bis 24).
- „Mit KI erstellt“ steht unten rechts in jedem Bild.
- Vor dem Rendern Standbilder ansehen (stills), dann einmal rendern.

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

## Reels posten: Instagram und YouTube gleichzeitig (seit 13.12.2026)

Jedes Reel geht auf beide Kanäle, im selben Arbeitsgang. Beide laufen über Composio
(Konten „prozesswurm“ bei instagram und youtube).

1. mp4 (1080 x 1920) nach `insta/JJJJ-MM-TT/` legen, einchecken und pushen (Abholordner, damit Instagram die Datei per Adresse holen kann).
2. Instagram: INSTAGRAM_POST_IG_USER_MEDIA (video_url = https://prozesswurm.de/insta/JJJJ-MM-TT/<datei>.mp4, media_type REELS,
   share_to_feed true), danach INSTAGRAM_POST_IG_USER_MEDIA_PUBLISH mit max_wait_seconds 180.
3. YouTube: YOUTUBE_MULTIPART_UPLOAD_VIDEO mit derselben Datei (videoFile, mimetype video/mp4).
   - Titel: höchstens 100 Zeichen, mit „#Shorts“ am Ende. Hochformat und unter 3 Minuten, dann wird es ein Short.
   - Beschreibung: Instagram-Text übernehmen, Hinweis „Mit KI erstellt“, Link https://prozesswurm.de.
   - categoryId 27 (Bildung), privacyStatus public, Tags passend zum Thema (Prozessmanagement, Lean, KI …).
   - Text im Ton der Marke (Skill prozesswurm-stil).
4. Prüfen: beide Links (Instagram-Permalink, youtube.com/shorts/<id>) in die Antwort schreiben.
5. Erst wenn beide Kanäle oben sind: Abholordner löschen, einchecken, pushen.

Klappt einer der beiden Kanäle nicht, das klar sagen und den Abholordner stehen lassen, bis beide durch sind.

Bekannte Grenze: YouTube erlaubt über die Composio-Verbindung nur eine begrenzte Zahl Aufrufe pro Tag (ein Hochladen kostet viel davon).
Meldet YouTube „quotaExceeded“, ist das Tageskontingent leer. Es füllt sich um 9 Uhr deutscher Zeit wieder auf (Mitternacht in Kalifornien).
Dann den YouTube-Teil am nächsten Tag nachholen und den Abholordner so lange stehen lassen.

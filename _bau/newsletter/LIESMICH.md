# Montags-Wurm: Bauanleitung (E-Mail-Layout seit 26.10.2026)

Layout angelehnt an einen Wirtschafts-Newsletter: Kopfbanner, Begrüßung mit Lesezeit und Kalenderwoche,
„Heute drin“-Kasten, je Abschnitt eine kleine Kennzeile (1. … bis 7.) plus eigene Schlagzeile, Bilder mit Bildunterschrift,
Kuddelmuddel-Kästen mit Originalbild, Quellenzeile, runde Knöpfe mit grünem Rahmen (Stil B), Zitatblock, Fußzeile mit Kanälen.

0. Zuerst in `_bau/newsletter/vorgemerkt/` schauen: Dort liegen Texte, die in eine bestimmte Ausgabe sollen (Dateiname beginnt mit dem Datum). Übernehmen, danach die Datei löschen.
1. Neuen Ordner `_bau/newsletter/ausgabe-JJJJ-MM-TT/` anlegen, `inhalt.py` aus dem jüngsten Muster kopieren und Wort für Wort neu füllen
   (DATUM, KW, UNTERTITEL, SLUG, BILD_ORDNER, HEUTE_DRIN, EINSTIEG, ABSCHNITTE 1–6, ZITAT, LinkedIn-Felder, Betreff, Vorschautext).
2. Bilder: Vorlagen in `tpl/` an die Woche anpassen (Texte), nie die Figuren verändern. App-Bildschirme der passenden Lektion mit Playwright
   nach `app-bilder/` aufnehmen (index.html#lektion=<id>, „Los geht's“, durchklicken). Dann `node bilder.js newsletter/<BILD_ORDNER>`.
   Titelbild Abschnitt 1: passendes Lektionsbild aus `bilder/<id>.webp` als `titel.jpg`; `kuddel.png` und `wurm.png` mitkopieren.
   `titelbild-linkedin.jpg` = Titelbild in 1200 × 675.
3. Bauen (im Hauptordner des Archivs ausführen):
   - `python3 _bau/newsletter/bauen.py auto newsletter/<BILD_ORDNER>/index.html _bau/newsletter/ausgabe-…` → E-Mail für Brevo und Webansicht
   - `python3 _bau/newsletter/texte.py _bau/newsletter/ausgabe-…` → out/webseite.html und out/linkedin.html
   - `python3 _bau/newsletter/md.py _bau/newsletter/ausgabe-…` → out/doc.md für das Claude-Docs-Dokument
4. Prüfen: Vorschau bei 700 und 390 Pixel Breite mit Playwright ansehen.

## Abwechslung beim Handgriff (seit 13.12.2026)
Nicht jede Woche dieselbe Drei-Schritte-Tabelle. Methode und Darstellungsformat wechseln, nie zweimal hintereinander dasselbe Format.
Auswahl und Liste der bisher verwendeten Formate: Projekt-Dokument „claude/Prozesswurm_Methodenkatalog.md“ (Projekt „Start Up Prozesswurm“).
Methoden aus den Weiterbildungen (KI Manager IHK, BPM-O) nur als Idee nutzen, nie 1:1. Die Vorlage tpl/hutliste.html passend zum Format umbauen.

## Jede Woche eine neue Vorlage auf der Website (seit 13.12.2026)
Zu jedem Montags-Wurm entsteht eine passende Vorlagen-Seite zum Handgriff der Woche (Muster: _bau/website/seiten/66-auftragsklaerung.html):
Alltagsärgernis als Überschrift, Kuddelmuddel-Kasten, Handgriff mit Beispiel, {{vorlage:Name|Spalte|…}}, Feld „fragen“ in der Kopfzeile, {{lektionen:…}}, Knopf „Alle Vorlagen“.
Eintrag in _bau/website/daten/vorlagen.json in der passenden Gruppe (neue Gruppe nur, wenn keine passt). Sitemap-Eintrag ergänzen.
Im Newsletter, auf LinkedIn und Instagram auf diese Seite verlinken. Geht mit dem Newsletter zusammen live, nach „veröffentlichen“.
Warteliste der nächsten Vorlagen: Projekt-Dokument claude/Prozesswurm_Methodenkatalog.md, Abschnitt „Vorlagen-Warteliste“.

## Sonderausgaben (seit 24.12.2026)
Muster: ausgabe-2026-12-24 (Weihnachten, Donnerstag). In inhalt.py WOCHENTAG und KOPF_ALT setzen, Abschnitte mit nr=None (ohne Nummer),
ZITAT = None, wenn kein Zitat vorkommt. Kopfbild: tpl/kopf-weihnachten.html (als kopf.jpg speichern). Ein Bild wird antippbar, wenn als fünftes Feld ein Link steht.

## Themenfilter auf der Montags-Wurm-Seite (seit 22.12.2026)
Jeder Eintrag in ausgaben.json braucht "themen": ein bis zwei aus ki, zustaendig, zeit, ablauf, team (Namen in MW_THEMEN in bauen.py).
Fehlt das Feld, bricht bauen.py mit einem Hinweis ab. Das Jahr zum Filtern erscheint von selbst, sobald es Ausgaben aus zwei Jahren gibt.

## Jahresrückblick (seit 31.12.2026)
Muster: ausgabe-2026-12-31. Bilder aus tpl/*-jahresende.html. Die Website-Quelle entsteht aus inhalt.py mit `python3 _bau/newsletter/seite.py <ausgabe-ordner> <nr>` (jeder Abschnitt braucht "id", Bilder vorher als assets/img/mw-<Datum>-<name>.webp ablegen).

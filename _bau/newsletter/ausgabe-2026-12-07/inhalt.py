# Inhalt: Der Montags-Wurm · 7. Dezember 2026 (vorbereitet am 5.12.2026: Testpilot Sprachwerkstatt, Nischenthemen mit KI)
DATUM = "7. Dezember 2026"
KW = "KW 50"
TITEL = "Der Montags-Wurm · 7. Dezember 2026"
UNTERTITEL = "Die Zeit ist reif für die Nische"
SLUG = "07-dezember-2026"
BILD_ORDNER = "2026-12-07"
HEUTE_DRIN = "Neu: die Sprachwerkstatt · 1. Warum jetzt die Nische dran ist · 2. Übersetzer im Ohr · 3. Drei Zahlen · 4. ARTE: Scheitern · 5. Lernwerkstatt · 6. Lied der Woche · 7. Ein Satz zum Mitnehmen"
AUSGABE_URL = "https://www.prozesswurm.de/montags-wurm/07-dezember-2026/"
APP = "https://www.prozesswurm.de/lernwerkstatt"
WEB = "https://www.prozesswurm.de/"
SW = "https://www.prozesswurm.de/sprachwerkstatt/"
SW_INFO = "https://www.prozesswurm.de/englisch-mit-legasthenie/"

L_NETZ = ("Netz-Barrierefrei, 28.2.2026", "https://www.netz-barrierefrei.de/wordpress/probleme-kuenstlicher-intelligenz-fuer-digitale-barrierefreiheit/")
L_HEISE = ("heise, 19.8.2026", "https://www.heise.de/hintergrund/Vibe-Coding-im-Selbstversuch-Ein-Anfaenger-baut-eine-Sprachlern-App-11417568.html")
L_GEMINI = ("Digitale Profis, KI-News vom 3.12.2026", "https://digitaleprofis.de/die-ki-news-der-woche-vom-03-12-2026/")
L_BPB = ("bpb, Tag der Menschen mit Behinderung", "https://www.bpb.de/kurz-knapp/taegliche-dosis-politik/584048/internationaler-tag-der-menschen-mit-behinderung/")
L_TUD = ("TU Dresden, Lese-Rechtschreib-Schwäche", "https://tu-dresden.de/mn/psychologie/ifap/kknw/forschung/LRS")
L_INDEED = ("Indeed und respondi, März 2018, bei Statista", "https://de.statista.com/infografik/13361/fremdsprachen-im-job")
L_BITKOM = ("Bitkom Studienbericht KI in der Bevölkerung 2026", "https://www.bitkom.org/sites/main/files/2026-06/bitkom-studienbericht-ki-bevoelkerung.pdf")
L_42 = "https://www.zdf.de/video/dokus/collection-index-page-artede-collection-artede-rc-021159-6102/page-video-artede-macht-uns-scheitern-erfolgreicher---42---die-antwort-auf-fast-alles-100"
L_LIED = "https://suno.com/song/df4ecb7e-365b-4e39-8731-d1f9b8575e5d"
L_HOEREN = "https://www.prozesswurm.de/hoeren-und-sehen/"
L_BVL = "https://www.bvl-legasthenie.de/"

def a(t, u): return f'<a href="{u}">{t}</a>'

EINSTIEG = [
 ("p", "<b>SALVE!</b> Diese Woche wird es persönlich. Der Prozesswurm startet einen Testpilot: die Sprachwerkstatt, Englisch zum Sprechen für Menschen mit Legasthenie und Dysgrammatismus. Warum ein Prozesswurm plötzlich Englisch macht? Weil die Zeit endlich reif ist, auch kleine Themen anzupacken. Und weil es mich selbst betrifft."),
 ("kud", "Englisch für eine Nische? Ich spreche fließend Durcheinander. Das versteht jede Zielgruppe."),
]

EIGENE_SACHE = dict(label="Neu", titel="Die Sprachwerkstatt ist da, als Testpilot", blocks=[
 ("p", "Business-Englisch zum Sprechen, Satz für Satz. Ausgelegt auf Legasthenie und Dysgrammatismus. Kostenlos, ohne Anmeldung, ohne Cookies. Noch nicht fertig, und das mit Absicht: Sie wächst mit deinen Rückmeldungen."),
 ("btn", "Sprachwerkstatt ausprobieren", SW),
])

ABSCHNITTE = [
 dict(nr=1, name="Aktuelles aus dem Prozessmanagement", headline="Warum ein Prozesswurm jetzt Englisch macht", blocks=[
  ("img", "titel.jpg", "Der Prozesswurm steht neben zwei Handybildschirmen der Sprachwerkstatt. Auf einem steht der Satz Sorry, what's the word? in farbigen Bausteinen. Rechts breitet Doktor Kuddelmuddel die Arme aus.", "Die Sprachwerkstatt: ganze Sätze, jeder Baustein mit eigener Farbe."),
  ("h3", "Kennst du das?"),
  ("p", "Videocall auf Englisch. Du weißt genau, was du sagen willst. Aber die Wörter sind weg, der Satz fällt auseinander, und das Herz klopft bis zum Hals. Nach dem Call schreibst du lieber eine Mail. Die dauert dann eine Stunde, weil du jedes Wort dreimal prüfst."),
  ("p", "Ich kenne das seit Jahrzehnten. Ich habe selbst Legasthenie und Dysgrammatismus. Legasthenie heißt: Lesen und Rechtschreibung fallen schwer, obwohl man sonst gut mitdenkt. Dysgrammatismus heißt: Satzbau und Grammatikregeln wollen einfach nicht sitzen. In der eigenen Sprache findet man Umwege. In einer fremden Sprache gibt es kaum welche."),
  ("h3", "Warum es dafür so wenig gibt"),
  ("p", "Wer früher eine Englisch-App bauen wollte, hat zuerst gerechnet. Ein Team, ein Jahr Arbeit, viel Geld. Das lohnt sich nur, wenn Millionen mitmachen. Also bauen fast alle für die große Masse: Vokabeln, Punkte, Wiederholung. Wer anders lernt, fällt durchs Raster."),
  ("p", "Für Kinder mit Legasthenie gibt es inzwischen einige Übungsprogramme. Für Erwachsene, die im Job Englisch sprechen müssen, habe ich kaum etwas gefunden. Meist bleibt ein spezialisierter Einzelcoach. Gute Hilfe, aber nicht für jeden bezahlbar."),
  ("h3", "Was sich gerade ändert"),
  ("p", "Mit KI braucht ein kleines Werkzeug kein ganzes Team mehr. Du beschreibst in normaler Sprache, was du brauchst, und die KI schreibt den Programmcode. Fachleute nennen das Vibe Coding. Der Blog Netz-Barrierefrei hat im Februar vorgerechnet, dass schon kleine Anpassungen an Software bisher schnell mehrere hundert bis tausend Euro kosten. Er sieht in KI eine echte Chance für Menschen, die sich selbst helfen wollen. Und er warnt zu Recht: Ohne fachliche Prüfung schleichen sich Fehler ein. heise hat im August ausprobiert, ob ein Anfänger ohne Vorwissen so eine Sprachlern-App bauen kann."),
  ("src", [L_NETZ, L_HEISE]),
  ("p", "Genau das ist die Chance. Plötzlich lohnt es sich, für kleine Gruppen zu bauen. Für Menschen mit Legasthenie. Für fünf Leute mit derselben seltenen Frage. Die Rechnung lautet nicht mehr „Bringt das Millionen?“. Sie lautet: Hilft es jemandem? Wissen gehört jedem. Und manchmal darf man den Menschen einfach etwas zurückgeben."),
  ("h3", "Die Sprachwerkstatt: ein Testpilot"),
  ("p", "Deshalb gibt es jetzt die " + a("Sprachwerkstatt", SW) + ". Keine Vokabellisten, sondern ganze Sätze für Besprechung, Videocall und Chat. Jeder Satzbaustein hat immer dieselbe Farbe. So siehst du, wie ein Satz gebaut ist, ohne eine Regel zu pauken. Du hörst, sprichst nach, legst den Satz aus Bausteinen und holst ihn aus dem Kopf. Für den Ernstfall gibt es Rettungssätze wie „Sorry, what's the word?“."),
  ("p", "Sie ist noch nicht fertig. Ich teste sie selbst jeden Tag, acht bis zwölf Wochen lang. Und ich bin kein Lerntherapeut. Die Lösung für Englisch mit Legasthenie wollen wir mit den Menschen finden, die jeden Tag damit kämpfen. Ein Prozesswurm baut ja auch keinen Ablauf am grünen Tisch. Er fragt die, die ihn jeden Tag gehen. Mehr dazu steht auf der Seite " + a("Englisch mit Legasthenie", SW_INFO) + "."),
  ("img", "hutliste.jpg", "Grafik: Die Nischen-Probe in drei Schritten (Die kleine Gruppe finden, Klein bauen, Mit den Betroffenen testen) mit einer Beispieltabelle.", "Drei Schritte, damit niemand durchs Raster fällt."),
  ("h3", "Handgriff der Woche: die Nischen-Probe"),
  ("ol", [
    "<b>Die kleine Gruppe finden.</b> Wer fällt bei euch durchs Raster? Die Kollegin, die Formulare schwer lesen kann. Der Azubi, für den die Anleitung zu lang ist. Der Kunde, der nur Englisch spricht.",
    "<b>Klein bauen.</b> Mit KI eine einfache Hilfe entwerfen: eine Anleitung zum Vorlesen, eine Checkliste mit Bildern, ein paar Rettungssätze. Ein Nachmittag, kein Projekt.",
    "<b>Mit den Betroffenen testen.</b> Zwei Wochen ausprobieren lassen und fragen: Was hilft, was fehlt? Erst dann ausbauen.",
  ]),
  ("kud", "Für drei Leute was bauen? Ich baue lieber für alle. Dann passt es zwar keinem, aber es sind viele."),
 ]),
 dict(nr=2, name="Märkte und Nachrichten", headline="Übersetzer im Ohr und ein Tag für Teilhabe", blocks=[
  ("p", "<b>Live übersetzen in unter zwei Sekunden.</b> Google hat am 2. Dezember Gemini 4 Live vorgestellt. Die Live-Übersetzung in der Übersetzer-App überträgt gesprochene Sprache in über 70 Sprachen und läuft mit beliebigen Kopfhörern. Bis die Übersetzung startet, vergeht laut Bericht jetzt weniger als zwei Sekunden."),
  ("src", [L_GEMINI]),
  ("p", "<b>Der 3. Dezember war Tag der Menschen mit Behinderung.</b> Die Vereinten Nationen haben den Aktionstag ausgerufen, seit 1993 gibt es ihn jedes Jahr. 2026 stand der 20. Jahrestag der UN-Behindertenrechtskonvention im Mittelpunkt. Darin geht es um Teilhabe, also darum, dass alle mitmachen können."),
  ("src", [L_BPB]),
  ("p", "<b>Was das für dich heißt:</b> Übersetzer werden schneller und besser. Muss dann überhaupt noch jemand Englisch lernen? Der Prozesswurm meint: ja. Der Übersetzer hilft beim Verstehen. Wer im Videocall ein paar sichere Sätze selbst sagt, gehört dazu. Und dieses Gefühl liefert kein Kopfhörer."),
  ("kud", "Live-Übersetzung! Endlich versteht die ganze Welt mein Durcheinander. In über 70 Sprachen."),
 ]),
 dict(nr=3, name="Zahlen und Erkenntnisse", headline="So klein ist die Nische gar nicht", blocks=[
  ("img", "zahlen.jpg", "Grafik mit drei Zahlen: etwa 7 Prozent der Bevölkerung haben eine Lese-Rechtschreib-Schwäche, 44 Prozent der Beschäftigten brauchen im Job eine Fremdsprache, 58 Prozent der Menschen ab 16 nutzen KI.", "Drei Zahlen, eine Frage: Wen erreichen wir bisher nicht?"),
  ("ul", [
    "<b>Etwa 7 Prozent</b> der Bevölkerung haben eine Lese-Rechtschreib-Schwäche. Sie ist die häufigste Teilleistungsschwäche (TU Dresden, Forschung zu LRS). <i>Heißt:</i> In einem Team von 15 Leuten sitzt rechnerisch eine Person, der Texte schwerfallen. Oft weiß es keiner, weil sie es gut versteckt.",
    "<b>44 Prozent</b> der Beschäftigten in Deutschland brauchen im Job eine Fremdsprache, fast alle davon Englisch (Umfrage von Indeed und respondi unter 2.299 Beschäftigten, März 2018). <i>Heißt:</i> Englisch ist für viele Alltag, auch außerhalb großer Firmen.",
    "<b>58 Prozent</b> der Menschen ab 16 nutzen KI. 2024 waren es 40 Prozent (Bitkom Research, 1.003 Befragte, 2026). <i>Heißt:</i> Das Werkzeug ist bei den Leuten angekommen. Jetzt geht es darum, was wir damit bauen.",
  ]),
  ("src", [L_TUD, L_INDEED, L_BITKOM]),
  ("kud", "Sieben Prozent? Bei mir im Büro haben hundert Prozent Probleme mit meinen Texten. Liegt aber an den Lesern."),
 ]),
 dict(nr=4, name="Sehenswert", headline="Die Folge der Woche: Macht uns Scheitern erfolgreicher? (ARTE, rund 28 Min.)", blocks=[
  ("img", "sehenswert.jpg", "Folge der Woche: Macht uns Scheitern erfolgreicher?, aus der ARTE-Wissensreihe 42 - Die Antwort auf fast alles, NDR und ARTE, rund 28 Minuten.", None),
  ("p", "Ein Testpilot ist geplantes Scheitern in kleinen Schritten. Dazu passt eine Folge der ARTE-Wissensreihe „42 - Die Antwort auf fast alles“. Sie fragt, ob uns Misserfolge weiterbringen. Ein Beispiel daraus: Hätte Alexander Fleming ordentlich aufgeräumt, gäbe es kein Penicillin. Dazu kommen Psychologie und Lernforschung zu Wort."),
  ("p", "Warum sich die halbe Stunde lohnt: Wer mit Legasthenie aufgewachsen ist, kennt Scheitern sehr gut. Rote Striche im Heft, Lachen beim Vorlesen. Selten hat es jemand als Lernschritt gesehen. Diese Folge zeigt, warum man das darf."),
  ("p", "<b>Der Tipp vom Prozesswurm:</b> Schau sie in einer Mittagspause. Danach eine Frage ans Team: Was haben wir zuletzt ausprobiert, das nicht geklappt hat, und was haben wir dabei gelernt? Kostenlos in der Mediathek."),
  ("btn", "Zur Folge in der Mediathek", L_42),
  ("kud", "Aus Fehlern lernen? Ich mache lieber neue. Die sind viel spannender."),
 ]),
 dict(nr=5, name="Aus der Lernwerkstatt", headline="Testen statt streiten", blocks=[
  ("img", "lernwerkstatt.jpg", "Drei Bildschirme der Lernwerkstatt-App zur Lektion: Start, Zum Merken, Frage.", None),
  ("p", "Zum Testpilot passt die Lektion <b>„Eine Hypothese testen, statt zu diskutieren“</b> aus der Vertiefung Veränderung in Stufe C1. Dauer: sieben Minuten. Ein kleiner Auszug:"),
  ("box", "Zum Merken", "Testen statt streiten."),
  ("box", "Mini-Übung", "Schreib eine Vermutung aus deinem Alltag als Satz: „Wenn wir … ändern, passiert …“. Schreib dazu, wie du sie eine Woche lang ohne großen Aufwand ausprobieren könntest."),
  ("box", "Teste dich", "Was ist eine Hypothese? Die Auflösung steht in der Lektion."),
  ("btn", "Lektion öffnen", APP + "/#lektion=c03"),
  ("h3", "Am Ende wartet die Urkunde"),
  ("p", "Wer eine Stufe geschafft hat, bekommt eine Abschlussurkunde. Zum Ausdrucken oder mit einem Klick fürs LinkedIn-Profil. Ehrlich gesagt ist sie eine Teilnahmebestätigung und keine geprüfte Qualifikation. Ein gutes Gefühl ist sie trotzdem. Und jeden Montag wartet auf der Startseite eine neue Lektion der Woche."),
  ("btn", "Zur Lektion der Woche", APP + "/#lektion-der-woche"),
 ]),
 dict(nr=6, name="Lied oder Kurzvideo der Woche", headline="Lied: Gegen den Strom", blocks=[
  ("img", "lied.jpg", "Lied der Woche: Gegen den Strom, vom Prozesswurm, auf Suno.", None),
  ("p", "Der Titel sagt schon, worum es diese Woche geht. Wer für eine kleine Gruppe baut, schwimmt gegen den Strom der großen Zahlen. Das Lied vom Prozesswurm passt dazu, zum Hören auf dem Weg zur Arbeit."),
  ("btn", "Lied anhören", L_LIED),
  ("p", "Alle Lieder und Videos findest du auf " + a("prozesswurm.de unter „Hören und sehen“", L_HOEREN) + "."),
 ]),
]

ZITAT = dict(
 text="Die Grenzen meiner Sprache bedeuten die Grenzen meiner Welt.",
 wer="Ludwig Wittgenstein, österreichischer Philosoph, Logisch-philosophische Abhandlung, Satz 5.6 (1921)",
 reaktion="Der Prozesswurm nickt: Jeder Satz, der sicher sitzt, schiebt die Grenze ein Stück weiter. Und wer eine Hilfe für eine kleine Gruppe baut, schiebt sie für andere gleich mit. Doktor Kuddelmuddel winkt ab: „Meine Welt hat keine Grenzen. Sie hat nur keinen Plan.“",
 quelle=("Tractatus logico-philosophicus bei Wikipedia", "https://de.wikipedia.org/wiki/Tractatus_logico-philosophicus"),
)

SCHLUSS = "Dieser Newsletter erscheint weiterhin jeden Montag. Vielen Dank für deine Zeit. Feedback, Anmerkungen oder Themenvorschläge? Schreib mir gern an info@prozesswurm.de."

LI_ERSTE_ZEILE = "Videocall auf Englisch, und plötzlich sind alle Wörter weg."
LI_DANACH = "Mit Legasthenie oder Dysgrammatismus ist das Alltag. Diese Woche startet der Prozesswurm einen Testpilot dagegen. Und es geht um die Frage, warum gerade jetzt die Zeit reif ist für kleine Themen."
LI_FRAGE = "Welche kleine Gruppe fällt bei euch durchs Raster?"
LI_BEGLEIT = ("Videocall auf Englisch, und plötzlich sind alle Wörter weg.\n\n"
 "Mit Legasthenie oder Dysgrammatismus ist das Alltag. Ich kenne es selbst, seit Jahrzehnten.\n\n"
 "Englisch-Apps gibt es viele. Gebaut werden sie für die große Masse, denn nur Millionen Nutzer haben die Entwicklung bisher bezahlt. Kleine Gruppen fielen durchs Raster.\n\n"
 "Mit KI ändert sich die Rechnung. Ein kleines Werkzeug braucht kein großes Team mehr. Die Frage lautet jetzt: Hilft es jemandem?\n\n"
 "Deshalb startet die Sprachwerkstatt als Testpilot: Business-Englisch zum Sprechen, ganze Sätze statt Vokabeln, Farben statt Grammatikregeln. Kostenlos, ohne Anmeldung. Noch nicht fertig, mit Absicht. Die Lösung suchen wir mit den Menschen, die jeden Tag damit kämpfen.\n\n"
 "Handgriff der Woche, die Nischen-Probe: kleine Gruppe finden, klein bauen, mit den Betroffenen testen.\n\n"
 "Doktor Kuddelmuddel baut lieber für alle. Dann passt es zwar keinem, aber es sind viele.\n\n"
 "Welche kleine Gruppe fällt bei euch durchs Raster?")
LI_TAGS = "#Prozessmanagement #KI #Legasthenie #Inklusion #Digitalisierung"

BETREFF = "Warum die Zeit reif ist für die Nische"
BETREFF_ALT = "Englisch mit Legasthenie: unser Testpilot"
VORSCHAU = "Der Prozesswurm startet die Sprachwerkstatt: Englisch für Menschen mit Legasthenie."

HINWEISE = [
 "Vorbereitet am Samstag, 5.12.2026, nach Vorgabe der Betreiberin (Testpilot Sprachwerkstatt, Zeit reif für Nischenthemen mit KI, Herzensprojekt). Die Montagsaufgabe soll diese Fassung übernehmen und nichts neu schreiben.",
 "Ich-Form: Der Prozesswurm sagt in Abschnitt 1 „Ich habe selbst Legasthenie und Dysgrammatismus“. Kein Name, kein Gesicht. Wenn das zu persönlich ist, auf „Hinter dem Prozesswurm steckt jemand, der das seit Jahrzehnten kennt“ umstellen.",
 "Spenden: bewusst nicht erwähnt. Es gibt dafür noch keinen Weg auf der Website, und Spendenaufrufe brauchen eine saubere rechtliche Grundlage.",
 "„Kaum etwas gefunden“ statt „es gibt nichts“: Für Kinder mit Legasthenie gibt es Englisch-Vokabeltrainer (z. B. cabuu, LERSI). Für Erwachsene im Job zum Sprechen haben wir nichts Vergleichbares gefunden. So bleibt die Aussage ehrlich.",
 "ARTE: Die Doku „Legasthenie - Wir dachten immer, du bist dumm“ wäre ideal gewesen, ist aber laut JustWatch nicht mehr in der Mediathek. Stattdessen „42 - Macht uns Scheitern erfolgreicher?“ (NDR/ARTE, rund 28 Min.), laut ZDF-Mediathek „noch verfügbar“. arte.tv war von hier nicht erreichbar, deshalb Link auf die ARTE-Folge in der ZDF-Mediathek. Bitte einmal öffnen.",
 "Zahl Indeed (44 Prozent) ist von 2018. Eine neuere repräsentative Zahl für Deutschland habe ich nicht gefunden. Jahr steht dabei.",
 "TU Dresden (7 Prozent) nennt kein Datum auf der Seite. Andere Angaben schwanken zwischen 4 und 8 Prozent, deshalb „etwa“.",
 "Lied „Gegen den Strom“ (Suno df4ecb7e…) ist bisher in keiner Ausgabe verwendet. Inhalt konnte ich nicht anhören, Text deshalb allgemein. Bitte einmal anhören.",
 "Lernwerkstatt: Lektion c03 (C1, Vertiefung Veränderung), diesmal die Urkunde (23.11. Speicherlink, 30.11. Feedback).",
]

# Inhalt: Der Montags-Wurm · 14. Dezember 2026 (vorbereitet am 13.12.2026: Endspurt zum Jahresende, Jahresend-Zettel)
DATUM = "14. Dezember 2026"
KW = "KW 51"
TITEL = "Der Montags-Wurm · 14. Dezember 2026"
UNTERTITEL = "Bis Weihnachten muss alles fertig sein"
SLUG = "14-dezember-2026"
BILD_ORDNER = "2026-12-14"
HEUTE_DRIN = "Neu: das Prozesswurm-Spiel · 1. Der Jahresend-Zettel · 2. Wenig Zuversicht für 2027 · 3. Drei Zahlen · 4. ARTE: Die Lust am Aufschieben · 5. Lernwerkstatt · 6. Kurzvideo der Woche · 7. Ein Satz zum Mitnehmen"
AUSGABE_URL = "https://www.prozesswurm.de/montags-wurm/14-dezember-2026/"
APP = "https://www.prozesswurm.de/lernwerkstatt"
WEB = "https://www.prozesswurm.de/"
VORLAGEN = "https://www.prozesswurm.de/vorlagen/"

L_T3N = ("t3n, Atlassian-Befragung, 15.12.2024", "https://t3n.de/news/unerledigte-to-dos-aufgaben-jahresende-1662727/")
L_IFO = ("VerkehrsRundschau, ifo-Umfrage, 8.12.2026", "https://www.verkehrsrundschau.de/nachrichten/vermischtes/ifo-umfrage-2027-27-prozent-erwarten-schlechtere-geschaefte-3951160")
L_LMV = ("Lebensmittelverband, Stress und Ernährung zum Jahresende, Dezember 2025", "https://www.lebensmittelverband.de/fileadmin/Pressemitteilungen/2025/12/15/45556_f25.0329_Stress_und_Ernaehrung.pdf")
L_TK = ("TK-Stressreport, 21.1.2026", "https://www.tk.de/presse/themen/praevention/gesunder-arbeitsplatz/stressreport-techniker-krankenkasse-arbeitsplatz-2211406")
L_ARTE = "https://www.zdf.de/video/reportagen/collection-index-page-artede-collection-artede-rc-019950-6582/page-video-artede-twist---mach-ich-morgen-die-lust-am-aufschieben-100"
L_VIDEO = "https://www.youtube.com/shorts/ksPdfW3PF5Y"
L_HOEREN = "https://www.prozesswurm.de/hoeren-und-sehen/"

def a(t, u): return f'<a href="{u}">{t}</a>'

EINSTIEG = [
 ("p", "<b>SALVE!</b> Noch acht Arbeitstage bis Heiligabend, und auf dem Tisch liegt gefühlt das halbe Jahr. Das Angebot, das schon im Oktober raus sollte. Die Ablage. Die Weihnachtskarten. Diese Woche geht es um eine einfache Frage: Muss wirklich alles bis Weihnachten fertig sein?"),
 ("kud", "Fertig? Ich mache am 23. Dezember einfach alles gleichzeitig. Wer schnell genug rennt, sieht den Stapel nicht."),
]

EIGENE_SACHE = dict(label="Neu", titel="Spielpause: Ein Geschenk vom Prozesswurm", blocks=[
 ("p", "Zwischen zwei Stapeln darf auch mal Pause sein. Deshalb gibt es zu Weihnachten ein kleines Spiel: <b>Prozesswurm gegen Kuddelmuddel</b>. Der Prozesswurm frisst die Schritte eines Alltagsablaufs, vom Kaffeekochen bis zur Urlaubsübergabe. In der richtigen Reihenfolge gibt es Punkte. Durcheinander gibt es mehr Kuddelmuddel. Und ab Level 4 läuft Doktor Kuddelmuddel höchstpersönlich übers Feld."),
 ("p", "Läuft auf dem Handy, ohne Anmeldung, ohne Cookies, in zwei Minuten erklärt. Schaffst du mehr Abläufe als Doktor Kuddelmuddel? Schick es an dein Team und vergleicht eure Punkte."),
 ("btn", "Jetzt spielen", "https://www.prozesswurm.de/spiel/"),
 ("kud", "Ein Spiel, in dem ich verliere? Abwarten. Ab Level 4 gehört das Feld mir."),
])

ABSCHNITTE = [
 dict(nr=1, name="Aktuelles aus dem Prozessmanagement", headline="Der Kopf ist schon im Urlaub, der Stapel nicht", blocks=[
  ("img", "titel.jpg", "Der Prozesswurm sammelt Äpfel in eine Kiste, Doktor Kuddelmuddel hängt oben im Baum und greift nach den schwersten Früchten.", "Erst die Äpfel, die tief hängen. Für den Rest braucht es eine Leiter und einen Plan."),
  ("h3", "Kennst du das?"),
  ("p", "Mitte Dezember. Jeder will noch schnell etwas von dir. Der Chef will die Zahlen, die Kundin ihr Angebot, die Schule das Bastelgeld, die Familie den Plan für die Feiertage. Du arbeitest länger, schaffst trotzdem weniger und nimmst den Rest im Kopf mit in den Urlaub."),
  ("p", "Damit bist du nicht allein. Eine Befragung von Atlassian aus dem Dezember 2024 hat sogar einen Stichtag gefunden: Ab dem 17. Dezember haben sich die meisten innerlich vom Jahr verabschiedet. Die offenen Aufgaben bleiben trotzdem liegen. 59 Prozent sagten, im neuen Jahr gelten dieselben Prioritäten wie im alten. Nur 22 Prozent waren zuversichtlich, Verschobenes im Januar schnell wieder aufzunehmen."),
  ("src", [L_T3N]),
  ("h3", "Warum der Endspurt so wenig bringt"),
  ("p", "Wer alles gleichzeitig fertig machen will, springt von einer Sache zur nächsten. Jede bleibt halb liegen. Das ist wie beim Packen für den Urlaub: Wer zehn Koffer gleichzeitig aufmacht, steht am Ende mit zehn halbvollen Koffern im Flur."),
  ("p", "Das Problem ist selten die Menge. Das Problem ist der eine große Berg, bei dem keiner weiß, was davon wirklich bis Weihnachten zählt. Ein Berg macht Angst. Drei kleine Stapel nicht."),
  ("img", "hutliste.jpg", "Grafik: Der Jahresend-Zettel in drei Schritten (Alles aufschreiben, In drei Stapel sortieren, Zettel ans Januar-Ich) mit einer Beispieltabelle.", "Drei Stapel statt ein Berg."),
  ("h3", "Handgriff der Woche: der Jahresend-Zettel"),
  ("ol", [
    "<b>Alles aufschreiben.</b> Zehn Minuten, ein Blatt, eine Zeile pro offene Sache. Auch das Private. Was auf dem Zettel steht, muss nicht mehr im Kopf kreisen.",
    "<b>In drei Stapel sortieren.</b> Jetzt fertig machen: nur, was vor den Feiertagen wirklich jemandem fehlt. Januar: mit festem Datum und dem Namen, wer es macht. Streichen: was seit Monaten keiner vermisst.",
    "<b>Einen Zettel ans Januar-Ich schreiben.</b> Zu jedem Punkt aus dem Januar-Stapel ein Satz: Wo stehe ich, was ist der nächste Schritt? Dann startest du am ersten Arbeitstag nicht bei null. Wer seine Aufgaben an jemand anderen übergibt, findet einen Übergabezettel auf der " + a("Vorlagen-Seite", VORLAGEN) + ".",
  ]),
  ("p", "Doktor Kuddelmuddel hat beim Sortieren übrigens einen guten Einwand gebracht. Beim Streichen fallen auch Ideen raus, die gerade nur keinen Platz haben. Deshalb bekommt der dritte Stapel eine kleine Ecke: die Ideenkiste. Was dort landet, ist nicht vergessen. Es wartet nur auf einen ruhigeren Monat."),
  ("kud", "Meine Ideen in eine Kiste? Na gut. Aber ich will einen Deckel mit Glitzer."),
 ]),
 dict(nr=2, name="Märkte und Nachrichten", headline="Wenig Zuversicht für 2027", blocks=[
  ("p", "<b>Nur jedes sechste Unternehmen erwartet bessere Geschäfte.</b> Das ifo Institut hat am 8. Dezember seine Umfrage zum neuen Jahr veröffentlicht. 16,2 Prozent der Unternehmen rechnen 2027 mit einer Verbesserung, 27,2 Prozent mit einer Verschlechterung. Mehr als die Hälfte erwartet keine Veränderung."),
  ("p", "<b>Die Industrie ist die Ausnahme.</b> Dort halten sich Hoffnung und Sorge knapp die Waage: 23,2 Prozent erwarten Besseres, 21,9 Prozent Schlechteres. Im Einzelhandel sieht es trüber aus, 36,4 Prozent rechnen mit schlechteren Geschäften. Auch Bau und Gastgewerbe blicken skeptisch nach vorn."),
  ("src", [L_IFO]),
  ("p", "<b>Was das für dich heißt:</b> Rückenwind von außen ist für 2027 nicht in Sicht. Umso wichtiger ist, was du selbst in der Hand hast. Wer im Januar mit einem sortierten Tisch startet, hat schon einen Teil der Kraft zurück, die sonst im Suchen und Nachholen verschwindet."),
  ("kud", "Keine Aufbruchstimmung? Dann breche ich eben selbst auf. Wohin, entscheide ich unterwegs."),
 ]),
 dict(nr=3, name="Zahlen und Erkenntnisse", headline="Der Berg vor den Feiertagen", blocks=[
  ("img", "zahlen.jpg", "Grafik mit drei Zahlen: 60 Prozent der Unternehmen haben am Jahresende viele Projekte nicht abgeschlossen, 64 Prozent der Menschen mit Kindern im Haushalt fühlen sich vor Weihnachten gestresst, 33 Prozent der Beschäftigten schaffen es nicht abzuschalten.", "Drei Zahlen, ein Gefühl: Der Dezember ist zu voll."),
  ("ul", [
    "<b>60 Prozent</b> der Unternehmen in Deutschland haben zum Jahresende einen erheblichen Teil ihrer Projekte nicht abgeschlossen. Häufigster Grund: geänderte Prioritäten (Atlassian-Befragung, berichtet von t3n, Dezember 2024). <i>Heißt:</i> Unfertiges zum Jahresende ist normal. Entscheidend ist, ob es geordnet liegen bleibt oder im Kopf.",
    "<b>64 Prozent</b> der Menschen mit Kindern im Haushalt fühlen sich in der Vorweihnachtszeit gestresst. Ohne Kinder ist es etwa jede und jeder Dritte (Lebensmittelverband, 2.356 Befragte, Dezember 2025). <i>Heißt:</i> Der Stapel im Büro trifft auf den Stapel zu Hause. Der Jahresend-Zettel darf beides enthalten.",
    "<b>33 Prozent</b> der Beschäftigten schaffen es nicht, abends und am Wochenende von der Arbeit abzuschalten (TK-Stressreport, Forsa, 753 Beschäftigte, veröffentlicht Januar 2026). <i>Heißt:</i> Ein Zettel ans Januar-Ich ist auch ein Zettel für ruhigere Feiertage.",
  ]),
  ("src", [L_T3N, L_LMV, L_TK]),
  ("kud", "64 Prozent gestresst? Bei mir sind es hundert. Aber ich habe auch den Wichtel-Plan fürs ganze Büro übernommen."),
 ]),
 dict(nr=4, name="Sehenswert", headline="Die Folge der Woche: Mach ich morgen! Die Lust am Aufschieben (ARTE, rund 30 Min.)", blocks=[
  ("img", "sehenswert.jpg", "Folge der Woche: Mach ich morgen! Die Lust am Aufschieben, aus der ARTE-Reihe Twist, rund 30 Minuten.", None),
  ("p", "Warum fällt es so schwer, Termine einzuhalten? Die ARTE-Reihe „Twist“ widmet dem Aufschieben eine ganze Folge. Sie begleitet Menschen, die sich dem Leistungsdruck widersetzen, und fragt, ob Trödeln nur eine Sackgasse ist oder manchmal auch eine Quelle für Ideen."),
  ("p", "Warum sich die halbe Stunde lohnt: Sie passt genau zum dritten Stapel. Nicht alles, was liegen bleibt, ist Faulheit. Manches wartet zu Recht auf seinen Moment. Doktor Kuddelmuddel würde zustimmen."),
  ("p", "<b>Der Tipp vom Prozesswurm:</b> Schau sie zwischen den Jahren, mit dem Jahresend-Zettel daneben. Kostenlos in der Mediathek, verfügbar bis 24. Mai 2027."),
  ("btn", "Zur Folge in der Mediathek", L_ARTE),
  ("kud", "Ich schaue sie morgen. Versprochen."),
 ]),
 dict(nr=5, name="Aus der Lernwerkstatt", headline="Was viel bringt und wenig kostet, kommt zuerst", blocks=[
  ("img", "lernwerkstatt.jpg", "Drei Bildschirme der Lernwerkstatt-App zur Lektion: Start, Zum Merken, Frage.", None),
  ("p", "Beim ersten Stapel hilft die Lektion <b>„Einführungsmaßnahmen priorisieren: die Nutzen-Aufwand-Matrix“</b> aus dem Werkzeugkoffer in Stufe B2. Dauer: sechs Minuten. Sie sortiert jede Aufgabe nach zwei Fragen: Wie viel bringt es? Wie viel Aufwand kostet es? Ein kleiner Auszug:"),
  ("box", "Zum Merken", "Was viel bringt und wenig kostet, kommt zuerst."),
  ("box", "Mini-Übung", "Nimm deinen Jahresend-Zettel. Markiere eine Sache, die viel bringt und wenig Aufwand macht, und eine, die warten kann."),
  ("box", "Teste dich", "Was machst du mit einer Aufgabe, die viel bringt und viel kostet? Die Auflösung steht in der Lektion."),
  ("btn", "Lektion öffnen", APP + "/#lektion=k10"),
 ]),
 dict(nr=6, name="Lied oder Kurzvideo der Woche", headline="Kurzvideo: Sofort? Planen? Löschen?", blocks=[
  ("img", "lied.jpg", "Kurzvideo der Woche: Sofort? Planen? Löschen? Der Prozesswurm sortiert, auf YouTube.", None),
  ("p", "In unter einer Minute sortiert der Prozesswurm einen vollen Schreibtisch: Was muss sofort passieren, was wird geplant, was kommt weg? Genau die drei Stapel von heute, nur schneller."),
  ("btn", "Kurzvideo ansehen", L_VIDEO),
  ("p", "Alle Lieder und Videos findest du auf " + a("prozesswurm.de unter „Hören und sehen“", L_HOEREN) + "."),
 ]),
]

ZITAT = dict(
 text="Es ist nicht wenig Zeit, die wir haben, sondern es ist viel Zeit, die wir nicht nutzen.",
 wer="Seneca, römischer Philosoph, Von der Kürze des Lebens (um 49 n. Chr.), sinngemäß",
 reaktion="Der Prozesswurm nickt: Die Zeit verschwindet selten in der Arbeit selbst. Sie verschwindet im Hin und Her zwischen zehn halben Dingen. Doktor Kuddelmuddel hält dagegen: „Ich nutze meine Zeit voll aus. Für alles gleichzeitig.“",
 quelle=("De brevitate vitae bei Wikipedia", "https://de.wikipedia.org/wiki/De_brevitate_vitae"),
)

SCHLUSS = "Dieser Newsletter erscheint weiterhin jeden Montag. Vielen Dank für deine Zeit. Feedback, Anmerkungen oder Themenvorschläge? Schreib mir gern an info@prozesswurm.de."

LI_ERSTE_ZEILE = "Noch acht Arbeitstage bis Heiligabend, und auf dem Tisch liegt das halbe Jahr."
LI_DANACH = "Ab dem 17. Dezember ist der Kopf im Urlaub, der Stapel nicht. Diese Woche: warum der Endspurt so wenig bringt und wie drei Stapel helfen."
LI_FRAGE = "Was kommt bei dir auf den Streich-Stapel?"
LI_BEGLEIT = ("Noch acht Arbeitstage bis Heiligabend, und auf dem Tisch liegt das halbe Jahr.\n\n"
 "Eine Befragung von Atlassian hat dafür sogar einen Stichtag gefunden: Ab dem 17. Dezember haben sich die meisten innerlich vom Jahr verabschiedet. Die offenen Aufgaben bleiben trotzdem liegen.\n\n"
 "Wer jetzt alles gleichzeitig fertig machen will, springt von einer Sache zur nächsten. Am Ende ist vieles halb fertig.\n\n"
 "Handgriff der Woche, der Jahresend-Zettel:\n"
 "1. Alles Offene aufschreiben, eine Zeile pro Punkt.\n"
 "2. In drei Stapel sortieren: jetzt fertig machen, Januar mit Datum und Namen, streichen.\n"
 "3. Einen Zettel ans Januar-Ich schreiben: Wo stehe ich, was ist der nächste Schritt?\n\n"
 "Doktor Kuddelmuddel hat beim Streichen protestiert. Seine Ideen landen jetzt in einer Ideenkiste statt im Papierkorb. Ein fairer Deal.\n\n"
 "Und für die Pause zwischen den Stapeln gibt es ein Weihnachtsgeschenk: das Spiel „Prozesswurm gegen Kuddelmuddel“. Wer schafft in eurem Team die meisten Abläufe? www.prozesswurm.de/spiel/\n\n"
 "Was kommt bei dir auf den Streich-Stapel?")
LI_TAGS = "#Prozessmanagement #Selbstorganisation #Priorisierung #Zeitmanagement #Jahresende"

BETREFF = "Bis Weihnachten muss alles fertig sein?"
BETREFF_ALT = "Drei Stapel statt ein Berg"
VORSCHAU = "Ab dem 17. Dezember ist der Kopf im Urlaub. Der Stapel nicht. Dagegen hilft ein Zettel."

HINWEISE = [
 "Vorbereitet am Sonntag, 13.12.2026, auf Wunsch der Betreiberin (Thema frei gewählt: Endspurt zum Jahresende). Die Montagsaufgabe soll diese Fassung übernehmen und nichts neu schreiben.",
 "Atlassian-Zahlen (60 Prozent, 17. Dezember, 59 und 22 Prozent) stammen aus einem t3n-Bericht vom 15.12.2024. Stichprobe und Zeitraum nennt der Bericht nicht. Eine neuere Fassung der Befragung habe ich nicht gefunden, deshalb steht das Jahr ausdrücklich dabei.",
 "ifo-Zahlen vom 8.12.2026 laut dpa-Bericht (VerkehrsRundschau, infranken). Die ifo-Pressemitteilung selbst habe ich nicht geöffnet.",
 "ARTE: Link auf die Folge in der ZDF-Mediathek (dort laut Seite verfügbar bis 24.05.2027). arte.tv selbst habe ich nicht geprüft. Bitte einmal öffnen.",
 "Kurzvideo „Sofort? Planen? Löschen? Der Prozesswurm sortiert“ (YouTube ksPdfW3PF5Y) ist bisher in keiner Ausgabe verwendet. Inhalt habe ich nicht angesehen, Text nach Titel geschrieben. Bitte kurz anschauen.",
 "Seneca-Zitat: freie deutsche Wiedergabe von De brevitate vitae 1,3, deshalb „sinngemäß“.",
 "Lernwerkstatt: Lektion k10 (B2, Werkzeugkoffer). App-Bilder am 13.12.2026 neu aufgenommen.",
 "Spiel: Kasten „Spielpause: Ein Geschenk vom Prozesswurm“ oben, wie im Vermarktungskonzept vom 08.12.2026 geplant (Wunsch der Betreiberin am 13.12.: auf jeden Fall einbauen).",
 "Ab dieser Ausgabe gibt es den Link zur Vorlagen-Seite www.prozesswurm.de/vorlagen/ (in Abschnitt 1).",
]

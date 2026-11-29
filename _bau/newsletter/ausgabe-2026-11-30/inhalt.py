# Inhalt: Der Montags-Wurm · 30. November 2026 (vereinbarte Fassung aus dem Dokument „Montags-Wurm 30. November 2026“)
DATUM = "30. November 2026"
KW = "KW 49"
TITEL = "Der Montags-Wurm · 30. November 2026"
UNTERTITEL = "Wer hat bei der KI den Schlüssel?"
SLUG = "30-november-2026"
BILD_ORDNER = "2026-11-30"
HEUTE_DRIN = "Filmtipp der Woche · 1. Die KI-Hausordnung · 2. Kennzeichnung und Agenten · 3. Drei Zahlen · 4. Der ARTE-Film · 5. Lernwerkstatt · 6. Kurzvideo der Woche · 7. Ein Satz zum Mitnehmen"
AUSGABE_URL = "https://www.prozesswurm.de/montags-wurm/30-november-2026/"
APP = "https://www.prozesswurm.de/lernwerkstatt"
WEB = "https://www.prozesswurm.de/"

L_OTS = ("ARTE-Pressemitteilung, 7.10.2026", "https://www.ots.at/presseaussendung/OTS_20261007_OTS0071/dokumentarfilm-ki-die-letzte-erfindung-der-menschheit")
L_TURI = ("turi2, 18.11.2026", "https://www.turi2.de/aktuell/video-tipp-doku-beleuchtet-existenzielle-risiken-von-kuenstlicher-intelligenz/")
L_BORN = ("Borncity, 11.11.2026", "https://borncity.com/news/ki-verordnung-kennzeichnungspflicht-fuer-generierte-inhalte-gilt-ab-2-dezember/")
L_BOE = ("Bank of England, 26.11.2026", "https://www.bankofengland.co.uk/financial-stability-report/2026/november-2026")
L_BOE_UMFRAGE = ("Bank of England, 26.10.2026", "https://www.bankofengland.co.uk/report/2026/artificial-intelligence-in-uk-financial-services-2026")
L_BITKOM_DE = ("Bitkom, 2.11.2026", "https://www.bitkom.org/Presse/Presseinformation/Digital-Gipfel-Unternehmen-wollen-KI-aus-Deutschland")
L_BITKOM = ("Bitkom, 14.9.2026", "https://www.bitkom.org/Presse/Presseinformation/Erstmals-nutzt-Mehrheit-Unternehmen-KI")
L_ARTE = "https://www.arte.tv/de/videos/128061-000-A/ki-die-letzte-erfindung-der-menschheit/"
L_VIDEO = "https://www.youtube.com/shorts/kOvCe1FfPv4"
L_HOEREN = "https://www.prozesswurm.de/hoeren-und-sehen/"
L_HUT = "https://www.prozesswurm.de/montags-wurm/26-oktober-2026/"

def a(t, u): return f'<a href="{u}">{t}</a>'

EINSTIEG = [
 ("p", "<b>SALVE!</b> Diese Woche gibt es nur ein Thema. ARTE hat einen Dokumentarfilm gezeigt, über den man noch lange reden wird: „KI - Die letzte Erfindung der Menschheit?“. Drei der bekanntesten KI-Forscher der Welt ringen darin um eine einzige Frage: Behalten wir die Kontrolle? Der Prozesswurm findet: Diesen Film solltest du sehen. Und alles in dieser Ausgabe dreht sich darum, was diese große Frage mit deinem ganz normalen Montag zu tun hat."),
 ("kud", "Kontrolle behalten? Ich hatte nie welche. Da kann mir auch keiner was wegnehmen."),
]

EIGENE_SACHE = dict(label="Filmtipp der Woche", titel="KI - Die letzte Erfindung der Menschheit?", blocks=[
 ("p", "Ein Dokumentarfilm von Philipp Grüll, BR und ARTE 2026, rund 90 Minuten. Geoffrey Hinton, Yoshua Bengio und Yann LeCun streiten darüber, ob wir die Kontrolle über die KI behalten. Kostenlos in der ARTE-Mediathek."),
 ("btn", "Film in der ARTE-Mediathek ansehen", L_ARTE),
])

ABSCHNITTE = [
 dict(nr=1, name="Aktuelles aus dem Prozessmanagement", headline="Die große Frage und dein kleiner Ablauf", blocks=[
  ("img", "titel.jpg", "Der Prozesswurm hängt einem kleinen Roboter einen Ausweis um, daneben hängt ein Aus-Knopf. Doktor Kuddelmuddel drückt einem anderen Roboter einen riesigen Schlüsselbund in die Hand und ruft: Alles ist zugänglich!", "Ausweis oder Schlüsselbund? Wer bei der KI den Schlüssel hat, entscheidest du."),
  ("h3", "Worum es im Film geht"),
  ("p", "Geoffrey Hinton, Yoshua Bengio und Yann LeCun gelten als die Wegbereiter der heutigen KI. Alle drei haben den Turing-Preis bekommen, so etwas wie den Nobelpreis der Informatik. Im Film von Philipp Grüll kommen sie ausführlich zu Wort. Und sie sind sich nicht einig. LeCun hält die Entwicklung für beherrschbar. Hinton und Bengio warnen vor Systemen, die uns geistig überlegen sein könnten. Dazu erzählen frühere Mitarbeiterinnen und Mitarbeiter großer KI-Firmen von ihren Bedenken, und Forschungsteams zeigen, wie KI-Systeme Sicherheitsvorkehrungen umgehen."),
  ("src", [L_OTS, L_TURI]),
  ("h3", "Was das mit deinem Büro zu tun hat"),
  ("p", "Die Frage nach einer KI, die klüger ist als wir alle, kannst du nicht allein lösen. Ihre kleine Schwester schon. Sie lautet: Wer schaut bei euch hin, bevor die KI etwas rausschickt? Die freundliche Antwort an die Kundin. Die Zusammenfassung fürs Team. Der Vorschlag für den Dienstplan. Wenn alle denken, jemand anderes prüft, prüft am Ende keiner. Das ist dieselbe Lücke wie im Oktober bei der Frage, " + a("wer eigentlich den Hut auf hat", L_HUT) + "."),
  ("p", "Stell dir KI wie eine neue Kollegin vor. Unglaublich schnell, nie müde, immer freundlich. Und manchmal erzählt sie mit voller Überzeugung Unsinn. Die lässt du in der ersten Woche auch nicht allein ans Telefon."),
  ("h3", "Handgriff der Woche: die KI-Hausordnung"),
  ("img", "hutliste.jpg", "Grafik: Die KI-Hausordnung in drei Schritten (Aufschreiben, wo KI mitarbeitet; Einen Namen dazuschreiben; Die rote Linie ziehen) mit einer Beispieltabelle.", "Drei Schritte, damit die KI mitarbeitet und nicht allein entscheidet."),
  ("ol", [
    "<b>Aufschreiben, wo KI mitarbeitet.</b> Eine Zeile pro Stelle: Texte, Übersetzungen, Zusammenfassungen, Terminvorschläge. Frag ruhig in die Runde, auch nach dem, was einzelne für sich nutzen.",
    "<b>Einen Namen dazuschreiben.</b> Zu jeder Stelle eine Person, die das Ergebnis ansieht, bevor es das Haus verlässt.",
    "<b>Die rote Linie ziehen.</b> Festhalten, was die KI nie allein entscheidet: Geld, Personal, Gesundheit, Beschwerden.",
  ]),
  ("kud", "Eine Hausordnung für die KI? Die hält sich wenigstens dran. Bei mir hat das noch keiner geschafft."),
 ]),
 dict(nr=2, name="Märkte und Nachrichten", headline="Kennzeichnung, Agenten und KI aus Deutschland", blocks=[
  ("p", "<b>Ab Mittwoch gilt die Kennzeichnung.</b> Ab dem 2. Dezember 2026 müssen Anbieter von KI-Programmen, die schon vor August auf dem Markt waren, erzeugte Texte, Bilder, Töne und Videos maschinenlesbar markieren. Wer Deepfakes zeigt, also täuschend echte KI-Bilder oder KI-Avatare, muss das offen sagen. Am selben Tag verbietet die EU Programme, die ohne Einwilligung Nacktbilder echter Menschen erzeugen."),
  ("src", [L_BORN]),
  ("p", "<b>Die Bank of England sorgt sich um KI-Agenten.</b> Agenten sind KI-Programme, die selbst Aufgaben erledigen, statt bloß zu antworten. Im Finanzstabilitätsbericht vom 26. November schreibt die britische Notenbank, jüngste Vorfälle hätten gezeigt, wie schwer sich einzelne Agenten und das Zusammenspiel mehrerer Agenten steuern lassen."),
  ("src", [L_BOE]),
  ("p", "<b>Fast alle wollen KI aus Deutschland.</b> 96 Prozent der Unternehmen würden am liebsten KI-Anwendungen deutscher Anbieter nutzen."),
  ("src", [L_BITKOM_DE]),
  ("p", "<b>Was das für dich heißt:</b> Die Großen streiten über die Zukunft, die Regeln kommen Schritt für Schritt. Für dich zählt etwas Einfacheres: Weißt du, welche KI bei euch läuft, woher sie kommt und wer hinschaut? Der Prozesswurm kennzeichnet seine Bilder übrigens schon lange mit „Mit KI erstellt“. Klein, aber ehrlich."),
  ("kud", "Kennzeichnen? Dann steht auf meinen Berichten bald ‚Mit Bauchgefühl erstellt‘."),
 ]),
 dict(nr=3, name="Zahlen und Erkenntnisse", headline="KI ist da, das Wissen hinkt hinterher", blocks=[
  ("img", "zahlen.jpg", "Grafik mit drei Zahlen: 57 Prozent der Unternehmen setzen KI ein, 66 Prozent schätzen die KI-Kenntnisse ihrer Belegschaft als gering ein, nur 2 Prozent der befragten britischen Finanzfirmen lassen KI-Agenten weitgehend allein arbeiten.", "Drei Zahlen, eine Frage: Wer schaut bei euch hin?"),
  ("ul", [
    "<b>57 Prozent</b> der Unternehmen ab 20 Beschäftigten setzen KI ein. Vor einem Jahr waren es 36 Prozent (Bitkom Research, 603 Unternehmen, veröffentlicht am 14.9.2026). <i>Heißt:</i> KI ist kein Versuch mehr, sondern Alltag. Und Alltag braucht Regeln wie jeder andere Ablauf.",
    "<b>66 Prozent</b> der Unternehmen schätzen die KI-Kenntnisse ihrer Belegschaft als gering ein (Bitkom Research, 14.9.2026). <i>Heißt:</i> Die Werkzeuge sind schneller da als das Wissen. Genau in dieser Lücke passieren die Fehler.",
    "<b>80 Prozent</b> der befragten britischen Finanzfirmen setzen KI-Agenten ein. Nur 2 Prozent lassen sie weitgehend selbstständig arbeiten (Umfrage von Bank of England und Finanzaufsicht FCA, veröffentlicht am 26.10.2026). <i>Heißt:</i> Selbst Banken lassen die KI vorschlagen und den Menschen entscheiden. Das ist kein Rückstand. Das ist Vorsicht.",
  ]),
  ("src", [L_BITKOM, L_BOE_UMFRAGE]),
  ("kud", "Nur 2 Prozent lassen die KI allein machen? Feiglinge. Mein Drucker entscheidet seit Jahren allein, wann er streikt."),
 ]),
 dict(nr=4, name="Sehenswert", headline="Der Film der Woche: KI - Die letzte Erfindung der Menschheit? (ARTE, rund 90 Min.)", blocks=[
  ("img", "sehenswert.jpg", "Filmtipp der Woche: KI - Die letzte Erfindung der Menschheit?, Dokumentarfilm von Philipp Grüll, BR und ARTE 2026, rund 90 Minuten.", None),
  ("p", "Diese Woche gibt es keinen kleinen Tipp am Rand. Dieser Film ist der Grund für die ganze Ausgabe. Philipp Grüll lässt die Menschen erzählen, die die heutige KI möglich gemacht haben. Und er zeigt ehrlich, dass selbst sie keine einfache Antwort haben. Du musst kein Technikfan sein, um mitzukommen. Du musst nur neugierig sein, wohin das alles führt."),
  ("p", "Warum sich die 90 Minuten lohnen: Danach redest du über KI nicht mehr wie über eine neue App, sondern wie über etwas, bei dem wir alle mitentscheiden. Und du weißt, welche Fragen du im eigenen Betrieb stellen solltest."),
  ("p", "<b>Der Tipp vom Prozesswurm:</b> Schau ihn mit deinem Team. Zwei Mittagspausen, danach zehn Minuten reden: Wo arbeitet bei uns KI mit, und wer schaut hin? Damit habt ihr die erste Zeile eurer KI-Hausordnung schon geschrieben. Kostenlos in der ARTE-Mediathek."),
  ("btn", "Zur ARTE-Mediathek", L_ARTE),
  ("kud", "Neunzig Minuten über Kontrolle? Ich schaue lieber zu, wie mein Kalender sich selbst verwaltet."),
 ]),
 dict(nr=5, name="Aus der Lernwerkstatt", headline="Kein Agent ohne Ausweis", blocks=[
  ("img", "lernwerkstatt.jpg", "Drei Bildschirme der Lernwerkstatt-App zur Lektion: Start, Zum Merken, Frage.", None),
  ("p", "Zum Film passt die Lektion <b>„Ein Ausweis für den KI-Agenten: wer darf was?“</b> aus der Vertiefung KI in Stufe C1. Dauer: sechs Minuten. Ein kleiner Auszug:"),
  ("box", "Zum Merken", "Kein Agent ohne Ausweis."),
  ("box", "Mini-Übung", "Nimm einen Ablauf, den ein Agent bei euch übernehmen könnte. Füll die vier Zeilen des Ausweises aus: Wer ist verantwortlich? Was darf er lesen, was darf er ändern? Ab wann gibt ein Mensch frei? Wer stoppt ihn wie?"),
  ("box", "Teste dich", "Wie viele Rechte bekommt ein Agent? Die Auflösung steht in der Lektion."),
  ("btn", "Lektion öffnen", APP + "/#lektion=i19"),
  ("h3", "Sag dem Prozesswurm, was dir fehlt"),
  ("p", "Nach dem Film hast du bestimmt Fragen zur KI, die dich im Alltag beschäftigen. Unter „Feedback“ in der Lernwerkstatt schreibst du sie in zwei Sätzen auf, dein E-Mail-Programm öffnet sich mit dem fertigen Text. Die besten Fragen werden zu neuen Lektionen. Und jeden Montag wartet auf der Startseite eine neue Lektion der Woche."),
  ("btn", "Zur Lektion der Woche", APP + "/#lektion-der-woche"),
 ]),
 dict(nr=6, name="Lied oder Kurzvideo der Woche", headline="Kurzvideo: Agenten am Werk", blocks=[
  ("img", "lied.jpg", "Kurzvideo der Woche: Agenten am Werk, vom Prozesswurm, auf YouTube.", None),
  ("p", "KI-Agenten, die fleißig vor sich hin arbeiten, als Lied in einem Kurzvideo. Gut zum Nachsummen nach 90 Minuten großer Fragen. Und ein guter Anlass, beim nächsten Agenten gleich zu fragen, wer ihm sagt, wann Schluss ist."),
  ("btn", "Video ansehen", L_VIDEO),
  ("p", "Alle Lieder und Videos findest du auf " + a("prozesswurm.de unter „Hören und sehen“", L_HOEREN) + "."),
 ]),
]

ZITAT = dict(
 text="Der beste Weg, die Zukunft vorherzusagen, ist, sie zu erfinden.",
 wer="Alan Kay, amerikanischer Informatiker und einer der Vordenker des heutigen Computers",
 reaktion="Der Prozesswurm nickt: Ob KI unsere letzte Erfindung wird, entscheiden nicht drei Forscher allein. Erfinden heißt auch festlegen, wie wir damit arbeiten. Jeder Ablauf, den du heute klar regelst, ist ein kleines Stück Zukunft, das du selbst in der Hand hast. Doktor Kuddelmuddel winkt ab: „Ich erfinde auch jeden Tag die Zukunft. Meistens fünf Minuten vor der Besprechung.“",
 quelle=("Quote Investigator zur Herkunft des Satzes", "https://quoteinvestigator.com/2012/09/27/invent-the-future/"),
)

SCHLUSS = "Dieser Newsletter erscheint weiterhin jeden Montag. Vielen Dank für deine Zeit. Feedback, Anmerkungen oder Themenvorschläge? Schreib mir gern an info@prozesswurm.de."

LI_ERSTE_ZEILE = "Drei Männer haben die heutige KI möglich gemacht. Jetzt streiten sie darüber, ob wir sie noch im Griff haben."
LI_DANACH = "ARTE hat darüber einen Dokumentarfilm gezeigt, den du sehen solltest. Diese Woche geht es darum, was diese große Frage mit deinem ganz normalen Montag zu tun hat."
LI_FRAGE = "Wer prüft bei euch, was die KI rausschickt? Schreib es in die Kommentare."
LI_BEGLEIT = ("ARTE hat einen Film gezeigt, den jede Führungskraft sehen sollte: „KI - Die letzte Erfindung der Menschheit?“. "
 "Geoffrey Hinton, Yoshua Bengio und Yann LeCun streiten darin, ob wir die Kontrolle behalten. "
 "Im neuen Montags-Wurm geht es darum, was diese große Frage mit deinem Büro, deiner Praxis oder deinem Laden zu tun hat. Dazu die KI-Hausordnung in drei Schritten. "
 "Doktor Kuddelmuddel findet Kontrolle überbewertet, er hatte ja nie welche.")
LI_TAGS = "#KünstlicheIntelligenz #Prozessmanagement #KI #Digitalisierung #ARTE"

BETREFF = "KI: die letzte Erfindung? Unser Filmtipp"
BETREFF_ALT = "Wer behält bei der KI die Kontrolle?"
VORSCHAU = "Ein ARTE-Film, drei KI-Forscher, eine Frage. Und was sie mit deinem Montag zu tun hat."

HINWEISE = [
 "Vereinbarte Fassung aus dem Dokument „Montags-Wurm 30. November 2026“ übernommen. Einzige Änderung: Kuddelmuddel in Abschnitt 4 in der kurzen Fassung (ohne Anspielung auf den alten Postfach-Spruch).",
 "ARTE: arte.tv war von hier aus nicht erreichbar. Link stammt aus Verlinkungen (qpress.de, 26.11.2026). Bitte vor dem Versand öffnen und „verfügbar bis“ prüfen.",
 "Kurzvideo „Agenten am Werk“ (YouTube kOvCe1FfPv4) vor dem Versand einmal ansehen.",
 "Lernwerkstatt: Lektion i19 (C1, Vertiefung KI), diesmal Feedback (23.11. Speicherlink).",
]

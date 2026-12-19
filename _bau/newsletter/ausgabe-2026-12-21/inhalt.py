# Inhalt: Der Montags-Wurm · 21. Dezember 2026 (neu geschrieben am 19.12.2026 auf Wunsch: Schwerpunkt KI im Prozessmanagement, Startklar-Liste mit zwei Wegen, Sprachwerkstatt aus der Praxis)
DATUM = "21. Dezember 2026"
KW = "KW 52"
TITEL = "Der Montags-Wurm · 21. Dezember 2026"
UNTERTITEL = "Checkliste oder KI-Coach?"
SLUG = "21-dezember-2026"
BILD_ORDNER = "2026-12-21"
HEUTE_DRIN = "Aus der Werkstatt: Sprachwerkstatt · 1. Checkliste oder KI-Coach? · 2. KI-Nachrichten der Woche · 3. Drei Zahlen · 4. ARTE: Können wir ohne Arbeit leben? · 5. Lernwerkstatt · 6. Lied der Woche · 7. Ein Satz zum Mitnehmen"
AUSGABE_URL = "https://www.prozesswurm.de/montags-wurm/21-dezember-2026/"
APP = "https://www.prozesswurm.de/lernwerkstatt"
WEB = "https://www.prozesswurm.de/"
STARTKLAR = "https://www.prozesswurm.de/wurmloch/startklar/"
VORLAGE = "https://www.prozesswurm.de/verschlimmerungsfrage/"
SPRACH_INFO = "https://www.prozesswurm.de/englisch-mit-legasthenie/"
SPRACH_APP = "https://www.prozesswurm.de/sprachwerkstatt/"
SPIEL = "https://www.prozesswurm.de/spiel/"

L_JOBS = ("Skill Sprinters, Quality Jobs Act der EU-Kommission, Dezember 2026", "https://skill-sprinters.de/blog/news/eu-quality-jobs-act-algorithmisches-management-ki-arbeitsplatz-2026/")
L_JOBS2 = ("Berliner Zeitung, KI darf nicht allein entlassen, Dezember 2026", "https://www.berliner-zeitung.de/article/eu-plant-neue-regel-ki-darf-arbeitnehmer-nicht-allein-entlassen-10686661")
L_BGH = ("beck-aktuell, BGH fragt EuGH zu KI-Training, 17.12.2026", "https://www.beck-aktuell.de/heute-im-recht/rechtsprechung/bgh-izr28125-vorlagefrage-eugh-data-mining-ki-training-2026-12-17")
L_SKY = ("KI-Weekly, Schlagzeilen vom 15.12.2026", "https://www.kiweekly.de/schlagzeilen")
L_SKY2 = ("NGO-Online, KI-Update Dezember 2026", "https://www.ngo-online.de/artikel/ki-update-dezember-2026-101830/")
L_BITKOM = ("Bitkom, Erstmals nutzt die Mehrheit der Unternehmen KI, 14.9.2026", "https://www.bitkom.org/Presse/Presseinformation/Erstmals-nutzt-Mehrheit-Unternehmen-KI")
L_SF = ("Salesforce, Small and Medium Business Trends, 8.12.2026", "https://www.salesforce.com/news/stories/smb-ai-trends/")
L_ARTE = "https://www.zdf.de/video/dokus/collection-index-page-artede-collection-artede-rc-021159-6258/page-video-artede-koennen-wir-ohne-arbeit-leben---42---die-antwort-auf-fast-alles-100"
L_LIED = "https://suno.com/song/97d06403-7d59-4254-a7e6-0de79433c8be"
L_HOEREN = "https://www.prozesswurm.de/hoeren-und-sehen/"
L_DIRKS = ("basic thinking, Dumme Digitalisierung erkennen, 16.9.2021", "https://basicthinking.de/blog/2021/09/16/dumme-digitalisierung-erkennen")

def a(t, u): return f'<a href="{u}">{t}</a>'

EINSTIEG = [
 ("p", "<b>SALVE!</b> Im Januar starten viele Teams mit einem neuen Ablauf. Im Februar macht ihn dann keiner mehr. Diese Woche geht es um die Frage, die gerade in jedem Podcast rauf und runter läuft: Wo hilft KI eigentlich wirklich? Und zwar ganz praktisch, bei so einer Einführung."),
 ("kud", "KI? Endlich jemand, der die Checkliste für mich liest. Ich mach dann die Kaffeepause."),
]

EIGENE_SACHE = dict(label="Aus der Werkstatt", titel="Sprachwerkstatt: was eure Rückmeldungen verändert haben", blocks=[
 ("img", "sprachwerkstatt.jpg", "Drei Handybildschirme der Sprachwerkstatt: der Tagesplan mit einem Startknopf, ein englischer Satz in farbigen Bausteinen zum Anhören und die Übung Nachsprechen.", None),
 ("p", "Die Sprachwerkstatt ist unsere Englisch-App für Erwachsene mit Legasthenie und Dysgrammatismus. Ganze Sätze statt Vokabellisten, Farben statt Grammatikregeln. Seit dem Start als Testpilot kamen viele Rückmeldungen. Und sie haben die App ziemlich umgekrempelt."),
 ("p", "Ein paar Dinge aus der Praxis: Am Anfang gab es zu viele Knöpfe. Jetzt führt ein Tagesplan mit einem einzigen Hauptknopf durch die Übungen. Die abgehackte Computerstimme bei einzelnen Satzteilen hat gestört, deshalb sprechen jetzt nur noch ganze Sätze, in einer aufgenommenen Frauenstimme. Und Sätze, die noch wackeln, kommen wieder dran. Eine neue Lektion gibt es erst, wenn nicht mehr zu viele Sätze wackeln."),
 ("p", "Was wir dabei gelernt haben: Weniger auf dem Bildschirm hilft mehr als noch eine Übung. Umgebaut haben wir mit Hilfe von KI, oft noch am selben Tag. Was umgebaut wird, haben aber die Menschen entschieden, die die App jeden Tag nutzen."),
 ("btn", "Sprachwerkstatt ausprobieren", SPRACH_APP),
 ("p", "Kostenlos, ohne Anmeldung. Mehr dazu auf der Seite " + a("Englisch mit Legasthenie", SPRACH_INFO) + ". Schreib uns, was hilft und was fehlt. Jede Rückmeldung landet wirklich in der App."),
])

ABSCHNITTE = [
 dict(nr=1, name="Aktuelles aus dem Prozessmanagement", headline="Checkliste oder KI-Coach?", blocks=[
  ("img", "titel.jpg", "Ein kleiner Roboter sortiert einen Berg Papiere auf einem Schreibtisch. Der Prozesswurm freut sich über die geordneten Stapel, Doktor Kuddelmuddel schaut skeptisch.", "Die KI sortiert. Entscheiden müssen Prozesswurm und Kuddelmuddel trotzdem selbst."),
  ("h3", "Kennst du das?"),
  ("p", "Ein neuer Ablauf soll kommen. Alle finden ihn gut. Drei Wochen später hat die Hälfte keinen Zugang, die Schulung fiel aus, und der Betriebsrat hat erst aus dem Flurfunk davon erfahren. Meistens war der neue Ablauf gar nicht schlecht. Es hat nur vorher keiner geprüft, ob alles bereit ist."),
  ("p", "Dafür gibt es im Wurmloch jetzt die " + a("Startklar-Liste", STARTKLAR) + ". Und zwar in zwei Fassungen: einmal die klassische Checkliste und einmal als Anweisung für eine KI. An diesem Beispiel sieht man ziemlich gut, was KI im Prozessmanagement kann und was nicht."),
  ("img", "hutliste.jpg", "Grafik: zwei Wege zur Startklar-Liste. Weg 1, selbst abhaken: Vorhaben wählen, Risiko-Check, abhaken mit Ampel. Weg 2, die KI fragt durch: Anweisung kopieren, höchstens drei Fragen pro Runde, Protokoll mit Aufgabenplan und Freigabe.", "Zwei Wege, am Ende steht dasselbe Protokoll."),
  ("h3", "Weg 1: selbst abhaken"),
  ("p", "Du sagst, ob es eine kleine Änderung, ein Umbau oder ein ganz neuer Ablauf ist. Dann prüfen ein paar Ja-Nein-Fragen das Risiko: Geht es um Daten über Menschen, um Geld, um Verträge? Danach hakt ihr Punkt für Punkt ab, und eine Ampel zeigt, ob ihr starten könnt. Das ist die alte Welt, und sie ist gut. Vor allem, wenn ihr zu dritt am Tisch sitzt und über jeden Punkt redet."),
  ("h3", "Weg 2: die KI fragt dich durch"),
  ("p", "Hier kopierst du eine fertige Anweisung, einen sogenannten Prompt, in eine KI wie Claude oder ChatGPT. In die letzte Zeile schreibst du, was ihr vorhabt. Die KI kennt die ganze Liste, fragt aber nur, was bei euch wirklich zählt. Höchstens drei Fragen pro Runde. Nach etwa einer Viertelstunde schreibt sie das Protokoll: Aufgabenplan mit Zuständigen und Terminen, Risiken, Ampel und eine Zeile für die Freigabe."),
  ("p", "Und ganz am Ende stellt sie die Lieblingsfrage von Doktor Kuddelmuddel: Was müssten wir tun, damit diese Einführung so richtig schiefgeht? Die Antworten wandern in die Risikoliste. Wer die Frage lieber im Team stellt, findet sie als " + a("Vorlage zum Ausdrucken", VORLAGE) + "."),
  ("h3", "Was die KI dabei gut kann und was nicht"),
  ("ul", [
    "<b>Gut:</b> aussortieren. Für eine kleine Änderung braucht niemand alle Punkte. Die KI fragt nur nach, wo es bei euch hakt.",
    "<b>Gut:</b> mitschreiben. Das Protokoll ist fertig, wenn das Gespräch fertig ist. Später fügst du es wieder ein, und die KI schreibt es weiter.",
    "<b>Nicht gut:</b> entscheiden. Ob der Betriebsrat zugestimmt hat, weiß die KI nicht. Freigeben muss ein Mensch, darum steht die Zeile für die Freigabe im Protokoll.",
  ]),
  ("h3", "Handgriff der Woche: der KI-Weg in drei Schritten"),
  ("ol", [
    "<b>Anweisung kopieren.</b> Auf der " + a("Startklar-Liste", STARTKLAR) + " den Weg „Von der KI durchfragen lassen“ öffnen und den Text kopieren.",
    "<b>Vorhaben in die letzte Zeile.</b> Ein Satz reicht, zum Beispiel: „Wir führen ab Februar eine gemeinsame Urlaubsliste im Team ein.“ Keine Namen von Kunden, keine Passwörter.",
    "<b>Antworten und prüfen.</b> Beantworte die Fragen in Ruhe. Lies das Protokoll danach einmal ganz durch und streich, was nicht stimmt. Dann ab damit an die Person, die freigibt.",
  ]),
  ("kud", "Moment. Die KI stellt MEINE Frage? Dann will ich Lizenzgebühren."),
 ]),
 dict(nr=2, name="Märkte und Nachrichten", headline="KI-Nachrichten der Woche: Am Ende entscheidet ein Mensch", blocks=[
  ("p", "<b>Die EU will Kündigungen per Algorithmus verbieten.</b> Am 15. Dezember hat die EU-Kommission ihren Vorschlag für einen „Quality Jobs Act“ vorgestellt. Kündigungen und harte Strafen sollen nicht mehr allein von einer KI kommen dürfen, am Ende muss ein Mensch entscheiden. Nach Schätzung der Kommission arbeiten in der EU rund 48 Millionen Menschen, etwa 22 Prozent der Beschäftigten, unter starker Steuerung durch Algorithmen. Noch ist es ein Vorschlag, Parlament und Mitgliedstaaten müssen zustimmen."),
  ("src", [L_JOBS, L_JOBS2]),
  ("p", "<b>Der Bundesgerichtshof fragt in Luxemburg nach.</b> Darf ein Verein Fotos aus dem Netz sammeln, damit KI damit lernt? Im Streit eines Fotografen gegen den Hamburger Verein LAION hat der BGH am 17. Dezember nicht selbst entschieden. Er hat die Frage dem Europäischen Gerichtshof vorgelegt. Bis zur Antwort bleibt offen, wie weit die Ausnahme fürs Datensammeln reicht."),
  ("src", [L_BGH]),
  ("p", "<b>ChatGPT bedient jetzt den Computer.</b> OpenAI hat Mitte Dezember eine Funktion namens Skydive vorgestellt. ChatGPT sieht dabei den Bildschirm eines Mac, klickt und tippt selbst, und du kannst jederzeit eingreifen. In der EU gibt es das vorerst nur über Firmenverträge. Erste Tests berichten, dass Formulare noch nicht durchgehend zuverlässig klappen."),
  ("src", [L_SKY, L_SKY2]),
  ("p", "<b>Was das für dich heißt:</b> Die KI wird schneller und kann mehr selbst erledigen. Umso wichtiger ist eine Zeile in jedem Ablauf: Wer entscheidet am Ende? Genau deshalb hat das Startklar-Protokoll eine Zeile für die Freigabe."),
  ("kud", "Ein Computer, der selbst klickt? Der klickt bestimmt auch auf „Allen antworten“. Ich mag ihn jetzt schon."),
 ]),
 dict(nr=3, name="Zahlen und Erkenntnisse", headline="KI ist da. Das Nacharbeiten auch.", blocks=[
  ("img", "zahlen.jpg", "Grafik mit drei Zahlen: 57 Prozent der Unternehmen in Deutschland setzen KI ein, 50 Prozent der kleinen und mittleren Firmen nutzen schon KI-Agenten, 68 Prozent der KI-Nutzer dort müssen die Ergebnisse meist überarbeiten.", "Drei Zahlen, eine Botschaft: KI spart Arbeit, wenn jemand prüft."),
  ("ul", [
    "<b>57 Prozent</b> der Unternehmen in Deutschland setzen KI ein, zum ersten Mal die Mehrheit (Bitkom, 603 Unternehmen ab 20 Beschäftigten, September 2026). <i>Heißt:</i> Ob KI kommt, ist entschieden. Offen ist, wie gut sie eingesetzt wird.",
    "<b>50 Prozent</b> der kleinen und mittleren Firmen sagen, sie nutzen schon KI-Agenten. 54 Prozent sagen aber auch, dass sie dafür mehr Fachwissen bräuchten, als sie im Haus haben (Salesforce, 3.100 Führungskräfte in Firmen bis 300 Beschäftigte, 18 Länder, Sommer 2026). <i>Heißt:</i> Fertige Anweisungen wie bei der Startklar-Liste sparen genau dieses Fachwissen.",
    "<b>68 Prozent</b> der KI-Nutzer in diesen Firmen sagen, dass sie die Ergebnisse meist überarbeiten müssen (gleiche Befragung). <i>Heißt:</i> Plan die Zeit fürs Prüfen gleich mit ein. Ein KI-Protokoll ist ein Entwurf, kein Beschluss.",
  ]),
  ("src", [L_BITKOM, L_SF]),
  ("kud", "68 Prozent überarbeiten? Ich überarbeite 100 Prozent. Meistens meine eigenen Ideen."),
 ]),
 dict(nr=4, name="Sehenswert", headline="Die Folge der Woche: Können wir ohne Arbeit leben? (ARTE, 29 Min.)", blocks=[
  ("img", "sehenswert.jpg", "Folge der Woche: Können wir ohne Arbeit leben? Aus der ARTE-Reihe 42: Die Antwort auf fast alles, 29 Minuten.", None),
  ("p", "Mehr als sieben Jahre unseres Lebens verbringen wir mit Arbeit. Die ARTE-Reihe „42“ fragt, ob das so bleiben muss, wenn KI immer mehr Aufgaben übernimmt, vom Fließband bis zur Besprechung. War die Lohnarbeit vielleicht nur ein kurzes Kapitel der Geschichte?"),
  ("p", "Warum sich die 29 Minuten lohnen: Die Folge macht keine Angst und verspricht kein Paradies. Sie stellt die Frage, die hinter jeder KI-Einführung steckt: Was machen wir mit der Zeit, die frei wird?"),
  ("p", "<b>Der Tipp vom Prozesswurm:</b> Gut für die ruhigen Tage zwischen den Jahren. Kostenlos in der Mediathek, verfügbar bis 19. Juli 2027."),
  ("btn", "Zur Folge in der Mediathek", L_ARTE),
  ("kud", "Leben ohne Arbeit? Ich bin dabei. Wer räumt dann auf?"),
 ]),
 dict(nr=5, name="Aus der Lernwerkstatt", headline="Ein guter Prompt in fünf Bausteinen", blocks=[
  ("img", "lernwerkstatt.jpg", "Drei Bildschirme der Lernwerkstatt-App zur Lektion Ein guter Prompt in fünf Bausteinen: Start, Zum Merken, Frage.", None),
  ("p", "Die Anweisung in der Startklar-Liste ist nach einem einfachen Bauplan geschrieben. Den kannst du für jede KI-Aufgabe nutzen. Die Lektion <b>„Ein guter Prompt in fünf Bausteinen“</b> aus dem Bereich KI im Prozessmanagement zeigt, wie. Dauer: acht Minuten. Ein kleiner Auszug:"),
  ("box", "Die fünf Bausteine", "Rolle: Wer soll die KI sein? Kontext: Warum machen wir das? Aufgabe: Was ist zu tun? Leitplanken: Was ist tabu? Ergebnis: Wie soll es aussehen?"),
  ("box", "Zum Merken", "Passt etwas nicht, tauschst du nur einen Baustein."),
  ("box", "Mini-Übung", "Nimm einen Auftrag, den du zuletzt einer KI gegeben hast. Schreib ihn in die fünf Bausteine um. Welcher Baustein hat gefehlt?"),
  ("btn", "Lektion öffnen", APP + "/#lektion=i05"),
 ]),
 dict(nr=6, name="Lied oder Kurzvideo der Woche", headline="Lied: Das Echo des Master-Prompts", blocks=[
  ("img", "lied.jpg", "Lied der Woche: Das Echo des Master-Prompts, vom Prozesswurm, auf Suno.", None),
  ("p", "Das Lied zur Lektion über gute Prompts. Zum Hören beim Plätzchenbacken."),
  ("btn", "Lied anhören", L_LIED),
  ("p", "Zwischen den Jahren noch Lust auf eine Pause? Im " + a("Spiel vom Prozesswurm", SPIEL) + " bringst du Alltagsabläufe in die richtige Reihenfolge. Läuft auf dem Handy, ohne Anmeldung."),
  ("p", "Alle Lieder und Videos findest du auf " + a("prozesswurm.de unter „Hören und sehen“", L_HOEREN) + "."),
 ]),
]

ZITAT = dict(
 text="Wenn Sie einen Scheißprozess digitalisieren, dann haben Sie einen scheiß digitalen Prozess.",
 wer="Thorsten Dirks, damals Chef von Telefónica Deutschland, 2015",
 reaktion="Der Prozesswurm hätte es höflicher gesagt, aber er nickt. Mit KI gilt der Satz doppelt: Ein schlechter Ablauf mit KI ist ein schlechter Ablauf, der schneller läuft. Darum erst prüfen, ob alles bereit ist, dann loslegen. Doktor Kuddelmuddel ist begeistert: „Endlich ein Zitat, das ich mir merken kann.“",
 quelle=L_DIRKS,
)

SCHLUSS = "Dieser Newsletter erscheint weiterhin jeden Montag. Vielen Dank für deine Zeit. Feedback, Anmerkungen oder Themenvorschläge? Schreib mir gern an info@prozesswurm.de."

LI_ERSTE_ZEILE = "Neuer Ablauf im Januar, im Februar macht ihn keiner mehr. Kennst du das?"
LI_DANACH = "Diese Woche: Wo hilft KI im Prozessmanagement wirklich? Am Beispiel der Startklar-Liste, die es jetzt als Checkliste und als KI-Coach gibt."
LI_FRAGE = "Würdest du dich lieber selbst durch die Liste arbeiten oder dich von der KI durchfragen lassen?"
LI_BEGLEIT = ("Neuer Ablauf im Januar, im Februar macht ihn keiner mehr. Kennst du das?\n\n"
 "Meistens war der Ablauf gar nicht schlecht. Es hat nur vorher keiner geprüft, ob alles bereit ist: Zugänge, Schulung, Betriebsrat, Freigabe.\n\n"
 "Die Startklar-Liste vom Prozesswurm gibt es deshalb in zwei Fassungen:\n"
 "Weg 1: selbst abhaken, mit Risiko-Check und Ampel.\n"
 "Weg 2: Prompt kopieren, die KI fragt dich in etwa 15 Minuten durch und schreibt das Protokoll mit Aufgabenplan und Freigabe.\n\n"
 "Was die KI dabei gut kann: aussortieren und mitschreiben. Was nicht: entscheiden. Passend dazu hat die EU-Kommission am 15. Dezember vorgeschlagen, dass am Ende von Kündigungen immer ein Mensch entscheiden muss.\n\n"
 "Außerdem im Montags-Wurm: Was viele Rückmeldungen an unserer Sprachwerkstatt verändert haben.\n\n"
 "Zur Startklar-Liste: www.prozesswurm.de/wurmloch/startklar/\n\n"
 "Würdest du dich lieber selbst durch die Liste arbeiten oder dich von der KI durchfragen lassen?")
LI_TAGS = "#Prozessmanagement #KI #ChangeManagement #Digitalisierung #Prompting"

BETREFF = "Checkliste oder KI-Coach?"
BETREFF_ALT = "Wo KI im Prozessmanagement wirklich hilft"
VORSCHAU = "Die Startklar-Liste in zwei Fassungen, die KI-Nachrichten der Woche und Neues aus der Sprachwerkstatt."

BESCHREIBUNG = "Der Montags-Wurm vom 21. Dezember 2026: Wo hilft KI im Prozessmanagement wirklich? Die Startklar-Liste als Checkliste und als KI-Coach, die KI-Nachrichten der Woche und Neues aus der Sprachwerkstatt."

HINWEISE = [
 "Am 19.12.2026 neu geschrieben, weil die Fassung mit der Verschlimmerungsfrage als Hauptthema nicht gefallen hat. Schwerpunkt jetzt: KI im Prozessmanagement am Beispiel der Startklar-Liste (Checkliste gegen KI-Anweisung).",
 "Quality Jobs Act: Vorschlag der EU-Kommission vom 15.12.2026, noch kein Gesetz. Zahl 48 Millionen und 22 Prozent als Schätzung der Kommission.",
 "BGH 17.12.2026 (I ZR 281/25): Vorlage an den EuGH laut beck-aktuell, kein eigenes Urteil.",
 "Skydive: Angaben aus KI-Weekly und NGO-Online, OpenAI selbst nicht geprüft.",
 "Bitkom-Zahl vom 14.9.2026, Salesforce-Zahlen vom 8.12.2026 (auf salesforce.com geprüft).",
 "ARTE: Folge „Können wir ohne Arbeit leben?“ aus „42“, laut ZDF-Mediathek 29 Minuten, verfügbar bis 19.07.2027.",
 "Lied „Das Echo des Master-Prompts“ gehört zur Lektion i05, bisher in keiner Ausgabe.",
 "Zitat Dirks: viel zitiert, Originalquelle (Vortrag 2015) nicht gefunden. Kraftausdruck bewusst im Original gelassen, bitte kurz abnicken.",
 "Sprachwerkstatt: Änderungen aus den Commits vom 14. bis 18.12.2026. Keine erfundenen Zitate von Testerinnen.",
 "Vorlage der Woche bleibt die Verschlimmerungsfrage (steckt als Schritt 4 auch in der KI-Anweisung der Startklar-Liste).",
]

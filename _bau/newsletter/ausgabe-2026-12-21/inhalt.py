# Inhalt: Der Montags-Wurm · 21. Dezember 2026 (vorbereitet am 19.12.2026: Verschlimmerungsfrage als Fragekarten, beschlossen am 13.12.2026)
DATUM = "21. Dezember 2026"
KW = "KW 52"
TITEL = "Der Montags-Wurm · 21. Dezember 2026"
UNTERTITEL = "So werden die Feiertage richtig chaotisch"
SLUG = "21-dezember-2026"
BILD_ORDNER = "2026-12-21"
HEUTE_DRIN = "Neu: die Startklar-Liste · 1. Die Verschlimmerungsfrage · 2. Ruhige Stimmung, leere Läden · 3. Drei Zahlen · 4. ARTE: Patchworkfamilie · 5. Lernwerkstatt · 6. Lied der Woche · 7. Ein Satz zum Mitnehmen"
AUSGABE_URL = "https://www.prozesswurm.de/montags-wurm/21-dezember-2026/"
APP = "https://www.prozesswurm.de/lernwerkstatt"
WEB = "https://www.prozesswurm.de/"
VORLAGEN = "https://www.prozesswurm.de/vorlagen/"
VORLAGE = "https://www.prozesswurm.de/verschlimmerungsfrage/"
STARTKLAR = "https://www.prozesswurm.de/wurmloch/startklar/"
SPIEL = "https://www.prozesswurm.de/spiel/"

L_IPSOS = ("Ipsos infas, Pressemitteilung „X-Mas-ROI“, 1.12.2026", "https://www.ipsos.com/sites/default/files/ct/news/documents/2026-12/ipsos-infas-pressemitteilung-x-mas-roi.pdf")
L_IFO = ("VerkehrsRundschau, ifo-Geschäftsklima, 17.12.2026", "https://www.verkehrsrundschau.de/nachrichten/transport-logistik/oekonomen-deutsche-wirtschaft-tritt-auf-der-stelle-3965964")
L_IFO2 = ("retail-news, ifo und Handel, Dezember 2026", "https://retail-news.de/ifo-geschaeftsklima-dezember-2026-handel/")
L_BITKOM = ("Bitkom, KI und Weihnachtsgeschenke, 27.11.2026", "https://www.bitkom.org/Presse/Presseinformation/Jede-und-jeder-Vierte-wuerde-die-Weihnachtsgeschenke-einer-KI-ueberlassen")
L_ARTE = "https://www.zdf.de/video/reportagen/collection-index-page-artede-collection-artede-rc-019950-6852/page-video-artede-twist---patchworkfamilie-chaos-oder-chance-100"
L_LIED = "https://suno.com/song/db29e9ba-dc4b-4523-ad11-c47d6d456f5e"
L_HOEREN = "https://www.prozesswurm.de/hoeren-und-sehen/"
L_JACOBI = ("MAA Convergence, Quotations in Context: Jacobi", "https://old.maa.org/press/periodicals/convergence/quotations-in-context-jacobi")

def a(t, u): return f'<a href="{u}">{t}</a>'

EINSTIEG = [
 ("p", "<b>SALVE!</b> Noch drei Tage bis Heiligabend. Der Familienchat glüht, keiner weiß, wer den Kartoffelsalat macht, und das Geschenk für Tante Gerda liegt noch im Laden. Diese Woche stellt ausnahmsweise Doktor Kuddelmuddel die Frage. Und sie ist besser, als sie klingt."),
 ("kud", "Ich hätte da eine Frage an euch: Was müssten wir tun, damit die Feiertage so richtig chaotisch werden?"),
]

EIGENE_SACHE = dict(label="Neu im Wurmloch", titel="Die Startklar-Liste ist da", blocks=[
 ("img", "wurmloch.jpg", "Der Prozesswurm schaut in einen leuchtenden Tunnel, das Wurmloch.", None),
 ("p", "Im Januar starten viele Teams mit neuen Abläufen. Im Februar macht es dann keiner mehr. Kennst du das? Meistens hat vorher etwas gefehlt: der Zugang, die Schulung, das freigegebene Geld oder die Zustimmung vom Betriebsrat."),
 ("p", "Die neue Startklar-Liste prüft das vor dem Start. Zuerst sagst du, ob es eine kleine Änderung, ein Umbau oder ein ganz neuer Ablauf ist. Dann zeigen zehn Ja-Nein-Fragen, wie groß die Auswirkung ist und wen ihr vorher fragen müsst, vom Datenschutz bis zur Geschäftsführung. Danach hakt ihr ab, und eine Ampel sagt: starten, starten mit Plan oder noch nicht."),
 ("p", "Klein heißt dabei nicht harmlos. Hat eine kleine Änderung große Folgen, holt die Liste die Punkte zu Recht und Regeln von allein dazu. Keine Zeit für alle Punkte? Dann fragt euch eine KI wie Claude durch und schreibt das Protokoll. Dazu gibt es fünf neue Vorlagen: Startklar-Plan, Informationsplan, Schulungsplan, Risikoliste und Begehungszettel."),
 ("btn", "Zur Startklar-Liste", STARTKLAR),
 ("kud", "Startklar? Ich starte immer sofort. Aufräumen kann man hinterher."),
 ("p", "Einen eigenen Bereich in der Liste hat er trotzdem bekommen: die Verschlimmerungsfrage von unten. Was müssten wir tun, damit die Einführung so richtig schiefgeht? Probier die Liste mit deinem nächsten Vorhaben aus und schick den Link an dein Team."),
])

ABSCHNITTE = [
 dict(nr=1, name="Aktuelles aus dem Prozessmanagement", headline="Die Frage, die alles umdreht", blocks=[
  ("img", "titel.jpg", "Doktor Kuddelmuddel kippt Mehl, Eier, Zucker und Milch gleichzeitig in eine Schüssel, es staubt überall. Der Prozesswurm zeigt lachend auf die Zutatenliste am Kühlschrank.", "So geht Chaos in der Küche: alles gleichzeitig in die Schüssel."),
  ("h3", "Kennst du das?"),
  ("p", "Jedes Jahr nimmst du dir vor, dass es diesmal ruhiger wird. Und jedes Jahr stehst du am 23. Dezember im überfüllten Laden, während zu Hause drei Leute denselben Nachtisch planen. Die guten Vorsätze helfen wenig, weil sie so allgemein sind. „Diesmal entspannter“ kann man nicht abhaken."),
  ("p", "Dabei wissen wir ziemlich genau, was uns Kraft kostet. Ipsos infas hat im Oktober rund 1.000 Menschen gefragt, was an Weihnachten wichtig ist und was Aufwand macht. Geschenke landen dabei ganz hinten: Nur 22 Prozent finden sie besonders wichtig, 34 Prozent nennen sie besonders aufwendig. Beim Familienbesuch ist es umgekehrt. 53 Prozent finden ihn wichtig, nur 20 Prozent empfinden ihn als Aufwand."),
  ("src", [L_IPSOS]),
  ("h3", "Warum die verdrehte Frage hilft"),
  ("p", "Frag eine Runde „Wie machen wir die Feiertage schön?“, und alle schauen auf den Tisch. Frag „Wie machen wir sie richtig chaotisch?“, und plötzlich reden alle durcheinander. Über Fehler reden fällt leichter als über Wünsche. Man muss sich nicht festlegen, man darf übertreiben, und meistens wird gelacht."),
  ("p", "Fachleute nennen das eine systemische Frage: eine Frage, die den Blickwinkel wechselt. Die Verschlimmerungsfrage ist die bekannteste davon. Sie klappt bei den Feiertagen genauso wie bei der zähen Teambesprechung oder dem Ablauf, über den sich alle ärgern."),
  ("img", "hutliste.jpg", "Grafik: Drei Fragekarten. Karte 1: Wie kriegen wir es richtig schlimm? Karte 2: Was davon machen wir schon? Karte 3: Was lassen wir ab heute weg?", "Drei Karten, eine Runde, zehn Minuten."),
  ("h3", "Handgriff der Woche: drei Fragekarten"),
  ("ol", [
    "<b>Karte 1: Wie kriegen wir es richtig schlimm?</b> Fünf Minuten sammeln, alle dürfen übertreiben. Bei uns kamen zum Beispiel: alle Geschenke am 23. kaufen, im Familienchat erst an Heiligabend klären, wer was mitbringt, und das Diensthandy laut neben den Teller legen.",
    "<b>Karte 2: Was davon machen wir schon?</b> Jetzt wird es ehrlich. Hinter jede Antwort kommt ein Haken, wenn sie ein bisschen stimmt. Meistens sind es mehr Haken, als man denkt. Das ist kein Grund zur Scham. Das ist die eigentliche Liste.",
    "<b>Karte 3: Was lassen wir ab heute weg?</b> Nur eine Sache, mit Namen und Tag. Zum Beispiel: Heute Abend schreibt jemand eine Liste in den Familienchat, wer was mitbringt. Die Fragekarten zum Ausdrucken gibt es auf der Seite " + a("Verschlimmerungsfrage", VORLAGE) + ".",
  ]),
  ("p", "Doktor Kuddelmuddel ist übrigens zum ersten Mal richtig stolz. Ohne seine Frage hätte die Runde nur gute Vorsätze gesammelt. Mit seiner Frage gibt es eine Sache, die heute Abend erledigt ist."),
  ("kud", "Siehst du? Chaos ist die beste Forschungsabteilung. Ich will dafür einen Orden."),
 ]),
 dict(nr=2, name="Märkte und Nachrichten", headline="Ruhige Stimmung, leere Läden", blocks=[
  ("p", "<b>Das ifo-Geschäftsklima steigt zum achten Mal in Folge.</b> Im Dezember ging es um 0,1 auf 90,7 Punkte hoch, wie das ifo Institut am 17. Dezember mitgeteilt hat. Das ist der höchste Stand seit dem Frühjahr 2023. Die Unternehmen sind mit ihrem laufenden Geschäft etwas zufriedener. Für die kommenden Monate sind sie dagegen vorsichtiger."),
  ("p", "<b>Der Handel macht nicht mit.</b> Bei den Dienstleistern hat sich die Stimmung aufgehellt. In Industrie, Bau und Handel ist sie gesunken. Einzelhändler berichten von einem schleppenden Weihnachtsgeschäft."),
  ("src", [L_IFO, L_IFO2]),
  ("p", "<b>Was das für dich heißt:</b> Viele kaufen weniger und überlegen genauer. Das passt zur Verschlimmerungsfrage. Wer weiß, was ihn Kraft kostet, lässt es weg. Im Laden wie zu Hause."),
  ("kud", "Leere Läden am 23.? Perfekt. Dann bin ich wenigstens nicht der Einzige, der in letzter Minute kommt."),
 ]),
 dict(nr=3, name="Zahlen und Erkenntnisse", headline="Viel Rummel, wenig Lust", blocks=[
  ("img", "zahlen.jpg", "Grafik mit drei Zahlen: 44 Prozent finden den Weihnachtsrummel übertrieben, 46 Prozent wünschen sich mehr Ruhe und Zeit mit Familie und Freunden, 26 Prozent würden die Geschenkesuche ganz einer KI überlassen.", "Drei Zahlen, eine Botschaft: weniger wäre mehr."),
  ("ul", [
    "<b>44 Prozent</b> finden den Weihnachtsrummel übertrieben (Ipsos infas, rund 1.000 Befragte ab 18, Oktober 2026). <i>Heißt:</i> Wenn du in der Familienrunde vorschlägst, etwas wegzulassen, bist du nicht allein.",
    "<b>46 Prozent</b> wünschen sich zu Weihnachten mehr Ruhe und mehr Zeit mit Familie und Freunden (gleiche Befragung). <i>Heißt:</i> Der eigentliche Wunsch kostet kein Geld. Er kostet nur ein paar Dinge, die man nicht mehr macht.",
    "<b>26 Prozent</b> würden die komplette Suche und Bestellung der Weihnachtsgeschenke einer KI überlassen. 69 Prozent sind aber überzeugt, selbst besser zu wissen, worüber sich andere freuen (Bitkom, 1.004 Befragte ab 16, Herbst 2026). <i>Heißt:</i> Abgeben geht. Die Entscheidung, was wirklich passt, bleibt bei dir.",
  ]),
  ("src", [L_IPSOS, L_BITKOM]),
  ("kud", "Eine KI kauft meine Geschenke? Dann bekommt Tante Gerda dieses Jahr einen Akkuschrauber. Das wird lustig."),
 ]),
 dict(nr=4, name="Sehenswert", headline="Die Folge der Woche: Patchworkfamilie, Chaos oder Chance? (ARTE, 23 Min.)", blocks=[
  ("img", "sehenswert.jpg", "Folge der Woche: Patchworkfamilie, Chaos oder Chance? Aus der ARTE-Reihe Twist, 23 Minuten.", None),
  ("p", "An keinem Fest treffen so viele Erwartungen aufeinander wie an Weihnachten. In Patchworkfamilien gleich doppelt. Die ARTE-Reihe „Twist“ zeigt, wie sich Rollen verschieben, wenn aus Eltern Ex-Eltern werden, und wie Kinder ihren Platz zwischen alten und neuen Bindungen finden."),
  ("p", "Warum sich die 23 Minuten lohnen: Die Folge fragt, was Halt gibt, wenn nichts mehr ist wie früher. Das ist im Kern auch eine Prozessfrage. Wer weiß, wer wann wo feiert, muss es nicht jedes Jahr neu verhandeln."),
  ("p", "<b>Der Tipp vom Prozesswurm:</b> Schau sie vor dem großen Familientreffen. Kostenlos in der Mediathek, verfügbar bis 18. Januar 2027."),
  ("btn", "Zur Folge in der Mediathek", L_ARTE),
  ("kud", "Patchwork? Mein ganzer Kalender ist Patchwork. Nur ohne Plan."),
 ]),
 dict(nr=5, name="Aus der Lernwerkstatt", headline="Was nicht falsch gehen kann, muss sich keiner merken", blocks=[
  ("img", "lernwerkstatt.jpg", "Drei Bildschirme der Lernwerkstatt-App zur Lektion Poka Yoke: Start, Zum Merken, Frage.", None),
  ("p", "Die Verschlimmerungsfrage findet die Fehlerquellen. Die Lektion <b>„Poka Yoke: Fehler unmöglich machen“</b> aus dem Lean-Bereich zeigt, wie du sie stopfst. Dauer: fünf Minuten. Die Idee kommt aus Japan: Statt eine Regel aufzustellen, baust du den Fehler so um, dass er gar nicht erst passieren kann. Ein kleiner Auszug:"),
  ("box", "Zum Merken", "Was nicht falsch gehen kann, muss sich keiner merken."),
  ("box", "Beispiel", "An der Tankstelle passt der dicke Diesel-Zapfstutzen nicht in den Tank eines Benziners. Selbst im Stress kann keiner falsch tanken."),
  ("box", "Mini-Übung", "Nimm eine Antwort von Karte 2. Wie könnte man den Fehler unmöglich machen statt ihn nur zu verbieten? Zum Beispiel: die Mitbringliste als Umfrage im Familienchat, bei der jedes Gericht nur einmal vergeben werden kann."),
  ("btn", "Lektion öffnen", APP + "/#lektion=l05"),
 ]),
 dict(nr=6, name="Lied oder Kurzvideo der Woche", headline="Lied: Doktor Kuddelmuddels Chaos-Kabinett", blocks=[
  ("img", "lied.jpg", "Lied der Woche: Doktor Kuddelmuddels Chaos-Kabinett, vom Prozesswurm, auf Suno.", None),
  ("p", "Diese Woche hat Doktor Kuddelmuddel die Frage gestellt, also bekommt er auch das Lied. Eine kleine Führung durch sein Chaos-Kabinett, zum Hören beim Plätzchenbacken."),
  ("btn", "Lied anhören", L_LIED),
  ("p", "Zwischen den Jahren noch Lust auf eine Pause? Im " + a("Spiel „Prozesswurm gegen Kuddelmuddel“", SPIEL) + " frisst der Prozesswurm Alltagsabläufe in der richtigen Reihenfolge. Läuft auf dem Handy, ohne Anmeldung."),
  ("p", "Alle Lieder und Videos findest du auf " + a("prozesswurm.de unter „Hören und sehen“", L_HOEREN) + "."),
 ]),
]

ZITAT = dict(
 text="Man muss immer umkehren.",
 wer="Carl Gustav Jacob Jacobi, Mathematiker (1804 bis 1851), zugeschrieben",
 reaktion="Der Prozesswurm ist überrascht: Ein Mathematiker hat vor fast 200 Jahren die Lieblingsfrage von Doktor Kuddelmuddel erfunden. Wer eine Aufgabe von hinten ansieht, findet oft schneller, was im Weg steht. Doktor Kuddelmuddel nickt zufrieden: „Ich drehe seit Jahren alles um. Endlich sagt es mal einer mit Doktortitel.“",
 quelle=L_JACOBI,
)

SCHLUSS = "Dieser Newsletter erscheint weiterhin jeden Montag. Vielen Dank für deine Zeit. Feedback, Anmerkungen oder Themenvorschläge? Schreib mir gern an info@prozesswurm.de."

LI_ERSTE_ZEILE = "Was müssten wir tun, damit die Feiertage richtig chaotisch werden?"
LI_DANACH = "Diese Woche stellt Doktor Kuddelmuddel die Frage. Und sie ist besser, als sie klingt: die Verschlimmerungsfrage in drei Fragekarten."
LI_FRAGE = "Was steht bei dir auf Karte 1?"
LI_BEGLEIT = ("Was müssten wir tun, damit die Feiertage richtig chaotisch werden?\n\n"
 "Diese Woche stellt Doktor Kuddelmuddel die Frage. Und sie ist besser, als sie klingt.\n\n"
 "Frag eine Runde, wie die Feiertage schön werden, und alle schauen auf den Tisch. Frag, wie sie richtig chaotisch werden, und alle reden durcheinander. Über Fehler reden fällt leichter als über Wünsche.\n\n"
 "Handgriff der Woche, drei Fragekarten:\n"
 "1. Wie kriegen wir es richtig schlimm? Fünf Minuten sammeln, übertreiben erlaubt.\n"
 "2. Was davon machen wir schon? Ehrlich einen Haken setzen.\n"
 "3. Was lassen wir ab heute weg? Eine Sache, mit Namen und Tag.\n\n"
 "Die Karten zum Ausdrucken: www.prozesswurm.de/verschlimmerungsfrage/\n\n"
 "Neu im Wurmloch ist außerdem die Startklar-Liste. Sie prüft vor dem Start, ob ein neuer Ablauf wirklich bereit ist: www.prozesswurm.de/wurmloch/startklar/\n\n"
 "Was steht bei dir auf Karte 1?")
LI_TAGS = "#Prozessmanagement #ChangeManagement #Teamarbeit #SystemischeFragen #Weihnachten"

BETREFF = "So werden die Feiertage richtig chaotisch"
BETREFF_ALT = "Doktor Kuddelmuddel stellt die Frage"
VORSCHAU = "Die Verschlimmerungsfrage in drei Fragekarten. Dazu neu: die Startklar-Liste."

HINWEISE = [
 "Vorbereitet am Samstag, 19.12.2026, aus der geplanten Aufgabe (beschlossen am 13.12.2026). Handgriff im Format Fragekarten, nicht als Tabelle.",
 "Ipsos-Zahlen aus der Pressemitteilung vom 1.12.2026 (rund 1.000 Befragte ab 18, Online, Oktober 2026).",
 "ifo-Zahlen vom 17.12.2026 laut dpa-Bericht (VerkehrsRundschau) und retail-news. Die ifo-Mitteilung selbst habe ich nicht geöffnet.",
 "Bitkom-Zahlen aus der Presseinformation vom 27.11.2026 (1.004 Befragte ab 16, telefonisch, KW 41 bis 46).",
 "ARTE: Link auf die Folge in der ZDF-Mediathek, dort laut Seite 23 Minuten, verfügbar bis 18.01.2027. arte.tv selbst habe ich nicht geprüft.",
 "Lied „Doktor Kuddelmuddels Chaos-Kabinett“ ist bisher in keiner Ausgabe verwendet. Text nach Titel geschrieben, das Lied selbst habe ich nicht gehört.",
 "Jacobi-Zitat: in der Literatur ihm zugeschrieben, keine Originalquelle bekannt (siehe MAA). Deshalb „zugeschrieben“.",
 "Lernwerkstatt: Lektion l05 (C1, Lean). App-Bilder am 19.12.2026 neu aufgenommen.",
 "Eigene Sache Startklar-Liste aus _bau/newsletter/vorgemerkt/2026-12-21-wurmloch.py übernommen, Datei gelöscht.",
 "Neue Vorlage dieser Woche: www.prozesswurm.de/verschlimmerungsfrage/ (Gruppe „Wenn im Team etwas hakt“).",
]

BESCHREIBUNG = "Der Montags-Wurm vom 21. Dezember 2026: Doktor Kuddelmuddel fragt, wie die Feiertage richtig chaotisch werden. Drei Fragekarten machen daraus etwas Gutes. Dazu neu: die Startklar-Liste."

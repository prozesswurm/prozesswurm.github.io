# Inhalt: Der Montags-Wurm · Sonderausgabe · Donnerstag, 24. Dezember 2026 (Sonderausgabe, geschrieben am 21.12.2026)
# Kein Wirtschaftsteil, keine Zahlen: Geschichte, Danke, Freunde, Geschenke, Danke-Zettel, Wunsch. Der Jahresrückblick kommt am 31.12.
DATUM = "24. Dezember 2026"
WOCHENTAG = "Donnerstag"
AUSGABE_NAME = "Sonderausgabe · "
KW = "KW 52"
TITEL = "Der Montags-Wurm · Sonderausgabe · 24. Dezember 2026"
UNTERTITEL = "Danke, dass du da bist"
SLUG = "24-dezember-2026"
BILD_ORDNER = "2026-12-24"
KOPF_ALT = "Der Montags-Wurm, Sonderausgabe, mit dem Prozesswurm und Doktor Kuddelmuddel unter einer Lichterkette"
HEUTE_DRIN = "Eine kleine Weihnachtsgeschichte · Ein großes Danke · Unsere Freunde · Drei Geschenke · Der Danke-Zettel"
AUSGABE_URL = "https://www.prozesswurm.de/montags-wurm/24-dezember-2026/"
APP = "https://www.prozesswurm.de/lernwerkstatt"
FREUNDE = "https://www.prozesswurm.de/freunde/"
SPIEL = "https://www.prozesswurm.de/spiel/kuddelmuddel-huepfen/"
L_VIDEO = "https://www.youtube.com/watch?v=rm0Dm5k50jE"
L_LIED = "https://suno.com/song/89faa972-675d-46db-96a1-8b76516f2e8b"

def a(t, u): return f'<a href="{u}">{t}</a>'

EINSTIEG = [
 ("p", "<b>SALVE!</b> Heute gibt es keine Nachrichten, keine Zahlen und keinen Stapel, der noch weg muss. Es ist Heiligabend. Wir haben eine kleine Geschichte für dich, ein großes Danke und drei Geschenke. Eins davon ist nagelneu, und du kannst es sofort spielen."),
 ("kud", "Ein Montags-Wurm am Donnerstag? Endlich hält sich hier mal einer nicht an den Plan."),
]

ABSCHNITTE = [
 dict(nr=None, name="Eine kleine Weihnachtsgeschichte", headline="Der optimale Weihnachts-Workflow, Version 2.0", blocks=[
  ("img", "titel.jpg", "Doktor Kuddelmuddel und der Prozesswurm sitzen vor dem Weihnachtsbaum, beide in eine bunte Lichterkette verwickelt. Der Prozesswurm hat einen Plan dabei, auf dem Optimaler Weihnachts-Workflow, Version 2.0 steht.", "14:20 Uhr. So war das nicht geplant."),
  ("p", "Heiligabend, kurz vor zwei. Der Prozesswurm hat einen Plan. 14 Uhr Baum schmücken, 16 Uhr Geschenke, 18 Uhr Kartoffelsalat. Es ist Version 2.0. Version 1.0 ist im letzten Jahr am Kartoffelsalat gescheitert."),
  ("p", "Um 14:05 Uhr kommt Doktor Kuddelmuddel. Er will nur kurz die Lichterkette halten. Um 14:20 Uhr stecken beide drin."),
  ("p", "„Das stand nicht im Plan“, sagt der Prozesswurm."),
  ("p", "„Aber schau mal, wie schön du leuchtest“, sagt Doktor Kuddelmuddel."),
  ("p", "Der Prozesswurm schaut an sich herunter. Rot, grün, gelb, blau. Weg können die beiden gerade nicht, also bleiben sie sitzen und reden. Über Listen, die nie fertig wurden. Und über Ideen, die besser waren als jede Liste. Draußen wird es dunkel. Der Kartoffelsalat steht im Kühlschrank, und niemand vermisst ihn."),
  ("p", "Irgendwann nimmt der Prozesswurm einen Stift und schreibt unter seinen Plan: Version 3.0. Sie hat nur einen einzigen Punkt. „Zusammensitzen. Zuständig: alle.“"),
  ("p", "„Alle?“, fragt Doktor Kuddelmuddel. „Du sagst doch immer: Wenn alle zuständig sind, ist es keiner.“"),
  ("p", "„Stimmt“, sagt der Prozesswurm. „Heute machen wir eine Ausnahme.“"),
 ]),
 dict(nr=None, name="Ein großes Danke", headline="An alle Prozesswürmer da draußen", blocks=[
  ("ul", [
    "<b>Danke fürs Lesen.</b> Du machst den Montags-Wurm auf, obwohl in deinem Postfach schon genug los ist.",
    "<b>Danke fürs Zuhören.</b> Ein Lied über Abläufe muss man erst mal freiwillig anmachen. Ihr habt es getan.",
    "<b>Danke fürs Zurückschreiben.</b> Aus euren Rückmeldungen sind in der Lernwerkstatt und in der Sprachwerkstatt echte Änderungen geworden.",
    "<b>Danke fürs Weitersagen.</b> Jede weitergeleitete Ausgabe bringt den Prozesswurm zu jemandem, der ihn allein nicht gefunden hätte.",
  ]),
  ("p", "Und wenn du beim Lesen schon mal gedacht hast „Das muss ich im Team zeigen“, dann bist du längst selbst ein Prozesswurm. Willkommen in der Familie."),
  ("kud", "Danke auch an alle, die noch nie eine Liste zu Ende geschrieben haben. Ohne uns hätte der Prozesswurm gar nichts zu tun."),
 ]),
 dict(nr=None, name="Unsere Freunde", headline="Allein kriecht es sich langsam", blocks=[
  ("p", "Dieses Jahr sind zwei Freunde dazugekommen. Heute sagen wir ihnen Danke und stellen sie dir kurz vor."),
  ("p", "Werbung in Freundschaft: Wir verlinken uns gegenseitig. Geld fließt dafür nicht."),
  ("h3", "ReVibe Institut"),
  ("p", "Das ReVibe Institut begleitet Eltern, Familien und Kitas. Und neurodivergente Menschen, also Menschen, deren Kopf anders arbeitet als bei den meisten. Dort schaut man auf das ganze Umfeld statt nur auf das eine Problem. Das passt gut zu uns, denn ein neuer Ablauf hält nur, wenn die Menschen ihn mittragen. Danke, dass ihr als Erste Ja gesagt habt."),
  ("btn", "Zum ReVibe Institut", "https://www.revibe-institut.com/"),
  ("h3", "Todorotech"),
  ("p", "Der Prozesswurm erklärt, wie ein guter Ablauf funktioniert. Todorotech kommt in den Betrieb und setzt ihn dort um, mit Beratung und Workshops zu Abläufen und KI. Zu Hause ist Todorotech in der Region Karlsruhe und Rhein-Neckar, und als Partner ganz frisch dabei: seit dieser Woche. Danke für das Vertrauen und willkommen."),
  ("btn", "Zu Todorotech", "https://todorotech.de/"),
  ("p", "Du machst auch etwas, das anderen den Alltag leichter macht? Dann " + a("schau bei unseren Freunden vorbei", FREUNDE) + " und schreib uns. Wir verlinken uns gegenseitig, kostenlos."),
  ("kud", "Zwei neue Freunde, und beide räumen auf. Kann bitte auch mal jemand kommen, der Unordnung macht?"),
 ]),
 dict(nr=None, name="Drei Geschenke", headline="Zum Spielen, zum Schauen, zum Hören", blocks=[
  ("h3", "Das Spiel: Raus aus dem Kuddelmuddel"),
  ("img", "spiel.jpg", "Szene aus dem Spiel: Der Prozesswurm hüpft durch eine Landschaft aus Papier. Doktor Kuddelmuddel schwebt im Ballon darüber und fragt: Wozu denn Ordnung?", None, SPIEL),
  ("p", "Das hier haben wir extra für euch gebaut, und es ist gerade erst fertig geworden. Du hüpfst mit dem Prozesswurm auf Zettelstapel und wütende Mails, über wackelnde Termine und mitten durch eine Mauer, auf der „Haben wir immer so gemacht“ steht. Am Ende wartet Doktor Kuddelmuddel. Auf Rollen."),
  ("p", "Neun goldene Ideen sind in den drei Welten versteckt, und irgendwo gibt es ein Wurmloch. Eine Runde dauert rund fünf Minuten. Läuft auf dem Handy, kostenlos und ohne Anmeldung."),
  ("btn", "Geschenk auspacken und spielen", SPIEL),
  ("kud", "Ich bin der Endgegner. Endlich nimmt mich mal jemand ernst."),
  ("img", "nikolaus.jpg", "Standbild aus dem Video: Der Nikolaus sitzt im roten Sessel vor dem Weihnachtsbaum und erzählt.", None, "https://www.youtube.com/watch?v=rm0Dm5k50jE"),
  ("h3", "Das Video: Der Nikolaus verrät sein größtes Geheimnis"),
  ("p", "Vor Weihnachten ist es jedes Jahr hektisch. Und trotzdem ist der Nikolaus immer pünktlich. Wie macht der Mann das? Er verrät es dir selbst. Nur so viel: Ein guter Ablauf hat damit zu tun."),
  ("btn", "Video ansehen", L_VIDEO),
  ("h3", "Das Lied: Chaos unterm Weihnachtsbaum"),
  ("p", "Der Prozesswurm sitzt mit heißem Tee am Tisch, die Liste ist lang. Dann stolpert Doktor Kuddelmuddel durch die Tür, mit viel zu viel Gepäck. Drei Minuten zum Zurücklehnen."),
  ("btn", "Lied anhören", L_LIED),
 ]),
 dict(nr=None, name="Ein Handgriff geht immer", headline="Der Danke-Zettel in drei Sätzen", blocks=[
  ("p", "Zum Jahresende sagen viele „Danke für alles“. Das ist nett gemeint und schnell vergessen. Hängen bleibt ein Danke, wenn es genau ist."),
  ("img", "zettel.jpg", "Ein Zettel mit drei Sätzen: Du hast im März meine Schicht übernommen, als mein Kind krank war. Ich konnte zu Hause bleiben, ohne schlechtes Gewissen. Danke, Miriam.", "Ein ausgedachtes Beispiel. Deins kennst nur du."),
  ("ol", [
    "<b>Wofür genau?</b> Nenn den einen Moment, an den du denkst.",
    "<b>Was hat es für dich geändert?</b> Ein Satz reicht.",
    "<b>Danke, mit Namen.</b> Mehr braucht es nicht.",
  ]),
  ("p", "Schreib heute einen. Auf Papier, als Nachricht oder sag ihn einfach am Tisch."),
  ("kud", "Ich schreib meinen aufs Geschenkpapier. Das ist eh schon zerrissen."),
 ]),
 dict(nr=None, name="Zum Schluss", headline="Frohe Weihnachten", blocks=[
  ("p", "Leg die Liste jetzt weg. Im Januar ist sie auch noch da."),
  ("p", "Wir wünschen dir ruhige Tage und Menschen am Tisch, die dich auch ohne Plan mögen. Und falls heute bei dir ein Platz leer bleibt: Wir denken an dich."),
  ("p", "Am 31. Dezember lesen wir uns wieder. Dann schauen wir gemeinsam auf das Jahr zurück."),
  ("wurm", "Frohe Weihnachten. Schön, dass du da bist."),
  ("kud", "Frohe Weihnachten! Und falls jemand eine Schere hat: Wir stecken immer noch in der Lichterkette."),
 ]),
]

ZITAT = None

SCHLUSS = "Dieser Newsletter erscheint weiterhin jeden Montag. Vielen Dank für deine Zeit. Feedback, Anmerkungen oder Themenvorschläge? Schreib mir gern an info@prozesswurm.de."

LI_ERSTE_ZEILE = "Ein Montags-Wurm am Donnerstag? An Heiligabend geht das."
LI_DANACH = "Heute ohne Nachrichten und ohne Zahlen. Dafür mit einer kleinen Geschichte, einem großen Danke und drei Geschenken. Eins davon ist ein nagelneues Spiel."
LI_FRAGE = "Wem willst du dieses Jahr noch Danke sagen? Schreib es in die Kommentare."

BETREFF = "Ein Montags-Wurm am Donnerstag?"
BETREFF_ALT = "Danke, dass du da bist"
VORSCHAU = "Mit einem nagelneuen Spiel als Geschenk, einer kleinen Geschichte und einem großen Danke."
BESCHREIBUNG = "Die Sonderausgabe vom Montags-Wurm zu Weihnachten: eine kleine Geschichte unterm Weihnachtsbaum, ein großes Danke an alle Leser und Partner und drei Geschenke zum Schauen, Hören und Spielen."

HINWEISE = [
 "Partner nur laut daten/partner.json (ReVibe Institut, Todorotech). Lernraupe hat noch nicht zugesagt, deshalb nicht genannt.",
 "Video-Text nur nach Titel und Beschreibung auf YouTube geschrieben, Video nicht angesehen.",
 "Lied „Chaos unterm Weihnachtsbaum“ und Nikolaus-Video waren bisher in keiner Ausgabe.",
]

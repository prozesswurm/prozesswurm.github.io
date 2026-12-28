# Inhalt: Der Montags-Wurm · Sonderausgabe · Donnerstag, 31. Dezember 2026 (Jahresrückblick, geschrieben am 28.12.2026)
# Offener Rückblick auf Wunsch der Betreiberin: was lief gut, was schlecht, welche Ausgabe hatte viele, welche wenige Leser, Themen und Projekte des Jahres.
DATUM = "31. Dezember 2026"
WOCHENTAG = "Donnerstag"
AUSGABE_NAME = "Sonderausgabe · "
KW = "KW 53"
TITEL = "Der Montags-Wurm · Sonderausgabe · 31. Dezember 2026"
UNTERTITEL = "Unser Jahr 2026, ohne Filter"
SEITENTITEL = "Jahresrückblick 2026: Unser Jahr, ohne Filter"
SLUG = "31-dezember-2026"
BILD_ORDNER = "2026-12-31"
KOPF_ALT = "Der Montags-Wurm, Sonderausgabe zum Jahresende: Unser Jahr 2026, mit dem Prozesswurm und Doktor Kuddelmuddel"
HEUTE_DRIN = "Die ehrlichen Zahlen · Was gut lief und was nicht · Was wir gebaut haben · Vier Themen des Jahres · Dein Jahr auf drei Zetteln"
W = "https://www.prozesswurm.de/"
AUSGABE_URL = W + "montags-wurm/31-dezember-2026/"
APP = W + "lernwerkstatt"

L_BITKOM = ("Bitkom, 14.9.2026", "https://www.bitkom.org/Presse/Presseinformation/Erstmals-nutzt-Mehrheit-Unternehmen-KI")
L_ARIS = ("AI Magazine über die Studie von Hackett Group und ARIS, 2026", "https://aimagazine.com/news/the-hackett-group-aris-study-why-is-process-vital-for-ai")
L_KIVO = ("IT-Recht Kanzlei, Kennzeichnung ab Dezember 2026", "https://www.it-recht-kanzlei.de/ki-inhalte-kennzeichnen-ab-dezember-2026.html")
L_DIHK = ("DIHK, E-Rechnung 2027", "https://www.dihk.de/de/serviceportal/fuer-gewerbetreibende-unternehmer/recht-regeln-und-sicherheit/e-rechnung-2027-endet-fuer-groessere-betriebe-die-allgemeine-uebergangsfrist--194590")

def a(t, u): return f'<a href="{u}">{t}</a>'

EINSTIEG = [
 ("p", "<b>SALVE!</b> Kennst du diese Jahresrückblicke, in denen alles großartig war? Jede Zahl steigt, jeder strahlt, und du fragst dich, was bei dir eigentlich schiefgelaufen ist. Heute machen wir es anders. Der Prozesswurm legt die Zahlen auf den Tisch, auch die, auf die er nicht stolz ist."),
 ("kud", "Ehrliche Zahlen? An Silvester? Lass mich wenigstens vorher das Licht ausmachen."),
]

ABSCHNITTE = [
 dict(id="zahlen", nr=None, name="Die ehrlichen Zahlen", headline="13 Ausgaben seit Oktober", blocks=[
  ("img", "titel.jpg", "Der Prozesswurm kriecht eine steile Steintreppe am Berg hinauf. Doktor Kuddelmuddel ist weiter unten auf den Hintern gefallen.", "Stufe für Stufe. Einer von beiden wollte abkürzen."),
  ("p", "Am 5. Oktober ist der erste Montags-Wurm erschienen. Bis Heiligabend sind daraus 13 Ausgaben geworden. Seit dem 26. Oktober kommt er auch per E-Mail."),
  ("p", "Nicht jede Ausgabe kam gleich gut an. Auf LinkedIn schwankt es gewaltig:"),
  ("img", "balken.jpg", "Balkendiagramm: So viele Menschen hat der LinkedIn-Beitrag zur jeweiligen Ausgabe erreicht. 5. Oktober 4, 12. Oktober 5, 19. Oktober 13, 26. Oktober 20, 2. November 9, 9. November 10, 16. November 26, 23. November 12, 30. November 48, 7. Dezember 45, 14. Dezember 125, 21. Dezember 10.", "Erreichte Menschen je LinkedIn-Beitrag zur Ausgabe. Stand 28. Dezember 2026."),
  ("ul", [
    "<b>Am besten auf LinkedIn:</b> " + a("„Bis Weihnachten muss alles fertig sein“", W + "montags-wurm/14-dezember-2026/") + " vom 14. Dezember. Der Beitrag dazu hat 125 Menschen erreicht.",
    "<b>Am besten auf der Website:</b> " + a("„Wer hat bei der KI den Schlüssel?“", W + "montags-wurm/30-november-2026/") + " vom 30. November, die Ausgabe zum ARTE-Film. 14 Besuche, unsere eigenen beim Testen mitgezählt.",
    "<b>Am schlechtesten:</b> die allererste Ausgabe. Ihr Beitrag kam bei vier Menschen an.",
  ]),
  ("kud", "Die erste Ausgabe? Hab ich auch nicht gelesen. Ich dachte, das ist eine Rechnung."),
 ]),
 dict(id="gut-und-schlecht", nr=None, name="Was gut lief und was nicht", headline="Ein Ärgernis schlägt jede Ankündigung", blocks=[
  ("h3", "Was gut lief"),
  ("ul", [
    "<b>Sätze, die jeder kennt.</b> „Seid gespannt auf mehr“ wollte fast niemand lesen. Der Stapel, der bis Heiligabend weg muss, lief dreißigmal besser. Damit fangen wir ab jetzt immer an.",
    "<b>Der Streit ums Sagen.</b> Unser erfolgreichster Beitrag des Jahres kam im Juni: Fachbereich gegen IT, wer darf beim Ablauf bestimmen? 335 Menschen erreicht.",
    "<b>LinkedIn wächst.</b> Langsam, aber es wächst: von 50 Followern im September auf 84.",
  ]),
  ("h3", "Was schlecht lief"),
  ("ul", [
    "<b>Zu viel gebaut, zu wenig erzählt.</b> Dem Prozesswurm macht Bauen Spaß. Weitersagen vergisst er. Das ist, als würdest du drei Tage kochen und niemanden einladen.",
    "<b>Instagram.</b> Im August waren es 295 Follower, jetzt sind es 285. Den Montags-Wurm gab es dort auch zum Durchwischen. Das hat nicht gezündet, also lassen wir es erst einmal.",
    "<b>Ein Bericht, den keiner gelesen hat.</b> Unser eigener Klickbericht hat wochenlang „0 Besuche“ gemeldet, obwohl Leute da waren. Aufgefallen ist es erst nach fünf Wochen. Ein Bericht hilft nur, wenn ihn jemand liest.",
  ]),
  ("kud", "Fünf Wochen lang null, und keiner fragt nach? Ich dachte schon, ich hätte endlich mal gewonnen."),
 ]),
 dict(id="gebaut", nr=None, name="Was wir gebaut haben", headline="Der Bau ist größer geworden", blocks=[
  ("p", "Jetzt der Teil, auf den der Prozesswurm stolz ist. Alles davon ist kostenlos und geht ohne Anmeldung."),
  ("img", "zeitstrahl.jpg", "Zeitstrahl 2026. Februar: der Prozesswurm macht Musik. August: die Lernwerkstatt öffnet. 5. Oktober: erster Montags-Wurm. 14. Oktober: Lernwerkstatt als eigene App. 28. Oktober: neue Website. 2. Dezember: Sprachwerkstatt. Dezember: Wurmloch, Vorlagen und drei Spiele.", "Man sieht, wann der Prozesswurm keine Lust mehr auf Pausen hatte."),
  ("ul", [
    a("Die Lernwerkstatt", W + "lernwerkstatt/") + ": Prozessmanagement in kurzen Lektionen, seit Oktober als eigene App.",
    a("Die neue Website", W) + ": selbst gebaut, ohne Cookies.",
    a("Die Sprachwerkstatt", W + "englisch-mit-legasthenie/") + ": Englisch in ganzen Sätzen für Erwachsene mit Legasthenie. Noch im Test und deshalb das ehrlichste Projekt von allen. Sie ist zum Üben da und ersetzt keine Lerntherapie.",
    a("Das Wurmloch", W + "wurmloch/") + " und " + a("die Vorlagen", W + "vorlagen/") + ": fertige Anweisungen für die KI und Zettel zum Ausdrucken.",
    a("Drei Spiele", W + "spiel/") + ": In einem davon fliegt Doktor Kuddelmuddel auf dem Bürostuhl durchs Amt.",
  ]),
  ("p", "Gebaut haben wir das mit viel Hilfe von KI. Was gebaut wird und was live geht, entscheidet weiter ein Mensch."),
  ("btn", "Alles entdecken", W + "entdecken/"),
  ("kud", "Das mit dem Bürostuhl war meine Idee. Schreib das bitte dazu."),
 ]),
 dict(id="themen", nr=None, name="Vier Themen des Jahres", headline="Was 2026 bei den Abläufen los war", blocks=[
  ("ol", [
    "<b>KI ist normal geworden.</b> 57 Prozent der Unternehmen ab 20 Beschäftigten nutzen sie, im Jahr davor waren es 36 Prozent. Aber 66 Prozent halten das KI-Wissen ihrer Leute für gering.",
    "<b>Aufschreiben lohnt sich wieder.</b> Firmen, die ihre Abläufe gut kennen, berichten fünfmal so oft von sehr guten Ergebnissen mit KI. Befragt wurden Führungskräfte großer Konzerne. Für den Prozesswurm die schönste Zahl des Jahres.",
    "<b>KI bekommt ein Etikett.</b> Seit August gelten in der EU neue Regeln, wann KI-Inhalte erkennbar sein müssen. Für ältere KI-Programme endete die Schonfrist für die Kennzeichnung am 2. Dezember.",
    "<b>Ab morgen kommt die E-Rechnung für die Größeren.</b> Betriebe mit mehr als 800.000 Euro Umsatz im Jahr 2026 müssen anderen Firmen im Inland ab 1. Januar grundsätzlich elektronische Rechnungen ausstellen. Die Kleineren haben noch bis Ende 2027 Zeit. Ausnahmen gibt es auch, frag im Zweifel deine Steuerberatung.",
  ]),
  ("src", [L_BITKOM, L_ARIS, L_KIVO, L_DIHK]),
  ("p", "<b>Was das für dich heißt:</b> Die Werkzeuge ändern sich gerade schnell. Was bleibt, ist die Frage, wie es bei euch eigentlich läuft. Wer darauf eine Antwort auf einem Blatt hat, ist für 2027 gut gerüstet. Für die E-Rechnung hilft unsere " + a("Umzugsliste vom 2. November", W + "montags-wurm/02-november-2026/") + "."),
  ("kud", "Ein Etikett für die KI? Ich will auch eins. ‚Vorsicht, enthält Ideen.‘"),
 ]),
 dict(id="drei-zettel", nr=None, name="Ein Handgriff geht immer", headline="Dein Jahr auf drei Zetteln", blocks=[
  ("p", "Gute Vorsätze halten selten bis Februar. Sie sind meistens zu groß, und sie kommen immer obendrauf. Nimm stattdessen drei Zettel. Auf jeden kommt genau ein Satz."),
  ("img", "zettel.jpg", "Drei Zettel. Behalten: Jeden Montag ein Ärgernis und ein Handgriff. Weglassen: Den Montags-Wurm auf Instagram. Ausprobieren: Dich fragen, was dich nervt.", "Unsere drei Zettel für 2027."),
  ("ol", [
    "<b>Behalten.</b> Was lief so gut, dass du es 2027 genau so weitermachst?",
    "<b>Weglassen.</b> Was kostet Zeit, und keiner würde es vermissen?",
    "<b>Ausprobieren.</b> Was willst du einmal testen, vier Wochen lang, ohne großes Versprechen?",
  ]),
  ("p", "Der mittlere Zettel ist der schwerste. Fang mit ihm an. Und kleb alle drei dahin, wo du sie im Februar noch siehst."),
  ("kud", "Ich brauch einen vierten Zettel. Darauf steht: ‚Vielleicht doch.‘ Da landen die besten Sachen."),
  ("p", "Der Prozesswurm hat kurz überlegt. Dann hat er ihm einen gegeben."),
 ]),
 dict(id="wunsch", nr=None, name="Und 2027?", headline="Du darfst mitbestimmen", blocks=[
  ("p", "Bis Ende März fangen wir keine neue große Baustelle an. Die Zeit geht in den Montags-Wurm und ins Weitersagen. Am 4. Januar geht es wie gewohnt weiter."),
  ("p", "Dafür brauchen wir dich. Schreib uns einen einzigen Satz an info@prozesswurm.de: <b>Was hat dich 2026 bei der Arbeit am meisten genervt?</b> Daraus machen wir im neuen Jahr eine Ausgabe. Und wenn dir jemand einfällt, dem der Montags-Wurm guttun würde, schick ihm diese Ausgabe weiter. So kommt der Prozesswurm dahin, wo ihn jemand brauchen kann."),
  ("wurm", "Der Prozesswurm kriecht noch. Aber er kriecht in die richtige Richtung. Danke, dass du dabei bist."),
  ("kud", "Guten Rutsch! Endlich ein Ablauf, bei dem Ausrutschen erlaubt ist."),
 ]),
]

ZITAT = None
SCHLUSS = "Dieser Newsletter erscheint weiterhin jeden Montag. Vielen Dank für deine Zeit. Feedback, Anmerkungen oder Themenvorschläge? Schreib mir gern an info@prozesswurm.de."

LI_ERSTE_ZEILE = "Kennst du diese Jahresrückblicke, in denen alles großartig war?"
LI_DANACH = "Jede Zahl steigt, jeder strahlt, und du fragst dich, was bei dir eigentlich schiefgelaufen ist. Heute machen wir es anders. Der Prozesswurm legt die Zahlen auf den Tisch, auch die, auf die er nicht stolz ist."
LI_FRAGE = "Was hat dich 2026 bei der Arbeit am meisten genervt? Schreib es in die Kommentare."
LI_BEGLEIT = ("Seit Oktober sind 13 Ausgaben vom Montags-Wurm erschienen. Eine davon hat alle anderen abgehängt.\n\n"
 "Der Prozesswurm schaut auf sein Jahr zurück und legt die Zahlen auf den Tisch, auch die, auf die er nicht stolz ist. Welche Ausgabe gut lief, welche fast niemand gesehen hat und warum er 2027 weniger baut und mehr erzählt.\n\n"
 "Dazu vier Themen, die 2026 bei den Abläufen wichtig waren, und ein Handgriff für dein eigenes Jahr: drei Zettel, je ein Satz.\n\n"
 "Doktor Kuddelmuddel wollte vorher das Licht ausmachen. Den ganzen Rückblick findest du hier.\n\n"
 "Was hat dich 2026 bei der Arbeit am meisten genervt?")
LI_TAGS = "#Prozessmanagement #Jahresrückblick #KI #Digitalisierung #Mittelstand"

BETREFF = "Unser Jahr 2026, ohne Filter"
BETREFF_ALT = "Welche Ausgabe alle anderen abgehängt hat"
VORSCHAU = "Was gut lief, was nicht, und drei Zettel für dein eigenes Jahr."
BESCHREIBUNG = "Der Jahresrückblick vom Montags-Wurm: ehrliche Zahlen, was gut und was schlecht lief, vier Themen des Jahres und drei Zettel für dein eigenes Jahr."

HINWEISE = [
 "LinkedIn: erreichte Menschen je Beitrag (unique impressions) der Seite Prozesswurm, abgerufen über Windsor am 28.12.2026. Ausgabe 30.11.: Beitrag vom 29.11.; Ausgabe 7.12.: Beitrag vom 6.12.",
 "Website: 30.11. mit 4 und 10 Besuchen aus den Klickberichten der Wochen 23.11. und 30.11., eigene Tests mitgezählt. Es stehen dort nur die zwölf meistbesuchten Seiten.",
 "Instagram 295 (28.08.) und 285, LinkedIn 50 (10.09.) und 84: Projekt-Dokumente.",
]

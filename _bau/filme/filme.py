exec(open("film.py").read())

FILME = [
 dict(id="b01", title="Was ist überhaupt ein Prozess?", short="Was ist ein Prozess?",
  kud="Ich koche meinen Kaffee jeden Tag anders. Mal mit Zimt, mal eiskalt!",
  wurm="Und trotzdem: Wasser, Pulver, aufbrühen. Das ist dein Prozess.",
  points=[
   ("Auslöser", "Etwas startet ihn: der Wecker klingelt.", T_chain(["Wecker", "Wasser", "Pulver", "Kaffee"], caption="vom Start bis zum Ergebnis")),
   ("Immer gleich", "Dieselben Schritte, jeden Morgen.", T_cycle(["Wasser", "Pulver", "Aufbrühen", "Eingießen"], mid=("jeden", "Morgen"))),
   ("Wiederholbar", "Kompliziert muss er nicht sein. Nur wiederholbar.", T_split("Einmal", ["Umzug", "Hochzeit"], "Immer wieder", ["Kaffee kochen", "Rechnungen"], caption="nur was sich wiederholt, ist ein Prozess")),
  ],
  team=(["Zimt und neue Ideen", "probiert Neues aus"], ["fester Ablauf", "immer guter Kaffee"]),
  line="Der Ablauf steht. Der Geschmack darf sich ändern.",
  merk="Immer wieder derselbe Weg zum Ergebnis."),

 dict(id="b05", title="Prozess, Projekt oder Aufgabe?", short="Prozess, Projekt oder Aufgabe?",
  kud="Ich zieh um, ich putze, ich wische. Ist doch alles dasselbe!",
  wurm="Fast. Aber jedes davon braucht ein anderes Werkzeug.",
  points=[
   ("Prozess", "Wiederholt sich: jede Woche putzen.", T_cycle(["Saugen", "Wischen", "Bad", "Müll raus"], mid=("jede", "Woche"))),
   ("Projekt", "Einmalig, mit Ziel und Ende: umziehen.", T_timeline(["Kisten", "Umzug", "Auspacken", "Fertig"], "danach ist es vorbei")),
   ("Aufgabe", "Ein einzelner Schritt: den Boden wischen.", T_check("Putzen", ["Staubsaugen", "Boden wischen", "Müll raus"], caption="jede Zeile ist eine Aufgabe")),
  ],
  team=(["startet Neues", "liebt Projekte"], ["macht daraus Abläufe", "sorgt, dass es bleibt"]),
  line="Kuddelmuddel bringt Neues. Der Prozesswurm hält es am Laufen.",
  merk="Prozess: immer wieder. Projekt: einmal. Aufgabe: ein Schritt."),

 dict(id="b09", title="Prozessmanagement und Kreativität", short="Prozesse und Kreativität",
  kud="Struktur? Da bleibt doch meine Kreativität auf der Strecke!",
  wurm="Manchmal stimmt das. Zu viele Regeln machen alles starr.",
  points=[
   ("Zu viel Chaos", "Zehn Minuten Pinsel suchen, und die Idee ist weg.", T_branch("Die Idee ist da", ("erst Pinsel suchen", "die Idee verpufft"), ("alles griffbereit", "sofort losmalen"))),
   ("Zu viel Ordnung", "Für alles eine Regel? Dann traut sich keiner mehr was.", T_check("Regelbuch, Seite 47", ["Formular ausfüllen", "Freigabe abwarten", "bloß nichts Neues"], caption="so geht jede Idee unter")),
   ("Die Mischung", "Hinten Ordnung, vorne Platz für Ideen.", T_split("Kuddelmuddel", ["Ideen", "Neues wagen"], "Prozesswurm", ["Ablauf", "Ordnung"])),
  ],
  team=(["Ideen und Mut", "denkt quer"], ["Ordnung im Hintergrund", "freier Kopf"]),
  line="Einer allein wäre langweilig. Zusammen sind sie stark.",
  merk="Hinten Ordnung, vorne Ideen."),

 dict(id="v05", title="Prozessmanagement ist Teamsache", short="Prozesse sind Teamsache",
  kud="Warum soll ich beim Ablauf mitreden? Ich mach doch eh alles anders!",
  wurm="Genau deshalb! Du siehst, wo es hakt.",
  points=[
   ("Nicht allein", "Einer putzt, alle schauen zu? Das klappt nicht.", T_hub("Ablauf", ["", "", "", "", ""], "jeder, der mitmacht, redet mit")),
   ("Gemeinsam aufmalen", "Alle an einen Tisch und den Ablauf zeichnen.", T_chain(["Anfrage", "Prüfen", "Antwort", "Ablage"], caption="jede ergänzt ihren Schritt")),
   ("Offen sagen", "Wo hakt es? Auch wenn's unbequem ist.", T_chain(["Anfrage", "Prüfen", "Antwort", "Ablage"], stau=1)),
  ],
  team=(["Ideengeber", "sieht, wo es klemmt"], ["Ordnung", "zeichnet alles auf"]),
  line="Dazu Macherinnen und Zahlenmenschen. Die Mischung macht's.",
  merk="Prozesse sind Teamsache."),

 dict(id="l01", title="Die 7 Verschwendungsarten", short="Die 7 Verschwendungsarten",
  kud="Fünf Packungen Mehl im Schrank. Man weiß ja nie!",
  wurm="Und dreimal zum Vorratsschrank laufen. Das ist Verschwendung.",
  points=[
   ("Zu viel", "Bestände und Überproduktion.", T_branch("Kuchen backen", ("5 Packungen Mehl", "Platz und Geld weg"), ("1 Packung Mehl", "reicht genau"))),
   ("Zu weit", "Wege und Transport.", T_chain(["Schrank", "Tisch", "Schrank", "Tisch"], caption="dreimal laufen statt einmal")),
   ("Verschenkt", "Warten, Fehler und Ideen, die keiner hört.", T_check("Verschenkt", ["Warten, bis der Teig geht", "Fehler im Rezept", "Ideen, die keiner fragt"], caption="ungenutzte Ideen sind auch Verschwendung", mark="x")),
  ],
  team=(["fragt: brauchen wir das?", "hat Sparideen"], ["räumt Unnötiges weg", "kürzt die Wege"]),
  line="Wer Kuddelmuddels Ideen überhört, verschenkt etwas.",
  merk="Zu viel, zu weit, verschenkt: erst erkennen, dann aufräumen."),

 dict(id="l02", title="5S: für jedes Ding einen festen Platz", short="5S",
  kud="Ordnung? Ich finde alles. Irgendwann.",
  wurm="Drei Minuten Socken suchen. Jeden Morgen.",
  points=[
   ("Sortieren", "Weg, was du nicht brauchst. Dann jedem Ding einen Platz.", T_5s("jedes Ding hat seinen Platz", ki=False)),
   ("Sauber halten", "Der Platz bleibt sichtbar und frei.", T_check("Sockenfach", ["paarweise sortiert", "beschriftet", "wieder zurückgelegt"])),
   ("Dranbleiben", "Einmal aufräumen reicht nicht.", T_cycle(["Sortieren", "Platz geben", "Sauber halten", "Standard", "Dranbleiben"], mid=("die", "5 S"))),
  ],
  team=(["sein Schreibtisch, sein Chaos", "kreativer Platz"], ["Geteiltes hat feste Plätze", "Finden statt suchen"]),
  line="Dein Chaos gehört dir. Was alle nutzen, braucht einen Platz.",
  merk="Jedes Ding hat seinen Platz. Finden statt suchen."),

 dict(id="g05", title="Der Regelkreis: planen, machen, prüfen, nachsteuern", short="Der Regelkreis",
  kud="Ich probier in der Küche einfach mal was ganz Neues aus!",
  wurm="Super! Erst dienstags. Dann schauen wir, ob es klappt.",
  points=[
   ("Im Kleinen", "Planen und erst im Kleinen machen.", T_cycle(["Planen", "Machen", "Prüfen", "Nachsteuern"])),
   ("Prüfen", "Kommen die Teller jetzt schneller raus?", T_bars([0.4, 0.45, 0.8, 0.85], goal=0.7, caption="nach zwei Wochen nachschauen")),
   ("Fester Termin", "Sonst schaut nie wieder jemand drauf.", T_timeline(["heute", "2 Wochen", "3 Monate", "6 Monate"], "der Kreis läuft weiter", flag=False, pill="prüfen")),
  ],
  team=(["bringt Ideen zum Testen", "traut sich was"], ["prüft, was bleibt", "setzt den Termin"]),
  line="Ohne neue Ideen dreht sich der Kreis im Leerlauf.",
  merk="Planen, machen, prüfen, nachsteuern. Mit festem Termin."),

 dict(id="c04", title="Mit Widerstand umgehen, ohne Druck zu machen", short="Mit Widerstand umgehen",
  kud="Eine neue Regel? Ohne mich!",
  wurm="Was genau stört dich denn daran?",
  points=[
   ("Ganz normal", "Gewohntes ändert keiner gern.", T_curve(["Moment mal", "Tal", "Ausprobieren", "Gewohnheit"], "fast jede Veränderung geht erst bergab")),
   ("Eine Frage", "Hinter dem Nein steckt meist: Warum eigentlich?", T_bubbles(["Ohne mich!", "Was stört dich?", "Keiner hat mich gefragt.", "Dann frag ich dich jetzt."])),
   ("Fragen statt drücken", "Druck macht Widerstand nur größer.", T_branch("Jemand sagt Nein", ("mehr Druck", "das Nein wird lauter"), ("nachfragen", "Lösung zusammen"))),
  ],
  team=(["stellt die unbequemen Fragen", "sagt, was andere denken"], ["hört zu", "nimmt es ernst"]),
  line="Wer meckert, denkt mit.",
  merk="Widerstand ist meistens eine offene Frage."),

 dict(id="e03", title="Schlechte Daten rein, schlechte KI raus", short="Daten und KI",
  kud="Ich zeig der KI nur rote Äpfel. Reicht doch!",
  wurm="Dann hält sie den grünen Apfel für eine Birne.",
  points=[
   ("Einseitig", "Die KI lernt nur, was du ihr zeigst.", T_branch("Was lernt die KI?", ("nur rote Äpfel", "grün? Birne!"), ("rote und grüne", "erkennt beide"), ki_top=True)),
   ("Schief", "Viele Hunde, kaum Katzen: im Zweifel sagt sie Hund.", T_bars([0.9, 0.12], goal=0.5, caption="die KI übernimmt die Schieflage", glabel="ausgewogen", labels=["Hunde", "Katzen"], cols=[LI, LI])),
   ("Daten prüfen", "Bevor die KI daraus lernt.", T_check("Daten-Check", ["Alle Fälle dabei?", "Gleich verteilt?", "Noch aktuell?"], ki=True)),
  ],
  team=(["denkt an die Sonderfälle", "der grüne Apfel!"], ["sorgt für saubere Daten", "prüft die Verteilung"]),
  line="Die Ausnahmen gehören mit in die Daten.",
  merk="Schiefe Daten rein, schiefe KI raus."),

 dict(id="i18", title="Prüfen statt hoffen: KI-Ergebnisse im Griff", short="KI-Ergebnisse prüfen",
  kud="Die KI macht das schon. Alles auf einmal!",
  wurm="Und wer prüft, ob es stimmt?",
  points=[
   ("Kleine Bausteine", "Jeder Baustein macht eine Sache.", T_chain(["Sortieren", "Entwurf", "Mensch liest"], ki=(0, 1), caption="jeder Schritt lässt sich prüfen")),
   ("Prüfregeln", "Woran erkennst du ein richtiges Ergebnis?", T_check("Prüfregeln", ["Name stimmt?", "Betrag drin?", "kein falsches Versprechen?"])),
   ("Mensch schaut drauf", "Bevor etwas nach draußen geht.", T_warn("Mieterin fragt nach Nebenkosten", "Das Geld kommt morgen.", "erst prüfen, dann senden")),
  ],
  team=(["probiert neue KI mutig aus", "findet Abkürzungen"], ["baut die Prüfregeln", "schaut vor dem Senden"]),
  line="Mut und Kontrolle gehören zusammen.",
  merk="Was du nicht prüfen kannst, gibst du nicht ab."),
]

if __name__ == "__main__":
    mode = sys.argv[1]; ids = sys.argv[2:] or [f["id"] for f in FILME]
    for F in FILME:
        if F["id"] in ids: print(F["id"], run(F, mode))

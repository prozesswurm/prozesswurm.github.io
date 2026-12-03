/* Sprachwerkstatt: Inhalte
   Rollen der Satzbausteine (immer gleiche Farbe):
   w = wer (Person, Sache, um die es geht)   t = tut (Tätigkeit)
   o = was (Ding, Inhalt)                     x = wann, wo, wie (Zusatz)
   f = feste Floskel
   {name} wird durch den Namen aus den Einstellungen ersetzt. */
const ROLES = {
  w: { de: 'wer', long: 'Wer? Person oder Sache, um die es geht' },
  t: { de: 'tut', long: 'Tut? Die Tätigkeit' },
  o: { de: 'was', long: 'Was? Das Ding oder der Inhalt' },
  x: { de: 'wann · wo · wie', long: 'Zusatz: wann, wo oder wie' },
  f: { de: 'Floskel', long: 'Feste Floskel, immer gleich' }
};

const ETAPPEN = [
  { n: 1, title: 'Rettungssätze', sub: 'Wenn ein Wort fehlt oder du nichts verstehst', ico: 'boje' },
  { n: 2, title: 'Runde eröffnen', sub: 'Begrüßen, vorstellen, Ablauf nennen', ico: 'hand' },
  { n: 3, title: 'Das Projekt zeigen', sub: 'Schritte und Änderungen vorstellen', ico: 'zettel' },
  { n: 4, title: 'Aufgaben und Fristen', sub: 'Wer prüft was bis wann', ico: 'kalender' },
  { n: 5, title: 'Rückfragen meistern', sub: 'Nachfragen, Zeit gewinnen, später antworten', ico: 'frage' },
  { n: 6, title: 'Chat-Antworten', sub: 'Kurz schreiben, laut vorlesen', ico: 'chat' },
  { n: 7, title: 'Kurzer Videocall', sub: 'Bildschirm teilen, Termin finden', ico: 'kamera' },
  { n: 8, title: 'Gut abschließen', sub: 'Zusammenfassen, danken, Meinung sagen', ico: 'flagge' }
];

const SENT = [
  // Etappe 1: Rettungssätze
  { id: 'e1a', e: 1, c: [["Sorry,", 'f'], ["what's", 't'], ['the word?', 'o']], de: 'Entschuldigung, wie heißt das Wort?', laut: 'Sorri, wots dhe wörd?', tip: 'th wie in „the“: Zungenspitze kurz zwischen die Zähne.' },
  { id: 'e1b', e: 1, c: [['Can', 't'], ['you', 'w'], ['say', 't'], ['that', 'o'], ['again,', 'x'], ['please?', 'f']], de: 'Kannst du das noch mal sagen, bitte?', laut: 'Kän ju ßej dhät egen, plies?', muster: { slot: 2, vars: ['say', 'show', 'repeat'], de: ['sagen', 'zeigen', 'wiederholen'] } },
  { id: 'e1c', e: 1, c: [['Give', 't'], ['me', 'w'], ['a second.', 'o']], de: 'Gib mir eine Sekunde.', laut: 'Giw mi e ßekend.' },
  { id: 'e1d', e: 1, c: [['Could', 't'], ['you', 'w'], ['speak', 't'], ['a bit slower,', 'x'], ['please?', 'f']], de: 'Könntest du etwas langsamer sprechen, bitte?', laut: 'Kud ju ßpiek e bit ßlouer, plies?' },
  { id: 'e1e', e: 1, c: [['Let me', 't'], ['show', 't'], ['you.', 'w']], de: 'Lass mich es dir zeigen.', laut: 'Let mi schou ju.' },
  { id: 'e1f', e: 1, c: [['My English', 'w'], ['is not', 't'], ['perfect.', 'x']], de: 'Mein Englisch ist nicht perfekt.', laut: 'Mai Inglisch is not pörfekt.' },
  { id: 'e1g', e: 1, c: [['Please', 'f'], ['be patient', 't'], ['with me.', 'w']], de: 'Bitte hab Geduld mit mir.', laut: 'Plies bi pejschent wiß mi.', tip: 'Zusammen mit dem Satz davor ist das dein Offenheitssatz für den Anfang.' },
  { id: 'e1h', e: 1, c: [['I', 'w'], ['will send', 't'], ['you', 'w'], ['a summary.', 'o']], de: 'Ich schicke dir eine Zusammenfassung.', laut: 'Ai wil ßend ju e ßammeri.', tip: 'Dein Ausweg, der immer geht. Danach schreibst du in Ruhe.' },

  // Etappe 2: Runde eröffnen
  { id: 'e2a', e: 2, c: [['Good morning,', 'f'], ['everyone.', 'w']], de: 'Guten Morgen, alle zusammen.', laut: 'Gud morning, ewriwan.', muster: { slot: 0, vars: ['Good morning,', 'Hello,', 'Good afternoon,'], de: ['Guten Morgen,', 'Hallo,', 'Guten Tag (nachmittags),'] } },
  { id: 'e2b', e: 2, c: [['Thanks', 'f'], ['for joining.', 't']], de: 'Danke, dass ihr dabei seid.', laut: 'Thänks for dschoining.', tip: 'th in „thanks“: Zunge kurz zwischen die Zähne, dann pusten.' },
  { id: 'e2c', e: 2, c: [['My name', 'w'], ['is', 't'], ['{name}.', 'o']], de: 'Ich heiße {name}.', laut: 'Mai nejm is {name}.' },
  { id: 'e2d', e: 2, c: [['I', 'w'], ['lead', 't'], ['this project.', 'o']], de: 'Ich leite dieses Projekt.', laut: 'Ai lied dhis prodschekt.' },
  { id: 'e2e', e: 2, c: [['Today', 'x'], ['I', 'w'], ['present', 't'], ['the new process.', 'o']], de: 'Heute stelle ich den neuen Ablauf vor.', laut: 'Tudej ai prisent dhe nju proußes.', muster: { slot: 3, vars: ['the new process.', 'the new plan.', 'the next steps.'], de: ['den neuen Ablauf.', 'den neuen Plan.', 'die nächsten Schritte.'] } },
  { id: 'e2f', e: 2, c: [['Here', 'x'], ['is', 't'], ['the agenda', 'o'], ['for today.', 'x']], de: 'Hier ist die Tagesordnung für heute.', laut: 'Hier is dhi edschenda for tudej.' },
  { id: 'e2g', e: 2, c: [['First', 'x'], ['the goal,', 'o'], ['then', 'x'], ['the changes,', 'o'], ['at the end', 'x'], ['your questions.', 'o']], de: 'Zuerst das Ziel, dann die Änderungen, am Ende eure Fragen.', laut: 'Förßt dhe goul, dhen dhe tschejndschis, ät dhi end jor kwestschens.' },
  { id: 'e2h', e: 2, c: [['Okay,', 'f'], ["let's", 't'], ['start.', 't']], de: 'Okay, lasst uns anfangen.', laut: 'Oukej, lets ßtart.' },

  // Etappe 3: Das Projekt zeigen
  { id: 'e3a', e: 3, c: [['The new process', 'w'], ['replaces', 't'], ['the old one.', 'o']], de: 'Der neue Ablauf ersetzt den alten.', laut: 'Dhe nju proußes riplejsis dhi ould wan.' },
  { id: 'e3b', e: 3, c: [['It', 'w'], ['is valid', 't'], ['for all teams.', 'x']], de: 'Er gilt für alle Teams.', laut: 'It is wälid for ol tiems.' },
  { id: 'e3c', e: 3, c: [['Let me show', 't'], ['you', 'w'], ['the most important steps.', 'o']], de: 'Ich zeige euch die wichtigsten Schritte.', laut: 'Let mi schou ju dhe moust importent ßteps.' },
  { id: 'e3d', e: 3, c: [['This step', 'w'], ['is about', 't'], ['planning.', 'o']], de: 'Bei diesem Schritt geht es um die Planung.', laut: 'Dhis ßtep is ebaut plänning.', muster: { slot: 2, vars: ['planning.', 'the budget.', 'safety.'], de: ['die Planung.', 'das Budget.', 'die Sicherheit.'] } },
  { id: 'e3e', e: 3, c: [['What', 'o'], ['is new?', 't'], ['Three points.', 'o']], de: 'Was ist neu? Drei Punkte.', laut: 'Wot is nju? Thrie points.' },
  { id: 'e3f', e: 3, c: [['The biggest change', 'w'], ['is', 't'], ['the new checklist.', 'o']], de: 'Die größte Änderung ist die neue Checkliste.', laut: 'Dhe biggest tschejndsch is dhe nju tschecklist.', muster: { slot: 2, vars: ['the new checklist.', 'the new deadline.', 'the new contact person.'], de: ['die neue Checkliste.', 'die neue Frist.', 'die neue Ansprechperson.'] } },
  { id: 'e3g', e: 3, c: [['You', 'w'], ['find', 't'], ['it', 'o'], ['on page five.', 'x']], de: 'Du findest es auf Seite fünf.', laut: 'Ju faind it on pejdsch faiw.' },
  { id: 'e3h', e: 3, c: [['Is', 't'], ['this', 'o'], ['clear', 'x'], ['so far?', 'x']], de: 'Ist das soweit klar?', laut: 'Is dhis klier ßou far?' },

  // Etappe 4: Aufgaben und Fristen
  { id: 'e4a', e: 4, c: [['Please', 'f'], ['check', 't'], ['the plan', 'o'], ['for your team.', 'x']], de: 'Bitte prüft den Plan für euer Team.', laut: 'Plies tscheck dhe plän for jor tiem.' },
  { id: 'e4b', e: 4, c: [['If something', 'o'], ['is different', 't'], ['in your team,', 'x'], ['please tell me.', 't']], de: 'Wenn etwas in eurem Team anders ist, sagt es mir bitte.', laut: 'If ßamthing is diffrent in jor tiem, plies tell mi.' },
  { id: 'e4c', e: 4, c: [['The deadline', 'w'], ['for your feedback', 'o'], ['is', 't'], ['Friday.', 'x']], de: 'Die Frist für eure Rückmeldung ist Freitag.', laut: 'Dhe dedlain for jor fiedbäck is fraidej.', muster: { slot: 3, vars: ['Friday.', 'next Monday.', 'the end of the month.'], de: ['Freitag.', 'nächster Montag.', 'das Monatsende.'] } },
  { id: 'e4d', e: 4, c: [['Please', 'f'], ['send', 't'], ['your feedback', 'o'], ['by email.', 'x']], de: 'Bitte schickt eure Rückmeldung per E-Mail.', laut: 'Plies ßend jor fiedbäck bai iemejl.' },
  { id: 'e4e', e: 4, c: [['After that,', 'x'], ['the plan', 'w'], ['goes', 't'], ['to approval.', 'x']], de: 'Danach geht der Plan in die Freigabe.', laut: 'Afta dhät, dhe plän gous tu epruwel.' },
  { id: 'e4f', e: 4, c: [['Then', 'x'], ['you', 'w'], ['can start.', 't']], de: 'Dann könnt ihr loslegen.', laut: 'Dhen ju kän ßtart.' },
  { id: 'e4g', e: 4, c: [['Who', 'w'], ['is responsible', 't'], ['in your team?', 'x']], de: 'Wer ist in eurem Team zuständig?', laut: 'Hu is rispånsibel in jor tiem?' },
  { id: 'e4h', e: 4, c: [['Please', 'f'], ['name', 't'], ['one contact person.', 'o']], de: 'Bitte nennt eine Ansprechperson.', laut: 'Plies nejm wan kontäkt pörßen.' },

  // Etappe 5: Rückfragen meistern
  { id: 'e5a', e: 5, c: [["That's", 't'], ['a good question.', 'o']], de: 'Das ist eine gute Frage.', laut: 'Dhäts e gud kwestschen.' },
  { id: 'e5b', e: 5, c: [['Did', 't'], ['I', 'w'], ['understand', 't'], ['correctly?', 'x']], de: 'Habe ich das richtig verstanden?', laut: 'Did ai anderständ korektli?' },
  { id: 'e5c', e: 5, c: [['So', 'f'], ['you', 'w'], ['mean', 't'], ['the new deadline?', 'o']], de: 'Du meinst also die neue Frist?', laut: 'ßou ju mien dhe nju dedlain?', muster: { slot: 3, vars: ['the new deadline?', 'step two?', 'the old version?'], de: ['die neue Frist?', 'Schritt zwei?', 'die alte Fassung?'] } },
  { id: 'e5d', e: 5, c: [["I'm not sure,", 'x'], ['let me check', 't'], ['it.', 'o']], de: 'Ich bin nicht sicher, ich prüfe das.', laut: 'Aim not schuar, let mi tscheck it.' },
  { id: 'e5e', e: 5, c: [['I', 'w'], ['will send', 't'], ['you', 'w'], ['the answer', 'o'], ['after the meeting.', 'x']], de: 'Ich schicke dir die Antwort nach dem Termin.', laut: 'Ai wil ßend ju dhi änßer afta dhe mieting.' },
  { id: 'e5f', e: 5, c: [['Can', 't'], ['you', 'w'], ['give', 't'], ['me', 'w'], ['an example?', 'o']], de: 'Kannst du mir ein Beispiel geben?', laut: 'Kän ju giw mi en igsämpel?' },
  { id: 'e5g', e: 5, c: [['One moment,', 'f'], ['I', 'w'], ['will look it up.', 't']], de: 'Einen Moment, ich schaue nach.', laut: 'Wan moument, ai wil luck it ap.' },
  { id: 'e5h', e: 5, c: [['Good point,', 'f'], ['I', 'w'], ['will add', 't'], ['it.', 'o']], de: 'Guter Punkt, ich ergänze das.', laut: 'Gud point, ai wil äd it.' },

  // Etappe 6: Chat-Antworten
  { id: 'e6a', e: 6, c: [['Thanks', 'f'], ['for your question.', 'o']], de: 'Danke für deine Frage.', laut: 'Thänks for jor kwestschen.' },
  { id: 'e6b', e: 6, c: [['I', 'w'], ['will check it', 't'], ['and come back', 't'], ['to you.', 'w']], de: 'Ich prüfe das und melde mich bei dir.', laut: 'Ai wil tscheck it änd kam bäck tu ju.' },
  { id: 'e6c', e: 6, c: [['Could', 't'], ['you', 'w'], ['send', 't'], ['me', 'w'], ['the file?', 'o']], de: 'Kannst du mir die Datei schicken?', laut: 'Kud ju ßend mi dhe fail?', muster: { slot: 4, vars: ['the file?', 'the link?', 'a screenshot?'], de: ['die Datei?', 'den Link?', 'ein Bildschirmfoto?'] } },
  { id: 'e6d', e: 6, c: [['Which team', 'x'], ['is it', 't'], ['about?', 'f']], de: 'Um welches Team geht es?', laut: 'Witsch tiem is it ebaut?' },
  { id: 'e6e', e: 6, c: [['Here', 'x'], ['is', 't'], ['the link.', 'o']], de: 'Hier ist der Link.', laut: 'Hier is dhe link.' },
  { id: 'e6f', e: 6, c: [['This', 'w'], ['is the same', 't'], ['for all teams.', 'x']], de: 'Das ist für alle Teams gleich.', laut: 'Dhis is dhe ßejm for ol tiems.' },
  { id: 'e6g', e: 6, c: [['Sorry', 'f'], ['for the late reply.', 'o']], de: 'Entschuldige die späte Antwort.', laut: 'ßorri for dhe lejt riplai.' },
  { id: 'e6h', e: 6, c: [['I', 'w'], ['need', 't'], ['a bit more time,', 'o'], ['I will answer', 't'], ['by Friday.', 'x']], de: 'Ich brauche etwas mehr Zeit, ich antworte bis Freitag.', laut: 'Ai nied e bit mor taim, ai wil änßer bai fraidej.' },

  // Etappe 7: Kurzer Videocall
  { id: 'e7a', e: 7, c: [['Can', 't'], ['you', 'w'], ['hear', 't'], ['me?', 'w']], de: 'Kannst du mich hören?', laut: 'Kän ju hier mi?', muster: { slot: 2, vars: ['hear', 'see', 'understand'], de: ['hören', 'sehen', 'verstehen'] } },
  { id: 'e7b', e: 7, c: [["Let's talk", 't'], ['about it', 'o'], ['in a short call.', 'x']], de: 'Lass uns kurz telefonieren.', laut: 'Lets tok ebaut it in e schort kol.' },
  { id: 'e7c', e: 7, c: [['Does', 't'], ['tomorrow at ten', 'x'], ['work', 't'], ['for you?', 'w']], de: 'Passt dir morgen um zehn?', laut: 'Das tumorou ät ten wörk for ju?', muster: { slot: 1, vars: ['tomorrow at ten', 'Monday at nine', 'Friday afternoon'], de: ['morgen um zehn', 'Montag um neun', 'Freitagnachmittag'] } },
  { id: 'e7d', e: 7, c: [['I', 'w'], ['will share', 't'], ['my screen.', 'o']], de: 'Ich teile meinen Bildschirm.', laut: 'Ai wil schär mai ßkrien.' },
  { id: 'e7e', e: 7, c: [['Can', 't'], ['you', 'w'], ['see', 't'], ['my screen?', 'o']], de: 'Kannst du meinen Bildschirm sehen?', laut: 'Kän ju ßie mai ßkrien?' },
  { id: 'e7f', e: 7, c: [['Sorry,', 'f'], ['the connection', 'w'], ['is bad.', 't']], de: 'Entschuldigung, die Verbindung ist schlecht.', laut: 'ßorri, dhe konekschen is bäd.' },
  { id: 'e7g', e: 7, c: [["Let's sum", 't'], ['it', 'o'], ['up.', 't']], de: 'Fassen wir zusammen.', laut: 'Lets ßam it ap.' },
  { id: 'e7h', e: 7, c: [['The next steps', 'w'], ['are', 't'], ['clear.', 'x']], de: 'Die nächsten Schritte sind klar.', laut: 'Dhe nekst ßteps ar klier.' },

  // Etappe 8: Gut abschließen
  { id: 'e8a', e: 8, c: [['Thank you', 'f'], ['for your time.', 'o']], de: 'Danke für eure Zeit.', laut: 'Thänk ju for jor taim.' },
  { id: 'e8b', e: 8, c: [['If', 'f'], ['you', 'w'], ['have questions,', 't'], ['just write', 't'], ['me.', 'w']], de: 'Wenn ihr Fragen habt, schreibt mir einfach.', laut: 'If ju häw kwestschens, dschast rait mi.' },
  { id: 'e8c', e: 8, c: [['I', 'w'], ['will send', 't'], ['you', 'w'], ['the slides', 'o'], ['today.', 'x']], de: 'Ich schicke euch die Folien heute.', laut: 'Ai wil ßend ju dhe ßlaids tudej.', muster: { slot: 3, vars: ['the slides', 'the summary', 'the new version'], de: ['die Folien', 'die Zusammenfassung', 'die neue Fassung'] } },
  { id: 'e8d', e: 8, c: [['We', 'w'], ['meet', 't'], ['again', 'x'], ['next week.', 'x']], de: 'Wir treffen uns nächste Woche wieder.', laut: 'Wi miet egen nekst wiek.' },
  { id: 'e8e', e: 8, c: [['Great work,', 'f'], ['everyone.', 'w']], de: 'Gute Arbeit, alle zusammen.', laut: 'Grejt wörk, ewriwan.' },
  { id: 'e8f', e: 8, c: [['In my opinion,', 'f'], ['this', 'w'], ['is', 't'], ['a good solution.', 'o']], de: 'Meiner Meinung nach ist das eine gute Lösung.', laut: 'In mai opinjen, dhis is e gud ßoluschen.' },
  { id: 'e8g', e: 8, c: [['I agree,', 't'], ['but', 'f'], ['I', 'w'], ['have', 't'], ['one question.', 'o']], de: 'Ich stimme zu, aber ich habe eine Frage.', laut: 'Ai egrie, bat ai häw wan kwestschen.' },
  { id: 'e8h', e: 8, c: [['Have', 't'], ['a nice day.', 'o']], de: 'Einen schönen Tag noch.', laut: 'Häw e nais dej.' }
];

/* Notfallkoffer: Verweise auf Sätze oder eigene Zeilen */
const NOTFALL = [
  { titel: 'Ich verstehe nicht', ico: 'ohr', zeichen: 'Hand hinters Ohr', items: ['e1b', 'e1d', { en: "Sorry, I didn't catch that.", de: 'Entschuldigung, das habe ich nicht mitbekommen.', laut: 'ßorri, ai didnt kätsch dhät.' }, { en: 'What do you mean by that?', de: 'Was meinst du damit?', laut: 'Wot du ju mien bai dhät?' }, 'e5f'] },
  { titel: 'Mir fehlt ein Wort', ico: 'frage', zeichen: 'Finger an die Schläfe', items: ['e1a', { en: 'How do you say that in English?', de: 'Wie sagt man das auf Englisch?', laut: 'Hau du ju ßej dhät in Inglisch?' }, "e1e", { en: "It's like …", de: 'Es ist so ähnlich wie …', laut: 'Its laik …' }, { en: 'I mean …', de: 'Ich meine …', laut: 'Ai mien …' }] },
  { titel: 'Zeit gewinnen', ico: 'uhr', zeichen: 'Zeigefinger hoch: Moment', items: ['e1c', { en: "Good question. Let me think.", de: 'Gute Frage. Lass mich kurz nachdenken.', laut: 'Gud kwestschen. Let mi think.' }, 'e5d', 'e5g'] },
  { titel: 'Der Ausweg', ico: 'tuer', zeichen: 'Hand zeigt zur Seite', items: ['e1h', 'e5e', { en: 'Can I write it in the chat?', de: 'Kann ich es in den Chat schreiben?', laut: 'Kän ai rait it in dhe tschät?' }, { en: 'Can we come back to that later?', de: 'Können wir später darauf zurückkommen?', laut: 'Kän wi kam bäck tu dhät lejta?' }, 'e7b'] },
  { titel: 'Technik hakt', ico: 'kamera', zeichen: 'Aufs Handgelenk tippen', items: ['e7a', 'e7f', { en: "You're on mute.", de: 'Du bist stummgeschaltet.', laut: 'Jor on mjut.' }, { en: 'I will call you back.', de: 'Ich rufe dich zurück.', laut: 'Ai wil kol ju bäck.' }] },
  { titel: 'Offen sein', ico: 'herz', zeichen: 'Hand aufs Herz', items: ['e1f', 'e1g', { en: 'English is not my first language.', de: 'Englisch ist nicht meine Muttersprache.', laut: 'Inglisch is not mai förßt länguidsch.' }, { en: "I'm a bit nervous.", de: 'Ich bin etwas nervös.', laut: 'Aim e bit nörwes.' }] }
];

/* Notfall-Training: Auslöser (g = Gruppe im Notfallkoffer), en wird schnell vorgespielt */
const DRILL = [
  { g: 0, cue: 'Du verstehst kein Wort.', en: 'So basically we would need the updated numbers from your side by Thursday at the latest, otherwise everything gets pushed back.' },
  { g: 0, cue: 'Jemand redet viel zu schnell.', en: 'Yeah, so the thing is, we kind of changed the timeline last week and nobody really told the other teams about it.' },
  { g: 1, cue: 'Mitten im Satz fehlt dir ein Wort.', en: '' },
  { g: 2, cue: 'Eine Frage kommt. Du brauchst kurz Zeit.', en: 'Quick question: what do you think about the new plan?' },
  { g: 2, cue: 'Du sollst spontan deine Meinung sagen.', en: 'What is your opinion on this? Should we go ahead?' },
  { g: 3, cue: 'Du sollst sofort alles erklären.', en: 'Could you explain the whole process to us right now, step by step?' },
  { g: 4, cue: 'Die anderen hören dich nicht.', en: 'Hello? We cannot hear you. I think you are on mute.' },
  { g: 5, cue: 'Der Termin startet. Du bist nervös.', en: 'Hi everyone, let us get started. Who would like to begin?' }
];

/* Ohrwurm: die wichtigsten Rettungssätze als Mitsing-Text (Reihenfolge = Liedzeilen) */
const OHRWURM = ['e1a', 'e1b', 'e1d', 'e1c', 'e1g'];

/* Doktor Kuddelmuddel und der Prozesswurm */
const KUDDEL = [
  'Ganze Sätze? Ich lerne lieber 500 Einzelwörter und vergesse sie bis Dienstag.',
  'Wiederholen ist was für Leute, die sich Dinge merken wollen.',
  'Langsam sprechen? Ich rede lieber schnell. Dann merkt keiner, was ich meine.',
  'Farben im Satz? Mein Satzbau ist eher Konfetti.',
  'Mein Notfallplan heißt: Kamera aus und so tun, als wäre die Verbindung schlecht.',
  'Üben? Ich hoffe einfach, dass alle Deutsch sprechen.',
  'Grammatik lerne ich nach Gefühl. Mein Gefühl sagt: bloß nicht.',
  'Laut sprechen beim Lernen? Dann hört ja jemand, dass ich übe.'
];
const WURM = [
  'Zwei Sätze am Tag. Die bleiben, weil du sie hörst, sprichst, legst und abrufst.',
  'Wiederholen kurz vor dem Vergessen ist der Trick. Dafür sorgt die Sprachwerkstatt.',
  'Langsam und klar schlägt schnell und wirr. Jedes Mal.',
  'Die Farben zeigen dir, wie ein Satz gebaut ist. Ganz ohne Grammatikregeln.',
  'Ein Rettungssatz ist ehrlicher als eine schlechte Verbindung. Und er wirkt.',
  'Vorbereitung macht 90 Prozent aus. Den Rest schaffen die Rettungssätze.',
  'Du lernst Muster, keine Regeln. So hast du als Kind auch Deutsch gelernt.',
  'Laut sprechen verknüpft Ohr, Mund und Kopf. Genau das braucht dein Gedächtnis.'
];

/* Gesprächsszenen für den KI-Gesprächspartner */
const SZENEN = [
  { id: 'runde', titel: 'Vorstellungsrunde', sub: 'Du stellst einen neuen Ablauf vor. Eine Kollegin aus einem anderen Team stellt Fragen.', start: 'Hi! Thanks for the invitation. What is the new process about?' },
  { id: 'rueckfrage', titel: 'Rückfrage im Chat', sub: 'Ein Kollege versteht einen Schritt nicht und fragt nach.', start: 'Hello! I have a question about step three. Do you have a minute?' },
  { id: 'spontan', titel: 'Spontaner Anruf', sub: 'Jemand ruft unerwartet an und will schnell etwas klären.', start: 'Hi, sorry for calling so suddenly. Is the deadline still Friday?' },
  { id: 'frist', titel: 'Frist verschieben', sub: 'Ein Team braucht mehr Zeit für den Test.', start: 'Good morning. We need more time for the test. Is that possible?' }
];

/* Geführte Gespräche (Business-Englisch ohne KI): der Kollege fragt, du antwortest laut,
   dann zeigt die Sprachwerkstatt passende Antworten aus deinen Sätzen. */
const DIALOGE = [
  { id: 'runde', titel: 'Vorstellungsrunde', sub: 'Du stellst einen neuen Ablauf vor. Eine Kollegin aus einem anderen Team fragt nach.', turns: [
    { en: 'Hi! Thanks for the invitation. What is the new process about?', de: 'Hallo! Danke für die Einladung. Worum geht es beim neuen Ablauf?', a: ['e3d', 'e3a'] },
    { en: 'Is it valid for my team too?', de: 'Gilt er auch für mein Team?', a: ['e3b', 'e6f'] },
    { en: 'What is the biggest change?', de: 'Was ist die größte Änderung?', a: ['e3f', 'e3e'] },
    { en: 'When do you need our feedback?', de: 'Wann braucht ihr unsere Rückmeldung?', a: ['e4c', 'e4d'] },
    { en: 'Thank you, that was very clear.', de: 'Danke, das war sehr klar.', a: ['e8a', 'e8b'] } ] },
  { id: 'rueckfrage', titel: 'Rückfrage im Chat', sub: 'Ein Kollege versteht einen Schritt nicht und fragt nach.', turns: [
    { en: 'Hello! I have a question about step three. Do you have a minute?', de: 'Hallo! Ich habe eine Frage zu Schritt drei. Hast du eine Minute?', a: ['e6a', 'e1c'] },
    { en: 'In our team we do it differently. Is that a problem?', de: 'In unserem Team machen wir das anders. Ist das ein Problem?', a: ['e4b', 'e5f'] },
    { en: 'We do the check on Friday, not on Monday.', de: 'Wir machen die Prüfung freitags, nicht montags.', a: ['e5b', 'e5d'] },
    { en: 'Can you send me the answer in writing?', de: 'Kannst du mir die Antwort schriftlich schicken?', a: ['e5e', 'e1h'] } ] },
  { id: 'spontan', titel: 'Spontaner Anruf', sub: 'Jemand ruft unerwartet an und spricht schnell.', turns: [
    { en: 'Hi, sorry for calling so suddenly. Is the deadline still Friday?', de: 'Hallo, sorry für den spontanen Anruf. Ist die Frist noch Freitag?', a: ['e5c', 'e5d'] },
    { en: 'We need to change the plan before the approval, is that okay with you or do we need to talk to the others first?', de: 'Wir müssen den Plan vor der Freigabe ändern. Ist das okay oder müssen wir erst mit den anderen sprechen?', a: ['e1d', 'e1b'], schnell: true },
    { en: 'We need to change the plan. Is that okay?', de: 'Wir müssen den Plan ändern. Ist das okay?', a: ['e5d', 'e7b'] },
    { en: 'Okay, thanks. Talk to you later.', de: 'Okay, danke. Bis später.', a: ['e8h', 'e8a'] } ] },
  { id: 'frist', titel: 'Frist verschieben', sub: 'Ein Team braucht mehr Zeit für den Test.', turns: [
    { en: 'Good morning. We need more time for the test. Is that possible?', de: 'Guten Morgen. Wir brauchen mehr Zeit für den Test. Geht das?', a: ['e5a', 'e5d'] },
    { en: 'Can we have two more weeks?', de: 'Können wir zwei Wochen mehr bekommen?', a: ['e5g', { en: 'I will ask and come back to you.', de: 'Ich frage nach und melde mich bei dir.', laut: 'Ai wil ask änd kam bäck tu ju.' }] },
    { en: 'Great. Can we talk again tomorrow?', de: 'Super. Können wir morgen noch mal sprechen?', a: ['e7c', 'e7b'] },
    { en: 'Perfect. Thank you!', de: 'Perfekt. Danke!', a: ['e8h', 'e8a'] } ] }
];

/* Lektionen: je 2 Sätze, 4 Lektionen pro Etappe */
const LEKTIONEN = [
  ['Wenn ein Wort fehlt', 'e1a', 'e1b'], ['Zeit gewinnen', 'e1c', 'e1d'], ['Zeigen und ehrlich sein', 'e1e', 'e1f'], ['Geduld und Ausweg', 'e1g', 'e1h'],
  ['Begrüßen', 'e2a', 'e2b'], ['Dich vorstellen', 'e2c', 'e2d'], ['Das Thema nennen', 'e2e', 'e2f'], ['Ablauf und Start', 'e2g', 'e2h'],
  ['Was ersetzt wird', 'e3a', 'e3b'], ['Schritte zeigen', 'e3c', 'e3d'], ['Was neu ist', 'e3e', 'e3f'], ['Wo es steht', 'e3g', 'e3h'],
  ['Prüfen lassen', 'e4a', 'e4b'], ['Fristen nennen', 'e4c', 'e4d'], ['Freigabe und Start', 'e4e', 'e4f'], ['Wer ist zuständig?', 'e4g', 'e4h'],
  ['Gute Frage!', 'e5a', 'e5b'], ['Nachfragen', 'e5c', 'e5d'], ['Später antworten', 'e5e', 'e5f'], ['Nachschauen und ergänzen', 'e5g', 'e5h'],
  ['Danke für die Frage', 'e6a', 'e6b'], ['Was fehlt noch?', 'e6c', 'e6d'], ['Link und Antwort', 'e6e', 'e6f'], ['Verspätet antworten', 'e6g', 'e6h'],
  ['Hörst du mich?', 'e7a', 'e7b'], ['Termin finden', 'e7c', 'e7d'], ['Bildschirm teilen', 'e7e', 'e7f'], ['Zusammenfassen', 'e7g', 'e7h'],
  ['Danke sagen', 'e8a', 'e8b'], ['Wie es weitergeht', 'e8c', 'e8d'], ['Meinung sagen', 'e8e', 'e8f'], ['Gut verabschieden', 'e8g', 'e8h']
].map((x, i) => ({ id: 'l' + (i + 1), n: i + 1, e: Math.floor(i / 4) + 1, t: x[0], s: [x[1], x[2]] }));

/* Situation vor dem Satz, eine Zeile je Lektion (gleiche Reihenfolge wie LEKTIONEN) */
const SIT = ['Mitten im Satz fehlt dir ein Wort.', 'Jemand fragt dich etwas. Du brauchst kurz Zeit.', 'Du zeigst lieber, statt lange zu erklären.', 'Du merkst, dass es gerade hakt.',
  'Der Kick-off beginnt. Du begrüßt alle.', 'Du sagst kurz, wer du bist.', 'Du sagst, worum es heute geht.', 'Du erklärst den Ablauf und legst los.',
  'Du erklärst, was der neue Ablauf ersetzt.', 'Du gehst die Schritte durch.', 'Du zeigst, was neu ist.', 'Jemand sucht etwas. Du sagst, wo es steht.',
  'Du bittest die Teams, etwas zu prüfen.', 'Du nennst die Frist.', 'Es geht um Freigabe und Start.', 'Jemand fragt, wer zuständig ist.',
  'Im Kick-off kommt eine Frage.', 'Du hast die Frage nicht ganz verstanden.', 'Du kannst die Frage gerade nicht beantworten.', 'Du schaust nach und lieferst nach.',
  'Im Chat kommt eine Frage aus einem anderen Team.', 'Im Chat fehlt dir noch eine Angabe.', 'Du schickst im Chat einen Link.', 'Du antwortest im Chat erst spät.',
  'Der Videocall startet, der Ton hakt.', 'Ihr sucht einen Termin.', 'Du teilst deinen Bildschirm.', 'Du fasst kurz zusammen.',
  'Der Termin endet. Du bedankst dich.', 'Du sagst, wie es weitergeht.', 'Du sagst deine Meinung.', 'Du verabschiedest dich.'];

const ABZEICHEN = ['Rettungs-Profi', 'Gastgeber', 'Projekt-Profi', 'Fristen-Fuchs', 'Nachfrage-Meister', 'Chat-Champion', 'Call-Kapitän', 'Abschluss-Ass'];

/* Aussprache-Ecke: Laute, die für Deutsche schwer sind */
const AUSSPRACHE = [
  { id: 'th1', titel: 'Weiches th', wie: 'Zungenspitze locker zwischen die Zähne, dann summen. Klingt fast wie ein weiches „d“.', worte: ['the', 'this', 'that', 'then'], s: ['e2a', 'e3a', 'e1b', 'e4f'] },
  { id: 'th2', titel: 'Hartes th', wie: 'Zungenspitze zwischen die Zähne, dann nur Luft pusten. Kein „s“ und kein „f“.', worte: ['thanks', 'three', 'thank you'], s: ['e2b', 'e3e', 'e8a'] },
  { id: 'w', titel: 'Das englische w', wie: 'Lippen rund machen wie bei „u“, dann öffnen. Nicht wie das deutsche „w“ mit den Zähnen.', worte: ['we', 'work', 'week', 'will', 'what'], s: ['e8d', 'e7c', 'e5e', 'e1a'] },
  { id: 'end', titel: 'Endungen hörbar machen', wie: 'Die letzten Buchstaben deutlich sprechen. „send“ endet mit einem weichen „d“, „need“ auch.', worte: ['send', 'need', 'find', 'mean'], s: ['e1h', 'e6h', 'e3g', 'e5c'] }
];

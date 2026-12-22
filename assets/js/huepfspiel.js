/* Raus aus dem Kuddelmuddel – Hüpfspiel mit dem Prozesswurm (seit 22.12.2026).
   Eigene Welt aus Papier und Büromaterial, alles hier gezeichnet. Figuren: nur die Originalbilder.
   Speichert nichts im Browser, lädt nichts von fremden Seiten. Gezählt werden über zaehlen.js nur
   drei Ereignisse (gestartet, geschafft, geteilt), ohne Punkte und ohne Geräteangaben.
   Aufbau: KERN (Welten und Spielregeln, ohne Bildschirm, wird automatisch durchgespielt),
   danach Zeichnen, Ton und Bedienung. */
(function () {
  "use strict";

  /* KERN-ANFANG */
  const K = 40;                       // ein Kästchen
  const SCHWERKRAFT = 1900, LAUFEN = 265, SPRUNG = 690, SPRUNG2 = 610, FALLEN_MAX = 820;
  const IDEEN_GESAMT = 9;

  function weltBauen(nr) {
    const w = { nr: nr, fest: [], platten: [], gegner: [], haken: [], ideen: [], nadeln: [], federn: [], deko: [],
      steine: [], extras: [], winde: [], loecher: [], start: { x: 2, y: 0 }, ziel: null, laenge: 0, sicht: 520 };
    const boden = (x, b, h) => { w.fest.push({ art: "boden", x: x * K, y: -h * K, b: b * K, h: 500 + h * K }); w.laenge = Math.max(w.laenge, (x + b) * K); };
    const karton = (x, y, b, h, text) => w.fest.push({ art: "karton", x: x * K, y: -(y + h) * K, b: b * K, h: h * K, text: text || "" });
    const platte = (x, y, b, art, mehr) => {
      const p = Object.assign({ art: art, x: x * K, y: -y * K, b: b * K, h: 18, text: "", dx: 0, dy: 0 }, mehr || {});
      p.x0 = p.x; p.y0 = p.y; w.platten.push(p); return p;
    };
    const lift = (x, y, b, hoch, dauer, versatz, text) => platte(x, y, b, "karte", { hub: hoch * K, dauer: dauer, versatz: versatz || 0, text: text });
    const band = (x, y, b, v) => platte(x, y, b, "band", { zug: v });
    const wackel = (x, y, b, text) => platte(x, y, b, "wackel", { text: text, uhr: 0, weg: 0 });
    const haken = (x, y, n) => { for (let i = 0; i < n; i++) w.haken.push({ x: (x + i + 0.5) * K, y: -(y + 0.5) * K }); };
    const bogen = (x, y, n) => { for (let i = 0; i < n; i++) w.haken.push({ x: (x + i + 0.5) * K, y: -(y + 0.5 + Math.sin((i + 0.5) / n * Math.PI) * 1.4) * K }); };
    const idee = (x, y, text) => w.ideen.push({ x: x * K, y: -y * K, text: text });
    const gegner = (art, x, y, mehr) => {
      const m = { stapel: [38, 40], mail: [44, 30], uhr: [40, 44], ball: [38, 38] }[art];
      w.gegner.push(Object.assign({ art: art, x: x * K, y: -(y || 0) * K - m[1], b: m[0], h: m[1], vx: 0, vy: 0, uhr: x % 1.7, wach: false, x0: x * K, y0: -(y || 0) * K - m[1], richtung: -1 }, mehr || {}));
    };
    const nadeln = (x, y, n) => w.nadeln.push({ x: x * K + 5, y: -y * K - 18, b: n * K - 10, h: 18 });
    const feder = (x, y) => w.federn.push({ x: x * K, y: -y * K - 20, b: 52, h: 20, uhr: 0 });
    const deko = (art, x, y, mehr) => w.deko.push(Object.assign({ art: art, x: x * K, y: -y * K }, mehr || {}));
    const schild = (x, y, zeilen) => deko("schild", x, y, { zeilen: zeilen });
    const stein = (x, y) => w.steine.push({ x: x * K, y: -y * K });
    const extra = (art, x, y) => w.extras.push({ art: art, x: x * K, y: -y * K });

    if (nr === 0) {                   // Zettelwiese: Prozesse
      boden(0, 18, 0); haken(6, 1, 3); schild(5, 0, ["Häkchen", "sammeln"]);
      schild(13, 0, ["In der Luft", "nochmal springen"]); bogen(17, 1.6, 5);
      boden(21, 10, 0); schild(23.4, 0, ["Zettelstapel?", "Hüpf drauf"]); gegner("stapel", 28, 0);
      platte(25, 2.5, 3, "ordner"); haken(25, 3, 3);
      boden(31, 7, 1); boden(38, 7, 2); haken(33, 2, 3); gegner("stapel", 40, 2); feder(43, 2);
      boden(45, 10, 0); platte(45.5, 7.2, 4, "lineal"); haken(45.5, 7.8, 2); idee(48.6, 8.3, "Frag fünfmal Warum.");
      deko("graete", 47, -1.6); gegner("stapel", 51, 0); gegner("mail", 53, 2.2); bogen(54, 1.6, 5);
      boden(58, 14, 0); stein(60, 0);
      deko("warum", 62, -1, { text: "Warum?" }); deko("warum", 64.2, -1.5, { text: "Warum?" }); deko("warum", 66.4, -2, { text: "Warum?" });
      deko("warum", 68.6, -2.5, { text: "Warum?" }); deko("warum", 70.4, -1.2, { text: "Ach so." });
      nadeln(65, 0, 2); bogen(64, 1.8, 4); gegner("stapel", 69, 0);
      platte(73.2, 1, 3, "ordner"); lift(77.4, 1, 3, 2, 4, 0, "In Arbeit"); haken(73.7, 1.8, 2); haken(77.9, 4.2, 2);
      boden(82, 9, 0); karton(85, 0, 2, 1, "Ablage"); karton(87, 0, 3, 2, "Ablage P"); platte(83.5, 5.6, 2.6, "lineal");
      w.loecher.push({ x: 84.8 * K, y: -7 * K, zx: 95 * K, zy: -14 * K });
      platte(93, 12.5, 7, "wolke"); platte(101.5, 13.5, 4, "wolke"); haken(96, 13.2, 4); haken(101.5, 14.2, 3); idee(105, 15, "Erst wegwerfen, dann sortieren."); deko("fuenf", 96.5, 12.5);
      boden(91, 12, 1); extra("faden", 93, 3.2); haken(94.5, 2, 6); gegner("stapel", 97, 1); gegner("stapel", 100, 1); bogen(102, 2.2, 5);
      boden(106, 8, 0); platte(107, 2.6, 2.6, "ordner"); platte(110.4, 5, 2.6, "lineal"); haken(107.3, 3.2, 2); idee(111.7, 6.2, "Ein Blatt pro Ablauf reicht.");
      gegner("mail", 111, 1.6); boden(114, 20, 0); gegner("stapel", 119, 0); haken(116, 1, 4); w.ziel = 124 * K;
      deko("ballon", 30, 9, { text: "Wozu denn Ordnung?" }); deko("ballon", 88, 9.5, { text: "Zettel sind Freiheit!" });
    } else if (nr === 1) {            // Halle: Lean
      boden(0, 13, 0); schild(5, 0, ["Hier liegt", "alles doppelt"]); haken(8, 1, 3);
      band(13.5, 0.6, 6, 70); haken(14.5, 1.4, 4);
      boden(20, 22, 0); schild(21, 0, ["Warten kostet.", "Hüpf drauf"]); gegner("uhr", 26, 0);
      karton(30, 0, 2, 1, "zu viel"); karton(32, 0, 2, 2, "noch mehr"); karton(34, 0, 2, 3, "reicht nie"); haken(30.5, 1.5, 1); haken(32.5, 2.5, 1); haken(34.5, 3.5, 1);
      platte(37.5, 5.8, 2.6, "lineal"); idee(38.8, 7, "Weniger Vorrat, mehr Platz."); gegner("stapel", 40, 0);
      boden(42, 14, -1); nadeln(44, -1, 11); band(42.8, 1, 5, -55); band(49.2, 2.2, 5.4, 85); haken(43.5, 1.8, 4); haken(50, 3, 4);
      boden(56, 14, 0); stein(57.4, 0); platte(60, 2.8, 2.6, "ordner"); platte(63.4, 5.2, 2.6, "lineal"); idee(64.7, 6.4, "Alles hat seinen Platz."); haken(60.3, 3.4, 2);
      gegner("uhr", 62, 0); gegner("mail", 66, 2); gegner("stapel", 67.5, 0); extra("kaffee", 69, 0.7);
      lift(71, 0.8, 3, 1.6, 4, 0, "Offen"); lift(75.4, 1.2, 3, 2, 4.6, 1, "In Arbeit"); lift(80, 0.8, 3, 1.8, 4.2, 2, "Fertig"); haken(71.5, 3.2, 2); haken(75.9, 4.2, 2); haken(80.5, 3.4, 2);
      boden(84, 16, 0); schild(85.5, 0, ["Nur eins", "zur Zeit"]); extra("faden", 88, 2.4); gegner("uhr", 90, 0); gegner("mail", 92.5, 1.4); gegner("stapel", 94, 0); gegner("mail", 95.6, 2.4); haken(89, 1, 6);
      karton(97, 0, 2, 2, "Retoure");
      band(100.8, 1, 4, 100); band(106, 2.2, 4, 100); haken(101.2, 1.8, 3); haken(106.4, 3, 3);
      boden(110.6, 8, 1); platte(112, 4.2, 2.6, "ordner"); gegner("stapel", 116, 1); platte(115.4, 6.6, 2.4, "lineal"); idee(116.6, 7.8, "Kurze Wege sparen Zeit.");
      boden(118.6, 20, 0); haken(120, 1, 4); gegner("uhr", 123, 0); w.ziel = 128 * K;
      deko("fenster", 47, 7, { text: "Vielleicht brauch ich das noch!" }); deko("fenster", 104, 7.5, { text: "Lager? Das ist Vorfreude." });
    } else if (nr === 2) {            // Baustelle: Projekt und Wandel
      boden(0, 11, 0); schild(5, 0, ["Baustelle", "Wandel"]); haken(7, 1, 3);
      const g = (x, y, b, text, farbe) => platte(x, y, b, "gantt", { text: text, farbe: farbe });
      g(12, 0.8, 5, "Planen", "#3E8E7E"); g(16.5, 2.4, 5, "Bauen", "#D9822B"); g(21, 4, 5, "Testen", "#6A3FA3"); g(25.6, 5.6, 4, "Feiern", "#C24B4B");
      haken(13, 1.6, 3); haken(17.5, 3.2, 3); haken(22, 4.8, 3); idee(28.4, 6.9, "Feiern gehört in den Plan.");
      boden(28, 11, 0); schild(29.5, 0, ["Änderungswünsche", "rollen an"]); gegner("ball", 37, 0); gegner("ball", 38.6, 0);
      wackel(40, 0.6, 2.4, "Termin"); wackel(43.4, 1.2, 2.4, "Termin?"); wackel(46.8, 1.6, 2.4, "Termin!"); haken(40.7, 1.6, 1); haken(44.1, 2.2, 1); haken(47.5, 2.6, 1);
      boden(50.4, 11, 0); stein(51.6, 0); platte(56, 3, 2.6, "mauer", { h: 3 * K, voll: true, uhr: 0, weg: 0, text: "Haben wir|immer so|gemacht" }); haken(56.8, 3.6, 1); gegner("stapel", 60, 0);
      ["Planen", "Machen", "Prüfen", "Anpassen"].forEach((t, i) => platte(0, 0, 2.7, "rad", { mx: 68 * K, my: -4.4 * K, r: 3.7 * K, winkel: i * Math.PI / 2, text: t }));
      deko("radnabe", 68, 4.4); idee(68, 10, "Machen, prüfen, besser machen."); haken(67, 6.2, 2);
      boden(74.8, 6.2, 0); gegner("mail", 78, 1.6);
      boden(81, 3, 2); schild(82.5, 2, ["Schock"]); boden(84, 3, 1); schild(85.5, 1, ["Nein!"]); boden(87, 7, -1); schild(88.4, -1, ["Tal der", "Tränen"]); extra("kaffee", 90.4, -0.2); nadeln(91.6, -1, 1); haken(89.5, 1, 3);
      boden(94, 3, 1); schild(95.5, 1, ["Ach so"]); boden(97, 5, 3); schild(98.2, 3, ["Geht doch"]); stein(100.7, 3);
      w.winde.push({ x: 102.4 * K, y: -9 * K, b: 5 * K, h: 16 * K }); deko("windschild", 101.8, 3); bogen(102.4, 5, 5);
      boden(107.8, 13, 2); gegner("ball", 116, 2); gegner("ball", 118.5, 2); gegner("mail", 112, 3.6); platte(110, 5, 2.6, "lineal"); extra("faden", 111.3, 6); haken(113, 3, 4);
      boden(120.8, 20, 0); haken(122, 1, 4); gegner("stapel", 126, 0); w.ziel = 131 * K;
      deko("ballon", 34, 9, { text: "Ich hab da noch eine Idee!" }); deko("ballon", 92, 9, { text: "Früher war alles bunter!" });
    } else {                          // Kuddelmuddels Büro
      boden(0, 16, 0); w.sicht = 640; w.laenge = 16 * K; w.boss = true;
      platte(1.2, 2.5, 3, "ordner"); platte(11.8, 2.5, 3, "ordner"); w.start = { x: 2, y: 0 };
    }
    return w;
  }

  function neuerStand(nr, mit) {
    const w = weltBauen(nr);
    return Object.assign({
      nr: nr, w: w, zeit: 0, saat: 7 + nr, ereignisse: [],
      p: { x: w.start.x * K, y: -58, vx: 0, vy: 0, b: 36, h: 58, boden: false, coyote: 0, puffer: 0, doppelt: true, blick: 1, unverw: 0, faden: 0, traeger: null, steht: 0, reihe: 0, lief: 0, sicher: { x: w.start.x * K, y: -58 } },
      speicher: { x: w.start.x * K, y: -58 }, wuerfe: [], fertig: 0, boss: w.boss ? bossNeu() : null,
      punkte: 0, haken: 0, ideen: 0, nerven: 3, anlaeufe: 0, spielzeit: 0, ideenTexte: []
    }, mit || {});
  }
  function bossNeu() { return { x: 11 * K, b: 124, h: 168, vx: 0, y: 0, vy: 0, leben: 3, unverw: 1.4, plan: "pause", uhr: 2.2, zug: 0, ziel: 0, ende: 0, schuss: 0 }; }

  function zufall(S) { S.saat = (S.saat * 16807) % 2147483647; return S.saat / 2147483647; }
  const trifft = (a, b) => a.x < b.x + b.b && a.x + a.b > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const melde = (S, art, mehr) => S.ereignisse.push(Object.assign({ art: art }, mehr || {}));

  function schaden(S, grund, vonX) {
    const p = S.p;
    if (p.unverw > 0 || S.fertig || S.nerven <= 0) return;
    S.nerven--; p.unverw = 1.8; p.reihe = 0;
    if (grund !== "loch") { p.vy = -380; p.vx = (p.x + p.b / 2 < vonX ? -1 : 1) * 260; p.boden = false; p.traeger = null; }
    melde(S, S.nerven > 0 ? "autsch" : "nervenweg", { grund: grund, x: p.x, y: p.y });
  }
  function anStelle(S, o) { const p = S.p; p.x = o.x; p.y = o.y; p.vx = 0; p.vy = 0; p.boden = false; p.traeger = null; p.doppelt = true; p.unverw = 2; }
  function weiterAbStein(S) {
    S.nerven = 3; S.anlaeufe++; S.wuerfe = [];
    if (S.boss) { const leben = S.boss.leben; S.boss = bossNeu(); S.boss.leben = leben; }
    S.w.platten.forEach(q => { if (q.weg) { q.weg = 0; q.uhr = 0; } });
    anStelle(S, S.speicher);
  }

  // Ist hier etwas Festes? (für Gegner)
  function festBei(S, x, y) {
    for (const f of S.w.fest) if (x > f.x && x < f.x + f.b && y > f.y && y < f.y + f.h) return f;
    return null;
  }

  function platteBewegen(S, q, dt) {
    const ax = q.x, ay = q.y;
    if (q.art === "karte") q.y = q.y0 - (0.5 - 0.5 * Math.cos((S.zeit + q.versatz) / q.dauer * Math.PI * 2)) * q.hub;
    else if (q.art === "rad") { const a = q.winkel + S.zeit * 0.55; q.x = q.mx + Math.cos(a) * q.r - q.b / 2; q.y = q.my + Math.sin(a) * q.r; }
    else if (q.art === "wackel" || q.art === "mauer") {
      if (q.weg) { q.weg += dt; if (q.weg > 3.2 && q.art === "wackel") { q.weg = 0; q.uhr = 0; } }
      else if (q.uhr) { q.uhr += dt; if (q.uhr > 0.75) { q.weg = dt; melde(S, "broeckelt", { x: q.x, y: q.y, b: q.b, mauer: q.art === "mauer" }); if (q.art === "mauer") S.punkte += 100; } }
    }
    q.dx = q.x - ax; q.dy = q.y - ay;
  }

  function rechnen(S, ein, dt) {
    const w = S.w, p = S.p;
    S.zeit += dt;
    if (!S.fertig) S.spielzeit += dt;
    for (const q of w.platten) platteBewegen(S, q, dt);

    // --- Prozesswurm ---
    const amEnde = S.fertig > 0;
    const links = !amEnde && ein.links, rechts = !amEnde && ein.rechts;
    const soll = (rechts ? LAUFEN : 0) - (links ? LAUFEN : 0);
    const kraft = p.boden ? 2300 : 1700;
    if (p.vx < soll) p.vx = Math.min(soll, p.vx + kraft * dt); else if (p.vx > soll) p.vx = Math.max(soll, p.vx - kraft * dt);
    if (soll) p.blick = soll > 0 ? 1 : -1;
    p.coyote = p.boden ? 0.11 : Math.max(0, p.coyote - dt);
    p.puffer = !amEnde && ein.sprungNeu ? 0.13 : Math.max(0, p.puffer - dt);
    p.unverw = Math.max(0, p.unverw - dt);
    p.faden = Math.max(0, p.faden - dt);
    if (p.puffer > 0) {
      if (p.coyote > 0) { p.vy = -SPRUNG; p.boden = false; p.coyote = 0; p.puffer = 0; p.traeger = null; p.haelt = true; melde(S, "sprung"); }
      else if (p.doppelt) { p.vy = -SPRUNG2; p.doppelt = false; p.puffer = 0; p.haelt = true; melde(S, "sprung2", { x: p.x + p.b / 2, y: p.y + p.h }); }
    }
    if (p.haelt && !ein.sprung) { if (p.vy < -260) p.vy = -260; p.haelt = false; }
    if (p.vy >= 0) p.haelt = false;
    p.vy = Math.min(FALLEN_MAX, p.vy + SCHWERKRAFT * dt);
    for (const wi of w.winde) if (trifft(p, wi)) { p.vy = Math.max(-430, p.vy - 3300 * dt); p.doppelt = true; }

    let dx = p.vx * dt, dy = p.vy * dt;
    if (p.traeger) { dx += p.traeger.dx + (p.traeger.zug || 0) * dt; if (p.boden) p.y += p.traeger.dy; }
    // waagerecht
    p.x += dx;
    for (const f of w.fest) if (trifft(p, f)) { if (dx > 0) p.x = f.x - p.b; else if (dx < 0) p.x = f.x + f.b; p.vx = 0; }
    for (const q of w.platten) if (q.voll && !q.weg && trifft(p, q)) { if (dx > 0) p.x = q.x - p.b; else if (dx < 0) p.x = q.x + q.b; p.vx = 0; }
    if (p.x < 0) { p.x = 0; p.vx = 0; }
    if (p.x > w.laenge - p.b) { p.x = w.laenge - p.b; p.vx = 0; }
    // senkrecht
    const unten = p.y + p.h;
    p.y += dy;
    const stand = p.boden; p.boden = false; let traeger = null;
    for (const f of w.fest) if (trifft(p, f)) {
      if (dy >= 0) { p.y = f.y - p.h; p.vy = 0; p.boden = true; traeger = null; if (p.x > f.x + 20 && p.x + p.b < f.x + f.b - 20) p.fest = f; else p.fest = null; }
      else { p.y = f.y + f.h; p.vy = 0; }
    }
    if (p.vy >= 0 && !(p.boden)) for (const q of w.platten) {
      if (q.weg) continue;
      if (p.x + p.b > q.x + 4 && p.x < q.x + q.b - 4 && unten <= q.y + 7 + Math.abs(q.dy) && p.y + p.h >= q.y) {
        p.y = q.y - p.h; p.vy = 0; p.boden = true; traeger = q; p.fest = null;
        if ((q.art === "wackel" || q.art === "mauer") && !q.uhr) { q.uhr = dt; melde(S, "wackelt"); }
      }
    }
    p.traeger = traeger;
    if (p.boden) {
      p.doppelt = true; p.reihe = 0;
      if (!stand) melde(S, "landung", { x: p.x + p.b / 2, y: p.y + p.h });
      if (p.fest && p.fest.art === "boden" && !w.nadeln.some(n => Math.abs(n.x + n.b / 2 - p.x) < n.b / 2 + 70)) p.sicher = { x: p.x, y: p.y };
    }
    p.lief += Math.abs(p.vx) * dt;
    p.steht = Math.abs(p.vx) < 5 && p.boden && !amEnde ? p.steht + dt : 0;
    if (p.y > 260) {
      schaden(S, "loch", 0); p.unverw = 0;
      if (S.nerven > 0) { anStelle(S, p.sicher); }
      else { p.vy = 0; p.y = 260; return; }
    }
    if (S.nerven <= 0) return;

    // --- Sammeln ---
    const mx = p.x + p.b / 2, my = p.y + p.h / 2, zieh = p.faden > 0 ? 170 : 0;
    for (const h of w.haken) {
      if (h.weg) continue;
      const ax = mx - h.x, ay = my - h.y, a = Math.hypot(ax, ay);
      if (zieh && a < zieh) { h.x += ax / a * 620 * dt; h.y += ay / a * 620 * dt; }
      if (Math.abs(ax) < 36 && Math.abs(ay) < 44) { h.weg = true; S.haken++; S.punkte += 10; melde(S, "haken", { x: h.x, y: h.y }); }
    }
    for (const i of w.ideen) if (!i.weg && Math.abs(mx - i.x) < 42 && Math.abs(my - i.y) < 50) { i.weg = true; S.ideen++; S.punkte += 200; S.ideenTexte.push(i.text); melde(S, "idee", { x: i.x, y: i.y, text: i.text }); }
    for (const x of w.extras) if (!x.weg && Math.abs(mx - x.x) < 40 && Math.abs(my - x.y) < 50) {
      x.weg = true;
      if (x.art === "kaffee") { S.nerven = Math.min(3, S.nerven + 1); melde(S, "kaffee", { x: x.x, y: x.y }); }
      else { p.faden = 8; melde(S, "faden", { x: x.x, y: x.y }); }
    }
    for (const s of w.steine) if (!s.an && mx > s.x) { s.an = true; S.speicher = { x: s.x, y: s.y - p.h }; melde(S, "stein", { x: s.x, y: s.y }); }
    for (const f of w.federn) {
      f.uhr = Math.max(0, f.uhr - dt);
      if (p.vy > 0 && trifft(p, f) && unten < f.y + 14) { p.vy = -1010; p.boden = false; p.doppelt = true; p.haelt = false; p.traeger = null; f.uhr = 0.35; melde(S, "feder", { x: f.x + 26, y: f.y }); }
    }
    for (const n of w.nadeln) if (trifft(p, n)) { if (p.faden > 0) { p.vy = -420; } else schaden(S, "nadel", n.x + n.b / 2); }
    for (const l of w.loecher) if (Math.hypot(mx - l.x, my - l.y) < 40) { anStelle(S, { x: l.zx, y: l.zy }); melde(S, "wurmloch", { x: l.zx, y: l.zy }); }

    gegnerRechnen(S, dt, unten, mx, my);
    if (S.boss) bossRechnen(S, dt, unten, mx);

    if (w.ziel && !S.fertig && p.x > w.ziel + 96 && p.boden) { S.fertig = dt; S.punkte += S.nerven * 50; melde(S, "ziel"); }
    if (S.fertig) S.fertig += dt;
  }

  function draufgehuepft(S, g, unten) { return S.p.vy > 0 && unten <= g.y + 20 && trifft(S.p, g); }
  function abprallen(S) {
    const p = S.p; p.vy = -560; p.boden = false; p.doppelt = true; p.reihe++;
    return p.reihe;
  }

  function gegnerRechnen(S, dt, unten, mx) {
    const p = S.p;
    for (const g of S.w.gegner) {
      if (g.weg) { g.weg += dt; continue; }
      if (!g.wach) { if (Math.abs(g.x - p.x) < 640) g.wach = true; else continue; }
      g.uhr += dt;
      if (g.art === "stapel") {
        g.x += g.richtung * 52 * dt;
        const vorn = g.richtung > 0 ? g.x + g.b + 3 : g.x - 3;
        if (!festBei(S, vorn, g.y + g.h + 6) || festBei(S, vorn, g.y + g.h - 8) || Math.abs(g.x - g.x0) > 130) { g.x -= g.richtung * 104 * dt; g.richtung *= -1; }
      } else if (g.art === "mail") {
        g.x = g.x0 + Math.sin(g.uhr * 1.1) * 62; g.y = g.y0 + Math.sin(g.uhr * 2.6) * 22; g.richtung = Math.cos(g.uhr * 1.1) > 0 ? 1 : -1;
      } else if (g.art === "uhr") {
        const u = g.uhr % 1.9; g.klingelt = u > 1.05 && u < 1.3;
        g.y = g.y0 - (u > 1.3 ? Math.sin((u - 1.3) / 0.6 * Math.PI) * 74 : 0);
      } else if (g.art === "ball") {
        g.vx = -118; g.vy += SCHWERKRAFT * dt; g.x += g.vx * dt; g.y += g.vy * dt;
        const f = festBei(S, g.x + g.b / 2, g.y + g.h); if (f && g.vy >= 0 && g.y + g.h - f.y < 24) { g.y = f.y - g.h; g.vy = 0; }
        if (g.y > 300) { g.weg = 9; continue; }
      }
      if (!trifft(p, g)) continue;
      if (p.faden > 0 || draufgehuepft(S, g, unten)) {
        g.weg = dt;
        const n = p.faden > 0 ? 1 : abprallen(S), pkt = 50 * Math.min(8, n);
        S.punkte += pkt; melde(S, "sortiert", { gegner: g.art, x: g.x + g.b / 2, y: g.y, punkte: pkt, reihe: n });
      } else if (p.vy <= 0 || unten > g.y + 20) schaden(S, g.art, g.x + g.b / 2);
    }
  }

  /* Endgegner: Doktor Kuddelmuddel auf seinem rollenden Schreibtisch. Drei Treffer, dann Frieden. */
  function bossRechnen(S, dt, unten, mx) {
    const k = S.boss, p = S.p, rand = 16 * K;
    if (k.ende) { k.ende += dt; S.wuerfe = []; k.x += (rand - 200 - k.x) * Math.min(1, dt * 2); if (k.ende > 0.5) p.x += (rand - 330 - p.x) * Math.min(1, dt * 2.5); return; }
    k.unverw = Math.max(0, k.unverw - dt); k.uhr -= dt;
    const stufe = 4 - k.leben;                         // 1, 2, 3
    if (k.plan === "pause" && k.uhr <= 0) {
      k.zug++;
      if (stufe === 3 && k.zug % 3 === 0) { k.plan = "regen"; k.uhr = 2.6; k.schuss = 0; melde(S, "ruft", { text: "Alles auf einmal!" }); }
      else if (k.zug % 2 === 0) { k.plan = "anlauf"; k.uhr = 0.95; k.ziel = k.x + k.b / 2 > rand / 2 ? 14 : rand - k.b - 14; melde(S, "ruft", { text: "Platz da!" }); }
      else { k.plan = "wurf"; k.uhr = 0.55; k.schuss = stufe; }
    } else if (k.plan === "wurf" && k.uhr <= 0) {
      const sx = k.x + k.b / 2, weite = mx - sx, t = 0.95 + zufall(S) * 0.2;
      S.wuerfe.push({ art: "ball", x: sx - 15, y: k.y - 150, b: 30, h: 30, vx: weite / t, vy: -430, alter: 0 });
      melde(S, "wurf"); k.schuss--;
      if (k.schuss > 0) k.uhr = 0.55; else { k.plan = "pause"; k.uhr = 1.5; }
    } else if (k.plan === "anlauf" && k.uhr <= 0) { k.plan = "rollt"; melde(S, "rollt"); }
    else if (k.plan === "rollt") {
      const v = 210 + stufe * 45, r = k.ziel > k.x ? 1 : -1; k.x += r * v * dt;
      if ((k.ziel - k.x) * r <= 0) { k.x = k.ziel; k.plan = "pause"; k.uhr = 1.7; melde(S, "rums"); }
    } else if (k.plan === "regen") {
      if (k.uhr < 2.2 - k.schuss * 0.42 && k.schuss < 5) {
        const x = 30 + ((k.schuss * 0.37 + zufall(S) * 0.3) % 1) * (rand - 80);
        S.wuerfe.push({ art: "blatt", x: x, y: -470, b: 34, h: 26, vx: 0, vy: 0, warte: 0.6, alter: 0 }); k.schuss++;
      }
      if (k.uhr <= 0) { k.plan = "pause"; k.uhr = 1.7; }
    }
    // Wurfgeschosse
    for (const g of S.wuerfe) {
      g.alter += dt;
      if (g.art === "ball") {
        g.vy += 1000 * dt; g.x += g.vx * dt; g.y += g.vy * dt;
        if (g.y + g.h > 0) { g.y = -g.h; g.vy = -g.vy * 0.35; g.vx *= 0.6; }
        if (g.alter > 2.4) g.weg = true;
      } else { if (g.warte > 0) g.warte -= dt; else g.y += 330 * dt; if (g.y + g.h > 0) { g.weg = true; melde(S, "blatt", { x: g.x + 17, y: 0 }); } }
      if (g.weg || !trifft(p, g)) continue;
      if (draufgehuepft(S, g, unten)) { g.weg = true; abprallen(S); S.punkte += 20; melde(S, "sortiert", { gegner: g.art, x: g.x + 15, y: g.y, punkte: 20, reihe: 1 }); }
      else { g.weg = true; schaden(S, "ball", g.x + g.b / 2); }
    }
    S.wuerfe = S.wuerfe.filter(g => !g.weg);
    // Kopf und Schreibtisch
    const kopf = { x: k.x + 26, y: k.y - k.h, b: k.b - 52, h: 50 }, tisch = { x: k.x + 8, y: k.y - 104, b: k.b - 16, h: 104 };
    if (p.vy > 0 && unten <= kopf.y + 30 && trifft(p, kopf)) {
      p.vy = -660; p.vx = (mx < k.x + k.b / 2 ? -1 : 1) * 300; p.boden = false; p.doppelt = true;
      if (k.unverw <= 0) {
        k.leben--; k.unverw = 2.2; k.plan = "pause"; k.uhr = 1.9; k.zug = 0; S.wuerfe = []; S.punkte += 300;
        melde(S, "treffer", { x: k.x + k.b / 2, y: k.y - k.h, leben: k.leben });
        if (k.leben <= 0) { k.ende = dt; S.fertig = dt; S.punkte += S.nerven * 100; p.unverw = 9; melde(S, "frieden"); }
      }
    } else if (k.unverw <= 0 && (trifft(p, tisch) || trifft(p, kopf))) schaden(S, "tisch", k.x + k.b / 2);
  }
  /* KERN-ENDE */

  const $ = id => document.getElementById(id);
  const feld = $("hu-feld");
  if (!feld || !feld.getContext) return;
  const c = feld.getContext("2d", { alpha: false });
  const ruhig = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finger = window.matchMedia && !matchMedia("(hover: hover) and (pointer: fine)").matches;
  const el = { bereich: $("huepf"), punkte: $("hu-punkte"), haken: $("hu-haken"), ideen: $("hu-ideen"), nerven: $("hu-nerven"), tafel: $("hu-tafel"),
    titel: $("hu-titel"), text: $("hu-text"), start: $("hu-start"), teilen: $("hu-teilen"), weiter: $("hu-weiter"), meldung: $("hu-meldung"), ton: $("hu-ton"), zu: $("hu-zu"), pause: $("hu-pause"),
    kopfbild: $("hu-kopfbild"), figuren: $("hu-figuren") };

  // Originalbilder der Figuren (nie verändert, nur bewegt)
  const bildP = new Image(); bildP.src = "../../assets/img/prozesswurm-gross.webp";
  const bildK = new Image(); bildK.src = "../../assets/img/kuddelmuddel.webp";

  const WELTEN = [
    { name: "Zettelwiese", thema: "Prozesse", himmel: ["#A9DCE8", "#DDF0E4", "#FBF1D2"], erde: ["#C58A5C", "#B0764A"], rand: "#3F9A55", rand2: "#7CC36B", linie: "rgba(255,240,215,.35)" },
    { name: "Halle Überfluss", thema: "Lean", himmel: ["#F6E3C3", "#F1D3A4", "#E6B981"], erde: ["#6B7D86", "#56676F"], rand: "#F0B93A", rand2: "#3B474D", linie: "rgba(255,255,255,.14)" },
    { name: "Baustelle Wandel", thema: "Projekt und Veränderung", himmel: ["#4A3A7C", "#C4607A", "#F9BE74"], erde: ["#7A5540", "#643F2F"], rand: "#E08A35", rand2: "#F6B75C", linie: "rgba(255,220,180,.2)" },
    { name: "Kuddelmuddels Büro", thema: "Das große Durcheinander", himmel: ["#241F48", "#352C66", "#4B3A7E"], erde: ["#7B5641", "#664534"], rand: "#A97850", rand2: "#C79468", linie: "rgba(0,0,0,.18)" }
  ];
  const SORTIERT = { stapel: "Abgelegt", mail: "Beantwortet", uhr: "Wartezeit weg", ball: "Eingeplant", blatt: "Abgeheftet" };
  const NERVENWEG = ["Siehst du? Chaos hält jung.", "Das war knapp. Fast ordentlich.", "Pause? Hab ich erfunden.", "Nochmal! Ich schau so gern zu."];
  const TREFFER = ["Aua! Moment, war das eine Idee?", "Mein schönes Durcheinander!"];

  let S = null, zustand = "bereit";           // bereit | laeuft | pause | wechsel | nerven | vorbei
  let gesamt = null, best = 0, gezaehlt = false, tonAn = true;
  let teilchen = [], texte = [], blasen = [], spur = [], falter = [], ruettel = 0, kamera = { x: 0, y: 0 }, blende = 0, titelUhr = 0, uhr = 0;

  /* ---------- Ton: alles selbst erzeugt ---------- */
  let audio = null, musikUhr = 0, musikZeit = 0, takt = 0;
  function tonBereit() {
    if (!tonAn) return;
    try { if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === "suspended") audio.resume(); } catch (e) { audio = null; }
  }
  function klang(f, dauer, art, laut, wann, bis) {
    if (!tonAn || !audio) return;
    const t = audio.currentTime + (wann || 0), o = audio.createOscillator(), g = audio.createGain();
    o.type = art || "sine"; o.frequency.setValueAtTime(f, t); if (bis) o.frequency.exponentialRampToValueAtTime(bis, t + dauer);
    g.gain.setValueAtTime(laut || 0.07, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + dauer + 0.02);
  }
  const TOENE = {
    sprung: () => klang(250, 0.16, "triangle", 0.07, 0, 460), sprung2: () => klang(380, 0.18, "triangle", 0.07, 0, 720),
    haken: () => { klang(1040, 0.05, "square", 0.018); klang(1390, 0.09, "sine", 0.05, 0.045); },
    idee: () => [523, 659, 784, 1175].forEach((f, i) => klang(f, 0.25, "sine", 0.07, i * 0.08)),
    sortiert: () => { klang(330, 0.07, "square", 0.03, 0, 180); klang(700, 0.12, "triangle", 0.06, 0.05, 900); },
    autsch: () => klang(260, 0.3, "sawtooth", 0.045, 0, 90), feder: () => klang(180, 0.35, "triangle", 0.09, 0, 950),
    kaffee: () => [392, 494, 587].forEach((f, i) => klang(f, 0.2, "sine", 0.06, i * 0.07)), faden: () => [440, 554, 659, 880, 1109].forEach((f, i) => klang(f, 0.18, "triangle", 0.06, i * 0.06)),
    stein: () => { klang(587, 0.14, "triangle", 0.06); klang(880, 0.28, "triangle", 0.06, 0.12); }, broeckelt: () => klang(140, 0.25, "square", 0.035, 0, 60),
    wurmloch: () => klang(900, 0.6, "sine", 0.07, 0, 120), wurf: () => klang(520, 0.14, "triangle", 0.05, 0, 260), rums: () => klang(90, 0.22, "square", 0.05, 0, 45),
    treffer: () => { klang(200, 0.12, "square", 0.05, 0, 420); klang(660, 0.2, "triangle", 0.07, 0.1, 990); },
    ziel: () => [523, 659, 784, 659, 1047].forEach((f, i) => klang(f, 0.22, "triangle", 0.07, i * 0.11)), nervenweg: () => klang(300, 0.7, "sawtooth", 0.04, 0, 70),
    frieden: () => [392, 494, 587, 784, 988, 1175].forEach((f, i) => klang(f, 0.5, "triangle", 0.06, i * 0.13))
  };
  // Leise Begleitung: gezupfte Töne aus einer Fünftonreihe, jede Welt mit eigener Stimmung
  const MUSIK = [
    { t: 0.27, g: 196, reihe: [0, 2, 4, 7, 9], bass: [0, 9, 5, 7] }, { t: 0.22, g: 174.6, reihe: [0, 3, 5, 7, 10], bass: [0, 0, 5, 3] },
    { t: 0.25, g: 220, reihe: [0, 2, 3, 7, 9], bass: [0, 5, 7, 3] }, { t: 0.19, g: 146.8, reihe: [0, 1, 5, 6, 8], bass: [0, 1, 0, 6] }];
  const MUSTER = [0, 2, 1, 3, -1, 2, 4, -1, 1, 3, -1, 0, 2, -1, 3, 1];
  function musik() {
    if (!audio || !tonAn || zustand !== "laeuft") { musikZeit = 0; return; }
    const m = MUSIK[S.nr]; if (!musikZeit || musikZeit < audio.currentTime) musikZeit = audio.currentTime + 0.05;
    while (musikZeit < audio.currentTime + 0.35) {
      const teil = Math.floor(takt / 8), wann = musikZeit - audio.currentTime, n = MUSTER[(takt + (teil % 3) * 5) % 16], b = m.bass[Math.floor(takt / 16) % 4];
      if (takt % 4 === 0) klang(m.g / 2 * Math.pow(2, b / 12), m.t * 2.4, "triangle", 0.035, wann);
      if (n >= 0) klang(m.g * 2 * Math.pow(2, (m.reihe[(n + teil) % 5] + (b > 6 ? b - 12 : b)) / 12), m.t * 1.4, "sine", 0.018, wann);
      takt++; musikZeit += m.t;
    }
  }

  /* ---------- Meldungen und Zählung ---------- */
  let meldUhr = 0;
  function sagen(text, dauer) { el.meldung.textContent = text; el.meldung.classList.add("sichtbar"); clearTimeout(meldUhr); meldUhr = setTimeout(() => el.meldung.classList.remove("sichtbar"), dauer || 2200); }
  function zaehlen(pfad, titel) { if (window.goatcounter && window.goatcounter.count) { try { window.goatcounter.count({ path: pfad, title: titel, event: true }); } catch (e) { /* egal */ } } }
  let letzte = "";
  function anzeigen() {
    const neu = [S.punkte, S.haken, S.ideen, S.nerven].join();
    if (neu === letzte) return; letzte = neu;
    el.punkte.textContent = S.punkte; el.haken.textContent = S.haken; el.ideen.textContent = S.ideen + "/" + IDEEN_GESAMT;
    el.nerven.setAttribute("aria-label", S.nerven + " von 3"); Array.prototype.forEach.call(el.nerven.children, (e, i) => e.classList.toggle("weg", i >= S.nerven));
  }

  /* ---------- Zeichnen: Grundformen ---------- */
  let schaerfe = 2, dpr = 1, bw = 600, bh = 500, mass = 1, VW = 600, VH = 500;
  function messen() {
    const r = feld.getBoundingClientRect(); if (!r.width) return;
    dpr = Math.min(window.devicePixelRatio || 1, schaerfe); bw = Math.round(r.width); bh = Math.round(r.height);
    feld.width = Math.round(bw * dpr); feld.height = Math.round(bh * dpr);
    VW = Math.max(S ? S.w.sicht : 520, 500 * bw / bh); mass = bw / VW; VH = bh / mass;
    if (S) kulisse(S.nr);
  }
  function eck(g, x, y, b, h, r) { r = Math.min(r, b / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + b, y, x + b, y + h, r); g.arcTo(x + b, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + b, y, r); g.closePath(); }
  function kiste(g, x, y, b, h, r, f) { eck(g, x, y, b, h, r); g.fillStyle = f; g.fill(); }
  function rund(g, x, y, r, f) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = f; g.fill(); }
  function strich(g, pkte, f, d) { g.beginPath(); pkte.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.strokeStyle = f; g.lineWidth = d; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(); }
  function wort(g, t, x, y, gr, f, art) { g.font = (art || "700") + " " + gr + "px " + (art === "800" ? '"Bricolage Grotesque", ' : "") + '"Atkinson Hyperlegible", Arial, sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = f; g.fillText(t, x, y); }
  function rausch(n) { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); }

  /* ---------- Kulissen: gerissenes Papier in Schichten, einmal gezeichnet, dann nur verschoben ---------- */
  const KB = 1500, KH = 760; let schichten = [], kulisseNr = -1, kulisseMass = 0;
  function blatt(zeichne) { const v = document.createElement("canvas"), s = kulisseMass; v.width = Math.round(KB * s); v.height = Math.round(KH * s); const g = v.getContext("2d"); g.setTransform(s, 0, 0, s, 0, 0); zeichne(g); return v; }
  function huegel(g, basis, hoehe, saat, farbe, rand) {
    const y = x => basis - hoehe * (0.5 + 0.28 * Math.sin(x / KB * Math.PI * 4 + saat) + 0.22 * Math.sin(x / KB * Math.PI * 10 + saat * 2));
    [[rand, 7, 3], [farbe, 0, 0]].forEach(([f, hoch, zack]) => { g.beginPath(); g.moveTo(0, KH); for (let x = 0; x <= KB; x += 10) g.lineTo(x, y(x) - hoch + (zack ? rausch((x % KB) + saat) * zack * 2 : 0)); g.lineTo(KB, KH); g.closePath(); g.fillStyle = f; g.fill(); });
    return y;
  }
  function stiftbaum(g, x, y, h, f) {
    kiste(g, x - 5, y - h, 10, h, 1, "#E8B65A"); g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(x + 1, y - h, 4, h);
    for (let i = 0; i < 9; i++) { g.save(); g.translate(x + (rausch(x + i) - 0.5) * 62, y - h - 6 + (rausch(x + i * 3) - 0.5) * 60); g.rotate((rausch(i + x * 2) - 0.5) * 0.9); g.fillStyle = "rgba(0,0,0,.10)"; g.fillRect(-13, -12, 28, 28); g.fillStyle = f[i % f.length]; g.fillRect(-14, -14, 28, 28); g.restore(); }
  }
  function kulisse(nr) {
    const soll = Math.min(2, Math.max(0.7, mass * dpr)); if (kulisseNr === nr && Math.abs(soll - kulisseMass) < 0.05) return;
    kulisseNr = nr; kulisseMass = soll; schichten = [];
    if (nr === 0) {
      schichten.push([0.12, blatt(g => { huegel(g, 520, 190, 1, "#B9DDD2", "#F4FAF3"); })]);
      schichten.push([0.28, blatt(g => { const y = huegel(g, 610, 170, 3.1, "#94CDB4", "#EAF6EA"); for (let i = 0; i < 9; i++) { const x = 70 + i * 160 + rausch(i) * 60; stiftbaum(g, x, y(x) + 8, 60 + rausch(i + 5) * 40, ["#F6D977", "#F5B8A0", "#BFE3A8", "#F3E6A0"]); } })]);
      schichten.push([0.5, blatt(g => { huegel(g, 700, 120, 5.4, "#6DB48D", "#DDF0DD"); for (let i = 0; i < 12; i++) { const x = 40 + i * 122; g.save(); g.translate(x, 700 - rausch(i) * 60); g.rotate((rausch(i + 9) - 0.5) * 0.5); g.fillStyle = "rgba(255,255,255,.75)"; g.fillRect(-12, -16, 24, 30); strich(g, [[-7, -9], [7, -9]], "#8DBFA3", 2); strich(g, [[-7, -3], [7, -3]], "#8DBFA3", 2); g.restore(); } })]);
    } else if (nr === 1) {
      schichten.push([0.14, blatt(g => {
        for (let i = 0; i < 5; i++) { const x = 40 + i * 300; kiste(g, x, 130, 190, 230, 10, "#CFE6E2"); g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.moveTo(x + 20, 360); g.lineTo(x + 110, 130); g.lineTo(x + 160, 130); g.lineTo(x + 70, 360); g.fill(); strich(g, [[x + 95, 130], [x + 95, 360]], "#B98A5B", 6); strich(g, [[x, 245], [x + 190, 245]], "#B98A5B", 6); }
        g.fillStyle = "#DDAE76"; g.fillRect(0, 80, KB, 16); g.fillRect(0, 470, KB, 300); g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(0, 470, KB, 5); })]);
      schichten.push([0.32, blatt(g => {
        for (let i = 0; i < 5; i++) { const x = 20 + i * 300, b = 236;
          for (let r = 0; r < 4; r++) { const y = 320 + r * 105; for (let j = 0, q = x + 10; q < x + b - 40; j++) { const kb = 34 + rausch(i * 9 + r * 5 + j) * 34, kh = 34 + rausch(i + r * 7 + j * 3) * 48; kiste(g, q, y - kh, kb, kh, 3, ["#D79A63", "#C98750", "#E3B27C", "#5E9C93", "#D9765A"][Math.floor(rausch(i * 3 + r + j * 11) * 5)]); g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(q + kb / 2 - 4, y - kh, 8, kh * 0.4); q += kb + 5; } g.fillStyle = "#8A5A3A"; g.fillRect(x, y, b, 10); }
          g.fillStyle = "#74492E"; g.fillRect(x - 4, 215, 10, 560); g.fillRect(x + b - 6, 215, 10, 560); } })]);
      schichten.push([0.55, blatt(g => { for (let i = 0; i < 4; i++) { const x = 180 + i * 375; strich(g, [[x, 0], [x, 120]], "#4C5B62", 4); g.fillStyle = "#3E8E7E"; g.beginPath(); g.moveTo(x - 42, 158); g.quadraticCurveTo(x, 90, x + 42, 158); g.fill(); g.fillStyle = "rgba(255,240,190,.28)"; g.beginPath(); g.moveTo(x - 40, 160); g.lineTo(x + 40, 160); g.lineTo(x + 130, 560); g.lineTo(x - 130, 560); g.fill(); rund(g, x, 158, 11, "#FFF3C4"); } })]);
    } else if (nr === 2) {
      schichten.push([0.12, blatt(g => { huegel(g, 560, 160, 2, "#8C4F7E", "#E9A9A0"); for (let i = 0; i < 16; i++) { const x = i * 94, h = 120 + rausch(i) * 190; g.fillStyle = "#6D4278"; g.fillRect(x, 640 - h, 70, 400); for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) if (rausch(i * 31 + a * 7 + b) > 0.5) { g.fillStyle = "#F7C777"; g.fillRect(x + 11 + b * 18, 652 - h + a * 26, 10, 13); } } })]);
      schichten.push([0.3, blatt(g => { for (let i = 0; i < 3; i++) { const x = 170 + i * 500, o = 150 + rausch(i) * 80; strich(g, [[x, 760], [x, o]], "#E9953F", 12); for (let y = o; y < 740; y += 34) strich(g, [[x - 6, y], [x + 6, y + 34]], "#B96A22", 3); strich(g, [[x - 90, o + 16], [x + 210, o + 16]], "#E9953F", 10); strich(g, [[x, o - 40], [x + 200, o + 12]], "#B96A22", 3); strich(g, [[x, o - 40], [x - 85, o + 12]], "#B96A22", 3); strich(g, [[x + 160, o + 20], [x + 160, o + 150]], "#3C2B52", 2); kiste(g, x + 122, o + 150, 76, 48, 4, "#FBE7B5"); wort(g, "Plan " + "BCD"[i], x + 160, o + 175, 20, "#5A3A2A"); kiste(g, x - 92, o + 10, 34, 40, 3, "#4F3A66"); } })]);
      schichten.push([0.5, blatt(g => { huegel(g, 730, 110, 4, "#5A3563", "#C77B86"); for (let i = 0; i < 4; i++) { const x = 60 + i * 380; for (let a = 0; a < 3; a++) { strich(g, [[x, 640 - a * 80], [x + 190, 640 - a * 80]], "#C08A4D", 7); strich(g, [[x + 8, 640 - a * 80], [x + 95, 560 - a * 80 + 6]], "#8D5F39", 3); } [0, 95, 190].forEach(d => strich(g, [[x + d, 760], [x + d, 440]], "#8D5F39", 5)); } })]);
    } else {
      schichten.push([0.05, blatt(g => {
        kiste(g, 480, 120, 420, 290, 8, "#121A3E"); for (let i = 0; i < 26; i++) rund(g, 490 + rausch(i) * 400, 130 + rausch(i + 40) * 200, 1 + rausch(i + 80) * 1.6, "#F6E9B8"); rund(g, 800, 190, 36, "#FBE7A6"); rund(g, 790, 182, 7, "#EBD388"); rund(g, 812, 204, 5, "#EBD388");
        strich(g, [[690, 120], [690, 410]], "#8A6248", 9); eck(g, 480, 120, 420, 290, 8); g.strokeStyle = "#8A6248"; g.lineWidth = 14; g.stroke();
        for (let s = 0; s < 2; s++) { const x = s ? 1000 : 180; for (let r = 0; r < 5; r++) { const y = 210 + r * 105; for (let q = x + 8, j = 0; q < x + 225; j++) { const b = 14 + rausch(r * 9 + j + s) * 16, h = 50 + rausch(r + j * 4 + s) * 34; g.save(); g.translate(q, y); g.rotate(rausch(j + r * 3) > 0.75 ? 0.2 : 0); kiste(g, 0, -h, b, h, 2, ["#D9765A", "#E3B24C", "#5E9C93", "#8B6CC2", "#D8D0EA"][Math.floor(rausch(r * 5 + j * 2 + s) * 5)]); g.restore(); q += b + 3; } g.fillStyle = "#6E4A38"; g.fillRect(x, y, 250, 10); } }
        const n = [[470, 470], [560, 505], [650, 455], [740, 510], [840, 460], [930, 500], [520, 565], [700, 575], [860, 560]]; g.setLineDash([]); strich(g, n, "#D2504A", 2.5);
        n.forEach((q, i) => { g.save(); g.translate(q[0], q[1]); g.rotate((rausch(i) - 0.5) * 0.4); g.fillStyle = ["#F6D977", "#F5B8A0", "#BFE3A8"][i % 3]; g.fillRect(-20, -4, 40, 38); g.restore(); wort(g, "?!…"[i % 3], q[0], q[1] + 16, 20, "#4B2C52"); rund(g, q[0], q[1], 5, "#D2504A"); }); })]);
    }
  }

  function himmel() {
    const W = WELTEN[S.nr], v = c.createLinearGradient(0, 0, 0, VH); W.himmel.forEach((f, i) => v.addColorStop(i / 2, f)); c.fillStyle = v; c.fillRect(0, 0, VW, VH);
    if (S.nr === 0) { const x = VW * 0.78, y = 90; for (let i = 0; i < 12; i++) { c.save(); c.translate(x, y); c.rotate(i * Math.PI / 6 + (ruhig ? 0 : uhr * 0.05)); c.fillStyle = "#FBE08A"; c.beginPath(); c.moveTo(-7, -48); c.lineTo(0, -66); c.lineTo(7, -48); c.fill(); c.restore(); } rund(c, x, y, 42, "#F9CF5B"); rund(c, x - 4, y - 4, 36, "#FCDD7E"); }
    if (S.nr === 2) { rund(c, VW * 0.7, VH * 0.5, 62, "#FBD58E"); rund(c, VW * 0.7, VH * 0.5, 78, "rgba(251,213,142,.25)"); }
    if (S.nr === 0 || S.nr === 2) for (let i = 0; i < 6; i++) { const br = VW + 300, x = ((i * 233 - kamera.x * 0.08 + (ruhig ? 0 : uhr * (6 + i))) % br + br) % br - 150, y = 50 + (i * 67) % 170; wolke(x, y, 0.7 + (i % 3) * 0.2, S.nr ? "rgba(255,222,205,.55)" : "rgba(255,255,255,.92)"); }
    for (const [f, bild] of schichten) {
      // unten verankert: Kulisse endet dort, wo der Boden beginnt
      const y = (kamera.y * -f * 0.5) + VH - KH + 40, x0 = S.w.boss ? (VW - KB) / 2 + 60 - kamera.x * f : -(((kamera.x * f) % KB + KB) % KB);
      for (let x = x0; x < VW; x += KB) { c.drawImage(bild, x, y, KB + 0.5, KH); if (S.w.boss) break; }
    }
  }
  function wolke(x, y, m, f) { c.save(); c.translate(x, y); c.scale(m, m); c.fillStyle = "rgba(60,80,90,.08)"; form(3, 5); c.fillStyle = f; form(0, 0); c.restore(); function form(a, b) { c.beginPath(); c.moveTo(-60 + a, 18 + b); c.lineTo(-48 + a, -2 + b); c.lineTo(-26 + a, -8 + b); c.lineTo(-12 + a, -26 + b); c.lineTo(16 + a, -24 + b); c.lineTo(30 + a, -8 + b); c.lineTo(52 + a, -4 + b); c.lineTo(62 + a, 18 + b); c.closePath(); c.fill(); } }

  /* ---------- Welt zeichnen ---------- */
  function bodenMalen(f) {
    const W = WELTEN[S.nr], x0 = Math.max(f.x, kamera.x - 20), x1 = Math.min(f.x + f.b, kamera.x + VW + 20); if (x1 <= x0) return;
    const y1 = kamera.y + VH + 10, v = c.createLinearGradient(0, f.y, 0, f.y + 240); v.addColorStop(0, W.erde[0]); v.addColorStop(1, W.erde[1]); c.fillStyle = v; c.fillRect(x0, f.y, x1 - x0, y1 - f.y);
    c.strokeStyle = W.linie; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); for (let x = Math.floor(x0 / 24) * 24; x <= x1 + 24; x += 24) { const y = f.y + 44 + i * 40 + Math.sin(x / 70 + i * 2) * 5 + rausch(x + i) * 3, xx = Math.min(x1, Math.max(x0, x)); if (x < x0) c.moveTo(xx, y); else c.lineTo(xx, y); } c.stroke(); }
    c.fillStyle = "rgba(0,0,0,.12)"; if (f.x > x0 - 1) c.fillRect(f.x, f.y, 5, y1 - f.y); if (f.x + f.b < x1 + 1) c.fillRect(f.x + f.b - 5, f.y, 5, y1 - f.y);
    if (S.nr === 1) { c.fillStyle = W.rand2; c.fillRect(x0, f.y, x1 - x0, 13); c.save(); c.beginPath(); c.rect(x0, f.y, x1 - x0, 13); c.clip(); c.fillStyle = W.rand; for (let x = Math.floor(x0 / 34) * 34 - 34; x < x1; x += 34) { c.beginPath(); c.moveTo(x, f.y + 13); c.lineTo(x + 13, f.y); c.lineTo(x + 30, f.y); c.lineTo(x + 17, f.y + 13); c.fill(); } c.restore(); return; }
    // Papierkante mit Zackenschere
    [[W.rand2, 0, 20], [W.rand, 0, 13]].forEach(([fa, d, t]) => { c.fillStyle = fa; c.beginPath(); c.moveTo(x0, f.y + d); c.lineTo(x1, f.y + d); c.lineTo(x1, f.y + t - 4); for (let x = Math.ceil(x1 / 12) * 12; x >= x0; x -= 12) c.lineTo(Math.max(x0, Math.min(x1, x)), f.y + t + ((x / 12) % 2 ? 5 : -4)); c.closePath(); c.fill(); });
  }
  function kartonMalen(f) {
    kiste(c, f.x + 1, f.y, f.b - 2, f.h, 3, "#D39A62"); c.fillStyle = "rgba(90,50,20,.18)"; c.fillRect(f.x + f.b - 13, f.y, 12, f.h); c.fillStyle = "#EBC391"; c.fillRect(f.x + 1, f.y, f.b - 2, 7); c.fillStyle = "rgba(255,244,220,.65)"; c.fillRect(f.x + f.b / 2 - 9, f.y, 18, Math.min(f.h, 34));
    eck(c, f.x + 1, f.y, f.b - 2, f.h, 3); c.strokeStyle = "#8F5E34"; c.lineWidth = 2.5; c.stroke(); if (f.text) { c.save(); c.beginPath(); c.rect(f.x, f.y, f.b, f.h); c.clip(); wort(c, f.text, f.x + f.b / 2, f.y + f.h - 14, f.b < 90 ? 15 : 17, "#6B3F1C"); c.restore(); }
  }
  function platteMalen(q) {
    if (q.x > kamera.x + VW + 60 || q.x + q.b < kamera.x - 60 || q.weg) return;
    const x = q.x + (q.uhr && !q.weg && q.uhr !== undefined ? Math.sin(uhr * 60) * 2 : 0), y = q.y, b = q.b;
    c.fillStyle = "rgba(20,20,40,.14)"; if (q.art !== "wolke" && q.art !== "mauer") { eck(c, x + 4, y + 6, b, 18, 5); c.fill(); }
    if (q.art === "lineal") { kiste(c, x, y, b, 18, 3, "#F1CE7D"); c.strokeStyle = "#8D6320"; c.lineWidth = 1.6; c.beginPath(); for (let i = 1; i * 8 < b - 2; i++) { c.moveTo(x + i * 8, y); c.lineTo(x + i * 8, y + (i % 5 ? 5 : 10)); } c.stroke(); }
    else if (q.art === "ordner") { kiste(c, x + 8, y - 5, 44, 12, 4, "#2E7C74"); kiste(c, x, y, b, 18, 4, "#3E9C90"); c.fillStyle = "rgba(255,255,255,.3)"; c.fillRect(x + 4, y + 3, b - 8, 3); }
    else if (q.art === "karte" || q.art === "wackel") { const wa = q.art === "wackel"; if (!wa) { strich(c, [[x + b / 2, y], [x + b / 2, y - 26]], "rgba(60,50,50,.35)", 2); } kiste(c, x, y, b, 24, 3, wa ? "#F9C4B0" : "#FFF3B8"); c.fillStyle = wa ? "#D2504A" : "#3E9C90"; c.fillRect(x, y, 7, 24); if (q.text) wort(c, q.text, x + b / 2 + 3, y + 13, 17, "#3A2D22"); if (wa) { strich(c, [[x + 14, y + 24], [x + 20, y + 15], [x + 16, y + 10]], "#B7583F", 1.8); strich(c, [[x + b - 14, y + 24], [x + b - 22, y + 14]], "#B7583F", 1.8); } }
    else if (q.art === "gantt") { kiste(c, x, y, b, 26, 13, q.farbe); c.fillStyle = "rgba(255,255,255,.22)"; eck(c, x + 5, y + 4, b - 10, 6, 3); c.fill(); wort(c, q.text, x + b / 2, y + 14, 18, "#FFFFFF"); }
    else if (q.art === "band") { kiste(c, x, y, b, 22, 11, "#36424A"); const v = ruhig ? 0 : (uhr * q.zug) % 22; c.save(); eck(c, x, y, b, 22, 11); c.clip(); c.strokeStyle = "#F0B93A"; c.lineWidth = 3; for (let i = -1; i * 22 < b + 22; i++) { const a = x + i * 22 + v, r = q.zug > 0 ? 6 : -6; c.beginPath(); c.moveTo(a, y + 3); c.lineTo(a + r, y + 7); c.lineTo(a, y + 11); c.stroke(); } c.restore(); for (let i = 0; i < 3; i++) rund(c, x + 14 + i * (b - 28) / 2, y + 15, 4, "#9FB0B8"); }
    else if (q.art === "rad") { kiste(c, x, y, b, 24, 6, "#FBE7B5"); eck(c, x, y, b, 24, 6); c.strokeStyle = "#7A4A2A"; c.lineWidth = 2; c.stroke(); wort(c, q.text, x + b / 2, y + 13, 18, "#5A3020"); }
    else if (q.art === "wolke") { for (let i = 0; i * 50 < b; i++) wolke(x + 25 + i * 50, y + 8, 0.72, "#FFFFFF"); kiste(c, x, y, b, 12, 6, "#FFFFFF"); }
    else if (q.art === "mauer") { for (let r = 0; r < 6; r++) for (let i = -1; i < 3; i++) { const bx = Math.max(x, x + i * 44 + (r % 2 ? 22 : 0)), be = Math.min(x + b, x + (i + 1) * 44 + (r % 2 ? 22 : 0)); if (be > bx) kiste(c, bx + 1, y + r * 20 + 1, be - bx - 2, 18, 3, ["#A7A2B3", "#948EA3", "#B5B0C0"][(r + i + 3) % 3]); } q.text.split("|").forEach((t, i) => { kiste(c, x + 8, y + 18 + i * 28, b - 16, 24, 2, "#F4EFE2"); wort(c, t, x + b / 2, y + 31 + i * 28, 17, "#40364A"); }); }
  }

  function blase(x, y, text, f) {
    const gr = Math.max(18, 14.5 / mass); c.font = "700 " + gr + 'px "Atkinson Hyperlegible", Arial, sans-serif'; const br = Math.min(c.measureText(text).width + 26, VW - 16), l = Math.max(kamera.x + 8, Math.min(kamera.x + VW - br - 8, x - br / 2)); y = Math.max(kamera.y + 62, y);
    c.fillStyle = "rgba(20,20,40,.18)"; eck(c, l + 3, y - 31, br, 36, 14); c.fill(); kiste(c, l, y - 34, br, 36, 14, "#FFFFFF"); c.beginPath(); const zx = Math.max(l + 16, Math.min(l + br - 16, x)); c.moveTo(zx - 8, y); c.lineTo(zx + 8, y); c.lineTo(zx, y + 11); c.fill(); wort(c, text, l + br / 2, y - 15, gr, f || "#16201A");
  }
  function kopfRund(x, y, r) { c.save(); rund(c, x, y, r, "#EEE6F8"); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); if (bildK.naturalWidth) c.drawImage(bildK, 44, 0, 108, 108, x - r, y - r, 2 * r, 2 * r); c.restore(); c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = "#6A3FA3"; c.lineWidth = 3; c.stroke(); }

  function dekoMalen(d) {
    if (d.x > kamera.x + VW + 260 || d.x < kamera.x - 260) return;
    if (d.art === "schild") {
      c.font = '700 18px "Atkinson Hyperlegible", Arial, sans-serif'; const b = Math.max.apply(null, d.zeilen.map(z => c.measureText(z).width)) + 24, h = d.zeilen.length * 21 + 13;
      kiste(c, d.x - 5, d.y - 64, 10, 64, 1, "#E8B65A"); c.fillStyle = "rgba(0,0,0,.14)"; c.fillRect(d.x + 1, d.y - 64, 4, 64);
      c.save(); c.translate(d.x, d.y - 56 - h / 2); c.rotate(-0.025); c.fillStyle = "rgba(20,20,40,.16)"; c.fillRect(-b / 2 + 4, -h / 2 + 5, b, h); c.fillStyle = "#FFF6D6"; c.fillRect(-b / 2, -h / 2, b, h); c.fillStyle = "rgba(210,80,74,.75)"; c.fillRect(-16, -h / 2 - 6, 32, 11); d.zeilen.forEach((z, i) => wort(c, z, 0, -h / 2 + 18 + i * 21, 18, "#3A2D22")); c.restore();
    } else if (d.art === "graete") {   // Fischgräte: das Ursachen-Bild als Versteinerung
      const x = d.x, y = d.y, f = "#F6E2C2"; strich(c, [[x, y], [x + 150, y]], f, 5); [30, 66, 102].forEach(a => { strich(c, [[x + a, y], [x + a - 18, y - 26]], f, 4); strich(c, [[x + a, y], [x + a - 18, y + 26]], f, 4); }); c.beginPath(); c.moveTo(x + 146, y - 24); c.lineTo(x + 190, y); c.lineTo(x + 146, y + 24); c.closePath(); c.fillStyle = f; c.fill(); rund(c, x + 162, y - 4, 4, "#9A6540"); strich(c, [[x, y], [x - 18, y - 16]], f, 5); strich(c, [[x, y], [x - 18, y + 16]], f, 5);
    } else if (d.art === "warum") wort(c, d.text, d.x, d.y, 19, d.text === "Warum?" ? "rgba(255,240,215,.85)" : "#FFE08A");
    else if (d.art === "fuenf") { ["S", "S", "S", "S", "S"].forEach((s, i) => { rund(c, d.x + i * 34 - 68, d.y + 36, 14, ["#3E9C90", "#D9822B", "#6A3FA3", "#C24B4B", "#1D7432"][i]); wort(c, s, d.x + i * 34 - 68, d.y + 37, 17, "#FFF", "800"); }); }
    else if (d.art === "radnabe") { S.w.platten.forEach(q => { if (q.art === "rad") strich(c, [[d.x, d.y], [q.x + q.b / 2, q.y + 8]], "#C97B34", 7); }); c.beginPath(); c.arc(d.x, d.y, 3.7 * K, 0, 7); c.strokeStyle = "rgba(201,123,52,.45)"; c.lineWidth = 5; c.stroke(); strich(c, [[d.x, d.y], [d.x - 60, 400]], "#8D5530", 9); strich(c, [[d.x, d.y], [d.x + 60, 400]], "#8D5530", 9); rund(c, d.x, d.y, 18, "#7A4A2A"); rund(c, d.x, d.y, 8, "#FBE7B5"); }
    else if (d.art === "ballon" || d.art === "fenster") {
      const nah = Math.abs(d.x - S.p.x) < 210, y = Math.max(kamera.y + 130, d.y + (ruhig ? 0 : Math.sin(uhr * 1.3 + d.x) * 9));
      if (d.art === "ballon") { rund(c, d.x, y - 26, 47, "#D9765A"); c.fillStyle = "#F3C36B"; c.beginPath(); c.ellipse(d.x, y - 26, 20, 47, 0, 0, 7); c.fill(); strich(c, [[d.x - 34, y + 4], [d.x - 20, y + 32]], "#6B4A2A", 2); strich(c, [[d.x + 34, y + 4], [d.x + 20, y + 32]], "#6B4A2A", 2); kopfRund(d.x, y + 42, 27); kiste(c, d.x - 26, y + 56, 52, 24, 5, "#B07B45"); strich(c, [[d.x - 24, y + 65], [d.x + 24, y + 65]], "#8A5A2E", 2); }
      else { kiste(c, d.x - 44, d.y - 44, 88, 88, 8, "#5A3A2A"); kiste(c, d.x - 37, d.y - 37, 74, 74, 5, "#FBE9A9"); kopfRund(d.x, d.y + 2, 32); }
      if (nah) blase(d.x, (d.art === "ballon" ? y - 80 : d.y - 58), d.text, "#5B3290");
    } else if (d.art === "windschild") { strich(c, [[d.x, d.y], [d.x, d.y - 96]], "#7A4A2A", 5); const s = ruhig ? 0 : Math.sin(uhr * 7) * 5; for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? "#FFF" : "#D2504A"; c.beginPath(); c.moveTo(d.x + i * 15, d.y - 94 + i * 2 + s * i / 4); c.lineTo(d.x + 15 + i * 15, d.y - 92 + i * 2 + s * (i + 1) / 4); c.lineTo(d.x + 15 + i * 15, d.y - 76 - i * 2 + s * (i + 1) / 4); c.lineTo(d.x + i * 15, d.y - 72 - i * 2 + s * i / 4); c.fill(); } }
  }

  function steinMalen(s) {   // Meilenstein, wörtlich genommen
    c.beginPath(); c.moveTo(s.x - 30, s.y); c.lineTo(s.x - 26, s.y - 44); c.quadraticCurveTo(s.x, s.y - 74, s.x + 26, s.y - 44); c.lineTo(s.x + 30, s.y); c.closePath(); c.fillStyle = s.an ? "#C9D3C6" : "#A9ADAA"; c.fill(); c.strokeStyle = "#5F6B63"; c.lineWidth = 2.5; c.stroke();
    if (s.an) strich(c, [[s.x - 10, s.y - 36], [s.x - 2, s.y - 28], [s.x + 13, s.y - 46]], "#1D7432", 6); else wort(c, "0,0", s.x, s.y - 36, 17, "#4B554E"); wort(c, "Meilenstein", s.x, s.y - 82, 17, S.nr === 2 ? "#FFF1D6" : "#2B3830");
  }
  function hakenMalen(h) {
    if (h.weg || h.x > kamera.x + VW + 30 || h.x < kamera.x - 30) return; const d = ruhig ? 1 : Math.cos(uhr * 2.6 + h.x * 0.01), y = h.y + (ruhig ? 0 : Math.sin(uhr * 3 + h.x * 0.02) * 3);
    c.save(); c.translate(h.x, y); c.scale(Math.max(0.16, Math.abs(d)), 1); kiste(c, -13, -13, 26, 26, 6, "#FFFFFF"); eck(c, -13, -13, 26, 26, 6); c.strokeStyle = "#1D7432"; c.lineWidth = 2.6; c.stroke(); strich(c, [[-6, 0], [-1, 6], [7, -6]], "#1D9A43", 4.5); c.restore();
  }
  function birne(x, y, m) {
    c.save(); c.translate(x, y); c.scale(m, m); const p = ruhig ? 0.5 : 0.5 + 0.5 * Math.sin(uhr * 4); rund(c, 0, -4, 27 + p * 5, "rgba(255,214,90,.3)"); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + (ruhig ? 0 : uhr * 0.6); strich(c, [[Math.cos(a) * 22, -4 + Math.sin(a) * 22], [Math.cos(a) * (27 + p * 3), -4 + Math.sin(a) * (27 + p * 3)]], "#F2B22E", 3); }
    rund(c, 0, -4, 15, "#FFD75A"); rund(c, -5, -9, 4, "#FFF6CF"); kiste(c, -7, 9, 14, 11, 3, "#8C7A5B"); strich(c, [[-5, -2], [0, 4], [5, -2]], "#B9781A", 2.4); c.restore();
  }
  function extraMalen(x) {
    if (x.weg) return; const y = x.y + (ruhig ? 0 : Math.sin(uhr * 2.4) * 4);
    if (x.art === "kaffee") { kiste(c, x.x - 15, y - 14, 30, 28, 6, "#FFFFFF"); c.beginPath(); c.arc(x.x + 17, y - 1, 8, -1.4, 1.4); c.strokeStyle = "#FFFFFF"; c.lineWidth = 4; c.stroke(); eck(c, x.x - 15, y - 14, 30, 28, 6); c.strokeStyle = "#6B4A2A"; c.lineWidth = 2; c.stroke(); kiste(c, x.x - 12, y - 13, 24, 7, 3, "#6B3F1C"); [-6, 4].forEach(d => { const s = Math.sin(uhr * 3 + d) * 3; strich(c, [[x.x + d, y - 19], [x.x + d + s, y - 26], [x.x + d - s, y - 33]], "rgba(255,255,255,.8)", 3); }); }
    else { rund(c, x.x, y, 23, "rgba(210,80,74,.25)"); rund(c, x.x, y, 16, "#D2403A"); c.strokeStyle = "#F08A80"; c.lineWidth = 2; for (let i = -1; i < 2; i++) { c.beginPath(); c.ellipse(x.x, y, 15, 5 + Math.abs(i) * 4, 0.5 + i * 0.8, 0, 7); c.stroke(); } strich(c, [[x.x + 12, y + 10], [x.x + 22, y + 17], [x.x + 32, y + 12]], "#D2403A", 3); }
  }
  function augen(x, y, a, r, blick, boese) { [-1, 1].forEach(s => { rund(c, x + s * a, y, r, "#FFF"); rund(c, x + s * a + blick * r * 0.35, y + 1, r * 0.48, "#1E1A2A"); if (boese) strich(c, [[x + s * (a + r), y - r - 3], [x + s * (a - r * 0.7), y - r + 2]], "#1E1A2A", 3); }); }
  function gegnerMalen(g) {
    if (g.weg > 0.5 || g.x > kamera.x + VW + 60 || g.x < kamera.x - 60) return; const x = g.x + g.b / 2, u = g.y + g.h, r = g.richtung;
    c.save(); if (g.weg) { c.globalAlpha = 1 - g.weg * 2; c.translate(x, u); c.scale(1 + g.weg, 1 - g.weg * 1.6); c.translate(-x, -u); }
    if (g.art === "stapel") {
      const w = Math.sin(g.uhr * 9) * 3; [[-9, w], [9, -w]].forEach(q => kiste(c, x + q[0] - 6, u - 7 - Math.max(0, q[1]), 13, 7, 3, "#5A3A2A"));
      for (let i = 0; i < 6; i++) { c.save(); c.translate(x + Math.sin(g.uhr * 4 + i) * 1.6, u - 10 - i * 5.4); c.rotate((rausch(i + g.x0) - 0.5) * 0.16); kiste(c, -21, -5, 42, 6, 1, i % 2 ? "#FFFFFF" : "#F2EBDD"); c.strokeStyle = "#A79C88"; c.lineWidth = 1; c.strokeRect(-21, -5, 42, 6); c.restore(); }
      c.save(); c.translate(x + 8, u - 42); c.rotate(0.3); c.fillStyle = "#F6D34F"; c.fillRect(-7, -7, 15, 13); c.restore(); augen(x + r * 3, u - 26, 8, 6.5, r, true);
    } else if (g.art === "mail") {
      const f = Math.sin(uhr * 16) * 9; c.fillStyle = "rgba(255,255,255,.85)"; [-1, 1].forEach(s => { c.beginPath(); c.moveTo(x + s * 18, g.y + 12); c.lineTo(x + s * 38, g.y - 4 + f); c.lineTo(x + s * 34, g.y + 15 + f * 0.4); c.closePath(); c.fill(); c.strokeStyle = "#8B86A6"; c.lineWidth = 1.5; c.stroke(); });
      kiste(c, x - 22, g.y, 44, 30, 4, "#F7F3FF"); eck(c, x - 22, g.y, 44, 30, 4); c.strokeStyle = "#6A5C96"; c.lineWidth = 2.2; c.stroke(); strich(c, [[x - 20, g.y + 3], [x, g.y + 13], [x + 20, g.y + 3]], "#6A5C96", 2.2); augen(x, g.y + 19, 8, 5.5, r, true); rund(c, x + 21, g.y, 9.5, "#D2403A"); wort(c, "99", x + 21, g.y + 1, 11, "#FFF");
    } else if (g.art === "uhr") {
      const z = g.klingelt ? Math.sin(uhr * 70) * 2.5 : 0; [-1, 1].forEach(s => { strich(c, [[x + s * 9, u - 6], [x + s * 14, u]], "#5A3A2A", 5); rund(c, x + s * 13 + z, g.y + 3, 8, "#C24B4B"); }); rund(c, x + z, g.y + 23, 20, "#D9765A"); rund(c, x + z, g.y + 23, 15.5, "#FFF9EA"); augen(x + z, g.y + 19, 6, 5, S.p.x > g.x ? 1 : -1, true); strich(c, [[x + z, g.y + 28], [x + z + 7, g.y + 32]], "#1E1A2A", 2.5);
    } else ballMalen(x, g.y + 19, 19, g.x / 19, true);
    c.restore();
  }
  function ballMalen(x, y, r, dreh, gesicht) { c.save(); c.translate(x, y); c.rotate(dreh); c.beginPath(); for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2, q = r * (0.9 + rausch(i * 3.3) * 0.2); if (i) c.lineTo(Math.cos(a) * q, Math.sin(a) * q); else c.moveTo(q, 0); } c.closePath(); c.fillStyle = "#FFF7E6"; c.fill(); c.strokeStyle = "#A08F78"; c.lineWidth = 2; c.stroke(); strich(c, [[-r * 0.6, -r * 0.4], [0, 0], [r * 0.5, -r * 0.6]], "#CDBFA8", 1.8); strich(c, [[-r * 0.4, r * 0.6], [0, 0], [r * 0.6, r * 0.4]], "#CDBFA8", 1.8); c.restore(); if (gesicht) augen(x - 2, y - 2, 7, 5.5, -1, true); }

  function nadelMalen(n) { const z = Math.round(n.b / 20), s = n.b / z; for (let i = 0; i < z; i++) { const x = n.x + s * (i + 0.5); c.beginPath(); c.moveTo(x - 3, n.y + 12); c.lineTo(x, n.y - 8); c.lineTo(x + 3, n.y + 12); c.fillStyle = "#C9D1D6"; c.fill(); c.strokeStyle = "#6D777D"; c.lineWidth = 1; c.stroke(); c.beginPath(); c.ellipse(x, n.y + 15, s * 0.44, 5, 0, 0, 7); c.fillStyle = "#D2403A"; c.fill(); } }
  function federMalen(f) { const d = f.uhr ? Math.sin(f.uhr / 0.35 * Math.PI) * 12 : 0; kiste(c, f.x, f.y + 8, f.b, 12, 3, "#4F4660"); kiste(c, f.x + 5, f.y - d, f.b - 10, 10, 3, "#D2403A"); wort(c, "Freigabe", f.x + f.b / 2, f.y - 12 - d, 16, "#A62B26"); }

  function zielMalen(x) {   // Aufgabentafel: Wer bei „Fertig“ ankommt, hat die Welt geschafft
    const t = S.fertig || 0, y = 0; kiste(c, x - 74, y - 178, 10, 178, 1, "#9A6A40"); kiste(c, x + 148, y - 178, 10, 178, 1, "#9A6A40"); c.fillStyle = "rgba(20,20,40,.16)"; eck(c, x - 80, y - 200, 250, 156, 8); c.fill(); kiste(c, x - 86, y - 206, 250, 156, 8, "#FDFBF4"); eck(c, x - 86, y - 206, 250, 156, 8); c.strokeStyle = "#7A5230"; c.lineWidth = 5; c.stroke();
    ["Offen", "In Arbeit", "Fertig"].forEach((s, i) => { const sx = x - 86 + 83 * i; if (i) strich(c, [[sx, y - 200], [sx, y - 56]], "#D9D2C2", 2); wort(c, s, sx + 41, y - 188, 16, i === 2 ? "#1D7432" : "#4B554E"); });
    [["#F6D977", 0, 0], ["#F5B8A0", 2, 0], ["#BFE3A8", 2, 1]].forEach(k => { c.fillStyle = k[0]; c.fillRect(x - 74 + k[1] * 83, y - 172 + k[2] * 40, 58, 32); });
    const w = Math.min(1, t * 1.6), kx = x + 9 + w * 83, ky = y - 172 + w * 80; c.save(); c.translate(kx + 29, ky + 16); c.rotate(Math.sin(w * Math.PI) * 0.3); c.fillStyle = "#BBD8F5"; c.fillRect(-29, -16, 58, 32); if (w >= 1) strich(c, [[-9, 0], [-2, 7], [11, -8]], "#1D7432", 5); c.restore();
  }

  function prozesswurmMalen() {
    const p = S.p; if (p.unverw > 0 && !S.fertig && Math.floor(uhr * 14) % 2) return;
    if (p.faden > 0 && spur.length > 2) { c.beginPath(); spur.forEach((q, i) => { const y = q[1] + Math.sin(i * 0.5 + uhr * 9) * 5; if (i) c.lineTo(q[0], y); else c.moveTo(q[0], y); }); c.lineTo(p.x + p.b / 2, p.y + 40); c.strokeStyle = "#D2403A"; c.lineWidth = 5; c.lineCap = "round"; c.lineJoin = "round"; c.globalAlpha = p.faden < 1.5 && Math.floor(uhr * 8) % 2 ? 0.3 : 0.95; c.stroke(); c.globalAlpha = 1; }
    const b = 90, h = 82, lauf = p.boden && Math.abs(p.vx) > 20, wipp = lauf && !ruhig ? Math.abs(Math.sin(p.lief / 26)) * 5 : 0;
    if (p.boden) { c.fillStyle = "rgba(20,20,40,.2)"; c.beginPath(); c.ellipse(p.x + p.b / 2, p.y + p.h + 1, 34, 5, 0, 0, 7); c.fill(); }
    c.save(); c.translate(p.x + p.b / 2, p.y + p.h - wipp); c.scale(p.blick, 1); c.rotate(p.boden ? 0.17 + (lauf && !ruhig ? Math.sin(p.lief / 26) * 0.05 : 0) : Math.max(-0.12, Math.min(0.42, p.vy / 1500 + 0.12))); if (bildP.naturalWidth) c.drawImage(bildP, -b * 0.56, -h + 7, b, h); c.restore();
  }
  function schreibtisch(k) {
    const x = k.x, y = k.y, z = k.plan === "anlauf" ? Math.sin(uhr * 60) * 3 : 0, kh = 152, kb = kh * 196 / 240;
    c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(x + k.b / 2, 1, k.b / 2 + 6, 6, 0, 0, 7); c.fill();
    c.save(); c.globalAlpha = k.unverw > 0 && !k.ende && k.leben < 3 && Math.floor(uhr * 12) % 2 ? 0.5 : 1; const wi = k.ende || ruhig ? 0 : Math.sin(uhr * 5) * 3; if (bildK.naturalWidth) c.drawImage(bildK, x + k.b / 2 - kb / 2 + z, y - k.h - 6 + wi, kb, kh); c.restore();
    kiste(c, x + z, y - 62, k.b, 13, 3, "#B97F4E"); kiste(c, x + 6 + z, y - 50, k.b - 12, 40, 3, "#96623A"); [0, 1].forEach(i => { kiste(c, x + 14 + i * 52 + z, y - 44, 44, 27, 2, "#A97246"); rund(c, x + 36 + i * 52 + z, y - 30, 3.4, "#F0CF8A"); rund(c, x + 16 + i * (k.b - 32), y - 6, 7, "#2C2838"); });
    for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? "#FFF" : "#F4E7C8"; c.save(); c.translate(x + 16 + z, y - 65 - i * 4); c.rotate((i % 2 - 0.5) * 0.12); c.fillRect(-11, -3, 26, 5); c.restore(); } kiste(c, x + k.b - 26 + z, y - 78, 14, 16, 3, "#D2504A");
    if (k.plan === "wurf" || k.plan === "anlauf" || k.plan === "regen") { rund(c, x + k.b - 4, y - k.h + 4, 15, "#FFD75A"); wort(c, "!", x + k.b - 4, y - k.h + 5, 22, "#7A2320", "800"); }
    if (!k.ende) for (let i = 0; i < 3; i++) rund(c, x + k.b / 2 - 20 + i * 20, y - k.h - 20, 7, i < k.leben ? "#C7A8F0" : "rgba(255,255,255,.18)");
  }

  function zeichnen() {
    if (!S) return;
    c.setTransform(dpr * mass, 0, 0, dpr * mass, 0, 0); himmel();
    const r = ruettel > 0 && !ruhig ? [Math.sin(uhr * 90) * ruettel * 10, Math.cos(uhr * 77) * ruettel * 8] : [0, 0];
    c.save(); c.translate(-kamera.x + r[0], -kamera.y + r[1]); const w = S.w;
    w.winde.forEach(q => { c.fillStyle = "rgba(255,255,255,.12)"; c.fillRect(q.x, q.y, q.b, q.h); for (let i = 0; i < 12; i++) { const x = q.x + 14 + rausch(i) * (q.b - 28), y = q.y + q.h - ((ruhig ? i * 50 : uhr * 260 + i * 97) % q.h); strich(c, [[x, y], [x + Math.sin(y / 30) * 5, y - 18], [x, y - 36]], "rgba(255,255,255,.6)", 3); } wort(c, "Rückenwind", q.x + q.b / 2, -1.6 * K, 20, "#FFF6E4"); });
    if (w.boss) { c.fillStyle = "#1C1838"; c.fillRect(-900, -900, 900, 1000); c.fillRect(w.laenge, -900, 900, 1000); c.fillStyle = WELTEN[3].erde[1]; c.fillRect(-900, 0, 900, 600); c.fillRect(w.laenge, 0, 900, 600); c.fillStyle = "#6E4A38"; c.fillRect(-14, -900, 14, 900); c.fillRect(w.laenge, -900, 14, 900); }
    w.deko.forEach(d => { if (!/graete|warum|schild/.test(d.art) || d.art === "windschild") dekoMalen(d); });
    if (w.ziel) zielMalen(w.ziel);
    w.fest.forEach(f => { if (f.art === "boden") bodenMalen(f); }); w.fest.forEach(f => { if (f.art === "karton" && f.x < kamera.x + VW && f.x + f.b > kamera.x) kartonMalen(f); });
    w.deko.forEach(d => { if (/graete|warum|schild/.test(d.art) && d.art !== "windschild") dekoMalen(d); });
    w.loecher.forEach(l => { for (let i = 5; i > 0; i--) { c.beginPath(); c.ellipse(l.x, l.y, i * 7, i * 7.6, 0, 0, 7); c.fillStyle = ["#1B1437", "#3B2870", "#6A3FA3", "#A177DB", "#D9C8F2"][i - 1]; c.fill(); } for (let i = 0; i < 5; i++) { const a = uhr * 2.4 + i * 1.26, q = 34 - (uhr * 12 + i * 7) % 30; rund(c, l.x + Math.cos(a) * q, l.y + Math.sin(a) * q, 2.4, "#FFF"); } });
    w.steine.forEach(steinMalen); w.platten.forEach(platteMalen); w.federn.forEach(federMalen); w.nadeln.forEach(nadelMalen); w.haken.forEach(hakenMalen);
    w.ideen.forEach(i => { if (!i.weg) birne(i.x, i.y, 1.1); }); w.extras.forEach(extraMalen); w.gegner.forEach(gegnerMalen);
    if (S.boss) { S.wuerfe.forEach(g => { if (g.art === "blatt") { c.fillStyle = "rgba(210,64,58,.5)"; c.beginPath(); c.ellipse(g.x + 17, -2, 22, 5, 0, 0, 7); c.fill(); } }); schreibtisch(S.boss); S.wuerfe.forEach(g => { if (g.art === "ball") ballMalen(g.x + 15, g.y + 15, 15, g.x / 15); else { c.save(); c.translate(g.x + 17, g.y + 13); c.rotate(Math.sin(uhr * 6 + g.x) * 0.3); kiste(c, -17, -13, 34, 26, 2, "#FFF"); strich(c, [[-10, -5], [10, -5]], "#A9A2BD", 2.5); strich(c, [[-10, 3], [5, 3]], "#A9A2BD", 2.5); c.restore(); } }); }
    prozesswurmMalen();
    falter.forEach((f, i) => { const x = f.x + Math.sin(uhr * 0.9 + i) * 50, y = f.y + Math.sin(uhr * 1.7 + i * 2) * 22, s = Math.abs(Math.sin(uhr * 9 + i)) * 0.8 + 0.2; c.save(); c.translate(x, y); c.rotate(Math.sin(uhr + i) * 0.3); c.fillStyle = f.f; [-1, 1].forEach(q => { c.beginPath(); c.ellipse(q * 8 * s, -4, 9 * s, 11, q * 0.5, 0, 7); c.fill(); c.beginPath(); c.ellipse(q * 6 * s, 8, 6 * s, 8, -q * 0.4, 0, 7); c.fill(); }); strich(c, [[0, -8], [0, 11]], "#2B2140", 3); c.restore(); });
    teilchen.forEach(t => { c.globalAlpha = Math.min(1, t.t * 2.2); c.save(); c.translate(t.x, t.y); c.rotate(t.d); c.fillStyle = t.f; c.fillRect(-t.g / 2, -t.g / 2, t.g, t.g * 0.7); c.restore(); }); c.globalAlpha = 1;
    texte.forEach(t => { c.globalAlpha = Math.min(1, t.t * 2); c.font = '800 21px "Bricolage Grotesque", Arial, sans-serif'; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 5; c.strokeStyle = "#FFFFFF"; c.lineJoin = "round"; c.strokeText(t.text, t.x, t.y); c.fillStyle = t.f || "#14532A"; c.fillText(t.text, t.x, t.y); }); c.globalAlpha = 1;
    blasen.forEach(b => { if (b.wer === "p") blase(S.p.x + 24, S.p.y - 34, b.text, "#14532A"); else if (S.boss) blase(S.boss.x + S.boss.b / 2, S.boss.y - S.boss.h - 34, b.text, "#5B3290"); });
    c.restore();
    if (titelUhr > 0) { const a = Math.min(1, titelUhr * 1.6, (2.8 - titelUhr) * 4); c.globalAlpha = Math.max(0, a); const W = WELTEN[S.nr], y = VH * 0.3; c.save(); c.translate(VW / 2, y); c.rotate(-0.02); const b = Math.min(VW - 40, 420); c.fillStyle = "rgba(20,20,40,.2)"; c.fillRect(-b / 2 + 6, -48, b, 110); c.fillStyle = "#FFF6D6"; c.fillRect(-b / 2, -55, b, 110); c.fillStyle = "rgba(29,116,50,.8)"; c.fillRect(-46, -66, 92, 20); wort(c, S.w.boss ? "Finale" : "Welt " + (S.nr + 1), 0, -55, 15, "#FFF"); wort(c, W.name, 0, -10, 34, "#16201A", "800"); wort(c, W.thema, 0, 27, 20, "#55635A"); c.restore(); c.globalAlpha = 1; }
    if (blende > 0) { c.fillStyle = "rgba(22,32,26," + Math.min(1, blende) + ")"; c.fillRect(0, 0, VW, VH); }
  }

  /* ---------- Ablauf ---------- */
  function streuen(x, y, n, farben, kraft) { if (ruhig) n = Math.min(n, 4); for (let i = 0; i < n; i++) teilchen.push({ x: x, y: y, vx: (Math.random() - 0.5) * (kraft || 300), vy: -Math.random() * (kraft || 300), t: 0.6 + Math.random() * 0.5, f: farben[i % farben.length], g: 5 + Math.random() * 7, d: Math.random() * 6 }); }
  function sprechen(wer, text, dauer) { blasen = blasen.filter(b => b.wer !== wer); blasen.push({ wer: wer, text: text, t: dauer || 2 }); }
  const schweben = (text, x, y, f) => { texte.push({ text: text, x: x, y: y, t: 1.1, f: f }); };
  const KONFETTI = ["#1D9A43", "#F6D34F", "#C7A8F0", "#D9765A", "#FFFFFF"];

  function ereignis(e) {
    if (TOENE[e.art]) TOENE[e.art]();
    if (e.art === "sprung2") streuen(e.x, e.y, 6, ["#FFFFFF"], 140);
    else if (e.art === "haken") streuen(e.x, e.y, 4, ["#1D9A43", "#FFFFFF"], 160);
    else if (e.art === "idee") { streuen(e.x, e.y, 22, ["#FFD75A", "#FFF3B8", "#F2B22E"], 420); sagen("Goldene Idee: " + e.text, 3800); }
    else if (e.art === "sortiert") { streuen(e.x, e.y + 10, 10, ["#FFFFFF", "#F2EBDD", "#F6D34F"], 300); schweben(e.reihe > 1 ? "Im Fluss! +" + e.punkte : SORTIERT[e.gegner] + " +" + e.punkte, e.x, e.y - 20); }
    else if (e.art === "autsch") { ruettel = 0.7; streuen(e.x + 18, e.y + 20, 8, ["#D2504A", "#FFFFFF"], 260); if (e.grund === "loch") sagen("Kein Problem, weiter geht's", 1800); }
    else if (e.art === "kaffee") schweben("Kaffee! Nerven +1", e.x, e.y - 30, "#6B3F1C");
    else if (e.art === "faden") sagen("Roter Faden: Nichts hält dich auf", 2600);
    else if (e.art === "stein") { streuen(e.x, e.y - 50, 14, KONFETTI, 320); schweben("Gespeichert", e.x, e.y - 112); }
    else if (e.art === "broeckelt") { streuen(e.x + e.b / 2, e.y + 10, e.mauer ? 26 : 10, e.mauer ? ["#A7A2B3", "#F4EFE2"] : ["#F9C4B0", "#D2504A"], 300); if (e.mauer) sagen("Geht auch anders. +100", 2400); }
    else if (e.art === "wurmloch") { sagen("Wurmloch gefunden!", 2400); streuen(e.x, e.y, 20, ["#A177DB", "#D9C8F2", "#FFFFFF"], 380); kamera.x = e.x - VW * 0.35; kamera.y = e.y - VH * 0.6; }
    else if (e.art === "feder") streuen(e.x, e.y, 8, ["#D2403A", "#FFFFFF"], 240);
    else if (e.art === "ruft") sprechen("k", e.text, 1.2);
    else if (e.art === "rums") ruettel = 0.5;
    else if (e.art === "blatt") streuen(e.x, e.y, 4, ["#FFFFFF"], 140);
    else if (e.art === "treffer") { ruettel = 0.6; streuen(e.x, e.y, 24, ["#FFD75A", "#C7A8F0", "#FFFFFF"], 460); if (e.leben > 0) sprechen("k", TREFFER[2 - e.leben], 2.4); }
    else if (e.art === "ziel") { streuen(S.p.x, S.p.y, 40, KONFETTI, 560); sprechen("p", "Erledigt.", 1.6); }
    else if (e.art === "frieden") { streuen(320, -260, 60, KONFETTI, 620); falter = ["#F6D34F", "#F2A65A", "#C7A8F0", "#86E294", "#8EC5F0", "#F5B8A0"].map((f, i) => ({ x: 70 + i * 100, y: -210 - (i % 3) * 55, f: f })); }
    else if (e.art === "nervenweg") { ruettel = 0.8; zustand = "nerven"; setTimeout(nervenTafel, 650); }
  }
  let abschied = 0;
  function begleiten(dt) {
    if (S.boss && S.boss.ende) {      // Schluss: Die beiden merken, dass sie sich brauchen
      const t = S.boss.ende, zeilen = [[0.9, "k", "Moment. Das macht ja Spaß mit dir."], [3.4, "p", "Deine Ideen, meine Ordnung?"], [5.7, "k", "Die Mischung macht's!"]];
      S.p.blick = S.boss.x > S.p.x ? 1 : -1; if (abschied < 3 && t > zeilen[abschied][0]) { blasen = []; sprechen(zeilen[abschied][1], zeilen[abschied][2], 2.4); abschied++; if (abschied === 3) streuen(320, -200, 50, KONFETTI, 600); }
      if (t > 8.6 && zustand === "laeuft") schlussTafel();
    } else if (S.fertig > 1.9) { blende += dt * 2.2; if (blende >= 1.1) naechsteWelt(); }
    if (S.p.steht > 9 && zustand === "laeuft") { S.p.steht = -20; sprechen("p", "Das hier ist Wartezeit.", 2.6); }
  }

  function kameraFolgen(dt, sofort) {
    const p = S.p, w = S.w; let zx = p.x + p.b / 2 - VW * (0.42 - 0.08 * p.blick), zy = Math.min(125, p.y + p.h + VH * 0.4) - VH;
    if (w.laenge < VW) zx = (w.laenge - VW) / 2; else zx = Math.max(0, Math.min(w.laenge - VW, zx)); if (w.boss) zy = 105 - VH;
    const a = sofort ? 1 : 1 - Math.exp(-dt * 5), b = sofort ? 1 : 1 - Math.exp(-dt * (p.vy > 300 ? 8 : 4)); kamera.x += (zx - kamera.x) * a; kamera.y += (zy - kamera.y) * b;
  }

  function weltStarten(nr, mit) {
    S = neuerStand(nr, mit); teilchen = []; texte = []; blasen = []; spur = []; falter = []; abschied = 0; blende = 1; titelUhr = 2.8; takt = 0; letzte = "";
    messen(); kameraFolgen(0, true); anzeigen();
  }
  function naechsteWelt() { const m = { punkte: S.punkte, haken: S.haken, ideen: S.ideen, nerven: Math.min(3, S.nerven + 1), anlaeufe: S.anlaeufe, spielzeit: S.spielzeit, ideenTexte: S.ideenTexte }; weltStarten(S.nr + 1, m); if (S.nr === 3) sprechen("k", "Da bist du ja endlich!", 2.6); }

  function vollbild(an) { el.bereich.classList.toggle("vollbild", an); document.documentElement.classList.toggle("spiel-offen", an); messen(); kameraFolgen(0, true); requestAnimationFrame(() => { messen(); kameraFolgen(0, true); }); }
  function tafel(titel, text, knopf, mehr) {
    el.titel.textContent = titel; el.text.textContent = text || ""; el.text.hidden = !text; el.start.textContent = knopf; mehr = mehr || {}; el.teilen.hidden = !mehr.schluss; el.weiter.hidden = !mehr.schluss; el.teilen.textContent = "Teilen";
    el.kopfbild.hidden = !mehr.kuddel; el.figuren.hidden = !mehr.schluss; el.tafel.hidden = false; el.tafel.classList.toggle("start", !!mehr.start); el.meldung.classList.remove("sichtbar"); loslassen(); if (!mehr.start) el.start.focus({ preventScroll: true });
  }
  function starten() {
    tonBereit();
    if (zustand === "nerven") { weiterAbStein(S); teilchen = []; zustand = "laeuft"; kameraFolgen(0, true); anzeigen(); }
    else if (zustand === "pause") zustand = "laeuft";
    else { weltStarten(0); zustand = "laeuft"; sprechen("p", "SALVE", 2.4); setTimeout(() => { if (zustand === "laeuft") sagen(finger ? "Pfeile laufen, großer Knopf springt" : "Pfeiltasten laufen, Leertaste springt", 4200); }, 2600); if (!gezaehlt) { zaehlen("spiel/huepf-gestartet", "Hüpfspiel gestartet"); gezaehlt = true; } }
    el.tafel.hidden = true; el.start.blur(); vollbild(true); vorher = 0;
  }
  function pausieren() { if (zustand !== "laeuft") return; zustand = "pause"; tafel("Kurze Pause", "", "Weiter"); }
  function nervenTafel() { if (zustand !== "nerven") return; tafel(NERVENWEG[S.anlaeufe % NERVENWEG.length], S.boss ? "Deine Treffer bleiben." : "Du startest am letzten Meilenstein.", "Weiter", { kuddel: true }); }
  function schlussTafel() {
    zustand = "vorbei"; const z = Math.round(S.spielzeit), zeit = Math.floor(z / 60) + ":" + String(z % 60).padStart(2, "0"); gesamt = { punkte: S.punkte, ideen: S.ideen, zeit: zeit }; const neu = S.punkte > best; best = Math.max(best, S.punkte);
    tafel(S.ideen === IDEEN_GESAMT ? "Alle Ideen gefunden. Respekt." : "Raus aus dem Kuddelmuddel!", S.punkte + " Punkte in " + zeit + " Minuten, " + S.ideen + " von " + IDEEN_GESAMT + " goldenen Ideen." + (neu ? "" : " Dein Bestwert: " + best + "."), "Nochmal", { schluss: true });
    zaehlen("spiel/huepf-geschafft", "Hüpfspiel geschafft");
  }
  function schliessen() {
    if (zustand === "laeuft") zustand = "pause";
    vollbild(false);
    if (zustand === "pause" || zustand === "nerven") tafel("", "", "Weiterspielen", { start: true }); else { zustand = "bereit"; schaubild(); tafel("", "", "Spielen", { start: true }); }
  }
  function schaubild() { S = neuerStand(0); S.p.x = 5.4 * K; S.w.deko[0].x = 3.4 * K; blende = 0; titelUhr = 0; blasen = []; falter = []; teilchen = []; S.w.gegner[0].x = S.w.gegner[0].x0 = 10 * K; S.w.gegner[0].wach = true; anzeigen(); messen(); kameraFolgen(0, true); }

  /* ---------- Bedienung ---------- */
  const ein = { links: false, rechts: false, sprung: false, sprungNeu: false };
  const tasten = {}, zeiger = {};
  function loslassen() { Object.keys(tasten).forEach(k => delete tasten[k]); Object.keys(zeiger).forEach(k => delete zeiger[k]); einLesen(); }
  function einLesen() { const an = n => Object.keys(tasten).some(k => tasten[k] === n) || Object.keys(zeiger).some(k => zeiger[k] === n); ein.links = an("links"); ein.rechts = an("rechts"); ein.sprung = an("sprung"); knoepfe.forEach(b => b.classList.toggle("gedrueckt", an(b.getAttribute("data-tun")))); }
  const TASTEN = { ArrowLeft: "links", KeyA: "links", ArrowRight: "rechts", KeyD: "rechts", ArrowUp: "sprung", KeyW: "sprung", Space: "sprung" };
  const knoepfe = Array.prototype.slice.call(document.querySelectorAll(".huepf-taste"));
  let getippt = "";
  document.addEventListener("keydown", ev => {
    if (!el.bereich.classList.contains("vollbild")) return;
    if (ev.code === "Escape") { schliessen(); return; }
    if (zustand !== "laeuft") return;
    if (ev.code === "KeyP") { pausieren(); return; }
    if (ev.key && ev.key.length === 1) { getippt = (getippt + ev.key.toLowerCase()).slice(-5); if (getippt === "salve") { getippt = ""; S.p.faden = 8; sprechen("p", "SALVE!", 2); TOENE.faden(); } }
    const n = TASTEN[ev.code]; if (!n || ev.ctrlKey || ev.metaKey) return; ev.preventDefault(); if (ev.repeat) return; tasten[ev.code] = n; if (n === "sprung") ein.sprungNeu = true; einLesen();
  });
  document.addEventListener("keyup", ev => { if (tasten[ev.code]) { delete tasten[ev.code]; einLesen(); } });
  window.addEventListener("blur", loslassen);
  function knopfBei(x, y) { const e = document.elementFromPoint(x, y); return e && e.closest ? e.closest(".huepf-taste") : null; }
  // Daumen darf zwischen links und rechts rutschen, ohne abzusetzen
  const leiste = $("hu-steuerung");
  leiste.addEventListener("pointerdown", ev => { const b = ev.target.closest(".huepf-taste"); if (!b) return; ev.preventDefault(); if (b.hasPointerCapture && b.hasPointerCapture(ev.pointerId)) b.releasePointerCapture(ev.pointerId); zeiger[ev.pointerId] = b.getAttribute("data-tun"); if (zeiger[ev.pointerId] === "sprung") ein.sprungNeu = true; einLesen(); });
  document.addEventListener("pointermove", ev => { if (!zeiger[ev.pointerId] || zeiger[ev.pointerId] === "sprung") return; const b = knopfBei(ev.clientX, ev.clientY), n = b && b.getAttribute("data-tun"); if (n && n !== "sprung" && n !== zeiger[ev.pointerId]) { zeiger[ev.pointerId] = n; einLesen(); } });
  ["pointerup", "pointercancel"].forEach(a => document.addEventListener(a, ev => { if (zeiger[ev.pointerId]) { delete zeiger[ev.pointerId]; einLesen(); } }));
  // Antippen des Spielfelds springt auch. Wer den Prozesswurm trifft, wird begrüßt.
  feld.addEventListener("pointerdown", ev => { if (zustand !== "laeuft") return; ev.preventDefault(); const r = feld.getBoundingClientRect(), x = (ev.clientX - r.left) / mass + kamera.x, y = (ev.clientY - r.top) / mass + kamera.y; if (Math.abs(x - S.p.x - 18) < 40 && Math.abs(y - S.p.y - 26) < 44) { sprechen("p", "SALVE!", 1.6); return; } zeiger[ev.pointerId] = "sprung"; ein.sprungNeu = true; einLesen(); });
  el.bereich.addEventListener("touchmove", ev => { if (el.bereich.classList.contains("vollbild")) ev.preventDefault(); }, { passive: false });
  el.bereich.addEventListener("contextmenu", ev => { if (el.bereich.classList.contains("vollbild")) ev.preventDefault(); });

  el.start.addEventListener("click", starten); el.pause.addEventListener("click", pausieren); el.zu.addEventListener("click", schliessen);
  el.ton.addEventListener("click", () => { tonAn = !tonAn; el.ton.setAttribute("aria-pressed", tonAn ? "true" : "false"); if (tonAn) tonBereit(); });
  el.teilen.addEventListener("click", () => {
    const url = "https://www.prozesswurm.de/spiel/kuddelmuddel-huepfen/", text = "Ich bin raus aus dem Kuddelmuddel: " + gesamt.punkte + " Punkte in " + gesamt.zeit + " Minuten und " + gesamt.ideen + " von " + IDEEN_GESAMT + " goldenen Ideen. Schaffst du mehr?";
    zaehlen("spiel/huepf-geteilt", "Hüpfspiel geteilt");
    if (navigator.share) navigator.share({ title: "Raus aus dem Kuddelmuddel", text: text, url: url }).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(text + " " + url).then(() => { el.teilen.textContent = "Text kopiert"; }, () => {});
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pausieren(); });
  window.addEventListener("resize", () => { messen(); if (S) kameraFolgen(0, true); });

  // Ruckelt es länger, wird das Bild etwas weicher und dafür flüssig
  let langsam = 0;
  function tempoPruefen(dt) { langsam = dt > 0.024 ? langsam + 1 : Math.max(0, langsam - 0.5); if (langsam > 45 && schaerfe > 1 && dpr > 1) { schaerfe = Math.max(1, Math.min(schaerfe, dpr) - 0.5); langsam = 0; messen(); } }
  let vorher = 0, rest = 0; const DT = 1 / 120;
  function bild(zeit) {
    const dt = vorher ? Math.min(0.05, (zeit - vorher) / 1000) : 0; vorher = zeit;
    const sichtbar = el.bereich.classList.contains("vollbild") || !document.hidden && feld.getBoundingClientRect().bottom > 0;
    if (sichtbar && zustand !== "pause") uhr += dt;
    if (zustand === "laeuft") {
      rest += dt; while (rest >= DT && zustand === "laeuft") { rechnen(S, ein, DT); ein.sprungNeu = false; rest -= DT; const e = S.ereignisse; S.ereignisse = []; e.forEach(ereignis); }
      if (zustand === "laeuft") { begleiten(dt); if (blende > 0 && S.fertig < 1.9) blende = Math.max(0, blende - dt * 2.4); titelUhr = Math.max(0, titelUhr - dt); }
      spur.push([S.p.x + 18, S.p.y + 40]); if (spur.length > 34) spur.shift(); kameraFolgen(dt); anzeigen(); musik(); tempoPruefen(dt);
    }
    if (zustand !== "pause") { ruettel = Math.max(0, ruettel - dt * 2.5); teilchen.forEach(t => { t.t -= dt; t.vy += 700 * dt; t.x += t.vx * dt; t.y += t.vy * dt; t.d += dt * 6; }); teilchen = teilchen.filter(t => t.t > 0); texte.forEach(t => { t.t -= dt; t.y -= 46 * dt; }); texte = texte.filter(t => t.t > 0); blasen.forEach(b => { b.t -= dt; }); blasen = blasen.filter(b => b.t > 0); }
    if (sichtbar) zeichnen();
    requestAnimationFrame(bild);
  }
  schaubild(); tafel("", "", "Spielen", { start: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { kulisseNr = -1; messen(); });
  /* PRUEFSTELLE */
  requestAnimationFrame(bild);
})();

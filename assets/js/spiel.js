/* Prozesswurm gegen Kuddelmuddel – kleines Spiel für die Pause.
   Speichert nichts im Browser. Gezählt werden nur zwei Ereignisse über zaehlen.js
   (Spiel gestartet, Ergebnis geteilt), ohne Punkte und ohne Geräteangaben. */
(function () {
  "use strict";

  var feld = document.getElementById("sp-feld");
  if (!feld || !feld.getContext) return;
  var ctx = feld.getContext("2d");

  var GROESSE = 15;              // 15 × 15 Kästchen
  var ABLAEUFE = [
    ["Kaffee kochen", ["Wasser rein", "Pulver rein", "Knopf drücken", "Kurz warten", "Genießen"]],
    ["Urlaubsübergabe", ["Offenes sammeln", "Vertretung klären", "Zettel schreiben", "Kurz besprechen", "Entspannt los"]],
    ["Neue Kollegin", ["Plan machen", "Pate nennen", "Vorzeigen", "Selber machen", "Nachfragen"]],
    ["Gutes Meeting", ["Ziel klären", "Einladen", "Besprechen", "Aufgaben verteilen", "Nachhalten"]],
    ["Ablage", ["Ordner anlegen", "Datei benennen", "Ablegen", "Suchen", "Sofort finden"]],
    ["Wäsche waschen", ["Sortieren", "Einfüllen", "Starten", "Aufhängen", "Wegräumen"]],
    ["Bestellung", ["Bedarf prüfen", "Angebot holen", "Freigeben", "Bestellen", "Ware prüfen"]],
    ["Feierabend", ["Liste prüfen", "Offenes notieren", "Morgen planen", "Rechner aus", "Abschalten"]]
  ];
  var SPRUECHE_ENDE = {
    wand: "Gegen die Wand? Hab ich doch gesagt, Ordnung ist anstrengend.",
    kuddel: "Hab dich! Chaos gewinnt. Diesmal.",
    selbst: "Sich selbst im Weg stehen. Kenn ich aus jedem Meeting."
  };

  var $ = function (id) { return document.getElementById(id); };
  var el = {
    punkte: $("sp-punkte"), ablaeufe: $("sp-ablaeufe"), level: $("sp-level"), best: $("sp-best"),
    name: $("sp-ablauf-name"), schritte: $("sp-schritte"), tafel: $("sp-tafel"),
    titel: $("sp-tafel-titel"), text: $("sp-tafel-text"), regeln: $("sp-regeln"),
    start: $("sp-start"), teilen: $("sp-teilen"), weiter: $("sp-weiter"),
    meldung: $("sp-meldung"), pause: $("sp-pause"), ton: $("sp-ton"), zu: $("sp-zu"), bereich: $("spiel")
  };

  // Originalbilder der Figuren (nur ausgeschnitten, nie verändert)
  var bildWurm = new Image(); bildWurm.src = "../../assets/img/prozesswurm.webp";
  var bildKuddel = new Image(); bildKuddel.src = "../../assets/img/kuddelmuddel.webp";

  var zustand = "bereit";        // bereit | wartet | laeuft | pause | vorbei
  var wurm, richtung, warteschlange, schritte, naechster, kuddel, gold, punkte, ablaeufe, level, best = 0;
  var ablaufNr = 0, zuwachs = 0, takt = 0, letzterTakt = 0, gezaehlt = false, tonAn = true, audio = null;

  /* ---------- Hilfen ---------- */
  function zufall(n) { return Math.floor(Math.random() * n); }
  function gleich(a, b) { return a.x === b.x && a.y === b.y; }
  function belegt(x, y) {
    var i;
    for (i = 0; i < wurm.length; i++) if (wurm[i].x === x && wurm[i].y === y) return true;
    for (i = 0; i < schritte.length; i++) if (!schritte[i].weg && schritte[i].x === x && schritte[i].y === y) return true;
    for (i = 0; i < kuddel.length; i++) if (kuddel[i].x === x && kuddel[i].y === y) return true;
    if (gold && gold.x === x && gold.y === y) return true;
    return false;
  }
  function freiesFeld(abstand) {
    var kopf = wurm[0];
    for (var v = 0; v < 400; v++) {
      var x = zufall(GROESSE), y = zufall(GROESSE);
      if (belegt(x, y)) continue;
      if (Math.abs(x - kopf.x) + Math.abs(y - kopf.y) < abstand) continue;
      return { x: x, y: y };
    }
    return null;
  }
  function farbe(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#1D7432"; }

  function ton(frequenz, dauer, art) {
    if (!tonAn) return;
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      var o = audio.createOscillator(), g = audio.createGain();
      o.type = art || "sine"; o.frequency.value = frequenz;
      g.gain.setValueAtTime(0.08, audio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dauer);
      o.connect(g); g.connect(audio.destination);
      o.start(); o.stop(audio.currentTime + dauer);
    } catch (e) { tonAn = false; }
  }

  var meldungUhr = 0;
  function melden(text, dauer) {
    el.meldung.textContent = text;
    el.meldung.classList.add("sichtbar");
    clearTimeout(meldungUhr);
    meldungUhr = setTimeout(function () { el.meldung.classList.remove("sichtbar"); }, dauer || 2200);
  }

  function zaehlen(pfad, titel) {
    if (window.goatcounter && window.goatcounter.count) {
      try { window.goatcounter.count({ path: pfad, title: titel, event: true }); } catch (e) { /* egal */ }
    }
  }

  /* ---------- Spielablauf ---------- */
  function anzeigen() {
    el.punkte.textContent = punkte;
    el.ablaeufe.textContent = ablaeufe;
    el.level.textContent = level;
    el.best.textContent = best;
    var ablauf = ABLAEUFE[ablaufNr % ABLAEUFE.length];
    el.name.textContent = ablauf[0];
    el.schritte.textContent = "";
    ablauf[1].forEach(function (s, i) {
      var li = document.createElement("li");
      li.textContent = i + 1 === naechster ? (i + 1) + ". " + s : String(i + 1);
      li.setAttribute("aria-label", "Schritt " + (i + 1) + ": " + s);
      if (i + 1 < naechster) li.className = "erledigt";
      else if (i + 1 === naechster) li.className = "jetzt";
      el.schritte.appendChild(li);
    });
  }

  function neuerAblauf() {
    schritte = [];
    naechster = 1;
    gold = null;
    // Kuddelmuddel: mit jedem Level einer mehr, höchstens acht
    var soll = Math.min(8, level + 1);
    while (kuddel.length > soll) kuddel.shift();
    while (kuddel.length < soll) { var f = freiesFeld(5); if (!f) break; kuddel.push({ x: f.x, y: f.y }); }
    for (var n = 1; n <= 5; n++) { var p = freiesFeld(3); if (p) schritte.push({ n: n, x: p.x, y: p.y, weg: false }); }
    anzeigen();
  }

  function neu() {
    var m = Math.floor(GROESSE / 2);
    wurm = [{ x: m, y: m }, { x: m - 1, y: m }, { x: m - 2, y: m }];
    richtung = { x: 1, y: 0 };
    warteschlange = [];
    kuddel = []; schritte = []; gold = null;
    punkte = 0; ablaeufe = 0; level = 1; zuwachs = 0;
    ablaufNr = zufall(ABLAEUFE.length);
    neuerAblauf();
  }

  function geschwindigkeit() { return Math.max(85, 200 - (level - 1) * 15); }

  function vollbild(an) {
    el.bereich.classList.toggle("vollbild", an);
    document.documentElement.classList.toggle("spiel-offen", an);
    requestAnimationFrame(messen);
  }

  function starten() {
    if (!audio && tonAn) { try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audio = null; } }
    neu();
    vollbild(true);
    zustand = "wartet";               // läuft erst los, wenn du wischst oder einen Pfeil drückst
    el.tafel.hidden = true;
    el.pause.textContent = "Pause";
    letzterTakt = 0;
    melden("Wisch oder tipp einen Pfeil", 4000);
    if (!gezaehlt) { zaehlen("spiel/gestartet", "Spiel gestartet"); gezaehlt = true; }
  }

  function schliessen() {
    zustand = "bereit";
    vollbild(false);
    el.titel.textContent = "Erst 1, dann 2, dann 3.";
    el.text.hidden = true;
    el.regeln.hidden = false;
    el.weiter.hidden = true;
    el.teilen.hidden = true;
    el.start.textContent = "Spielen";
    el.tafel.hidden = false;
    el.meldung.classList.remove("sichtbar");
  }

  function pause(an) {
    if (zustand === "laeuft" && an !== false) {
      zustand = "pause";
      el.pause.textContent = "Weiter";
      melden("Pause", 100000);
    } else if (zustand === "pause" && an !== true) {
      zustand = "laeuft";
      el.pause.textContent = "Pause";
      letzterTakt = 0;
      el.meldung.classList.remove("sichtbar");
    }
  }

  function ende(grund) {
    zustand = "vorbei";
    ton(160, 0.4, "sawtooth");
    if (punkte > best) best = punkte;
    anzeigen();
    el.titel.textContent = SPRUECHE_ENDE[grund];
    el.text.textContent = punkte + " Punkte, " + ablaeufe + (ablaeufe === 1 ? " Ablauf" : " Abläufe") + " sauber erledigt.";
    el.text.hidden = false;
    el.regeln.hidden = true;
    el.start.textContent = "Nochmal";
    el.teilen.hidden = false;
    el.teilen.textContent = "Teilen";
    el.weiter.hidden = false;
    el.tafel.hidden = false;
    el.start.focus({ preventScroll: true });
  }

  function schritt() {
    if (warteschlange.length) {
      var r = warteschlange.shift();
      if (r.x !== -richtung.x || r.y !== -richtung.y) richtung = r;
    }
    var kopf = { x: wurm[0].x + richtung.x, y: wurm[0].y + richtung.y };

    if (kopf.x < 0 || kopf.y < 0 || kopf.x >= GROESSE || kopf.y >= GROESSE) return ende("wand");
    // Der Schwanz rückt im selben Takt weiter, daher zählt das letzte Glied nicht (außer der Wurm wächst gerade)
    var koerper = zuwachs > 0 ? wurm : wurm.slice(0, -1);
    for (var i = 0; i < koerper.length; i++) if (gleich(koerper[i], kopf)) return ende("selbst");
    for (i = 0; i < kuddel.length; i++) if (gleich(kuddel[i], kopf)) return ende("kuddel");

    wurm.unshift(kopf);
    if (zuwachs > 0) zuwachs--; else wurm.pop();

    // Goldene Idee
    if (gold && gleich(gold, kopf)) {
      punkte += 50; zuwachs += 1; gold = null;
      ton(880, 0.12); setTimeout(function () { ton(1175, 0.18); }, 90);
      melden("Goldene Idee: +50");
    }

    // Schritte
    for (i = 0; i < schritte.length; i++) {
      var s = schritte[i];
      if (s.weg || !gleich(s, kopf)) continue;
      if (s.n === naechster) {
        s.weg = true;
        punkte += 10 * level;
        zuwachs += 1;
        naechster++;
        ton(520 + s.n * 90, 0.1);
        if (naechster > 5) {
          var name = ABLAEUFE[ablaufNr % ABLAEUFE.length][0];
          ablaeufe++; level++; punkte += 50;
          ablaufNr++;
          ton(660, 0.12); setTimeout(function () { ton(990, 0.2); }, 110);
          melden(ablaeufe % 5 === 0
            ? ablaeufe + " Abläufe! Fast schon Schmetterling."
            : "„" + name + "“ sitzt. Level " + level);
          neuerAblauf();
          return;
        }
        if (level >= 2 && !gold && Math.random() < 0.3) {
          var g = freiesFeld(3);
          if (g) gold = { x: g.x, y: g.y, bis: Date.now() + 6000 };
        }
      } else {
        // Falsche Reihenfolge: Schritt springt weg, Kuddelmuddel kommt dazu
        var neuOrt = freiesFeld(3);
        if (neuOrt) { s.x = neuOrt.x; s.y = neuOrt.y; }
        var k = freiesFeld(4);
        if (k && kuddel.length < 14) kuddel.push({ x: k.x, y: k.y });
        ton(200, 0.2, "square");
        melden("Erst Schritt " + naechster + "! Kuddelmuddel +1");
      }
      anzeigen();
      break;
    }

    // Ab Level 4 läuft ein Kuddelmuddel herum (nie direkt neben den Kopf)
    takt++;
    if (level >= 4 && kuddel.length && takt % 3 === 0) {
      var wander = kuddel[0];
      var wege = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
      var w = wege[zufall(4)];
      var nx = wander.x + w.x, ny = wander.y + w.y;
      if (nx >= 0 && ny >= 0 && nx < GROESSE && ny < GROESSE && !belegt(nx, ny) &&
          Math.abs(nx - wurm[0].x) + Math.abs(ny - wurm[0].y) > 2) { wander.x = nx; wander.y = ny; }
    }
    if (gold && Date.now() > gold.bis) gold = null;
    anzeigen();
  }

  /* ---------- Zeichnen ---------- */
  var dpr = 1, kante = 600;
  function messen() {
    var r = feld.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    kante = Math.max(200, Math.round(r.width));
    feld.width = kante * dpr; feld.height = kante * dpr;
  }

  function kreisBild(bild, sx, sy, sw, cx, cy, radius, grund, rand) {
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.closePath();
    ctx.fillStyle = grund; ctx.fill();
    ctx.clip();
    if (bild.complete && bild.naturalWidth) ctx.drawImage(bild, sx, sy, sw, sw, cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.lineWidth = Math.max(1.5, radius * 0.12); ctx.strokeStyle = rand; ctx.stroke();
  }

  function zeichnen(zeit) {
    var z = kante / GROESSE;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var c = {
      grund: farbe("--sunk"), linie: farbe("--line"), wurm: farbe("--worm"), aufWurm: farbe("--on-worm"),
      kuddel: farbe("--kuddel"), kuddelGrund: farbe("--kuddel-soft"), flaeche: farbe("--surface"), text: farbe("--fg")
    };
    ctx.fillStyle = c.grund; ctx.fillRect(0, 0, kante, kante);
    ctx.strokeStyle = c.linie; ctx.globalAlpha = 0.45; ctx.lineWidth = 1;
    ctx.beginPath();
    for (var i = 1; i < GROESSE; i++) { ctx.moveTo(i * z, 0); ctx.lineTo(i * z, kante); ctx.moveTo(0, i * z); ctx.lineTo(kante, i * z); }
    ctx.stroke(); ctx.globalAlpha = 1;

    if (!wurm) return;
    var puls = 0.5 + 0.5 * Math.sin(zeit / 220);

    // Schritte
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "800 " + Math.round(z * 0.5) + "px " + (getComputedStyle(document.body).getPropertyValue("--font-display") || "sans-serif");
    schritte.forEach(function (s) {
      if (s.weg) return;
      var cx = (s.x + 0.5) * z, cy = (s.y + 0.5) * z;
      var istNaechster = s.n === naechster;
      if (istNaechster && level < 4) {
        ctx.beginPath(); ctx.arc(cx, cy, z * (0.46 + 0.08 * puls), 0, Math.PI * 2);
        ctx.strokeStyle = c.wurm; ctx.globalAlpha = 0.5; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1;
      }
      ctx.beginPath(); ctx.arc(cx, cy, z * 0.38, 0, Math.PI * 2);
      ctx.fillStyle = c.wurm; ctx.fill();
      ctx.fillStyle = c.aufWurm; ctx.fillText(String(s.n), cx, cy + 1);
    });

    // Goldene Idee
    if (gold) {
      var gx = (gold.x + 0.5) * z, gy = (gold.y + 0.5) * z;
      var rest = Math.max(0, (gold.bis - Date.now()) / 6000);
      ctx.beginPath(); ctx.arc(gx, gy, z * 0.4, 0, Math.PI * 2); ctx.fillStyle = "#E2B33C"; ctx.fill();
      ctx.beginPath(); ctx.arc(gx, gy, z * 0.47, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * rest);
      ctx.strokeStyle = "#E2B33C"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#3A2A05"; ctx.font = "800 " + Math.round(z * 0.36) + "px sans-serif"; ctx.fillText("50", gx, gy + 1);
    }

    // Doktor Kuddelmuddel
    kuddel.forEach(function (k) {
      kreisBild(bildKuddel, 48, 2, 104, (k.x + 0.5) * z, (k.y + 0.5) * z, z * 0.44, c.kuddelGrund, c.kuddel);
    });

    // Prozesswurm
    for (var j = wurm.length - 1; j >= 1; j--) {
      var t = wurm[j];
      ctx.beginPath(); ctx.arc((t.x + 0.5) * z, (t.y + 0.5) * z, z * (0.42 - Math.min(0.1, j * 0.006)), 0, Math.PI * 2);
      ctx.fillStyle = c.wurm; ctx.globalAlpha = 0.95 - Math.min(0.35, j * 0.02); ctx.fill(); ctx.globalAlpha = 1;
    }
    kreisBild(bildWurm, 150, 0, 92, (wurm[0].x + 0.5) * z, (wurm[0].y + 0.5) * z, z * 0.52, "#FFFFFF", c.wurm);
  }

  function schleife(zeit) {
    if (zustand === "laeuft") {
      if (!letzterTakt) letzterTakt = zeit;
      if (zeit - letzterTakt >= geschwindigkeit()) { letzterTakt = zeit; schritt(); }
    }
    zeichnen(zeit);
    requestAnimationFrame(schleife);
  }

  /* ---------- Steuerung ---------- */
  var RICHTUNG = { hoch: { x: 0, y: -1 }, runter: { x: 0, y: 1 }, links: { x: -1, y: 0 }, rechts: { x: 1, y: 0 } };
  function lenken(name) {
    if (zustand === "pause") pause(false);
    var r = RICHTUNG[name];
    if (zustand === "wartet") {
      if (r.x === -richtung.x && r.y === -richtung.y) return;  // nicht rückwärts in den eigenen Schwanz
      richtung = r; warteschlange = [];
      zustand = "laeuft"; letzterTakt = 0;
      el.meldung.classList.remove("sichtbar");
      return;
    }
    if (zustand !== "laeuft") return;
    var letzte = warteschlange.length ? warteschlange[warteschlange.length - 1] : richtung;
    if ((r.x === letzte.x && r.y === letzte.y) || (r.x === -letzte.x && r.y === -letzte.y)) return;
    if (warteschlange.length < 3) warteschlange.push(r);
  }

  var TASTEN = { ArrowUp: "hoch", KeyW: "hoch", ArrowDown: "runter", KeyS: "runter", ArrowLeft: "links", KeyA: "links", ArrowRight: "rechts", KeyD: "rechts" };
  document.addEventListener("keydown", function (ev) {
    if (ev.target && /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
    if (document.querySelector("dialog[open]")) return;
    var name = TASTEN[ev.code];
    if (ev.code === "Escape" && el.bereich.classList.contains("vollbild")) { schliessen(); return; }
    if (name && (zustand === "laeuft" || zustand === "pause" || zustand === "wartet")) { ev.preventDefault(); lenken(name); return; }
    if ((ev.code === "Space" || ev.code === "KeyP") && (zustand === "laeuft" || zustand === "pause")) { ev.preventDefault(); pause(); }
  });

  Array.prototype.forEach.call(document.querySelectorAll(".spiel-taste[data-richtung]"), function (b) {
    b.addEventListener("pointerdown", function (ev) {
      ev.preventDefault(); lenken(b.getAttribute("data-richtung"));
      b.classList.add("gedrueckt"); setTimeout(function () { b.classList.remove("gedrueckt"); }, 120);
    });
    b.addEventListener("click", function (ev) { if (ev.detail === 0) lenken(b.getAttribute("data-richtung")); }); // Tastatur
  });
  el.pause.addEventListener("click", function () { pause(); });

  var wisch = null;
  var flaeche = el.bereich;  // im Spielmodus kann man überall wischen, nicht nur auf dem Feld
  var spielt = function () { return zustand === "laeuft" || zustand === "wartet" || zustand === "pause"; };
  flaeche.addEventListener("touchstart", function (ev) {
    if (!spielt() || (ev.target.closest && ev.target.closest("button"))) return;
    var t = ev.changedTouches[0]; wisch = { x: t.clientX, y: t.clientY };
  }, { passive: true });
  flaeche.addEventListener("touchmove", function (ev) {
    if (el.bereich.classList.contains("vollbild")) ev.preventDefault();
    if (!wisch) return;
    var t = ev.changedTouches[0], dx = t.clientX - wisch.x, dy = t.clientY - wisch.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    lenken(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "rechts" : "links") : (dy > 0 ? "runter" : "hoch"));
    wisch = { x: t.clientX, y: t.clientY };
  }, { passive: false });
  flaeche.addEventListener("touchend", function () { wisch = null; });

  el.start.addEventListener("click", starten);
  el.ton.addEventListener("click", function () {
    tonAn = !tonAn;
    el.ton.setAttribute("aria-pressed", tonAn ? "true" : "false");
  });
  el.zu.addEventListener("click", schliessen);

  el.teilen.addEventListener("click", function () {
    var url = "https://www.prozesswurm.de/spiel/schritt-fuer-schritt/";
    var text = "Ich hab " + ablaeufe + (ablaeufe === 1 ? " Ablauf" : " Abläufe") + " sauber erledigt und " + punkte +
      " Punkte geholt. Doktor Kuddelmuddel hatte keine Chance. Schaffst du mehr?";
    zaehlen("spiel/geteilt", "Spielergebnis geteilt");
    if (navigator.share) {
      navigator.share({ title: "Prozesswurm gegen Kuddelmuddel", text: text, url: url }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text + " " + url).then(function () { el.teilen.textContent = "Text kopiert"; }, function () {});
    }
  });

  document.addEventListener("visibilitychange", function () { if (document.hidden) pause(true); });
  window.addEventListener("resize", messen);

  // Startbild: Wurm und ein paar Schritte schon zu sehen
  messen();
  neu();
  anzeigen();
  requestAnimationFrame(schleife);
})();

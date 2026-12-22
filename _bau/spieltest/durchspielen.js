#!/usr/bin/env node
/* Spielt das Hüpfspiel automatisch durch (ohne Bildschirm) und prüft:
   Jede Welt ist ohne Treffer schaffbar, jede goldene Idee ist erreichbar, der Endgegner ist besiegbar.
   Aufruf im Hauptordner:  node _bau/spieltest/durchspielen.js */
"use strict";
const fs = require("fs"), path = require("path");
const q = fs.readFileSync(path.join(__dirname, "../../assets/js/huepfspiel.js"), "utf8");
const kern = q.slice(q.indexOf("/* KERN-ANFANG */"), q.indexOf("/* KERN-ENDE */"));
const { neuerStand, rechnen } = new Function(kern + "; return { neuerStand, rechnen };")();
const DT = 1 / 120, K = 40, SCHRITT = 18;             // eine Entscheidung alle 0,15 s
const ZUEGE = [[1, 0, 0], [1, 1, 1], [1, 1, 0], [0, 0, 0], [0, 1, 1], [-1, 0, 0], [-1, 1, 1], [-1, 1, 0], [0, 1, 0]];
const kopie = S => { const w = S.w; const T = structuredClone(Object.assign({}, S, { ereignisse: [] })); return T; };
function zug(S, z) { const T = kopie(S); for (let i = 0; i < SCHRITT; i++) rechnen(T, { links: z[0] < 0, rechts: z[0] > 0, sprung: !!z[1], sprungNeu: !!z[2] && i === 0 }, DT); return T; }
// Strahlensuche: behält die besten verschiedenen Zustände
function suche(S0, wert, fertig, breite, tiefe) {
  let menge = [S0], bestes = -1e9, seit = 0;
  for (let t = 0; t < tiefe; t++) {
    const neu = new Map();
    for (const S of menge) for (const z of ZUEGE) {
      if (z[2] && !(S.p.boden || S.p.doppelt)) continue;
      const T = zug(S, z); if (T.nerven < S0.nerven) continue; if (fertig(T)) return T;
      const s = [Math.round(T.p.x / 24), Math.round(T.p.y / 24), T.p.doppelt ? 1 : 0, T.p.vy > 0 ? 1 : 0, T.boss ? T.boss.leben : 0].join(), v = wert(T);
      if (!neu.has(s) || neu.get(s)[0] < v) neu.set(s, [v, T]);
    }
    menge = [...neu.values()].sort((a, b) => b[0] - a[0]).slice(0, breite).map(a => a[1]); if (!menge.length) return { tot: t };
    const b = wert(menge[0]); if (b > bestes + 5) { bestes = b; seit = 0; } else if (++seit > 90) break;
  }
  return { steckt: Math.round(menge[0].p.x / K * 10) / 10, y: Math.round(-menge[0].p.y / K * 10) / 10 };
}
let fehler = 0;
const melde = (ok, t) => { console.log((ok ? "ok      " : "FEHLER  ") + t); if (!ok) fehler++; };
for (let nr = 0; nr < 3; nr++) {
  let S = neuerStand(nr); const E = suche(S, T => T.p.x, T => T.fertig > 0, 14, 900);
  melde(!!E.w, `Welt ${nr + 1} ohne Treffer ins Ziel` + (E.w ? ` in ${Math.round(E.spielzeit)} s` : ": " + JSON.stringify(E)));
  S.w.ideen.forEach((idee, i) => {
    let A = neuerStand(nr); const vorn = nr === 0 && i === 1 ? A.w.loecher[0].x : idee.x;
    // Start: letztes festes Bodenstück mit Abstand vor der Idee
    const f = A.w.fest.filter(b => b.art === "boden" && b.x < vorn - 6 * K).pop(); A.p.x = Math.max(f.x + 30, Math.min(vorn - 9 * K, f.x + f.b - 60)); A.p.y = f.y - 58; A.p.unverw = 1.5;
    const ziel = T => nr === 0 && i === 1 && T.p.y > -11 * K ? [T.w.loecher[0].x, T.w.loecher[0].y, 5000] : [idee.x, idee.y, 0];
    const R = suche(A, T => { const [x, y, m] = ziel(T); return -Math.hypot(T.p.x + 18 - x, (T.p.y + 29 - y) * 1.2) - m; }, T => T.w.ideen[i].weg, 60, 260);
    melde(!!R.w, `Welt ${nr + 1}, Idee „${idee.text}“ erreichbar` + (R.w ? "" : " " + JSON.stringify(R)));
  });
}
const B = suche(neuerStand(3), T => -T.boss.leben * 3000 - Math.abs(T.p.x + 18 - T.boss.x - 62) - Math.abs(T.p.y + 240) * 0.5 + T.zeit, T => T.boss.leben <= 0, 40, 900);
melde(!!B.w, "Endgegner ohne Treffer besiegbar" + (B.w ? ` in ${Math.round(B.spielzeit)} s` : " " + JSON.stringify(B)));
process.exit(fehler ? 1 : 0);

// Baut aus den Lektionen der App eigene Seiten, damit Google sie findet.
// Aufruf im Hauptordner:  node _bau/lektionsseiten.mjs
// Danach neu veröffentlichen. Immer ausführen, wenn sich Lektionen ändern.
// Ordner, die mit _ beginnen, veröffentlicht GitHub Pages nicht – dieses Skript bleibt also privat.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'lernwerkstatt');
const BASE = 'https://www.prozesswurm.de/lernwerkstatt/';
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const all = JSON.parse(html.match(/const ALL = (\[.*?\]);\n/s)[1]);
const levelsSrc = html.match(/const LEVELS = (\[[\s\S]*?\n\]);\nLEVELS\.forEach/)[1];
const levels = vm.runInNewContext('(' + levelsSrc + ')');
levels.forEach(lv => { if (lv.branches) lv.ids = lv.branches.flatMap(b => b.ids); });
const L = Object.fromEntries(all.map(l => [l.id, l]));
const kernM = html.match(/const KERN = (\{.*?\});\n/s);
const KERN = kernM ? JSON.parse(kernM[1]) : {};
// Bildbeschreibungen wie in der App (const PICS: id -> [Beschreibung, Seitenverhältnis, Höhe])
const picsM = html.match(/const PICS = (\{[\s\S]*?\n\});\n/);
const PICS = picsM ? vm.runInNewContext('(' + picsM[1] + ')') : {};
const altOf = id => (PICS[id] && PICS[id][0]) || '';
// Häufige Fragen je Lektion, von Hand gepflegt in _bau/lektions-fragen.json
const fragenDatei = path.join(path.dirname(new URL(import.meta.url).pathname), 'lektions-fragen.json');
const FRAGEN = fs.existsSync(fragenDatei) ? JSON.parse(fs.readFileSync(fragenDatei, 'utf8')) : {};
// Text mit fetten Kernsätzen (wie in der App), jede Stelle einmal pro Lektion
// Passende Vorlagen und Wurmloch-Bausteine je Lektion, gebaut von bauen.py (vorher laufen lassen)
const VERB = JSON.parse(fs.readFileSync(path.join(ROOT, 'verbindungen.js'), 'utf8').match(/VERBINDUNGEN = (\{.*\});/s)[1]);
const escK = (t, done, id) => { let s = String(t), out = '', last = 0; const hits = [];
  (KERN[id] || []).forEach(ph => { if (done.has(ph)) return; const i = s.indexOf(ph); if (i >= 0) hits.push([i, i + ph.length, ph]); });
  hits.sort((x, y) => x[0] - y[0]).forEach(([a, b, ph]) => { if (a < last) return; done.add(ph); out += esc(s.slice(last, a)) + '<strong>' + esc(s.slice(a, b)) + '</strong>'; last = b; });
  return out + esc(s.slice(last)); };

// Merkbild aus der App als einfaches HTML (ohne Symbole), Quelle: l.mk in index.html
const merkStatic = l => { const m = l.mk; if (!m) return `<p class="mk-s">${esc(l.aha)}</p>`;
  const flat = ['kacheln', 'gegen'].includes(m.f), weg = ['kette', 'kreis'].includes(m.f);
  const items = m.p.map(p => `<li><b>${m.f === 'abc' ? esc(p[0]) + ' wie ' : ''}${esc(p[1])}</b>${p[2] ? `<small>${esc(p[2])}</small>` : ''}${p[3] ? `<small> (z. B. ${esc(p[3])})</small>` : ''}</li>`).join('');
  return `${m.k ? `<p class="mk-k">${esc(m.k)}</p>` : ''}<ul class="mk${flat ? ' n' + m.p.length : ''}${weg ? ' weg' : ''}">${items}</ul>${m.f === 'kreis' ? '<p class="mk-x">Und dann wieder von vorn.</p>' : ''}${m.x ? `<p class="mk-x">${esc(m.x)}</p>` : ''}<p class="mk-s">${esc(l.aha)}</p>`; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const today = new Date().toISOString().slice(0, 10);
const order = levels.flatMap(lv => lv.ids).filter(id => L[id]);
const levelOf = id => levels.find(lv => lv.ids.includes(id));
const branchOf = id => { const lv = levelOf(id); return lv && lv.branches ? lv.branches.find(b => b.ids.includes(id)) : null; };

const css = `
@font-face{font-family:"Atkinson Hyperlegible";src:url(/lernwerkstatt/fonts/atkinson-hyperlegible-latin-400-normal.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"Atkinson Hyperlegible";src:url(/lernwerkstatt/fonts/atkinson-hyperlegible-latin-700-normal.woff2) format("woff2");font-weight:700;font-display:swap}
@font-face{font-family:"Bricolage Grotesque";src:url(/lernwerkstatt/fonts/bricolage-grotesque-latin-800-normal.woff2) format("woff2");font-weight:800;font-display:swap}
:root{--bg:#F2F5F0;--surface:#fff;--fg:#1C241D;--muted:#5A675C;--worm:#2E9A43;--ink:#1D7432;--soft:#DDF1DF;--line:#D3DBCE}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#131915;--surface:#1C231E;--fg:#E7EDE5;--muted:#9CAA9E;--worm:#5BC86C;--ink:#86E294;--soft:#1F3A24;--line:#334036;--on:#0E2A14;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#131915;--surface:#1C231E;--fg:#E7EDE5;--muted:#9CAA9E;--worm:#5BC86C;--ink:#86E294;--soft:#1F3A24;--line:#334036;--on:#0E2A14;color-scheme:dark}
.bar{display:flex;align-items:center;justify-content:space-between;gap:10px}
.theme-cycle{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;flex:none;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--fg);cursor:pointer;padding:0}
.theme-cycle svg{width:20px;height:20px;display:none}.theme-cycle[data-current="auto"] .ic-auto,.theme-cycle[data-current="light"] .ic-light,.theme-cycle[data-current="dark"] .ic-dark{display:block}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:17px/1.6 "Atkinson Hyperlegible",system-ui,sans-serif}
main{max-width:680px;margin:0 auto;padding:20px 16px 48px}
a{color:var(--ink)}h1,h2{font-family:"Bricolage Grotesque","Trebuchet MS",sans-serif;line-height:1.2}
h1{font-size:30px;margin:8px 0}h2{font-size:21px;margin:28px 0 8px}
.top{display:flex;align-items:center;gap:10px;text-decoration:none;color:var(--fg);font-weight:700}
.k{font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:700}
.lead{font-size:19px;color:var(--muted)}
.box{background:var(--surface);border-radius:16px;padding:14px 18px;margin:14px 0;border:1px solid var(--line)}
.aha{background:var(--soft);border:0;font-weight:700}
.mk{display:grid;gap:8px;margin:10px 0 0;padding:0;list-style:none}.mk.n2{grid-template-columns:1fr 1fr}.mk.n3{grid-template-columns:1fr 1fr 1fr}.mk.n4{grid-template-columns:1fr 1fr}
.mk li{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:8px 10px;margin:0;font-weight:400;line-height:1.3}.mk li b{display:block;font-family:"Bricolage Grotesque","Trebuchet MS",sans-serif;font-weight:800}.mk li small{color:var(--muted)}
.mk.weg li+li::before{content:"↓ ";color:var(--worm);font-weight:800}.mk-k,.mk-x{font-weight:400;color:var(--muted);margin:6px 0}.mk-s{font-size:20px;margin:12px 0 0;color:var(--ink)}
@media (max-width:480px){.mk.n3{grid-template-columns:1fr}}
.cta{display:block;text-align:center;background:var(--worm);color:var(--on,#fff);text-decoration:none;font-weight:700;border-radius:14px;padding:15px;margin:26px 0 10px;font-size:18px}
.nav{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:18px;font-size:15px}
ol{padding-left:22px}li{margin-bottom:6px}
.list a{display:block;padding:6px 0;text-decoration:none}.list small{color:var(--muted)}
.faq details{background:var(--surface);border:1px solid var(--line);border-radius:14px;margin:8px 0}.faq summary{display:flex;justify-content:space-between;gap:14px;cursor:pointer;padding:12px 16px;font-weight:700;list-style:none}.faq summary::-webkit-details-marker{display:none}.faq summary::after{content:'+';flex:none;color:var(--muted)}.faq details[open] summary::after{content:'–'}.faq details p{margin:0;padding:0 16px 14px}
footer{max-width:680px;margin:0 auto;padding:0 16px 40px;font-size:14px;color:var(--muted)}`;

// Hat eine Lektion ein eigenes Bild (bilder/<id>.webp), wird es oben gezeigt und als Vorschaubild beim Teilen genutzt.
const picOf = id => fs.existsSync(path.join(ROOT, 'bilder', `${id}.webp`)) ? `bilder/${id}.webp` : null;
// Lernfilm (filme/<id>.mp4 mit Vorschaubild filme/<id>.webp): wird unter dem Bild gezeigt und als VideoObject gemeldet.
const filmOf = id => fs.existsSync(path.join(ROOT, 'filme', `${id}.mp4`)) ? `filme/${id}` : null;
// Höhe des Bildes aus dem WebP-Kopf lesen, damit width und height stimmen (die Seite springt beim Laden nicht).
const picHeight = (pic, w = 1200) => { try { const b = fs.readFileSync(path.join(ROOT, pic)); const k = b.toString('ascii', 12, 16);
  let W, H; if (k === 'VP8X') { W = 1 + b.readUIntLE(24, 3); H = 1 + b.readUIntLE(27, 3); } else if (k === 'VP8 ') { W = b.readUInt16LE(26) & 0x3fff; H = b.readUInt16LE(28) & 0x3fff; }
  else if (k === 'VP8L') { const n = b.readUInt32LE(21); W = 1 + (n & 0x3fff); H = 1 + ((n >> 14) & 0x3fff); }
  return W && H ? Math.round(H * w / W) : null; } catch { return null; } };
// Titel fürs Suchergebnis: höchstens 65 Zeichen. Passt „einfach erklärt“ nicht mehr hinein, fällt es weg.
const titleOf = t => { const a = `${t} – einfach erklärt | Prozesswurm`; return [...a].length <= 65 ? a : `${t} | Prozesswurm`; };
// Eigene Beschreibung für Lektionen, deren Kurzbeschreibung plus Merksatz zu kurz für Suchergebnisse ist.
// Eigene Titel fürs Suchergebnis (freigegeben), sonst gilt titleOf.
const TITEL = {
  b06: 'Prozesslandkarte mit Beispiel – einfach erklärt | Prozesswurm',
};
const DESC = {
  c03: 'Eine Annahme in der Praxis prüfen, statt lange zu diskutieren. Der Prozesswurm zeigt, wie ein kleiner Test Streit erspart. Testen statt streiten.',
  s07: 'Prozessorientierung als Kultur statt als Projekt mit Enddatum. Der Prozesswurm zeigt, wie daraus Alltag wird. Gewohnheit schlägt Großprojekt.',
};
// Strukturierte Daten (JSON-LD) für Google und KI-Suchen. Nur Daten, kein ausführbares Skript.
const ORG = { '@type': 'Organization', '@id': 'https://www.prozesswurm.de/#org', name: 'Prozesswurm', url: 'https://www.prozesswurm.de/' };
const COURSE = { '@type': 'Course', '@id': `${BASE}#kurs`, name: 'Prozesswurm Lernwerkstatt', url: BASE, inLanguage: 'de',
  description: 'Kostenlose Lern-App: Prozessmanagement einfach erklärt, in Stufen von A1 bis C2 wie beim Sprachenlernen.',
  provider: ORG, isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR', category: 'Free' },
  hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: 'PT8H' } };
const ldTag = obj => obj ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...obj }).replace(/</g, '\\u003c')}</script>\n` : '';
const crumbs = list => ({ '@type': 'BreadcrumbList', itemListElement: list.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
const cut = (t, n) => t.length <= n ? t : t.slice(0, t.lastIndexOf(' ', n - 1)) + ' …';
const head = (title, desc, url, img, ld) => `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://www.prozesswurm.de/lernwerkstatt https://prozesswurm.goatcounter.com; font-src 'self'; connect-src 'self' https://prozesswurm.goatcounter.com; frame-src https://suno.com https://www.youtube-nocookie.com; media-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}"><link rel="icon" href="/lernwerkstatt/favicon-64.png">
<meta property="og:type" content="article"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${BASE}${img || 'app-og.jpg'}"><meta property="og:locale" content="de_DE">
<script src="/assets/js/theme.js"></script>
${ldTag(ld)}<style>${css}</style>
<script data-goatcounter="https://prozesswurm.goatcounter.com/count" async src="/assets/js/zaehlen.js"></script>
</head><body><main>
<div class="bar"><a class="top" href="/lernwerkstatt/"><img src="/lernwerkstatt/wurm.png?v=2" width="44" height="40" alt="">Prozesswurm Lernwerkstatt</a><button type="button" class="theme-cycle" data-theme-cycle data-current="auto" aria-label="Darstellung: Automatisch. Antippen zum Wechseln"><svg class="ic-auto" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg><svg class="ic-light" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><svg class="ic-dark" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg></button></div>`;

const foot = `</main><footer>Kostenlos von Prozesswurm, ohne Anmeldung und ohne Werbung. Für dich und dein Team frei nutzbar, bitte „Prozesswurm“ als Quelle nennen.<br>
<a href="/lernwerkstatt/lektionen.html">Alle Lektionen</a> · <a href="/lernwerkstatt/hilfe.html">Hilfe</a> · <a href="https://www.prozesswurm.de/">prozesswurm.de</a> · <a href="https://www.prozesswurm.de/impressum/">Impressum</a> · <a href="https://www.prozesswurm.de/datenschutz/">Datenschutz</a></footer></body></html>\n`;

fs.mkdirSync(path.join(ROOT, 'lektion'), { recursive: true });
for (const f of fs.readdirSync(path.join(ROOT, 'lektion'))) if (f.endsWith('.html') && !L[f.slice(0, -5)]) fs.unlinkSync(path.join(ROOT, 'lektion', f));

for (const id of order) {
  const l = L[id], lv = levelOf(id), br = branchOf(id);
  const ids = br ? br.ids : lv.ids, pos = ids.indexOf(id), prev = ids[pos - 1], next = ids[pos + 1];
  const where = `${lv.code} · ${br ? 'Vertiefung ' + br.name : lv.name}`;
  const url = `${BASE}lektion/${id}.html`;
  const pic = picOf(id);
  const film = filmOf(id);
  const ld = { '@graph': [
    { '@type': 'LearningResource', '@id': url + '#lektion', name: l.t, headline: l.t, description: l.d, abstract: l.aha, url, inLanguage: 'de',
      image: `${BASE}${pic || 'app-og.jpg'}`, timeRequired: `PT${l.min}M`, educationalLevel: lv.code, learningResourceType: 'Lektion',
      isAccessibleForFree: true, teaches: (KERN[id] || []).join('; ') || l.aha, author: ORG, publisher: ORG, isPartOf: { '@id': `${BASE}#kurs`, '@type': 'Course', name: COURSE.name, url: BASE } },
    crumbs([['Prozesswurm', 'https://www.prozesswurm.de/'], ['Lernwerkstatt', BASE], ['Alle Lektionen', `${BASE}lektionen.html`], [l.t, url]])] };
  if (film) ld['@graph'].push({ '@type': 'VideoObject', name: `Lernfilm: ${l.t}`, description: `${l.d} Mit Doktor Kuddelmuddel und dem Prozesswurm.`,
    thumbnailUrl: `${BASE}${film}.webp`, contentUrl: `${BASE}${film}.mp4`, uploadDate: '2026-12-12', duration: 'PT30S', inLanguage: 'de', publisher: ORG });
  const faq = (FRAGEN[id] || []).map(([q, a]) => ({ q, a }));
  if (faq.length) ld['@graph'].push({ '@type': 'FAQPage', mainEntity: faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  const page = head(TITEL[id] || titleOf(l.t), DESC[id] || cut(`${l.d} ${l.aha}`, 158), url, pic, ld) + `
${pic ? `<img src="/lernwerkstatt/${pic}?v=1" alt="${esc(altOf(id))}" width="1200"${picHeight(pic) ? ` height="${picHeight(pic)}"` : ''} style="width:100%;height:auto;border-radius:16px;margin:12px 0 4px">` : ''}
${film ? `<video src="/lernwerkstatt/${film}.mp4?v=1" poster="/lernwerkstatt/${film}.webp?v=1" controls playsinline preload="none" aria-label="Lernfilm: ${esc(l.t)}" style="display:block;width:100%;max-width:340px;aspect-ratio:9/16;height:auto;margin:14px auto 4px;border-radius:16px;background:#121713"></video><p class="k" style="text-align:center">Lernfilm, 30 Sekunden, ohne Ton. Video mit KI erstellt.</p>\n` : ''}<p class="k">${esc(where)} · ${l.min} Minuten</p>
<h1>${esc(l.t)}</h1>
<p class="lead">${esc(l.d)}</p>
<div class="box aha">Zum Merken${merkStatic(l)}</div>
${(() => { const d = new Set(); return l.exp.map(p => `<p>${escK(p, d, id)}</p>`).join('\n') + (l.steps ? `<ol>${l.steps.map(x => `<li>${escK(x, d, id)}</li>`).join('')}</ol>` : ''); })()}
<h2>Beispiel aus dem Alltag</h2><div class="box">${esc(l.ex)}</div>
<h2>Für deinen Alltag</h2><p>${esc(l.task)}</p>
${VERB[id] ? `<h2>Jetzt anwenden</h2><div class="list">${VERB[id].map(([u, n, a]) => `<a href="${u}"><b>${esc(n)}</b><br><small>${esc(a)}</small></a>`).join('')}</div>` : ''}
${faq.length ? `<h2>Häufige Fragen</h2>\n<div class="faq">${faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>` : ''}
<a class="cta" href="/lernwerkstatt/#lektion=${id}">In der Lernwerkstatt lernen und ${l.quiz.length} ${l.quiz.some(q => q.typ) ? 'Aufgaben lösen' : 'Fragen beantworten'} →</a>
<div class="nav">${prev ? `<a href="${prev}.html">← ${esc(L[prev].t)}</a>` : '<span></span>'}${next ? `<a href="${next}.html">${esc(L[next].t)} →</a>` : ''}</div>
` + foot;
  fs.writeFileSync(path.join(ROOT, 'lektion', `${id}.html`), page);
}

// Übersicht aller Lektionen
const overview = head('Alle Lektionen: Prozessmanagement Schritt für Schritt | Prozesswurm',
  'Alle Lektionen der kostenlosen Prozesswurm Lernwerkstatt von A1 bis C2: Prozesse, Rollen, Prozesslandkarte, Werkzeuge, Lean, Veränderung und KI zum Nachlesen.',
  `${BASE}lektionen.html`, null, { '@graph': [COURSE, { '@type': 'ItemList', name: 'Alle Lektionen der Prozesswurm Lernwerkstatt',
    itemListElement: order.map((id, i) => ({ '@type': 'ListItem', position: i + 1, url: `${BASE}lektion/${id}.html`, name: L[id].t })) },
    crumbs([['Prozesswurm', 'https://www.prozesswurm.de/'], ['Lernwerkstatt', BASE], ['Alle Lektionen', `${BASE}lektionen.html`]])] }) + `
<h1>Alle Lektionen: Prozessmanagement Schritt für Schritt</h1>
<p class="lead">Alle Lektionen der Prozesswurm Lernwerkstatt zum Nachlesen. Kostenlos und ohne Anmeldung. Mit Quiz, Abzeichen und Fortschritt geht es in der <a href="/lernwerkstatt/">Lernwerkstatt</a>.</p>
${levels.map(lv => `<h2>${lv.code} · ${esc(lv.name)}</h2><p>${esc(lv.sub)}</p>` + (lv.branches
  ? lv.branches.map(b => `<p class="k">Vertiefung ${esc(b.name)}</p><div class="list">${b.ids.map(id => `<a href="lektion/${id}.html">${esc(L[id].t)}<br><small>${esc(L[id].d)}</small></a>`).join('')}</div>`).join('')
  : `<div class="list">${lv.ids.map(id => `<a href="lektion/${id}.html">${esc(L[id].t)}<br><small>${esc(L[id].d)}</small></a>`).join('')}</div>`)).join('\n')}
` + foot;
fs.writeFileSync(path.join(ROOT, 'lektionen.html'), overview);

// Hilfe als eigene Seite (gleiche Inhalte wie in der App, Quelle: const HELP in index.html)
const help = JSON.parse(html.match(/const HELP = (\[.*?\]);\n/s)[1]);
const helpGroups = [...new Set(help.map(h => h.g))];
const slug = g => g.toLowerCase().replace(/[^a-zäöüß]+/g, '-').replace(/^-|-$/g, '');
const helpBody = h => [...(h.a || []).map(p => `<p>${esc(p)}</p>`), h.s ? `<ol>${h.s.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : '', ...(h.a2 || []).map(p => `<p>${esc(p)}</p>`)].join('\n');
const helpPage = head('Hilfe: So funktioniert die Prozesswurm Lernwerkstatt',
  'Anleitung zur kostenlosen Prozesswurm Lernwerkstatt: erste Schritte, Lektionen, Werkzeuge, Team-Lernpfad, Urkunden, Fortschritt sichern und Datenschutz.',
  `${BASE}hilfe.html`, null, { '@type': 'FAQPage', mainEntity: help.map(h => ({ '@type': 'Question', name: h.q,
    acceptedAnswer: { '@type': 'Answer', text: [...(h.a || []), ...(h.s || []).map((x, i) => `${i + 1}. ${x}`), ...(h.a2 || [])].join(' ') } })) }) + `
<h1>Hilfe: So funktioniert die Lernwerkstatt</h1>
<p class="lead">Alle Fragen und Antworten zur Prozesswurm Lernwerkstatt. Zum Nachlesen, Ausdrucken und Weiterschicken, zum Beispiel an dein Team oder deine Kursgruppe.</p>
<div class="box">${helpGroups.map(g => `<a href="#${slug(g)}">${esc(g)}</a>`).join(' · ')}</div>
${helpGroups.map(g => `<h2 id="${slug(g)}">${esc(g)}</h2>\n` + help.filter(h => h.g === g).map(h => `<h3 id="${h.id}" style="font-size:18px;margin:22px 0 6px">${esc(h.q)}</h3>\n${helpBody(h)}`).join('\n')).join('\n')}
<a class="cta" href="/lernwerkstatt/">Zur Lernwerkstatt →</a>
` + foot;
fs.writeFileSync(path.join(ROOT, 'hilfe.html'), helpPage);

// Sitemap und robots.txt
// lastmod: Tag der letzten echten Änderung laut Git. Nur wenn die Datei gerade neu erzeugt
// und noch nicht committet ist, gilt heute. So meldet die Sitemap nicht bei jedem Bau alles als neu.
function lastmod(u) {
  const rel = path.join('lernwerkstatt', u.slice(BASE.length) || 'index.html');
  const cwd = path.dirname(ROOT);
  try {
    const offen = execFileSync('git', ['status', '--porcelain', '--', rel], { cwd, encoding: 'utf8' }).trim();
    if (offen) return today;
    return execFileSync('git', ['log', '-1', '--format=%cs', '--', rel], { cwd, encoding: 'utf8' }).trim() || today;
  } catch { return today; }
}
const urls = [BASE, `${BASE}lektionen.html`, `${BASE}hilfe.html`, ...order.map(id => `${BASE}lektion/${id}.html`)];
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${u}</loc><lastmod>${lastmod(u)}</lastmod></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n`);
console.log(`Fertig: ${order.length} Lektionsseiten, Übersicht, Hilfe (${help.length} Fragen), Sitemap mit ${urls.length} Adressen.`);

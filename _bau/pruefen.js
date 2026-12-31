/* Prozesswurm: Rundgang vor und nach jedem Veröffentlichen (seit 22.12.2026).
   Aufruf im Hauptordner:  node _bau/pruefen.js          prüft den Stand auf der Festplatte
                           node _bau/pruefen.js --live   prüft www.prozesswurm.de
   Braucht Playwright. Die Besucherzählung ist dabei gesperrt, der Rundgang verfälscht keine Zahlen.
   Neue Funktion auf der Website? Hier eine Prüfung ergänzen. Exit-Code 1 bei einem Fehler. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const HAUPT = path.resolve(__dirname, '..'), LIVE = process.argv.includes('--live'), B = 'https://www.prozesswurm.de/';
const ART = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.webmanifest': 'application/manifest+json' };
const fehler = [], ok = [];
const pruefe = (gut, name, mehr) => { (gut ? ok : fehler).push(name + (gut || !mehr ? '' : ': ' + mehr)); };
const datei = url => { let f = path.join(HAUPT, decodeURIComponent(new URL(url).pathname)); if (f.endsWith(path.sep)) f = path.join(f, 'index.html'); return f; };

(async () => {
  const br = await chromium.launch();
  async function seite() {
    const c = await br.newContext({ viewport: { width: 393, height: 659 }, serviceWorkers: 'block' });
    await c.route('**/*', r => {
      const u = r.request().url();
      if (!u.startsWith(B)) return r.abort();
      if (LIVE) return r.continue();
      const f = datei(u);
      return fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ status: 200, contentType: ART[path.extname(f)] || 'text/plain', body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: '' });
    });
    await c.addInitScript(() => {
      window.__regel = [];
      document.addEventListener('securitypolicyviolation', e => window.__regel.push(e.violatedDirective + ' ' + e.blockedURI));
      if (navigator.serviceWorker) navigator.serviceWorker.register = u => { window.__sw = new URL(u, location.href).href; return Promise.resolve({}); };
    });
    const p = await c.newPage(); p.setDefaultTimeout(15000); p.probleme = [];
    p.on('pageerror', e => p.probleme.push('Skriptfehler ' + e.message));
    p.on('response', r => { if (r.status() >= 400) p.probleme.push(r.status() + ' ' + r.url()); });
    return p;
  }
  const versuch = async (name, f) => { let p; try { p = await seite(); await f(p); } catch (e) { fehler.push(name + ': ' + e.message.split('\n')[0]); } finally { if (p) await p.context().close(); } };
  const lesen = async pfad => LIVE ? (await fetch(B + pfad + '?pruefung=' + Date.now())).text() : fs.readFileSync(path.join(HAUPT, pfad), 'utf8');

  /* 1. Such-Index: jede Lektion ist drin, jedes Ziel auf der eigenen Seite gibt es */
  const index = JSON.parse(await lesen('suche.json')), lw = await lesen('lernwerkstatt/index.html');
  const lektionen = JSON.parse(lw.match(/const ALL = (\[.*?\]);\n/s)[1]);
  const fehlt = lektionen.filter(l => !index.some(x => x.url.endsWith('#lektion=' + l.id))).map(l => l.id);
  pruefe(!fehlt.length, `Alle ${lektionen.length} Lektionen in der Suche`, 'es fehlen ' + fehlt.join(', '));
  const tot = index.filter(x => !/^https?:/.test(x.url) && !fs.existsSync(datei(new URL(x.url, B).href))).map(x => x.url);
  pruefe(!tot.length, 'Alle Suchziele vorhanden', tot.join(', '));

  /* Verbindungen Lektion -> Vorlage oder Wurmloch: jedes Ziel gibt es, die Lektion zeigt sie an */
  const verb = JSON.parse((await lesen('lernwerkstatt/verbindungen.js')).match(/VERBINDUNGEN = (\{.*\});/s)[1]);
  const leer = Object.values(verb).flat().map(x => x[0]).filter(u => !fs.existsSync(datei(new URL(u, B).href)));
  pruefe(!leer.length, 'Alle Ziele von „Jetzt anwenden“ vorhanden', leer.join(', '));
  await versuch('Jetzt anwenden', async p => {
    await p.goto(B + 'lernwerkstatt/#lektion=l01'); await p.waitForSelector('.lc-done', { state: 'attached' });
    const n = await p.locator('#v-lesson .anw-z').count();
    pruefe(n === verb.l01.length && !p.probleme.length, 'Lektion zeigt „Jetzt anwenden“', n + ' Links, ' + p.probleme.join(', '));
  });

  /* 2. Alle Seiten: Skriptfehler, fehlende Dateien, Sicherheitsregeln, kaputte Bilder, Zwischenspeicher */
  const adressen = [...(await lesen('sitemap.xml')).matchAll(/<loc>([^<]+)/g)].map(m => m[1]).concat(B + 'lernwerkstatt/');
  const offen = [...new Set(adressen)]; const anzahl = offen.length; let schlecht = 0;
  await Promise.all(Array.from({ length: 4 }, async () => { let u; while ((u = offen.shift())) { const url = u; await versuch(url, async p => {
    await p.goto(url, { waitUntil: 'load' });
    const r = await p.evaluate(() => ({ regel: window.__regel, sw: window.__sw, main: !!document.querySelector('script[src*="assets/js/main.js"]'),
      bilder: [...document.images].filter(i => i.complete && !i.naturalWidth && i.getAttribute('src') && i.src.startsWith(location.origin)).map(i => i.src) }));
    const x = [...p.probleme, ...r.regel.map(t => 'Sicherheitsregel ' + t), ...r.bilder.map(t => 'Bild kaputt ' + t)];
    if (r.main && r.sw !== B + 'sw.js') x.push('Zwischenspeicher sucht falsche Adresse ' + r.sw);
    if (x.length) { schlecht++; fehler.push(url + ': ' + [...new Set(x)].slice(0, 4).join(' | ')); }
  }); } }));
  if (!schlecht) ok.push(`${anzahl} Seiten ohne Fehler`);

  /* 3. Suche bedienen, auf jeder Ordnertiefe. Das Beispiel im Suchfeld muss Treffer bringen. */
  await Promise.all(['', 'spiel/', 'spiel/nur-mal-kurz/', '404.html'].map(u => versuch('Suche auf /' + u, async p => {
    await p.goto(B + u); await p.locator('[data-search-open]:visible').first().click();
    const wort = (await p.getAttribute('#suchfeld', 'placeholder')).trim().split(/\s+/).pop();
    await p.fill('#suchfeld', wort); await p.locator('#suchergebnisse a').first().waitFor();
    const ziel = await p.locator('#suchergebnisse a').first().evaluate(a => a.href); const r = await p.goto(ziel);
    pruefe(!r || r.status() < 400, `Suche auf /${u} („${wort}“)`, ziel);
  })));

  /* 4. Spielpause: nach der zweiten Lektion öffnen, Spiel meldet sich, X führt zurück */
  await versuch('Spielpause', async p => {
    await p.goto(B + 'lernwerkstatt/');
    await p.evaluate(() => { const v = document.createElement('div'), k = document.createElement('button'); document.body.prepend(v); S.done = LEVELS[0].ids.slice(0, 2); pauseAnbieten(v, k); document.querySelector('.pause-ein').click(); });
    await p.waitForFunction(() => { const x = document.querySelector('.spielpause>button'); return x && x.hidden; });
    await p.frameLocator('.spielpause iframe').locator('#nk-zu').click();
    await p.waitForFunction(() => !document.querySelector('.spielpause'));
    pruefe(true, 'Spielpause öffnet und schließt');
  });

  await br.close();
  ok.forEach(t => console.log('ok      ' + t)); fehler.forEach(t => console.log('FEHLER  ' + t));
  console.log(fehler.length ? `\n${fehler.length} Fehler. Nicht veröffentlichen.` : '\nAlles in Ordnung.'); process.exit(fehler.length ? 1 : 0);
})();

{
/* ---------- Helfer ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = n => `<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => iso(new Date());
const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };
const diffDays = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
const deDate = s => { const [y, m, d] = s.split('-'); return `${+d}.${+m}.${y}`; };
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss');
const INTERVALS = [0, 1, 2, 4, 7, 14, 30];
const PILOT_WOCHEN = 12;
const LAENDER = ['Polen', 'Tschechien', 'der Slowakei', 'Rumänien', 'Bulgarien', 'Kroatien', 'Moldau'];

/* ---------- Zustand ---------- */
const KEY = 'sprechwerkstatt-v1';
const DEF = { v: 1, upd: 0, start: null, name: '', set: { perDay: 2, size: 'normal', weit: 'nein', laut: 'ja', farben: 'ja', voice: 'buttery', rate: 0.95, theme: '' }, cards: {}, heute: { d: '', n: 0 }, days: [], diary: [], weekly: [], own: [] };
const merge = o => { const s = JSON.parse(JSON.stringify(DEF)); if (o && typeof o === 'object') { for (const k of Object.keys(DEF)) if (o[k] !== undefined) s[k] = o[k]; s.set = Object.assign({}, DEF.set, o.set || {}); } return s; };
let S = (() => { try { const r = localStorage.getItem(KEY); if (r) return merge(JSON.parse(r)); } catch (e) { } return merge(null); })();
let DB = null, UID = null, dbBusy = false, dbAgain = false, saveT = null;
function save() {
  S.upd = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
  clearTimeout(saveT); saveT = setTimeout(saveDb, 1200);
}
async function saveDb() {
  if (!DB || !UID) return;
  if (dbBusy) { dbAgain = true; return; }
  dbBusy = true;
  try { await DB.doc('data/users/' + UID + '/stand').set({ json: JSON.stringify(S), upd: S.upd }); } catch (e) { }
  dbBusy = false;
  if (dbAgain) { dbAgain = false; saveDb(); }
}

/* ---------- Sätze ---------- */
const nameOf = () => (S.name || '').trim() || 'Alex';
const fill = t => String(t).replace(/\{name\}/g, nameOf());
const allSent = () => SENT.concat(S.own);
const byId = id => allSent().find(s => s.id === id);
const enOf = s => fill(s.c.map(x => x[0]).join(' '));
const card = id => S.cards[id];
const seen = id => !!(S.cards[id] && S.cards[id].seen);
const sicher = id => !!(S.cards[id] && S.cards[id].box >= 4);
const dueIds = () => allSent().filter(s => { const c = S.cards[s.id]; return c && c.seen && c.due <= today(); }).map(s => s.id);
const newToday = () => (S.heute.d === today() ? S.heute.n : 0);
const nextNew = n => SENT.filter(s => !seen(s.id)).slice(0, n).map(s => s.id);
const ownNew = () => S.own.filter(s => !seen(s.id)).map(s => s.id);
const etStand = n => { const l = SENT.filter(s => s.e === n); return { all: l.length, seen: l.filter(s => seen(s.id)).length, sicher: l.filter(s => sicher(s.id)).length }; };
const curEtappe = () => { const s = SENT.find(x => !seen(x.id)); return s ? s.e : 8; };

function rate(id, r) {
  const c = S.cards[id] || { box: 0, seen: 0, ok: 0, fast: 0, nicht: 0 };
  const neu = !c.seen;
  c.seen = (c.seen || 0) + 1;
  if (r === 3) { c.box = Math.min((c.box || 0) + 1, 6); c.ok = (c.ok || 0) + 1; c.due = addDays(today(), INTERVALS[c.box]); }
  else if (r === 2) { c.box = Math.max(1, c.box || 0); c.fast = (c.fast || 0) + 1; c.due = addDays(today(), 1); }
  else { c.box = 1; c.nicht = (c.nicht || 0) + 1; c.due = today(); }
  c.last = today();
  S.cards[id] = c;
  if (neu && !id.startsWith('m')) { if (S.heute.d !== today()) S.heute = { d: today(), n: 0 }; S.heute.n++; }
  markDay(); save();
}
function markDay() { const t = today(); if (!S.days.includes(t)) S.days.push(t); if (!S.start) S.start = t; }

/* ---------- Darstellung ---------- */
let viewerTheme = document.documentElement.getAttribute('data-theme');
function applySet() {
  const r = document.documentElement, st = S.set;
  r.dataset.size = st.size; r.dataset.weit = st.weit; r.dataset.laut = st.laut; r.dataset.farben = st.farben;
  if (st.theme) r.setAttribute('data-theme', st.theme); else if (viewerTheme) r.setAttribute('data-theme', viewerTheme); else r.removeAttribute('data-theme');
}
applySet();

function satzHtml(s, opt = {}) {
  const cls = opt.klein ? 'satz klein' : 'satz';
  return `<div class="${cls}" lang="en">${s.c.map((x, i) => `<span class="bs ${x[1]}${opt.hl === i ? ' hl' : ''}">${esc(fill(opt.hl === i && opt.alt ? opt.alt : x[0]))}<u>${esc(ROLES[x[1]].de)}</u></span>`).join('')}</div>`;
}
const lautHtml = s => s.laut ? `<div class="laut"><b>SO KLINGT ES</b><span>${esc(fill(s.laut))}</span></div>` : '';
const playBtns = (txt, extra = '') => `<div class="play">
  <button class="btn" data-say="${esc(txt)}">${ico('play')}Anhören</button>
  <button class="btn sec" data-say="${esc(txt)}" data-slow="1">${ico('langsam')}Langsam</button>${extra}</div>`;
function figuren(i) {
  const k = KUDDEL[i % KUDDEL.length], w = WURM[i % WURM.length];
  return `<div class="figur k"><img src="../lernwerkstatt/kuddel.png" alt="" width="58" height="71"><div class="blase"><b>Doktor Kuddelmuddel</b>${esc(k)}</div></div>
  <div class="figur w"><img src="../lernwerkstatt/wurm.png" alt="" width="58" height="53"><div class="blase"><b>Prozesswurm</b>${esc(w)}</div></div>`;
}
let toastT;
function toast(t) { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 2800); }

/* ---------- Vorlesen, Diktat, KI ---------- */
let TTS = null, DICT = null, SAMPLE = null, curDict = null;
const WEB = !(window.claude && typeof window.claude.use === 'function');
const FEEDBACK_MAIL = 'info@prozesswurm.de';
function webDict() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return null;
  if (IOS && STANDALONE) return null;
  let rec = null; const h = {};
  return { web: true, onPartial: f => h.p = f, onFinal: f => h.f = f, onState: f => h.s = f,
    start() { return new Promise((res, rej) => { try {
      rec = new SR(); rec.lang = 'en-GB'; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
      rec.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i], t = r[0].transcript; if (r.isFinal) h.f && h.f({ text: t }); else h.p && h.p({ text: t }); } };
      rec.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') rej({ code: 'not_granted' }); else if (e.error === 'no-speech') h.s && h.s({ state: 'idle', reason: 'no-speech' }); };
      rec.onend = () => h.s && h.s({ state: 'idle', reason: 'stopped' });
      rec.onstart = () => { h.s && h.s({ state: 'listening' }); res(); };
      rec.start(); } catch (e) { rej({ code: 'fehler' }); } }); },
    stop() { try { if (rec) rec.stop(); } catch (e) { } return Promise.resolve(); } };
}
let MR = null, mrChunks = [];
const kannAufnehmen = () => WEB && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
async function aufnahmeToggle(btn) {
  const box = $('#rec', sheet);
  if (MR && MR.state === 'recording') { MR.stop(); return; }
  try {
    const st = await navigator.mediaDevices.getUserMedia({ audio: true });
    mrChunks = []; MR = new MediaRecorder(st);
    MR.ondataavailable = e => { if (e.data && e.data.size) mrChunks.push(e.data); };
    MR.onstop = () => { st.getTracks().forEach(t => t.stop()); btn.innerHTML = ico('mic') + 'Neu aufnehmen'; btn.classList.remove('speaking');
      const url = URL.createObjectURL(new Blob(mrChunks, { type: MR.mimeType || 'audio/mp4' }));
      if (box) box.innerHTML = `<p><b>Deine Aufnahme</b></p><audio controls src="${url}"></audio>`; };
    MR.start(); btn.innerHTML = ico('mic') + 'Stopp'; btn.classList.add('speaking');
  } catch (e) { if (box) box.innerHTML = '<p class="muted">Das Mikrofon ist nicht freigegeben. Du kannst es in den Einstellungen deines Browsers erlauben.</p>'; }
}
function feedbackLink(mitBericht) {
  const body = 'Das hilft mir:\n\nDas fehlt mir:\n\nHier hakt es:\n\nIch habe Legasthenie oder Dysgrammatismus (ja, nein, weiß nicht):\n' + (mitBericht ? '\n\n' + bericht() : '');
  return `mailto:${FEEDBACK_MAIL}?subject=${encodeURIComponent('Feedback Sprachwerkstatt')}&body=${encodeURIComponent(body)}`;
}
async function speak(text, slow, btn) {
  text = fill(text);
  const rate = slow ? 0.72 : (+S.set.rate || 0.95);
  if (btn) btn.classList.add('speaking');
  try {
    if (TTS) { await TTS.speak(text, { voice: S.set.voice, rate, language: 'en' }); }
    else if ('speechSynthesis' in window) {
      await new Promise(res => {
        const ss = window.speechSynthesis, u = new SpeechSynthesisUtterance(text);
        const v = englischeStimme(); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB';
        u.rate = rate; u.pitch = 1; u.volume = 1;
        let fertig = false, gestartet = false; const ende = () => { if (!fertig) { fertig = true; res(); } };
        u.onstart = () => { gestartet = true; };
        u.onend = ende; u.onerror = () => { if (!tonHinweis) { tonHinweis = true; toast(IOS ? 'Kein Ton? Stell den Schalter an der Seite des iPhones auf laut.' : 'Vorlesen hat nicht geklappt. Prüf die Lautstärke.'); } ende(); };
        setTimeout(() => { if (!gestartet && !fertig && !tonHinweis && IOS) { tonHinweis = true; toast('Kein Ton? Stell den Schalter an der Seite des iPhones auf laut und dreh die Lautstärke hoch.'); } }, 1800);
        iosEntsperren();
        if (ss.speaking || ss.pending) ss.cancel();
        try { ss.resume(); } catch (e) { }
        ss.speak(u);
        setTimeout(ende, 2000 + text.length * 120);
      });
    } else toast('Vorlesen geht in diesem Browser leider nicht.');
  } catch (e) {
    if (e && e.code === 'not_granted') { TTS = null; toast('Vorlesen ist ausgeschaltet. Die Browserstimme springt ein.'); }
    else if (e && e.code === 'rate_limited') toast('Kurz durchatmen, dann noch mal tippen.');
  } finally { if (btn) btn.classList.remove('speaking'); }
}
const STILLE = 'data:audio/wav;base64,UklGRmQGAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YUAGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
let entsperrt = false;
function iosEntsperren() { if (entsperrt || !IOS) return; entsperrt = true; try { const a = new Audio(STILLE); a.setAttribute('playsinline', ''); a.play().catch(() => { }); } catch (e) { } }
let tonHinweis = false;
function englischeStimme() {
  if (!('speechSynthesis' in window)) return null;
  const vs = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang)); if (!vs.length) return null;
  const gut = ['Daniel', 'Samantha', 'Karen', 'Moira', 'Serena', 'Google UK English Female', 'Google US English'];
  for (const n of gut) { const v = vs.find(x => x.name.indexOf(n) === 0); if (v) return v; }
  return vs.find(v => /^en[-_]GB/i.test(v.lang) && v.localService) || vs.find(v => v.localService) || vs[0];
}
try { if ('speechSynthesis' in window) { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices(); } } catch (e) { }
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const STANDALONE = window.navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
function stopSpeak() { try { if (TTS) TTS.stop(); } catch (e) { } try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { } }
const EXP = [[/n't\b/g, ' not'], [/'s\b/g, ' is'], [/'m\b/g, ' am'], [/'re\b/g, ' are'], [/'ll\b/g, ' will'], [/\blet us\b/g, 'let us'], [/\blets\b/g, 'let us']];
function toks(t) { let s = norm(fill(t)).replace(/[’`]/g, "'"); for (const [a, b] of EXP) s = s.replace(a, b); s = s.replace(/\blet is\b/g, 'let us'); return s.replace(/[^a-z0-9' ]+/g, ' ').replace(/'/g, '').split(/\s+/).filter(Boolean); }
function vergleich(ziel, gehoert) {
  const z = toks(ziel), h = toks(gehoert), pool = h.slice();
  const marks = z.map(w => { const i = pool.indexOf(w); if (i >= 0) { pool.splice(i, 1); return true; } return false; });
  return { z, marks, ok: marks.filter(Boolean).length };
}
function dictStart(onText, onEnd) {
  if (!DICT) return false;
  let fin = '';
  curDict = { partial: t => onText((fin + ' ' + t).trim()), final: t => { fin = (fin + ' ' + t).trim(); onText(fin); }, state: s => { if (s.state === 'idle') { curDict = null; onEnd(fin); } } };
  DICT.start().catch(e => { curDict = null; onEnd(fin, e && e.code); });
  return true;
}
async function askJson(input) {
  if (!SAMPLE) throw { code: 'none' };
  if (typeof SAMPLE.json === 'function') { try { return await SAMPLE.json(input, { modelTier: 'default' }); } catch (e) { if (!(e instanceof TypeError)) throw e; } }
  const r = await SAMPLE(input, { modelTier: 'default' });
  const m = String(r.text || '').match(/\{[\s\S]*\}/);
  return JSON.parse(m ? m[0] : r.text);
}
async function initCaps() {
  if (WEB) { DICT = webDict(); if (DICT) { DICT.onPartial(({ text }) => curDict && curDict.partial(text)); DICT.onFinal(({ text }) => curDict && curDict.final(text)); DICT.onState(s => curDict && curDict.state(s)); } if ($('#sheet').hidden) render(); return; }
  const use = n => claude.use(n).catch(() => null);
  const [db, user, tts, dict, sample] = await Promise.all([use('db'), use('user'), use('tts'), use('dictation'), use('sample')]);
  TTS = tts; SAMPLE = sample; DICT = dict;
  if (DICT) { try { DICT.onPartial(({ text }) => curDict && curDict.partial(text)); DICT.onFinal(({ text }) => curDict && curDict.final(text)); DICT.onState(s => curDict && curDict.state(s)); } catch (e) { DICT = null; } }
  if (db && user) {
    try {
      const id = await user.id();
      if (id) {
        DB = db; UID = id;
        const snap = await Promise.race([db.doc('data/users/' + id + '/stand').get(), new Promise((_, rej) => setTimeout(() => rej('zeit'), 10000))]);
        if (snap && snap.exists) {
          const d = snap.data();
          if (d && d.json && (d.upd || 0) > (S.upd || 0)) { S = merge(JSON.parse(d.json)); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } applySet(); }
          else if ((S.upd || 0) > ((d && d.upd) || 0)) saveDb();
        } else if (S.upd) saveDb();
      }
    } catch (e) { }
  }
  if ($('#sheet').hidden) render();
}

/* ---------- Ansichten ---------- */
const view = $('#view');
function route() { return (location.hash || '#lernen').slice(1) || 'lernen'; }
function render() {
  const r = route();
  $$('nav.tabs a').forEach(a => { if (a.dataset.v === r) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const f = { lernen: vLernen, ueben: vUeben, notfall: vNotfall, stand: vStand, hilfe: vHilfe }[r] || vLernen;
  view.innerHTML = f();
  $('#hallo').textContent = S.name ? `Hello, ${S.name.trim()}!` : 'Hello!';
}

function vLernen() {
  const due = dueIds().length, nt = newToday(), rest = Math.max(0, S.set.perDay - nt);
  const seenN = SENT.filter(s => seen(s.id)).length, e = curEtappe(), et = ETAPPEN[e - 1];
  const fertig = seenN >= SENT.length;
  let hero;
  if (!S.start) {
    hero = `<section class="hero"><div class="tag"><b>TESTPHASE</b> FÜR LEGASTHENIE UND DYSGRAMMATISMUS</div>
      <h2>Willkommen in deiner Sprachwerkstatt</h2>
      <p>Englisch für den Beruf, gebaut für Menschen mit Legasthenie und Dysgrammatismus. Jeden Tag zwei ganze Sätze: hören, nachsprechen, zusammenlegen, abrufen. Ohne Grammatikregeln, ohne Vokabellisten.</p>
      <label class="f" for="w-name" style="color:#fff">Wie heißt du? <small style="color:#fff;opacity:.85">(nur für deinen Vorstellungssatz)</small></label>
      <input type="text" id="w-name" autocomplete="given-name" value="${esc(S.name)}" placeholder="Vorname" style="margin-bottom:14px">
      <button class="bigbtn" data-act="start">Erste zwei Sätze lernen ${ico('play')}</button></section>`;
  } else if (fertig) {
    hero = `<section class="hero"><div class="tag"><b>ALLE 8 ETAPPEN</b></div><h2>Alle 64 Sätze sind gelernt</h2><p>Jetzt hält das Wiederholen sie frisch. Eigene Sätze für deine Termine kommen in den Sprechzettel.</p><button class="bigbtn" data-act="zettel">Eigene Sätze anlegen ${ico('stift')}</button></section>`;
  } else if (rest > 0) {
    hero = `<section class="hero"><div class="tag"><b>E${e}</b> ETAPPE ${e} · ${esc(et.title.toUpperCase())}</div>
      <h2>Heute: ${rest} neue${rest === 1 ? 'r Satz' : ' Sätze'}</h2><p>${esc(et.sub)}. Etwa 5 Minuten.</p>
      <div class="bar" aria-label="Fortschritt ${seenN} von ${SENT.length}"><i style="width:${Math.round(seenN / SENT.length * 100)}%"></i></div>
      <button class="bigbtn" data-act="heute">Heute lernen ${ico('play')}</button></section>`;
  } else {
    hero = `<section class="hero"><div class="tag"><b>${ico('check')}</b> FÜR HEUTE GESCHAFFT</div><h2>Zwei neue Sätze sitzen im Kopf</h2>
      <p>Mehr Neues bringt heute wenig. Wiederholen bringt viel.</p>
      <div class="bar"><i style="width:${Math.round(seenN / SENT.length * 100)}%"></i></div>
      <button class="bigbtn" data-act="${due ? 'wiederholen' : 'extra'}">${due ? `Jetzt ${due} wiederholen` : 'Trotzdem 2 Sätze mehr'} ${ico('play')}</button></section>`;
  }
  const dueHtml = due && S.start ? `<button class="due" data-act="wiederholen"><span class="num">${due}</span><span><b>Sätze zum Wiederholen</b><br><small>Kurz vor dem Vergessen wiederholen. So bleiben sie.</small></span><i class="chev"></i></button>` : '';
  const own = ownNew().length;
  const tiles = `<div class="quick">
    <button class="qt" data-act="zettel">${ico('zettel')}<b>Termin vorbereiten</b><small>${own ? own + ' neue eigene Sätze' : 'Eigene Sätze'}</small></button>
    <button class="qt k" data-act="gespraech">${ico('chat')}<b>Gespräch üben</b><small>Business-Englisch</small></button>
    <button class="qt" data-act="hoer">${ico('kopfhoerer')}<b>Nachsprechen</b><small>Am Stück</small></button></div>`;
  const path = `<section class="card"><h2>Deine 8 Etappen</h2><p class="muted" style="margin-top:4px">Je 8 Sätze. Tipp auf eine Etappe, um alle Sätze zu sehen und zu hören.</p><ol class="path">${ETAPPEN.map(x => {
    const st = etStand(x.n), cls = st.seen === st.all ? 'done' : (x.n === e ? 'now' : '');
    return `<li><button class="et ${cls}" data-et="${x.n}"><span class="n">${st.seen === st.all ? ico('check') : x.n}</span><span><b>${esc(x.title)}</b><small class="muted">${esc(x.sub)}</small></span><span class="cnt">${st.seen}/${st.all}</span><i class="chev"></i></button></li>`;
  }).join('')}</ol></section>`;
  const dayI = S.days.length;
  return hero + dueHtml + tiles + path + `<section class="card">${figuren(dayI)}</section>`;
}

function vUeben() {
  const due = dueIds().length, seenAll = allSent().filter(s => seen(s.id)).length;
  return `<h2 style="margin:4px 0 12px">Üben</h2>
  ${due ? `<button class="due" data-act="wiederholen"><span class="num">${due}</span><span><b>Jetzt wiederholen</b><br><small>Deutsch lesen, Englisch sagen, dann anhören.</small></span><i class="chev"></i></button>`
      : `<section class="card"><b>Nichts fällig.</b> <span class="muted">Die nächsten Sätze melden sich von selbst, wenn sie dran sind.</span>${seenAll ? `<div class="row" style="margin-top:12px"><button class="btn sec" data-act="frei">Freiwillig 8 Sätze wiederholen</button></div>` : ''}</section>`}
  <div class="quick" style="grid-template-columns:repeat(2,minmax(0,1fr))">
    <button class="qt k" data-act="gespraech">${ico('chat')}<b>Gespräch üben</b><small>Ein Kollege aus einem anderen Land fragt, du antwortest laut</small></button>
    <button class="qt" data-act="zettel">${ico('zettel')}<b>Termin vorbereiten</b><small>Eigene Sätze für deinen nächsten Termin</small></button>
    <button class="qt" data-act="hoer">${ico('kopfhoerer')}<b>Nachsprechen</b><small>Hören und gleichzeitig mitsprechen</small></button>
    <button class="qt" data-act="muster">${ico('muster')}<b>Satzmuster</b><small>Ein Baustein wechselt, der Rest bleibt</small></button>
  </div>
  <section class="card"><h3>So übst du am besten</h3><ol class="path" style="margin-top:12px">
    <li><span class="et now"><span class="n">1</span></span><b>Erst selbst versuchen.</b> Dann anhören. Abrufen aus dem Kopf wirkt stärker als Ablesen.</li>
    <li><span class="et now"><span class="n">2</span></span><b>Immer laut sprechen.</b> Ohr, Mund und Kopf zusammen merken sich mehr.</li>
    <li><span class="et now"><span class="n">3</span></span><b>Lieber täglich 5 Minuten</b> als einmal pro Woche eine Stunde.</li></ol></section>`;
}

function vNotfall() {
  return `<h2 style="margin:4px 0 6px">Notfallkoffer</h2>
  <p class="muted" style="margin:0 0 12px">Herzrasen vor oder im Termin? Erst atmen, dann ein Rettungssatz. Tipp auf einen Satz, er wird vorgelesen.</p>
  <section class="card" style="background:var(--kuddel-soft)"><div class="row"><span><b>1 Minute ruhig atmen</b><br><small>4 Sekunden ein, 6 Sekunden aus. Langes Ausatmen bremst den Puls.</small></span><button class="btn k" data-act="atmen">${ico('atmen')}Start</button></div></section>
  ${NOTFALL.map(g => `<section class="card nf"><h3>${ico(g.ico)}${esc(g.titel)}</h3>${g.items.map(it => {
    const s = typeof it === 'string' ? byId(it) : null; const en = s ? enOf(s) : it.en, de = s ? fill(s.de) : it.de, laut = s ? fill(s.laut) : it.laut;
    return `<button class="nfb" data-say="${esc(en)}" data-slow="1"><span><b lang="en">${esc(en)}</b><small class="muted">${esc(de)}</small><div class="laut" style="margin-top:6px"><b>SO KLINGT ES</b><span>${esc(laut)}</span></div></span><span class="pp">${ico('play')}</span></button>`;
  }).join('')}</section>`).join('')}
  <section class="card"><div class="row"><span><b>Spickzettel für deinen Termin</b><br><small>Deine eigenen Sätze groß, zum Ablesen im Termin.</small></span><button class="btn sec" data-act="spick">Öffnen</button></div></section>`;
}

function pilotWoche() { if (!S.start) return 0; return Math.min(PILOT_WOCHEN, Math.floor(diffDays(S.start, today()) / 7) + 1); }
function vStand() {
  const seenN = allSent().filter(s => seen(s.id)).length, sichN = allSent().filter(s => sicher(s.id)).length, due = dueIds().length;
  const w = pilotWoche();
  const last28 = Array.from({ length: 28 }, (_, i) => addDays(today(), i - 27));
  const wk = S.weekly.find(x => x.w === w);
  const diary = S.diary.slice().sort((a, b) => a.d < b.d ? -1 : 1);
  const avg = l => l.length ? (l.reduce((a, b) => a + b.stress, 0) / l.length).toFixed(1).replace('.', ',') : 'keine Angabe';
  const speicher = DB ? 'Gespeichert in deinem Claude-Bereich. Du kannst auf jedem Gerät weitermachen.' : 'Gespeichert nur in diesem Browser auf diesem Gerät. Nichts geht an uns. Mach ab und zu eine Sicherung.';
  return `<h2 style="margin:4px 0 12px">Mein Stand</h2>
  <section class="card"><div class="row"><span><b>Pilot ${S.start ? `Woche ${w} von ${PILOT_WOCHEN}` : 'noch nicht gestartet'}</b><br><small class="muted">${S.start ? 'Start am ' + deDate(S.start) + ' · ' + S.days.length + ' Übungstage' : 'Startet mit deinem ersten Satz.'}</small></span></div>
  <div class="bar" style="background:var(--sunk)"><i style="width:${Math.round(w / PILOT_WOCHEN * 100)}%;background:var(--worm)"></i></div>
  <div style="display:grid;grid-template-columns:repeat(28,minmax(0,1fr));gap:3px" aria-label="Übungstage der letzten 4 Wochen">${last28.map(d => `<i title="${deDate(d)}" style="height:14px;border-radius:4px;background:${S.days.includes(d) ? 'var(--worm)' : 'var(--sunk)'}"></i>`).join('')}</div>
  <small class="muted">Letzte 4 Wochen. Grün = geübt.</small></section>
  <div class="stats">
    <button class="stat" data-act="liste-gelernt"><b>${seenN}</b><small>Sätze gelernt</small></button>
    <button class="stat" data-act="liste-sicher"><b>${sichN}</b><small>sitzen sicher</small></button>
    <button class="stat" data-act="${due ? 'wiederholen' : 'liste-gelernt'}"><b>${due}</b><small>fällig</small></button>
  </div>
  ${S.start && !wk ? `<section class="card" style="background:var(--worm-soft)"><h3>Wochen-Check Woche ${w}</h3><p>Wie sicher fühlst du dich gerade beim Englischsprechen?</p><div class="scale" data-scale="weekly">${Array.from({ length: 10 }, (_, i) => `<button data-v="${i + 1}" aria-pressed="false">${i + 1}</button>`).join('')}</div><small class="muted">1 = gar nicht · 10 = ganz sicher</small></section>` : ''}
  <section class="card"><div class="row"><h3>Englischtermine</h3><button class="btn" data-act="termin-neu">${ico('plus')}Eintragen</button></div>
  <p class="muted">Nach jedem englischen Termin: Wie hoch war der Stress? So siehst du, ob es besser wird.</p>
  ${diary.length ? `<div class="chart" id="ch-stress">${diary.slice(-14).map(x => `<button class="${x.art === 'spontan' ? '' : 'vorb'}" style="height:${x.stress * 10}%" data-entry="${esc(x.id)}" aria-label="${deDate(x.d)}: Stress ${x.stress}"></button>`).join('')}</div>
  <div class="chart-x">${diary.slice(-14).map(x => `<span>${esc(deDate(x.d).slice(0, -5))}</span>`).join('')}</div>
  <div class="legend"><span><i style="background:var(--worm)"></i>vorbereitet oder Chat</span><span><i style="background:var(--kuddel)"></i>spontan</span></div>
  <p><b>Stress im Schnitt:</b> erste 3 Termine ${avg(diary.slice(0, 3))}, letzte 3 Termine ${avg(diary.slice(-3))}</p>` : '<p><i>Noch keine Termine eingetragen.</i></p>'}
  </section>
  ${S.weekly.length ? `<section class="card"><h3>Sicherheit pro Woche</h3><div class="chart" style="height:100px">${S.weekly.slice().sort((a, b) => a.w - b.w).map(x => `<button class="vorb" style="height:${x.v * 10}%" data-week="${x.w}" aria-label="Woche ${x.w}: ${x.v}"></button>`).join('')}</div><div class="chart-x">${S.weekly.slice().sort((a, b) => a.w - b.w).map(x => `<span>W${x.w}</span>`).join('')}</div></section>` : ''}
  <section class="card"><h3>Bericht und Sicherung</h3><p class="muted">${esc(speicher)}</p>
  <div class="row"><button class="btn" data-act="bericht">Pilotbericht</button><button class="btn sec" data-act="sicherung">Sicherung</button></div></section>
  ${feedbackKarte()}`;
}

function feedbackKarte() {
  return `<section class="card" style="background:var(--worm-soft)"><h3>Sag uns, wie es läuft</h3><p>Die Sprachwerkstatt ist in der Testphase. Jede Rückmeldung macht sie besser. Was hilft dir, was fehlt, wo hakt es?</p>
  <div class="row"><a class="btn" href="${feedbackLink(false)}">Feedback schreiben</a><a class="btn sec" href="${feedbackLink(true)}">Mit Pilotbericht</a></div>
  <p class="muted" style="margin-bottom:0">Öffnet dein E-Mail-Programm. Adresse: ${FEEDBACK_MAIL}</p></section>`;
}
function vHilfe() {
  const rl = Object.keys(ROLES).map(k => `<span class="bs ${k}" style="font-size:.95em">${esc(ROLES[k].de)}<u>${esc(ROLES[k].long)}</u></span>`).join(' ');
  const src = (t, u) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`;
  return `<h2 style="margin:4px 0 12px">Hilfe</h2>
  <section class="card"><h3>So geht's in drei Schritten</h3><ol class="path" style="margin-top:12px">
   <li><span class="et now"><span class="n">1</span></span><b>Lernen:</b> Jeden Tag zwei neue Sätze. Jeder Satz läuft durch fünf Schritte: hören, nachsprechen, legen, Muster erkennen, abrufen.</li>
   <li><span class="et now"><span class="n">2</span></span><b>Wiederholen:</b> Die Sprachwerkstatt merkt sich, wann ein Satz wieder dran ist. Kurz vor dem Vergessen kommt er zurück.</li>
   <li><span class="et now"><span class="n">3</span></span><b>Anwenden:</b> Vor einem Termin eigene Sätze im Sprechzettel vorbereiten. Im Termin hilft der Notfallkoffer.</li></ol></section>
  <section class="card"><h3>Für wen ist die Sprachwerkstatt?</h3><p>Für Erwachsene mit Legasthenie oder Dysgrammatismus, die Englisch im Beruf sprechen müssen. Und für alle, bei denen Vokabelpauken nie hängen geblieben ist. Keine weitere Vokabel-App: Du lernst ganze Sätze über Hören und Sprechen, Schritt für Schritt.</p></section>
  ${WEB ? `<section class="card"><h3>Als App auf dein Handy</h3><p><b>iPhone:</b> In Safari unten auf Teilen tippen, dann „Zum Home-Bildschirm“.<br><b>Android:</b> In Chrome oben rechts auf die drei Punkte, dann „App installieren“ oder „Zum Startbildschirm hinzufügen“.</p><p class="muted">Dann startet die Sprachwerkstatt wie eine eigene App. Dein Stand bleibt in diesem Browser.</p></section>` : ''}
  <section class="card"><h3>Die Farben</h3><p>Jeder Baustein hat immer dieselbe Farbe. So siehst du, wie ein Satz gebaut ist, ohne eine Regel zu lernen.</p><div class="satz">${rl}</div><p class="muted">Die Farben kannst du in den Einstellungen ausschalten.</p></section>
  <details class="faq"><summary>Ist das Business-Englisch?</summary><div>Ja. Alle Sätze kommen aus dem Arbeitsalltag: Besprechung eröffnen, etwas vorstellen, Fristen nennen, nachfragen, Videocall, Chat. Unter „Gespräch üben“ fragt dich ein Kollege aus einem anderen Land, und du antwortest laut. Schulenglisch mit Grammatiktabellen gibt es hier nicht.</div></details>
  <details class="faq"><summary>Warum ganze Sätze statt Vokabeln?</summary><div>Einzelne Wörter musst du im Gespräch erst zusammensetzen. Mit Legasthenie und Dysgrammatismus kostet genau das viel Kraft. Feste Sätze holst du als Ganzes aus dem Kopf, so wie „Guten Morgen“. Forschung zum Lernen in festen Wortgruppen zeigt, dass sie das Kurzzeitgedächtnis entlasten und flüssigeres Sprechen ermöglichen.</div></details>
  <details class="faq"><summary>Warum hören, sprechen und legen?</summary><div>Für Legastheniker empfehlen Fachverbände einen Unterricht, der mehrere Sinne gleichzeitig nutzt, klar aufgebaut ist und viel wiederholt. Hier übernehmen das Ohr (anhören), der Mund (nachsprechen), die Hand (Bausteine legen) und der Kopf (abrufen).</div></details>
  <details class="faq"><summary>Was hat das mit Dysgrammatismus zu tun?</summary><div>Bei Dysgrammatismus erkennt das Gehirn Satzregeln schlechter von allein. In der Sprachtherapie hilft die „Kontextoptimierung“: dasselbe Muster sehr oft hören, nur ein Teil wechselt, dann selbst bilden und kurz darüber nachdenken. Das machen hier die Satzmuster und der Farb-Check. Der KI-Gesprächspartner korrigiert dich nie direkt, er wiederholt deinen Satz einfach richtig. Auch das ist eine Methode aus der Sprachtherapie.</div></details>
  <details class="faq"><summary>Warum kommen Sätze zu bestimmten Tagen zurück?</summary><div>Wer Wissen mit Abständen aus dem Kopf abruft, behält es viel länger als jemand, der es oft hintereinander liest. Die Abstände werden größer, je sicherer ein Satz sitzt: 1, 2, 4, 7, 14, 30 Tage. „Konnte ich“ schiebt den Satz weiter, „Noch nicht“ holt ihn zurück.</div></details>
  <details class="faq"><summary>Was ist Nachsprechen am Stück?</summary><div>Du hörst einen Satz und sprichst gleichzeitig oder direkt danach mit. Fachleute nennen das Shadowing. Studien berichten, dass es Aussprache und Flüssigkeit verbessert und die Angst vor dem Sprechen senkt.</div></details>
  <details class="faq"><summary>Ich höre nichts oder die Stimme klingt komisch</summary><div>Auf dem iPhone ist die Vorlesestimme stumm, wenn der Schalter an der Seite auf lautlos steht. Schalt ihn auf laut und dreh die Lautstärke hoch. Eine schönere englische Stimme bekommst du unter Einstellungen, Bedienungshilfen, Gesprochene Inhalte, Stimmen, Englisch: dort zum Beispiel „Daniel“ oder „Samantha“ in der verbesserten Qualität laden. „Sprich und prüfe“ klappt auf dem iPhone nur in Safari, nicht in der App vom Home-Bildschirm. Dort nimmst du dich stattdessen mit „Aufnahme starten“ auf.</div></details>
  <details class="faq"><summary>Was ist die Lautschrift?</summary><div>„SO KLINGT ES“ zeigt den Satz so, wie ein Deutscher ihn lesen würde. Das ist eine Krücke, kein Ersatz fürs Anhören. „dh“ und „th“ heißen: Zungenspitze kurz zwischen die Zähne. Abschalten kannst du sie in den Einstellungen.</div></details>
  <details class="faq"><summary>Warum diese Schrift und so viel Abstand?</summary><div>Die Schrift Atkinson Hyperlegible ist für gute Lesbarkeit gebaut. Wichtiger als die Schrift sind laut Fachleuten Abstände zwischen Buchstaben, Wörtern und Zeilen. Unter „Aa“ stellst du größere Schrift und weite Abstände ein. Der Hintergrund ist bewusst kein reines Weiß.</div></details>
  <details class="faq"><summary>Was ist der Sprechzettel?</summary><div>Für einen geplanten Termin: Du schreibst auf Deutsch, was du sagen willst, und versuchst es erst selbst auf Englisch. Dann macht die KI daraus einfaches Englisch mit Lautschrift und Bausteinen. Die Sätze landen in deinem Wiederholen und auf dem Spickzettel. Trag keine Firmennamen, Zahlen oder internen Inhalte ein.</div></details>
  <details class="faq"><summary>Wo liegen meine Daten?</summary><div>${WEB ? 'Nur in diesem Browser auf deinem Gerät. Es gibt kein Konto, nichts geht an uns. Unter Mein Stand, Sicherung, kannst du alles kopieren und wieder einspielen. Aufnahmen deiner Stimme bleiben auf deinem Gerät und verschwinden, wenn du die Seite schließt.' : 'Wenn du in Claude angemeldet bist, in deinem privaten Bereich dieser Seite. Den sieht niemand sonst. Sonst nur in diesem Browser. Unter Mein Stand, Sicherung, kannst du alles kopieren und wieder einspielen.'}</div></details>
  ${WEB ? `<details class="faq"><summary>Was passiert bei „Sprich und prüfe“?</summary><div>Dafür nutzt die Sprachwerkstatt die Spracherkennung deines Browsers. Je nach Gerät schickt dein Browser deine Stimme dafür an Apple oder Google. Das passiert nur, wenn du „Sprich und prüfe“ antippst und einmal zustimmst. Ohne Zustimmung funktioniert alles andere genauso.</div></details>` : ''}
  <details class="faq"><summary>Ersetzt das eine Lerntherapie?</summary><div>Nein. Die Sprachwerkstatt ist ein Übungswerkzeug und ein Pilot. Für Beratung bei Legasthenie im Erwachsenenalter hilft der Bundesverband Legasthenie und Dyskalkulie (bvl-legasthenie.de).</div></details>
  <section class="card src"><h3>Quellen</h3><ul>
   ${src('International Dyslexia Association: Multisensory Structured Language Teaching', 'https://ak.dyslexiaida.org/wp-content/uploads/sites/35/2016/10/Multisensory_Structured_Language_Teaching_Fact_Sheet_11-03-08.pdf')}
   ${src('Nijakowska: Mehrsinnig strukturiertes Fremdsprachenlernen bei Legasthenie', 'https://doi.org/10.1007/978-3-319-00044-2_14')}
   ${src('Gerlach: Englisch lernen trotz LRS (Fachtag 2017)', 'https://www.lerntherapie-fil.de/fileadmin/user_upload/Fachtagungen/Fachtagung_2017/Fachtag2017_Gerlach.pdf')}
   ${src('Riehemann/Motsch: Kontextoptimierung bei grammatischen Störungen', 'https://kups.ub.uni-koeln.de/3152/')}
   ${src('Dysgrammatismus (DocCheck Flexikon)', 'https://flexikon.doccheck.com/de/Dysgrammatismus')}
   ${src('Thornbury: Learning language in chunks (Cambridge, 2019)', 'https://www.cambridge.org/gb/files/3815/6941/9472/CambridgePapersInELT_Chunks_2019_ONLINE.pdf')}
   ${src('Latimier u. a.: Meta-Analyse zum Abrufen mit Abständen (2021)', 'https://link.springer.com/10.1007/s10648-020-09572-8')}
   ${src('Studie: Shadowing und Sprechangst', 'https://jurnal.unissula.ac.id/index.php/elitation/article/view/48145')}
   ${src('Dyslexia Scotland: Legasthenie-freundliche Textgestaltung', 'https://dyslexiascotland.org.uk/dyslexia-friendly-typed-formats')}
   ${src('Bundesverband Legasthenie und Dyskalkulie', 'https://www.bvl-legasthenie.de')}
  </ul></section>
  ${feedbackKarte()}`;
}

/* ---------- Blatt (Vollbild) ---------- */
const sheet = $('#sheet');
let onSheetClose = null;
function openSheet(html, title, dots) {
  sheet.innerHTML = `<div class="bar2"><button class="iconbtn" data-act="zu" aria-label="Schließen">${ico('x')}</button>${dots || `<b style="flex:1;font-family:var(--display)">${esc(title || '')}</b>`}</div><div class="wrap" id="sb">${html}</div>`;
  sheet.hidden = false; document.body.style.overflow = 'hidden'; sheet.scrollTop = 0;
  const f = sheet.querySelector('[autofocus]'); if (f) f.focus();
}
function setSheet(html) { $('#sb', sheet).innerHTML = html; sheet.scrollTop = 0; }
function closeSheet() { L = null; R = null; G = null; D = null; stopSpeak(); hoerStop = true; atemStop = true; if (curDict) { try { DICT.stop(); } catch (e) { } } sheet.hidden = true; sheet.innerHTML = ''; document.body.style.overflow = ''; const cb = onSheetClose; onSheetClose = null; if (cb) cb(); render(); }

/* ---------- Satzkarte ---------- */
function satzKarte(id) {
  const s = byId(id); if (!s) return;
  const c = card(id), mu = s.muster;
  openSheet(`<p class="muted" style="margin-top:14px">${s.e ? 'Etappe ' + s.e + ' · ' + esc(ETAPPEN[s.e - 1].title) : 'Mein Sprechzettel'}</p>
   ${satzHtml(s)}<p class="de">${esc(fill(s.de))}</p>${lautHtml(s)}${s.tip ? `<div class="tip">${esc(s.tip)}</div>` : ''}
   ${playBtns(enOf(s))}
   ${DICT ? `<button class="btn ghost full" data-act="pruef" data-id="${esc(id)}">${ico('mic')}Sprich und prüfe</button><div id="pruef"></div>` : ''}
   ${mu ? `<h3 style="margin-top:18px">Satzmuster</h3>${musterHtml(s)}` : ''}
   <p class="muted">${c && c.seen ? `Gelernt. Stufe ${c.box} von 6. Wieder dran am ${deDate(c.due)}.` : 'Noch nicht gelernt.'}</p>
   <div class="row"><button class="btn" data-act="lern-einen" data-id="${esc(id)}">${c && c.seen ? 'Noch mal durchgehen' : 'Diesen Satz jetzt lernen'}</button>
   ${!s.e ? `<button class="btn ghost" data-act="own-del" data-id="${esc(id)}">Löschen</button>` : ''}</div>`, 'Satz');
}
function musterHtml(s) {
  const mu = s.muster;
  return mu.vars.map((v, i) => { const alt = { ...s, c: s.c.map((x, j) => j === mu.slot ? [v, x[1]] : x) }; return `<div class="item" style="flex-wrap:wrap"><span>${satzHtml(alt, { hl: mu.slot, klein: true })}<small>${esc(mu.de[i] || '')}</small></span><button class="pp" data-say="${esc(enOf(alt))}" aria-label="Anhören">${ico('play')}</button></div>`; }).join('<div style="height:8px"></div>');
}

/* ---------- Etappe ---------- */
function etappeSheet(n) {
  const et = ETAPPEN[n - 1], l = SENT.filter(s => s.e === n);
  openSheet(`<h2 style="margin-top:16px">${esc(et.title)}</h2><p class="muted">${esc(et.sub)}</p>
  <div class="row" style="margin:10px 0 16px"><button class="btn sec" data-act="hoer-et" data-n="${n}">${ico('kopfhoerer')}Alle nachsprechen</button></div>
  <div class="list">${l.map(s => listItem(s)).join('')}</div>`, 'Etappe ' + n);
}
function listItem(s) {
  const c = card(s.id), b = !c || !c.seen ? '<span class="badge">neu</span>' : (c.box >= 4 ? '<span class="badge g">sicher</span>' : '<span class="badge">lernt</span>');
  return `<div class="item"><button class="pp" data-say="${esc(enOf(s))}" aria-label="Anhören">${ico('play')}</button><button class="et" data-satz="${esc(s.id)}" style="padding:0"><span><b lang="en" style="font-family:var(--body)">${esc(enOf(s))}</b><small class="muted">${esc(fill(s.de))}</small></span></button>${b}</div>`;
}

/* ---------- Lernen: 5 Schritte ---------- */
const STEPS = ['hoeren', 'sprechen', 'legen', 'muster', 'abrufen'];
let L = null;
function lernStart(ids) {
  ids = ids.filter(Boolean); if (!ids.length) { toast('Gerade gibt es nichts Neues.'); return; }
  markDay(); save();
  L = { q: ids, i: 0, st: 0, listen: 0, laut: 0, legen: null, shown: false };
  openSheet('', '', lernDots()); lernRender();
}
function lernDots() { const tot = L.q.length * STEPS.length, cur = L.i * STEPS.length + L.st; return `<div class="dots" aria-label="Schritt ${cur + 1} von ${tot}">${Array.from({ length: tot }, (_, i) => `<i class="${i < cur ? 'ok' : i === cur ? 'cur' : ''}"></i>`).join('')}</div>`; }
function lernRender() {
  const bar = $('.bar2 .dots', sheet); if (bar) bar.outerHTML = lernDots();
  const s = byId(L.q[L.i]), step = STEPS[L.st], en = enOf(s), nr = `Satz ${L.i + 1} von ${L.q.length}`;
  let h = '';
  if (step === 'hoeren') {
    h = `<div class="step">${ico('ohr')}1 · HÖREN · ${nr}</div><p class="lead">Hör dir den Satz an. Gern mehrmals, auch langsam.</p>
    ${satzHtml(s)}<p class="de">${esc(fill(s.de))}</p>${lautHtml(s)}${s.tip ? `<div class="tip">${esc(s.tip)}</div>` : ''}
    ${playBtns(en)}<p class="muted" id="cnt">Angehört: ${L.listen}×</p>
    <button class="btn full" data-act="weiter">Weiter zum Nachsprechen</button>`;
  } else if (step === 'sprechen') {
    h = `<div class="step">${ico('mic')}2 · NACHSPRECHEN · ${nr}</div><p class="lead">Spiel den Satz ab und sprich laut mit. Erst langsam, dann normal. Dreimal.</p>
    ${satzHtml(s)}${lautHtml(s)}${playBtns(en)}
    <button class="btn ${L.laut >= 3 ? '' : 'sec'} full" data-act="laut">${ico('check')}Laut gesagt (${Math.min(L.laut, 3)} von 3)</button>
    ${DICT ? `<div style="height:10px"></div><button class="btn ghost full" data-act="pruef" data-id="${esc(s.id)}">${ico('mic')}Sprich und prüfe</button><div id="pruef"></div>` : ''}
    <div class="card" style="margin-top:14px"><b>Dich selbst aufnehmen</b><p class="muted" style="margin:4px 0 10px">Nimm dich auf und vergleich deine Stimme mit dem Vorbild. Die Aufnahme bleibt auf deinem Gerät und wird nirgends gespeichert.</p>
    ${kannAufnehmen() ? `<button class="btn sec" data-act="mr">${ico('mic')}Aufnahme starten</button>` : `<label class="btn sec">${ico('mic')}Aufnahme starten<input type="file" accept="audio/*" capture="user" data-act="aufnahme" hidden></label>`}<div id="rec"></div></div>
    <button class="btn full" data-act="weiter" style="margin-top:6px">Weiter zum Legen</button>`;
  } else if (step === 'legen') {
    if (!L.legen) { let p = shuffle(s.c.map((x, i) => i)); if (p.every((v, i) => v === i) && p.length > 1) p = p.reverse(); L.legen = { pool: p, done: [], fehler: 0 }; }
    const lg = L.legen, fertig = lg.done.length === s.c.length;
    h = `<div class="step">${ico('muster')}3 · LEGEN · ${nr}</div><p class="lead">${fertig ? 'Richtig gelegt. Hör ihn dir noch einmal an.' : 'Tipp die Bausteine in der richtigen Reihenfolge an.'}</p>
    <p class="de">${esc(fill(s.de))}</p>
    <div class="ziel" lang="en">${lg.done.map(i => `<span class="bs ${s.c[i][1]}">${esc(fill(s.c[i][0]))}<u>${esc(ROLES[s.c[i][1]].de)}</u></span>`).join('') || '<span class="muted" style="align-self:center">Hier entsteht dein Satz</span>'}</div>
    <div class="pool" lang="en"${fertig ? ' hidden' : ''}>${lg.pool.map(i => `<button class="bs ${s.c[i][1]}${lg.done.includes(i) ? ' used' : ''}" data-act="leg" data-i="${i}"${lg.done.includes(i) ? ' tabindex="-1" aria-hidden="true"' : ''}>${esc(fill(s.c[i][0]))}<u>${esc(ROLES[s.c[i][1]].de)}</u></button>`).join('')}</div>
    ${playBtns(en)}
    ${fertig ? `<button class="btn full" data-act="weiter">Weiter</button>` : `<button class="btn ghost full" data-act="leg-neu">Neu mischen</button>`}`;
  } else if (step === 'muster') {
    if (s.muster) {
      h = `<div class="step">${ico('muster')}4 · MUSTER · ${nr}</div><p class="lead">Ein Baustein wechselt, der Rest bleibt gleich. Hör alle drei an und sprich sie nach.</p>
      ${musterHtml(s)}<section style="margin-top:14px">${figuren(L.i + S.days.length)}</section>
      <button class="btn full" data-act="weiter">Weiter zum Abrufen</button>`;
    } else {
      const roles = [...new Set(s.c.map(x => x[1]))], ziel = roles.includes('t') ? 't' : roles[0];
      const fr = { t: 'Welcher Baustein ist die Tätigkeit? Also: Was tut jemand?', w: 'Welcher Baustein sagt, wer?', o: 'Welcher Baustein sagt, was?', x: 'Welcher Baustein sagt wann, wo oder wie?', f: 'Welcher Baustein ist eine feste Floskel?' }[ziel];
      h = `<div class="step">${ico('frage')}4 · FARB-CHECK · ${nr}</div><p class="lead">${esc(fr)}</p>
      <div class="satz" lang="en" id="fc">${s.c.map((x, i) => `<button class="bs" style="background:var(--sunk);color:var(--fg)" data-act="fc" data-i="${i}" data-ok="${x[1] === ziel ? 1 : 0}">${esc(fill(x[0]))}</button>`).join('')}</div>
      <div id="fc-r"></div><section style="margin-top:14px">${figuren(L.i + S.days.length + 3)}</section>
      <button class="btn full" data-act="weiter">Weiter zum Abrufen</button>`;
    }
  } else {
    h = `<div class="step">${ico('frage')}5 · ABRUFEN · ${nr}</div><p class="lead">Jetzt aus dem Kopf. Lies den deutschen Satz und sag ihn laut auf Englisch. Erst dann aufdecken.</p>
    <p class="de" style="font-size:1.3em;font-weight:700">${esc(fill(s.de))}</p>
    ${L.shown ? `${satzHtml(s)}${lautHtml(s)}${playBtns(en)}<p><b>Wie war's?</b></p>${rateHtml()}` :
        `<div class="verdeckt"><div class="satz" style="justify-content:center">${s.c.map(() => '<span class="bs f" style="min-width:48px">&nbsp;<u>&nbsp;</u></span>').join('')}</div><p>${s.c.length} Bausteine</p></div>
    <button class="btn full" data-act="zeigen" style="margin-top:12px">Aufdecken und anhören</button>`}`;
  }
  setSheet(h);
}
const rateHtml = () => `<div class="rate"><button class="r1" data-act="rate" data-r="1">Noch nicht<small>kommt gleich wieder</small></button><button class="r2" data-act="rate" data-r="2">Fast<small>morgen wieder</small></button><button class="r3" data-act="rate" data-r="3">Konnte ich<small>später wieder</small></button></div>`;
function lernWeiter() {
  L.st++; L.listen = 0; L.laut = 0; L.legen = null; L.shown = false;
  if (L.st >= STEPS.length) { L.st = 0; L.i++; }
  if (L.i >= L.q.length) { lernFertig(); return; }
  lernRender();
}
function lernFertig() {
  const due = dueIds().length;
  const dots = $('.bar2 .dots', sheet); if (dots) dots.outerHTML = '<b style="flex:1;font-family:var(--display)">Geschafft</b>';
  setSheet(`<div style="text-align:center;margin-top:20px"><img src="../lernwerkstatt/wurm-full.png" alt="Der Prozesswurm freut sich" style="width:180px;margin:0 auto" width="840" height="764">
  <h2 style="margin-top:12px">Stark gemacht.</h2><p>${L.q.length} ${L.q.length === 1 ? 'Satz' : 'Sätze'} durch alle fünf Schritte. Morgen kommen sie zum ersten Mal zurück.</p></div>
  ${figuren(S.days.length + 1)}
  <div class="row">${due ? `<button class="btn" data-act="wiederholen">Jetzt ${due} wiederholen</button>` : ''}<button class="btn sec" data-act="zu">Fertig</button></div>`);
}

/* ---------- Wiederholen ---------- */
let R = null;
function wiederholStart(ids) {
  ids = ids.slice(0, 20); if (!ids.length) { toast('Gerade ist nichts fällig.'); return; }
  markDay(); save();
  R = { q: shuffle(ids), i: 0, shown: false, again: new Set(), n: 0 };
  openSheet('', 'Wiederholen', `<b style="flex:1;font-family:var(--display)" id="r-t"></b>`); wRender();
}
function wRender() {
  const s = byId(R.q[R.i]), t = $('#r-t', sheet); if (t) t.textContent = `Wiederholen ${R.i + 1} von ${R.q.length}`;
  setSheet(`<div class="step">${ico('frage')}AUS DEM KOPF</div><p class="lead">Sag den Satz laut auf Englisch. Dann aufdecken.</p>
  <p class="de" style="font-size:1.3em;font-weight:700">${esc(fill(s.de))}</p>
  ${R.shown ? `${satzHtml(s)}${lautHtml(s)}${playBtns(enOf(s))}${rateHtml()}` :
      `<div class="verdeckt"><div class="satz" style="justify-content:center">${s.c.map(() => '<span class="bs f" style="min-width:48px">&nbsp;<u>&nbsp;</u></span>').join('')}</div><p>${s.c.length} Bausteine</p></div>
  <button class="btn full" data-act="w-zeigen" style="margin-top:12px">Aufdecken und anhören</button>`}`);
}
function wFertig() {
  const t = $('#r-t', sheet); if (t) t.textContent = 'Geschafft';
  setSheet(`<div style="text-align:center;margin-top:20px"><img src="../lernwerkstatt/wurm-full.png" alt="Der Prozesswurm freut sich" style="width:160px;margin:0 auto" width="840" height="764"><h2 style="margin-top:12px">${R.n} Sätze wiederholt.</h2>
  <p>Jeder Abruf macht den Weg im Kopf breiter. Die nächsten melden sich von selbst.</p></div><button class="btn full" data-act="zu">Fertig</button>`);
}

/* ---------- Nachsprechen am Stück ---------- */
let hoerStop = true;
function hoerSheet(ids, titel) {
  ids = ids.filter(Boolean);
  if (!ids.length) { toast('Lern erst ein paar Sätze, dann klappt das Nachsprechen.'); return; }
  openSheet(`<h2 style="margin-top:16px">${esc(titel || 'Nachsprechen am Stück')}</h2><p class="muted">Jeder Satz kommt langsam. Danach hast du Zeit, ihn laut nachzusprechen. Kopfhörer helfen.</p>
  <div class="card" id="h-akt"><p class="muted">${ids.length} Sätze bereit.</p></div>
  <div class="row"><button class="btn" data-act="hoer-start">${ico('play')}Start</button><button class="btn sec" data-act="hoer-stop">Stopp</button></div>`, 'Nachsprechen');
  sheet.dataset.hoer = JSON.stringify(ids);
}
async function hoerLauf() {
  const ids = JSON.parse(sheet.dataset.hoer || '[]'); hoerStop = false;
  for (let k = 0; k < ids.length && !hoerStop; k++) {
    const s = byId(ids[k]), box = $('#h-akt', sheet); if (!box) return;
    box.innerHTML = `<p class="muted">Satz ${k + 1} von ${ids.length} · hör zu</p>${satzHtml(s)}<p class="de">${esc(fill(s.de))}</p>`;
    await speak(enOf(s), true);
    if (hoerStop || !$('#h-akt', sheet)) return;
    box.querySelector('.muted').textContent = `Satz ${k + 1} von ${ids.length} · jetzt du, laut`;
    await new Promise(r => setTimeout(r, 1500 + enOf(s).split(' ').length * 450));
  }
  const box = $('#h-akt', sheet); if (box && !hoerStop) box.innerHTML = '<p><b>Durch.</b> Noch eine Runde? Beim zweiten Mal sprichst du gleichzeitig mit.</p>';
  hoerStop = true;
}

/* ---------- Satzmuster-Liste ---------- */
function musterSheet() {
  const l = SENT.filter(s => s.muster);
  openSheet(`<h2 style="margin-top:16px">Satzmuster</h2><p class="muted">Ein Baustein wechselt, der Rest bleibt. So lernst du, wie Sätze gebaut sind, ohne Regeln.</p>
  ${l.map(s => `<section class="card"><p class="muted" style="margin:0 0 6px">${esc(fill(s.de))}</p>${musterHtml(s)}</section>`).join('')}`, 'Satzmuster');
}

/* ---------- Sprechzettel ---------- */
let Z = null;
function zettelSheet() {
  Z = { de: '', try: '', res: null, busy: false };
  const own = S.own;
  openSheet(`<h2 style="margin-top:16px">Termin vorbereiten</h2>
  <p class="muted">Schreib auf Deutsch, was du sagen willst. Versuch es dann selbst auf Englisch, auch wenn es holpert. ${SAMPLE ? 'Danach hilft die KI.' : 'Die Sprachwerkstatt macht daraus Bausteine, die du anhören und üben kannst.'}</p>
  <div class="warn">Keine Firmennamen, Zahlen oder internen Inhalte eintragen. Schreib es allgemein, zum Beispiel „das neue Kapitel“.</div>
  <label class="f" for="z-de">Das will ich sagen (Deutsch)</label><textarea id="z-de" placeholder="Zum Beispiel: Bitte schickt mir eure Rückmeldung bis Mittwoch."></textarea>
  <label class="f" for="z-try">Mein Versuch auf Englisch <small class="muted">(freiwillig, aber es hilft beim Lernen)</small></label><textarea id="z-try" style="min-height:64px" placeholder="Please send me …"></textarea>
  <div class="row" style="margin-top:12px">${SAMPLE ? `<button class="btn" data-act="z-ki">KI-Hilfe</button>` : ''}<button class="btn sec" data-act="z-selbst">Selbst eintragen</button></div>
  <div id="z-res"></div>
  <h3 style="margin-top:22px">Meine Sätze (${own.length})</h3>
  ${own.length ? `<div class="row" style="margin:8px 0">${ownNew().length ? `<button class="btn" data-act="own-lernen">${ownNew().length} neue lernen</button>` : ''}<button class="btn sec" data-act="spick">Spickzettel</button><button class="btn sec" data-act="hoer-own">Nachsprechen</button></div><div class="list">${own.map(s => listItem(s)).join('')}</div>` : '<p class="muted">Noch keine eigenen Sätze.</p>'}`, 'Sprechzettel');
}
function autoChunks(en) {
  const parts = en.split(/(?<=,)\s+/).flatMap(p => { const w = p.split(/\s+/).filter(Boolean); const out = []; for (let i = 0; i < w.length; i += 3) out.push(w.slice(i, i + 3).join(' ')); return out; });
  return parts.map(p => [p, 'f']);
}
function zResHtml(r) {
  const s = { c: r.chunks, laut: r.laut };
  return `<section class="card" style="margin-top:14px">
  ${r.feedback ? `<div class="figur w"><img src="../lernwerkstatt/wurm.png" alt="" width="58" height="53"><div class="blase"><b>Prozesswurm</b>${esc(r.feedback)}</div></div>` : ''}
  ${satzHtml(s)}${lautHtml(s)}${r.tip ? `<div class="tip">${esc(r.tip)}</div>` : ''}${playBtns(r.en)}
  <label class="f" for="z-en">Englisch (anpassbar)</label><input type="text" id="z-en" value="${esc(r.en)}">
  <label class="f" for="z-laut">So klingt es (anpassbar)</label><input type="text" id="z-laut" value="${esc(r.laut || '')}">
  <button class="btn full" data-act="z-save" style="margin-top:12px">${ico('plus')}In meinen Sprechzettel</button></section>`;
}
async function zKi() {
  const de = $('#z-de', sheet).value.trim(), tr = $('#z-try', sheet).value.trim();
  if (!de) { toast('Schreib erst auf Deutsch, was du sagen willst.'); return; }
  const out = $('#z-res', sheet); out.innerHTML = '<p class="muted">Die KI baut deinen Satz …</p>';
  const prompt = `Du hilfst einem deutschen Erwachsenen mit Legasthenie und Dysgrammatismus, einen englischen Satz für einen Arbeitstermin vorzubereiten. Er lernt nur über ganze, einfache Sätze.
Deutscher Satz: """${de}"""
Sein eigener Versuch auf Englisch (kann leer sein): """${tr}"""
Aufgabe:
1. Schreib den Satz in einfachem, natürlichem Business-Englisch (Niveau A2 bis B1, höchstens 14 Wörter, kurze Wörter bevorzugen). Wenn sein Versuch schon passt, übernimm so viel wie möglich davon.
2. Teile den Satz in 2 bis 6 Bausteine. Jeder Baustein bekommt eine Rolle: "w" (wer: Person oder Sache), "t" (tut: Tätigkeit, Verbteil), "o" (was: Ding, Inhalt), "x" (wann, wo, wie), "f" (feste Floskel wie please, thanks, sorry). Zusammen ergeben die Bausteine genau den englischen Satz.
3. Schreib eine einfache deutsche Lautschrift, wie ein Deutscher den Satz lesen würde, zum Beispiel "Let me show you" = "Let mi schou ju". Für weiches th "dh", für hartes th "th".
4. Wenn er einen Versuch geschrieben hat: ein kurzes, freundliches Feedback auf Deutsch in Du-Form (höchstens 2 Sätze). Zuerst, was schon gut war. Dann höchstens eine Sache, die anders ist. Nie belehrend, keine Grammatikbegriffe. Ohne Versuch: leerer Text.
5. Ein kurzer Aussprache-Tipp auf Deutsch, falls ein Wort schwierig ist, sonst leer.
Keine Gedankenstriche. Antworte nur mit JSON: {"en":"...","chunks":[["...","w"],["...","t"]],"laut":"...","feedback":"...","tip":"..."}`;
  try {
    const r = await askJson(prompt);
    let chunks = Array.isArray(r.chunks) ? r.chunks.filter(x => Array.isArray(x) && x[0]).map(x => [String(x[0]), ROLES[x[1]] ? x[1] : 'f']) : [];
    const en = String(r.en || '').trim();
    if (!en) throw { code: 'leer' };
    if (chunks.map(x => x[0]).join(' ').replace(/\s+/g, ' ') !== en.replace(/\s+/g, ' ')) chunks = autoChunks(en);
    Z.res = { en, chunks, laut: String(r.laut || ''), feedback: String(r.feedback || ''), tip: String(r.tip || ''), de };
    out.innerHTML = zResHtml(Z.res);
  } catch (e) {
    out.innerHTML = `<p class="warn">${e && e.code === 'not_granted' ? 'Die KI-Hilfe ist ausgeschaltet. Trag den Satz selbst ein.' : e && e.code === 'rate_limited' ? 'Die KI braucht eine kurze Pause. Gleich noch mal versuchen.' : 'Das hat nicht geklappt. Versuch es noch einmal oder trag den Satz selbst ein.'}</p>`;
  }
}
function zSelbst() {
  const de = $('#z-de', sheet).value.trim(), tr = $('#z-try', sheet).value.trim();
  if (!de) { toast('Schreib erst auf Deutsch, was du sagen willst.'); return; }
  Z.res = { en: tr, chunks: autoChunks(tr || '…'), laut: '', feedback: '', tip: '', de };
  $('#z-res', sheet).innerHTML = zResHtml(Z.res);
}
function zSave() {
  if (!Z || !Z.res) return;
  const en = $('#z-en', sheet).value.trim(), laut = $('#z-laut', sheet).value.trim();
  if (!en) { toast('Der englische Satz fehlt noch.'); return; }
  const chunks = en === Z.res.en ? Z.res.chunks : autoChunks(en);
  S.own.push({ id: 'm' + Date.now().toString(36), e: 0, c: chunks, de: Z.res.de, laut, tip: Z.res.tip || '' });
  save(); toast('Gespeichert. Lern ihn gleich mit „neue lernen“.'); zettelSheet();
}
function spickSheet() {
  const l = S.own.length ? S.own : NOTFALL.flatMap(g => g.items).filter(x => typeof x === 'string').map(byId);
  openSheet(`<p class="muted" style="margin-top:14px">${S.own.length ? 'Deine eigenen Sätze. Groß zum Ablesen im Termin.' : 'Noch keine eigenen Sätze. Hier sind deine Rettungssätze.'}</p>
  ${l.map(s => `<section class="card"><p lang="en" style="font-size:1.5em;font-weight:700;line-height:1.35;margin:0">${esc(enOf(s))}</p>${lautHtml(s)}<p class="muted" style="margin:4px 0 0">${esc(fill(s.de))}</p></section>`).join('')}`, 'Spickzettel');
}

/* ---------- Gesprächspartner ---------- */
let G = null;
function gespraechSheet() {
  const gef = `<h3 style="margin-top:16px">Geführte Gespräche</h3><p class="muted">Ein Kollege aus einem anderen Land fragt. Du antwortest laut auf Englisch. Danach zeigt dir die Sprachwerkstatt zwei passende Antworten zum Vergleichen.</p>
  <div class="list" style="margin-top:8px">${DIALOGE.map(z => `<button class="item" data-act="d-start" data-z="${z.id}"><span><b>${esc(z.titel)}</b><small class="muted">${esc(z.sub)} · ${z.turns.length} Fragen</small></span><i class="chev"></i></button>`).join('')}</div>`;
  const ki = SAMPLE ? `<h3 style="margin-top:22px">Freies Gespräch mit dem KI-Kollegen</h3><p class="muted">Er spricht einfaches Englisch und korrigiert dich nie. Er sagt deinen Satz nur einmal richtig zurück.</p>
  <label class="f" for="g-land">Der Kollege kommt aus</label><select id="g-land">${LAENDER.map(l => `<option>${esc(l)}</option>`).join('')}</select>
  <div class="list" style="margin-top:8px">${SZENEN.map(z => `<button class="item" data-act="g-start" data-z="${z.id}"><span><b>${esc(z.titel)}</b><small class="muted">${esc(z.sub)}</small></span><i class="chev"></i></button>`).join('')}</div>
  <div class="warn" style="margin-top:14px">Keine Firmennamen oder internen Inhalte eingeben. Das Gespräch ist eine Übung.</div>` : '';
  openSheet(`<h2 style="margin-top:16px">Gespräch üben</h2><p>Business-Englisch für Besprechung, Videocall und Telefon. Du sprichst, die Sprachwerkstatt hört nicht mit und bewertet nichts.</p>${gef}${ki}`, 'Gespräch');
}
let D = null;
function dStart(id) { D = { z: DIALOGE.find(x => x.id === id), i: 0, auf: false }; dRender(); }
function dAntwort(x) { if (typeof x === 'string') { const s = byId(x); return { en: enOf(s), de: fill(s.de), laut: fill(s.laut), s }; } return x; }
function dRender() {
  const t = D.z.turns[D.i];
  setSheet(`<h2 style="margin-top:16px">${esc(D.z.titel)}</h2><p class="muted">Frage ${D.i + 1} von ${D.z.turns.length}</p>
  <div class="chat"><div class="msg ai"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><span lang="en" style="flex:1"><b>${esc(t.en)}</b></span><button class="pp" data-say="${esc(t.en)}" ${t.schnell ? '' : 'data-slow="1"'} aria-label="Anhören">${ico('play')}</button></div><details class="ue"><summary>Übersetzung</summary>${esc(t.de)}</details></div></div>
  ${t.schnell ? '<div class="tip">Achtung, dieser Kollege spricht schnell. Genau dafür hast du Rettungssätze.</div>' : ''}
  <p class="lead">Antworte laut auf Englisch. Erst dann die Antwortideen ansehen.</p>
  ${D.auf ? `<div class="list">${t.a.map(dAntwort).map(a => `<div class="item"><button class="pp" data-say="${esc(a.en)}" aria-label="Anhören">${ico('play')}</button><span><b lang="en">${esc(a.en)}</b><small class="muted">${esc(a.de)}</small>${a.laut ? `<small class="laut" style="display:inline-flex;margin-top:4px"><b>SO KLINGT ES</b> ${esc(a.laut)}</small>` : ''}</span></div>`).join('')}</div>
  <p class="muted">Hast du etwas anderes gesagt, das auch passt? Prima. Es gibt nicht die eine richtige Antwort.</p>
  <button class="btn full" data-act="d-weiter">${D.i + 1 < D.z.turns.length ? 'Nächste Frage' : 'Gespräch beenden'}</button>`
      : `<button class="btn full" data-act="d-auf">Antwortideen zeigen</button>`}`);
  if (!D.auf) speak(t.en, !t.schnell);
}
function dWeiter() {
  D.i++; D.auf = false;
  if (D.i < D.z.turns.length) { dRender(); return; }
  markDay(); save();
  setSheet(`<div style="text-align:center;margin-top:20px"><img src="../lernwerkstatt/wurm-full.png" alt="Der Prozesswurm freut sich" style="width:160px;margin:0 auto" width="840" height="764"><h2 style="margin-top:12px">Gespräch geschafft.</h2><p>${D.z.turns.length} Antworten laut auf Englisch. Das zählt mehr als jede Vokabelliste.</p></div>
  ${figuren(S.days.length + 5)}<div class="row"><button class="btn" data-act="gespraech">Noch ein Gespräch</button><button class="btn sec" data-act="zu">Fertig</button></div>`);
}
function gStart(zid) {
  const z = SZENEN.find(x => x.id === zid), land = $('#g-land', sheet).value;
  G = { z, land, msgs: [{ who: 'ai', en: z.start, de: '', hint: '', sugg: [] }], busy: false, zuege: 0 };
  gRender(); speak(z.start, false);
}
function gRender(focus) {
  const last = G.msgs[G.msgs.length - 1];
  setSheet(`<h2 style="margin-top:16px">${esc(G.z.titel)}</h2><p class="muted">Kollege aus ${esc(G.land)} · ${G.zuege} von 6 Antworten</p>
  <div class="chat">${G.msgs.map((m, i) => m.who === 'ai' ? `<div class="msg ai"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><span lang="en" style="flex:1">${esc(m.en)}</span><button class="pp" data-say="${esc(m.en)}" aria-label="Anhören">${ico('play')}</button></div>${m.de ? `<details class="ue"><summary>Übersetzung</summary>${esc(m.de)}</details>` : ''}</div>` : `<div class="msg ich" lang="en">${esc(m.en)}</div>`).join('')}
  ${G.busy ? '<div class="msg ai muted">schreibt …</div>' : ''}</div>
  ${last.who === 'ai' && !G.busy ? `${last.hint || last.sugg.length ? `<details class="card" style="padding:12px 16px"><summary><b>Tipp anzeigen</b> <small class="muted">(erst selbst versuchen)</small></summary>${last.hint ? `<p>${esc(last.hint)}</p>` : ''}<div class="sugg">${last.sugg.map(t => `<button data-act="g-sugg" data-t="${esc(t)}" lang="en">${esc(t)}</button>`).join('')}</div></details>` : ''}
  <label class="f" for="g-in">Deine Antwort auf Englisch</label><textarea id="g-in" lang="en" style="min-height:70px" placeholder="Sag sie erst laut, dann hier eintippen"></textarea>
  <div class="row" style="margin-top:10px"><button class="btn" data-act="g-send">Senden</button>${DICT ? `<button class="btn sec" data-act="g-mic">${ico('mic')}Einsprechen</button>` : ''}<button class="btn ghost" data-act="g-ende">Beenden</button></div>` : ''}
  <div id="g-fb"></div>`);
  if (focus) { const t = $('#g-in', sheet); if (t) t.focus(); }
  const c = $('.chat', sheet); if (c) c.lastElementChild.scrollIntoView({ block: 'nearest' });
}
const gVerlauf = () => G.msgs.map(m => (m.who === 'ai' ? 'Kollege: ' : 'Lernender: ') + m.en).join('\n');
async function gSend() {
  const t = $('#g-in', sheet), v = t ? t.value.trim() : '';
  if (!v) { toast('Schreib oder sprich erst deine Antwort.'); return; }
  G.msgs.push({ who: 'ich', en: v }); G.zuege++; G.busy = true; gRender();
  if (G.zuege >= 6) { G.busy = false; gEnde(); return; }
  const prompt = `Rollenspiel zum Englischüben. Du bist ein freundlicher Kollege aus ${G.land} in einem kurzen Videocall in einer Handelsfirma. Szene: ${G.z.sub}
Der Lernende ist Deutscher, hat Legasthenie und Dysgrammatismus und lernt Englisch über ganze, feste Sätze. Er ist nervös beim Sprechen.
Regeln für deine Antwort:
- Einfaches Englisch (A2), höchstens 2 kurze Sätze, freundlich und geduldig, eine Frage am Ende, damit das Gespräch weitergeht.
- Korrigiere ihn nie direkt und erkläre keine Grammatik. Wenn sein letzter Satz Fehler hat, nimm seinen Gedanken einmal richtig formuliert in deine Antwort auf (zum Beispiel "Ah, you will send the file today. Great."). Das ist Modellieren aus der Sprachtherapie.
- Keine echten Firmennamen.
- "de": deine Antwort auf Deutsch.
- "hint": ein kurzer deutscher Tipp in Du-Form, was er antworten könnte, ohne Gedankenstriche.
- "sugg": 2 einfache englische Antwortsätze, die er sagen könnte, höchstens 10 Wörter.
Bisheriges Gespräch:
${gVerlauf()}
Antworte nur mit JSON: {"en":"...","de":"...","hint":"...","sugg":["...","..."]}`;
  try {
    const r = await askJson(prompt);
    const en = String(r.en || '').trim() || 'Sorry, can you say that again?';
    G.msgs.push({ who: 'ai', en, de: String(r.de || ''), hint: String(r.hint || ''), sugg: Array.isArray(r.sugg) ? r.sugg.slice(0, 3).map(String) : [] });
    G.busy = false; gRender(true); speak(en, false);
  } catch (e) {
    G.busy = false; G.msgs.pop(); G.zuege--; gRender();
    const t2 = $('#g-in', sheet); if (t2) t2.value = v;
    toast(e && e.code === 'rate_limited' ? 'Die KI braucht eine kurze Pause.' : 'Das hat nicht geklappt. Noch mal senden.');
  }
}
async function gEnde() {
  const box = $('#g-fb', sheet);
  if (G.zuege === 0) { closeSheet(); return; }
  $$('#g-in, [data-act=g-send], [data-act=g-mic], [data-act=g-ende]', sheet).forEach(x => x.remove());
  box.innerHTML = '<p class="muted">Der Prozesswurm schaut sich das Gespräch an …</p>';
  const prompt = `Ein deutscher Erwachsener mit Legasthenie und Dysgrammatismus hat ein kurzes englisches Übungsgespräch geführt. Gib ihm ermutigende Rückmeldung auf Deutsch in Du-Form, einfache Wörter, keine Grammatikbegriffe, keine Gedankenstriche, nie belehrend.
Gespräch:
${gVerlauf()}
Antworte nur mit JSON: {"gut":["was gut war, konkret, 1 Satz","noch etwas Gutes, 1 Satz"],"lernsatz":{"en":"ein nützlicher englischer Satz aus diesem Gespräch, den er sich merken sollte, höchstens 10 Wörter","de":"deutsche Bedeutung","laut":"einfache deutsche Lautschrift"},"mut":"ein kurzer Satz, der Mut macht"}`;
  try {
    const r = await askJson(prompt);
    const ls = r.lernsatz || {};
    G.lern = { en: String(ls.en || ''), de: String(ls.de || ''), laut: String(ls.laut || '') };
    box.innerHTML = `<section class="card" style="margin-top:14px"><div class="figur w"><img src="../lernwerkstatt/wurm.png" alt="" width="58" height="53"><div class="blase"><b>Prozesswurm</b>${(r.gut || []).map(x => esc(x)).join('<br>')}</div></div>
    ${G.lern.en ? `<p><b>Dein Satz zum Mitnehmen</b></p><p lang="en" style="font-size:1.25em;font-weight:700;margin:0">${esc(G.lern.en)}</p><p class="muted" style="margin:2px 0">${esc(G.lern.de)}</p>${G.lern.laut ? `<div class="laut"><b>SO KLINGT ES</b><span>${esc(G.lern.laut)}</span></div>` : ''}
    <div class="row" style="margin-top:10px"><button class="btn sec" data-say="${esc(G.lern.en)}">${ico('play')}Anhören</button><button class="btn" data-act="g-merk">In meinen Sprechzettel</button></div>` : ''}
    <p style="margin-top:12px"><b>${esc(r.mut || '')}</b></p></section><button class="btn sec full" data-act="zu">Fertig</button>`;
  } catch (e) {
    box.innerHTML = `<section class="card"><p><b>Gut gemacht.</b> Du hast ${G.zuege} Antworten auf Englisch gegeben. Das zählt.</p></section><button class="btn sec full" data-act="zu">Fertig</button>`;
  }
}

/* ---------- Atmen ---------- */
let atemStop = true;
function atemSheet() {
  openSheet(`<h2 style="margin-top:16px;text-align:center">Ruhig atmen</h2><div class="atem" id="atem">Bereit?</div><p class="muted" style="text-align:center" id="atem-t">6 Atemzüge, etwa eine Minute.</p>
  <button class="btn k full" data-act="atem-los">Start</button>`, 'Atmen');
}
async function atemLauf() {
  atemStop = false; const a = $('#atem', sheet), t = $('#atem-t', sheet), b = $('[data-act=atem-los]', sheet); if (b) b.hidden = true;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 1; i <= 6 && !atemStop; i++) {
    a.className = 'atem ein'; a.textContent = 'Einatmen'; t.textContent = `Atemzug ${i} von 6 · 4 Sekunden`;
    for (let s = 4; s > 0 && !atemStop; s--) { a.textContent = 'Einatmen ' + s; await wait(1000); }
    a.className = 'atem aus';
    for (let s = 6; s > 0 && !atemStop; s--) { a.textContent = 'Ausatmen ' + s; await wait(1000); }
  }
  if (!atemStop && $('#atem', sheet)) { a.className = 'atem'; a.textContent = 'Gut.'; t.innerHTML = 'Jetzt ein Rettungssatz, wenn du einen brauchst.'; setSheet($('#sb', sheet).innerHTML + `<button class="btn full" data-act="zu-notfall">Zum Notfallkoffer</button>`); }
}

/* ---------- Termine, Woche, Bericht, Sicherung ---------- */
function terminSheet(id) {
  const x = id ? S.diary.find(d => d.id === id) : { id: '', d: today(), art: 'vorbereitet', stress: 0, helps: [], note: '' };
  if (!x) return;
  const HELPS = ['Rettungssatz', 'Sprechzettel', 'Offenheitssatz', 'Atmen', 'Nachfragen', 'Später schriftlich', 'Nichts davon'];
  openSheet(`<h2 style="margin-top:16px">${id ? 'Termin ändern' : 'Englischtermin eintragen'}</h2>
  <label class="f" for="t-d">Datum</label><input type="date" id="t-d" value="${esc(x.d)}" max="${today()}">
  <label class="f">Art</label><div class="seg" data-seg="art">${[['vorbereitet', 'Vorbereitet'], ['spontan', 'Spontan'], ['chat', 'Chat']].map(([k, l]) => `<button data-v="${k}" aria-pressed="${x.art === k}">${l}</button>`).join('')}</div>
  <label class="f">Wie hoch war der Stress?</label><div class="scale" data-scale="stress">${Array.from({ length: 10 }, (_, i) => `<button data-v="${i + 1}" aria-pressed="${x.stress === i + 1}">${i + 1}</button>`).join('')}</div><small class="muted">1 = ganz entspannt · 10 = Herzrasen</small>
  <label class="f">Was hat geholfen?</label><div class="chips" data-chips="helps">${HELPS.map(h => `<button data-v="${esc(h)}" aria-pressed="${x.helps.includes(h)}">${esc(h)}</button>`).join('')}</div>
  <label class="f" for="t-n">Notiz <small class="muted">(ohne Firmeninhalte)</small></label><textarea id="t-n" placeholder="Was lief gut? Was war schwer?">${esc(x.note)}</textarea>
  <div class="row" style="margin-top:14px"><button class="btn" data-act="t-save" data-id="${esc(x.id)}">Speichern</button>${id ? `<button class="btn ghost" data-act="t-del" data-id="${esc(x.id)}">Löschen</button>` : ''}</div>`, 'Termin');
}
function terminSave(id) {
  const stress = +($('[data-scale=stress] [aria-pressed=true]', sheet)?.dataset.v || 0);
  if (!stress) { toast('Tipp noch an, wie hoch der Stress war.'); return; }
  const e = { id: id || 't' + Date.now().toString(36), d: $('#t-d', sheet).value || today(), art: $('[data-seg=art] [aria-pressed=true]', sheet)?.dataset.v || 'vorbereitet', stress, helps: $$('[data-chips=helps] [aria-pressed=true]', sheet).map(b => b.dataset.v), note: $('#t-n', sheet).value.trim() };
  const i = S.diary.findIndex(d => d.id === e.id); if (i >= 0) S.diary[i] = e; else S.diary.push(e);
  save(); closeSheet(); toast('Eingetragen. Danke, das macht den Pilot aussagekräftig.');
}
function bericht() {
  const seenN = allSent().filter(s => seen(s.id)).length, sichN = allSent().filter(s => sicher(s.id)).length;
  const d = S.diary.slice().sort((a, b) => a.d < b.d ? -1 : 1), avg = l => l.length ? (l.reduce((a, b) => a + b.stress, 0) / l.length).toFixed(1).replace('.', ',') : 'keine Angabe';
  const helps = {}; d.forEach(x => x.helps.forEach(h => helps[h] = (helps[h] || 0) + 1));
  const wk = S.weekly.slice().sort((a, b) => a.w - b.w);
  const lines = [
    'Pilotbericht Sprachwerkstatt Englisch',
    'Ein Übungswerkzeug für Erwachsene mit Legasthenie und Dysgrammatismus: ganze Sätze, mehrsinnig üben (hören, nachsprechen, legen, abrufen), Satzmuster, Wiederholen mit wachsenden Abständen, KI-Gesprächspartner.',
    '',
    `Zeitraum: ${S.start ? deDate(S.start) : 'noch nicht gestartet'} bis ${deDate(today())} (Woche ${pilotWoche()} von ${PILOT_WOCHEN})`,
    `Übungstage: ${S.days.length}`,
    `Sätze gelernt: ${seenN}, davon sicher: ${sichN}`,
    `Eigene Sätze im Sprechzettel: ${S.own.length}`,
    '',
    `Englischtermine eingetragen: ${d.length}`,
    `Stress im Schnitt (1 bis 10): erste 3 Termine ${avg(d.slice(0, 3))}, letzte 3 Termine ${avg(d.slice(-3))}`,
    `Spontane Termine: ${d.filter(x => x.art === 'spontan').length}, Stress im Schnitt ${avg(d.filter(x => x.art === 'spontan'))}`,
    `Was geholfen hat: ${Object.entries(helps).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' (' + v + ')').join(', ') || 'keine Angabe'}`,
    '',
    `Sicherheit beim Sprechen pro Woche (1 bis 10): ${wk.map(x => 'W' + x.w + ' ' + x.v).join(', ') || 'keine Angabe'}`
  ];
  return lines.join('\n');
}
async function kopiere(text) { try { await navigator.clipboard.writeText(text); toast('Kopiert.'); } catch (e) { toast('Kopieren ging nicht. Markier den Text und kopier ihn von Hand.'); } }

/* ---------- Einstellungen und Suche ---------- */
function setSheetUi() {
  const st = S.set, seg = (k, opts) => `<div class="seg" data-set="${k}">${opts.map(([v, l]) => `<button data-v="${v}" aria-pressed="${String(st[k]) === String(v)}">${l}</button>`).join('')}</div>`;
  openSheet(`<h2 style="margin-top:16px">Einstellungen</h2>
  <label class="f" for="s-name">Dein Vorname <small class="muted">(für „My name is …“)</small></label><input type="text" id="s-name" value="${esc(S.name)}" placeholder="Vorname">
  <label class="f">Neue Sätze pro Tag</label>${seg('perDay', [[2, '2'], [3, '3'], [4, '4']])}
  <label class="f">Schriftgröße</label>${seg('size', [['normal', 'Normal'], ['gross', 'Groß'], ['sehrgross', 'Sehr groß']])}
  <label class="f">Abstände zwischen Buchstaben und Zeilen</label>${seg('weit', [['nein', 'Normal'], ['ja', 'Weit']])}
  <label class="f">Lautschrift „So klingt es“</label>${seg('laut', [['ja', 'Zeigen'], ['nein', 'Ausblenden']])}
  <label class="f">Farbige Bausteine</label>${seg('farben', [['ja', 'Farbig'], ['nein', 'Einfarbig']])}
  <label class="f">Sprechtempo „Anhören“</label>${seg('rate', [[1, 'Normal'], [0.95, 'Etwas ruhiger'], [0.85, 'Ruhig']])}
  <label class="f">Stimme</label>${seg('voice', [['buttery', 'Stimme 1'], ['airy', 'Stimme 2'], ['glassy', 'Stimme 3'], ['rounded', 'Stimme 4']])}
  <button class="btn sec" data-say="Good morning, everyone. Thanks for joining." style="margin-top:8px">${ico('play')}Stimme testen</button>
  <label class="f">Darstellung</label>${seg('theme', [['', 'Automatisch'], ['light', 'Hell'], ['dark', 'Dunkel']])}
  <p class="muted" style="margin-top:16px">Tipp: Die Farben haben immer dieselbe Bedeutung. Mehr dazu unter <a href="#hilfe" data-act="zu-hilfe">Hilfe</a>.</p>`, 'Einstellungen');
}
function sucheSheet() {
  openSheet(`<input type="search" id="q" placeholder="Englisch oder Deutsch suchen" autofocus style="margin-top:14px" aria-label="Sätze suchen"><div class="list" id="q-r" style="margin-top:12px"></div>`, 'Suche');
  sucheRun('');
}
function sucheRun(q) {
  const n = norm(q.trim());
  const l = allSent().filter(s => !n || norm(enOf(s)).includes(n) || norm(fill(s.de)).includes(n)).slice(0, 60);
  $('#q-r', sheet).innerHTML = l.length ? l.map(s => listItem(s)).join('') : '<p class="muted">Nichts gefunden. Versuch ein einzelnes Wort.</p>';
}

/* ---------- Klicks ---------- */
document.addEventListener('click', async ev => {
  const say = ev.target.closest('[data-say]');
  if (say) { ev.preventDefault(); if (L && sheet.contains(say) && STEPS[L.st] === 'hoeren') { L.listen++; const c = $('#cnt', sheet); if (c) c.textContent = `Angehört: ${L.listen}×`; } speak(say.dataset.say, !!say.dataset.slow, say); return; }
  const et = ev.target.closest('[data-et]'); if (et) { etappeSheet(+et.dataset.et); return; }
  const sz = ev.target.closest('[data-satz]'); if (sz) { satzKarte(sz.dataset.satz); return; }
  const entry = ev.target.closest('[data-entry]'); if (entry) { terminSheet(entry.dataset.entry); return; }
  const wkb = ev.target.closest('[data-week]'); if (wkb) { toast(`Woche ${wkb.dataset.week}: Sicherheit ${S.weekly.find(x => x.w === +wkb.dataset.week)?.v}`); return; }
  const segb = ev.target.closest('.seg button, .scale button, .chips button');
  if (segb) {
    const grp = segb.parentElement;
    if (grp.dataset.chips) segb.setAttribute('aria-pressed', segb.getAttribute('aria-pressed') !== 'true');
    else { $$('button', grp).forEach(b => b.setAttribute('aria-pressed', b === segb)); }
    if (grp.dataset.set) { const k = grp.dataset.set; let v = segb.dataset.v; if (k === 'perDay') v = +v; if (k === 'rate') v = +v; S.set[k] = v; applySet(); save(); }
    if (grp.dataset.scale === 'weekly') { const w = pilotWoche(); S.weekly = S.weekly.filter(x => x.w !== w); S.weekly.push({ w, v: +segb.dataset.v, d: today() }); save(); toast('Danke. Nächste Woche fragt die Sprachwerkstatt wieder.'); render(); }
    return;
  }
  const a = ev.target.closest('[data-act]'); if (!a) return;
  const act = a.dataset.act;
  if (a.tagName === 'INPUT') return;
  switch (act) {
    case 'zu': closeSheet(); break;
    case 'zu-hilfe': closeSheet(); location.hash = 'hilfe'; break;
    case 'zu-notfall': closeSheet(); location.hash = 'notfall'; break;
    case 'start': { const n = $('#w-name'); if (n) S.name = n.value.trim(); S.start = today(); save(); lernStart(nextNew(S.set.perDay)); break; }
    case 'heute': lernStart(nextNew(Math.max(0, S.set.perDay - newToday()))); break;
    case 'extra': lernStart(nextNew(2)); break;
    case 'lern-einen': lernStart([a.dataset.id]); break;
    case 'own-lernen': lernStart(ownNew()); break;
    case 'wiederholen': if (!sheet.hidden) { sheet.hidden = true; } wiederholStart(dueIds()); break;
    case 'frei': wiederholStart(shuffle(allSent().filter(s => seen(s.id)).map(s => s.id)).slice(0, 8)); break;
    case 'weiter': lernWeiter(); break;
    case 'laut': L.laut++; lernRender(); break;
    case 'zeigen': L.shown = true; lernRender(); speak(enOf(byId(L.q[L.i])), false); break;
    case 'rate': { const r = +a.dataset.r; if (L && !sheet.hidden && $('.dots', sheet)) { rate(L.q[L.i], r); lernWeiter(); } else if (R) { const id = R.q[R.i]; rate(id, r); R.n++; if (r === 1 && !R.again.has(id)) { R.again.add(id); R.q.push(id); } R.i++; R.shown = false; if (R.i >= R.q.length) wFertig(); else wRender(); } break; }
    case 'w-zeigen': R.shown = true; wRender(); speak(enOf(byId(R.q[R.i])), false); break;
    case 'leg': {
      const s = byId(L.q[L.i]), i = +a.dataset.i, lg = L.legen, need = lg.done.length;
      if (s.c[i][0] === s.c[need][0]) { lg.done.push(i); if (lg.done.length === s.c.length) { lernRender(); speak(enOf(s), false); } else lernRender(); }
      else { lg.fehler++; a.classList.remove('wackel'); void a.offsetWidth; a.classList.add('wackel'); if (lg.fehler >= 2) { const right = $$('.pool .bs', sheet).find(b => !b.classList.contains('used') && s.c[+b.dataset.i][0] === s.c[need][0]); if (right) right.classList.add('hl'); } }
      break;
    }
    case 'leg-neu': L.legen = null; lernRender(); break;
    case 'fc': { const r = $('#fc-r', sheet), s = byId(L.q[L.i]); if (a.dataset.ok === '1') { $('#fc', sheet).outerHTML = satzHtml(s); r.innerHTML = '<div class="tip">Genau. Achte beim nächsten Satz auf dieselbe Farbe.</div>'; } else { a.classList.remove('wackel'); void a.offsetWidth; a.classList.add('wackel'); r.innerHTML = '<p class="muted">Fast. Probier einen anderen Baustein.</p>'; } break; }
    case 'sr-ok': S.set.sr = 'ja'; save(); a.closest('#pruef').innerHTML = ''; { const b = $('[data-act=pruef]', sheet); if (b) b.click(); } break;
    case 'mr': aufnahmeToggle(a); break;
    case 'pruef': {
      const s = byId(a.dataset.id), out = $('#pruef', sheet); if (!out) break;
      if (curDict) { try { await DICT.stop(); } catch (e) { } break; }
      if (DICT && DICT.web && S.set.sr !== 'ja') { out.innerHTML = `<div class="warn" style="margin-top:10px">Für „Sprich und prüfe“ nutzt die Sprachwerkstatt die Spracherkennung deines Browsers. Je nach Gerät schickt dein Browser deine Stimme dafür an Apple oder Google. <div class="row" style="margin-top:10px"><button class="btn" data-act="sr-ok">Einverstanden, starten</button></div></div>`; break; }
      a.innerHTML = ico('mic') + 'Hört zu … tippen zum Stoppen'; out.innerHTML = '<p class="muted">Sprich jetzt den Satz.</p>';
      const show = (txt, fertig) => { const v = vergleich(enOf(s), txt); out.innerHTML = `<div class="worte" lang="en">${v.z.map((w, i) => `<span class="${v.marks[i] ? 'ok' : ''}">${esc(w)}</span>`).join('')}</div>${fertig ? `<p><b>${v.ok} von ${v.z.length} Wörtern erkannt.</b> ${v.ok === v.z.length ? 'Klasse.' : 'Hör dir den Satz noch mal an und versuch es wieder.'} <small class="muted">Die Erkennung ist nicht perfekt. Sie hört nicht so gut zu wie ein Mensch.</small></p>` : `<p class="muted">${esc(txt)}</p>`}`; };
      const ok = dictStart(t => show(t, false), (fin, err) => { a.innerHTML = ico('mic') + 'Sprich und prüfe'; if (err === 'not_granted') out.innerHTML = '<p class="muted">Das Mikrofon ist nicht freigegeben. Nimm dich stattdessen mit dem Handy auf.</p>'; else if (!fin) out.innerHTML = `<p class="muted">Ich habe nichts gehört. Tipp noch mal und sprich gleich danach los.${IOS ? ' Auf dem iPhone muss die Diktierfunktion an sein: Einstellungen, Allgemein, Tastatur, Diktierfunktion.' : ''}</p>`; else show(fin, true); });
      if (!ok) a.hidden = true; break;
    }
    case 'zettel': zettelSheet(); break;
    case 'z-ki': zKi(); break;
    case 'z-selbst': zSelbst(); break;
    case 'z-save': zSave(); break;
    case 'own-del': { if (a.dataset.sure) { S.own = S.own.filter(s => s.id !== a.dataset.id); delete S.cards[a.dataset.id]; save(); closeSheet(); toast('Gelöscht.'); } else { a.dataset.sure = '1'; a.textContent = 'Wirklich löschen?'; } break; }
    case 'spick': spickSheet(); break;
    case 'gespraech': gespraechSheet(); break;
    case 'g-start': gStart(a.dataset.z); break;
    case 'd-start': dStart(a.dataset.z); break;
    case 'd-auf': D.auf = true; dRender(); break;
    case 'd-weiter': dWeiter(); break;
    case 'g-send': gSend(); break;
    case 'g-ende': gEnde(); break;
    case 'g-sugg': { const t = $('#g-in', sheet); if (t) { t.value = a.dataset.t; t.focus(); } break; }
    case 'g-mic': { const t = $('#g-in', sheet); if (DICT && DICT.web && S.set.sr !== 'ja') { toast('Erst einmal bei „Sprich und prüfe“ zustimmen.'); break; } if (curDict) { try { await DICT.stop(); } catch (e) { } break; } a.innerHTML = ico('mic') + 'Hört zu …'; dictStart(x => { if (t) t.value = x; }, (fin, err) => { a.innerHTML = ico('mic') + 'Einsprechen'; if (err === 'not_granted') { a.hidden = true; toast('Mikrofon nicht freigegeben. Bitte eintippen.'); } }); break; }
    case 'g-merk': { if (G && G.lern && G.lern.en) { S.own.push({ id: 'm' + Date.now().toString(36), e: 0, c: autoChunks(G.lern.en), de: G.lern.de, laut: G.lern.laut, tip: '' }); save(); a.disabled = true; a.textContent = 'Gespeichert'; } break; }
    case 'hoer': hoerSheet(allSent().filter(s => seen(s.id)).map(s => s.id), 'Nachsprechen am Stück'); break;
    case 'hoer-et': hoerSheet(SENT.filter(s => s.e === +a.dataset.n).map(s => s.id), 'Etappe ' + a.dataset.n + ' nachsprechen'); break;
    case 'hoer-own': hoerSheet(S.own.map(s => s.id), 'Meine Sätze nachsprechen'); break;
    case 'hoer-start': if (hoerStop) hoerLauf(); break;
    case 'hoer-stop': hoerStop = true; stopSpeak(); break;
    case 'muster': musterSheet(); break;
    case 'atmen': atemSheet(); break;
    case 'atem-los': atemLauf(); break;
    case 'termin-neu': terminSheet(); break;
    case 't-save': terminSave(a.dataset.id); break;
    case 't-del': { if (a.dataset.sure) { S.diary = S.diary.filter(d => d.id !== a.dataset.id); save(); closeSheet(); } else { a.dataset.sure = '1'; a.textContent = 'Wirklich löschen?'; } break; }
    case 'liste-gelernt': case 'liste-sicher': {
      const l = allSent().filter(s => act === 'liste-sicher' ? sicher(s.id) : seen(s.id));
      openSheet(`<h2 style="margin-top:16px">${act === 'liste-sicher' ? 'Diese Sätze sitzen sicher' : 'Gelernte Sätze'}</h2><div class="list" style="margin-top:12px">${l.map(listItem).join('') || '<p class="muted">Noch keine.</p>'}</div>`, 'Sätze'); break;
    }
    case 'bericht': openSheet(`<h2 style="margin-top:16px">Pilotbericht</h2><p class="muted">Zum Weitergeben, zum Beispiel an die Beratung beim Bundesverband. Ohne Namen, ohne Firmeninhalte.</p><textarea id="b-t" style="min-height:320px" readonly>${esc(bericht())}</textarea><button class="btn full" data-act="b-copy" style="margin-top:10px">Kopieren</button>`, 'Bericht'); break;
    case 'b-copy': kopiere($('#b-t', sheet).value); break;
    case 'sicherung': openSheet(`<h2 style="margin-top:16px">Sicherung</h2><p>Kopier deinen ganzen Stand als Text und heb ihn auf, zum Beispiel in einer Notiz. Zum Einspielen fügst du ihn unten wieder ein.</p>
      <button class="btn full" data-act="s-copy">Stand kopieren</button>
      <label class="f" for="s-in">Sicherung einspielen</label><textarea id="s-in" placeholder="Gesicherten Text hier einfügen"></textarea><button class="btn sec full" data-act="s-in" style="margin-top:8px">Einspielen</button>
      <h3 style="margin-top:24px">Neu anfangen</h3><p class="muted">Löscht deinen ganzen Stand.</p><button class="btn ghost" data-act="s-reset">Alles zurücksetzen</button>`, 'Sicherung'); break;
    case 's-copy': kopiere(JSON.stringify(S)); break;
    case 's-in': { try { const o = JSON.parse($('#s-in', sheet).value); if (!o || typeof o !== 'object' || !o.set) throw 0; S = merge(o); save(); applySet(); closeSheet(); toast('Sicherung eingespielt.'); } catch (e) { toast('Das sieht nicht wie eine Sicherung aus.'); } break; }
    case 's-reset': { if (a.dataset.sure) { S = merge(null); save(); applySet(); closeSheet(); toast('Alles zurückgesetzt.'); } else { a.dataset.sure = '1'; a.textContent = 'Wirklich alles löschen?'; } break; }
  }
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.matches('[data-act=aufnahme]') && t.files && t.files[0]) {
    const url = URL.createObjectURL(t.files[0]), s = L ? byId(L.q[L.i]) : null;
    $('#rec', sheet).innerHTML = `<p><b>Deine Aufnahme</b></p><audio controls src="${url}"></audio>${s ? `<button class="btn sec" data-say="${esc(enOf(s))}">${ico('play')}Vorbild anhören</button>` : ''}`;
  }
  if (t.id === 's-name') { S.name = t.value.trim(); save(); }
});
document.addEventListener('input', ev => { if (ev.target.id === 'q') sucheRun(ev.target.value); });
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && !sheet.hidden) closeSheet();
  if (ev.key === 'Enter' && ev.target.id === 'g-in' && (ev.ctrlKey || ev.metaKey)) gSend();
});
$('#b-set').addEventListener('click', setSheetUi);
$('#b-suche').addEventListener('click', sucheSheet);
window.addEventListener('hashchange', () => { if (!sheet.hidden) closeSheet(); else render(); window.scrollTo(0, 0); });
render();
initCaps();
}

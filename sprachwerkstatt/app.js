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
const LAENDER = ['Frankreich', 'Spanien', 'Italien', 'Schweden', 'den Niederlanden', 'Indien', 'den USA'];

/* ---------- Zustand ---------- */
const KEY = 'sprechwerkstatt-v1';
const DEF = { v: 1, mig: 0, upd: 0, start: null, name: '', set: { perDay: 2, size: 'normal', weit: 'nein', laut: 'ja', farben: 'ja', voice: 'buttery', rate: 0.95, theme: '', deAus: 'nein', rollen: 'nein', deVor: 'auto', bauen: 'ja' }, cards: {}, heute: { d: '', n: 0 }, days: [], diary: [], weekly: [], own: [], lekt: {}, abz: {}, erin: '', stolper: {}, ziel: { t: '', d: '' }, drill: { d: '', n: 0, von: 0 }, mission: { d: '', id: '', ok: null, n: 0, gefragt: false }, bild: {}, check: null, aufw: { d: '', n: 0 }, tempo: 6, termin: { d: '', n: 0, von: 0 } };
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
const sicher = id => !!(S.cards[id] && S.cards[id].box >= 4 && (S.cards[id].tage || []).length >= 3);
const dueIds = () => allSent().filter(s => { const c = S.cards[s.id]; return c && c.seen && c.due <= today(); }).map(s => s.id);
const newToday = () => (S.heute.d === today() ? S.heute.n : 0);
const nextNew = n => SENT.filter(s => !seen(s.id)).slice(0, n).map(s => s.id);
const ownNew = () => S.own.filter(s => !seen(s.id)).map(s => s.id);
const etStand = n => { const l = SENT.filter(s => s.e === n); return { all: l.length, seen: l.filter(s => seen(s.id)).length, sicher: l.filter(s => sicher(s.id)).length }; };
const curEtappe = () => { const s = SENT.find(x => !seen(x.id)); return s ? s.e : 8; };
const lDone = id => !!S.lekt[id];
const nextLektion = () => LEKTIONEN.find(l => !lDone(l.id)) || null;
const lektHeute = () => Object.values(S.lekt).filter(d => d === today()).length;
const RUHETAGE = 2;
const wocheVon = d => { const wd = (new Date(d + 'T12:00:00').getDay() + 6) % 7; return addDays(d, -wd); };
function serie() {
  if (!S.days.length) return 0;
  const set = new Set(S.days), start = S.days.slice().sort()[0], ruhe = {};
  let n = 0, d = today(); if (!set.has(d)) d = addDays(d, -1);
  while (d >= start) {
    if (set.has(d)) n++;
    else { const w = wocheVon(d); ruhe[w] = (ruhe[w] || 0) + 1; if (ruhe[w] > RUHETAGE) break; }
    d = addDays(d, -1);
  }
  return n;
}
const ruheFrei = () => { const w = wocheVon(today()); let frei = RUHETAGE; for (let d = w; d < today(); d = addDays(d, 1)) if (!S.days.includes(d) && d >= (S.start || today())) frei--; return Math.max(0, frei); };
function stolperAdd(id) { if (!id || !byId(id)) return; S.stolper[id] = Math.min((S.stolper[id] || 0) + 1, 3); save(); }
const stolperIds = () => Object.keys(S.stolper).filter(id => S.stolper[id] > 0 && byId(id));
const zielWochen = () => S.ziel && S.ziel.d ? Math.max(0, Math.ceil(diffDays(today(), S.ziel.d) / 7)) : null;

function rate(id, r, opt = {}) {
  const c = S.cards[id] || { box: 0, seen: 0, ok: 0, fast: 0, nicht: 0 };
  const neu = !c.seen;
  c.seen = (c.seen || 0) + 1;
  if (opt.frei && r === 3 && c.box && c.due > today()) {
    c.ok = (c.ok || 0) + 1; c.last = today(); S.cards[id] = c;
    if (S.stolper[id]) { S.stolper[id]--; if (!S.stolper[id]) delete S.stolper[id]; }
    markDay(); save(); return;
  }
  if (r === 3) { c.box = Math.min((c.box || 0) + 1, 6); c.ok = (c.ok || 0) + 1; c.due = addDays(today(), INTERVALS[c.box]); c.tage = [...new Set([...(c.tage || []), today()])].slice(-6); }
  else if (r === 2) { c.box = Math.max(1, c.box || 0); c.fast = (c.fast || 0) + 1; c.due = addDays(today(), 1); }
  else { c.box = 1; c.nicht = (c.nicht || 0) + 1; c.due = today(); }
  c.last = today();
  S.cards[id] = c;
  if (r === 1) S.stolper[id] = Math.min((S.stolper[id] || 0) + 1, 3);
  else if (r === 3 && S.stolper[id]) { S.stolper[id]--; if (!S.stolper[id]) delete S.stolper[id]; }
  if (neu && !id.startsWith('m')) { if (S.heute.d !== today()) S.heute = { d: today(), n: 0 }; S.heute.n++; }
  markDay(); save();
}
function markDay() { const t = today(); if (!S.days.includes(t)) S.days.push(t); if (!S.start) S.start = t; }
/* Festigen: Aufwärmen, Fächer, Termin-Training */
const learnedIds = () => allSent().filter(s => seen(s.id)).map(s => s.id);
const AUFW_N = 8;
function aufwPool() {
  const l = learnedIds(); if (l.length < 2) return [];
  const due = dueIds().sort((a, b) => (card(a).due < card(b).due ? -1 : 1));
  const alt = l.slice().sort((a, b) => ((card(a).last || '') < (card(b).last || '') ? -1 : 1));
  return shuffle([...due, ...stolperIds(), ...alt].filter((v, i, a) => byId(v) && a.indexOf(v) === i).slice(0, AUFW_N));
}
const aufwOffen = () => !!S.start && learnedIds().length >= 2 && S.aufw.d !== today();
const fachVon = id => Math.max(1, Math.min(6, (card(id) && card(id).box) || 1));
const sitOf = s => { const lk = LEKTIONEN.find(l => l.s.includes(s.id)); return lk && SIT[lk.n - 1] ? SIT[lk.n - 1] : ''; };
const deVorText = s => { const t = sitOf(s); return (t ? t + ' ' : '') + fill(s.de); };
const terminWoche = () => !!S.termin.d && diffDays(S.termin.d, today()) < 7;
function deutscheStimme() {
  if (!('speechSynthesis' in window)) return null;
  const vs = speechSynthesis.getVoices().filter(v => /^de[-_]/i.test(v.lang)); if (!vs.length) return null;
  return vs.find(v => v.localService && /Anna|Petra|Helena/.test(v.name)) || vs.find(v => v.localService) || vs[0];
}
function sprichDe(text, btn) {
  return new Promise(res => {
    if (!('speechSynthesis' in window)) { toast('Vorlesen geht in diesem Browser leider nicht.'); res(); return; }
    stopSpeak(); iosEntsperren();
    const u = new SpeechSynthesisUtterance(text), v = deutscheStimme();
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'de-DE';
    u.rate = 0.95;
    let f = false; const ende = () => { if (!f) { f = true; if (btn) btn.classList.remove('speaking'); res(); } };
    if (btn) btn.classList.add('speaking');
    u.onend = ende; u.onerror = ende;
    try { speechSynthesis.resume(); } catch (e) { }
    speechSynthesis.speak(u);
    setTimeout(ende, 2500 + text.length * 110);
  });
}

/* ---------- Darstellung ---------- */
let viewerTheme = document.documentElement.getAttribute('data-theme');
function applySet() {
  const r = document.documentElement, st = S.set;
  r.classList.toggle('de-aus', st.deAus === 'ja'); r.dataset.rollen = st.rollen; r.dataset.size = st.size; r.dataset.weit = st.weit; r.dataset.laut = st.laut; r.dataset.farben = st.farben;
  if (st.theme) r.setAttribute('data-theme', st.theme); else if (viewerTheme) r.setAttribute('data-theme', viewerTheme); else r.removeAttribute('data-theme');
}
if ((S.mig || 0) < 2) { S.set.laut = 'nein'; S.mig = 2; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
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
const knopf = (b, ic, t) => { b.innerHTML = b.classList.contains('rund') ? `<span>${ico(ic)}</span>${t}` : ico(ic) + t; };
async function aufnahmeToggle(btn) {
  const box = $('#rec', sheet);
  if (MR && MR.state === 'recording') { MR.stop(); return; }
  try {
    const st = await navigator.mediaDevices.getUserMedia({ audio: true });
    mrChunks = []; MR = new MediaRecorder(st);
    MR.ondataavailable = e => { if (e.data && e.data.size) mrChunks.push(e.data); };
    MR.onstop = () => { st.getTracks().forEach(t => t.stop()); knopf(btn, 'mic', 'Neu'); btn.classList.remove('speaking');
      const url = URL.createObjectURL(new Blob(mrChunks, { type: MR.mimeType || 'audio/mp4' }));
      if (box) box.innerHTML = `<p><b>Deine Aufnahme</b></p><audio controls src="${url}"></audio>`; };
    MR.start(); knopf(btn, 'x', 'Stopp'); btn.classList.add('speaking');
  } catch (e) { if (box) box.innerHTML = '<p class="muted">Das Mikrofon ist nicht freigegeben. Du kannst es in den Einstellungen deines Browsers erlauben.</p>'; }
}
function feedbackLink(mitBericht) {
  const body = 'Das hilft mir:\n\nDas fehlt mir:\n\nHier hakt es:\n\n' + (mitBericht ? '\n\n' + bericht() : '');
  return `mailto:${FEEDBACK_MAIL}?subject=${encodeURIComponent('Feedback Sprachwerkstatt')}&body=${encodeURIComponent(body)}`;
}
const PL = new Audio(); PL.preload = 'auto'; PL.setAttribute('playsinline', '');
function spieleDatei(url) {
  return new Promise(res => {
    let fertig = false; const ende = ok => { if (!fertig) { fertig = true; PL.onended = PL.onerror = null; res(ok); } };
    PL.onended = () => ende(true); PL.onerror = () => ende(false);
    try { PL.pause(); PL.src = url; PL.currentTime = 0; const p = PL.play(); if (p && p.catch) p.catch(() => ende(false)); } catch (e) { ende(false); }
    setTimeout(() => ende(true), 12000);
  });
}
async function speak(text, slow, btn) {
  text = fill(text);
  const rate = slow ? 0.72 : (+S.set.rate || 0.95);
  if (btn) btn.classList.add('speaking');
  try {
    const h = (typeof AUDIO !== 'undefined') && AUDIO[text];
    if (h && await spieleDatei('audio/' + h + (slow ? '-l' : '') + '.mp3')) return;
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
  const gut = ['Samantha', 'Karen', 'Serena', 'Moira', 'Google UK English Female', 'Google US English', 'Daniel'];
  /* Zuerst Stimmen auf dem Gerät: eigene Sätze gehen dann an keinen fremden Dienst */
  const lokal = vs.filter(v => v.localService);
  for (const liste of [lokal, lokal.length ? [] : vs]) for (const n of gut) { const v = liste.find(x => x.name.indexOf(n) === 0); if (v) return v; }
  return vs.find(v => /^en[-_]GB/i.test(v.lang) && v.localService) || vs.find(v => v.localService) || vs[0];
}
try { if ('speechSynthesis' in window) { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices(); } } catch (e) { }
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const STANDALONE = window.navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
function stopSpeak() { try { PL.pause(); } catch (e) { } try { if (TTS) TTS.stop(); } catch (e) { } try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { } }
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
function route() { const r = (location.hash || '#lernen').slice(1) || 'lernen'; return r === 'ueben' ? 'entdecken' : r; }
function dyn(root) { $$('[data-w]', root).forEach(e => e.style.width = e.dataset.w + '%'); $$('[data-h]', root).forEach(e => e.style.height = e.dataset.h + '%'); $$('[data-left]', root).forEach(e => e.style.left = e.dataset.left + '%'); $$('[data-dauer]', root).forEach(e => e.style.setProperty('--dauer', e.dataset.dauer + 'ms')); }
function render() {
  const r = route();
  $$('nav.tabs a').forEach(a => { if (a.dataset.v === r) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const f = { lernen: vLernen, entdecken: vEntdecken, notfall: vNotfall, stand: vStand, hilfe: vHilfe }[r] || vLernen;
  view.innerHTML = f();
  dyn(view);
  $('#hallo').textContent = S.name ? `Hello, ${S.name.trim()}!` : 'Hello!';
  const zw = zielWochen(), un = $('#unter');
  if (un) un.textContent = S.ziel.t ? S.ziel.t + (zw === null ? '' : zw === 0 ? ' · Es ist so weit.' : ' · noch ' + zw + (zw === 1 ? ' Woche' : ' Wochen')) : 'Englisch, Satz für Satz.';
}
const bar = (n, all, cls = '') => `<div class="bar ${cls}"><i data-w="${Math.round(n / all * 100)}"></i></div>`;

const WACKEL_MAX = 6, wackelN = () => learnedIds().filter(id => fachVon(id) <= 2).length;
/* Lernen: ein geführter Tagesplan mit genau einem Hauptknopf */
function tagesPlan() {
  const st = [], lern = learnedIds().length, next = nextLektion();
  if (lern >= 2) st.push({ k: 'aufw', ico: 'flamme', t: 'Aufwärmen', sub: S.aufw.d === today() ? 'Alte Sätze geholt' : aufwPool().length + ' alte Sätze · 5 Min.', done: S.aufw.d === today() });
  const heuteL = LEKTIONEN.filter(l => S.lekt[l.id] === today());
  if (heuteL.length) st.push({ k: 'lektion', ico: 'play', t: heuteL[heuteL.length - 1].t, sub: 'Neue Sätze gelernt', done: true });
  else if (next && wackelN() < WACKEL_MAX) st.push({ k: 'lektion', ico: 'play', t: next.t, sub: 'Neue Lektion · 6 Min.', done: false, l: next.id });
  if (S.check && S.check.d === today() && (S.check.ids || []).length) {
    const rest = Math.ceil((S.check.ab - Date.now()) / 60000);
    st.push({ k: 'kurzcheck', ico: 'uhr', t: 'Kurz-Check', sub: S.check.fertig ? 'Geschafft' : rest > 0 ? 'Geht in ' + rest + ' Min. los' : '1 Minute', done: !!S.check.fertig, wait: !S.check.fertig && rest > 0 });
  }
  if (lern >= 4 && (!terminWoche() || S.termin.d === today())) st.push({ k: 'termin', ico: 'uhr', t: 'Termin-Training', sub: S.termin.d === today() ? 'Diese Woche geschafft' : 'Einmal pro Woche · 3 Min.', done: S.termin.d === today() });
  return st;
}
function vLernen() {
  if (!S.start) {
    return `<section class="hero"><h2>Willkommen</h2>
      <p>Jeden Tag ein paar Minuten. Die App führt dich:</p>
      <ol class="plan klein">
        <li class="jetzt"><span class="pk">${ico('flamme')}</span><span><b>Aufwärmen</b></span></li>
        <li class="jetzt"><span class="pk">${ico('play')}</span><span><b>Neue Lektion</b></span></li>
        <li class="jetzt"><span class="pk">${ico('uhr')}</span><span><b>Termin-Training</b></span></li>
      </ol>
      <label class="f hell" for="w-name">Wie heißt du?</label>
      <input type="text" id="w-name" autocomplete="given-name" value="${esc(S.name)}" placeholder="Vorname">
      <button class="bigbtn mt12" data-act="start">Erste Lektion starten →</button></section>`;
  }
  const st = tagesPlan(), jetzt = st.find(x => !x.done && !x.wait), fertigN = st.filter(x => x.done).length;
  let hero;
  if (jetzt) {
    const knopf = { aufw: 'Aufwärmen starten', lektion: fertigN ? 'Weiter zur Lektion' : 'Lektion starten', kurzcheck: 'Kurz-Check starten', termin: 'Termin-Training starten' }[jetzt.k];
    hero = `<section class="hero"><div class="hero-top"><span class="hero-eyebrow">Dein Plan für heute</span><span class="plan-z">${fertigN} von ${st.length}</span></div>
      <ol class="plan">${st.map(x => `<li class="${x.done ? 'ok' : x === jetzt ? 'jetzt' : ''}"><span class="pk">${x.done ? ico('check') : ico(x.ico)}</span><span><b>${esc(x.t)}</b><small>${esc(x.sub)}</small></span></li>`).join('')}</ol>
      <button class="bigbtn" data-act="${jetzt.k}"${jetzt.l ? ` data-l="${jetzt.l}"` : ''}>${knopf} →</button></section>`;
  } else {
    const next = nextLektion(), warte = st.find(x => x.wait);
    hero = `<section class="hero fertig"><div class="hero-top"><span class="hero-eyebrow">Dein Plan für heute</span><span class="plan-z">${fertigN} von ${st.length}</span></div>
      <img src="../lernwerkstatt/wurm-full.png" alt="Der Prozesswurm freut sich" width="840" height="764" class="hero-wurm">
      <h2>Fertig für heute</h2><p>${warte ? 'Der Kurz-Check meldet sich in ein paar Minuten.' : next && wackelN() >= WACKEL_MAX && !LEKTIONEN.some(l => S.lekt[l.id] === today()) ? `Heute ohne neue Lektion. Erst sollen deine ${wackelN()} wackeligen Sätze fester werden. Weniger Neues, mehr bleibt hängen.` : 'Stark. Morgen geht es weiter.'}</p>
      ${missionHtml()}</section>`;
  }
  return hero + wegHtml(!jetzt) + schatzHtml();
}
/* Weg zu den Lektionen: vier runde Knöpfe (Haken, Start, Zahl) und ein klarer Knopf zu allen Lektionen */
function wegHtml(frei) {
  const next = nextLektion(), e = next ? next.e : 8, ls = LEKTIONEN.filter(l => l.e === e);
  return `<section class="lweg${frei ? ' frei' : ''}" aria-label="Deine Lektionen"><div class="lweg-reihe">${ls.map(l => { const ok = lDone(l.id), jetzt = next && next.id === l.id;
    return `<button class="lk${ok ? ' ok' : ''}${jetzt ? ' jetzt' : ''}" data-act="lektion" data-l="${l.id}" aria-label="Lektion ${l.n}: ${esc(l.t)}${ok ? ', geschafft' : jetzt ? ', als Nächstes' : ''}">${ok ? ico('check') : jetzt ? ico('play') : l.n}</button>`; }).join('')}</div>
    <button class="lweg-alle" data-act="etappen">${ico('buch')}<span>Alle Lektionen</span><i class="chev"></i></button></section>`;
}
function etappenSheet() {
  const next = nextLektion();
  openSheet(`<div class="ladder mt16">${ETAPPEN.map(et => { const ls = LEKTIONEN.filter(l => l.e === et.n), dn = ls.filter(l => lDone(l.id)).length, hier = next && next.e === et.n;
    return `<button class="layer${dn === ls.length ? ' fertig' : ''}${hier ? ' hier' : ''}" data-etappe="${et.n}" data-l="${(et.n - 1) % 8}" aria-label="Etappe ${et.n}: ${esc(et.title)}, ${dn} von ${ls.length} geschafft"><span class="code">${dn === ls.length ? ico('check') : et.n}</span><span class="body"><b>${esc(et.title)}</b><span class="row"><span class="bar wbar"><i data-w="${Math.round(dn / ls.length * 100)}"></i>${hier ? `<img src="../lernwerkstatt/wurm.png" width="26" height="24" alt="" class="bar-worm" data-left="${Math.round(dn / ls.length * 100)}">` : ''}</span><span>${dn} / ${ls.length}</span></span>${S.abz[et.n] ? `<span class="layer-orden">${ico('orden')}</span>` : ''}</span></button>`; }).join('')}</div>`, 'Alle Lektionen');
}

const FACH_TXT = ['kommt morgen', 'nach 2 Tagen', 'nach 4 Tagen', 'nach 1 Woche', 'nach 2 Wochen', 'nach 1 Monat'];
function schatzHtml() {
  const l = learnedIds(); if (!l.length) return '';
  const sich = l.filter(sicher).length, f = [0, 0, 0, 0, 0, 0]; l.forEach(id => f[fachVon(id) - 1]++);
  const mx = Math.max(...f);
  return `<button class="schatz" data-act="schatz" aria-label="Schatzkiste: ${sich} von ${l.length} Sätzen sitzen sicher. Fächer ansehen."><span class="schatz-k">${ico('schatz')}</span><span class="schatz-t"><b>${sich} ${sich === 1 ? 'Satz sitzt' : 'Sätze sitzen'} sicher</b><small>${l.length} gelernt · deine Fächer ansehen</small></span><span class="faecher" aria-hidden="true">${f.map((n, i) => `<i class="${i >= 3 ? 'gut' : ''}" data-h="${n ? Math.max(14, Math.round(n / mx * 100)) : 4}"></i>`).join('')}</span></button>`;
}
function schatzSheet() {
  const l = learnedIds(), sich = l.filter(sicher).length, wack = l.filter(id => fachVon(id) <= 2);
  const fach = i => { const ids = l.filter(id => fachVon(id) === i); return `<section class="fach${i >= 4 ? ' gut' : ''}"><div class="fach-kopf"><span class="fach-n">${i}</span><span><b>Fach ${i}</b><small>${FACH_TXT[i - 1]}</small></span><span class="fach-z">${ids.length}</span></div>${ids.length ? `<div class="list">${ids.map(id => listItem(byId(id))).join('')}</div>` : ''}</section>`; };
  openSheet(`<div class="schatz-kopf">${ico('schatz')}<h2>${l.length ? sich + ' von ' + l.length + ' sitzen sicher' : 'Noch leer'}</h2></div>${l.length ? '' : '<p class="mitte">Nach deiner ersten Lektion liegen hier deine Sätze.</p>'}
  <p class="muted mitte">Kannst du einen Satz, rutscht er ein Fach weiter. Bei „Nochmal“ geht er zurück in Fach 1. Sicher ist er ab Fach 4 und an 3 verschiedenen Tagen gekonnt.</p>
  ${wack.length ? `<button class="btn full gross mt8" data-act="wackel">${ico('lampe')}${wack.length} Wackelkandidaten üben</button>` : ''}
  ${[1, 2, 3, 4, 5, 6].map(fach).join('')}`, 'Schatzkiste');
}
function vEntdecken() {
  const K = (act, icon, farbe, t, sub) => `<button class="ek" data-act="${act}"><span class="ek-t"><b>${t}</b><small>${sub}</small></span><span class="ek-i ${farbe}">${ico(icon)}</span></button>`;
  const G = t => `<h3 class="ek-gruppe">${t}</h3>`;
  return `<h2 class="seitentitel">Entdecken</h2><p class="muted mt0">Extra-Übungen, wenn du Lust auf mehr hast. Dein Plan auf „Lernen“ reicht aber völlig.</p>
  ${G('Sprechen')}
  ${K('gespraech', 'chat', 'gruen', 'Gespräche üben', 'Ein Kollege fragt, du antwortest laut')}
  ${K('termin', 'uhr', 'orange', 'Termin-Training', 'Satz sagen, bevor die Uhr abläuft')}
  ${K('aussprache', 'mund', 'lila', 'Aussprache-Ecke', 'th, w und andere Stolpersteine')}
  ${G('Hören und festigen')}
  ${K('hoeren', 'kopfhoerer', 'gelb', 'Hören und nachsprechen', 'Auch abends zum Einschlafen')}
  ${K('muster', 'muster', 'gruen', 'Satzmuster', 'Ein Baustein wechselt, der Rest bleibt')}
  ${G('Deine eigenen Sätze')}
  ${K('zettel', 'stift', 'lila', 'Termin vorbereiten', 'Sätze für deinen nächsten Termin anlegen')}
  ${K('bibliothek', 'suche', 'orange', 'Alle Sätze', 'Suchen, anhören, nachschlagen')}
  <p class="mitte mt16"><a href="#hilfe">So funktioniert die Sprachwerkstatt</a></p>`;
}
function hoerenSheet() {
  openSheet(`<h2 class="mt16">Hören und nachsprechen</h2><div class="mt12">
    <button class="ek" data-act="hoer"><span class="ek-t"><b>Nachsprechen</b><small>Hören und sofort mitsprechen</small></span><span class="ek-i orange">${ico('kopfhoerer')}</span></button>
    <button class="ek" data-act="quiz"><span class="ek-t"><b>Hörquiz</b><small>10 Sätze hören und verstehen</small></span><span class="ek-i gruen">${ico('ohr')}</span></button>
    <button class="ek" data-act="nacht"><span class="ek-t"><b>Gute-Nacht-Runde</b><small>Abends nur zuhören</small></span><span class="ek-i lila">${ico('kopfhoerer')}</span></button></div>`, 'Hören');
}

function vNotfall() {
  const T = (act, icon, t, sub, cls = '') => `<button class="nk${cls}" data-act="${act}">${ico(icon)}<b>${t}</b><small>${sub}</small></button>`;
  return `<h2 class="seitentitel">Notfallkoffer</h2><p class="muted mt0">Gleich ein Termin oder mittendrin hakt es? Hier ist deine Hilfe.</p>
  <div class="nk-reihe">
    ${T('drill', 'boje', 'Training', '1 Minute', ' heiss')}
    ${T('atmen', 'atmen', 'Ruhig atmen', '1 Minute')}
    ${T('spick', 'zettel', 'Spickzettel', 'Zum Ablesen')}
  </div>
  <h3 class="ek-gruppe">Rettungssätze</h3>
  <div class="nf-grid">${NOTFALL.map((g, i) => `<button class="nf-k" data-act="nf-gruppe" data-g="${i}">${ico(g.ico)}<b>${esc(g.titel)}</b><small>${ico('hand')}${esc(g.zeichen)}</small></button>`).join('')}</div>
  <button class="schatz mt16" data-act="ohrwurm-sheet"><span class="schatz-k lila">${ico('mund')}</span><span class="schatz-t"><b>Ohrwurm</b><small>Die 5 wichtigsten Sätze im Takt mitsprechen</small></span><i class="chev"></i></button>`;
}
function nfGruppeSheet(i) {
  const g = NOTFALL[i];
  openSheet(`<div class="schatz-kopf">${ico(g.ico)}<h2>${esc(g.titel)}</h2></div><p class="zeichen mitte">${ico('hand')}Zeichen: ${esc(g.zeichen)}</p>${g.items.map(it => {
    const s = typeof it === 'string' ? byId(it) : null; const en = s ? enOf(s) : it.en, de = s ? fill(s.de) : it.de, laut = s ? fill(s.laut) : it.laut;
    return `<button class="nfb" data-say="${esc(en)}" data-slow="1"><span><b lang="en">${esc(en)}</b><small class="muted">${esc(de)}</small><span class="laut"><b>SO KLINGT ES</b><span>${esc(laut)}</span></span></span><span class="pp">${ico('play')}</span></button>`;
  }).join('')}<p class="muted mitte">Antippen spielt den Satz langsam vor.</p>`, 'Rettungssätze');
}
function ohrwurmSheet() {
  openSheet(`<div class="schatz-kopf">${ico('mund')}<h2>Ohrwurm</h2></div><p class="muted mitte">Zweimal: erst langsam, dann normal. Sprich mit.</p>
  <div class="ow-text" lang="en">${OHRWURM.map(id => `<p class="ow-zeile" data-ow="${id}">${esc(enOf(byId(id)))}</p>`).join('')}</div>
  <button class="btn sec full mt8" data-act="ohrwurm-text">Text für Suno kopieren</button>`, 'Ohrwurm');
  setAktion(`<button class="btn full gross" data-act="ohrwurm">${ico('play')}Mitsprechen</button>`);
}

function pilotWoche() { if (!S.start) return 0; return Math.min(PILOT_WOCHEN, Math.floor(diffDays(S.start, today()) / 7) + 1); }
function vStand() {
  const seenN = learnedIds().length, sichN = learnedIds().filter(sicher).length;
  const w = pilotWoche(), doneN = LEKTIONEN.filter(l => lDone(l.id)).length;
  const wk = S.weekly.find(x => x.w === w);
  const diary = S.diary.slice().sort((a, b) => a.d < b.d ? -1 : 1);
  const avg = l => l.length ? (l.reduce((a, b) => a + b.stress, 0) / l.length).toFixed(1).replace('.', ',') : 'keine Angabe';
  const speicher = DB ? 'Gespeichert in deinem Claude-Bereich. Du kannst auf jedem Gerät weitermachen.' : 'Gespeichert nur in diesem Browser auf diesem Gerät. Nichts geht an uns. Mach ab und zu eine Sicherung.';
  const wks = S.weekly.slice().sort((a, b) => a.w - b.w);
  const abzN = Object.keys(S.abz).length;
  return `<h2 class="seitentitel">Mein Stand</h2>
  <div class="stats">
    <button class="stat" data-act="liste-gelernt"><b>${seenN}</b><small>Sätze gelernt</small></button>
    <button class="stat" data-act="schatz"><b>${sichN}</b><small>sitzen sicher</small></button>
    <button class="stat" data-act="tage"><b>${serie()}</b><small>${serie() === 1 ? 'Tag' : 'Tage'} in Folge</small></button>
  </div>
  <p class="muted mitte mt0">${S.start ? `Testpilot Woche ${w} von ${PILOT_WOCHEN} · ${doneN} von ${LEKTIONEN.length} Lektionen` : 'Der Testpilot startet mit deiner ersten Lektion.'}</p>
  ${S.start && !wk ? `<section class="card gruen"><h3>Wochen-Check</h3><p>Wie sicher fühlst du dich gerade beim Englischsprechen?</p><div class="scale" data-scale="weekly">${Array.from({ length: 10 }, (_, i) => `<button data-v="${i + 1}" aria-pressed="false">${i + 1}</button>`).join('')}</div><small class="muted">1 = gar nicht · 10 = ganz sicher</small></section>` : ''}
  <button class="schatz" data-act="ziel"><span class="schatz-k gruen">${ico('ziel')}</span><span class="schatz-t"><b>${S.ziel.t ? esc(S.ziel.t) : 'Wofür übst du?'}</b><small>${S.ziel.t ? (S.ziel.d ? 'bis ' + deDate(S.ziel.d) + ' · ändern' : 'ändern') : 'Ziel mit Datum festlegen, zum Beispiel ein Kick-off'}</small></span><i class="chev"></i></button>
  <section class="card"><div class="row"><h3>Englischtermine</h3><button class="btn" data-act="termin-neu">${ico('plus')}Eintragen</button></div>
  ${diary.length ? `<div class="chart">${diary.slice(-14).map(x => `<button class="${x.art === 'spontan' ? '' : 'vorb'}" data-h="${x.stress * 10}" data-entry="${esc(x.id)}" aria-label="${deDate(x.d)}: Stress ${x.stress}"></button>`).join('')}</div>
  <div class="chart-x">${diary.slice(-14).map(x => `<span>${esc(deDate(x.d).slice(0, -5))}</span>`).join('')}</div>
  <div class="legend"><span><i class="lg-g"></i>vorbereitet oder Chat</span><span><i class="lg-k"></i>spontan</span></div>
  <p>Stress im Schnitt: erste 3 Termine ${avg(diary.slice(0, 3))}, letzte 3 Termine ${avg(diary.slice(-3))}</p>` : '<p class="muted">Nach jedem englischen Termin kurz eintragen, wie hoch der Stress war. So siehst du, ob es besser wird.</p>'}</section>
  ${wks.length ? `<section class="card"><h3>Sicherheit pro Woche</h3><div class="chart klein">${wks.map(x => `<button class="vorb" data-h="${x.v * 10}" data-week="${x.w}" aria-label="Woche ${x.w}: ${x.v}"></button>`).join('')}</div><div class="chart-x">${wks.map(x => `<span>W${x.w}</span>`).join('')}</div></section>` : ''}
  <section class="card"><h3>Abzeichen <small class="muted">${abzN} von 8</small></h3>
  <div class="orden">${ABZEICHEN.map((a, i) => `<button class="orden-k${S.abz[i + 1] ? ' hat' : ''}" data-et="${i + 1}"><span class="orden-i">${S.abz[i + 1] ? ico('orden') : i + 1}</span><span>${esc(a)}</span></button>`).join('')}</div></section>
  <details class="faq karte"><summary>${ico('uhr')}Tägliche Erinnerung${S.erin ? ' · ' + (+S.erin) + ' Uhr' : ''}</summary><div>${erinKarte(false, true)}</div></details>
  <details class="faq karte"><summary>${ico('zettel')}Bericht und Sicherung</summary><div><p class="muted">${esc(speicher)}</p>
  <div class="row"><button class="btn" data-act="bericht">Pilotbericht</button><button class="btn sec" data-act="sicherung">Sicherung</button></div></div></details>
  ${feedbackKarte()}`;
}
function tageSheet() {
  const last28 = Array.from({ length: 28 }, (_, i) => addDays(today(), i - 27));
  openSheet(`<div class="schatz-kopf">${ico('flamme')}<h2>${serie()} ${serie() === 1 ? 'Tag' : 'Tage'} in Folge</h2></div>
  <p class="muted mitte">${S.days.length} Übungstage seit ${S.start ? deDate(S.start) : 'heute'}</p>
  <div class="tage" aria-label="Übungstage der letzten 4 Wochen">${last28.map(d => `<i class="${S.days.includes(d) ? 'an' : ''}" title="${deDate(d)}"></i>`).join('')}</div>
  <small class="muted">Letzte 4 Wochen. Grün = geübt.</small>
  <p class="mt16">Pro Woche hast du ${RUHETAGE} Ruhetage. An diesen Tagen reißt deine Serie nicht.${S.start ? ' Diese Woche noch frei: ' + ruheFrei() + '.' : ''}</p>`, 'Übungstage');
}
function erinKarte(kurz, innen) {
  const z = ['07', '08', '12', '18', '20'];
  const knoepfe = `<div class="zeiten">${z.map(h => `<a class="btn ${S.erin === h ? '' : 'sec'}" href="erinnerung-${h}.ics" data-erin="${h}">${+h} Uhr</a>`).join('')}</div>`;
  if (kurz) return `<section class="card gruen mt16"><h3>Morgen wieder?</h3><p>Lass dich jeden Tag erinnern. Tipp auf eine Uhrzeit, dann „Hinzufügen“.</p>${knoepfe}</section>`;
  if (innen) return `<p>${S.erin ? `Eingerichtet für ${+S.erin} Uhr. Ändern? Neue Zeit wählen und den alten Termin im Kalender löschen.` : 'Dein Handy erinnert dich jeden Tag. Tipp auf eine Uhrzeit, dann „Hinzufügen“.'}</p>${knoepfe}<p class="muted mt8">Ohne Anmeldung, ohne Cookies. Abstellen: Termin im Kalender löschen.</p>`;
  return `<section class="card"><h3>Tägliche Erinnerung</h3><p>${S.erin ? `Eingerichtet für ${+S.erin} Uhr. Ändern? Neue Zeit wählen und den alten Termin im Kalender löschen.` : 'Dein Handy erinnert dich jeden Tag. Tipp auf eine Uhrzeit, dann „Hinzufügen“.'}</p>${knoepfe}
  <p class="muted mt8">Ohne Anmeldung, ohne Cookies. Es ist ein normaler Kalendertermin, der sich täglich wiederholt. Abstellen: Termin im Kalender löschen.</p></section>`;
}
function feedbackKarte() {
  return `<section class="card gruen"><h3>Sag uns, wie es läuft</h3><p>Die Sprachwerkstatt ist ein Testpilot. Jede Rückmeldung macht sie besser. Was hilft dir, was fehlt, wo hakt es?</p>
  <a class="btn full fb" href="${feedbackLink(true)}">Feedback schreiben</a>
  <p class="muted mb0 mt8">Öffnet dein E-Mail-Programm, dein Pilotbericht ist schon drin. Bitte keine Diagnosen oder Gesundheitsangaben hineinschreiben. Adresse: ${FEEDBACK_MAIL}</p></section>`;
}

function vHilfe() {
  const rl = Object.keys(ROLES).map(k => `<span class="bs ${k}">${esc(ROLES[k].de)}<u>${esc(ROLES[k].long)}</u></span>`).join(' ');
  const src = (t, u) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`;
  const faq = (q, a) => `<details class="faq"><summary>${q}</summary><div>${a}</div></details>`;
  return `<h2 class="seitentitel">Hilfe</h2>
  <section class="card"><h3>So geht's</h3><ol class="liste mt8">
   <li><b>Dein Plan für heute.</b> Auf „Lernen“ steht jeden Tag dein Plan: Aufwärmen, neue Lektion, später der Kurz-Check und einmal pro Woche das Termin-Training. Du tippst nur auf den großen Knopf, die App führt dich zum nächsten Schritt. Jede Lektion hat zwei Sätze und etwa zwölf kurze Übungen.</li>
   <li><b>Unten auf „Weiter“.</b> Der Knopf unten führt dich zum nächsten Schritt. Hast du richtig getippt, geht es nach dem Vorlesen von selbst weiter. Weitere Hilfen wie Takt und Klang findest du hinter „Mehr“.</li>
   <li><b>Erst aufwärmen.</b> Der Plan beginnt mit dem Aufwärmen: 8 Sätze aus deinen bisherigen Lektionen, gemischt, etwa 5 Minuten. So vergisst du Lektion 1 nicht, während du Lektion 5 lernst.</li>
   <li><b>Deine Lektionen.</b> Unter dem Plan stehen vier runde Knöpfe. Haken heißt geschafft, das Dreieck startet die nächste Lektion. Über „Alle Lektionen“ kommst du zu jeder anderen.</li>
   <li><b>Schatzkiste.</b> Sie zeigt, wie viele Sätze sicher sitzen. Tipp sie an, dann siehst du deine Fächer.</li>
   <li><b>Entdecken und Notfall.</b> Unter Entdecken liegen Extra-Übungen. Der Notfallkoffer hilft kurz vor oder mitten im Termin.</li>
   <li><b>Entdecken.</b> Dort findest du Gespräche, Hörquiz, Aussprache-Ecke und deinen Sprechzettel für Termine.</li></ol></section>
  <section class="card"><h3>Für wen ist die Sprachwerkstatt?</h3><p>Für Erwachsene mit Legasthenie oder Dysgrammatismus, die Englisch im Beruf sprechen müssen. Und für alle, bei denen Vokabelpauken nie hängen geblieben ist. Keine weitere Vokabel-App: Du lernst ganze Sätze über Hören und Sprechen, Schritt für Schritt.</p></section>
  ${WEB ? `<section class="card"><h3>Als App auf dein Handy</h3><p><b>iPhone:</b> In Safari unten auf Teilen tippen, dann „Zum Home-Bildschirm“.<br><b>Android:</b> In Chrome oben rechts auf die drei Punkte, dann „App installieren“.</p></section>` : ''}
  <section class="card"><h3>Die Farben</h3><p>Jeder Baustein hat immer dieselbe Farbe. So siehst du, wie ein Satz gebaut ist, ohne eine Regel zu lernen. Die Wortart unter den Bausteinen kannst du unter „Aa“ einblenden.</p><div class="satz mitrollen">${rl}</div></section>
  <h3 class="zw">Die Übungen</h3>
  ${faq('Neuer Satz', 'Du hörst den Satz, siehst ihn in farbigen Bausteinen, liest die deutsche Bedeutung und die Aussprachehilfe „So klingt es“.')}
  ${faq('Nachsprechen', 'Erst hörst du das Vorbild. Dann tippst du auf „Sprechen“ und sagst den Satz laut. Danach hörst du deine Stimme und gleich danach das Vorbild. So merkst du selbst, wo es noch anders klingt. Die Aufnahme bleibt auf deinem Gerät und wird nicht gespeichert.')}
  ${faq('Bis es sitzt', 'Tippst du „Nochmal“ oder „Fast“, kommt der Satz in derselben Runde wieder, bis du ihn einmal gekonnt hast. Als sicher gilt ein Satz erst, wenn du ihn an drei verschiedenen Tagen gekonnt hast. Die Forschung nennt das Successive Relearning.')}
  ${faq('Kritzeln', 'Zu jedem neuen Satz kritzelst du mit dem Finger ein kleines Bild. Später siehst du beim Abrufen dein Bild statt des deutschen Satzes. Das heißt weniger Lesen. Zeichnen hilft dem Gedächtnis, zumindest bei Wörtern ist das gut belegt.')}
  ${faq('Kurz-Check', 'Eine Stunde nach der Lektion steht der Kurz-Check in deinem Plan: die Sätze von vorhin noch einmal aus dem Kopf. Ein zusätzlicher Abruf am selben Tag hilft beim Behalten.')}
  ${faq('Ausblenden', 'Du sprichst den Satz, dann verschwindet ein Baustein. Du sprichst ihn wieder ganz, auch die Lücke. Am Ende sagst du ihn ohne Vorlage. Bei jeder Runde musst du weniger lesen. So lernen Schauspieler ihre Texte.')}
  ${faq('Takt', 'Der Knopf „Takt“ klopft den Satz vor: laute Klicks für die betonten Wörter, leise für die kleinen. Klopf mit, dann sprich. Englisch lebt vom Rhythmus.')}
  ${faq('Tausch den Teil', 'Ein Baustein wechselt, du sagst den neuen Satz laut. Danach hörst du das Vorbild. So lernst du einen Satzbau für viele Fälle.')}
  ${faq('Handzeichen', 'Jede Gruppe im Notfallkoffer hat ein kleines Zeichen, zum Beispiel Hand hinters Ohr für „Can you say that again?“. Übst du Zeichen und Satz zusammen, hilft das Zeichen im Termin beim Erinnern. Im Notfall-Training kommt manchmal nur das Zeichen.')}
  ${faq('Mission heute', 'Jeden Tag ein Satz, den du einmal im echten Leben sagst. Am nächsten Tag fragt die App, ob es geklappt hat.')}
  ${faq('Gute-Nacht-Runde', 'Abends ein paar Minuten nur zuhören. Schlaf festigt, was du kurz davor wiederholt hast.')}
  ${faq('Ohrwurm', 'Die wichtigsten Rettungssätze im Takt zum Mitsprechen. Mit „Text für Suno“ kannst du daraus einen eigenen Song machen.')}
  ${faq('Sag es auf Englisch', 'Hier deckst du erst auf, wenn du den Satz laut versucht hast. Abrufen aus dem Kopf ist das, was einen Satz wirklich festigt. Auch ein falscher Versuch hilft.')}
  ${faq('Aufwärmen', 'Jeden Tag zuerst: 8 Sätze aus allen bisherigen Lektionen, bunt gemischt. Erst kommen die fälligen Sätze und deine Stolpersätze, dann die, die du am längsten nicht mehr hattest. Du hörst die Situation auf Deutsch, sagst den Satz laut auf Englisch und deckst dann auf. Danach tippst du „Sitzt“ oder „Nochmal“. Gemischt abrufen ist anstrengender als eine Lektion wiederholen, bleibt aber viel länger hängen.')}
  ${faq('Bausteine bauen', 'Wackelige Sätze (Fach 1 und 2) musst du nicht aus dem Nichts sagen. Du siehst den deutschen Satz und tippst die englischen Bausteine der Reihe nach an. So übst du genau das Schwerste: welches Wort als Nächstes kommt. Sitzt ein Satz fester, holst du ihn frei aus dem Kopf. Unter „Aa“ kannst du das Bauen abschalten.')}
  ${faq('Warum heute keine neue Lektion?', 'Wackeln 6 oder mehr Sätze, macht der Plan eine Pause bei neuen Lektionen. Erst festigen, dann Neues. Sonst schiebst du immer mehr halb gelernte Sätze vor dir her. Über „Alle Lektionen“ kannst du trotzdem jederzeit eine Lektion wählen.')}
  ${faq('Schatzkiste und Fächer', 'Die Schatzkiste zeigt, wie viele Sätze sicher sitzen. Tippst du sie an, siehst du alle 6 Fächer mit ihren Sätzen. Fach 1 und 2 sind deine Wackelkandidaten, die kannst du dort gezielt üben. Sicher ist ein Satz ab Fach 4, wenn du ihn an drei verschiedenen Tagen gekonnt hast.')}
  ${faq('Termin-Training', 'Die Situation wird dir vorgelesen, dann läuft die Uhr. Sag den Satz laut, bevor sie abläuft. Du startest mit 6 Sekunden. Hast du 80 Prozent sofort parat, wird es eine Sekunde weniger, bis 3 Sekunden. Klappt weniger als die Hälfte, bekommst du wieder mehr Zeit. Erst sicher, dann schnell. Einmal pro Woche reicht, danach hilft ein kurzes Gespräch.')}
  ${faq('Vorlesen und Anfang', 'Beim Abrufen liest die App die Situation und den deutschen Satz vor, damit du nicht erst entziffern musst. Unter „Aa“ stellst du ein, ob das automatisch oder nur auf Knopfdruck passiert. Hängst du fest, zeigt „Anfang“ den ersten Baustein und spricht ihn langsam vor. Erst selbst versuchen, dann Hilfe.')}
  ${faq('Notfall-Training', 'Ein Kollege spricht schnell oder du sollst sofort etwas sagen. Du hast vier Sekunden für einen Rettungssatz, laut. Danach siehst du passende Sätze. Eine Minute am Tag reicht.')}
  ${faq('Ohne Mikro', 'Du sitzt im Zug oder im Büro und kannst nicht laut sprechen? Tipp beim Nachsprechen auf „Ohne Mikro“. Dann hörst du zu und sprichst in Gedanken mit. Laut sprechen bleibt aber das, was am meisten hilft.')}
  ${faq('Deutsch ausblenden', 'Unter „Aa“ kannst du die deutsche Übersetzung bei neuen Sätzen ausblenden. Dann musst du dich an die Bedeutung erinnern. Antippen zeigt sie kurz wieder.')}
  ${faq('Den Tag entlasten', 'Leg vor und nach dem Englischtermin etwas Leichtes in den Kalender. Wer anstrengende und leichte Aufgaben abwechselt, hat weniger Stress. Das rät auch der Bundesverband Legasthenie.')}
  ${faq('Klang', 'Der Knopf „Klang“ zeigt dir, wie der Satz für deutsche Ohren klingt, und einen kurzen Aussprachetipp. Noch mal tippen blendet es wieder aus.')}
  ${faq('Tipp (Glühbirne)', 'Hängst du fest, tipp auf die Glühbirne. Sie streicht eine falsche Antwort, legt den nächsten Baustein oder zeigt den richtigen. Das ist kein Mogeln, sondern Lernen.')}
  ${faq('Hören und verstehen', 'Du hörst einen Satz und wählst, was er auf Deutsch heißt. Ganz ohne Lesen des englischen Textes.')}
  ${faq('Hören und finden', 'Du hörst einen Satz und wählst, welcher geschriebene Satz dazu passt. Das verbindet Klang und Schriftbild, genau die Stelle, an der Legasthenie es schwer macht.')}
  ${faq('Legen', 'Du tippst die Bausteine in die richtige Reihenfolge. Die Hand lernt mit.')}
  ${faq('Lücke füllen', 'Ein Baustein fehlt. Du wählst den passenden aus. So lernst du, welcher Baustein an welche Stelle gehört.')}
  ${faq('Muster und Farb-Check', 'Bei Dysgrammatismus erkennt das Gehirn Satzregeln schlechter von allein. In der Sprachtherapie hilft die „Kontextoptimierung“: dasselbe Muster oft hören, nur ein Teil wechselt, dann kurz darüber nachdenken.')}
  ${faq('Aus dem Kopf abrufen', 'Du liest den deutschen Satz, sagst ihn laut auf Englisch und deckst erst dann auf. Wer aus dem Kopf abruft, behält viel länger als jemand, der nur liest.')}
  <h3 class="zw">Fragen</h3>
  ${faq('Ich höre nichts', 'Auf dem iPhone: Stell den Schalter an der Seite auf laut und dreh die Lautstärke hoch. Die Sätze sind als Tonaufnahmen gespeichert und sollten überall spielen. Hilft das nicht, schreib uns an ' + FEEDBACK_MAIL + '.')}
  ${faq('Was ist die Lautschrift?', '„SO KLINGT ES“ zeigt den Satz so, wie ein Deutscher ihn lesen würde. Das ist eine Krücke, kein Ersatz fürs Anhören. „dh“ und „th“ heißen: Zungenspitze kurz zwischen die Zähne. In den Einstellungen (Aa) kannst du sie ausblenden.')}
  ${faq('Warum diese Schrift und so viel Abstand?', 'Die Schrift Atkinson Hyperlegible ist für gute Lesbarkeit gebaut. Wichtiger als die Schrift sind Abstände zwischen Buchstaben, Wörtern und Zeilen. Unter „Aa“ stellst du größere Schrift und weite Abstände ein.')}
  ${faq('Was sind Stolpersätze?', 'Sätze, bei denen du „Nochmal“ gewählt hast. Sie kommen beim Aufwärmen bevorzugt dran, bis du sie wieder kannst. In der Schatzkiste übst du sie gezielt als Wackelkandidaten.')}
  ${faq('Was sind Ruhetage?', 'Pro Woche darfst du zwei Tage auslassen, ohne dass deine Serie reißt. Lernen soll nicht stressen.')}
  ${faq('Wie werde ich ans Üben erinnert?', 'Unter Mein Stand, Tägliche Erinnerung, wählst du eine Uhrzeit. Dein Handy legt dann einen Kalendertermin an, der sich jeden Tag wiederholt und dich mit einem Hinweis erinnert. Dafür brauchst du kein Konto und keine Cookies. Abstellen: den Termin im Kalender löschen.')}
  ${faq('Wo liegen meine Daten?', WEB ? 'Nur in diesem Browser auf deinem Gerät. Es gibt kein Konto, nichts geht an uns. Unter Mein Stand, Sicherung, kannst du alles kopieren und wieder einspielen.' : 'Wenn du in Claude angemeldet bist, in deinem privaten Bereich dieser Seite. Den sieht niemand sonst. Sonst nur in diesem Browser.')}
  ${WEB ? faq('Was passiert bei „Sprich und prüfe“?', 'Dafür nutzt die Sprachwerkstatt die Spracherkennung deines Browsers. Je nach Gerät schickt dein Browser deine Stimme dafür an Apple oder Google. Das passiert nur, wenn du die Funktion antippst und einmal zustimmst. Ausschalten kannst du es jederzeit in den Einstellungen.') : ''}
  ${faq('Darf ich Firmeninhalte eintragen?', 'Lieber nicht. Schreib in Notizen und eigene Sätze nur allgemeine Dinge, keine Namen, Zahlen oder internen Themen. Auch der Ratgeber des Bundesverbands Legasthenie warnt davor, sensible Daten in KI-Werkzeuge einzugeben, solange der Datenschutz nicht geklärt ist.')}
  ${faq('Warum genau so üben?', 'Kurz und jeden Tag, mit Wiederholungen in wachsenden Abständen, und mit Hören, Sprechen und Sehen zugleich. Genau das empfiehlt der Ratgeber des Bundesverbands Legasthenie für Erwachsene (Seite 38). Die Sprachwerkstatt überträgt es aufs Englischsprechen.')}
  ${faq('Ersetzt das eine Lerntherapie?', 'Nein. Die Sprachwerkstatt ist ein Übungswerkzeug und ein Testpilot. Beratung für Erwachsene mit Legasthenie gibt es beim Bundesverband Legasthenie und Dyskalkulie (bvl-legasthenie.de).')}
  <section class="card lila"><h3>Hilfe außerhalb der App</h3><p>Der Bundesverband Legasthenie und Dyskalkulie berät Erwachsene, auch zum Beruf.</p><ul class="hilfeliste">
   <li><a href="tel:+4915792517046">Beratungstelefon 01579 2517046</a><br><small class="muted">Di 10 bis 12 und 18 bis 20 Uhr, Mi 10 bis 12 Uhr</small></li>
   <li><a href="mailto:erwachsene@bvl-legasthenie.de">erwachsene@bvl-legasthenie.de</a></li>
   <li><a href="https://www.bvl-legasthenie.de/veranstaltungen-kursangebote.html" target="_blank" rel="noopener">Online-Austausch für Erwachsene, viermal im Jahr</a></li>
   <li><a href="https://www.bvl-legasthenie.de/images/ratgeber/Erwachsene_Leg_Dysk.pdf" target="_blank" rel="noopener">Ratgeber für Erwachsene (PDF, kostenlos)</a></li>
  </ul></section>
  <section class="card src"><h3>Quellen</h3><ul>
   ${src('International Dyslexia Association: Multisensory Structured Language Teaching', 'https://ak.dyslexiaida.org/wp-content/uploads/sites/35/2016/10/Multisensory_Structured_Language_Teaching_Fact_Sheet_11-03-08.pdf')}
   ${src('Nijakowska: Mehrsinnig strukturiertes Fremdsprachenlernen bei Legasthenie', 'https://doi.org/10.1007/978-3-319-00044-2_14')}
   ${src('Gerlach: Englisch lernen trotz LRS (Fachtag 2017)', 'https://www.lerntherapie-fil.de/fileadmin/user_upload/Fachtagungen/Fachtagung_2017/Fachtag2017_Gerlach.pdf')}
   ${src('Riehemann/Motsch: Kontextoptimierung bei grammatischen Störungen', 'https://kups.ub.uni-koeln.de/3152/')}
   ${src('Thornbury: Learning language in chunks (Cambridge, 2019)', 'https://www.cambridge.org/gb/files/3815/6941/9472/CambridgePapersInELT_Chunks_2019_ONLINE.pdf')}
   ${src('Latimier u. a.: Meta-Analyse zum Abrufen mit Abständen (2021)', 'https://link.springer.com/10.1007/s10648-020-09572-8')}
   ${src('Studie: Shadowing und Sprechangst', 'https://jurnal.unissula.ac.id/index.php/elitation/article/view/48145')}
   ${src('Dyslexia Scotland: Legasthenie-freundliche Textgestaltung', 'https://dyslexiascotland.org.uk/dyslexia-friendly-typed-formats')}
   ${src('Bundesverband Legasthenie und Dyskalkulie', 'https://www.bvl-legasthenie.de')}
   ${src('BVL: Legasthenie und Dyskalkulie im Erwachsenenalter (Ratgeber, S. 37 und 38)', 'https://www.bvl-legasthenie.de/images/ratgeber/Erwachsene_Leg_Dysk.pdf')}
   <li>Tonaufnahmen erzeugt mit Piper, Stimme aus dem Sprachkorpus LibriTTS (CC BY 4.0)</li>
  </ul></section>
  ${feedbackKarte()}`;
}

/* ---------- Blatt (Vollbild) mit fester Weiter-Leiste ---------- */
const sheet = $('#sheet');
function openSheet(html, title, kopf) {
  sheet.innerHTML = `<div class="bar2"><button class="iconbtn" data-act="zu" aria-label="Schließen">${ico('x')}</button>${kopf || `<b class="bar2-t">${esc(title || '')}</b>`}</div><div class="wrap" id="sb">${html}</div><div class="aktion" id="ak" hidden></div>`;
  sheet.hidden = false; document.body.classList.add('zu'); sheet.scrollTop = 0;
  dyn(sheet);
}
function setSheet(html, aktion) {
  const sb = $('#sb', sheet); sb.innerHTML = html; sheet.scrollTop = 0; sb.classList.remove('rein'); void sb.offsetWidth; sb.classList.add('rein');
  const ak = $('#ak', sheet); if (aktion) { ak.innerHTML = aktion; ak.hidden = false; } else { ak.innerHTML = ''; ak.hidden = true; }
  dyn(sheet);
}
function setAktion(html) { const ak = $('#ak', sheet); if (!ak) return; ak.innerHTML = html; ak.hidden = !html; dyn(ak); }
function closeSheet() { sheet.classList.remove('nachtmodus'); aufnahmeStopp(); micAus(); N = null; L = null; R = null; G = null; D = null; Q = null; T = null; clearTimeout(terminT); stopSpeak(); hoerStop = true; atemStop = true; if (curDict) { try { DICT.stop(); } catch (e) { } } sheet.hidden = true; sheet.innerHTML = ''; document.body.classList.remove('zu'); render(); }
const weiterBtn = (txt = 'Weiter', an = true) => `<button class="btn full gross" data-act="weiter"${an ? '' : ' disabled'}>${txt}</button>`;

/* ---------- Satzkarte, Etappe, Listen ---------- */
function musterHtml(s) {
  const mu = s.muster;
  return `<div class="list">${mu.vars.map((v, i) => { const alt = { ...s, c: s.c.map((x, j) => j === mu.slot ? [v, x[1]] : x) }; return `<div class="item"><span>${satzHtml(alt, { hl: mu.slot, klein: true })}<small class="muted">${esc(mu.de[i] || '')}</small></span><button class="pp" data-say="${esc(enOf(alt))}" aria-label="Anhören">${ico('play')}</button></div>`; }).join('')}</div>`;
}
function satzKarte(id) {
  const s = byId(id); if (!s) return;
  const c = card(id);
  openSheet(`<p class="muted mt12">${s.e ? 'Etappe ' + s.e + ' · ' + esc(ETAPPEN[s.e - 1].title) : 'Mein Sprechzettel'}</p>
   ${satzHtml(s)}<p class="de">${esc(fill(s.de))}</p>${lautHtml(s)}${s.tip ? `<div class="tip">${esc(s.tip)}</div>` : ''}
   ${playBtns(enOf(s))}
   ${DICT ? `<button class="btn ghost full" data-act="pruef" data-id="${esc(id)}">${ico('mic')}Sprich und prüfe</button><div id="pruef"></div>` : ''}
   ${s.muster ? `<h3 class="zw">Satzmuster</h3>${musterHtml(s)}` : ''}
   <p class="muted">${c && c.seen ? `Gelernt. Stufe ${c.box} von 6. Wieder dran am ${deDate(c.due)}.` : 'Noch nicht gelernt.'}</p>
   ${!s.e ? `<div class="row"><button class="btn" data-act="lern-einen" data-id="${esc(id)}">Jetzt üben</button><button class="btn ghost" data-act="own-del" data-id="${esc(id)}">Löschen</button></div>` : ''}`, 'Satz');
}
function listItem(s) {
  const c = card(s.id), b = !c || !c.seen ? '<span class="badge">neu</span>' : (c.box >= 4 ? '<span class="badge g">sicher</span>' : '<span class="badge">lernt</span>');
  return `<div class="item"><button class="pp" data-say="${esc(enOf(s))}" aria-label="Anhören">${ico('play')}</button><button class="item-t" data-satz="${esc(s.id)}"><b lang="en">${esc(enOf(s))}</b><small class="muted">${esc(fill(s.de))}</small></button>${b}</div>`;
}
function etappeSheet(n) {
  const et = ETAPPEN[n - 1], ls = LEKTIONEN.filter(l => l.e === n), dn = ls.filter(l => lDone(l.id)).length, next = nextLektion();
  openSheet(`<div class="lvl-head"><span class="lvl-badge" data-l="${(n - 1) % 8}">${n}</span><div><h2>${esc(et.title)}</h2><p class="muted">${esc(et.sub)} · ${dn} von ${ls.length} geschafft${S.abz[n] ? ' · ' + esc(ABZEICHEN[n - 1]) : ''}</p></div></div>
  <button class="btn sec full mt8" data-act="hoer-et" data-n="${n}">${ico('kopfhoerer')}Alle Sätze nachsprechen</button>
  <ol class="pfad">${ls.map(l => { const ok = lDone(l.id), jetzt = next && next.id === l.id;
    return `<li class="${ok ? 'ok' : ''}${jetzt ? ' jetzt' : ''}"><span class="pf-n">${ok ? ico('check') : l.n}</span><button class="pf-karte" data-act="lektion" data-l="${l.id}"><b>${esc(l.t)}</b><small>${esc(SIT[l.n - 1] || '')}</small><span class="pf-en" lang="en">„${esc(enOf(byId(l.s[0])))}“</span><span class="pf-chips"><span class="chip">6 Min.</span>${jetzt ? '<span class="chip gruen">als Nächstes</span>' : ok ? '<span class="chip gruen">geschafft</span>' : ''}</span></button></li>`; }).join('')}</ol>`, 'Etappe ' + n);
}

/* ---------- Lektion: abwechselnde Übungen ---------- */
let L = null;
const TYP = {
  neu: ['ohr', 'Hören'], sprechen: ['mic', 'Nachsprechen'], quiz: ['ohr', 'Was heißt das?'], finden: ['ohr', 'Welcher Satz?'],
  legen: ['muster', 'Satz legen'], luecke: ['stift', 'Was fehlt?'], muster: ['muster', 'Ein Teil wechselt'], farbe: ['frage', 'Wo ist'], abrufen: ['frage', 'Sag es auf Englisch'], warm: ['flamme', 'Von gestern: sag es auf Englisch'], nochmal: ['karten', 'Noch einmal, bis es sitzt'], kritzeln: ['stift', 'Kritzel ein Bild dazu'], ausblenden: ['mic', 'Ausblenden: sag den Satz'], mtausch: ['muster', 'Tausch den Teil und sag es']
};
const nurFloskeln = s => s.c.every(x => x[1] === 'f');
function andere(s, n) { const pool = SENT.filter(x => x.id !== s.id && x.e === s.e).concat(shuffle(SENT.filter(x => x.e !== s.e))); return shuffle(pool.slice(0, 7)).slice(0, n); }
function bauSchritte(ids) {
  const st = [];
  if (ids.length === 2) {
    const [a, b] = ids, A = byId(a), B = byId(b);
    st.push({ t: 'neu', id: a }, { t: 'sprechen', id: a }, { t: 'kritzeln', id: a }, { t: 'neu', id: b }, { t: 'sprechen', id: b }, { t: 'kritzeln', id: b }, { t: 'quiz', id: a }, { t: 'legen', id: a });
    st.push(nurFloskeln(B) ? { t: 'finden', id: b } : { t: 'luecke', id: b }, { t: 'ausblenden', id: a });
    const mu = A.muster ? a : (B.muster ? b : null);
    st.push(mu ? { t: 'muster', id: mu } : { t: 'farbe', id: nurFloskeln(B) ? a : b });
    st.push({ t: 'ausblenden', id: b }, { t: 'abrufen', id: a }, { t: 'abrufen', id: b });
  } else {
    for (const id of ids) { const s = byId(id); st.push({ t: 'neu', id }, { t: 'sprechen', id }, { t: 'legen', id }); if (!nurFloskeln(s)) st.push({ t: 'luecke', id }); st.push({ t: 'abrufen', id }); }
  }
  return st;
}
function lektionStart(lk, ids) {
  ids = (ids || lk.s).filter(id => byId(id)); if (!ids.length) return;
  if (!S.start) S.start = today();
  markDay(); save();
  const warm = lk && S.aufw.d !== today() ? dueIds().filter(id => !ids.includes(id)).slice(0, 4) : [];
  L = { lk, ids, st: warm.map(id => ({ t: 'abrufen', id, warm: 1 })).concat(bauSchritte(ids)), i: 0, ok: false, fehler: 0, sub: null, laut: 0 };
  openSheet('', '', `<div class="fort"><div class="bar grau"><i id="fort-i"></i></div><small id="fort-t"></small></div>`);
  lRender();
}
function lFort() { const p = L.i / L.st.length * 100, i = $('#fort-i', sheet), t = $('#fort-t', sheet); if (i) i.style.width = p + '%'; if (t) t.textContent = `${L.i + 1}/${L.st.length}`; }
let MIC = null, REC = null; const BLOBS = {};
async function micStream() { if (MIC && MIC.active) return MIC; MIC = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); return MIC; }
function micAus() { if (MIC) { try { MIC.getTracks().forEach(t => t.stop()); } catch (e) { } MIC = null; } }
function aufnehmen(maxMs) {
  return new Promise(async res => {
    let st, mr; const chunks = [];
    try { st = await micStream(); mr = new MediaRecorder(st); } catch (e) { res(null); return; }
    mr.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    mr.onstop = () => { if (REC) clearTimeout(REC.t); REC = null; if (!chunks.length) { res(null); return; } const bl = new Blob(chunks, { type: mr.mimeType || 'audio/mp4' }), u = URL.createObjectURL(bl); BLOBS[u] = bl; res(u); };
    REC = { mr, t: setTimeout(() => { if (mr.state === 'recording') mr.stop(); }, maxMs) };
    try { mr.start(); } catch (e) { REC = null; res(null); }
  });
}
function aufnahmeStopp() { if (REC && REC.mr.state === 'recording') REC.mr.stop(); }
const sprechDauer = en => Math.min(15000, 4500 + en.split(' ').length * 900);
const pause = ms => new Promise(r => setTimeout(r, ms));
const leiseKnopf = () => `<button class="rund" data-act="leise" aria-pressed="${LEISE}"><span>${ico('micaus')}</span>${LEISE ? 'Mikro an' : 'Ohne Mikro'}</button>`;
const meineKnopf = url => url ? `<button class="rund" data-act="meine"><span>${ico('person')}</span>Du</button>` : '';
function entsperren() { $$('[data-sperre]', sheet).forEach(b => { let n = 3; const t = () => { if (!b.isConnected) return; if (n <= 0) { b.disabled = false; b.innerHTML = b.dataset.sperre; return; } b.textContent = 'Erst laut sagen · ' + n; n--; setTimeout(t, 1000); }; t(); }); }
const sperrKnopf = (act, txt) => `<button class="btn full gross" data-act="${act}" data-sperre="${esc(txt)}" disabled>${esc(txt)}</button>`;
async function abrufAufnahme(ctx) {
  // ctx: { get: () => state object, en, show: () => void, rerender: () => void }
  const o = ctx.get(), en = ctx.en;
  if (!kannAufnehmen() || LEISE) { return; }
  stopSpeak(); o.ab = 'nimmt'; ctx.rerender();
  const url = await aufnehmen(sprechDauer(en));
  if (ctx.get() !== o) return;
  o.ab = null; o.url = url; ctx.show();
  if (url) { await spieleAufnahme(url); await pause(250); }
  if (ctx.get() === o) speak(en, false);
}
/* Takt: betonte Wörter groß, Funktionswörter klein (Satzbetonung auf Wortebene) */
const KLEINWORT = new Set('a an the to of for in on at is are am be was were i you we it me my your our us he she they them his her its and or but so if as by with from that this these those can could will would do does did have has had not just there here than then let'.split(' '));
function taktWorte(en) { return fill(en).replace(/[.,!?…“”„"]/g, '').split(/\s+/).filter(Boolean).map(w => ({ w, stark: !KLEINWORT.has(w.toLowerCase().replace(/'.*$/, '')) })); }
let AC = null;
function tick(t, stark) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = stark ? 880 : 560; g.gain.setValueAtTime(stark ? .35 : .15, AC.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + t + (stark ? .16 : .08)); o.connect(g).connect(AC.destination); o.start(AC.currentTime + t); o.stop(AC.currentTime + t + .2); } catch (e) { } }
async function taktSpielen(en) {
  const box = $('#takt', sheet); if (!box) return; box.hidden = false;
  const ws = taktWorte(en), sp = $$('span', box); let t = 0;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') await AC.resume(); } catch (e) { }
  ws.forEach((w, i) => { tick(t, w.stark); setTimeout(() => { sp.forEach(x => x.classList.remove('an')); if (sp[i]) sp[i].classList.add('an'); }, t * 1000); t += w.stark ? .5 : .3; });
  await pause(t * 1000 + 400); sp.forEach(x => x.classList.remove('an'));
  await speak(en, true);
}
const taktHtml = en => `<div class="takt" id="takt" hidden lang="en">${taktWorte(en).map(w => `<span class="${w.stark ? 'st' : ''}"><i></i>${esc(w.w)}</span>`).join('')}</div>`;
function rundRow(en, o = {}) {
  const b = (attr, ic, t, cls = '') => `<button class="rund${cls}" ${attr}><span>${ico(ic)}</span>${t}</button>`;
  let h = b(`data-say="${esc(en)}"`, 'play', 'Anhören') + (o.auf ? '' : b(`data-say="${esc(en)}" data-slow="1"`, 'langsam', 'Langsam'));
  let x = '';
  if (o.takt) x += b(`data-act="takt" data-en="${esc(en)}"`, 'flamme', 'Takt', ' extra');
  if (o.klang && o.s && (o.s.laut || o.s.tip)) x += b(`data-act="klang" aria-pressed="${S.set.laut === 'ja'}"`, 'mund', 'Klang', ' extra');
  if (x) h += (MEHR ? x : x.replace(/class="rund extra"/g, 'class="rund extra" hidden') + b('data-act="mehr" aria-label="Mehr Hilfen zeigen"', 'plus', 'Mehr'));
  if (o.url) h += meineKnopf(o.url);
  if (o.auf) h += kannAufnehmen() ? b('data-act="mr"', 'mic', 'Aufnehmen') : `<label class="rund"><span>${ico('mic')}</span>Aufnehmen<input type="file" accept="audio/*" capture="user" data-act="aufnahme" hidden></label>`;
  if (o.pruef && DICT) h += b(`data-act="pruef" data-id="${esc(o.pruef)}"`, 'check', 'Prüfen');
  return `<div class="rundrow">${h}</div>`;
}
const hoerRund = en => `<div class="rundrow"><button class="rund gross" data-say="${esc(en)}" aria-label="Noch mal hören"><span>${ico('play')}</span>Hören</button><button class="rund" data-say="${esc(en)}" data-slow="1"><span>${ico('langsam')}</span>Langsam</button></div>`;
const klangBox = s => (s.laut || s.tip) ? `<div class="klangbox">${s.laut ? `<div class="laut"><span>${esc(fill(s.laut))}</span></div>` : ''}${s.tip ? `<p class="tipklein">${esc(s.tip)}</p>` : ''}</div>` : '';
const deTr = s => `<p class="de tr" data-act="de-zeig">${esc(fill(s.de))}</p>`;
function sitHtml() { if (!L || !L.lk || !SIT[L.lk.n - 1]) return ''; return `<p class="situation">${ico('flagge')}<span>${esc(SIT[L.lk.n - 1])}</span></p>`; }
let LEISE = false, MEHR = false;
function kopf(typ, extra = '') { const [ic, lab] = TYP[typ]; return `<div class="step">${ico(ic)}<span>${lab}</span>${extra}</div>`; }
function kopfTipp(typ, extra = '') { return `<div class="step-row">${kopf(typ, extra)}${L.ok ? '' : `<button class="tippbtn" data-act="tipp" aria-label="Tipp: eine Hilfe zeigen">${ico('lampe')}</button>`}</div>`; }
async function richtigWeiter(en) {
  const i = L.i; L.ok = true;
  setAktion(`<button class="btn full gross richtig" data-act="weiter">${ico('check')}Richtig · weiter</button>`);
  await Promise.race([speak(en, false), new Promise(r => setTimeout(r, 4500))]);
  if (!L || L.i !== i) return;
  const b = $('#ak .richtig', sheet); if (b) b.classList.add('laeuft');
  setTimeout(() => { if (L && L.i === i && L.ok && !sheet.hidden) lWeiter(); }, 1600);
}
function opts(list, act) { return `<div class="opts">${list.map((o, i) => `<button class="opt" data-act="${act}" data-i="${i}"${o.en ? ' lang="en"' : ''}>${esc(o.txt)}</button>`).join('')}</div>`; }
function lRender() {
  lFort();
  const sc = L.st[L.i], s = byId(sc.id), en = enOf(s);
  let h = '', ak = weiterBtn(), auto = false;
  if (sc.t === 'neu') {
    h = kopf('neu') + sitHtml() + `${satzHtml(s)}${taktHtml(en)}${deTr(s)}${klangBox(s)}${rundRow(en, { takt: 1, de: 1, klang: 1, s })}`;
    auto = true;
  } else if (sc.t === 'sprechen') {
    if (!L.sp) { L.sp = 'bereit'; auto = !LEISE; }
    const st = LEISE ? 'leise' : L.sp;
    const info = { leise: 'In Gedanken mitsprechen', bereit: 'Erst anhören. Dann „Sprechen“ und laut sagen.', nimmt: 'Ich höre zu … sprich jetzt', hoert: 'Erst du, dann das Vorbild', fertig: 'Klingt es ähnlich? Dann weiter.', aus: 'Kein Mikro: sprich laut mit dem Vorbild mit.' }[st];
    h = kopf('sprechen') + sitHtml() + `${satzHtml(s)}${deTr(s)}${klangBox(s)}<p class="sprechinfo${st === 'nimmt' ? ' an' : ''}">${info}</p>${rundRow(en, { klang: 1, s, url: L.url })}`;
    const weiter = `<button class="btn gross sprech" data-act="weiter">${ico('check')}Weiter</button>`;
    ak = st === 'leise' ? `<div class="sprechleiste">${leiseKnopf()}${weiter}</div>`
      : st === 'nimmt' ? `<div class="sprechleiste">${leiseKnopf()}<button class="btn gross sprech aufnahme" data-act="sprech-stopp" data-dauer="${sprechDauer(en)}">${ico('x')}Fertig</button></div>`
      : st === 'hoert' ? `<div class="sprechleiste">${leiseKnopf()}<button class="btn gross sprech" disabled>${ico('ohr')}Hör zu …</button></div>`
      : st === 'fertig' || st === 'aus' ? `<div class="sprechleiste"><button class="rund" data-act="sprech"><span>${ico('mic')}</span>Nochmal</button>${weiter}</div>`
      : `<div class="sprechleiste">${leiseKnopf()}<button class="btn gross sprech" data-act="sprech">${ico('mic')}Sprechen</button></div><button class="linkbtn mitte full" data-act="weiter">Überspringen</button>`;
  } else if (sc.t === 'quiz') {
    if (!L.sub) { const o = shuffle([{ txt: fill(s.de), ok: 1 }].concat(andere(s, 2).map(x => ({ txt: fill(x.de) })))); L.sub = { o }; }
    h = kopfTipp('quiz') + hoerRund(en) + opts(L.sub.o, 'wahl');
    ak = weiterBtn('Weiter', L.ok); auto = !L.ok;
  } else if (sc.t === 'finden') {
    if (!L.sub) { const o = shuffle([{ txt: en, ok: 1, en: 1 }].concat(andere(s, 2).map(x => ({ txt: enOf(x), en: 1 })))); L.sub = { o }; }
    h = kopfTipp('finden') + hoerRund(en) + opts(L.sub.o, 'wahl');
    ak = weiterBtn('Weiter', L.ok); auto = !L.ok;
  } else if (sc.t === 'legen') {
    if (!L.sub) { let p = shuffle(s.c.map((x, i) => i)); if (p.length > 1 && p.every((v, i) => v === i)) p = p.reverse(); L.sub = { pool: p, done: [], fehler: 0 }; }
    const lg = L.sub, fertig = lg.done.length === s.c.length;
    h = (fertig ? kopf : kopfTipp)('legen') + `<p class="de">${esc(fill(s.de))}</p>
    <div class="ziel${fertig ? ' fertig' : ''}" lang="en">${lg.done.map(i => `<span class="bs ${s.c[i][1]}">${esc(fill(s.c[i][0]))}<u>${esc(ROLES[s.c[i][1]].de)}</u></span>`).join('') || '&nbsp;'}</div>
    <div class="pool" lang="en"${fertig ? ' hidden' : ''}>${lg.pool.map(i => `<button class="bs ${s.c[i][1]}${lg.done.includes(i) ? ' used' : ''}" data-act="leg" data-i="${i}">${esc(fill(s.c[i][0]))}<u>${esc(ROLES[s.c[i][1]].de)}</u></button>`).join('')}</div>
    ${fertig ? '' : `<div class="rundrow"><button class="rund" data-say="${esc(en)}"><span>${ico('play')}</span>Anhören</button></div>`}`;
    ak = weiterBtn('Weiter', fertig);
  } else if (sc.t === 'luecke') {
    if (!L.sub) {
      let k = s.muster ? s.muster.slot : s.c.findIndex(x => x[1] === 't'); if (k < 0) k = s.c.findIndex(x => x[1] !== 'f'); if (k < 0) k = 0;
      const role = s.c[k][1], richtig = s.c[k][0];
      const pool = shuffle(SENT.flatMap(x => x.c.filter(c => c[1] === role && c[0] !== richtig).map(c => c[0])));
      const falsch = [...new Set(pool)].slice(0, 2);
      L.sub = { k, o: shuffle([{ txt: fill(richtig), ok: 1, en: 1 }].concat(falsch.map(t => ({ txt: fill(t), en: 1 })))) };
    }
    const k = L.sub.k;
    h = kopfTipp('luecke') + `<div class="satz" lang="en">${s.c.map((x, i) => i === k ? (L.ok ? `<span class="bs ${x[1]} hl">${esc(fill(x[0]))}<u>${esc(ROLES[x[1]].de)}</u></span>` : `<span class="bs luecke">?</span>`) : `<span class="bs ${x[1]}">${esc(fill(x[0]))}<u>${esc(ROLES[x[1]].de)}</u></span>`).join('')}</div>
    <p class="de">${esc(fill(s.de))}</p>${L.ok ? '' : opts(L.sub.o, 'wahl')}`;
    ak = weiterBtn('Weiter', L.ok);
  } else if (sc.t === 'muster') {
    const mu = s.muster; if (!L.sub) L.sub = { k: 0 };
    const k = Math.min(L.sub.k, mu.vars.length - 1), alt = { ...s, c: s.c.map((x, j) => j === mu.slot ? [mu.vars[k], x[1]] : x) };
    h = kopf('mtausch') + `<div class="punkte">${mu.vars.map((v, i) => `<i class="${i < L.sub.k ? 'an' : ''}"></i>`).join('')}</div>${satzHtml(alt, { hl: mu.slot })}<p class="de">${esc(mu.de[k] && mu.de[0] && fill(s.de).includes(fill(mu.de[0])) ? fill(s.de).replace(fill(mu.de[0]), fill(mu.de[k])) : (mu.de[k] ? '… ' + fill(mu.de[k]) : fill(s.de)))}</p>${rundRow(enOf(alt))}`;
    ak = L.ok ? weiterBtn() : `<button class="btn full gross" data-act="mt-gesagt" data-en="${esc(enOf(alt))}">${ico('mic')}Gesagt</button>`;
  } else if (sc.t === 'ausblenden') {
    if (!L.sub) { let o = shuffle(s.c.map((x, i) => i)); L.sub = { o, h: 0 }; }
    const n = s.c.length, weg = new Set(L.sub.o.slice(0, L.sub.h));
    h = kopf('ausblenden') + `<div class="punkte">${Array.from({ length: n + 1 }, (_, i) => `<i class="${i < L.sub.h || L.ok ? 'an' : ''}"></i>`).join('')}</div>
    <div class="satz" lang="en">${s.c.map((x, i) => weg.has(i) && !L.ok ? `<span class="bs ${x[1]} weg-bs">${esc(fill(x[0]))}</span>` : `<span class="bs ${x[1]}">${esc(fill(x[0]))}<u>${esc(ROLES[x[1]].de)}</u></span>`).join('')}</div>
    <p class="de">${esc(fill(s.de))}</p>${L.ok ? rundRow(en) : `<p class="sprechinfo">${L.sub.h === 0 ? 'Sag den ganzen Satz laut.' : L.sub.h >= n ? 'Jetzt ganz aus dem Kopf.' : 'Sag ihn wieder ganz, auch die Lücken.'}</p>`}`;
    ak = L.ok ? weiterBtn() : `<button class="btn full gross" data-act="ab-gesagt">${ico('mic')}Gesagt</button>`;
  } else if (sc.t === 'farbe') {
    const roles = [...new Set(s.c.map(x => x[1]))], ziel = roles.includes('t') ? 't' : roles.find(r => r !== 'f') || roles[0];
    h = kopfTipp('farbe', `<span class="bs mini ${ziel}">${esc(ROLES[ziel].de)}</span><span>?</span>`) + (L.ok ? `<div class="mitrollen">${satzHtml(s)}</div>` :
      `<div class="satz" lang="en">${s.c.map((x, i) => `<button class="bs neutral" data-act="fc" data-i="${i}" data-ok="${x[1] === ziel ? 1 : 0}">${esc(fill(x[0]))}</button>`).join('')}</div>`) + `<p class="de">${esc(fill(s.de))}</p>`;
    ak = weiterBtn('Weiter', L.ok);
  } else if (sc.t === 'kritzeln') {
    if (!L.sub) L.sub = { strich: false };
    h = kopf('kritzeln') + `${satzHtml(s)}<p class="de">${esc(fill(s.de))}</p><canvas id="kritzel" class="kritzel" aria-label="Zeichenfläche"></canvas><p class="sprechinfo">Ein paar Striche reichen. Kunst ist egal. Sag den Satz dabei laut.</p>`;
    ak = `<div class="row"><button class="btn sec" data-act="kritzel-neu">Neu</button><button class="btn" data-act="kritzel-ok" disabled>${ico('check')}Fertig</button></div><button class="linkbtn mitte full" data-act="weiter">Überspringen</button>`;
  } else if (sc.t === 'abrufen') {
    h = kopf(sc.nochmal ? 'nochmal' : sc.warm ? 'warm' : 'abrufen') + bildHinweis(s) +
      (L.ok ? `${satzHtml(s)}${klangBox(s)}${rundRow(en, { klang: 1, s, url: L.url })}` : `<div class="verdeckt${L.ab === 'nimmt' ? ' nimmt' : ''}"><div class="satz">${s.c.map(() => '<span class="bs f leer">&nbsp;</span>').join('')}</div></div>${L.ab === 'nimmt' ? '<p class="sprechinfo an">Ich höre zu … sag es jetzt</p>' : ''}`);
    ak = L.ok ? rateHtml() : abrufAktion(L);
  }
  setSheet(`<div class="fokus">${h}</div>`, ak); entsperren(); if (sc.t === 'kritzeln') kritzelStart();
  if (auto) speak(en, false);
}
/* Eigene Aufnahme auf gleiche Lautstärke wie das Vorbild bringen */
async function spieleAufnahme(url) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') await AC.resume();
    if (!BLOBS[url]) throw new Error('kein Blob'); const ab = await BLOBS[url].arrayBuffer(); const buf = await new Promise((ok, no) => AC.decodeAudioData(ab, ok, no));
    let peak = 0; for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < d.length; i += 4) { const v = Math.abs(d[i]); if (v > peak) peak = v; } }
    const src = AC.createBufferSource(), comp = AC.createDynamicsCompressor(), g = AC.createGain();
    src.buffer = buf; comp.threshold.value = -30; comp.ratio.value = 4; g.gain.value = Math.min(8, Math.max(1, .9 / (peak || .1))) * 1.4;
    src.connect(comp).connect(g).connect(AC.destination);
    return await new Promise(res => { src.onended = () => res(true); src.start(); setTimeout(() => res(true), buf.duration * 1000 + 500); });
  } catch (e) { return spieleDatei(url); }
}
async function sprechRunde() {
  const i = L.i, en = enOf(byId(L.st[i].id)), noch = () => L && L.i === i;
  if (!kannAufnehmen()) { L.sp = 'aus'; L.laut++; lRender(); speak(en, true); return; }
  stopSpeak(); L.sp = 'nimmt'; lRender();
  const url = await aufnehmen(sprechDauer(en));
  if (!noch()) return;
  if (!url) { L.sp = 'aus'; lRender(); speak(en, true); return; }
  L.url = url; L.sp = 'hoert'; lRender();
  await spieleAufnahme(url); await pause(300); if (!noch()) return;
  await speak(en, false); if (!noch()) return;
  L.sp = 'fertig'; L.laut++; lRender();
}
/* Notfall-Training: schnelle Lage, drei Sekunden, Rettungssatz laut */
let N = null, drillT = null;
function drillStart() {
  const zr = shuffle(NOTFALL.map((g, i) => ({ g: i, cue: 'Dein Zeichen: ' + g.zeichen, en: '', zeichen: 1 }))).slice(0, 2);
  N = { q: shuffle(shuffle(DRILL).slice(0, 3).concat(zr)), i: 0, ok: 0 };
  openSheet('', '', `<div class="fort"><div class="bar grau"><i id="fort-i"></i></div><small id="fort-t"></small></div>`);
  drillRunde();
}
async function drillRunde() {
  clearTimeout(drillT);
  if (!N) return;
  const fi = $('#fort-i', sheet), ft = $('#fort-t', sheet); if (fi) fi.style.width = (N.i / N.q.length * 100) + '%'; if (ft) ft.textContent = `${Math.min(N.i + 1, N.q.length)}/${N.q.length}`;
  if (N.i >= N.q.length) { drillEnde(); return; }
  const d = N.q[N.i], i = N.i; N.auf = false;
  setSheet(`<div class="fokus drill"><div class="step">${ico('boje')}<span>Notfall-Training</span></div>
    <p class="drill-lage">${esc(d.cue)}</p>${d.en ? `<div class="rundrow"><button class="rund gross" data-say="${esc(d.en)}" aria-label="Noch mal hören"><span>${ico('ohr')}</span>Kollege</button></div>` : ''}
    <div class="drill-jetzt" id="dj" hidden><b>Jetzt laut!</b><div class="uhr"><i></i></div></div></div>`,
    `<button class="btn full gross" data-act="drill-auf">Aufdecken</button>`);
  if (d.en) { await speak(d.en, false); await pause(200); }
  if (!N || N.i !== i || N.auf) return;
  const dj = $('#dj', sheet); if (dj) dj.hidden = false;
  drillT = setTimeout(() => { if (N && N.i === i && !N.auf) drillAuf(); }, 4000);
}
function drillAuf() {
  if (!N || N.auf) return; clearTimeout(drillT); N.auf = true; stopSpeak();
  const d = N.q[N.i], g = NOTFALL[d.g];
  const items = g.items.map(it => { const x = typeof it === 'string' ? byId(it) : null; return x ? { en: enOf(x), de: fill(x.de) } : it; });
  setSheet(`<div class="fokus drill"><div class="step">${ico(g.ico)}<span>${esc(g.titel)}</span></div><p class="drill-lage klein">${esc(d.cue)}</p><p class="zeichen mitte">${ico('hand')}Zeichen: ${esc(g.zeichen)}</p>
    <div class="list">${items.map(it => `<button class="item nfb" data-say="${esc(it.en)}"><span><b lang="en">${esc(it.en)}</b><small class="muted">${esc(it.de)}</small></span><span class="pp">${ico('play')}</span></button>`).join('')}</div></div>`,
    `<div class="rate zwei"><button class="r1" data-act="drill-rate" data-r="1">Nochmal</button><button class="r3" data-act="drill-rate" data-r="3">${ico('check')}War parat</button></div>`);
}
function drillEnde() {
  markDay(); S.drill = { d: today(), n: N.ok, von: N.q.length }; save();
  setSheet(`<div class="feier">${konfetti()}<img src="../lernwerkstatt/wurm-full.png" alt="Der Prozesswurm freut sich" class="feier-img" width="840" height="764"><h2>${N.ok} von ${N.q.length} sofort parat</h2><p>Jeden Tag eine Minute. So sitzt der Rettungssatz, wenn es zählt.</p></div>`,
    `<div class="row"><button class="btn sec" data-act="zu">Fertig</button><button class="btn" data-act="drill">Noch eine Runde</button></div>`);
}
/* Termin-Training: Situation hören, Satz in wenigen Sekunden laut sagen. Tempo startet bei 6 Sekunden. */
let T = null, terminT = null;
function terminStart() {
  const l = learnedIds(); if (l.length < 4) { toast('Lern erst ein paar Sätze. Ab vier geht es los.'); return; }
  const ids = [...shuffle(stolperIds().filter(id => l.includes(id))), ...shuffle(l)].filter((v, i, a) => a.indexOf(v) === i).slice(0, 8);
  T = { q: shuffle(ids), i: 0, ok: 0, auf: false, sek: Math.max(3, Math.min(6, +S.tempo || 6)) };
  openSheet('', '', `<div class="fort"><div class="bar grau"><i id="fort-i"></i></div><small id="fort-t"></small></div>`);
  tRunde();
}
async function tRunde() {
  clearTimeout(terminT); if (!T) return;
  const fi = $('#fort-i', sheet), ft = $('#fort-t', sheet); if (fi) fi.style.width = (T.i / T.q.length * 100) + '%'; if (ft) ft.textContent = `${Math.min(T.i + 1, T.q.length)}/${T.q.length}`;
  if (T.i >= T.q.length) { tEnde(); return; }
  const s = byId(T.q[T.i]), i = T.i, sit = sitOf(s); T.auf = false;
  setSheet(`<div class="fokus drill"><div class="step">${ico('uhr')}<span>Termin-Training · ${T.sek} Sekunden</span></div>
    ${sit ? `<p class="drill-lage">${esc(sit)}</p>` : ''}${bildHinweis(s)}
    <div class="rundrow"><button class="rund" data-act="de-vor" aria-label="Noch mal vorlesen"><span>${ico('ohr')}</span>Vorlesen</button></div>
    <div class="drill-jetzt" id="dj" hidden><b>Jetzt laut!</b><div class="uhr t" data-dauer="${T.sek * 1000}"><i></i></div></div></div>`,
    `<button class="btn full gross" data-act="t-auf">Aufdecken</button>`);
  await sprichDe(deVorText(s));
  if (!T || T.i !== i || T.auf) return;
  const dj = $('#dj', sheet); if (dj) dj.hidden = false;
  terminT = setTimeout(() => { if (T && T.i === i && !T.auf) tAuf(); }, T.sek * 1000);
}
function tAuf() {
  if (!T || T.auf) return; clearTimeout(terminT); T.auf = true; stopSpeak();
  const s = byId(T.q[T.i]);
  setSheet(`<div class="fokus drill"><div class="step">${ico('uhr')}<span>So geht der Satz</span></div>${satzHtml(s)}<p class="de">${esc(fill(s.de))}</p>${klangBox(s)}${hoerRund(enOf(s))}</div>`, rateZwei('t-rate', 'War parat'));
  speak(enOf(s), false);
}
function tEnde() {
  const n = T.q.length, alt = T.sek, q = T.ok / n;
  S.tempo = q >= 0.8 ? Math.max(3, alt - 1) : q < 0.5 ? Math.min(6, alt + 1) : alt;
  S.termin = { d: today(), n: T.ok, von: n }; markDay(); save();
  const satz = S.tempo < alt ? `Stark. Nächstes Mal hast du ${S.tempo} Sekunden.` : S.tempo > alt ? `Nächstes Mal hast du wieder ${S.tempo} Sekunden. Erst sicher, dann schnell.` : alt === 3 ? 'Du bist bei 3 Sekunden. Das ist Termin-Tempo.' : `Du bleibst bei ${alt} Sekunden. Kein Stress.`;
  setSheet(`<div class="feier">${T.ok >= n * 0.8 ? konfetti() : ''}<img src="../lernwerkstatt/wurm-full.png" alt="Der Prozesswurm freut sich" class="feier-img" width="840" height="764"><h2>${T.ok} von ${n} sofort parat</h2><p>${satz}</p><p class="muted">Danach hilft ein kurzes Gespräch: Ein Kollege fragt, du antwortest laut.</p></div>`,
    `<div class="row"><button class="btn sec" data-act="zu">Fertig</button><button class="btn" data-act="gespraech">Gespräch üben</button></div>`);
  T = null;
}
/* Tagesmission: ein gelernter Satz, einmal im echten Leben sagen */
function missionHeute() {
  const gel = SENT.filter(x => seen(x.id) && !enOf(x).includes('{name}')); if (!gel.length) return null;
  if (S.mission.d !== today()) {
    const alt = S.mission.d && S.mission.id && !S.mission.gefragt ? { ...S.mission } : null;
    let h = 0; for (const ch of today()) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    S.mission = { d: today(), id: gel[h % gel.length].id, ok: null, n: S.mission.n || 0, gefragt: false, alt: alt ? alt.id : '' }; save();
  }
  return S.mission;
}
function missionHtml() {
  const m = missionHeute(); if (!m) return '';
  if (m.alt && !m.gefragt) { const a = byId(m.alt); if (a) return `<section class="card mission"><b>Mission von gestern</b><p class="mt4" lang="en">„${esc(enOf(a))}“</p><p class="muted mt0">Schon mal im echten Leben gesagt?</p><div class="row"><button class="btn sec" data-act="mission" data-ok="0">Nein</button><button class="btn" data-act="mission" data-ok="1">${ico('check')}Ja</button></div></section>`; }
  const s = byId(m.id);
  return `<section class="card mission"><div class="row"><span><b>Mission heute</b><br><span lang="en" class="mission-en">„${esc(enOf(s))}“</span><br><small class="muted">Einmal im echten Leben sagen: im Auto, zu Siri, im Chat.</small></span><button class="pp" data-say="${esc(enOf(s))}" aria-label="Anhören">${ico('play')}</button></div></section>`;
}
/* Gute-Nacht-Runde: nur zuhören, ruhig, vor dem Schlafen */
function nachtSheet() {
  const ids = [...stolperIds(), ...dueIds(), ...SENT.filter(x => seen(x.id)).map(x => x.id)].filter((v, i, a) => a.indexOf(v) === i).slice(0, 8);
  if (!ids.length) { toast('Lern erst ein paar Sätze. Dann gibt es eine Gute-Nacht-Runde.'); return; }
  openSheet(`<div class="nacht" id="nacht"><p class="muted">Gute-Nacht-Runde · nur zuhören</p><div id="n-satz"></div></div>`, 'Gute Nacht');
  sheet.classList.add('nachtmodus');
  setAktion(`<button class="btn sec full" data-act="nacht-stopp">Beenden</button>`);
  (async () => { hoerStop = false;
    for (let k = 0; k < ids.length && !hoerStop; k++) { const s = byId(ids[k]), b = $('#n-satz', sheet); if (!b) return;
      b.innerHTML = `<p class="n-en" lang="en">${esc(enOf(s))}</p><p class="n-de">${esc(fill(s.de))}</p><p class="muted">${k + 1} von ${ids.length}</p>`;
      await speak(enOf(s), true); if (hoerStop) return; await pause(1800); if (hoerStop) return; await speak(enOf(s), false); if (hoerStop) return; await pause(2500); }
    const b = $('#n-satz', sheet); if (b && !hoerStop) b.innerHTML = '<p class="n-en">Gute Nacht.</p><p class="n-de">Dein Kopf übt jetzt im Schlaf weiter.</p>'; hoerStop = true; })();
}
/* Ohrwurm: Rettungssätze im Takt zum Mitsprechen, Text für einen eigenen Song */
function ohrwurmText() { return 'Prozesswurm Ohrwurm (Rettungssätze)\n\n' + OHRWURM.map(id => enOf(byId(id))).join('\n') + '\n\n' + OHRWURM.map(id => enOf(byId(id))).join('\n') + '\n\nStil: fröhlicher Mitsing-Pop, langsam, sehr deutliche Aussprache, 90 BPM, jede Zeile einmal gesungen und einmal gesprochen'; }
async function ohrwurmSpielen() {
  hoerStop = false;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') await AC.resume(); } catch (e) { }
  for (let r = 0; r < 2 && !hoerStop; r++) for (const id of OHRWURM) { if (hoerStop) return; const el = $(`[data-ow="${id}"]`); $$('.ow-zeile').forEach(x => x.classList.remove('an')); if (el) el.classList.add('an'); for (let i = 0; i < 4; i++) tick(i * .4, i === 0); await pause(1600); await speak(enOf(byId(id)), r === 0); await pause(700); }
  $$('.ow-zeile').forEach(x => x.classList.remove('an')); hoerStop = true;
}
/* Kritzeln: eigene Zeichnung als Abrufhinweis (weniger Lesen) */
function bildHinweis(s) {
  const b = S.bild && S.bild[s.id];
  if (!b) return `<p class="de gross">${esc(fill(s.de))}</p>`;
  return `<img class="kritzel-bild klein" src="${b}" alt="Deine Zeichnung zu diesem Satz" width="120" height="120"><p class="de gross">${esc(fill(s.de))}</p>`;
}
function kritzelStart() {
  const cv = $('#kritzel', sheet); if (!cv) return;
  const ctx = cv.getContext('2d'), r = devicePixelRatio || 1, w = cv.clientWidth;
  cv.width = w * r; cv.height = w * r; ctx.scale(r, r); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 5;
  ctx.strokeStyle = getComputedStyle(document.body).color || '#222';
  let an = false; const pt = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  cv.onpointerdown = e => { an = true; cv.setPointerCapture(e.pointerId); const [x, y] = pt(e); ctx.beginPath(); ctx.moveTo(x, y); L.sub.strich = true; const b = $('#ak [data-act="kritzel-ok"]', sheet); if (b) b.disabled = false; };
  cv.onpointermove = e => { if (!an) return; const [x, y] = pt(e); ctx.lineTo(x, y); ctx.stroke(); };
  cv.onpointerup = cv.onpointercancel = () => { an = false; };
}
function kritzelSpeichern(id) {
  const cv = $('#kritzel', sheet); if (!cv) return;
  const k = document.createElement('canvas'); k.width = 180; k.height = 180; const c = k.getContext('2d');
  c.fillStyle = '#fffdf7'; c.fillRect(0, 0, 180, 180);
  const t = document.createElement('canvas'); t.width = cv.width; t.height = cv.height; const tc = t.getContext('2d'); tc.drawImage(cv, 0, 0);
  const d = tc.getImageData(0, 0, t.width, t.height); for (let i = 0; i < d.data.length; i += 4) if (d.data[i + 3] > 0) { d.data[i] = 34; d.data[i + 1] = 40; d.data[i + 2] = 36; } tc.putImageData(d, 0, 0);
  c.drawImage(t, 0, 0, 180, 180);
  S.bild = S.bild || {}; S.bild[id] = k.toDataURL('image/jpeg', .7); save();
}
function abrufAktion(o) {
  if (LEISE || !kannAufnehmen()) return `<div class="sprechleiste">${kannAufnehmen() ? leiseKnopf() : ''}${sperrKnopf(o === L ? 'zeigen' : 'w-zeigen', 'Aufdecken')}</div>`;
  if (o.ab === 'nimmt') { const en = enOf(byId(o === L ? L.st[L.i].id : R.q[R.i])); return `<div class="sprechleiste">${leiseKnopf()}<button class="btn gross sprech aufnahme" data-act="abruf-stopp" data-dauer="${sprechDauer(en)}">${ico('x')}Fertig</button></div>`; }
  return `<div class="sprechleiste">${leiseKnopf()}<button class="btn gross sprech" data-act="${o === L ? 'abruf' : 'w-abruf'}">${ico('mic')}Sag es laut</button></div>`;
}
const rateHtml = () => `<div class="rate"><button class="r1" data-act="rate" data-r="1">Nochmal</button><button class="r2" data-act="rate" data-r="2">Fast</button><button class="r3" data-act="rate" data-r="3">${ico('check')}Gekonnt</button></div>`;
function lWeiter() {
  aufnahmeStopp(); L.i++; L.ok = false; L.sub = null; L.laut = 0; L.sp = null; L.url = null; L.ab = null;
  if (L.i >= L.st.length) { lFeier(); return; }
  lRender();
}
function konfetti() { return `<div class="konfetti" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => `<i class="k${i % 6}"></i>`).join('')}</div>`; }
function lFeier() {
  const lk = L.lk; let neuAbz = null;
  if (L.ids && L.ids.length) { S.check = { ids: L.ids.slice(), ab: Date.now() + 60 * 60 * 1000, d: today() }; save(); }
  if (lk) {
    S.lekt[lk.id] = today();
    const et = lk.e; if (!S.abz[et] && LEKTIONEN.filter(l => l.e === et).every(l => lDone(l.id))) { S.abz[et] = today(); neuAbz = et; }
  }
  markDay(); save();
  const t = $('#fort-t', sheet), fi = $('#fort-i', sheet); if (fi) fi.style.width = '100%'; if (t) t.textContent = 'Geschafft';
  const next = nextLektion(), due = dueIds().length;
  setSheet(`${konfetti()}<div class="feier"><img src="../lernwerkstatt/wurm-full.png" alt="Der Prozesswurm freut sich" class="feier-img" width="840" height="764">
  <h2>${lk ? 'Lektion geschafft!' : 'Geschafft!'}</h2><p class="muted">${lk ? esc(lk.t) : ''}</p>
  <div class="chiprow mitte"><span class="chip">${ico('schatz')}${L.ids.length} ${L.ids.length === 1 ? 'Satz' : 'Sätze'} gelernt</span><span class="chip">${ico('check')}${L.fehler ? L.fehler + '× neu probiert' : 'Ohne Fehlversuch'}</span><span class="chip">${ico('flamme')}${serie()} ${serie() === 1 ? 'Tag' : 'Tage'} in Folge</span></div>
  ${neuAbz ? `<div class="abz-neu">${ico('orden')}<span><small>Neues Abzeichen</small><b>${esc(ABZEICHEN[neuAbz - 1])}</b><small>Etappe ${neuAbz} komplett</small></span></div>` : ''}
  <p>In einer Stunde kommt der Kurz-Check. Er steht dann in deinem Plan.</p></div>${S.erin ? figuren(S.days.length + 1) : erinKarte(true)}`,
    `<button class="btn full gross" data-act="zu">Zurück zu meinem Plan</button>`);
}

/* ---------- Wiederholen ---------- */
let R = null;
function wiederholStart(ids, modus = '') {
  ids = ids.slice(0, 20); if (!ids.length) { toast(modus === 'aufw' ? 'Lern erst eine Lektion, dann geht das Aufwärmen los.' : 'Gerade ist nichts fällig.'); return; }
  markDay(); save();
  R = { q: modus === 'aufw' ? ids : shuffle(ids), i: 0, shown: false, again: new Set(), n: 0, modus, anf: false, vor: -1 };
  openSheet('', '', `<div class="fort"><div class="bar grau"><i id="fort-i"></i></div><small id="fort-t"></small></div>`); wRender();
}
function wRender() {
  const s = byId(R.q[R.i]), fi = $('#fort-i', sheet), t = $('#fort-t', sheet);
  const alle = [...new Set(R.q)], durch = alle.filter(id => R.q.lastIndexOf(id) < R.i).length;
  if (fi) fi.style.width = (durch / alle.length * 100) + '%'; if (t) t.textContent = `${durch}/${alle.length}`;
  const sit = sitOf(s);
  setSheet(`<div class="fokus">${R.modus === 'aufw' ? `<div class="step">${ico('flamme')}<span>Aufwärmen</span></div>` : kopf('abrufen')}${sit ? `<p class="situation">${ico('flagge')}<span>${esc(sit)}</span></p>` : ''}${bildHinweis(s)}` +
    (!R.shown && bauStufe(s) ? bauHtml(s) : R.shown ? `${satzHtml(s)}${klangBox(s)}${rundRow(enOf(s), { klang: 1, s, url: R.url })}` : `<div class="verdeckt${R.ab === 'nimmt' ? ' nimmt' : ''}"><div class="satz">${s.c.map((x, j) => j === 0 && R.anf ? `<span class="bs ${x[1]}" lang="en">${esc(fill(x[0]))}</span>` : '<span class="bs f leer">&nbsp;</span>').join('')}</div></div>${R.ab === 'nimmt' ? '<p class="sprechinfo an">Ich höre zu … sag es jetzt</p>' : `<div class="rundrow"><button class="rund" data-act="de-vor" aria-label="Deutsch vorlesen"><span>${ico('ohr')}</span>Vorlesen</button>${R.anf || s.c.length < 2 ? '' : `<button class="rund" data-act="w-anfang" aria-label="Den Anfang zeigen"><span>${ico('lampe')}</span>Anfang</button>`}</div>`}`) + '</div>',
    R.shown ? rateZwei() : bauStufe(s) ? `<button class="btn sec full" data-act="w-zeigen">Ganzen Satz zeigen</button>` : abrufAktion(R)); entsperren();
  if (!R.shown && R.vor !== R.i && S.set.deVor === 'auto' && R.ab !== 'nimmt') { R.vor = R.i; sprichDe(deVorText(s)); }
}
/* Wackelige Sätze werden erst aus Bausteinen gebaut, sichere frei aus dem Kopf geholt */
const bauStufe = s => s.c.length > 1 && fachVon(s.id) <= 2 && S.set.bauen !== 'nein';
function bauHtml(s) {
  if (!R.mix) { R.mix = shuffle(s.c.map((_, j) => j)); R.leg = []; }
  const frei = R.mix.filter(j => !R.leg.includes(j));
  return `<p class="muted mitte mt8">Tipp die Bausteine der Reihe nach.</p>
  <div class="verdeckt"><div class="satz">${s.c.map((x, j) => j < R.leg.length ? `<span class="bs ${x[1]}" lang="en">${esc(fill(x[0]))}</span>` : '<span class="bs f leer">&nbsp;</span>').join('')}</div></div>
  <div class="pool mitte-pool" lang="en">${frei.map(j => `<button class="bs ${s.c[j][1]}" data-act="w-bau" data-j="${j}">${esc(fill(s.c[j][0]))}</button>`).join('')}</div>`;
}
const rateZwei = (act = 'rate', ok = 'Sitzt') => `<div class="rate zwei"><button class="r1" data-act="${act}" data-r="1">Nochmal</button><button class="r3" data-act="${act}" data-r="3">${ico('check')}${ok}</button></div>`;
function wFertig() {
  const t = $('#fort-t', sheet), fi = $('#fort-i', sheet); if (fi) fi.style.width = '100%'; if (t) t.textContent = 'Geschafft';
  if (R.modus === 'aufw') {
    const erst = S.aufw.d !== today(); S.aufw = { d: today(), n: R.n }; save();
    const next = nextLektion(), l = learnedIds(), sich = l.filter(sicher).length;
    setSheet(`${konfetti()}<div class="feier"><img src="../lernwerkstatt/wurm-full.png" alt="Der Prozesswurm freut sich" class="feier-img" width="840" height="764"><h2>Aufgewärmt</h2>
    <p>Du hast ${R.n}-mal einen Satz aus dem Kopf geholt. Genau das macht ihn fest.</p>
    <div class="chiprow mitte"><span class="chip">${ico('schatz')}${sich} von ${l.length} sitzen sicher</span></div></div>`,
      next && erst ? `<div class="row"><button class="btn sec" data-act="zu">Fertig</button><button class="btn" data-act="lektion" data-l="${next.id}">Neue Lektion</button></div>` : `<button class="btn full gross" data-act="zu">Fertig</button>`);
    return;
  }
  setSheet(`${konfetti()}<div class="feier"><img src="../lernwerkstatt/wurm-full.png" alt="Der Prozesswurm freut sich" class="feier-img" width="840" height="764"><h2>${R.n} Sätze wiederholt</h2>
  <p>Jeder Abruf macht den Weg im Kopf breiter. Die nächsten melden sich von selbst.</p></div>`, `<button class="btn full gross" data-act="zu">Fertig</button>`);
}

/* ---------- Hörquiz ---------- */
let Q = null;
function quizStart() {
  let pool = SENT.filter(s => seen(s.id)); let hinweis = '';
  if (pool.length < 4) { pool = SENT.filter(s => s.e <= 2); hinweis = 'Du hast noch wenig gelernt. Das Quiz nimmt Sätze aus den ersten Etappen.'; }
  Q = { q: shuffle(pool).slice(0, 10).map(s => s.id), i: 0, ok: 0, done: false, versuch: 0, hinweis };
  openSheet('', '', `<div class="fort"><div class="bar grau"><i id="fort-i"></i></div><small id="fort-t"></small></div>`); qRender();
}
function qRender() {
  const s = byId(Q.q[Q.i]), en = enOf(s), fi = $('#fort-i', sheet), t = $('#fort-t', sheet); if (fi) fi.style.width = (Q.i / Q.q.length * 100) + '%'; if (t) t.textContent = `${Q.i + 1}/${Q.q.length}`;
  if (!Q.o) Q.o = shuffle([{ txt: fill(s.de), ok: 1 }].concat(andere(s, 2).map(x => ({ txt: fill(x.de) }))));
  setSheet(`<div class="fokus">${kopf('quiz')}${hoerRund(en)}${opts(Q.o, 'qwahl')}</div>`,
    `<button class="btn full gross" data-act="q-weiter"${Q.done ? '' : ' disabled'}>Weiter</button>`);
  if (!Q.done) speak(en, false);
}
function qWeiter() {
  Q.i++; Q.done = false; Q.o = null; Q.versuch = 0;
  if (Q.i < Q.q.length) { qRender(); return; }
  markDay(); save();
  const t = $('#fort-t', sheet), fi = $('#fort-i', sheet); if (fi) fi.style.width = '100%'; if (t) t.textContent = 'Geschafft';
  setSheet(`${Q.ok >= 7 ? konfetti() : ''}<div class="feier"><img src="../lernwerkstatt/wurm-full.png" alt="" class="feier-img" width="840" height="764"><h2>${Q.ok} von ${Q.q.length} beim ersten Hören</h2>
  <p>${Q.ok >= 8 ? 'Dein Ohr ist richtig gut dabei.' : Q.ok >= 5 ? 'Gut gehört. Mit jeder Runde wird es leichter.' : 'Hören braucht Übung. Genau dafür ist das Quiz da.'}</p></div>`,
    `<div class="row"><button class="btn sec" data-act="zu">Fertig</button><button class="btn" data-act="quiz">Noch eine Runde</button></div>`);
}

/* ---------- Aussprache-Ecke ---------- */
function markiere(text, worte) {
  let h = esc(text);
  for (const w of worte.slice().sort((a, b) => b.length - a.length)) h = h.replace(new RegExp('\\b(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')\\b', 'gi'), '<mark>$1</mark>');
  return h;
}
function ausspracheSheet() {
  openSheet(`<h2 class="mt16">Aussprache-Ecke</h2><p class="muted">Ein paar Laute sind für Deutsche besonders schwer. Hier übst du sie in Sätzen, die du sowieso brauchst.</p>
  ${AUSSPRACHE.map(a => `<section class="card"><h3>${esc(a.titel)}</h3><div class="tip">${esc(a.wie)}</div>
  <div class="chiprow">${a.worte.map(w => `<span class="chip" lang="en">${esc(w)}</span>`).join('')}</div>
  <div class="list mt8">${a.s.map(id => { const s = byId(id), en = enOf(s); return `<div class="item"><span><b lang="en">${markiere(en, a.worte)}</b><small class="muted">${esc(fill(s.laut))}</small></span><button class="pp" data-say="${esc(en)}" data-slow="1" aria-label="Langsam anhören">${ico('langsam')}</button><button class="pp" data-say="${esc(en)}" aria-label="Anhören">${ico('play')}</button></div>`; }).join('')}</div></section>`).join('')}`, 'Aussprache');
}

/* ---------- Bibliothek ---------- */
let BF = { q: '', st: 'alle', e: 0 };
function bibliothekSheet() {
  BF = { q: '', st: 'alle', e: 0 };
  openSheet(`<h2 class="mt16">Alle Sätze</h2>
  <input type="search" id="b-q" placeholder="Englisch oder Deutsch suchen" aria-label="Sätze suchen" class="mt8">
  <div class="seg mt8" data-filter="st">${[['alle', 'Alle'], ['neu', 'Neu'], ['lernt', 'Lernt'], ['sicher', 'Sicher']].map(([k, l]) => `<button data-v="${k}" aria-pressed="${k === 'alle'}">${l}</button>`).join('')}</div>
  <select id="b-e" class="mt8" aria-label="Etappe"><option value="0">Alle Etappen</option>${ETAPPEN.map(e => `<option value="${e.n}">Etappe ${e.n}: ${esc(e.title)}</option>`).join('')}${S.own.length ? '<option value="-1">Meine eigenen Sätze</option>' : ''}</select>
  <p class="muted mt8" id="b-n"></p><div class="list" id="b-r"></div>`, 'Alle Sätze');
  bibRun();
}
function bibRun() {
  const n = norm(BF.q.trim());
  const l = allSent().filter(s => {
    if (n && !norm(enOf(s)).includes(n) && !norm(fill(s.de)).includes(n)) return false;
    if (BF.e === -1 ? s.e : (BF.e && s.e !== BF.e)) return false;
    const c = card(s.id), st = !c || !c.seen ? 'neu' : (c.box >= 4 ? 'sicher' : 'lernt');
    return BF.st === 'alle' || BF.st === st;
  });
  $('#b-n', sheet).textContent = `${l.length} ${l.length === 1 ? 'Satz' : 'Sätze'}`;
  $('#b-r', sheet).innerHTML = l.map(listItem).join('') || '<p class="muted">Nichts gefunden.</p>';
}
/* ---------- Nachsprechen am Stück ---------- */
let hoerStop = true;
function hoerSheet(ids, titel) {
  ids = ids.filter(Boolean);
  if (!ids.length) { toast('Lern erst ein paar Sätze, dann klappt das Nachsprechen.'); return; }
  openSheet(`<h2 class="mt16">${esc(titel || 'Nachsprechen am Stück')}</h2><p class="muted">Jeder Satz kommt langsam. Danach hast du Zeit, ihn laut nachzusprechen. Kopfhörer helfen.</p>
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
  openSheet(`<h2 class="mt16">Satzmuster</h2><p class="muted">Ein Baustein wechselt, der Rest bleibt. So lernst du, wie Sätze gebaut sind, ohne Regeln.</p>
  ${l.map(s => `<section class="card"><p class="muted mt0">${esc(fill(s.de))}</p>${musterHtml(s)}</section>`).join('')}`, 'Satzmuster');
}

/* ---------- Sprechzettel ---------- */
let Z = null;
function zettelSheet() {
  Z = { de: '', try: '', res: null, busy: false };
  const own = S.own;
  openSheet(`<h2 class="mt16">Termin vorbereiten</h2>
  <p class="muted">Schreib auf Deutsch, was du sagen willst. Versuch es dann selbst auf Englisch, auch wenn es holpert. ${SAMPLE ? 'Danach hilft die KI.' : 'Die Sprachwerkstatt macht daraus Bausteine, die du anhören und üben kannst.'}</p>
  <div class="warn">Keine Firmennamen, Zahlen oder internen Inhalte eintragen. Schreib es allgemein, zum Beispiel „der neue Ablauf“.</div>
  <label class="f" for="z-de">Das will ich sagen (Deutsch)</label><textarea id="z-de" placeholder="Zum Beispiel: Bitte schickt mir eure Rückmeldung bis Mittwoch."></textarea>
  <label class="f" for="z-try">Mein Versuch auf Englisch <small class="muted">(freiwillig, aber es hilft beim Lernen)</small></label><textarea id="z-try" class="niedrig" placeholder="Please send me …"></textarea>
  <div class="row mt12">${SAMPLE ? `<button class="btn" data-act="z-ki">KI-Hilfe</button>` : ''}<button class="btn sec" data-act="z-selbst">Selbst eintragen</button></div>
  <div id="z-res"></div>
  <h3 class="mt24">Meine Sätze (${own.length})</h3>
  ${own.length ? `<div class="row mt8">${ownNew().length ? `<button class="btn" data-act="own-lernen">${ownNew().length} neue lernen</button>` : ''}<button class="btn sec" data-act="spick">Spickzettel</button><button class="btn sec" data-act="hoer-own">Nachsprechen</button></div><div class="list">${own.map(s => listItem(s)).join('')}</div>` : '<p class="muted">Noch keine eigenen Sätze.</p>'}`, 'Sprechzettel');
}
function autoChunks(en) {
  const parts = en.split(/,\s+/).map((p, i, arr) => i < arr.length - 1 ? p + ',' : p).flatMap(p => { const w = p.split(/\s+/).filter(Boolean); const out = []; for (let i = 0; i < w.length; i += 3) out.push(w.slice(i, i + 3).join(' ')); return out; });
  return parts.map(p => [p, 'f']);
}
function zResHtml(r) {
  const s = { c: r.chunks, laut: r.laut };
  return `<section class="card mt12">
  ${r.feedback ? `<div class="figur w"><img src="../lernwerkstatt/wurm.png" alt="" width="58" height="53"><div class="blase"><b>Prozesswurm</b>${esc(r.feedback)}</div></div>` : ''}
  ${satzHtml(s)}${lautHtml(s)}${r.tip ? `<div class="tip">${esc(r.tip)}</div>` : ''}${playBtns(r.en)}
  <label class="f" for="z-en">Englisch (anpassbar)</label><input type="text" id="z-en" value="${esc(r.en)}">
  <label class="f" for="z-laut">So klingt es (anpassbar)</label><input type="text" id="z-laut" value="${esc(r.laut || '')}">
  <button data-act="z-save" class="btn full mt12">${ico('plus')}In meinen Sprechzettel</button></section>`;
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
  openSheet(`<p class="muted mt12">${S.own.length ? 'Deine eigenen Sätze. Groß zum Ablesen im Termin.' : 'Noch keine eigenen Sätze. Hier sind deine Rettungssätze.'}</p>
  ${l.map(s => `<section class="card"><p lang="en" class="spick">${esc(enOf(s))}</p>${lautHtml(s)}<p class="muted mt4">${esc(fill(s.de))}</p></section>`).join('')}`, 'Spickzettel');
}

/* ---------- Gesprächspartner ---------- */
let G = null;
function gespraechSheet() {
  const gef = `<h3 class="mt16">Geführte Gespräche</h3><p class="muted">Ein Kollege aus einem anderen Team fragt. Du antwortest laut auf Englisch. Danach zeigt dir die Sprachwerkstatt zwei passende Antworten zum Vergleichen.</p>
  <div class="list mt8">${DIALOGE.map(z => `<button class="item" data-act="d-start" data-z="${z.id}"><span><b>${esc(z.titel)}</b><small class="muted">${esc(z.sub)} · ${z.turns.length} Fragen</small></span><i class="chev"></i></button>`).join('')}</div>`;
  const ki = SAMPLE ? `<h3 class="mt24">Freies Gespräch mit dem KI-Kollegen</h3><p class="muted">Er spricht einfaches Englisch und korrigiert dich nie. Er sagt deinen Satz nur einmal richtig zurück.</p>
  <label class="f" for="g-land">Der Kollege kommt aus</label><select id="g-land">${LAENDER.map(l => `<option>${esc(l)}</option>`).join('')}</select>
  <div class="list mt8">${SZENEN.map(z => `<button class="item" data-act="g-start" data-z="${z.id}"><span><b>${esc(z.titel)}</b><small class="muted">${esc(z.sub)}</small></span><i class="chev"></i></button>`).join('')}</div>
  <div class="warn mt12">Keine Firmennamen oder internen Inhalte eingeben. Das Gespräch ist eine Übung.</div>` : '';
  openSheet(`<h2 class="mt16">Gespräch üben</h2><p>Business-Englisch für Besprechung, Videocall und Telefon. Du sprichst, die Sprachwerkstatt hört nicht mit und bewertet nichts.</p>${gef}${ki}`, 'Gespräch');
}
let D = null;
function dStart(id) { D = { z: DIALOGE.find(x => x.id === id), i: 0, auf: false }; dRender(); }
function dAntwort(x) { if (typeof x === 'string') { const s = byId(x); return { en: enOf(s), de: fill(s.de), laut: fill(s.laut), s }; } return x; }
function dRender() {
  const t = D.z.turns[D.i];
  setSheet(`<h2 class="mt16">${esc(D.z.titel)}</h2><p class="muted">Frage ${D.i + 1} von ${D.z.turns.length}</p>
  <div class="chat"><div class="msg ai"><div class="row nowrap"><span lang="en" class="flex1"><b>${esc(t.en)}</b></span><button class="pp" data-say="${esc(t.en)}" ${t.schnell ? '' : 'data-slow="1"'} aria-label="Anhören">${ico('play')}</button></div><details class="ue"><summary>Übersetzung</summary>${esc(t.de)}</details></div></div>
  ${t.schnell ? '<div class="tip">Achtung, dieser Kollege spricht schnell. Genau dafür hast du Rettungssätze.</div>' : ''}
  <p class="lead">Antworte laut auf Englisch. Erst dann die Antwortideen ansehen.</p>
  ${D.auf ? `<div class="list">${t.a.map(dAntwort).map(a => `<div class="item"><button class="pp" data-say="${esc(a.en)}" aria-label="Anhören">${ico('play')}</button><span><b lang="en">${esc(a.en)}</b><small class="muted">${esc(a.de)}</small>${a.laut ? `<small class="laut mt4"><b>SO KLINGT ES</b> ${esc(a.laut)}</small>` : ''}</span></div>`).join('')}</div>
  <p class="muted">Hast du etwas anderes gesagt, das auch passt? Prima. Es gibt nicht die eine richtige Antwort.</p>
  <button class="btn full" data-act="d-weiter">${D.i + 1 < D.z.turns.length ? 'Nächste Frage' : 'Gespräch beenden'}</button>`
      : `<button class="btn full" data-act="d-auf">Antwortideen zeigen</button>`}`);
  if (!D.auf) speak(t.en, !t.schnell);
}
function dWeiter() {
  D.i++; D.auf = false;
  if (D.i < D.z.turns.length) { dRender(); return; }
  markDay(); save();
  setSheet(`<div class="feier"><img src="../lernwerkstatt/wurm-full.png" alt="Der Prozesswurm freut sich" class="feier-img" width="840" height="764"><h2 class="mt12">Gespräch geschafft.</h2><p>${D.z.turns.length} Antworten laut auf Englisch. Das zählt mehr als jede Vokabelliste.</p></div>
  ${figuren(S.days.length + 5)}<div class="row"><button class="btn" data-act="gespraech">Noch ein Gespräch</button><button class="btn sec" data-act="zu">Fertig</button></div>`);
}
function gStart(zid) {
  const z = SZENEN.find(x => x.id === zid), land = $('#g-land', sheet).value;
  G = { z, land, msgs: [{ who: 'ai', en: z.start, de: '', hint: '', sugg: [] }], busy: false, zuege: 0 };
  gRender(); speak(z.start, false);
}
function gRender(focus) {
  const last = G.msgs[G.msgs.length - 1];
  setSheet(`<h2 class="mt16">${esc(G.z.titel)}</h2><p class="muted">Kollege aus ${esc(G.land)} · ${G.zuege} von 6 Antworten</p>
  <div class="chat">${G.msgs.map((m, i) => m.who === 'ai' ? `<div class="msg ai"><div class="row nowrap"><span lang="en" class="flex1">${esc(m.en)}</span><button class="pp" data-say="${esc(m.en)}" aria-label="Anhören">${ico('play')}</button></div>${m.de ? `<details class="ue"><summary>Übersetzung</summary>${esc(m.de)}</details>` : ''}</div>` : `<div class="msg ich" lang="en">${esc(m.en)}</div>`).join('')}
  ${G.busy ? '<div class="msg ai muted">schreibt …</div>' : ''}</div>
  ${last.who === 'ai' && !G.busy ? `${last.hint || last.sugg.length ? `<details class="card klappe"><summary><b>Tipp anzeigen</b> <small class="muted">(erst selbst versuchen)</small></summary>${last.hint ? `<p>${esc(last.hint)}</p>` : ''}<div class="sugg">${last.sugg.map(t => `<button data-act="g-sugg" data-t="${esc(t)}" lang="en">${esc(t)}</button>`).join('')}</div></details>` : ''}
  <label class="f" for="g-in">Deine Antwort auf Englisch</label><textarea id="g-in" lang="en" class="niedrig" placeholder="Sag sie erst laut, dann hier eintippen"></textarea>
  <div class="row mt8"><button class="btn" data-act="g-send">Senden</button>${DICT ? `<button class="btn sec" data-act="g-mic">${ico('mic')}Einsprechen</button>` : ''}<button class="btn ghost" data-act="g-ende">Beenden</button></div>` : ''}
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
    box.innerHTML = `<section class="card mt12"><div class="figur w"><img src="../lernwerkstatt/wurm.png" alt="" width="58" height="53"><div class="blase"><b>Prozesswurm</b>${(r.gut || []).map(x => esc(x)).join('<br>')}</div></div>
    ${G.lern.en ? `<p><b>Dein Satz zum Mitnehmen</b></p><p lang="en" class="gross0">${esc(G.lern.en)}</p><p class="muted mt0">${esc(G.lern.de)}</p>${G.lern.laut ? `<div class="laut"><b>SO KLINGT ES</b><span>${esc(G.lern.laut)}</span></div>` : ''}
    <div class="row mt8"><button class="btn sec" data-say="${esc(G.lern.en)}">${ico('play')}Anhören</button><button class="btn" data-act="g-merk">In meinen Sprechzettel</button></div>` : ''}
    <p class="mt12"><b>${esc(r.mut || '')}</b></p></section><button class="btn sec full" data-act="zu">Fertig</button>`;
  } catch (e) {
    box.innerHTML = `<section class="card"><p><b>Gut gemacht.</b> Du hast ${G.zuege} Antworten auf Englisch gegeben. Das zählt.</p></section><button class="btn sec full" data-act="zu">Fertig</button>`;
  }
}

/* ---------- Atmen ---------- */
let atemStop = true;
function atemSheet() {
  openSheet(`<h2 class="mt16 mitte">Ruhig atmen</h2><div class="atem" id="atem">Bereit?</div><p id="atem-t" class="muted mitte">6 Atemzüge, etwa eine Minute.</p>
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
  openSheet(`<h2 class="mt16">${id ? 'Termin ändern' : 'Englischtermin eintragen'}</h2>
  <label class="f" for="t-d">Datum</label><input type="date" id="t-d" value="${esc(x.d)}" max="${today()}">
  <label class="f">Art</label><div class="seg" data-seg="art">${[['vorbereitet', 'Vorbereitet'], ['spontan', 'Spontan'], ['chat', 'Chat']].map(([k, l]) => `<button data-v="${k}" aria-pressed="${x.art === k}">${l}</button>`).join('')}</div>
  <label class="f">Wie hoch war der Stress?</label><div class="scale" data-scale="stress">${Array.from({ length: 10 }, (_, i) => `<button data-v="${i + 1}" aria-pressed="${x.stress === i + 1}">${i + 1}</button>`).join('')}</div><small class="muted">1 = ganz entspannt · 10 = Herzrasen</small>
  <label class="f">Was hat geholfen?</label><div class="chips" data-chips="helps">${HELPS.map(h => `<button data-v="${esc(h)}" aria-pressed="${x.helps.includes(h)}">${esc(h)}</button>`).join('')}</div>
  <label class="f" for="t-n">Notiz <small class="muted">(ohne Firmeninhalte)</small></label><textarea id="t-n" placeholder="Was lief gut? Was war schwer?">${esc(x.note)}</textarea>
  <div class="row mt12"><button class="btn" data-act="t-save" data-id="${esc(x.id)}">Speichern</button>${id ? `<button class="btn ghost" data-act="t-del" data-id="${esc(x.id)}">Löschen</button>` : ''}</div>`, 'Termin');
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
    `Lektionen geschafft: ${LEKTIONEN.filter(l => lDone(l.id)).length} von ${LEKTIONEN.length}, Abzeichen: ${Object.keys(S.abz).length} von 8`,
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
  openSheet(`<h2 class="mt16">Einstellungen</h2>
  <label class="f" for="s-name">Dein Vorname <small class="muted">(für „My name is …“)</small></label><input type="text" id="s-name" value="${esc(S.name)}" placeholder="Vorname">
  <label class="f">Neue Sätze pro Tag</label>${seg('perDay', [[2, '2'], [3, '3'], [4, '4']])}
  <label class="f">Schriftgröße</label>${seg('size', [['normal', 'Normal'], ['gross', 'Groß'], ['sehrgross', 'Sehr groß']])}
  <label class="f">Abstände zwischen Buchstaben und Zeilen</label>${seg('weit', [['nein', 'Normal'], ['ja', 'Weit']])}
  <label class="f">Deutsche Übersetzung</label>${seg('deAus', [['nein', 'Zeigen'], ['ja', 'Erst antippen']])}
  <label class="f">Lautschrift „So klingt es“</label>${seg('laut', [['ja', 'Zeigen'], ['nein', 'Ausblenden']])}
  <label class="f">Wortart unter den Bausteinen („wer“, „tut“ …)</label>${seg('rollen', [['ja', 'Zeigen'], ['nein', 'Ausblenden']])}
  <label class="f">Farbige Bausteine</label>${seg('farben', [['ja', 'Farbig'], ['nein', 'Einfarbig']])}
  <label class="f">Wackelige Sätze erst aus Bausteinen bauen</label>${seg('bauen', [['ja', 'Ja'], ['nein', 'Nein, gleich frei sprechen']])}
  <label class="f">Deutsch vorlesen beim Abrufen</label>${seg('deVor', [['auto', 'Automatisch'], ['knopf', 'Nur auf Knopfdruck']])}
  <label class="f">Sprechtempo „Anhören“</label>${seg('rate', [[1, 'Normal'], [0.95, 'Etwas ruhiger'], [0.85, 'Ruhig']])}
  <label class="f">Stimme</label>${seg('voice', [['buttery', 'Stimme 1'], ['airy', 'Stimme 2'], ['glassy', 'Stimme 3'], ['rounded', 'Stimme 4']])}
  <button data-say="Good morning, everyone. Thanks for joining." class="btn sec mt8">${ico('play')}Stimme testen</button>
  <label class="f">Darstellung</label>${seg('theme', [['', 'Automatisch'], ['light', 'Hell'], ['dark', 'Dunkel']])}
  ${DICT && DICT.web ? `<label class="f">Spracherkennung bei „Sprich und prüfe“ <small class="muted">(deine Stimme geht dabei an den Hersteller deines Browsers)</small></label>${seg('sr', [['ja', 'Erlaubt'], ['nein', 'Nicht erlaubt']])}` : ''}
  <p class="muted mt16">Tipp: Die Farben haben immer dieselbe Bedeutung. Mehr dazu unter <a href="#hilfe" data-act="zu-hilfe">Hilfe</a>.</p>`, 'Einstellungen');
}
function sucheSheet() {
  openSheet(`<input type="search" id="q" placeholder="Englisch oder Deutsch suchen" autofocus class="mt12" aria-label="Sätze suchen"><div id="q-r" class="list mt12"></div>`, 'Suche');
  sucheRun('');
}
function sucheRun(q) {
  const n = norm(q.trim());
  const l = allSent().filter(s => !n || norm(enOf(s)).includes(n) || norm(fill(s.de)).includes(n)).slice(0, 60);
  $('#q-r', sheet).innerHTML = l.length ? l.map(s => listItem(s)).join('') : '<p class="muted">Nichts gefunden. Versuch ein einzelnes Wort.</p>';
}

/* ---------- Klicks ---------- */
function wackel(el) { el.classList.remove('wackel'); void el.offsetWidth; el.classList.add('wackel'); }
function tippGeben(btn) {
  if (!L || L.ok) return;
  const sc = L.st[L.i], s = byId(sc.id);
  if (['quiz', 'finden', 'luecke'].includes(sc.t)) {
    const falsch = $$('.opt', sheet).filter(b => !b.disabled && !L.sub.o[+b.dataset.i].ok);
    if (falsch.length) { const b = falsch[0]; b.disabled = true; b.classList.add('weg'); }
    if (falsch.length <= 1) btn.disabled = true;
    if (sc.t !== 'luecke') speak(enOf(s), true);
  } else if (sc.t === 'legen') {
    const need = L.sub.done.length, b = $$('.pool .bs', sheet).find(x => !x.classList.contains('used') && s.c[+x.dataset.i][0] === s.c[need][0]);
    if (b) b.click();
  } else if (sc.t === 'farbe') {
    const b = $('.bs[data-ok="1"]', sheet); if (b) b.classList.add('hinweis'); btn.disabled = true;
  }
}
function zielSheet() {
  openSheet(`<h2 class="mt16">Wofür übst du?</h2><p>Ein Ziel mit Datum hilft dranzubleiben. Die Sprachwerkstatt zeigt dir dann, wie viele Wochen noch bleiben.</p>
  <label class="f" for="z-t">Dein Ziel <small>(ohne Firmeninhalte)</small></label><input type="text" id="z-t" maxlength="80" value="${esc(S.ziel.t)}" placeholder="Zum Beispiel: Erster Kick-off auf Englisch">
  <label class="f mt12" for="z-d">Bis wann?</label><input type="date" id="z-d" value="${esc(S.ziel.d)}" min="${today()}">`, 'Dein Ziel');
  setAktion(`<button class="btn full gross" data-act="ziel-save">Speichern</button>`);
}
function wahl(a, o, onOk) {
  const i = +a.dataset.i, rueck = $('#rueck', sheet);
  if (o[i].ok) {
    a.classList.add('richtig'); $$('.opt', sheet).forEach(b => b.disabled = true);
    onOk(true);
  } else {
    a.classList.add('falsch'); a.disabled = true; wackel(a);
    onOk(false);
  }
}
document.addEventListener('click', async ev => {
  const ea = ev.target.closest && ev.target.closest('a[data-erin]');
  if (ea) { S.erin = ea.dataset.erin; save(); return; }
  const say = ev.target.closest('[data-say]');
  if (say) { ev.preventDefault(); speak(say.dataset.say, !!say.dataset.slow, say); return; }
  const et = ev.target.closest('[data-et],[data-etappe]'); if (et) { etappeSheet(+(et.dataset.et || et.dataset.etappe)); return; }
  const sz = ev.target.closest('[data-satz]'); if (sz) { satzKarte(sz.dataset.satz); return; }
  const entry = ev.target.closest('[data-entry]'); if (entry) { terminSheet(entry.dataset.entry); return; }
  const wkb = ev.target.closest('[data-week]'); if (wkb) { toast(`Woche ${wkb.dataset.week}: Sicherheit ${(S.weekly.find(x => x.w === +wkb.dataset.week) || {}).v}`); return; }
  const segb = ev.target.closest('.seg button, .scale button, .chips button');
  if (segb) {
    const grp = segb.parentElement;
    if (grp.dataset.chips) segb.setAttribute('aria-pressed', segb.getAttribute('aria-pressed') !== 'true');
    else { $$('button', grp).forEach(b => b.setAttribute('aria-pressed', b === segb)); }
    if (grp.dataset.set) { const k = grp.dataset.set; let v = segb.dataset.v; if (k === 'perDay' || k === 'rate') v = +v; S.set[k] = v; applySet(); save(); }
    if (grp.dataset.filter === 'st') { BF.st = segb.dataset.v; bibRun(); }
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
    case 'start': { const n = $('#w-name'); if (n) S.name = n.value.trim(); S.start = today(); save(); lektionStart(LEKTIONEN[0]); break; }
    case 'lektion': { const lk = LEKTIONEN.find(l => l.id === a.dataset.l); if (lk) lektionStart(lk); break; }
    case 'lern-einen': lektionStart(null, [a.dataset.id]); break;
    case 'own-lernen': lektionStart(null, ownNew()); break;
    case 'wiederholen': wiederholStart(dueIds()); break;
    case 'frei': wiederholStart(shuffle(allSent().filter(s => seen(s.id)).map(s => s.id)).slice(0, 8)); break;
    case 'weiter': lWeiter(); break;
    case 'laut': L.laut++; lRender(); break;
    case 'sprech': try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch (e) { } sprechRunde(); break;
    case 'sprech-stopp': case 'abruf-stopp': aufnahmeStopp(); break;
    case 'abruf': { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch (e) { } const en = enOf(byId(L.st[L.i].id)); abrufAufnahme({ get: () => L && L.st[L.i] ? L : null, en, rerender: lRender, show: () => { L.ok = true; lRender(); } }); break; }
    case 'w-abruf': { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch (e) { } const en = enOf(byId(R.q[R.i])); abrufAufnahme({ get: () => R, en, rerender: wRender, show: () => { R.shown = true; wRender(); } }); break; }
    case 'meine': { const u = (L && L.url) || (R && R.url); if (u) spieleAufnahme(u); break; }
    case 'drill': drillStart(); break;
    case 'aufw': { const ids = aufwPool(); if (!ids.length) { toast('Lern erst eine Lektion, dann geht das Aufwärmen los.'); break; } closeSheet(); wiederholStart(ids, 'aufw'); break; }
    case 'termin': closeSheet(); terminStart(); break;
    case 't-auf': tAuf(); break;
    case 't-rate': { const id = T.q[T.i]; if (+a.dataset.r === 3) { T.ok++; rate(id, 3, { frei: true }); } else rate(id, 1); T.i++; tRunde(); break; }
    case 'schatz': schatzSheet(); break;
    case 'etappen': etappenSheet(); break;
    case 'nf-gruppe': nfGruppeSheet(+a.dataset.g); break;
    case 'ohrwurm-sheet': ohrwurmSheet(); break;
    case 'tage': tageSheet(); break;
    case 'wackel': { const ids = learnedIds().filter(id => fachVon(id) <= 2); closeSheet(); wiederholStart(shuffle(ids)); break; }
    case 'de-vor': { const id = T ? T.q[T.i] : R ? R.q[R.i] : null; if (id) sprichDe(deVorText(byId(id)), a); break; }
    case 'w-anfang': { if (!R) break; R.anf = true; wRender(); break; }
    case 'drill-auf': drillAuf(); break;
    case 'drill-rate': { if (+a.dataset.r === 3) N.ok++; N.i++; drillRunde(); break; }
    case 'mehr': { MEHR = true; const r = a.closest('.rundrow'); if (r) $$('.extra', r).forEach(x => x.hidden = false); a.remove(); break; }
    case 'leise': LEISE = !LEISE; if (L) lRender(); else if (R) wRender(); break;
    case 'takt': taktSpielen(a.dataset.en); break;
    case 'zeig-de': a.classList.toggle('zu'); break;
    case 'kritzel-neu': L.sub = null; lRender(); break;
    case 'kritzel-ok': kritzelSpeichern(L.st[L.i].id); toast('Gespeichert. Das Bild hilft dir später beim Erinnern.'); lWeiter(); break;
    case 'kurzcheck': { const ids = (S.check && S.check.ids || []).filter(byId); if (S.check) S.check.fertig = true; save(); if (ids.length) wiederholStart(ids); break; }
    case 'ab-gesagt': { const s = byId(L.st[L.i].id); if (L.sub.h >= s.c.length) { L.ok = true; lRender(); speak(enOf(s), false); } else { L.sub.h++; lRender(); } break; }
    case 'mt-gesagt': { const i0 = L.i, en = a.dataset.en; a.disabled = true; await Promise.race([speak(en, false), pause(4500)]); if (!L || L.i !== i0) break; const mu = byId(L.st[L.i].id).muster; L.sub.k++; if (L.sub.k >= mu.vars.length) L.ok = true; lRender(); break; }
    case 'mission': { S.mission.ok = a.dataset.ok === '1'; if (S.mission.ok) S.mission.n = (S.mission.n || 0) + 1; S.mission.gefragt = true; save(); render(); toast(S.mission.ok ? 'Stark. Genau so kommt Englisch in den Alltag.' : 'Kein Problem. Heute gibt es eine neue Mission.'); break; }
    case 'nacht': nachtSheet(); break;
    case 'nacht-stopp': hoerStop = true; stopSpeak(); closeSheet(); break;
    case 'ohrwurm': ohrwurmSpielen(); break;
    case 'ohrwurm-text': { const t = ohrwurmText(); try { await navigator.clipboard.writeText(t); toast('Text kopiert. In Suno einfügen.'); } catch (e) { toast('Kopieren ging nicht. Text steht im Feld.'); } break; }
    case 'klang': S.set.laut = S.set.laut === 'ja' ? 'nein' : 'ja'; save(); applySet(); $$('[data-act="klang"]', sheet).forEach(b => b.setAttribute('aria-pressed', S.set.laut === 'ja')); break;
    case 'de-toggle': S.set.deAus = S.set.deAus === 'ja' ? 'nein' : 'ja'; save(); applySet(); $$('[data-act="de-toggle"]', sheet).forEach(b => b.setAttribute('aria-pressed', S.set.deAus === 'ja' ? 'false' : 'true')); break;
    case 'de-zeig': if (S.set.deAus === 'ja') { a.classList.toggle('tr'); } break;
    case 'tipp': tippGeben(a); break;
    case 'stolper': { const ids = stolperIds(); if (ids.length) wiederholStart(ids); else toast('Gerade keine Stolpersätze. Stark.'); break; }
    case 'ziel': zielSheet(); break;
    case 'ziel-save': { S.ziel = { t: ($('#z-t', sheet).value || '').trim().slice(0, 80), d: $('#z-d', sheet).value || '' }; save(); closeSheet(); render(); toast(S.ziel.t ? 'Ziel gespeichert.' : 'Ziel entfernt.'); break; }
    case 'd-kachel': openSheet('', 'Gespräch'); dStart(a.dataset.z); break;
    case 'zeigen': L.ok = true; lRender(); speak(enOf(byId(L.st[L.i].id)), false); break;
    case 'wahl': { if (!L || !L.sub) break; wahl(a, L.sub.o, ok => { if (ok) { const sc = L.st[L.i]; if (sc.t === 'luecke') { L.ok = true; lRender(); } richtigWeiter(enOf(byId(sc.id))); } else { L.fehler++; stolperAdd(L.st[L.i].id); } }); break; }
    case 'qwahl': { wahl(a, Q.o, async ok => { if (ok) { if (!Q.versuch) Q.ok++; Q.done = true; setAktion(`<button class="btn full gross richtig" data-act="q-weiter">${ico('check')}Richtig · weiter</button>`); const i = Q.i; await Promise.race([speak(enOf(byId(Q.q[i])), false), new Promise(r => setTimeout(r, 4500))]); if (!Q || Q.i !== i) return; const qb = $('#ak .richtig', sheet); if (qb) qb.classList.add('laeuft'); setTimeout(() => { if (Q && Q.i === i && Q.done && !sheet.hidden) qWeiter(); }, 1600); } else Q.versuch++; }); break; }
    case 'q-weiter': qWeiter(); break;
    case 'quiz': quizStart(); break;
    case 'hoeren': hoerenSheet(); break;
    case 'aussprache': ausspracheSheet(); break;
    case 'bibliothek': bibliothekSheet(); break;
    case 'rate': {
      const r = +a.dataset.r;
      if (L) { const sc = L.st[L.i]; rate(sc.id, r); if (r < 3) { L.again = L.again || {}; if ((L.again[sc.id] || 0) < 2) { L.again[sc.id] = (L.again[sc.id] || 0) + 1; L.st.splice(Math.min(L.i + 3, L.st.length), 0, { t: 'abrufen', id: sc.id, warm: sc.warm, nochmal: 1 }); } } lWeiter(); }
      else if (R) { const id = R.q[R.i]; rate(id, r, { frei: true }); R.n++; if (r < 3) { R.cnt = R.cnt || {}; if (!R.cnt[id]) { R.cnt[id] = 1; R.q.splice(Math.min(R.i + 4, R.q.length), 0, id); } else toast('Kein Problem. Der Satz kommt morgen wieder.'); } R.i++; R.shown = false; R.url = null; R.ab = null; R.anf = false; R.mix = null; R.leg = []; if (R.i >= R.q.length) wFertig(); else wRender(); }
      break;
    }
    case 'w-bau': {
      if (!R || !R.mix) break; const s = byId(R.q[R.i]), j = +a.dataset.j, soll = R.leg.length;
      if (j === soll || fill(s.c[j][0]) === fill(s.c[soll][0])) {
        R.leg.push(j === soll ? j : soll);
        if (R.leg.length >= s.c.length) { R.shown = true; stopSpeak(); wRender(); speak(enOf(s), false); }
        else wRender();
      } else { a.classList.remove('wackel'); void a.offsetWidth; a.classList.add('wackel'); R.bauFehler = (R.bauFehler || 0) + 1; }
      break;
    }
    case 'w-zeigen': R.shown = true; wRender(); speak(enOf(byId(R.q[R.i])), false); break;
    case 'leg': {
      const s = byId(L.st[L.i].id), i = +a.dataset.i, lg = L.sub, need = lg.done.length;
      if (s.c[i][0] === s.c[need][0]) { lg.done.push(i); const fertig = lg.done.length === s.c.length; if (fertig) L.ok = true; lRender(); if (fertig) richtigWeiter(enOf(s)); }
      else { lg.fehler++; L.fehler++; if (lg.fehler === 1) stolperAdd(L.st[L.i].id); wackel(a); if (lg.fehler >= 2) { const right = $$('.pool .bs', sheet).find(b => !b.classList.contains('used') && s.c[+b.dataset.i][0] === s.c[need][0]); if (right) right.classList.add('hl'); } }
      break;
    }
    case 'fc': { if (a.dataset.ok === '1') { L.ok = true; lRender(); richtigWeiter(enOf(byId(L.st[L.i].id))); } else { L.fehler++; wackel(a); } break; }
    case 'sr-ok': S.set.sr = 'ja'; save(); a.closest('#pruef').innerHTML = ''; { const b = $('[data-act=pruef]', sheet); if (b) b.click(); } break;
    case 'mr': aufnahmeToggle(a); break;
    case 'pruef': {
      const s = byId(a.dataset.id), out = $('#pruef', sheet); if (!out) break;
      if (curDict) { try { await DICT.stop(); } catch (e) { } break; }
      if (DICT && DICT.web && S.set.sr !== 'ja') { out.innerHTML = `<div class="warn mt8">Für „Sprich und prüfe“ nutzt die Sprachwerkstatt die Spracherkennung deines Browsers. Je nach Gerät schickt dein Browser deine Stimme dafür an Apple oder Google, auch in die USA. Ausschalten kannst du das jederzeit in den Einstellungen. <a href="../datenschutz/#sprachwerkstatt" target="_blank" rel="noopener">Datenschutz</a> <div class="row mt8"><button class="btn" data-act="sr-ok">Einverstanden, starten</button></div></div>`; break; }
      knopf(a, 'x', 'Stopp'); out.innerHTML = '<p class="muted">Sprich jetzt den Satz.</p>';
      const show = (txt, fertig) => { const v = vergleich(enOf(s), txt); out.innerHTML = `<div class="worte" lang="en">${v.z.map((w, i) => `<span class="${v.marks[i] ? 'ok' : ''}">${esc(w)}</span>`).join('')}</div>${fertig ? `<p><b>${v.ok} von ${v.z.length} Wörtern erkannt.</b> ${v.ok === v.z.length ? 'Klasse.' : 'Hör dir den Satz noch mal an und versuch es wieder.'} <small class="muted">Die Erkennung ist nicht perfekt.</small></p>` : `<p class="muted">${esc(txt)}</p>`}`; };
      const ok = dictStart(t => show(t, false), (fin, err) => { knopf(a, 'check', 'Prüfen'); if (err === 'not_granted') out.innerHTML = '<p class="muted">Das Mikrofon ist nicht freigegeben. Nimm dich stattdessen auf.</p>'; else if (!fin) out.innerHTML = `<p class="muted">Ich habe nichts gehört. Tipp noch mal und sprich gleich danach los.${IOS ? ' Auf dem iPhone muss die Diktierfunktion an sein: Einstellungen, Allgemein, Tastatur, Diktierfunktion.' : ''}</p>`; else show(fin, true); });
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
    case 'hoer': { let ids = allSent().filter(s => seen(s.id)).map(s => s.id); if (!ids.length) ids = SENT.filter(s => s.e === 1).map(s => s.id); hoerSheet(ids, 'Nachsprechen am Stück'); break; }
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
      openSheet(`<h2 class="mt16">${act === 'liste-sicher' ? 'Diese Sätze sitzen sicher' : 'Gelernte Sätze'}</h2><div class="list mt12">${l.map(listItem).join('') || '<p class="muted">Noch keine.</p>'}</div>`, 'Sätze'); break;
    }
    case 'bericht': openSheet(`<h2 class="mt16">Pilotbericht</h2><p class="muted">Zum Weitergeben, zum Beispiel an die Beratung beim Bundesverband. Ohne Namen, ohne Firmeninhalte.</p><textarea id="b-t" class="hoch" readonly>${esc(bericht())}</textarea><button class="btn full mt8" data-act="b-copy">Kopieren</button>`, 'Bericht'); break;
    case 'b-copy': kopiere($('#b-t', sheet).value); break;
    case 'sicherung': openSheet(`<h2 class="mt16">Sicherung</h2><p>Kopier deinen ganzen Stand als Text und heb ihn auf, zum Beispiel in einer Notiz. Zum Einspielen fügst du ihn unten wieder ein.</p>
      <button class="btn full" data-act="s-copy">Stand kopieren</button>
      <label class="f" for="s-in">Sicherung einspielen</label><textarea id="s-in" placeholder="Gesicherten Text hier einfügen"></textarea><button class="btn sec full mt8" data-act="s-in">Einspielen</button>
      <h3 class="mt24">Neu anfangen</h3><p class="muted">Löscht deinen ganzen Stand.</p><button class="btn ghost" data-act="s-reset">Alles zurücksetzen</button>`, 'Sicherung'); break;
    case 's-copy': kopiere(JSON.stringify(S)); break;
    case 's-in': { try { const o = JSON.parse($('#s-in', sheet).value); if (!o || typeof o !== 'object' || !o.set) throw 0; S = merge(o); save(); applySet(); closeSheet(); toast('Sicherung eingespielt.'); } catch (e) { toast('Das sieht nicht wie eine Sicherung aus.'); } break; }
    case 's-reset': { if (a.dataset.sure) { S = merge(null); save(); applySet(); closeSheet(); toast('Alles zurückgesetzt.'); } else { a.dataset.sure = '1'; a.textContent = 'Wirklich alles löschen?'; } break; }
  }
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.matches('[data-act=aufnahme]') && t.files && t.files[0]) {
    const url = URL.createObjectURL(t.files[0]), s = L ? byId(L.st[L.i].id) : null;
    $('#rec', sheet).innerHTML = `<p><b>Deine Aufnahme</b></p><audio controls src="${url}"></audio>${s ? `<button class="btn sec" data-say="${esc(enOf(s))}">${ico('play')}Vorbild anhören</button>` : ''}`;
  }
  if (t.id === 's-name') { S.name = t.value.trim(); save(); }
  if (t.id === 'b-e') { BF.e = +t.value; bibRun(); }
});
document.addEventListener('input', ev => { if (ev.target.id === 'q') sucheRun(ev.target.value); if (ev.target.id === 'b-q') { BF.q = ev.target.value; bibRun(); } });
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && !sheet.hidden) closeSheet();
  if (ev.key === 'Enter' && ev.target.id === 'g-in' && (ev.ctrlKey || ev.metaKey)) gSend();
});
$('#b-set').addEventListener('click', setSheetUi);
$('#b-suche').addEventListener('click', sucheSheet);
window.addEventListener('hashchange', () => { if (!sheet.hidden) closeSheet(); else render(); window.scrollTo(0, 0); });
window.__sw = { get L() { return L; }, get S() { return S; }, byId, fill };
render();
initCaps();
}

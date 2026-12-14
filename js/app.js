// Mission Molekül – Hauptprogramm (Zustand, Navigation, Ansichten)
import { $, h, esc, rich, toast, modal, confetti, beep, sound, de } from './util.js';
import { STATIONEN, FREI, LEVEL } from './data.js';
import { BEGRIFFE } from './begriffe.js';
import { renderTask } from './tasks.js';
import { renderLab, renderExp, LAB_NEED } from './labs.js';
import { api, channel, errText, isMissing } from './online.js';
import { viewBlitz, viewDuelLobby, runDuel, viewTeam, viewBoss } from './games.js';

const KEY = 'zmk9-state';
const S = load();
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return s; } catch { /* neu */ }
  return { v: 1, me: null, prog: { xp: 0, stations: {}, tasks: {}, drops: null, predict: null, blitzBest: 0 }, pending: { xp: 0, games: [] } };
}
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const online = () => !!S.me?.player_id;
const frei = new URLSearchParams(location.search).has('alle');

// ---------------------------------------------------------------------
//  XP, Level, Abgleich mit dem Server
// ---------------------------------------------------------------------
function level(xp = S.prog.xp) {
  let i = 0; while (i + 1 < LEVEL.length && xp >= LEVEL[i + 1][0]) i++;
  const [from, name, icon] = LEVEL[i], to = LEVEL[i + 1]?.[0];
  return { i, name, icon, from, to, pct: to ? ((xp - from) / (to - from)) * 100 : 100 };
}
function addXP(n, game) {
  n = Math.max(0, Math.round(n || 0));
  const before = level().i;
  S.prog.xp += n; S.pending.xp += n;
  if (game) S.pending.games.push(game);
  save(); drawChip();
  if (n) toast(`+${n} XP`, 'xp');
  if (level().i > before) { const L = level(); confetti(); beep('win'); toast(`${L.icon} Neuer Rang: <b>${L.name}</b>!`, 'lvl'); }
  queueSync();
}
// XP für einen Stationsschritt: nur einmal, auch nach „Zurück“ oder Neustart der Station
function earnOnce(key, n) {
  const t = S.prog.tasks ??= {};
  if (key in t) return 0;
  t[key] = n; save();
  if (n) addXP(n);
  return n;
}
let syncT = null;
function queueSync() { clearTimeout(syncT); syncT = setTimeout(flush, 800); }
async function flush() {
  if (!online()) return;
  const stations = Object.fromEntries(Object.entries(S.prog.stations).map(([k, v]) => [k, v.stars || 0]));
  const games = S.pending.games.splice(0);
  const xp = S.pending.xp; S.pending.xp = 0; save();
  try {
    // erster Aufruf trägt XP und Sterne, weitere zählen nur gespielte Runden
    await api.sync(S.me, xp, stations, games[0] || null);
    for (const g of games.slice(1)) await api.sync(S.me, 0, {}, g);
  } catch (e) {
    S.pending.xp += xp; S.pending.games.push(...games); save();
    if (String(e?.message).includes('BAD_PLAYER')) { toast(errText(e), 'warn'); }
  }
}
addEventListener('online', flush);

// ---------------------------------------------------------------------
//  Lobby (Anwesenheit der Klasse, Duell-Einladungen)
// ---------------------------------------------------------------------
let lobby = null, status = 'frei';
function startLobby() {
  if (!online() || lobby) return;
  lobby = channel(`zmk-lobby-${S.me.class_id}`, S.me.player_id, {
    track: () => ({ alias: S.me.alias, status, lvl: level().icon + ' ' + level().name }),
    msg: onLobbyMsg,
    presence: () => dispatchEvent(new Event('zmk-lobby')),
  });
  lobby?.ready.catch(() => { lobby = null; });
}
function setStatus(s) { status = s; lobby?.track({ alias: S.me.alias, status, lvl: level().icon + ' ' + level().name }); }
const pendingInv = {};
function invite(m) {
  const id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random();
  const seed = Math.floor(Math.random() * 2 ** 31);
  pendingInv[id] = { opp: { key: m.key, alias: m.alias }, seed };
  lobby.send({ t: 'inv', to: m.key, from: S.me.player_id, alias: S.me.alias, id, seed });
  const close = modal(h('div', { class: 'center' }, h('h3', {}, `⚔️ Herausforderung an ${m.alias} gesendet`), h('p', {}, 'Warte auf Antwort …'),
    h('button', { class: 'btn', onclick: () => { delete pendingInv[id]; lobby.send({ t: 'inv-x', to: m.key, id }); close(); } }, 'Zurückziehen')), { closable: false });
  pendingInv[id].close = close;
  setTimeout(() => { if (pendingInv[id]) { pendingInv[id].close(); delete pendingInv[id]; toast(`${esc(m.alias)} hat nicht reagiert.`, 'warn'); } }, 25000);
}
let invClose = null;
function onLobbyMsg(m) {
  if (m.to !== S.me.player_id) return;
  if (m.t === 'inv') {
    if (status !== 'frei' || !offen('spiele')) { lobby.send({ t: 'inv-re', to: m.from, id: m.id, ok: false, busy: true }); return; }
    beep('tick');
    invClose?.();
    invClose = modal(h('div', { class: 'center' }, h('div', { class: 'bigicon' }, '⚔️'), h('h3', {}, `${m.alias} fordert dich zum Molekül-Duell heraus!`),
      h('div', { class: 'row-btns' },
        h('button', { class: 'btn primary', onclick: () => { invClose(); lobby.send({ t: 'inv-re', to: m.from, id: m.id, ok: true }); go(`#/duell/${m.id}/${m.seed}/${m.from}/${encodeURIComponent(m.alias)}`); } }, 'Annehmen'),
        h('button', { class: 'btn', onclick: () => { invClose(); lobby.send({ t: 'inv-re', to: m.from, id: m.id, ok: false }); } }, 'Ablehnen'))), { closable: false });
    setTimeout(() => invClose?.(), 20000);
  }
  if (m.t === 'inv-x') invClose?.();
  if (m.t === 'inv-re') {
    const p = pendingInv[m.id]; if (!p) return;
    p.close(); delete pendingInv[m.id];
    if (m.ok) go(`#/duell/${m.id}/${p.seed}/${p.opp.key}/${encodeURIComponent(p.opp.alias)}`);
    else toast(m.busy ? `${esc(p.opp.alias)} ist gerade beschäftigt.` : `${esc(p.opp.alias)} hat abgelehnt.`, 'warn');
  }
}

// ---------------------------------------------------------------------
//  Freigaben durch die Lehrkraft (Spiele, virtuelles Labor)
//  Standard: gesperrt. Ohne Anmeldung bleibt beides gesperrt.
// ---------------------------------------------------------------------
const offen = (was) => online() && !!S.flags?.[was];
async function ladeFreigaben() {
  if (!online() || document.hidden) return;
  const me = S.me;
  let f;
  try { f = await api.flags(me); } catch (e) {
    if (!isMissing(e)) return; // z. B. kein Netz: letzten Stand behalten
    f = { spiele: true, labor: true }; // Datenbank noch ohne Freigaben: nichts sperren
  }
  if (S.me !== me || !f) return;
  const neu = ['spiele', 'labor'].filter((k) => !!f[k] !== !!S.flags?.[k]);
  if (!neu.length) return;
  S.flags = { spiele: !!f.spiele, labor: !!f.labor }; save();
  neu.forEach((k) => toast(`${k === 'spiele' ? '🎮 Spiele' : '🔬 Virtuelles Labor'}: ${S.flags[k] ? 'freigegeben' : 'gesperrt'}`, S.flags[k] ? 'xp' : 'warn'));
  dispatchEvent(new Event('zmk-flags'));
}
setInterval(ladeFreigaben, 5000);
document.addEventListener('visibilitychange', ladeFreigaben);
// Stationen bauen nur ihren Labor-Schritt neu auf, alle anderen Ansichten werden neu gezeichnet
addEventListener('zmk-flags', () => { if (!['station', 'rang', 'begriffe'].includes(location.hash.replace(/^#\/?/, '').split('/')[0])) route(); });
const gesperrt = (titel) => h('div', { class: 'card center' }, h('div', { class: 'bigicon' }, '🔒'), h('h3', {}, titel),
  h('p', {}, online() ? 'Frau Hopf gibt das frei. Die Seite öffnet sich dann von selbst.' : 'Melde dich mit dem Klassencode an, damit Frau Hopf die Freigabe erteilen kann.'));

// ---------------------------------------------------------------------
//  Navigation
// ---------------------------------------------------------------------
let leaveFns = [];
const ctx = {
  S, save, addXP, online, go, setStatus, invite,
  get me() { return S.me; }, get lobby() { return lobby; },
  onLeave: (fn) => leaveFns.push(fn),
  logout,
};
function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
addEventListener('hashchange', route);
function route() {
  leaveFns.forEach((f) => { try { f(); } catch { /* egal */ } }); leaveFns = [];
  document.querySelectorAll('.modal-wrap:not(.keep)').forEach((m) => m.remove());
  const main = $('#main'); main.innerHTML = '';
  window.scrollTo({ top: 0 });
  if (!S.me) return viewLogin(main);
  const p = location.hash.replace(/^#\/?/, '').split('/');
  document.querySelectorAll('.tabs a').forEach((a) => a.classList.toggle('on', a.dataset.tab === (p[0] || 'karte') || (a.dataset.tab === 'spiele' && p[0] === 'duell')));
  if (((p[0] === 'spiele' && p[1]) || p[0] === 'duell') && !offen('spiele')) return main.append(gesperrt('Die Spiele sind noch gesperrt'));
  switch (p[0]) {
    case 'station': return viewStation(main, p[1]);
    case 'begriffe': return viewBegriffe(main);
    case 'spiele':
      if (p[1] === 'blitz') return viewBlitz(main, ctx);
      if (p[1] === 'duell') return viewDuelLobby(main, ctx);
      if (p[1] === 'team') return viewTeam(main, ctx);
      if (p[1] === 'boss') return viewBoss(main, ctx);
      return viewSpiele(main);
    case 'duell': return runDuel(main, ctx, { id: p[1], seed: +p[2], opp: { key: p[3], alias: decodeURIComponent(p[4] || '?') } });
    case 'rang': return viewRang(main);
    default: return viewKarte(main);
  }
}

// ---------------------------------------------------------------------
//  Kopfzeile: Spieler-Chip
// ---------------------------------------------------------------------
function drawChip() {
  const c = $('#chip'); if (!c) return;
  if (!S.me) { c.innerHTML = ''; return; }
  const L = level();
  c.innerHTML = '';
  c.append(h('div', { class: 'chipin' },
    h('span', { class: 'lvlicon', title: L.name }, L.icon),
    h('div', {}, h('b', {}, S.me.alias), h('small', {}, `${L.name}${S.me.class_name ? ' · ' + S.me.class_name : ' · offline'}`),
      h('div', { class: 'xpbar', title: `${S.prog.xp} XP` }, h('i', { style: `width:${L.pct}%` }))),
    h('span', { class: 'xp' }, `${S.prog.xp} XP`),
    h('button', { class: 'iconbtn', title: sound.on ? 'Ton aus' : 'Ton an', 'aria-label': 'Ton an/aus', onclick: (e) => { sound.on = !sound.on; localStorage.setItem('zmk9-sound', sound.on ? '1' : '0'); e.currentTarget.textContent = sound.on ? '🔊' : '🔇'; } }, sound.on ? '🔊' : '🔇'),
    h('button', { class: 'iconbtn', title: 'Abmelden', 'aria-label': 'Abmelden', onclick: () => { if (confirm('Abmelden? Dein Fortschritt bleibt auf diesem Gerät gespeichert' + (online() ? ' und auf dem Server.' : '.'))) logout(); } }, '⏏')));
}
function logout() { lobby?.close(); lobby = null; S.me = null; S.flags = null; save(); drawChip(); go('#/'); }

// ---------------------------------------------------------------------
//  Anmeldung
// ---------------------------------------------------------------------
function viewLogin(root) {
  $('#tabs').hidden = true;
  const code = h('input', { id: 'lcode', autocomplete: 'off', autocapitalize: 'none', placeholder: 'z. B. dipol' });
  const alias = h('input', { id: 'lalias', autocomplete: 'off', maxlength: 20, placeholder: 'Vorname oder Spitzname' });
  const pin = h('input', { id: 'lpin', inputmode: 'numeric', maxlength: 4, pattern: '\\d{4}', placeholder: '••••', class: 'pin' });
  const err = h('p', { class: 'err', 'aria-live': 'polite' });
  const btn = h('button', { class: 'btn primary xl', type: 'submit' }, 'Mission starten 🚀');
  const form = h('form', { class: 'card login', onsubmit: async (e) => {
    e.preventDefault(); err.textContent = ''; btn.disabled = true; btn.textContent = 'Verbinde …';
    try {
      const r = await api.join(code.value, alias.value, pin.value);
      S.me = r; S.flags = null;
      // Server-Stand übernehmen (höherer Wert gewinnt)
      S.prog.xp = Math.max(S.prog.xp, r.xp || 0);
      for (const [k, v] of Object.entries(r.stations || {})) { const s = S.prog.stations[k] || {}; if (!s.done || (s.stars || 0) < v) S.prog.stations[k] = { ...s, stars: v, done: true }; }
      if (S.prog.xp > (r.xp || 0)) S.pending.xp = S.prog.xp - (r.xp || 0);
      save(); startLobby(); queueSync(); ladeFreigaben(); drawChip(); $('#tabs').hidden = false; go('#/karte');
    } catch (e2) { err.textContent = errText(e2); }
    btn.disabled = false; btn.textContent = 'Mission starten 🚀';
  } },
  h('h2', {}, 'Agent:in, melde dich an!'),
  h('label', {}, 'Klassencode', code), h('label', {}, 'Dein Name', alias, h('small', {}, 'Nur Vorname oder Spitzname, kein Nachname!')),
  h('label', {}, '4-stellige PIN', pin, h('small', {}, 'Merk sie dir: Damit kommst du auch auf einem anderen Gerät wieder rein.')),
  err, btn,
  h('div', { class: 'or' }, 'oder'),
  h('button', { class: 'btn ghost', type: 'button', onclick: () => {
    const a = alias.value.trim() || 'Agent:in';
    S.me = { alias: a.slice(0, 20) }; save(); drawChip(); $('#tabs').hidden = false; go('#/karte');
  } }, 'Ohne Anmeldung üben (nur allein, ohne Duelle)'));
  root.append(h('section', { class: 'hero' },
    h('div', {}, h('p', { class: 'eyebrow' }, 'Chemie · Klasse 9 · Zwischenmolekulare Wechselwirkungen'),
      h('h1', { html: 'Mission <span>Molekül</span>' }),
      h('p', { class: 'sub' }, 'Löse den Fall „Warum schwimmt Eis?“ in sechs Stationen: drei virtuelle Labore, ein echter Versuch, Duelle, Team-Missionen und der Boss-Kampf mit der ganzen Klasse.')),
    form));
}

// ---------------------------------------------------------------------
//  Missionskarte
// ---------------------------------------------------------------------
function isFree(st) {
  if (frei) return true;
  const r = FREI[st.id];
  if (Array.isArray(r)) return r.every((id) => S.prog.stations[id]?.done);
  return r.any.filter((id) => S.prog.stations[id]?.done).length >= r.n;
}
function stars(n) { return [0, 1, 2].map((i) => `<span class="${i < n ? 'on' : ''}">★</span>`).join(''); }
function viewKarte(root) {
  $('#tabs').hidden = false;
  const L = level(), done = STATIONEN.filter((s) => !s.bonus && S.prog.stations[s.id]?.done).length, total = STATIONEN.filter((s) => !s.bonus).length;
  root.append(h('section', { class: 'mapintro' },
    h('div', {}, h('p', { class: 'eyebrow' }, 'Missionskarte'), h('h1', { html: 'Mission <span>Molekül</span>' }),
      h('p', { class: 'sub' }, `${done} von ${total} Stationen geschafft. ${done === total ? '🎉 Fall gelöst!' : 'Weiter geht’s!'}`)),
    h('div', { class: 'rank' }, h('span', { class: 'big' }, L.icon), h('div', {}, h('b', {}, L.name), h('small', {}, L.to ? `noch ${L.to - S.prog.xp} XP bis zum nächsten Rang` : 'Höchster Rang erreicht!'), h('div', { class: 'xpbar' }, h('i', { style: `width:${L.pct}%` }))))));
  const path = h('div', { class: 'path' });
  STATIONEN.forEach((st, k) => {
    const free = isFree(st), p = S.prog.stations[st.id] || {}, lab = st.steps.some((s) => s.k === 'lab');
    const card = h(free ? 'a' : 'div', { class: `stop ${free ? '' : 'locked'} ${p.done ? 'done' : ''} ${st.bonus ? 'bonus' : ''}`, href: free ? `#/station/${st.id}` : null, style: `--i:${k}` },
      h('div', { class: 'num' }, free ? st.icon : '🔒'),
      h('div', { class: 'stxt' },
        h('small', {}, st.bonus ? 'Bonus' : `Station ${st.nr}`),
        h('b', {}, st.titel), h('span', {}, st.kurz),
        h('div', { class: 'tags' }, st.echt ? h('span', { class: 'tag echt' }, '🧪 Echter Versuch') : '', lab ? h('span', { class: 'tag vl' }, '🔬 Virtuelles Labor') : '', h('span', { class: 'tag' }, `⏱ ~${st.min} Min.`))),
      h('div', { class: 'stars', html: p.done ? stars(p.stars || 0) : '' }));
    path.append(card);
  });
  root.append(path);
  root.append(h('section', { class: 'gamesteaser' }, h('h2', {}, 'Spielen & üben'), spielKarten()));
}

// ---------------------------------------------------------------------
//  Station abspielen
// ---------------------------------------------------------------------
function viewStation(root, id) {
  const st = STATIONEN.find((s) => s.id === id);
  if (!st || !isFree(st)) return go('#/karte');
  const prev = S.prog.stations[st.id] || {};
  const first = !prev.done;
  const run = { i: 0, scores: [], xp: 0 };
  let lab = null, bonus = null; // bonus: null = in diesem Durchgang noch nicht abgeschlossen
  const dots = h('div', { class: 'dots' }, ...st.steps.map((_, i) => h('i', { 'data-i': i })));
  const head = h('div', { class: 'sthead' },
    h('a', { href: '#/karte', class: 'back' }, '← Karte'),
    h('div', {}, h('small', {}, st.bonus ? 'Bonus-Station' : `Station ${st.nr}`), h('h2', {}, `${st.icon} ${st.titel}`)), dots);
  const ziel = h('p', { class: 'ziel' }, h('b', {}, '🎯 Lernziel: '), st.ziel);
  const body = h('div', { class: 'stbody' });
  const nav = h('div', { class: 'stnav' });
  root.append(h('section', { class: 'station' }, head, ziel, body, nav));
  ctx.onLeave(() => lab?.destroy());
  const onFlags = () => { if (st.steps[run.i].k === 'lab') show(); };
  addEventListener('zmk-flags', onFlags);
  ctx.onLeave(() => removeEventListener('zmk-flags', onFlags));
  show();
  function show() {
    lab?.destroy(); lab = null;
    const s = st.steps[run.i], key = `${st.id}/${run.i}`;
    dots.querySelectorAll('i').forEach((d, i) => { d.className = i < run.i ? 'past' : i === run.i ? 'now' : ''; });
    body.innerHTML = ''; nav.innerHTML = '';
    const next = h('button', { class: 'btn primary', onclick: () => { if (run.i + 1 < st.steps.length) { run.i++; show(); window.scrollTo({ top: body.offsetTop - 80, behavior: 'smooth' }); } else finish(); } }, run.i + 1 < st.steps.length ? 'Weiter ➜' : 'Station abschließen 🏁');
    if (run.i > 0 && st.steps[run.i - 1].k !== 'task') nav.append(h('button', { class: 'btn ghost', onclick: () => { run.i--; show(); } }, '← Zurück'));
    nav.append(next);
    if (s.k === 'info') {
      body.append(h('div', { class: 'card info' }, h('h3', {}, s.h), h('div', { html: rich(s.html) })));
      if (s.merk) body.querySelector('.info').append(h('button', { class: 'btn ghost sm', onclick: () => window.print() }, '🖨️ Merkkarte drucken'));
    }
    if (s.k === 'task') {
      next.disabled = true;
      const box = h('div', { class: 'card' });
      body.append(box);
      renderTask(box, s, (score, extra) => {
        run.scores.push(score);
        if (first) run.xp += earnOnce(key, Math.round(score * 10));
        if (extra?.predict) { S.prog.predict = extra.predict; save(); }
        next.disabled = false;
      });
    }
    if (s.k === 'lab' && !offen('labor')) {
      next.disabled = first && !frei; // schon geschaffte Stationen lassen sich weiter durchblättern
      body.append(gesperrt('Das virtuelle Labor ist noch gesperrt'));
    } else if (s.k === 'lab') {
      next.disabled = true;
      const need = LAB_NEED[s.lab];
      const prog = h('div', { class: 'labprog' }, h('span', {}), h('div', { class: 'pbar' }, h('i')));
      body.append(h('div', { class: 'card labcard' }, h('h3', {}, s.h), h('p', { class: 'auftrag', html: '📋 ' + s.auftrag }), prog));
      const lb = h('div'); body.querySelector('.labcard').append(lb);
      let got = false;
      lab = renderLab(lb, s.lab, (n) => {
        prog.querySelector('span').textContent = `Laborauftrag: ${Math.min(n, need)} / ${need}`;
        prog.querySelector('i').style.width = Math.min(100, (n / need) * 100) + '%';
        if (n >= need && !got) { got = true; next.disabled = false; prog.classList.add('ok'); if (first) run.xp += earnOnce(key, 15); beep('ok'); }
      });
      prog.querySelector('span').textContent = prog.querySelector('span').textContent || `Laborauftrag: 0 / ${need}`;
      if (!first || frei) next.disabled = false;
    }
    if (s.k === 'exp') {
      next.disabled = !S.prog.drops;
      const box = h('div', { class: 'card exp' }, h('h3', {}, s.h));
      body.append(box);
      renderExp(box, s, {
        saved: S.prog.dropsRaw, predicted: S.prog.predict,
        classAvg: () => classDrops,
        onSave: async (raw, means) => {
          const firstSave = !S.prog.drops;
          S.prog.dropsRaw = raw; S.prog.drops = means; save(); next.disabled = false;
          if (firstSave && first) run.xp += earnOnce(key, 20);
          if (online()) { try { await api.drops(S.me, means); const b = await api.board(S.me); classDrops = b.drops || {}; } catch (e) { toast(errText(e), 'warn'); } }
        },
      });
      box.append(h('button', { class: 'linkbtn', onclick: () => { next.disabled = false; toast('Ohne Messwerte weiter. Die Auswertung geht trotzdem.'); } }, 'Wir konnten nicht messen (z. B. kein Material)'));
      if (online()) api.board(S.me).then((b) => { classDrops = b.drops || {}; }).catch(() => {});
    }
  }
  function finish() {
    const avg = run.scores.length ? run.scores.reduce((a, b) => a + b, 0) / run.scores.length : 1;
    const n = avg >= .9 ? 3 : avg >= .75 ? 2 : avg >= .5 ? 1 : 0;
    const old = prev.stars || 0;
    // Abschluss-XP nur einmal pro Durchgang, auch wenn der Dialog geschlossen und der Knopf erneut geklickt wird
    if (bonus === null) {
      bonus = first ? 30 + n * 10 : Math.max(0, n - old) * 10;
      S.prog.stations[st.id] = { done: true, stars: Math.max(old, n) }; save();
      if (bonus) addXP(bonus); else queueSync();
      confetti(); beep('win');
    }
    const nextSt = STATIONEN.find((x) => isFree(x) && !S.prog.stations[x.id]?.done);
    const close = modal(h('div', { class: 'center' },
      h('div', { class: 'bigicon' }, st.icon), h('h2', {}, `${st.titel}: geschafft!`),
      h('div', { class: 'stars xl', html: stars(n) }),
      h('p', {}, `${de(avg * 100)} % der Aufgaben gelöst · +${run.xp + bonus} XP${!first ? ' (Wiederholung)' : ''}`),
      n < 2 ? h('p', { class: 'muted' }, 'Tipp: Du kannst die Station jederzeit wiederholen und mehr Sterne holen.') : '',
      h('div', { class: 'row-btns' },
        nextSt ? h('button', { class: 'btn primary', onclick: () => { close(); go(`#/station/${nextSt.id}`); } }, `Weiter: ${nextSt.icon} ${nextSt.titel}`) : '',
        h('button', { class: 'btn', onclick: () => { close(); go('#/karte'); } }, 'Zur Karte'))));
  }
}
let classDrops = {};

// ---------------------------------------------------------------------
//  Fachbegriffe (Glossar und Lernkarten)
// ---------------------------------------------------------------------
function viewBegriffe(root) {
  let filter = 'alle', q = '';
  const search = h('input', { type: 'search', placeholder: 'Begriff suchen …', 'aria-label': 'Begriff suchen', oninput: (e) => { q = e.target.value.toLowerCase(); draw(); } });
  const seg = h('div', { class: 'seg' }, ...[['alle', 'Alle'], ['grund', 'Klasse 9'], ['aus', 'Ausblick']].map(([k, l]) => h('button', { type: 'button', class: 'sb' + (k === filter ? ' sel' : ''), onclick: (e) => { filter = k; seg.querySelectorAll('.sb').forEach((b) => b.classList.toggle('sel', b === e.currentTarget)); draw(); } }, l)));
  const grid = h('div', { class: 'cards' });
  root.append(h('section', {}, h('div', { class: 'card' }, h('h2', {}, '📚 Fachbegriffe'), h('p', {}, 'Tippe eine Karte an, um sie umzudrehen. Teste dich selbst: Erst überlegen, dann umdrehen!'), h('div', { class: 'filters' }, search, seg)), grid));
  function draw() {
    grid.innerHTML = '';
    BEGRIFFE.filter((b) => (filter === 'alle' || (filter === 'grund' ? !b.x : b.x)) && (!q || b.t.toLowerCase().includes(q) || b.d.toLowerCase().includes(q)))
      .forEach((b) => {
        const c = h('button', { type: 'button', class: 'flip', 'aria-label': b.t, onclick: () => c.classList.toggle('turned') },
          h('div', { class: 'fin' }, h('div', { class: 'ff' }, b.x ? h('span', { class: 'tag' }, 'Ausblick') : '', h('b', {}, b.t)), h('div', { class: 'fb' }, h('b', {}, b.t), h('p', {}, b.d))));
        grid.append(c);
      });
  }
  draw();
}

// ---------------------------------------------------------------------
//  Spiele
// ---------------------------------------------------------------------
function spielKarten() {
  const zu = !offen('spiele');
  const k = (href, icon, t, sub, who, lock) => h(zu ? 'div' : 'a', { class: 'game' + (lock ? ' needon' : '') + (zu ? ' locked' : ''), href: zu ? null : href }, h('span', { class: 'gicon' }, zu ? '🔒' : icon), h('b', {}, t), h('span', {}, sub), h('small', { class: 'who' }, who));
  return h('div', { class: 'games' },
    k('#/spiele/blitz', '⚡', 'Blitz-Runde', '60 Sekunden Fachbegriffe mit Combo-Bonus', 'allein'),
    k('#/spiele/duell', '⚔️', 'Molekül-Duell', 'Live gegen eine:n Mitschüler:in, 10 Fragen', 'Gruppenmodus · 2 Personen', !online()),
    k('#/spiele/team', '🧑‍🔬', 'Labor-Team-Mission', 'Jede Rolle hat geheime Infos. Nur gemeinsam lösbar!', 'Gruppenmodus · 2–4 Personen', !online()),
    k('#/spiele/boss', '👾', 'Klassen-Boss', 'Die ganze Klasse gegen Professor Unpolar', 'Klassenmodus · startet die Lehrkraft', !online()));
}
function viewSpiele(root) { root.append(h('section', {}, h('div', { class: 'card' }, h('h2', {}, '🎮 Spielen & üben'), offen('spiele') ? '' : h('p', { class: 'note' }, online() ? '🔒 Die Spiele sind noch gesperrt. Frau Hopf gibt sie frei.' : '🔒 Spiele gibt es nur nach Anmeldung mit Klassencode und Freigabe durch Frau Hopf.')), spielKarten())); }

// ---------------------------------------------------------------------
//  Rangliste
// ---------------------------------------------------------------------
async function viewRang(root) {
  const box = h('div', { class: 'card' }, h('h2', {}, '🏆 Rangliste'));
  root.append(box);
  if (!online()) { box.append(h('p', {}, `Ohne Anmeldung gibt es keine Klassen-Rangliste. Deine XP: ${S.prog.xp}`)); return; }
  box.append(h('p', { class: 'muted' }, 'Lade …'));
  try {
    await flush();
    const b = await api.board(S.me);
    box.lastChild.remove();
    const ol = h('ol', { class: 'ranking' });
    b.players.forEach((p, i) => ol.append(h('li', { class: p.me ? 'me' : '' }, h('span', { class: 'pl' }, ['🥇', '🥈', '🥉'][i] || i + 1), h('b', {}, p.alias), h('span', {}, `${level(p.xp).icon} ${p.xp} XP`))));
    box.append(ol);
  } catch (e) { box.lastChild.textContent = errText(e); }
}

// ---------------------------------------------------------------------
//  Start
// ---------------------------------------------------------------------
drawChip();
if (online()) { startLobby(); queueSync(); ladeFreigaben(); }
if (S.me) $('#tabs').hidden = false;
route();

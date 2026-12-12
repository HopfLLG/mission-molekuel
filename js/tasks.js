// Aufgaben-Engine. Jede Aufgabe: erster Versuch zählt voll, Verbesserung zählt halb.
// renderTask(box, task, done) ruft done(score 0..1, extra) genau einmal auf.
import { h, rich, shuffle, beep, fm } from './util.js';
import { FLUESSIGKEITEN, HYDRIDE, HYDRID_AUSREISSER } from './data.js';

export function renderTask(box, task, done) {
  box.innerHTML = '';
  const card = h('div', { class: 'task' });
  card.append(h('p', { class: 'q', html: rich(task.q) }));
  if (task.src) card.append(h('p', { class: 'src' }, 'Aufgabe ' + task.src));
  const body = h('div', { class: 'tbody' });
  const foot = h('div', { class: 'tfoot' });
  const msg = h('div', { class: 'tmsg', 'aria-live': 'polite' });
  card.append(body, msg, foot);
  box.append(card);
  const finish = (score, extra) => {
    if (task.ex) msg.append(h('div', { class: 'ex', html: '💡 ' + rich(task.ex) }));
    done(score, extra);
  };
  const T = { mc, cls: slots, pick: slots, gap: slots, match: slots, order, predict, hydride }[task.t];
  T(task, body, foot, msg, finish);
}

const say = (msg, kind, html) => { msg.className = 'tmsg ' + kind; msg.innerHTML = html; };
const btn = (label, on, cls = 'btn') => h('button', { class: cls, type: 'button', onclick: on }, label);

// ---------- Multiple Choice ----------
function mc(task, body, foot, msg, finish) {
  const order = shuffle(task.opts.map((_, i) => i));
  let sel = null, tries = 0;
  const list = h('div', { class: 'opts' });
  const els = order.map((i) => {
    const b = h('button', { class: 'opt', type: 'button', html: rich(task.opts[i]), onclick: () => { if (b.disabled) return; sel = i; els.forEach((x) => x.classList.toggle('sel', x === b)); check.disabled = false; } });
    b.dataset.i = i; list.append(b); return b;
  });
  body.append(list);
  const check = btn('Prüfen', () => {
    if (sel == null) return;
    tries++;
    const ok = sel === task.a;
    const el = els.find((x) => +x.dataset.i === sel);
    if (ok) {
      el.classList.add('ok'); beep('ok');
      say(msg, 'good', tries === 1 ? '✅ Richtig!' : '✅ Jetzt stimmt es!');
      end(tries === 1 ? 1 : .5);
    } else {
      el.classList.add('bad'); el.disabled = true; beep('bad');
      const fb = task.fb?.[sel];
      if (tries === 1) { say(msg, 'warn', '❌ Noch nicht. ' + (fb ? rich(fb) : '') + ' <b>Ein Versuch noch!</b>'); sel = null; check.disabled = true; els.forEach((x) => x.classList.remove('sel')); }
      else { els.find((x) => +x.dataset.i === task.a).classList.add('ok'); say(msg, 'bad', '❌ ' + (fb ? rich(fb) : '') + ' Die richtige Antwort ist markiert.'); end(0); }
    }
  }, 'btn primary');
  check.disabled = true;
  foot.append(check);
  function end(s) { els.forEach((x) => (x.disabled = true)); check.remove(); finish(s); }
}

// ---------- Zeilen mit Auswahl (cls, pick, match, gap) ----------
function slots(task, body, foot, msg, finish) {
  let S = [];
  if (task.t === 'cls') S = task.items.map(([l, a]) => ({ l, o: task.cats, a }));
  if (task.t === 'pick') S = task.items.map((x) => ({ l: x.l, o: x.o, a: x.a }));
  if (task.t === 'match') { const rights = shuffle(task.pairs.map((p) => p[1])); S = shuffle(task.pairs).map(([l, r]) => ({ l, o: rights, a: rights.indexOf(r), select: true })); }
  if (task.t === 'cls' || task.t === 'match') S = shuffle(S);
  if (task.t === 'gap') {
    const p = h('p', { class: 'gaptext' });
    task.text.split(/(\[[^\]]+\])/).forEach((part) => {
      const m = part.match(/^\[(.+)\]$/);
      if (!m) { p.insertAdjacentHTML('beforeend', rich(part)); return; }
      const opts = m[1].split('|'); const mix = shuffle(opts.map((_, i) => i));
      const s = { o: mix.map((i) => opts[i]), a: mix.indexOf(0), select: true };
      s.el = mkSelect(s); p.append(s.el); S.push(s);
    });
    body.append(p);
  } else {
    const tbl = h('div', { class: 'rows' });
    S.forEach((s) => {
      const row = h('div', { class: 'row' }, h('div', { class: 'rl', html: rich(s.l) }));
      if (s.select) { s.el = mkSelect(s); row.append(s.el); }
      else {
        const seg = h('div', { class: 'seg' });
        s.btns = s.o.map((o, i) => { const b = h('button', { type: 'button', class: 'sb', html: rich(o), onclick: () => { if (s.locked) return; s.v = i; s.btns.forEach((x) => x.classList.toggle('sel', x === b)); upd(); } }); seg.append(b); return b; });
        row.append(seg); s.el = row;
      }
      s.row = row; tbl.append(row);
    });
    body.append(tbl);
  }
  function mkSelect(s) {
    const sel = h('select', { class: 'gap', 'aria-label': 'Auswahl' }, h('option', { value: '' }, '…'), ...s.o.map((o, i) => h('option', { value: i }, o.replace(/[{}]/g, ''))));
    sel.addEventListener('change', () => { s.v = sel.value === '' ? undefined : +sel.value; upd(); });
    return sel;
  }
  let tries = 0, c1 = 0;
  const check = btn('Prüfen', run, 'btn primary'); check.disabled = true; foot.append(check);
  function upd() { check.disabled = S.some((s) => s.v === undefined && !s.locked); }
  function mark(s, ok) {
    const t = s.btns ? s.row : s.el;
    t.classList.remove('ok', 'bad'); t.classList.add(ok ? 'ok' : 'bad');
  }
  function run() {
    tries++;
    let c = 0;
    S.forEach((s) => {
      if (s.locked) return;
      const ok = s.v === s.a;
      mark(s, ok);
      if (ok) { c++; s.locked = true; lock(s); }
    });
    if (tries === 1) c1 = c;
    const n = S.length, left = S.filter((s) => !s.locked);
    if (!left.length) { beep('ok'); say(msg, 'good', tries === 1 ? `✅ Alles richtig! (${n}/${n})` : '✅ Jetzt ist alles richtig!'); return end(tries === 1 ? 1 : (c1 + .5 * (n - c1)) / n); }
    if (tries === 1) {
      beep('bad'); say(msg, 'warn', `${c} von ${n} richtig. Die roten Felder kannst du einmal verbessern.`);
      left.forEach((s) => { s.v = undefined; if (s.btns) s.btns.forEach((b) => b.classList.remove('sel')); else s.el.value = ''; });
      check.textContent = 'Verbessern'; upd();
    } else {
      left.forEach((s) => { lock(s); reveal(s); });
      say(msg, 'bad', `Die richtigen Lösungen sind jetzt eingetragen.`);
      end((c1 + .5 * c) / n);
    }
  }
  function lock(s) { s.locked = true; if (s.btns) s.btns.forEach((b) => (b.disabled = true)); else s.el.disabled = true; }
  function reveal(s) {
    if (s.btns) { s.btns.forEach((b, i) => b.classList.toggle('sel', i === s.a)); s.row.classList.add('rev'); }
    else { s.el.value = s.a; s.el.classList.add('rev'); }
  }
  function end(sc) { check.remove(); finish(sc); }
}

// ---------- Reihenfolge ----------
function order(task, body, foot, msg, finish) {
  const n = task.items.length;
  const pool = h('div', { class: 'pool' }), slotsEl = h('ol', { class: 'olist' });
  const fixed = Array(n).fill(null); let seq = [];
  const chips = shuffle(task.items.map((_, i) => i)).map((i) => {
    const c = h('button', { type: 'button', class: 'chipbtn', html: rich(task.items[i]), onclick: () => { if (c.disabled) return; seq.push(i); c.disabled = true; draw(); } });
    c.dataset.i = i; pool.append(c); return c;
  });
  body.append(h('p', { class: 'hint' }, 'Tippe die Kärtchen nacheinander an.'), pool, slotsEl);
  const reset = btn('↺ Neu ordnen', () => { seq = []; chips.forEach((c) => { if (!fixed.includes(+c.dataset.i)) c.disabled = false; }); draw(); }, 'btn ghost');
  const check = btn('Prüfen', run, 'btn primary');
  foot.append(reset, check);
  let tries = 0, c1 = 0;
  function current() { const out = fixed.slice(); let k = 0; for (let p = 0; p < n; p++) if (out[p] == null) out[p] = seq[k++] ?? null; return out; }
  function draw() {
    slotsEl.innerHTML = '';
    current().forEach((i, p) => slotsEl.append(h('li', { class: 'slot' + (fixed[p] != null ? ' ok' : '') + (i == null ? ' empty' : ''), html: i == null ? '…' : rich(task.items[i]) })));
    check.disabled = current().includes(null);
  }
  function run() {
    tries++;
    const cur = current(); let c = 0;
    cur.forEach((i, p) => { if (fixed[p] == null && i === p) { fixed[p] = p; c++; } });
    if (tries === 1) c1 = c;
    seq = [];
    if (fixed.every((x) => x != null)) { beep('ok'); draw(); say(msg, 'good', tries === 1 ? '✅ Perfekt geordnet!' : '✅ Jetzt stimmt die Reihenfolge!'); return end(tries === 1 ? 1 : (c1 + .5 * (n - c1)) / n); }
    if (tries === 1) {
      beep('bad'); chips.forEach((ch) => { ch.disabled = fixed.includes(+ch.dataset.i); }); draw();
      say(msg, 'warn', `${c} von ${n} Plätzen stimmen (grün). Ordne den Rest neu.`); check.textContent = 'Verbessern';
    } else {
      for (let p = 0; p < n; p++) fixed[p] = p; draw();
      say(msg, 'bad', 'Hier ist die richtige Reihenfolge.'); end((c1 + .5 * c) / n);
    }
  }
  function end(sc) { reset.remove(); check.remove(); chips.forEach((c) => (c.disabled = true)); pool.remove(); finish(sc); }
  draw();
}

// ---------- Vermutung (nicht bewertet) ----------
function predict(task, body, foot, msg, finish) {
  const items = FLUESSIGKEITEN;
  let seq = [];
  const pool = h('div', { class: 'pool' }), list = h('ol', { class: 'olist' });
  const chips = items.map((f, i) => { const c = h('button', { type: 'button', class: 'chipbtn', style: `--c:${f.col}`, onclick: () => { seq.push(i); c.disabled = true; draw(); } }, f.name); pool.append(c); return c; });
  body.append(pool, list);
  const reset = btn('↺ Neu', () => { seq = []; chips.forEach((c) => (c.disabled = false)); draw(); }, 'btn ghost');
  const save = btn('Vermutung festhalten', () => { reset.remove(); save.remove(); chips.forEach((c) => (c.disabled = true)); say(msg, 'good', '📌 Vermutung gespeichert. Jetzt wird gemessen!'); finish(1, { predict: seq.map((i) => items[i].id) }); }, 'btn primary');
  foot.append(reset, save);
  function draw() { list.innerHTML = ''; seq.forEach((i, p) => list.append(h('li', { class: 'slot' }, `${p === 0 ? 'meiste Tropfen: ' : ''}${items[i].name}`))); save.disabled = seq.length < items.length; }
  draw();
}

// ---------- Hydrid-Diagramm: Ausreißer antippen ----------
function hydride(task, body, foot, msg, finish) {
  const W = 560, H = 380, L = 96, R = 96, T = 40, B = 44;
  const x = (p) => L + (p * (W - L - R)) / 3, y = (v) => T + ((110 - v) * (H - T - B)) / 290;
  const sub = (f) => f.replace(/(\d)/g, '<tspan baseline-shift="sub" font-size="9">$1</tspan>');
  let svg = `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Siedetemperaturen der Wasserstoffverbindungen der 4. bis 7. Hauptgruppe">`;
  for (let v = -150; v <= 100; v += 50) svg += `<line x1="${L - 40}" x2="${W - R + 40}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 46}" y="${y(v) + 4}" class="ax" text-anchor="end">${v}</text>`;
  ['2', '3', '4', '5'].forEach((p, i) => (svg += `<text x="${x(i)}" y="${H - 14}" class="ax" text-anchor="middle">${p}. Periode</text>`));
  svg += `<text x="12" y="${(T + H - B) / 2}" class="ax" transform="rotate(-90 12 ${(T + H - B) / 2})" text-anchor="middle">Siedetemperatur in °C</text>`;
  // Legende oben
  HYDRIDE.forEach((g, k) => (svg += `<g transform="translate(${L - 30 + k * 104} 14)"><line x1="0" x2="22" y1="0" y2="0" stroke="${g.col}" stroke-width="3"/><text x="28" y="4" class="ax" fill="${g.col}">${g.g}. Hauptgr.</text></g>`));
  HYDRIDE.forEach((g) => {
    svg += `<polyline fill="none" stroke="${g.col}" stroke-width="2.5" points="${g.pts.map(([, v], i) => `${x(i)},${y(v)}`).join(' ')}"/>`;
    g.pts.forEach(([f, v], i) => {
      const lab = i === 0 ? `<text x="${x(i) - 14}" y="${y(v) + 4}" class="pl" text-anchor="end">${sub(f)}</text>` : i === 3 ? `<text x="${x(i) + 14}" y="${y(v) + 4}" class="pl">${sub(f)}</text>` : '';
      svg += `<g class="pt" data-f="${f}" tabindex="0" role="button" aria-label="${f}: ${v} Grad Celsius"><title>${f}: ${v} °C</title><circle cx="${x(i)}" cy="${y(v)}" r="9" fill="#fff" stroke="${g.col}" stroke-width="3"/>${lab}</g>`;
    });
  });
  svg += '</svg>';
  const wrap = h('div', { class: 'chartwrap', html: svg });
  body.append(wrap);
  const sel = new Set(); let tries = 0, c1 = 0;
  const pts = [...wrap.querySelectorAll('.pt')];
  const toggle = (g) => { if (g.classList.contains('lock')) return; const f = g.dataset.f; if (sel.has(f)) sel.delete(f); else if (sel.size < 3) sel.add(f); g.classList.toggle('sel', sel.has(f)); check.disabled = sel.size !== 3; };
  pts.forEach((g) => { g.addEventListener('click', () => toggle(g)); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(g); } }); });
  const check = btn('Prüfen', () => {
    tries++;
    const good = [...sel].filter((f) => HYDRID_AUSREISSER.includes(f));
    if (tries === 1) c1 = good.length;
    pts.forEach((g) => { const f = g.dataset.f; if (sel.has(f)) { const ok = HYDRID_AUSREISSER.includes(f); g.classList.add(ok ? 'ok' : 'bad'); if (ok) g.classList.add('lock'); } });
    if (good.length === 3) { beep('ok'); say(msg, 'good', tries === 1 ? '✅ Alle drei Ausreißer gefunden!' : '✅ Gefunden!'); return end(tries === 1 ? 1 : (c1 + .5 * (3 - c1)) / 3); }
    if (tries === 1) {
      beep('bad'); [...sel].forEach((f) => { if (!HYDRID_AUSREISSER.includes(f)) { sel.delete(f); const g = pts.find((p) => p.dataset.f === f); g.classList.remove('sel'); setTimeout(() => g.classList.remove('bad'), 900); } });
      say(msg, 'warn', `${good.length} von 3 richtig. Tipp: Schau auf die 2. Periode. Wähle noch einmal.`); check.disabled = true; check.textContent = 'Verbessern';
    } else {
      pts.forEach((g) => { if (HYDRID_AUSREISSER.includes(g.dataset.f)) g.classList.add('ok', 'sel'); });
      say(msg, 'bad', 'Die Ausreißer sind jetzt markiert.'); end((c1 + .5 * (good.length - c1)) / 3);
    }
  }, 'btn primary');
  check.disabled = true; foot.append(check);
  function end(sc) { check.remove(); pts.forEach((g) => g.classList.add('lock')); finish(Math.max(0, sc)); }
}
export { fm };

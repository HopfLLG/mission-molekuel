// Virtuelle Labore. renderLab(box, id, onProgress) -> { destroy(), need }
//  onProgress(anzahl) meldet den Fortschritt; need = benötigte Anzahl
import { h, fm, rich, de, beep, clamp, shuffle } from './util.js';
import { EN, ATOMFARBE, ATOMR, bindungsart, MOLEKUELE, STOFFE, KRAFT, LOESEMITTEL, GELOESTES, FLUESSIGKEITEN } from './data.js';

const METALLE_TUG = ['Na', 'K'];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const LAB_NEED = { tug: 5, dipole: 7, boil: 4, solve: 8 };

export function renderLab(box, id, onProgress) {
  const fn = { tug, dipole, boil, solve }[id];
  return fn(box, onProgress);
}

function canvasFit(cv, w, hgt) {
  const r = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = w * r; cv.height = hgt * r; cv.style.aspectRatio = `${w} / ${hgt}`;
  const g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); return g;
}

// =====================================================================
//  1) Tauzieh-Arena
// =====================================================================
function tug(box, onProgress) {
  const SYM = ['H', 'C', 'N', 'O', 'F', 'S', 'Cl', 'Br', 'I', 'Na', 'K'];
  let A = 'H', B = 'Cl';
  const tested = new Set();
  const pal = (side) => h('div', { class: 'pal' }, ...SYM.map((s) => {
    const b = h('button', { type: 'button', class: 'el', style: `--c:${ATOMFARBE[s]}`, onclick: () => { if (side === 'A') A = s; else B = s; draw(); } }, h('b', {}, s), h('small', {}, de(EN[s], 1)));
    b.dataset.s = s; b.dataset.side = side; return b;
  }));
  const palA = pal('A'), palB = pal('B');
  const stage = h('div', { class: 'tugstage' });
  const out = h('div', { class: 'tugout', 'aria-live': 'polite' });
  box.append(h('div', { class: 'lab tug' },
    h('div', { class: 'palrow' }, h('span', { class: 'pallbl' }, 'Atom links'), palA),
    stage,
    h('div', { class: 'palrow' }, h('span', { class: 'pallbl' }, 'Atom rechts'), palB),
    out));
  stage.innerHTML = `<svg viewBox="0 0 600 220" role="img" aria-label="Tauziehen um das Elektronenpaar">
    <defs><radialGradient id="eg"><stop offset="0" stop-color="#ffe680"/><stop offset="1" stop-color="#ffe680" stop-opacity="0"/></radialGradient></defs>
    <path d="M60 120 Q300 135 540 120" stroke="#b08a56" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="2 9"/>
    <g id="tA"><circle cx="120" cy="120" r="50" class="atom"/><text x="120" y="132" class="asym">H</text><text x="120" y="52" class="charge">δ+</text></g>
    <g id="tB"><circle cx="480" cy="120" r="50" class="atom"/><text x="480" y="132" class="asym">Cl</text><text x="480" y="52" class="charge">δ−</text></g>
    <g id="ep" style="transition: transform .7s cubic-bezier(.3,1.4,.5,1)"><circle cx="300" cy="120" r="34" fill="url(#eg)"/><circle cx="291" cy="120" r="8" fill="#2b2b2b"/><circle cx="309" cy="120" r="8" fill="#2b2b2b"/></g>
    <text x="300" y="205" class="dlabel" id="dl">ΔEN</text></svg>`;
  const $s = (q) => stage.querySelector(q);
  function draw() {
    [palA, palB].forEach((p) => p.querySelectorAll('.el').forEach((b) => b.classList.toggle('sel', b.dataset.s === (b.dataset.side === 'A' ? A : B))));
    const r = bindungsart(A, B), diff = EN[B] - EN[A];
    const ion = r.art === 'ion';
    const metall = r.art === 'metall';
    const shift = ion ? (METALLE_TUG.includes(A) ? 150 : -150) : metall ? 0 : clamp(diff / 1.8, -1, 1) * 120;
    $s('#ep').style.transform = `translateX(${shift}px)`;
    const setAtom = (g, s, x, q) => {
      g.querySelector('circle').setAttribute('fill', ATOMFARBE[s]);
      g.querySelector('circle').setAttribute('r', 30 + (ATOMR[s] || .9) * 28);
      const t = g.querySelector('.asym'); t.textContent = s; t.setAttribute('fill', ['C', 'Br', 'I', 'K', 'Na', 'N'].includes(s) ? '#fff' : '#222');
      const c = g.querySelector('.charge'); c.textContent = q; c.setAttribute('class', 'charge ' + (q.includes('−') ? 'neg' : q.includes('+') ? 'pos' : ''));
      void x;
    };
    let qA = '', qB = '';
    if (r.art === 'polar') { qA = diff > 0 ? 'δ+' : 'δ−'; qB = diff > 0 ? 'δ−' : 'δ+'; }
    if (ion) { qA = METALLE_TUG.includes(A) ? '+' : '−'; qB = METALLE_TUG.includes(B) ? '+' : '−'; }
    setAtom($s('#tA'), A, 120, qA); setAtom($s('#tB'), B, 480, qB);
    $s('#dl').textContent = `ΔEN = |${de(EN[B], 1)} − ${de(EN[A], 1)}| = ${de(r.d, 1)}`;
    const metAtom = ['Na', 'K'].includes(A) ? A : B, nmAtom = metAtom === A ? B : A;
    const msg = metall ? '<b>Zwei Metall-Atome:</b> Hier entsteht eine Metallbindung. Die ist in dieser Einheit kein Thema. Wähle ein Nichtmetall!'
      : ion ? `<b>Ionenbindung!</b> Das Metall-Atom ${metAtom} gibt sein Außenelektron ganz an ${nmAtom} ab. Es entstehen Ionen: ${metAtom}<sup>+</sup> und ${nmAtom}<sup>−</sup>. (Metall + Nichtmetall)`
      : r.art === 'unpolar' ? `<b>${r.txt[0].toUpperCase() + r.txt.slice(1)}.</b> ${r.d === 0 ? 'Beide ziehen gleich stark: Das Elektronenpaar bleibt genau in der Mitte.' : 'Der Unterschied ist so klein, dass das Elektronenpaar praktisch in der Mitte bleibt.'}`
      : `<b>${r.txt[0].toUpperCase() + r.txt.slice(1)}.</b> ${diff > 0 ? B : A} zieht stärker und bekommt <span class="dm">δ−</span>, ${diff > 0 ? A : B} wird <span class="dp">δ+</span>.`;
    out.innerHTML = msg;
    tested.add([A, B].sort().join('-')); onProgress(tested.size);
  }
  draw();
  return { destroy() {} };
}

// =====================================================================
//  2) Dipol-Detektor
// =====================================================================
function ladungen(m) {
  const q = m.atoms.map(() => 0);
  m.bonds.forEach(([i, j]) => {
    const a = m.atoms[i][0], b = m.atoms[j][0], d = EN[b] - EN[a];
    if (Math.abs(d) <= 0.4 + 1e-9) return;
    q[i] += d; q[j] -= d;
  });
  const P = [0, 0, 0], N = [0, 0, 0]; let sp = 0, sn = 0;
  m.atoms.forEach((at, i) => {
    if (q[i] > 0) { sp += q[i]; for (let k = 0; k < 3; k++) P[k] += q[i] * at[k + 1]; }
    if (q[i] < 0) { sn -= q[i]; for (let k = 0; k < 3; k++) N[k] -= q[i] * at[k + 1]; }
  });
  if (sp) for (let k = 0; k < 3; k++) P[k] /= sp;
  if (sn) for (let k = 0; k < 3; k++) N[k] /= sn;
  const mu = [N[0] - P[0], N[1] - P[1], N[2] - P[2]];
  const len = Math.hypot(...mu);
  return { q, P, N, mu, dipol: sp > 0 && len > 0.05, polar: sp > 0 };
}

const SMALL_A = .6;
function dipole(box, onProgress) {
  let cur = MOLEKUELE[0], field = false, showQ = true, showC = false, showLP = false;
  const tested = new Set();
  const chooser = h('div', { class: 'molchooser' }, ...MOLEKUELE.map((m) => {
    const b = h('button', { type: 'button', class: 'molbtn', html: `<b>${fm(m.id)}</b><small>${m.name}</small>`, onclick: () => { cur = m; setup(); } });
    b.dataset.id = m.id; return b;
  }));
  const cv3 = h('canvas', { class: 'cv3', 'aria-label': 'Drehbares Molekülmodell' });
  const cvF = h('canvas', { class: 'cvf', 'aria-label': 'Moleküle zwischen zwei geladenen Platten' });
  const tog = (label, get, set) => { const b = h('button', { type: 'button', class: 'tog', 'aria-pressed': String(get()), onclick: () => { set(!get()); b.setAttribute('aria-pressed', String(get())); } }, label); return b; };
  const fieldBtn = h('button', { type: 'button', class: 'btn field', onclick: () => { field = !field; fieldBtn.classList.toggle('on', field); fieldBtn.textContent = field ? '⚡ Feld AUS' : '⚡ Feld EIN'; if (field) mark(); beep('tick'); } }, '⚡ Feld EIN');
  const info = h('div', { class: 'molinfo', 'aria-live': 'polite' });
  box.append(h('div', { class: 'lab dip' }, chooser,
    h('div', { class: 'dipgrid' },
      h('div', { class: 'panel' }, h('div', { class: 'ptitle' }, 'Modell (dreht sich)'), cv3,
        h('div', { class: 'togs' }, tog('δ-Teilladungen', () => showQ, (v) => (showQ = v)), tog('Ladungsschwerpunkte', () => showC, (v) => (showC = v)), tog('freie Elektronenpaare', () => showLP, (v) => (showLP = v)))),
      h('div', { class: 'panel' }, h('div', { class: 'ptitle' }, 'Feldkammer'), cvF, h('div', { class: 'togs' }, fieldBtn))),
    info));
  const g3 = canvasFit(cv3, 360, 280), gF = canvasFit(cvF, 360, 280);
  let L, copies = [], raf, ang = 0, tmr;
  function mark() {
    clearTimeout(tmr);
    tmr = setTimeout(() => { if (field) { tested.add(cur.id); onProgress(tested.size); chooser.querySelector(`[data-id="${cur.id}"]`).classList.add('done'); } }, 1500);
  }
  function setup() {
    L = ladungen(cur);
    chooser.querySelectorAll('.molbtn').forEach((b) => b.classList.toggle('sel', b.dataset.id === cur.id));
    copies = Array.from({ length: 9 }, (_, i) => ({ x: 60 + (i % 3) * 120 + (Math.random() - .5) * 20, y: 55 + Math.floor(i / 3) * 85 + (Math.random() - .5) * 14, th: Math.random() * Math.PI * 2, w: 0 }));
    const bonds = cur.bonds.map(([i, j]) => `${cur.atoms[i][0]}–${cur.atoms[j][0]}: ΔEN ${de(bindungsart(cur.atoms[i][0], cur.atoms[j][0]).d, 1)}`);
    const uniq = [...new Set(bonds)];
    info.innerHTML = `<b>${cur.name} (${fm(cur.id)})</b> · Form: <b>${cur.form}</b> · Bindungen: ${uniq.join(', ')}`;
    if (field) mark();
  }
  // Projektion: Drehung um y (ang) und feste Neigung um x
  const proj = (p, a, tilt = -.35) => {
    const [x, y, z] = p, ca = Math.cos(a), sa = Math.sin(a);
    const x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    return [x1, y * ct - z1 * st, y * st + z1 * ct];
  };
  function drawMol(g, cx, cy, sc, a, rot2d, small) {
    const tl = small ? -.3 : -.35;
    const P = cur.atoms.map((at) => { const [x, y, z] = proj(at.slice(1), a, tl); const c = Math.cos(rot2d), s = Math.sin(rot2d); return [cx + (x * c - y * s) * sc, cy - (x * s + y * c) * sc, z]; });
    g.lineCap = 'round';
    cur.bonds.forEach(([i, j, n]) => {
      const [x1, y1] = P[i], [x2, y2] = P[j];
      g.strokeStyle = '#6b645c'; g.lineWidth = small ? 3 : 6;
      if (n === 2) { const dx = y2 - y1, dy = x1 - x2, l = Math.hypot(dx, dy) || 1, o = small ? 2.5 : 5; [-1, 1].forEach((k) => { g.beginPath(); g.moveTo(x1 + k * o * dx / l, y1 + k * o * dy / l); g.lineTo(x2 + k * o * dx / l, y2 + k * o * dy / l); g.stroke(); }); }
      else { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
    });
    if (showLP && cur.lp && !small) cur.lp.forEach((lp) => { const [x, y] = proj(lp, a, -.35); const px = cx + x * sc, py = cy - y * sc; g.fillStyle = 'rgba(255,230,128,.55)'; g.beginPath(); g.ellipse(px, py, 13, 9, 0, 0, 7); g.fill(); g.fillStyle = '#2b2b2b'; [-4, 4].forEach((d) => { g.beginPath(); g.arc(px + d, py, 2.6, 0, 7); g.fill(); }); });
    const order = P.map((p, i) => i).sort((i, j) => P[i][2] - P[j][2]);
    order.forEach((i) => {
      const s = cur.atoms[i][0], [x, y, z] = P[i];
      const r = (ATOMR[s] || .6) * sc * (small ? .62 : .62) * (1 + z * .08);
      const grd = g.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r);
      grd.addColorStop(0, '#fff'); grd.addColorStop(.25, ATOMFARBE[s]); grd.addColorStop(1, shade(ATOMFARBE[s]));
      g.fillStyle = grd; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      if (!small) { g.fillStyle = ['C', 'Br', 'I', 'N'].includes(s) ? '#fff' : '#2b2b2b'; g.font = `800 ${Math.max(12, r * .8)}px Nunito, system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + 1); }
      if (showQ && Math.abs(L.q[i]) > 0) {
        g.font = `900 ${small ? 11 : 17}px Nunito, system-ui`; g.fillStyle = L.q[i] > 0 ? '#2f6aa3' : '#c0392b';
        g.textAlign = 'center'; g.fillText(L.q[i] > 0 ? 'δ+' : 'δ−', x + (small ? 0 : r * .9), y - r - (small ? 4 : 8));
      }
    });
    if (showC && L.polar) {
      const c = Math.cos(rot2d), s = Math.sin(rot2d);
      const pt = (p) => { const [x, y] = proj(p, a, tl); return [cx + (x * c - y * s) * sc, cy - (x * s + y * c) * sc]; };
      const [px, py] = pt(L.P), [nx, ny] = pt(L.N);
      const rr = small ? 6 : 11;
      g.lineWidth = 2; g.setLineDash([4, 4]); g.strokeStyle = '#444'; g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); g.setLineDash([]);
      [[px, py, '#2f6aa3', '+', L.dipol ? 0 : -rr * .9], [nx, ny, '#c0392b', '−', L.dipol ? 0 : rr * .9]].forEach(([x, y, col, t, o]) => { g.fillStyle = col; g.beginPath(); g.arc(x + o, y, rr, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `900 ${rr * 1.5}px Nunito`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x + o, y + 1); });
    }
  }
  function frame() {
    ang += reduce ? 0 : .012;
    g3.clearRect(0, 0, 360, 280);
    drawMol(g3, 180, 140, 70, ang, 0, false);
    if (showC) {
      g3.font = '800 14px Nunito'; g3.textAlign = 'center'; g3.fillStyle = L.dipol ? '#c0392b' : '#5e8a2a';
      g3.fillText(!L.polar ? 'keine Teilladungen' : L.dipol ? 'Schwerpunkte getrennt' : 'Schwerpunkte fallen zusammen', 180, 268);
    }
    // Feldkammer
    gF.clearRect(0, 0, 360, 280);
    gF.fillStyle = field ? '#fbe3e1' : '#eee8dc'; gF.fillRect(0, 0, 18, 280);
    gF.fillStyle = field ? '#dce8f5' : '#eee8dc'; gF.fillRect(342, 0, 18, 280);
    gF.font = '900 18px Nunito'; gF.textAlign = 'center'; gF.textBaseline = 'middle';
    for (let y = 30; y < 280; y += 50) { gF.fillStyle = field ? '#c0392b' : '#aaa'; gF.fillText('+', 9, y); gF.fillStyle = field ? '#2f6aa3' : '#aaa'; gF.fillText('−', 351, y); }
    if (field) { gF.strokeStyle = 'rgba(224,163,38,.35)'; gF.lineWidth = 2; for (let y = 20; y < 280; y += 40) { gF.beginPath(); gF.moveTo(24, y); gF.lineTo(336, y); gF.stroke(); gF.beginPath(); gF.moveTo(336, y); gF.lineTo(328, y - 5); gF.lineTo(328, y + 5); gF.fill(); } }
    const mu2 = proj(L.mu, SMALL_A, -.3); const base = Math.atan2(mu2[1], mu2[0]);
    copies.forEach((m) => {
      const noise = reduce ? 0 : (Math.random() - .5) * .16;
      if (field && L.dipol) { const target = Math.PI - base; let d = target - m.th; d = Math.atan2(Math.sin(d), Math.cos(d)); m.w = m.w * .85 + d * .03 + noise * .4; }
      else m.w = m.w * .92 + noise * .5;
      m.th += m.w;
      drawMol(gF, m.x + (reduce ? 0 : (Math.random() - .5) * 1.2), m.y + (reduce ? 0 : (Math.random() - .5) * 1.2), 22, SMALL_A, m.th, true);
    });
    raf = requestAnimationFrame(frame);
  }
  setup(); frame();
  return { destroy() { cancelAnimationFrame(raf); clearTimeout(tmr); } };
}
function shade(hex) { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.round(v * .62)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }

// =====================================================================
//  3) Siede-Duell
// =====================================================================
function boil(box, onProgress) {
  let A = STOFFE.find((s) => s.id === 'CH4'), B = STOFFE.find((s) => s.id === 'H2O'), guess = null, running = false, duels = 0, raf;
  const pick = (side) => {
    const sel = h('select', { class: 'stoffsel', 'aria-label': 'Stoff ' + side, onchange: () => { const s = STOFFE.find((x) => x.id === sel.value); if (side === 'A') A = s; else B = s; reset(); } },
      ...STOFFE.map((s) => h('option', { value: s.id }, `${s.name} (${s.f.replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d])})`)));
    sel.value = (side === 'A' ? A : B).id; return sel;
  };
  const selA = pick('A'), selB = pick('B');
  const cv = h('canvas', { class: 'cvboil', 'aria-label': 'Zwei Kolben werden erwärmt' });
  const gA = h('button', { type: 'button', class: 'btn guess', onclick: () => setGuess('A') });
  const gB = h('button', { type: 'button', class: 'btn guess', onclick: () => setGuess('B') });
  const go = h('button', { type: 'button', class: 'btn primary hot', onclick: start }, '🔥 Heizen!');
  const out = h('div', { class: 'boilout', 'aria-live': 'polite' });
  box.append(h('div', { class: 'lab boil' },
    h('div', { class: 'boilsel' }, h('label', {}, 'Kolben 1', selA), h('span', { class: 'vs' }, 'VS'), h('label', {}, 'Kolben 2', selB)),
    cv,
    h('div', { class: 'boilctl' }, h('span', {}, 'Wer siedet zuerst?'), gA, gB, go),
    out));
  const g = canvasFit(cv, 640, 300);
  let T = -200, parts = [];
  function setGuess(s) { if (running) return; guess = s; gA.classList.toggle('sel', s === 'A'); gB.classList.toggle('sel', s === 'B'); go.disabled = false; }
  function reset() {
    cancelAnimationFrame(raf); running = false; T = -200; guess = null; out.innerHTML = '';
    if (A.id === B.id) { out.innerHTML = '⚠️ Wähle zwei verschiedene Stoffe.'; }
    gA.innerHTML = `${A.name}`; gB.innerHTML = `${B.name}`; gA.classList.remove('sel'); gB.classList.remove('sel');
    go.disabled = true; selA.disabled = selB.disabled = false;
    parts = [A, B].map((s, k) => Array.from({ length: 22 }, (_, i) => ({ k, s, x: 0, y: 0, hx: (i % 6) * 16 - 40 + (Math.floor(i / 6) % 2) * 8, hy: Math.floor(i / 6) * 14, gas: false, vx: 0, vy: 0 })));
    parts = parts.flat(); draw();
  }
  const flask = [170, 470];
  function draw() {
    g.clearRect(0, 0, 640, 300);
    // Thermometer
    const tx = 320, top = 30, bot = 250, yT = bot - ((T + 200) / 320) * (bot - top);
    g.fillStyle = '#efe8d6'; roundRect(g, tx - 12, top - 6, 24, bot - top + 30, 12); g.fill();
    g.fillStyle = '#d9534f'; g.fillRect(tx - 5, yT, 10, bot - yT + 10); g.beginPath(); g.arc(tx, bot + 14, 13, 0, 7); g.fill();
    g.fillStyle = '#34302c'; g.font = '900 22px Nunito'; g.textAlign = 'center'; g.fillText(`${Math.round(T)} °C`, tx, 22);
    [A, B].forEach((s, k) => {
      const cx = flask[k], boiled = T >= s.sdp;
      // Kolben
      g.strokeStyle = '#8a847c'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 18, 40); g.lineTo(cx - 18, 120); g.bezierCurveTo(cx - 95, 150, cx - 95, 262, cx, 262); g.bezierCurveTo(cx + 95, 262, cx + 95, 150, cx + 18, 120); g.lineTo(cx + 18, 40); g.stroke();
      g.fillStyle = boiled ? 'rgba(255,255,255,0)' : 'rgba(159,203,230,.25)';
      g.fillStyle = '#34302c'; g.font = '800 16px Nunito'; g.fillText(s.name, cx, 290);
      if (boiled) { g.fillStyle = '#c0392b'; g.font = '900 15px Nunito'; g.fillText(`siedet bei ${s.sdp} °C!`, cx, 30); }
      // Flamme
      if (running) { g.font = '26px serif'; g.fillText('🔥', cx, 290 - 18 + Math.sin(Date.now() / 90 + k) * 2); }
    });
    parts.forEach((p) => {
      const cx = flask[p.k], s = p.s;
      const jit = clamp((T - s.sdp + 60) / 60, .1, 1) * 2.2 * (reduce ? 0 : 1);
      if (!p.gas && T >= s.sdp && Math.random() < .08) { p.gas = true; p.x = cx + p.hx; p.y = 245 - p.hy; p.vx = (Math.random() - .5) * 3; p.vy = -Math.random() * 3 - 2; }
      let x, y;
      if (p.gas) { p.x += p.vx; p.y += p.vy; if (p.y > 60 && Math.abs(p.x - cx) > 70 * ((p.y - 60) / 200) + 14) p.vx *= -1; x = p.x; y = p.y; }
      else { x = cx + p.hx + (Math.random() - .5) * jit; y = 245 - p.hy + (Math.random() - .5) * jit; }
      if (y < -10) return;
      g.fillStyle = s.k === 2 ? '#d9534f' : s.k === 1 ? '#5fb35a' : '#9b958c';
      g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill();
    });
  }
  function start() {
    if (running || !guess || A.id === B.id) return;
    running = true; go.disabled = true; selA.disabled = selB.disabled = true; out.innerHTML = '';
    const end = Math.max(A.sdp, B.sdp) + 25;
    let last = performance.now();
    const step = (now) => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      T = Math.min(end, T + dt * 55);
      draw();
      if (T < end || parts.some((p) => !p.gas && T >= p.s.sdp)) raf = requestAnimationFrame(step); else finish();
    };
    raf = requestAnimationFrame(step);
  }
  function finish() {
    running = false; duels++; onProgress(duels);
    const first = A.sdp < B.sdp ? 'A' : 'B', lo = first === 'A' ? A : B, hi = first === 'A' ? B : A;
    const ok = guess === first; beep(ok ? 'ok' : 'bad');
    let why;
    if (lo.k !== hi.k && hi.k > lo.k) why = `Zwischen ${hi.name}-Molekülen wirken <b>${KRAFT[hi.k]}</b>, zwischen ${lo.name}-Molekülen ${lo.k === 0 ? '<b>nur schwache Kräfte</b>' : `nur <b>${KRAFT[lo.k]}</b>`}. Stärkerer Zusammenhalt braucht mehr Energie zum Trennen.`;
    else if (lo.k !== hi.k) why = `<b>Überraschung!</b> ${hi.name} hat zwar die schwächere Art von Kräften, aber viel größere Moleküle mit mehr Elektronen (${hi.m} u gegenüber ${lo.m} u). Bei großen Molekülen addieren sich die schwachen Kräfte (Ausblick: Van-der-Waals-Kräfte). Die Regel gilt nur für <b>ähnlich große</b> Moleküle.`;
    else why = `Beide haben dieselbe Art von Kräften (<b>${KRAFT[hi.k]}</b>). Den Unterschied machen Größe und Anzahl der Anziehungsstellen:`;
    const big = Math.max(A.m, B.m) / Math.min(A.m, B.m) > 1.6 && lo.k <= hi.k;
    out.innerHTML = `<div class="${ok ? 'good' : 'warn'}">${ok ? '✅ Richtig getippt!' : '❌ Daneben getippt.'} <b>${lo.name}</b> siedet zuerst (${lo.sdp} °C), ${hi.name} erst bei ${hi.sdp} °C.</div>
      <p>${why}</p><ul class="sinfo"><li><b>${hi.name}:</b> ${hi.info}</li><li><b>${lo.name}:</b> ${lo.info}</li></ul>
      ${big ? '<p class="note">Achtung: Die Moleküle sind unterschiedlich groß. Der Vergleich ist dann nur grob.</p>' : ''}
      <button type="button" class="btn">Neues Duell</button>`;
    out.querySelector('button').onclick = reset;
  }
  reset();
  return { destroy() { cancelAnimationFrame(raf); } };
}
function roundRect(g, x, y, w, hh, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// =====================================================================
//  4) Lösungs-Labor
// =====================================================================
function solve(box, onProgress) {
  let stoff = null, busy = false;
  const tried = new Set();
  const chips = h('div', { class: 'stoffchips' }, ...GELOESTES.map((s) => {
    const b = h('button', { type: 'button', class: 'stoffchip', onclick: () => { if (busy) return; stoff = s; chips.querySelectorAll('.stoffchip').forEach((x) => x.classList.toggle('sel', x === b)); hint.textContent = `Jetzt ein Glas antippen: ${s.name} in Wasser oder in Benzin?`; } }, h('span', { class: 'ico' }, s.icon), s.name);
    b.dataset.id = s.id; return b;
  }));
  const hint = h('p', { class: 'hint' }, '① Stoff wählen · ② Glas antippen · ③ tippen: löst sich der Stoff?');
  const glasses = LOESEMITTEL.map((lm) => {
    const svg = h('div', { class: 'glass', role: 'button', tabindex: '0', 'aria-label': lm.name, html: `<svg viewBox="0 0 160 220"><defs><clipPath id="cl-${lm.id}"><path d="M22 30 L30 200 Q30 210 40 210 H120 Q130 210 130 200 L138 30 Z"/></clipPath></defs>
      <g clip-path="url(#cl-${lm.id})"><rect class="liq" x="0" y="70" width="160" height="160" fill="${lm.col}"/><g class="stuff"></g></g>
      <path d="M22 30 L30 200 Q30 210 40 210 H120 Q130 210 130 200 L138 30" fill="none" stroke="#7d776f" stroke-width="3.5"/>
      <path d="M40 80 L44 190" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/></svg>` });
    const wrap = h('div', { class: 'glasswrap' }, svg, h('div', { class: 'gname' }, h('b', {}, lm.name), h('small', {}, lm.sub)));
    const go = () => choose(lm, wrap);
    svg.addEventListener('click', go); svg.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    return { lm, wrap, svg };
  });
  const ask = h('div', { class: 'solveask', 'aria-live': 'polite' });
  const grid = h('div', { class: 'solvegrid' }, ...glasses.map((g) => g.wrap));
  const table = h('div', { class: 'solvetable' });
  const results = {};
  box.append(h('div', { class: 'lab solve' }, chips, hint, grid, ask, table));
  drawTable();
  function choose(lm, wrap) {
    if (busy) return;
    if (!stoff) { hint.textContent = 'Wähle zuerst oben einen Stoff aus.'; hint.classList.add('shake'); setTimeout(() => hint.classList.remove('shake'), 500); return; }
    busy = true;
    const st = stoff;
    ask.innerHTML = '';
    ask.append(h('p', {}, h('b', {}, `${st.icon} ${st.name} in ${lm.name}: `), 'Was vermutest du?'),
      h('div', { class: 'askbtns' },
        h('button', { type: 'button', class: 'btn', onclick: () => run(true) }, '✔ löst sich / mischt sich'),
        h('button', { type: 'button', class: 'btn', onclick: () => run(false) }, '✘ löst sich nicht')));
    function run(tip) {
      const [res, why, anim] = st[lm.id];
      ask.innerHTML = '<p class="hint">Beobachte das Glas …</p>';
      animate(wrap.querySelector('svg'), st, anim, () => {
        const ok = tip === res; beep(ok ? 'ok' : 'bad');
        ask.innerHTML = `<div class="${ok ? 'good' : 'warn'}">${ok ? '✅ Gut vorhergesagt!' : '❌ Anders als vermutet.'} <b>${st.name}</b> ${res ? (anim === 'mix' ? 'mischt sich mit' : 'löst sich in') : 'löst sich nicht in'} ${lm.name}.</div><p>${rich(why)}</p>`;
        const k = `${st.id}-${lm.id}`;
        if (!tried.has(k)) { tried.add(k); onProgress(tried.size); }
        drawTable(k, ok);
        const again = h('button', { type: 'button', class: 'btn ghost' }, '🧽 Glas spülen');
        again.onclick = () => { wrap.querySelector('.stuff').innerHTML = ''; wrap.querySelector('.liq').setAttribute('fill', lm.col); again.remove(); };
        ask.append(again);
        busy = false;
      });
    }
  }
  function drawTable(k, ok) {
    if (k) results[k] = ok;
    table.innerHTML = `<table><thead><tr><th>Stoff</th>${LOESEMITTEL.map((l) => `<th>${l.name}</th>`).join('')}</tr></thead><tbody>${GELOESTES.map((s) => `<tr><td>${s.icon} ${s.name}</td>${LOESEMITTEL.map((l) => { const key = `${s.id}-${l.id}`; return key in results ? `<td class="${results[key] ? 'ok' : 'bad'}">${s[l.id][0] ? '✔ löslich' : '✘ nicht löslich'}</td>` : '<td class="open">?</td>'; }).join('')}</tr>`).join('')}</tbody></table><p class="note">Grün: richtig vorhergesagt · Rot: anders als vermutet</p>`;
  }
  function animate(svg, st, anim, cb) {
    const g = svg.querySelector('.stuff'), liq = svg.querySelector('.liq');
    g.innerHTML = '';
    if (liq.dataset.base) liq.setAttribute('fill', liq.dataset.base);
    const NS = 'http://www.w3.org/2000/svg';
    const n = st.look === 'chunk' ? 4 : st.look === 'drop' ? 7 : 16;
    const items = Array.from({ length: n }, (_, i) => {
      let e;
      if (st.look === 'grain') { e = document.createElementNS(NS, 'rect'); e.setAttribute('width', 6); e.setAttribute('height', 6); e.setAttribute('fill', st.col); e.setAttribute('stroke', '#b9b2a6'); }
      else if (st.look === 'drop') { e = document.createElementNS(NS, 'ellipse'); e.setAttribute('rx', 7); e.setAttribute('ry', 5); e.setAttribute('fill', st.col); e.setAttribute('stroke', st.id === 'ethanol' ? '#a9c3d6' : '#b8962a'); e.setAttribute('opacity', st.id === 'ethanol' ? .7 : 1); }
      else { e = document.createElementNS(NS, 'rect'); e.setAttribute('width', 18); e.setAttribute('height', 11); e.setAttribute('rx', 3); e.setAttribute('fill', st.col); e.setAttribute('stroke', '#b99a5a'); }
      g.append(e);
      return { e, x: 45 + Math.random() * 65, y: -10 - Math.random() * 40 - i * 4, ty: 0, o: 1 };
    });
    const dur = reduce ? 400 : 2400, t0 = performance.now();
    const surf = 70;
    items.forEach((it, i) => {
      it.ty = anim === 'sink' ? 192 - (i % 4) * 5 - Math.random() * 6 : anim === 'float' || anim === 'layer' ? surf + 2 + Math.random() * 4 : 120 + Math.random() * 70;
      if (anim === 'layer') it.tx = 34 + (i / (n - 1)) * 86;
    });
    let layer;
    if (anim === 'layer') { layer = document.createElementNS(NS, 'rect'); layer.setAttribute('x', 0); layer.setAttribute('y', surf - 2); layer.setAttribute('width', 160); layer.setAttribute('height', 0); layer.setAttribute('fill', st.col); layer.setAttribute('opacity', .9); g.prepend(layer); }
    const step = (now) => {
      const p = clamp((now - t0) / dur, 0, 1), e1 = 1 - Math.pow(1 - Math.min(1, p * 1.6), 3);
      items.forEach((it) => {
        const y = it.y + (it.ty - it.y) * e1;
        let o = 1, x = it.x + (anim === 'layer' ? (it.tx - it.x) * clamp((p - .4) / .5, 0, 1) : 0);
        if (anim === 'dissolve' || anim === 'mix') o = 1 - clamp((p - .45) / .45, 0, 1);
        if (anim === 'layer') o = 1 - clamp((p - .7) / .3, 0, 1);
        const sw = anim === 'mix' ? Math.sin(now / 120 + it.x) * 6 * (1 - p) : 0;
        it.e.setAttribute(st.look === 'drop' ? 'cx' : 'x', x + sw); it.e.setAttribute(st.look === 'drop' ? 'cy' : 'y', y); it.e.setAttribute('opacity', o * (st.id === 'ethanol' ? .7 : 1));
      });
      if (layer) layer.setAttribute('height', 10 * clamp((p - .5) / .4, 0, 1));
      if (anim === 'dissolve' && st.id === 'oel') liq.setAttribute('fill', mix(liq.dataset.base || liq.getAttribute('fill'), '#f2df8c', p * .5, liq));
      if (p < 1) requestAnimationFrame(step); else cb();
    };
    requestAnimationFrame(step);
  }
  function mix(base, col, f, liq) { if (!liq.dataset.base) liq.dataset.base = base; const a = parseInt(liq.dataset.base.slice(1), 16), b = parseInt(col.slice(1), 16); const c = (s) => Math.round(((a >> s) & 255) * (1 - f) + ((b >> s) & 255) * f); return `rgb(${c(16)},${c(8)},${c(0)})`; }
  void shuffle;
  return { destroy() {} };
}

// =====================================================================
//  Tropfen-Challenge: Messwerte (echter Versuch)
// =====================================================================
export function renderExp(box, step, { saved, predicted, onSave, classAvg }) {
  const vals = structuredClone(saved || {});
  box.append(h('div', { class: 'expsteps' }, h('h4', {}, 'Durchführung'), h('ol', {}, ...step.steps.map((s) => h('li', { html: s })))));
  const form = h('div', { class: 'expform' });
  const chart = h('div', { class: 'expchart' });
  const out = h('div', { class: 'expout', 'aria-live': 'polite' });
  FLUESSIGKEITEN.forEach((f) => {
    const v = vals[f.id] || [];
    const inp = (k) => { const i = h('input', { type: 'number', inputmode: 'numeric', min: 0, max: 200, step: 1, value: v[k] ?? '', 'aria-label': `${f.name}, Durchgang ${k + 1}` }); i.addEventListener('input', () => { const n = i.value === '' ? null : Math.round(+i.value); vals[f.id] = vals[f.id] || []; vals[f.id][k] = n != null && n >= 0 && n <= 200 ? n : null; draw(); }); return i; };
    form.append(h('div', { class: 'exprow', style: `--c:${f.col}` }, h('span', { class: 'dot' }), h('b', {}, f.name), inp(0), inp(1), h('span', { class: 'avg', 'data-id': f.id }, '–')));
  });
  const save = h('button', { type: 'button', class: 'btn primary' }, '💾 Messwerte speichern');
  box.append(h('div', { class: 'exphead' }, h('span', {}, 'Flüssigkeit'), h('span', {}, '1. Durchgang'), h('span', {}, '2. Durchgang'), h('span', {}, 'Mittelwert')), form, chart, h('div', { class: 'tfoot' }, save), out);
  const mean = (id) => { const a = (vals[id] || []).filter((x) => x != null); return a.length ? a.reduce((s, x) => s + x, 0) / a.length : null; };
  function draw() {
    FLUESSIGKEITEN.forEach((f) => { const m = mean(f.id); box.querySelector(`.avg[data-id="${f.id}"]`).textContent = m == null ? '–' : de(m, 1); });
    const ms = FLUESSIGKEITEN.map((f) => mean(f.id) ?? 0), cav = classAvg?.() || {};
    if (ms.every((m) => !m) && !Object.keys(cav).length) { chart.innerHTML = '<p class="note center">📊 Hier erscheint euer Diagramm, sobald ihr Werte eintragt.</p>'; save.disabled = true; return; }
    const mx = Math.max(10, ...ms, ...Object.values(cav).map((x) => x?.avg || 0));
    chart.innerHTML = `<svg viewBox="0 0 480 200" role="img" aria-label="Balkendiagramm der Tropfenzahlen">${FLUESSIGKEITEN.map((f, i) => {
      const x = 30 + i * 112, hh = (ms[i] / mx) * 140, c = cav[f.id];
      const ch = c ? (c.avg / mx) * 140 : 0;
      return `<rect x="${x}" y="${160 - hh}" width="${c ? 44 : 70}" height="${hh}" rx="6" fill="${f.col}"/>
        ${ms[i] ? `<text x="${x + (c ? 22 : 35)}" y="${154 - hh}" text-anchor="middle" class="bv">${de(ms[i], 1)}</text>` : ''}
        ${c ? `<rect x="${x + 48}" y="${160 - ch}" width="26" height="${ch}" rx="5" fill="${f.col}" opacity=".45"/><text x="${x + 61}" y="${154 - ch}" text-anchor="middle" class="bv s">Ø${de(c.avg, 0)}</text>` : ''}
        <text x="${x + 37}" y="180" text-anchor="middle" class="bl">${f.name.replace('Wasser + Spülmittel', 'mit Spüli')}</text>`;
    }).join('')}<line x1="20" x2="470" y1="160" y2="160" stroke="#b9b2a6"/></svg>${Object.keys(cav).length ? '<p class="note">Helle Balken: Mittelwert der ganzen Klasse</p>' : ''}`;
    save.disabled = FLUESSIGKEITEN.some((f) => mean(f.id) == null);
  }
  save.onclick = () => {
    const means = Object.fromEntries(FLUESSIGKEITEN.map((f) => [f.id, mean(f.id)]));
    const sorted = [...FLUESSIGKEITEN].sort((a, b) => means[b.id] - means[a.id]).map((f) => f.id);
    let cmp = '';
    if (predicted?.length) { const hit = predicted.filter((id, i) => sorted[i] === id).length; cmp = `<p>Deine Vermutung stimmte an <b>${hit} von 4</b> Plätzen. ${hit === 4 ? '🎯 Volltreffer!' : 'Kein Problem: Genau dafür misst man!'}</p>`; }
    const weird = means.wasser != null && Math.max(...Object.values(means)) !== means.wasser;
    out.innerHTML = `<div class="good">💾 Gespeichert! Reihenfolge (meiste zuerst): <b>${sorted.map((id) => FLUESSIGKEITEN.find((f) => f.id === id).name).join(' › ')}</b></div>${cmp}${weird ? '<p class="note">Wasser liegt bei euch nicht vorn. Waren Münze oder Pipette noch nass oder ölig? Besprecht mögliche Fehlerquellen.</p>' : ''}`;
    onSave(vals, means); draw(); beep('ok');
  };
  draw();
}

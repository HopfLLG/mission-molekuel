// =====================================================================
//  Inhalte: Mission Molekül (Chemie Kl. 9, KLP G9 NRW, IF 8)
//  EN-Werte nach Pauling, auf eine Nachkommastelle gerundet (wie in der EF-Lernseite).
//  Faustregel Kl. 9: Nichtmetall + Nichtmetall -> Elektronenpaarbindung;
//    ΔEN ≤ 0,4: (nahezu) unpolar · ΔEN ≥ 0,5: polar.
//    Metall + Nichtmetall -> Ionenbindung (Elektronenübergang).
//  Texte: {H2O} wird als Formel gesetzt.
// =====================================================================

export const EN = { H: 2.2, C: 2.6, N: 3.0, O: 3.4, F: 4.0, S: 2.6, Cl: 3.2, Br: 3.0, I: 2.7, Na: 0.9, K: 0.8, Mg: 1.3 };
export const METALLE = new Set(['Na', 'K', 'Mg']);
export const ATOMFARBE = { H: '#f3f1ec', C: '#4a4541', N: '#5b7fc4', O: '#d9534f', F: '#8fc46a', Cl: '#5fb35a', S: '#e8c547', Br: '#a8452f', I: '#7b3f8c', Na: '#9a7bd1', K: '#8e6cc7', Mg: '#6fa36a' };
export const ATOMR = { H: .32, C: .55, N: .55, O: .55, F: .5, Cl: .75, S: .75, Br: .85, I: .95 };

export function bindungsart(a, b) {
  const d = Math.round(Math.abs(EN[a] - EN[b]) * 10) / 10;
  if (METALLE.has(a) && METALLE.has(b)) return { d, art: 'metall', txt: 'Metallbindung (hier kein Thema)' };
  if (METALLE.has(a) || METALLE.has(b)) return { d, art: 'ion', txt: 'Ionenbindung' };
  if (d <= 0.4) return { d, art: 'unpolar', txt: d === 0 ? 'unpolare Elektronenpaarbindung' : 'nahezu unpolare Elektronenpaarbindung' };
  return { d, art: 'polar', txt: d >= 1.4 ? 'stark polare Elektronenpaarbindung' : 'polare Elektronenpaarbindung' };
}

// ---------------------------------------------------------------------
//  Moleküle für den Dipol-Detektor (3D-Koordinaten in Å, grob)
// ---------------------------------------------------------------------
const t = 0.63;
export const MOLEKUELE = [
  { id: 'H2O', name: 'Wasser', form: 'gewinkelt', atoms: [['O', 0, .12, 0], ['H', .76, -.47, 0], ['H', -.76, -.47, 0]], bonds: [[0, 1], [0, 2]], lp: [[0, .62, .5], [0, .62, -.5]] },
  { id: 'CO2', name: 'Kohlenstoffdioxid', form: 'linear', atoms: [['C', 0, 0, 0], ['O', -1.16, 0, 0], ['O', 1.16, 0, 0]], bonds: [[0, 1, 2], [0, 2, 2]] },
  { id: 'NH3', name: 'Ammoniak', form: 'pyramidal', atoms: [['N', 0, .25, 0], ['H', .94, -.13, 0], ['H', -.47, -.13, .81], ['H', -.47, -.13, -.81]], bonds: [[0, 1], [0, 2], [0, 3]], lp: [[0, .95, 0]] },
  { id: 'CH4', name: 'Methan', form: 'tetraedrisch', atoms: [['C', 0, 0, 0], ['H', t, t, t], ['H', -t, -t, t], ['H', -t, t, -t], ['H', t, -t, -t]], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]] },
  { id: 'HCl', name: 'Hydrogenchlorid', form: 'linear', atoms: [['H', -.64, 0, 0], ['Cl', .64, 0, 0]], bonds: [[0, 1]] },
  { id: 'CCl4', name: 'Tetrachlormethan', form: 'tetraedrisch', atoms: [['C', 0, 0, 0], ['Cl', 1.02, 1.02, 1.02], ['Cl', -1.02, -1.02, 1.02], ['Cl', -1.02, 1.02, -1.02], ['Cl', 1.02, -1.02, -1.02]], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]] },
  { id: 'CH3Cl', name: 'Chlormethan', form: 'tetraedrisch', atoms: [['C', 0, -.2, 0], ['Cl', 0, 1.55, 0], ['H', 1.03, -.56, 0], ['H', -.51, -.56, .89], ['H', -.51, -.56, -.89]], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]] },
  { id: 'HF', name: 'Fluorwasserstoff', form: 'linear', atoms: [['H', -.46, 0, 0], ['F', .46, 0, 0]], bonds: [[0, 1]] },
  { id: 'Cl2', name: 'Chlor', form: 'linear', atoms: [['Cl', -1, 0, 0], ['Cl', 1, 0, 0]], bonds: [[0, 1]] },
];

// ---------------------------------------------------------------------
//  Stoffe für das Siede-Duell (Siedetemperaturen in °C bei 1013 hPa, gerundet)
//  k: 0 = nur schwache Kräfte (unpolar) · 1 = Dipol-Dipol-Kräfte · 2 = Wasserstoffbrücken
// ---------------------------------------------------------------------
export const STOFFE = [
  { id: 'O2', name: 'Sauerstoff', f: 'O2', sdp: -183, m: 32, k: 0, info: 'unpolare Moleküle, nur schwache Anziehung' },
  { id: 'F2', name: 'Fluor', f: 'F2', sdp: -188, m: 38, k: 0, info: 'unpolare Moleküle, nur schwache Anziehung' },
  { id: 'CH4', name: 'Methan', f: 'CH4', sdp: -162, m: 16, k: 0, info: 'unpolar und symmetrisch, nur schwache Anziehung' },
  { id: 'C3H8', name: 'Propan', f: 'C3H8', sdp: -42, m: 44, k: 0, info: 'unpolar, aber deutlich größere Moleküle mit vielen Elektronen' },
  { id: 'HCl', name: 'Hydrogenchlorid', f: 'HCl', sdp: -85, m: 36.5, k: 1, info: 'Dipol-Moleküle, Dipol-Dipol-Kräfte, aber keine Wasserstoffbrücken (Cl ist nicht N, O oder F)' },
  { id: 'NH3', name: 'Ammoniak', f: 'NH3', sdp: -33, m: 17, k: 2, info: 'Wasserstoffbrücken; N ist weniger elektronegativ als O und hat nur ein freies Elektronenpaar' },
  { id: 'HF', name: 'Fluorwasserstoff', f: 'HF', sdp: 20, m: 20, k: 2, info: 'sehr starke Wasserstoffbrücken (F ist am elektronegativsten), aber nur ein H-Atom pro Molekül' },
  { id: 'H2O', name: 'Wasser', f: 'H2O', sdp: 100, m: 18, k: 2, info: 'jedes Molekül kann bis zu vier Wasserstoffbrücken bilden (2 H-Atome, 2 freie Elektronenpaare)' },
  { id: 'C2H5OH', name: 'Ethanol', f: 'C2H5OH', sdp: 78, m: 46, k: 2, info: 'Wasserstoffbrücken über die OH-Gruppe, aber nur eine OH-Gruppe pro Molekül' },
];
export const KRAFT = ['nur schwache Kräfte', 'Dipol-Dipol-Kräfte', 'Wasserstoffbrücken'];

// Hydride der 4. bis 7. Hauptgruppe (Siedetemperaturen in °C)
export const HYDRIDE = [
  { g: 'IV', col: '#7d776f', pts: [['CH4', -162], ['SiH4', -112], ['GeH4', -88], ['SnH4', -52]] },
  { g: 'V', col: '#5b7fc4', pts: [['NH3', -33], ['PH3', -88], ['AsH3', -62], ['SbH3', -17]] },
  { g: 'VI', col: '#d9534f', pts: [['H2O', 100], ['H2S', -60], ['H2Se', -41], ['H2Te', -2]] },
  { g: 'VII', col: '#5e8a2a', pts: [['HF', 20], ['HCl', -85], ['HBr', -67], ['HI', -35]] },
];
export const HYDRID_AUSREISSER = ['NH3', 'H2O', 'HF'];

// ---------------------------------------------------------------------
//  Lösungs-Labor
// ---------------------------------------------------------------------
export const LOESEMITTEL = [
  { id: 'w', name: 'Wasser', sub: 'polar · Dipol-Moleküle', col: '#bfe0f2' },
  { id: 'b', name: 'Waschbenzin', sub: 'unpolar · Kohlenwasserstoffe', col: '#f6ecc2' },
];
export const GELOESTES = [
  { id: 'salz', name: 'Kochsalz', icon: '🧂', look: 'grain', col: '#ffffff',
    w: [true, 'Die Wasser-Dipole umhüllen die Ionen (Hydrathülle) und lösen sie aus dem Kristall.', 'dissolve'],
    b: [false, 'Unpolare Benzin-Moleküle können die geladenen Ionen nicht anziehen. Das Salz bleibt als Bodensatz liegen.', 'sink'] },
  { id: 'zucker', name: 'Zucker', icon: '🍬', look: 'grain', col: '#fff6e0',
    w: [true, 'Zucker-Moleküle haben viele OH-Gruppen und bilden Wasserstoffbrücken zu den Wasser-Molekülen.', 'dissolve'],
    b: [false, 'Die polaren Zucker-Moleküle halten untereinander stärker zusammen als mit den unpolaren Benzin-Molekülen.', 'sink'] },
  { id: 'oel', name: 'Speiseöl', icon: '🫒', look: 'drop', col: '#e9c94a',
    w: [false, 'Öl-Moleküle sind überwiegend unpolar. Die Wasser-Moleküle halten durch Wasserstoffbrücken zusammen und „drängen“ das Öl hinaus. Öl hat die geringere Dichte und schwimmt oben.', 'layer'],
    b: [true, 'Unpolar und unpolar: Öl und Benzin mischen sich vollständig.', 'dissolve'] },
  { id: 'wachs', name: 'Kerzenwachs', icon: '🕯️', look: 'chunk', col: '#f3ead8',
    w: [false, 'Kerzenwachs (Paraffin) ist unpolar und damit hydrophob. Es hat eine geringere Dichte als Wasser und schwimmt.', 'float'],
    b: [true, 'Paraffin ist unpolar wie Benzin und löst sich darin (langsam). Deshalb entfernt Waschbenzin Wachsflecken.', 'dissolve'] },
  { id: 'ethanol', name: 'Ethanol', icon: '🧴', look: 'drop', col: '#f4f8fb',
    w: [true, 'Die OH-Gruppe bildet Wasserstoffbrücken zu den Wasser-Molekülen: Ethanol und Wasser sind mischbar.', 'mix'],
    b: [true, 'Ethanol hat neben der OH-Gruppe einen unpolaren Teil ({C2H5}). Deshalb mischt es sich auch mit Benzin.', 'mix'] },
];

// ---------------------------------------------------------------------
//  Tropfen-Challenge (echter Versuch)
// ---------------------------------------------------------------------
export const FLUESSIGKEITEN = [
  { id: 'wasser', name: 'Wasser', col: '#6fb3d9' },
  { id: 'spueli', name: 'Wasser + Spülmittel', col: '#9bbf5a' },
  { id: 'oel', name: 'Speiseöl', col: '#e0b23a' },
  { id: 'spiritus', name: 'Brennspiritus', col: '#b58fd1' },
];

// ---------------------------------------------------------------------
//  Abbildungen
// ---------------------------------------------------------------------
const wasserMol = (x, y, r = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
  <line x1="0" y1="0" x2="-17" y2="13" class="bd"/><line x1="0" y1="0" x2="17" y2="13" class="bd"/>
  <circle r="12" fill="#d9534f"/><circle cx="-17" cy="13" r="7" fill="#f3f1ec" stroke="#8a847c"/><circle cx="17" cy="13" r="7" fill="#f3f1ec" stroke="#8a847c"/>
  <text y="4" class="at w">O</text><text x="-17" y="16.5" class="at s">H</text><text x="17" y="16.5" class="at s">H</text></g>`;

export const ILL = {
  glaeser: `<svg viewBox="0 0 420 190" class="ill" role="img" aria-label="Links: Eis schwimmt auf Wasser. Rechts: festes Kerzenwachs sinkt in flüssigem Wachs.">
    <defs><linearGradient id="gw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe7f5"/><stop offset="1" stop-color="#9fcbe6"/></linearGradient>
    <linearGradient id="gx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf1d6"/><stop offset="1" stop-color="#efdcae"/></linearGradient></defs>
    <path d="M40 30 L60 170 H150 L170 30" fill="none" stroke="#7d776f" stroke-width="3"/>
    <path d="M46 72 L60 168 H150 L164 72 Z" fill="url(#gw)"/>
    <rect x="80" y="56" width="38" height="32" rx="6" fill="#eef8fd" stroke="#8fc2de" stroke-width="2" transform="rotate(-8 99 72)"/>
    <text x="105" y="20" text-anchor="middle" class="lbl">Wasser: Eis schwimmt</text>
    <path d="M250 30 L270 170 H360 L380 30" fill="none" stroke="#7d776f" stroke-width="3"/>
    <path d="M256 72 L270 168 H360 L374 72 Z" fill="url(#gx)"/>
    <rect x="296" y="134" width="38" height="28" rx="5" fill="#e6d3a6" stroke="#b99a5a" stroke-width="2" transform="rotate(6 315 148)"/>
    <text x="315" y="20" text-anchor="middle" class="lbl">Wachs: Festes sinkt</text></svg>`,

  innenAussen: `<svg viewBox="0 0 420 150" class="ill" role="img" aria-label="Zwei Wasser-Moleküle. Im Molekül starke Elektronenpaarbindungen, zwischen den Molekülen schwache Anziehung.">
    ${wasserMol(120, 70, 0, 1.5)} ${wasserMol(300, 82, 180, 1.5)}
    <line x1="146" y1="90" x2="282" y2="90" stroke="#3f6fa0" stroke-width="3" stroke-dasharray="6 6"/>
    <text x="214" y="112" text-anchor="middle" class="lbl b">zwischen den Molekülen: schwach</text>
    <text x="120" y="135" text-anchor="middle" class="lbl">im Molekül: Bindung, stark</text></svg>`,

  dipolDipol: `<svg viewBox="0 0 420 110" class="ill" role="img" aria-label="HCl-Moleküle richten sich aus: δ+ zieht δ− des Nachbarn an.">
    ${[30, 150, 270].map((x) => `<g transform="translate(${x} 50)"><line x1="0" y1="0" x2="50" y2="0" class="bd"/><circle r="11" fill="#f3f1ec" stroke="#8a847c"/><circle cx="50" r="20" fill="#5fb35a"/>
      <text y="4" class="at s">H</text><text x="50" y="5" class="at w">Cl</text><text y="-17" class="dp">δ+</text><text x="50" y="-26" class="dm">δ−</text></g>`).join('')}
    <line x1="72" y1="50" x2="138" y2="50" stroke="#3f6fa0" stroke-width="3" stroke-dasharray="5 5"/><line x1="192" y1="50" x2="258" y2="50" stroke="#3f6fa0" stroke-width="3" stroke-dasharray="5 5"/>
    <text x="210" y="100" text-anchor="middle" class="lbl b">Dipol-Dipol-Kräfte: δ+ zieht δ− des Nachbarn an</text></svg>`,

  hbruecke: `<svg viewBox="0 0 420 170" class="ill" role="img" aria-label="Wasserstoffbrücken zwischen Wasser-Molekülen.">
    ${wasserMol(90, 60, -20, 1.4)} ${wasserMol(230, 105, 25, 1.4)} ${wasserMol(350, 50, 160, 1.4)}
    <line x1="113" y1="87" x2="213" y2="100" stroke="#3f6fa0" stroke-width="3" stroke-dasharray="4 5"/>
    <line x1="256" y1="96" x2="335" y2="72" stroke="#3f6fa0" stroke-width="3" stroke-dasharray="4 5"/>
    <text x="210" y="160" text-anchor="middle" class="lbl b">Wasserstoffbrücke: δ+-H-Atom ··· freies Elektronenpaar am O</text></svg>`,

  eis: `<svg viewBox="0 0 420 180" class="ill" role="img" aria-label="Links: flüssiges Wasser, Moleküle ungeordnet und dicht. Rechts: Eis, regelmäßiges Gitter mit Hohlräumen.">
    <rect x="10" y="20" width="180" height="140" rx="12" fill="#e3f1f9"/><rect x="230" y="20" width="180" height="140" rx="12" fill="#f1f8fc"/>
    ${[[40, 50, 10], [75, 45, 80], [110, 55, 200], [150, 48, 30], [50, 90, 140], [90, 95, 250], [130, 88, 60], [165, 100, 170], [45, 130, 300], [85, 135, 20], [125, 128, 120], [160, 140, 220]].map(([x, y, r]) => wasserMol(x, y, r, .7)).join('')}
    ${[[260, 55, 0], [320, 55, 60], [380, 55, 0], [290, 105, 120], [350, 105, 180], [260, 145, 0], [320, 145, 60], [380, 145, 0]].map(([x, y, r]) => wasserMol(x, y, r, .7)).join('')}
    <path d="M260 55 L290 105 L320 55 L350 105 L380 55 M290 105 L260 145 M290 105 L320 145 L350 105 L380 145" fill="none" stroke="#3f6fa0" stroke-width="1.6" stroke-dasharray="3 4"/>
    <text x="100" y="176" text-anchor="middle" class="lbl">flüssig: dicht, ungeordnet</text>
    <text x="320" y="176" text-anchor="middle" class="lbl">Eis: Gitter mit Hohlräumen</text></svg>`,
};

// ---------------------------------------------------------------------
//  STATIONEN
//  Schritt-Typen: info · lab · task · exp
//  Aufgaben-Typen: mc · cls (Kategorien) · pick (je Zeile eigene Optionen) · order · gap · match · predict
// ---------------------------------------------------------------------
export const STATIONEN = [
  {
    id: 'fall', nr: 0, icon: '🧊', titel: 'Der Fall', kurz: 'Warum schwimmt Eis?', min: 8,
    ziel: 'Du unterscheidest Bindungen im Molekül von Kräften zwischen Molekülen.',
    steps: [
      { k: 'info', h: 'Agentur-Briefing', html: `<p class="lead">Willkommen im Labor, Agent:in! Wir haben einen rätselhaften Fall.</p>
        ${ILL.glaeser}
        <p>Fast jeder Stoff ist als Feststoff dichter als seine Flüssigkeit: Festes Kerzenwachs <b>sinkt</b> in flüssigem Wachs. Nur Eis <b>schwimmt</b> auf Wasser. Im Winter platzen sogar volle Glasflaschen im Gefrierfach.</p>
        <p class="mission">🎯 <b>Deine Mission:</b> Finde in sechs Stationen heraus, welche Kräfte zwischen Wasser-Molekülen wirken und warum Wasser so besonders ist.</p>` },
      { k: 'task', t: 'mc', q: 'Kurzer Check: Was hält die Atome in einem Wasser-Molekül zusammen?',
        opts: ['Elektronenpaarbindungen', 'Ionenbindungen', 'Wasserstoffbrücken', 'Metallbindungen'], a: 0,
        fb: { 1: 'Ionen entstehen bei Metall + Nichtmetall. Wasserstoff und Sauerstoff sind beides Nichtmetalle.', 2: 'Wasserstoffbrücken wirken <i>zwischen</i> Molekülen, nicht in ihnen. Dazu kommen wir noch!', 3: 'Metallbindungen gibt es nur zwischen Metall-Atomen.' },
        ex: 'O- und H-Atom teilen sich Elektronenpaare: Elektronenpaarbindung.' },
      { k: 'task', t: 'mc', q: 'Wenn Wasser siedet, wird es gasförmig. Was wird dabei voneinander getrennt?',
        opts: ['Die Wasser-Moleküle voneinander', 'Die H-Atome vom O-Atom', 'Die Elektronen von den Atomen', 'Nichts, die Moleküle werden nur größer'], a: 0,
        fb: { 1: 'Dann wäre Wasserdampf kein Wasser mehr, sondern Wasserstoff und Sauerstoff. Das passiert beim Sieden nicht.', 2: 'Elektronen werden beim Sieden nicht abgetrennt.', 3: 'Moleküle werden beim Erwärmen nicht größer, sie bewegen sich schneller.' },
        ex: 'Beim Sieden bleiben die Moleküle heil. Überwunden werden nur die Anziehungskräfte <b>zwischen</b> den Molekülen.' },
      { k: 'info', h: 'Zwei Arten von Kräften', html: `${ILL.innenAussen}
        <div class="merk"><b>Merke:</b> <b>Im</b> Molekül halten starke <b>Elektronenpaarbindungen</b> die Atome zusammen. <b>Zwischen</b> den Molekülen wirken viel schwächere <b>zwischenmolekulare Wechselwirkungen</b>. Sie entscheiden, ob ein Stoff fest, flüssig oder gasförmig ist.</div>` },
    ],
  },
  {
    id: 'tauziehen', nr: 1, icon: '🪢', titel: 'Elektronen-Tauziehen', kurz: 'Elektronegativität & polare Bindung', min: 10,
    ziel: 'Du entscheidest mit der EN-Differenz, ob eine Bindung polar ist, und ordnest δ+ und δ− zu.',
    steps: [
      { k: 'info', h: 'Wer zieht stärker?', html: `<p>In einer Elektronenpaarbindung „ziehen“ beide Atome am gemeinsamen Elektronenpaar. Wie stark ein Atom zieht, gibt die <b>Elektronegativität (EN)</b> an.</p>
        <div class="entab">${['H', 'C', 'N', 'O', 'F', 'S', 'Cl', 'Br', 'I'].map((s) => `<div><b>${s}</b><span>${String(EN[s]).replace('.', ',')}</span></div>`).join('')}</div>
        <ul class="rules"><li><b>ΔEN ≤ 0,4:</b> Das Elektronenpaar bleibt (fast) in der Mitte: <b>unpolare</b> Bindung.</li>
        <li><b>ΔEN ≥ 0,5:</b> Das Elektronenpaar ist zum stärker ziehenden Atom verschoben: <b>polare</b> Bindung. Dieses Atom bekommt eine negative Teilladung <span class="dm">δ−</span>, der Partner <span class="dp">δ+</span>.</li></ul>` },
      { k: 'lab', lab: 'tug', h: '🔬 Tauzieh-Arena', auftrag: 'Teste mindestens <b>5 verschiedene Atompaare</b>. Finde ein Paar, bei dem das Elektronenpaar genau in der Mitte bleibt, und eins, bei dem Ionen entstehen.' },
      { k: 'task', t: 'cls', q: 'Unpolar oder polar? Ordne jede Bindung zu.', cats: ['unpolar', 'polar'],
        items: [['H–H', 0], ['O–H', 1], ['Cl–Cl', 0], ['N–H', 1], ['C–H', 0], ['H–Cl', 1], ['C–O', 1], ['H–F', 1]],
        ex: 'C–H hat ΔEN = 0,4 und gilt als nahezu unpolar. H–F ist mit ΔEN = 1,8 sogar stark polar.' },
      { k: 'task', t: 'pick', q: 'Welches Atom trägt die negative Teilladung <span class="dm">δ−</span>?',
        items: [{ l: 'O–H', o: ['O', 'H'], a: 0 }, { l: 'H–Cl', o: ['H', 'Cl'], a: 1 }, { l: 'N–H', o: ['N', 'H'], a: 0 }, { l: 'C–Cl', o: ['C', 'Cl'], a: 1 }, { l: 'C–O', o: ['C', 'O'], a: 1 }, { l: 'H–F', o: ['H', 'F'], a: 1 }],
        ex: 'δ− bekommt immer das Atom mit der <b>größeren</b> Elektronegativität.' },
      { k: 'task', t: 'mc', q: 'Was gibt die Elektronegativität an?',
        opts: ['Wie stark ein Atom in einer Bindung die Bindungselektronen zu sich zieht', 'Wie viele Elektronen ein Atom insgesamt hat', 'Wie schwer ein Atom ist', 'Wie viele Bindungen ein Atom eingehen kann'], a: 0,
        ex: 'Die EN ist ein Maß für die Anziehung der <b>Bindungs</b>elektronen. Im PSE nimmt sie nach rechts oben zu; Fluor hat den höchsten Wert.' },
    ],
  },
  {
    id: 'dipol', nr: 2, icon: '🧲', titel: 'Dipol-Detektor', kurz: 'Virtuelles Labor: Moleküle im elektrischen Feld', min: 14,
    ziel: 'Du begründest mit Bindungspolarität und Molekülform, ob ein Molekül ein Dipol ist.',
    steps: [
      { k: 'info', h: 'Polar heißt noch nicht Dipol!', html: `<p>Ein <b>Dipol-Molekül</b> hat eine positive und eine negative Seite. Dazu braucht es zwei Dinge:</p>
        <ol class="rules"><li><b>polare Bindungen</b> (ΔEN ≥ 0,5) und</li><li>eine <b>unsymmetrische Form</b>, sodass der Schwerpunkt der negativen Teilladungen nicht an derselben Stelle liegt wie der Schwerpunkt der positiven.</li></ol>
        <p>Im Labor legst du ein elektrisches Feld an: Dipol-Moleküle drehen sich mit ihrer δ−-Seite zur Plus-Platte. Alle anderen zappeln ungeordnet weiter.</p>` },
      { k: 'lab', lab: 'dipole', h: '🔬 Dipol-Detektor', auftrag: 'Untersuche <b>mindestens 7 Moleküle</b> mit eingeschaltetem Feld. Schalte auch die Ladungsschwerpunkte ein. Notiere dir, welche Moleküle Dipole sind!' },
      { k: 'task', t: 'cls', q: 'Dein Laborbefund: Dipol oder kein Dipol?', cats: ['Dipol', 'kein Dipol'],
        items: [['{H2O} (Wasser)', 0], ['{CO2} (Kohlenstoffdioxid)', 1], ['{NH3} (Ammoniak)', 0], ['{CH4} (Methan)', 1], ['{HCl} (Hydrogenchlorid)', 0], ['{CCl4} (Tetrachlormethan)', 1], ['{CH3Cl} (Chlormethan)', 0], ['{Cl2} (Chlor)', 1]],
        ex: '{CO2} und {CCl4} haben polare Bindungen, sind aber symmetrisch: Die Ladungsschwerpunkte fallen zusammen. {Cl2} und {CH4} haben (nahezu) unpolare Bindungen.' },
      { k: 'task', t: 'mc', src: 'nach LEIFIchemie „Dipol-Moleküle“', q: 'Was trifft auf ein Dipol-Molekül zu?',
        opts: ['Es hat polare Bindungen, und die Ladungsschwerpunkte fallen räumlich <b>nicht</b> zusammen.', 'Es hat polare Bindungen, und die Ladungsschwerpunkte fallen an einer Stelle zusammen.', 'Jedes Molekül aus verschiedenen Atomarten ist ein Dipol.', 'Die Ladungsschwerpunkte sind getrennt, obwohl alle Bindungen unpolar sind.'], a: 0,
        fb: { 1: 'Fallen die Schwerpunkte zusammen (wie bei {CO2}), hebt sich die Wirkung auf: kein Dipol.', 2: 'Gegenbeispiel: {CH4} und {CO2} bestehen aus verschiedenen Atomen und sind trotzdem keine Dipole.', 3: 'Ohne polare Bindungen gibt es keine Teilladungen, also auch keine getrennten Schwerpunkte.' } },
      { k: 'task', t: 'mc', q: '{CO2} hat zwei polare C=O-Bindungen. Warum ist es trotzdem kein Dipol-Molekül?',
        opts: ['Das Molekül ist linear gebaut: Die beiden δ−-Seiten liegen sich genau gegenüber, beide Ladungsschwerpunkte liegen im C-Atom.', 'Die C=O-Bindungen sind in Wirklichkeit unpolar.', 'Kohlenstoff hat eine höhere EN als Sauerstoff.', 'Weil {CO2} ein Gas ist.'], a: 0,
        ex: 'Die Form entscheidet: Gewinkeltes {H2O} ist ein Dipol, lineares {CO2} nicht.' },
      { k: 'info', h: 'Dipole ziehen sich an', html: `${ILL.dipolDipol}<div class="merk"><b>Merke:</b> Zwischen Dipol-Molekülen wirken <b>Dipol-Dipol-Kräfte</b>: Die δ+-Seite eines Moleküls zieht die δ−-Seite des Nachbarn an. Deshalb halten Dipol-Moleküle stärker zusammen als ähnlich große unpolare Moleküle.</div>` },
    ],
  },
  {
    id: 'tropfen', nr: 3, icon: '💧', titel: 'Tropfen-Challenge', kurz: 'Echter Versuch: Wie viele Tropfen passen auf eine Münze?', min: 20, echt: true,
    ziel: 'Du führst einen Versuch durch, wertest Messwerte aus und erklärst sie mit zwischenmolekularen Wechselwirkungen.',
    steps: [
      { k: 'info', h: 'Euer Auftrag im echten Labor', html: `<p class="lead">Wie viele Tropfen passen auf eine 1-Cent-Münze, bevor die Flüssigkeit überläuft?</p>
        <div class="two"><div><h4>Material (pro Gruppe)</h4><ul><li>4 trockene 1-Cent-Münzen</li><li>4 Pipetten (eine pro Flüssigkeit!)</li><li>4 Bechergläser oder Schnapsgläser mit
        <span class="chip" style="--c:#6fb3d9">Wasser</span> <span class="chip" style="--c:#9bbf5a">Wasser + 1 Tropfen Spülmittel</span> <span class="chip" style="--c:#e0b23a">Speiseöl</span> <span class="chip" style="--c:#b58fd1">Brennspiritus</span></li><li>Küchenpapier, Unterlage</li></ul></div>
        <div><h4>⚠️ Sicherheit</h4><ul><li><b>Schutzbrille</b> tragen.</li><li>Brennspiritus ist <b>leicht entzündlich</b>: keine offene Flamme, Gefäß nach Gebrauch schließen.</li><li>Nichts in den Mund nehmen, nichts trinken.</li></ul>
        <h4>Rollen</h4><ul><li>🧪 Tropfer:in · 👀 Beobachter:in (zählt laut) · 📝 Protokoll (tippt ein)</li></ul></div></div>` },
      { k: 'task', t: 'predict', q: 'Deine Vermutung: Ordne die Flüssigkeiten. Bei welcher passen die <b>meisten</b> Tropfen auf die Münze? Tippe sie der Reihe nach an (meiste zuerst).' },
      { k: 'exp', h: '🧪 Versuch durchführen und messen', steps: ['Münze flach auf das Küchenpapier legen.', 'Pipette senkrecht etwa 1 cm über die Münze halten.', 'Tropfen für Tropfen auftropfen und laut mitzählen.', 'Läuft die Flüssigkeit über den Rand, aufhören: Der letzte Tropfen zählt nicht mit.', 'Münze abtrocknen (bei Öl: neue Münze) und für jede Flüssigkeit <b>zwei Durchgänge</b> machen.'] },
      { k: 'task', t: 'mc', q: 'Warum passen auf die Münze die meisten <b>Wasser</b>-Tropfen?',
        opts: ['Zwischen Wasser-Molekülen wirken Wasserstoffbrücken. Die Moleküle ziehen sich stark an und halten wie eine Haut zusammen (Oberflächenspannung).', 'Wasser-Moleküle sind die größten Moleküle.', 'Wasser ist schwerer als die anderen Flüssigkeiten.', 'Das Kupfer der Münze zieht Wasser magnetisch an.'], a: 0,
        fb: { 1: 'Wasser-Moleküle sind sehr klein, nur 3 Atome.', 2: 'Die Dichte erklärt nicht, warum der Tropfen-„Berg“ zusammenhält.', 3: 'Wasser ist nicht magnetisch.' },
        ex: 'Jedes Wasser-Molekül kann bis zu vier Wasserstoffbrücken zu Nachbarn bilden. Der Tropfenberg wölbt sich hoch, bevor er überläuft.' },
      { k: 'task', t: 'gap', q: 'Erkläre die anderen Ergebnisse. Wähle die passenden Wörter.',
        text: 'Im Brennspiritus (Ethanol) gibt es auch [Wasserstoffbrücken|Ionenbindungen|gar keine Anziehung], aber jedes Ethanol-Molekül hat nur [eine|vier|keine] OH-Gruppe. Speiseöl besteht aus überwiegend [unpolaren|polaren|geladenen] Molekülen, zwischen ihnen wirken nur schwache Kräfte. Das Spülmittel [stört|verstärkt] die Wasserstoffbrücken an der Oberfläche, deshalb ist die Tropfenzahl [kleiner|größer] als bei reinem Wasser.',
        ex: 'Spülmittel enthält Tenside. Sie lagern sich an der Wasseroberfläche an und schwächen dort den Zusammenhalt (mehr dazu im Ausblick).' },
    ],
  },
  {
    id: 'sieden', nr: 4, icon: '🌡️', titel: 'Siede-Duell', kurz: 'Virtuelles Labor: Wer siedet zuerst?', min: 14,
    ziel: 'Du prüfst die Voraussetzungen für Wasserstoffbrücken und erklärst Unterschiede in den Siedetemperaturen.',
    steps: [
      { k: 'info', h: 'Je stärker der Zusammenhalt, desto höher die Siedetemperatur', html: `${ILL.hbruecke}
        <div class="merk"><b>Wasserstoffbrücken</b> sind besonders starke Dipol-Dipol-Kräfte. Voraussetzungen:<br>① Ein H-Atom ist an ein <b>N-, O- oder F-Atom</b> gebunden (dadurch stark δ+).<br>② Das Nachbarmolekül hat ein <b>freies Elektronenpaar an einem N-, O- oder F-Atom</b>.</div>
        <p>Bei ähnlich großen Molekülen gilt: <b>nur schwache Kräfte</b> &lt; <b>Dipol-Dipol-Kräfte</b> &lt; <b>Wasserstoffbrücken</b>.</p>` },
      { k: 'lab', lab: 'boil', h: '🔬 Siede-Duell', auftrag: 'Spiele <b>mindestens 4 Siede-Duelle</b>. Tippe vorher, welcher Stoff zuerst siedet. Probiere auch Propan gegen Hydrogenchlorid!' },
      { k: 'task', t: 'cls', src: 'nach LEIFIchemie „Übungen zu Wasserstoffbrücken“', q: 'Welche Stoffe bilden Wasserstoffbrücken zwischen ihren Molekülen?', cats: ['ja', 'nein'],
        items: [['{CO2}', 1], ['{HF}', 0], ['{HCl}', 1], ['{H2S}', 1], ['{NH3}', 0], ['Ethanol {C2H5OH}', 0], ['{CH4}', 1]],
        ex: '{CO2} hat gar kein H-Atom. In {HCl} und {H2S} ist das H-Atom an Cl bzw. S gebunden, nicht an N, O oder F. In {CH4} sitzt H am C-Atom, und es gibt kein freies Elektronenpaar.' },
      { k: 'task', t: 'order', q: 'Ordne nach steigender Siedetemperatur (niedrigste zuerst).', items: ['Methan {CH4}', 'Hydrogenchlorid {HCl}', 'Ammoniak {NH3}', 'Wasser {H2O}'],
        ex: 'Methan −162 °C (nur schwache Kräfte) · HCl −85 °C (Dipol-Dipol) · Ammoniak −33 °C (Wasserstoffbrücken) · Wasser 100 °C (bis zu 4 Wasserstoffbrücken pro Molekül).' },
      { k: 'task', t: 'mc', q: 'Wasser-Moleküle (18 u) und Methan-Moleküle (16 u) sind fast gleich schwer. Trotzdem siedet Wasser bei 100 °C, Methan schon bei −162 °C. Warum?',
        opts: ['Zwischen Wasser-Molekülen wirken Wasserstoffbrücken, zwischen Methan-Molekülen nur schwache Kräfte.', 'Wasser-Moleküle sind viel schwerer.', 'In Methan gibt es Ionenbindungen.', 'Methan ist ein Dipol, Wasser nicht.'], a: 0 },
      { k: 'task', t: 'hydride', q: 'Profi-Auftrag: Im Diagramm stehen die Siedetemperaturen der Wasserstoffverbindungen der 4. bis 7. Hauptgruppe. Normalerweise steigt die Siedetemperatur mit der Molekülgröße. <b>Tippe die drei Ausreißer an.</b>',
        ex: '{NH3}, {H2O} und {HF} sind die kleinsten Moleküle ihrer Gruppe und sieden trotzdem am höchsten: Nur sie bilden Wasserstoffbrücken.' },
    ],
  },
  {
    id: 'loesen', nr: 5, icon: '🧪', titel: 'Lösungs-Labor', kurz: 'Virtuelles Labor: Was löst sich worin?', min: 12,
    ziel: 'Du sagst mit der Regel „Ähnliches löst sich in Ähnlichem“ Löslichkeiten voraus und begründest sie.',
    steps: [
      { k: 'info', h: 'Ähnliches löst sich in Ähnlichem', html: `<div class="two"><div class="pill w"><h4>💧 polar</h4><p>Wasser ist ein <b>polares Lösungsmittel</b>. Es löst Salze und Stoffe aus Dipol-Molekülen, besonders wenn sie Wasserstoffbrücken bilden. Solche Stoffe heißen <b>hydrophil</b> (wasserliebend).</p></div>
        <div class="pill b"><h4>⛽ unpolar</h4><p>Waschbenzin ist ein <b>unpolares Lösungsmittel</b>. Es löst unpolare Stoffe wie Fette und Wachse. Sie heißen <b>lipophil</b> (fettliebend) und sind meist <b>hydrophob</b> (wasserabweisend).</p></div></div>
        <p class="note">Waschbenzin gibt es hier nur im virtuellen Labor.</p>` },
      { k: 'lab', lab: 'solve', h: '🔬 Lösungs-Labor', auftrag: 'Mache <b>mindestens 8 Versuche</b>. Tippe immer zuerst: Löst sich der Stoff oder nicht?' },
      { k: 'task', t: 'mc', src: 'nach LEIFIchemie „Löslichkeit von Ammoniak“', q: 'Ist das Gas Ammoniak ({NH3}) in Wasser gut löslich?',
        opts: ['Ja, weil sich Wasserstoffbrücken zwischen Wasser- und Ammoniak-Molekülen bilden können.', 'Nein, weil sich nur Flüssigkeiten in Flüssigkeiten lösen.', 'Nein, weil Ammoniak unpolar ist.', 'Nein, weil sich Gase grundsätzlich nicht in Wasser lösen.'], a: 0,
        fb: { 1: 'Auch Gase können sich in Flüssigkeiten lösen, z. B. {CO2} im Sprudel.', 2: 'Ammoniak ist pyramidal gebaut und ein Dipol, das hast du im Dipol-Detektor gesehen.', 3: 'Gegenbeispiel: Sprudel enthält gelöstes {CO2}.' },
        ex: 'Ammoniak löst sich sogar extrem gut: In 1 Liter Wasser lösen sich bei 20 °C über 500 Liter Ammoniak-Gas.' },
      { k: 'task', t: 'cls', src: 'nach LEIFIchemie „Übungen zu Wasserstoffbrücken“', q: 'Löst sich der Stoff gut in Wasser?', cats: ['löslich', 'nicht löslich'],
        items: [['Ammoniak {NH3}', 0], ['Methan {CH4}', 1], ['1-Propanol {C3H7OH}', 0], ['Speiseöl', 1], ['Zucker', 0], ['Kerzenwachs', 1]],
        ex: 'Propanol und Zucker bilden über ihre OH-Gruppen Wasserstoffbrücken zum Wasser. Methan, Öl und Wachs sind unpolar.' },
      { k: 'task', t: 'match', q: 'Ordne die Fachbegriffe zu.',
        pairs: [['hydrophil', 'löst sich gut in Wasser'], ['hydrophob', 'wasserabweisend'], ['lipophil', 'löst sich gut in Fetten und Ölen'], ['polares Lösungsmittel', 'besteht aus Dipol-Molekülen, z. B. Wasser'], ['unpolares Lösungsmittel', 'besteht aus unpolaren Molekülen, z. B. Benzin']] },
    ],
  },
  {
    id: 'finale', nr: 6, icon: '🏁', titel: 'Fall gelöst!', kurz: 'Warum schwimmt Eis? Abschluss und Merkkarte', min: 10,
    ziel: 'Du erklärst die Anomalie des Wassers mit Wasserstoffbrücken.',
    steps: [
      { k: 'info', h: 'Die Lösung des Falls', html: `${ILL.eis}
        <p>Im <b>Eis</b> bildet jedes Wasser-Molekül vier Wasserstoffbrücken zu seinen Nachbarn. So entsteht ein regelmäßiges Gitter mit <b>Hohlräumen</b>. Dieselbe Anzahl Moleküle braucht mehr Platz: Eis hat eine <b>geringere Dichte</b> als flüssiges Wasser und schwimmt.</p>
        <p>Beim Schmelzen bricht das Gitter teilweise zusammen, die Moleküle rücken enger. Am dichtesten ist Wasser bei <b>4 °C</b>. Diese Besonderheit heißt <b>Anomalie des Wassers</b>. Deshalb frieren Seen von oben zu, und die Fische überleben am Grund.</p>` },
      { k: 'task', t: 'mc', src: 'nach LEIFIchemie „Übungen zu Wasserstoffbrücken“', q: 'Welche Aussage trifft zu?',
        opts: ['Je kälter es ist, desto mehr Wasserstoffbrücken bestehen im Wasser.', 'Flüssiges Wasser hat eine geringere Dichte als Eis.', 'Im gasförmigen Wasser gibt es nie Wasserstoffbrücken, weil sich die Teilchen zu schnell bewegen.', 'Eis schwimmt, weil Luftblasen darin eingeschlossen sind.'], a: 0,
        fb: { 1: 'Umgekehrt: Eis hat die geringere Dichte, sonst würde es nicht schwimmen.', 2: 'Auch im Gas bilden sich kurzzeitig Wasserstoffbrücken, wenn Moleküle zusammenstoßen. Sie halten aber nur kurz.', 3: 'Auch ganz klares Eis ohne Luftblasen schwimmt. Der Grund sind die Hohlräume im Gitter.' } },
      { k: 'task', t: 'gap', src: 'nach LEIFIchemie „Übungen zu Wasserstoffbrücken“', q: 'Frostschäden: Warum gibt es nach kalten Wintern so viele Schlaglöcher?',
        text: 'Durch die Fahrzeuge entstehen in der Asphaltdecke kleine [Risse|Pfützen|Hügel]. Bei Regen dringt [flüssiges|gasförmiges|festes] Wasser ein. Sinken die Temperaturen und das Wasser [gefriert|verdunstet|siedet], bildet es durch [Wasserstoffbrücken|Ionenbindungen|Metallbindungen] ein Gitter mit Hohlräumen. Das Eis nimmt mehr [Volumen|Masse|Wärme] ein als das flüssige Wasser und [sprengt|klebt|kühlt] die Risse auseinander.' },
      { k: 'task', t: 'pick', src: 'nach LEIFIchemie „Zuordnung zwischenmolekulare Wechselwirkungen“', q: 'Welche Kräfte wirken jeweils zwischen den Molekülen? Wähle die <b>stärkste</b> Art.',
        items: [{ l: 'Octan (Benzin-Bestandteil, unpolar)', o: ['nur schwache Kräfte', 'Dipol-Dipol-Kräfte', 'Wasserstoffbrücken'], a: 0 }, { l: 'Wasser {H2O}', o: ['nur schwache Kräfte', 'Dipol-Dipol-Kräfte', 'Wasserstoffbrücken'], a: 2 }, { l: 'Hydrogenchlorid {HCl}', o: ['nur schwache Kräfte', 'Dipol-Dipol-Kräfte', 'Wasserstoffbrücken'], a: 1 }, { l: 'Ammoniak {NH3}', o: ['nur schwache Kräfte', 'Dipol-Dipol-Kräfte', 'Wasserstoffbrücken'], a: 2 }, { l: 'Kohlenstoffdioxid {CO2}', o: ['nur schwache Kräfte', 'Dipol-Dipol-Kräfte', 'Wasserstoffbrücken'], a: 0 }, { l: 'Chlormethan {CH3Cl}', o: ['nur schwache Kräfte', 'Dipol-Dipol-Kräfte', 'Wasserstoffbrücken'], a: 1 }],
        ex: 'Schwache Kräfte wirken zwischen allen Molekülen. Bei Dipolen kommen Dipol-Dipol-Kräfte dazu, bei H an N/O/F die Wasserstoffbrücken.' },
      { k: 'info', h: '📒 Merkkarte für dein Heft', merk: true, html: `<div class="merkkarte">
        <h4>Zwischenmolekulare Wechselwirkungen</h4>
        <ol><li><b>Polare Bindung:</b> ΔEN ≥ 0,5. Das Atom mit der größeren EN wird δ−, der Partner δ+.</li>
        <li><b>Dipol-Molekül:</b> polare Bindungen <i>und</i> unsymmetrischer Bau (Ladungsschwerpunkte getrennt). Beispiele: {H2O}, {NH3}, {HCl}. Keine Dipole: {CO2}, {CH4}.</li>
        <li><b>Stärke</b> (bei ähnlicher Molekülgröße): nur schwache Kräfte &lt; Dipol-Dipol-Kräfte &lt; Wasserstoffbrücken.</li>
        <li><b>Wasserstoffbrücke:</b> H an N, O oder F gebunden ··· freies Elektronenpaar an N, O oder F des Nachbarn.</li>
        <li><b>Folgen:</b> Je stärker die Kräfte, desto höher die Siedetemperatur. „Ähnliches löst sich in Ähnlichem.“ Eis schwimmt, weil Wasserstoffbrücken ein Gitter mit Hohlräumen bilden.</li></ol></div>` },
    ],
  },
  {
    id: 'ausblick', nr: 7, icon: '🦎', titel: 'Bonus: Gecko-Geheimnis', kurz: 'Ausblick auf Klasse 10: Van-der-Waals-Kräfte', min: 8, bonus: true,
    ziel: 'Ausblick: Auch unpolare Moleküle ziehen sich an, umso stärker, je größer sie sind.',
    steps: [
      { k: 'info', h: 'Wie läuft ein Gecko die Decke entlang?', html: `<p>Auch zwischen <b>unpolaren</b> Molekülen wirken Anziehungskräfte: Die Elektronen sind ständig in Bewegung. Für einen winzigen Moment sind sie ungleich verteilt, es entsteht ein <b>temporärer Dipol</b>. Er verschiebt die Elektronen im Nachbarmolekül (<b>induzierter Dipol</b>). Diese schwachen Kräfte heißen <b>Van-der-Waals-Kräfte</b> (in Fachbüchern auch London-Kräfte).</p>
        <p>Je <b>größer</b> ein Molekül ist (mehr Elektronen, größere Oberfläche), desto stärker sind sie. Ein Gecko hat Millionen feinster Härchen an den Füßen. Ihre riesige Kontaktfläche reicht, um ihn an der Decke zu halten.</p>
        <div class="merk">Die Halogene zeigen es: Fluor {F2} und Chlor {Cl2} sind Gase, Brom {Br2} ist flüssig, Iod {I2} ist fest.</div>` },
      { k: 'task', t: 'order', q: 'Ordne nach steigender Siedetemperatur (niedrigste zuerst).', items: ['Methan {CH4}', 'Propan {C3H8}', 'Hexan {C6H14}', 'Octan {C8H18}'],
        ex: 'Methan −162 °C · Propan −42 °C · Hexan 69 °C · Octan 126 °C: Je länger die Kette, desto stärker die Van-der-Waals-Kräfte.' },
      { k: 'task', t: 'mc', q: 'Warum ist Iod bei Raumtemperatur fest, Chlor aber gasförmig?',
        opts: ['Iod-Moleküle sind größer und haben mehr Elektronen, daher wirken stärkere Van-der-Waals-Kräfte.', 'Iod bildet Wasserstoffbrücken.', 'Iod-Moleküle sind Dipole.', 'Chlor hat Ionenbindungen.'], a: 0 },
      { k: 'task', t: 'mc', src: 'nach ZPG-LernBox „Wechselwirkung zwischen Dipolen“', q: 'Profi-Frage: Tetrachlormethan ({CCl4}) ist kein Dipol, siedet aber bei 77 °C, höher als das Dipol-Molekül Chlormethan ({CH3Cl}, −24 °C). Wie passt das zusammen?',
        opts: ['{CCl4} ist viel größer (vier Cl-Atome mit vielen Elektronen). Seine Van-der-Waals-Kräfte sind stärker als die Dipol-Dipol-Kräfte des kleinen {CH3Cl}.', 'Messfehler: Dipole sieden immer höher.', '{CCl4} bildet Wasserstoffbrücken.', '{CCl4} ist ein Salz.'], a: 0,
        ex: 'Die Regel „Dipol-Dipol-Kräfte sind stärker“ gilt nur für <b>ähnlich große</b> Moleküle.' },
    ],
  },
];

// Freischaltung: Station -> benötigt (alle) bzw. any: mindestens eine davon
export const FREI = { fall: [], tauziehen: ['fall'], dipol: ['tauziehen'], tropfen: ['dipol'], sieden: ['dipol'], loesen: ['dipol'], finale: { any: ['tropfen', 'sieden', 'loesen'], n: 2 }, ausblick: ['finale'] };

export const LEVEL = [
  [0, 'Laborpraktikant:in', '🥼'], [120, 'Teilchen-Tüftler:in', '⚛️'], [300, 'Dipol-Detektiv:in', '🧲'],
  [520, 'Brücken-Bauer:in', '🌉'], [800, 'Molekül-Agent:in', '🕶️'], [1150, 'Meister:in der Wechselwirkung', '🏆'],
];

// ---------------------------------------------------------------------
//  Fragenpool für Duell, Labor-Team-Pausen und Klassen-Boss (erste Option = richtig)
// ---------------------------------------------------------------------
export const FRAGEN = [
  ['Welche Bindung ist polar?', ['O–H', 'H–H', 'Cl–Cl', 'C–C']],
  ['Welches Molekül ist ein Dipol?', ['{H2O}', '{CO2}', '{CH4}', '{CCl4}']],
  ['Welches Molekül ist KEIN Dipol?', ['{CO2}', '{H2O}', '{NH3}', '{HCl}']],
  ['Zwischen welchen Molekülen bilden sich Wasserstoffbrücken?', ['{NH3}', '{CH4}', '{HCl}', '{CO2}']],
  ['Was ist eine Voraussetzung für Wasserstoffbrücken?', ['H-Atom an N, O oder F gebunden', 'H-Atom an C gebunden', 'lineares Molekül', 'Ionen im Stoff']],
  ['Was wird beim Sieden von Wasser überwunden?', ['Kräfte zwischen den Molekülen', 'die O–H-Bindungen', 'Kräfte im Atomkern', 'Ionenbindungen']],
  ['Warum siedet Wasser viel höher als Methan?', ['Wasserstoffbrücken', 'Wasser-Moleküle sind viel schwerer', 'Methan enthält Ionen', 'Wasser ist unpolar']],
  ['Welcher Stoff löst sich gut in Wasser?', ['Zucker', 'Speiseöl', 'Kerzenwachs', 'Waschbenzin']],
  ['Welcher Stoff löst sich gut in Benzin?', ['Speiseöl', 'Kochsalz', 'Zucker', 'Wasser']],
  ['„Ähnliches löst sich in Ähnlichem“ heißt:', ['Polares löst sich in Polarem, Unpolares in Unpolarem', 'Gleich schwere Stoffe mischen sich', 'Gleiche Farben mischen sich', 'Nur Flüssigkeiten lösen sich']],
  ['Welches Atom zieht in H–Cl die Bindungselektronen stärker an?', ['Cl', 'H', 'beide gleich', 'keines']],
  ['Welche Teilladung trägt das O-Atom im Wasser-Molekül?', ['δ−', 'δ+', 'keine', '2+']],
  ['Welche Form hat das Wasser-Molekül?', ['gewinkelt', 'linear', 'tetraedrisch', 'pyramidal']],
  ['Welche Form hat das {CO2}-Molekül?', ['linear', 'gewinkelt', 'tetraedrisch', 'pyramidal']],
  ['Welche Form hat das Ammoniak-Molekül {NH3}?', ['pyramidal', 'linear', 'gewinkelt', 'eben']],
  ['Warum schwimmt Eis auf Wasser?', ['Wasserstoffbrücken bilden ein Gitter mit Hohlräumen', 'Eis enthält immer Luftblasen', 'Eis ist wärmer als Wasser', 'Eis-Moleküle sind leichter']],
  ['Bei welcher Temperatur hat Wasser die größte Dichte?', ['4 °C', '0 °C', '100 °C', '−4 °C']],
  ['Was bedeutet hydrophob?', ['wasserabweisend', 'wasserliebend', 'fettabweisend', 'brennbar']],
  ['Was ist bei ähnlich großen Molekülen meist am stärksten?', ['Wasserstoffbrücken', 'Dipol-Dipol-Kräfte', 'Kräfte zwischen unpolaren Molekülen', 'alle gleich stark']],
  ['Was beschreibt die Elektronegativität?', ['wie stark ein Atom Bindungselektronen anzieht', 'wie schwer ein Atom ist', 'wie viele Elektronen ein Atom hat', 'wie groß ein Atom ist']],
  ['Ab welcher EN-Differenz ist eine Elektronenpaarbindung polar (Faustregel)?', ['ab 0,5', 'ab 0', 'erst ab 2,5', 'ab 4,0']],
  ['HCl siedet bei −85 °C, HF bei 20 °C. Warum?', ['Zwischen HF-Molekülen gibt es Wasserstoffbrücken', 'HF-Moleküle sind größer', 'HCl ist unpolar', 'HF ist ein Salz']],
  ['Was ist ein freies Elektronenpaar?', ['ein Elektronenpaar, das nur zu einem Atom gehört', 'ein Elektronenpaar zwischen zwei Atomen', 'ein einzelnes Elektron', 'ein Elektronenpaar im Atomkern']],
  ['Was zeigen die Zeichen δ+ und δ−?', ['Teilladungen', 'Ionenladungen', 'die Zahl der Bindungen', 'Elektronenschalen']],
  ['Warum mischen sich Öl und Wasser nicht?', ['Öl ist unpolar, Wasser-Moleküle halten durch Wasserstoffbrücken zusammen', 'Öl ist schwerer als Wasser', 'Wasser ist zu kalt', 'Öl ist ein Gas']],
  ['Ethanol mischt sich mit Wasser, weil …', ['seine OH-Gruppe Wasserstoffbrücken bildet', 'es unpolar ist', 'es leichter ist', 'es brennbar ist']],
  ['Wie viele Wasserstoffbrücken bildet ein Wasser-Molekül im Eis?', ['4', '1', '2', '6']],
  ['Was haben alle Dipol-Moleküle gemeinsam?', ['getrennte Ladungsschwerpunkte', 'Sie sind linear.', 'Sie enthalten Metall-Atome.', 'Sie haben nur unpolare Bindungen.']],
  ['Ein Wasserläufer läuft über Wasser dank …', ['der Oberflächenspannung', 'des Auftriebs der Luft', 'der Wärme des Wassers', 'magnetischer Kräfte']],
  ['Warum löst sich Kochsalz in Wasser?', ['Wasser-Dipole umhüllen die Ionen (Hydrathülle)', 'Salz ist unpolar', 'Wasser ist unpolar', 'Salz besteht aus Molekülen mit OH-Gruppen']],
  ['Methan {CH4} ist kein Dipol, weil …', ['seine Bindungen kaum polar sind und es symmetrisch ist', 'es gewinkelt ist', 'es freie Elektronenpaare hat', 'es ein Ion ist']],
  ['Welcher Stoff hat die höchste Siedetemperatur?', ['Wasser', 'Ammoniak', 'Methan', 'Hydrogenchlorid']],
  ['Was beschreibt das Elektronenpaarabstoßungsmodell?', ['die räumliche Form eines Moleküls', 'die Masse eines Moleküls', 'die Siedetemperatur', 'die Farbe eines Stoffes']],
  ['Zwischen welchen Molekülen gibt es Wasserstoffbrücken?', ['Ethanol', 'Methan', 'Propan', 'Sauerstoff']],
  ['Welcher Stoff ist ein Dipol, bildet aber KEINE Wasserstoffbrücken?', ['{HCl}', '{H2O}', '{NH3}', '{CH4}']],
  ['Warum platzt eine volle Wasserflasche im Gefrierfach?', ['Eis braucht mehr Platz als flüssiges Wasser', 'Wasser verdampft', 'Das Glas schrumpft in der Kälte', 'Die Luft in der Flasche gefriert']],
];

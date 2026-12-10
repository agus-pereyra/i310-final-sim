"use strict";
const U = {
  int(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); },
  pick(a) { return a[Math.floor(Math.random() * a.length)]; },
  shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
  norm(s) { return String(s ?? '').normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase(); },
  loose(s) { return U.norm(s).replace(/\s+/g, '').replace(/\.$/, ''); },
  // para lo que se escribe a mano: sin tildes y con cualquier apóstrofo (don´t = don't)
  fold(s) { return U.norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[´’`]/g, "'"); },
  num(x, d = 2) { return Number(x).toLocaleString('es-AR', { maximumFractionDigits: d }); },
  pts(x) { return (Math.round(x * 100) / 100).toFixed(2); },
  cmp(a, b) { return String(a).localeCompare(String(b), 'es', { sensitivity: 'base', numeric: true }); },
  strip(s) { return String(s).replace(/<[^>]+>/g, ''); }
};

const NET = {
  toN(s) {
    const p = String(s).trim().split('.'); if (p.length !== 4) return NaN;
    let v = 0; for (const x of p) { if (!/^\d{1,3}$/.test(x) || +x > 255) return NaN; v = v * 256 + +x; }
    return v;
  },
  toS(v) { return [v >>> 24, (v >>> 16) & 255, (v >>> 8) & 255, v & 255].join('.'); },
  mask(n) { return n === 0 ? 0 : (0xFFFFFFFF << (32 - n)) >>> 0; },
  net(ip, n) { return (ip & NET.mask(n)) >>> 0; },
  bc(ip, n) { return (NET.net(ip, n) | (~NET.mask(n) >>> 0)) >>> 0; },
  prefixFor(need) { let h = 2; while (2 ** h - 2 < need) h++; return 32 - h; },
  parseMask(s) {
    s = String(s).trim().replace(/^\//, '');
    if (/^\d{1,2}$/.test(s)) { const n = +s; return n <= 32 ? n : NaN; }
    const v = NET.toN(s); if (isNaN(v)) return NaN;
    for (let n = 0; n <= 32; n++) if (NET.mask(n) === v) return n;
    return NaN;
  }
};

const V6 = {
  expand(s) {
    s = String(s).trim().toLowerCase();
    if (!/^[0-9a-f:]+$/.test(s)) return null;
    const parts = s.split('::'); if (parts.length > 2) return null;
    const head = parts[0] ? parts[0].split(':') : [];
    const tail = parts.length === 2 && parts[1] ? parts[1].split(':') : [];
    let g;
    if (parts.length === 2) { const fill = 8 - head.length - tail.length; if (fill < 1) return null; g = head.concat(Array(fill).fill('0'), tail); }
    else g = head;
    if (g.length !== 8 || g.some(x => !/^[0-9a-f]{1,4}$/.test(x))) return null;
    return g.map(x => x.padStart(4, '0'));
  },
  compress(g) {
    const h = g.map(x => x.replace(/^0+(?=.)/, ''));
    let bs = -1, bl = 0;
    for (let i = 0; i < 8;) {
      if (h[i] === '0') { let j = i; while (j < 8 && h[j] === '0') j++; if (j - i > bl) { bs = i; bl = j - i; } i = j; } else i++;
    }
    if (bl < 2) return h.join(':');
    return h.slice(0, bs).join(':') + '::' + h.slice(bs + bl).join(':');
  }
};

const TOPICS = [];
const BANK = [];
function topic(t) { TOPICS.push(t); }
function add(topicId, items) {
  for (const it of items) {
    it.topic = topicId;
    if (!it.id) throw new Error('item sin id');
    if (it.type === 'fill' && it.c == null) { const n = (it.text.match(/\{\{/g) || []).length; it.c = n <= 6 ? 1 : n <= 12 ? 2 : 3; }
    if (it.c == null) it.c = it.type === 'gen' ? 3 : 1;
    BANK.push(it);
  }
}
function FILL(id, title, text, d, exp, o) { return Object.assign({ type: 'fill', id, title, text, d: d || [], exp: exp || '' }, o || {}); }
function MULTI(id, title, prompt, pool, o) { return Object.assign({ type: 'multi', id, title, prompt, pool, k: 6 }, o || {}); }
function MATCH(id, title, prompt, pairs, o) { return Object.assign({ type: 'match', id, title, prompt, pairs, k: 5 }, o || {}); }
function SINGLE(id, title, prompt, opts, o) { return Object.assign({ type: 'single', id, title, prompt, opts }, o || {}); }
function GEN(id, title, c, make, o) { return Object.assign({ type: 'gen', id, title, c, make }, o || {}); }
function T(t, why) { return { t, ok: true, why: why || '' }; }
function X(t, why) { return { t, ok: false, why: why || '' }; }
function P(q, a, why) { return { q, a, why: why || '' }; }
/* Un SINGLE armado con la correcta primero: S1('enunciado', 'correcta', ['mala', 'mala'], 'explicación') */
function S1(id, title, prompt, right, wrongs, exp, o) { return SINGLE(id, title, prompt, [T(right)].concat(wrongs.map(w => Array.isArray(w) ? X(w[0], w[1]) : X(w))), Object.assign({ exp: exp || '' }, o || {})); }

let uidc = 0;
function parseFill(text) {
  const parts = [], blanks = [];
  const re = /\{\{(.+?)\}\}/gs; let last = 0, m;
  while ((m = re.exec(text))) {
    parts.push({ html: text.slice(last, m.index) });
    let body = m[1], fb = '', group = null;
    const fi = body.indexOf('::', 1); if (fi >= 0) { fb = body.slice(fi + 2).trim(); body = body.slice(0, fi); }
    const gi = body.indexOf('^'); if (gi >= 0) { group = body.slice(gi + 1).trim(); body = body.slice(0, gi); }
    const alts = body.split('|').map(s => s.trim()).filter(Boolean);
    blanks.push({ i: blanks.length, alts, group, fb }); parts.push({ blank: blanks.length - 1 });
    last = re.lastIndex;
  }
  parts.push({ html: text.slice(last) });
  return { parts, blanks };
}

/* Clave para no repetir palabras en la ayuda memoria: un símbolo de una letra distingue mayúsculas (H función de hash, h hash). */
const bkey = w => { const t = String(w ?? '').trim(); return t.length === 1 ? t : U.norm(t); };
function instantiate(item) {
  let src = item;
  if (item.type === 'gen') src = Object.assign({}, item.make(), { id: item.id, topic: item.topic });
  const inst = { uid: 'x' + (++uidc), item, src, type: src.type, topic: item.topic, title: src.title || item.title, c: item.c ?? 1, imp: !!(src.imp || item.imp) };
  inst.exp = src.exp || '';
  inst.intro = src.intro || '';
  if (src.type === 'fill') {
    const pf = parseFill(src.text);
    inst.parts = pf.parts; inst.blanks = pf.blanks;
    const seen = new Map();
    for (const b of pf.blanks) { const k = bkey(b.alts[0]); if (!seen.has(k)) seen.set(k, b.alts[0]); }
    for (const d of (src.d || [])) { const k = bkey(d); if (!seen.has(k)) seen.set(k, d); }
    inst.bank = [...seen.values()].sort(U.cmp);
    inst.mode = src.mode || 'drag';
    inst.instr = src.instr || (inst.mode === 'drag'
      ? 'Completá arrastrando (o tocando) las palabras de la ayuda memoria. Se pueden repetir y algunas sobran.'
      : 'Elegí en cada desplegable la opción que corresponde.');
    inst.ans = new Array(pf.blanks.length).fill(null);
  } else if (src.type === 'multi') {
    const k = Math.min(src.k || 6, src.pool.length);
    const tr = U.shuffle(src.pool.filter(p => p.ok)), fa = U.shuffle(src.pool.filter(p => !p.ok));
    let nt = Math.max(2, Math.min(tr.length, Math.round(k * (0.35 + Math.random() * 0.3))));
    const nf = Math.min(fa.length, k - nt); nt = Math.min(tr.length, k - nf);
    inst.opts = U.shuffle(tr.slice(0, nt).concat(fa.slice(0, nf)));
    inst.prompt = src.prompt;
    inst.instr = src.instr || 'Marcá todas las afirmaciones correctas. Cada incorrecta marcada resta.';
    inst.ans = new Set();
  } else if (src.type === 'single') {
    inst.opts = src.keepOrder ? src.opts.slice() : U.shuffle(src.opts);
    inst.prompt = src.prompt; inst.instr = src.instr || 'Elegí una opción.'; inst.ans = null;
  } else if (src.type === 'match') {
    const pairs = [], usedQ = new Set();
    for (const p of U.shuffle(src.pairs)) { if (usedQ.has(p.q)) continue; usedQ.add(p.q); pairs.push(p); if (pairs.length >= (src.k || 5)) break; }
    inst.pairs = pairs;
    const opts = new Map(); pairs.forEach(p => opts.set(U.norm(p.a), p.a));
    U.shuffle(src.pairs.filter(p => !opts.has(U.norm(p.a)))).slice(0, src.extra ?? 2).forEach(p => opts.set(U.norm(p.a), p.a));
    (src.d || []).forEach(a => { if (!opts.has(U.norm(a))) opts.set(U.norm(a), a); });
    inst.options = U.shuffle([...opts.values()]);
    inst.prompt = src.prompt; inst.instr = src.instr || 'Asociá cada elemento con la opción que corresponde.';
    inst.ans = new Array(pairs.length).fill('');
  } else if (src.type === 'calc') {
    inst.prompt = src.prompt; inst.fields = src.fields; inst.instr = src.instr || 'Completá los valores pedidos.';
    inst.ans = {};
  } else throw new Error('tipo desconocido ' + src.type);
  return inst;
}

function resetAnswers(i) {
  if (i.type === 'sect') { i.parts.forEach(resetAnswers); i.res = null; return; }
  i.ans = i.type === 'multi' ? new Set() : i.type === 'calc' ? {} : i.type === 'single' ? null
    : i.type === 'match' ? new Array(i.pairs.length).fill('') : new Array(i.blanks.length).fill(null);
  i.res = null;
}

function gradeFill(inst) {
  const res = inst.blanks.map(() => ({ ok: false, empty: false, correct: '' }));
  const groups = {};
  inst.blanks.forEach(b => { const g = b.group ?? ('#' + b.i); (groups[g] ||= []).push(b); });
  for (const g in groups) {
    const bl = groups[g];
    const pool = bl.map(b => ({ alts: b.alts.map(ansKey), canon: b.alts[0], used: false }));
    bl.forEach(b => {
      const a = inst.ans[b.i];
      if (a == null || a === '') { res[b.i].empty = true; return; }
      const hit = pool.find(p => !p.used && p.alts.includes(ansKey(a)));
      if (hit) { hit.used = true; res[b.i].ok = true; res[b.i].correct = hit.canon; }
    });
    const left = pool.filter(p => !p.used);
    bl.forEach(b => { if (!res[b.i].ok) { const p = left.shift(); res[b.i].correct = p ? p.canon : b.alts[0]; } });
  }
  const okn = res.filter(r => r.ok).length;
  return { frac: res.length ? okn / res.length : 0, detail: res, okn, n: res.length };
}
function gradeMulti(inst) {
  const nt = inst.opts.filter(o => o.ok).length, nf = inst.opts.length - nt;
  let tp = 0, fp = 0;
  inst.opts.forEach((o, i) => { if (inst.ans.has(i)) { if (o.ok) tp++; else fp++; } });
  return { frac: Math.max(0, (nt ? tp / nt : 0) - (nf ? fp / nf : 0)), tp, fp, nt };
}
function gradeSingle(inst) { const o = inst.opts[inst.ans]; return { frac: o && o.ok ? 1 : 0 }; }
function gradeMatch(inst) {
  const det = inst.pairs.map((p, i) => ({ ok: U.norm(inst.ans[i]) === U.norm(p.a), empty: !inst.ans[i] }));
  return { frac: det.filter(d => d.ok).length / det.length, detail: det };
}
/* Acepta 1.250 / 1,25 / 0.26: con un único separador seguido de 3 dígitos prueba ambas lecturas. */
function parseNums(v) {
  const m = String(v).replace(/\s/g, '').match(/^-?[\d.,]+/); if (!m) return [];
  let s = m[0]; const out = [];
  const hasD = s.includes('.'), hasC = s.includes(',');
  if (hasD && hasC) out.push(s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, ''));
  else if (hasC || hasD) {
    const parts = s.split(hasC ? ',' : '.');
    if (parts.length > 2) out.push(parts.join(''));
    else { out.push(parts[0] + '.' + parts[1]); if (parts[1].length === 3 && parts[0].length) out.push(parts.join('')); }
  } else out.push(s);
  return out.map(Number).filter(isFinite);
}
function checkField(f, v) {
  if (v == null || String(v).trim() === '') return { ok: false, empty: true };
  const k = f.kind || 'num';
  if (k === 'num') {
    const xs = parseNums(v); if (!xs.length) return { ok: false };
    const tol = Math.max(f.tol ?? 0, f.rel ? Math.abs(f.ans) * f.rel : 0);
    return { ok: xs.some(x => Math.abs(x - f.ans) <= tol + 1e-9) };
  }
  if (k === 'choice') return { ok: U.norm(v) === U.norm(f.ans) };
  if (k === 'ip') { const n = NET.toN(v); return { ok: !isNaN(n) && n === NET.toN(f.ans) }; }
  if (k === 'mask') { const n = NET.parseMask(v); return { ok: n === NET.parseMask(f.ans) }; }
  if (k === 'v6full') { const g = V6.expand(v); return { ok: !!g && g.join(':') === String(v).trim().toLowerCase() && g.join(':') === f.ans }; }
  if (k === 'seq') {
    const got = (String(v).toUpperCase().match(/[RH]\d/g) || []).join(' ');
    return { ok: f.ans === '' ? got === '' && /ningun|^\s*[-—–]\s*$/i.test(v) : got === f.ans };
  }
  if (k === 'v6short') return { ok: U.loose(v) === U.loose(f.ans) };
  const alts = [f.ans].concat(f.alts || []);
  return { ok: alts.map(U.loose).includes(U.loose(v)) || alts.map(ansKey).includes(ansKey(v)) };
}
function gradeCalc(inst) {
  const det = inst.fields.map(f => checkField(f, inst.ans[f.key]));
  return { frac: det.filter(d => d.ok).length / det.length, detail: det };
}
function gradeSect(s) {
  const rs = s.parts.map(p => (p.res = grade(p)));
  return { frac: rs.reduce((a, r) => a + r.frac, 0) / rs.length, parts: rs };
}
function grade(inst) { return { fill: gradeFill, multi: gradeMulti, single: gradeSingle, match: gradeMatch, calc: gradeCalc, sect: gradeSect }[inst.type](inst); }

function answered(inst) {
  if (inst.type === 'sect') return inst.parts.map(answered).reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]);
  if (inst.type === 'fill') return [inst.ans.filter(a => a != null && a !== '').length, inst.blanks.length];
  if (inst.type === 'multi') return [inst.ans.size ? 1 : 0, 1];
  if (inst.type === 'single') return [inst.ans != null ? 1 : 0, 1];
  if (inst.type === 'match') return [inst.ans.filter(Boolean).length, inst.pairs.length];
  return [inst.fields.filter(f => String(inst.ans[f.key] ?? '').trim() !== '').length, inst.fields.length];
}

/* Secciones del simulacro: varias consignas EJERCICIO-FINAL de una unidad con una sola ayuda memoria. */
const UNIT_EXTRA = {};
const unitPools = {};
function fillWords(item) {
  let src = item;
  if (item.type === 'gen') { if (!item.fillGen) return []; src = item.make(); }
  if (item.type !== 'gen' && item.type !== 'fill') return [];
  return parseFill(src.text).blanks.map(b => b.alts[0]).concat(src.d || []);
}
function unitPool(u) {
  if (unitPools[u]) return unitPools[u];
  const tids = new Set(TOPICS.filter(t => t.unit === u).map(t => t.id));
  const seen = new Map();
  BANK.filter(b => b.final && tids.has(b.topic)).forEach(b => fillWords(b).forEach(w => { const k = bkey(w); if (!seen.has(k)) seen.set(k, w); }));
  (UNIT_EXTRA[u] || []).forEach(w => { const k = bkey(w); if (!seen.has(k)) seen.set(k, w); });
  return (unitPools[u] = [...seen.values()]);
}
function bankFrom(words, pool, extraMin, ratio) {
  const seen = new Map(); const put = w => { const k = bkey(w); if (!seen.has(k)) seen.set(k, w); };
  words.forEach(put);
  const n = seen.size;
  U.shuffle(pool.filter(w => !seen.has(bkey(w)))).slice(0, Math.max(extraMin, Math.round(n * ratio))).forEach(put);
  return [...seen.values()].sort(U.cmp);
}
function widenBank(inst, u) {
  if (inst.type !== 'fill') return;
  inst.bank = bankFrom(inst.bank, unitPool(u), 8, 0.6);
}
function makeSection(u, title, parts) {
  const words = [];
  parts.forEach(p => { p.blanks.forEach(b => words.push(b.alts[0])); (p.src.d || []).forEach(w => words.push(w)); p.mode = 'drag'; });
  const s = { uid: 'x' + (++uidc), type: 'sect', item: null, src: {}, topic: parts[0].topic, title, parts, unit: u, c: 4,
    imp: parts.some(p => p.imp), intro: '', instr: 'Complete los textos, diagramas y tablas. Al final de la sección está la ayuda memoria con las palabras de toda la unidad: se pueden repetir y muchas sobran.' };
  s.bank = bankFrom(words, unitPool(u), 12, 0.45);
  s.exp = parts.filter(p => p.exp).map((p, i) => `<p><b>${'abcdefgh'[parts.indexOf(p)]}) ${p.title}.</b> ${p.exp}</p>`).join('');
  return s;
}

"use strict";
/* Ejercicios al estilo de "Ejercicios Final 2026s1": topología de 4 routers con tablas de ruteo
   (ping con TTL dado, datagramas que se generan, tramas que ve un sniffer) y orden de datagramas UDP vs TCP. */

// [equipo, interfaz, red]; R4 tiene eth0 en D y eth1 en C, como en el enunciado
const FT_IFS = [['H1', 'eth0', 'A'], ['R1', 'eth0', 'A'], ['R1', 'eth1', 'B'], ['R2', 'eth0', 'B'], ['R3', 'eth0', 'B'],
  ['R2', 'eth1', 'C'], ['R4', 'eth1', 'C'], ['H2', 'eth0', 'C'], ['R3', 'eth1', 'D'], ['R4', 'eth0', 'D'], ['H3', 'eth0', 'D']];
const FT_R = ['R1', 'R2', 'R3', 'R4'], FT_H = ['H1', 'H2', 'H3'];
const FT_TYPES = { req: 'ICMP Echo Request', rep: 'ICMP Echo Reply', te: 'ICMP Time Exceeded', du: 'ICMP Dest. Unreachable', arpreq: 'ARP Request', arprep: 'ARP Reply' };
const FT_DTYPES = { rep: 'ICMP Echo Reply (type 0, code 0)', te: 'ICMP Time Exceeded (type 11, code 0)', du: 'ICMP Destination Unreachable, Network Unreachable (type 3, code 0)' };
const FT_DTYPE_OPTS = Object.values(FT_DTYPES).concat(['ICMP Destination Unreachable, Host Unreachable (type 3, code 1)', 'ICMP Redirect (type 5)']);
const BCAST = 'ff:ff:ff:ff:ff:ff';

const ftMatch = (ip, dst, pre) => NET.net(NET.toN(ip), pre) === NET.net(NET.toN(dst), pre);
const ftMac = m => ':' + m;

function ftBuild() {
  const o1 = U.shuffle([12, 16, 24, 31, 45, 60, 77, 96, 103, 130, 150, 185, 200, 210]).slice(0, 4);
  const nets = {};
  'ABCD'.split('').forEach((k, i) => { nets[k] = { k, o1: o1[i], base: `${o1[i]}.${U.int(0, 40)}.${U.int(0, 9)}` }; });
  const used = { A: new Set(), B: new Set(), C: new Set(), D: new Set() };
  const macs = U.shuffle(Array.from({ length: 200 }, (_, i) => (i + 40).toString(16)));
  const sc = { nets, devs: {}, byIp: {}, ifs: [] };
  FT_IFS.forEach(([dev, name, net], i) => {
    const host = dev[0] === 'H';
    let o; do { o = host ? U.int(2, 99) : U.int(1, 9); } while (used[net].has(o));
    used[net].add(o);
    const itf = { dev, name, net, ip: `${nets[net].base}.${o}`, mac: macs[i] };
    sc.ifs.push(itf); sc.byIp[itf.ip] = itf;
    (sc.devs[dev] = sc.devs[dev] || { name: dev, host, ifs: [] }).ifs.push(itf);
  });
  const on = (dev, net) => sc.devs[dev].ifs.find(i => i.net === net);
  sc.on = on;
  sc.dg = {
    H1: on('R1', 'A').ip,
    H2: on(U.pick(['R2', 'R4']), 'C').ip,
    H3: on(U.pick(['R3', 'R4']), 'D').ip
  };
  sc.rt = {};
  for (const r of FT_R) {
    const mine = sc.devs[r].ifs.map(i => i.net);
    const tb = mine.map(n => ({ dst: nets[n].base + '.0', pre: 24, nh: null, net: n }));
    for (const x of 'ABCD') {
      if (mine.includes(x)) continue;
      const best = ftBest(sc, r, x);
      tb.push({ dst: nets[x].base + '.0', pre: 24, nh: U.pick(best), net: x });
    }
    sc.rt[r] = tb;
  }
  return sc;
}
function ftNbrs(sc, r) {
  const out = [];
  for (const i of sc.devs[r].ifs) for (const j of sc.ifs) if (j.net === i.net && j.dev !== r && j.dev[0] === 'R') out.push(j);
  return out;
}
function ftDist(sc, r, x, seen) {
  if (sc.devs[r].ifs.some(i => i.net === x)) return 0;
  seen = new Set(seen).add(r);
  let best = Infinity;
  for (const n of ftNbrs(sc, r)) if (!seen.has(n.dev)) best = Math.min(best, 1 + ftDist(sc, n.dev, x, seen));
  return best;
}
function ftBest(sc, r, x) {
  const ns = ftNbrs(sc, r), d = ns.map(n => ftDist(sc, n.dev, x, [r]));
  const m = Math.min(...d);
  return ns.filter((_, i) => d[i] === m).map(n => n.ip);
}
function ftCompress(sc, r) {
  const tb = sc.rt[r], rem = tb.filter(e => e.nh);
  if (!rem.length || Math.random() < 0.2) return;
  const cnt = {}; rem.forEach(e => { cnt[e.nh] = (cnt[e.nh] || 0) + 1; });
  const top = Math.max(...Object.values(cnt));
  const def = U.pick(Object.keys(cnt).filter(k => cnt[k] === top));
  sc.rt[r] = tb.filter(e => !e.nh || e.nh !== def || Math.random() < 0.15);
  sc.rt[r].push({ dst: '0.0.0.0', pre: 0, nh: def });
}
function ftMutate(sc) {
  const r = U.pick(FT_R), tb = sc.rt[r], rem = tb.filter(e => e.nh);
  if (!rem.length) return;
  const e = U.pick(rem);
  if (Math.random() < 0.35) { tb.splice(tb.indexOf(e), 1); return; }
  const alt = ftNbrs(sc, r).map(n => n.ip).filter(ip => ip !== e.nh);
  if (alt.length) e.nh = U.pick(alt);
}
function ftSummarize(sc) {
  for (const r of FT_R) for (const e of sc.rt[r]) if (e.nh && e.pre === 24 && Math.random() < 0.3) { e.dst = sc.nets[e.net].o1 + '.0.0.0'; e.pre = 8; }
}

function ftNext(sc, d, dst) {
  const dev = sc.devs[d];
  let nh;
  if (dev.host) {
    const i = dev.ifs[0];
    nh = ftMatch(i.ip, dst, 24) ? dst : sc.dg[d];
  } else {
    let best = null;
    for (const e of sc.rt[d]) if (ftMatch(dst, e.dst, e.pre) && (!best || e.pre > best.pre)) best = e;
    if (!best) return null;
    nh = best.nh || dst;
  }
  const to = sc.byIp[nh];
  if (!to) return null;
  const out = dev.ifs.find(i => i.net === to.net);
  return out ? { out, to } : null;
}
function ftArp(sc, out, to) {
  if (sc.arp[out.dev].has(to.ip)) return;
  sc.frames.push({ net: out.net, k: 'arpreq', ms: out.mac, md: BCAST, is: out.ip, id: to.ip, ttl: null });
  sc.frames.push({ net: out.net, k: 'arprep', ms: to.mac, md: out.mac, is: to.ip, id: out.ip, ttl: null });
  sc.arp[out.dev].add(to.ip); sc.arp[to.dev].add(out.ip);
}
function ftSend(sc, d) {
  const hops = []; let at = d.from, t = d.ttl;
  for (let g = 0; g < 600; g++) {
    const r = ftNext(sc, at, d.dst);
    if (!r) return { hops, end: 'noroute', at };
    ftArp(sc, r.out, r.to);
    sc.frames.push({ net: r.out.net, k: d.k, ms: r.out.mac, md: r.to.mac, is: d.src, id: d.dst, ttl: t });
    hops.push({ to: r.to.dev, ttl: t, net: r.out.net });
    const n = sc.devs[r.to.dev];
    if (n.ifs.some(i => i.ip === d.dst)) return { hops, end: 'ok', at: n.name, ttl: t };
    if (n.host) return { hops, end: 'drop', at: n.name };
    if (t <= 1) {
      return Object.assign({ hops, at: n.name }, ftCycle(hops.map(h => h.to)));
    }
    t--; at = n.name;
  }
  throw new Error('ftSend sin fin');
}
// el ruteo es determinístico: si un router se repite, el camino es periódico desde su primera aparición
function ftCycle(rs) {
  for (let k = 0; k < rs.length; k++) {
    const i = rs.indexOf(rs[k]);
    if (i < k) return { end: 'loop', cyc: [...new Set(rs.slice(i, k))].sort() };
  }
  return { end: 'ttl', cyc: null };
}
const ftSet = rs => rs.length === 1 ? rs[0] : rs.slice(0, -1).join(', ') + ' y ' + rs[rs.length - 1];
function ftRun(sc, a, b, T, R) {
  sc.frames = []; sc.arp = {}; Object.keys(sc.devs).forEach(k => { sc.arp[k] = new Set(); });
  const ip = h => sc.devs[h].ifs[0].ip;
  const ds = [];
  const go = d => { d.res = ftSend(sc, d); ds.push(d); return d; };
  const err = d => {
    if (d.res.end === 'ok' || d.res.end === 'drop') return null;
    const x = d.res.at, back = ftNext(sc, x, d.src);
    const src = back ? back.out.ip : sc.devs[x].ifs[0].ip;
    return go({ k: d.res.end === 'noroute' ? 'du' : 'te', from: x, src, dst: d.src, ttl: 64, to: sc.byIp[d.src].dev, about: d });
  };
  const d1 = go({ k: 'req', from: a, src: ip(a), dst: ip(b), ttl: T, to: b });
  if (d1.res.end === 'ok') {
    const d2 = go({ k: 'rep', from: b, src: ip(b), dst: ip(a), ttl: R, to: a });
    err(d2);
  } else err(d1);
  return ds;
}

function ftScenario(target) {
  const pairs = [['H1', 'H3'], ['H1', 'H3'], ['H1', 'H3'], ['H1', 'H2'], ['H2', 'H1'], ['H3', 'H1'], ['H2', 'H3'], ['H3', 'H2']];
  for (let g = 0; g < 3000; g++) {
    const sc = ftBuild();
    FT_R.forEach(r => ftCompress(sc, r));
    const m = target === 'ok' ? U.pick([0, 0, 1]) : U.pick([1, 1, 2]);
    for (let i = 0; i < m; i++) ftMutate(sc);
    ftSummarize(sc);
    const [a, b] = U.pick(pairs);
    const T = U.pick([2, 3, 4, 4, 5, 6, 64]), R = U.pick([64, 64, 128, 255]);
    const ds = ftRun(sc, a, b, T, R);
    const sig = ds.map(d => d.res.end);
    const ok = { ok: sig.every(s => s === 'ok'), replyloop: sig[0] === 'ok' && sig[1] === 'loop', ttl: sig[0] === 'ttl',
      loop: sig[0] === 'loop', noroute: sig.includes('noroute'), any: true }[target];
    if (!ok || sig.includes('drop')) continue;
    const cnt = {}; sc.frames.forEach(f => { cnt[f.net] = (cnt[f.net] || 0) + 1; });
    const cand = 'ABCD'.split('').filter(n => cnt[n] >= 2 && cnt[n] <= 5);
    if (!cand.length) continue;
    sc.snif = cand.includes('B') && Math.random() < 0.5 ? 'B' : U.pick(cand);
    Object.assign(sc, { a, b, T, R, ds });
    return sc;
  }
  return null;
}
function ftMake(targets) {
  let sc = null;
  for (let i = 0; i < 5 && !sc; i++) sc = ftScenario(U.pick(targets));
  return sc || ftScenario('any');
}

const FT_POS = {
  bus: { A: [40, 520, 130], B: [40, 720, 300], C: [30, 700, 690], D: [520, 880, 520] },
  host: { H1: [70, 40, 145, 55], H2: [50, 590, 125, 605], H3: [790, 440, 770, 405] },
  rtr: { R1: [400, 215], R2: [330, 450], R3: [640, 400], R4: [600, 605] },
  tbl: { R1: [95, 150], R2: [30, 345], R3: [590, 150], R4: [718, 578] },
  snif: { A: [200, 98, 118], B: [460, 318, 300], C: [170, 650, 670], D: [720, 488, 508] }
};
function ftSVG(sc) {
  const P = FT_POS, s = [];
  const tx = (x, y, t, c) => `<text x="${x}" y="${y}"${c ? ` class="${c}"` : ''}>${U.esc(t)}</text>`;
  for (const [n, [x1, x2, y]] of Object.entries(P.bus)) s.push(`<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" class="bus${n === sc.snif ? ' sn' : ''}"/>`);
  const drop = (x, y1, y2, itf, withIp) => {
    const top = Math.min(y1, y2), mid = (y1 + y2) / 2;
    s.push(`<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" class="ln"/>`);
    s.push(tx(x + 7, withIp ? mid - 3 : mid + 5, `${itf.name} ${ftMac(itf.mac)}`, 'if'));
    if (withIp) s.push(tx(x + 7, mid + 13, `${itf.ip}/24`, 'ip'));
    return top;
  };
  for (const h of FT_H) {
    const [bx, by, lx, ly] = P.host[h], itf = sc.devs[h].ifs[0], x = bx + 30;
    s.push(`<rect x="${bx}" y="${by}" width="60" height="45" rx="10" class="box"/>`, tx(x, by + 28, h, 'nm'));
    drop(x, by + 45, P.bus[itf.net][2], itf, false);
    s.push(tx(lx, ly, `${itf.ip}/24`, 'ip'), tx(lx, ly + 18, `DG = ${sc.dg[h]}`, 'ip'));
  }
  for (const r of FT_R) {
    const [cx, cy] = P.rtr[r];
    for (const itf of sc.devs[r].ifs) {
      const by = P.bus[itf.net][2];
      drop(cx, by < cy ? cy - 32 : cy + 32, by, itf, true);
    }
    s.push(`<ellipse cx="${cx}" cy="${cy}" rx="60" ry="32" class="box"/>`, tx(cx, cy + 6, r, 'nm'));
    const [x0, y0] = P.tbl[r], tb = sc.rt[r];
    s.push(tx(x0, y0, `Router ${r}`, 'th'), tx(x0, y0 + 18, 'Dest.', 'tb'), tx(x0 + 96, y0 + 18, 'Mask', 'tb'), tx(x0 + 140, y0 + 18, 'Next Hop', 'tb'));
    tb.forEach((e, i) => {
      const y = y0 + 36 + i * 17;
      s.push(tx(x0, y, e.dst, 'tb'), tx(x0 + 96, y, '/' + e.pre, 'tb'), tx(x0 + 140, y, e.nh || '-', 'tb'));
    });
  }
  const [sx, sy, ly] = P.snif[sc.snif];
  s.push(`<line x1="${sx + 32}" y1="${ly}" x2="${sx + 32}" y2="${P.bus[sc.snif][2]}" class="ln sn"/>`, `<rect x="${sx}" y="${sy}" width="64" height="20" rx="4" class="snb"/>`, tx(sx + 32, sy + 14, 'sniffer', 'snt'));
  return `<div class="ftw"><svg class="fts" viewBox="0 0 950 700" role="img" aria-label="Topología: H1 en la red de R1; R1, R2 y R3 en una red común; H2 entre R2 y R4; H3 entre R3 y R4">${s.join('')}</svg></div>`;
}

function ftOutcome(d) {
  return { ok: `Llega a ${d.to}`, ttl: 'Un router lo descarta porque vence el TTL', loop: 'Queda en un loop entre routers hasta que vence el TTL', noroute: 'Un router lo descarta porque no tiene ruta al destino' };
}
function ftTrace(d) {
  const h = d.res.hops, show = h.length > 9 ? h.slice(0, 5).concat([null], h.slice(-2)) : h;
  return [`${d.from} (sale con TTL ${d.ttl})`].concat(show.map(x => x ? `${x.to} (llega con ${x.ttl})` : '…')).join(' → ');
}
function ftEnd(d) {
  const r = d.res;
  if (r.end === 'ok') return `llega a ${d.to} con TTL ${r.ttl}`;
  if (r.end === 'noroute') return `${r.at} no tiene una entrada que matchee ${d.dst} (ni ruta default)`;
  if (r.end === 'loop') return `circula entre ${ftSet(r.cyc)}; ${r.at} lo recibe con TTL 1 y lo descarta`;
  return `${r.at} lo recibe con TTL 1 y lo descarta`;
}
const FT_ORD = ['', 'primer', 'segundo', 'tercer'];
function ftDgramFields(sc, d, k, F, html) {
  const p = `d${k}`, out = ftOutcome(d), r = d.res;
  const rows = [];
  const row = (label, key) => rows.push(`<div class="frow"><span class="fl">${label}</span>[[${key}]]</div>`);
  if (k > 1) {
    F.push({ key: p + 'ty', label: `Datagrama ${k}: tipo`, kind: 'choice', options: FT_DTYPE_OPTS, ans: FT_DTYPES[d.k],
      why: d.k === 'rep' ? `${d.from} contesta el Echo Request` : d.k === 'te' ? `${d.from} recibió el datagrama ${k - 1} con TTL 1` : `${d.from} no tiene ruta para el datagrama ${k - 1}` });
    F.push({ key: p + 'fr', label: `Datagrama ${k}: quién lo genera`, kind: 'choice', options: FT_H.concat(FT_R), ans: d.from });
    F.push({ key: p + 'to', label: `Datagrama ${k}: IP destino`, kind: 'ip', ans: d.dst, why: d.k === 'rep' ? 'la IP origen del Echo Request' : `el error va al origen del datagrama descartado (${d.to})` });
    row('Tipo de mensaje', p + 'ty'); row('¿Quién lo genera?', p + 'fr'); row('IP destino', p + 'to');
  }
  F.push({ key: p + 'oc', label: `Datagrama ${k}: qué le pasa`, kind: 'choice', options: [out.ok, out.ttl, out.loop, out.noroute], ans: out[r.end], why: ftEnd(d) });
  row('¿Qué le pasa?', p + 'oc');
  if (r.end !== 'loop') {
    const seq = r.hops.map(h => h.to).filter(x => x[0] === 'R').join(' ');
    F.push({ key: p + 'rs', label: `Datagrama ${k}: routers que atraviesa`, kind: 'seq', ans: seq, show: seq ? seq.split(' ').join(' → ') : 'ninguno', wide: true, why: ftTrace(d) });
    row(`Routers por los que pasa, en orden${k > 1 ? ', sin contar el que lo genera' : ''} (por ejemplo: R1 R2; si no pasa por ninguno, "ninguno")`, p + 'rs');
  } else {
    const sets = [];
    for (let m = 3; m < 16; m++) { const s = FT_R.filter((_, i) => m & (1 << i)); if (s.length >= 2) sets.push(ftSet(s)); }
    sets.sort((x, y) => x.length - y.length);
    F.push({ key: p + 'cy', label: `Datagrama ${k}: routers del loop`, kind: 'choice', options: sets, ans: ftSet(r.cyc), why: ftTrace(d) });
    row('¿Entre qué routers circula?', p + 'cy');
  }
  if (r.end === 'ok') {
    F.push({ key: p + 'tl', label: `Datagrama ${k}: TTL al llegar a ${d.to}`, ans: r.ttl, why: `${d.ttl} − ${r.hops.length - 1} routers` });
    row(`TTL con el que llega a ${d.to}`, p + 'tl');
  } else {
    F.push({ key: p + 'at', label: `Datagrama ${k}: router que lo descarta`, kind: 'choice', options: FT_R, ans: r.at, why: ftEnd(d) });
    row('¿Qué router lo descarta?', p + 'at');
  }
  const desc = k === 1 ? `ICMP Echo Request de ${d.from} a ${d.to}` : 'Generado como consecuencia del anterior';
  html.push(`<p><b>Datagrama ${k}.</b> ${desc}</p><div class="flist">${rows.join('')}</div>`);
}
function ftFrameFields(sc, F) {
  const fr = sc.frames.filter(f => f.net === sc.snif);
  const macs = sc.ifs.filter(i => i.net === sc.snif).map(i => ftMac(i.mac));
  const types = Object.values(FT_TYPES);
  const rows = fr.map((f, i) => {
    const p = `f${i}`, arp = f.k.startsWith('arp');
    F.push({ key: p + 't', label: `Trama ${i + 1}: tipo`, kind: 'choice', options: types, ans: FT_TYPES[f.k] });
    F.push({ key: p + 'ms', label: `Trama ${i + 1}: MAC origen`, kind: 'choice', options: macs, ans: ftMac(f.ms) });
    F.push({ key: p + 'md', label: `Trama ${i + 1}: MAC destino`, kind: 'choice', options: macs.concat([BCAST]), ans: f.md === BCAST ? BCAST : ftMac(f.md),
      why: f.k === 'arpreq' ? 'el ARP Request va en broadcast' : f.k === 'arprep' ? 'el ARP Reply va unicast a quien preguntó' : 'la MAC del próximo salto' });
    F.push({ key: p + 'is', label: `Trama ${i + 1}: IP origen${arp ? ' (sender)' : ''}`, kind: 'ip', ans: f.is });
    F.push({ key: p + 'id', label: `Trama ${i + 1}: IP destino${arp ? ' (target)' : ''}`, kind: 'ip', ans: f.id, why: arp ? '' : 'las IP no cambian salto a salto' });
    F.push({ key: p + 'tt', label: `Trama ${i + 1}: TTL`, kind: 'text', ans: arp ? '-' : String(f.ttl), alts: arp ? ['—', '–', 'no', 'no tiene', 'no aplica', 'n/a', 'na', 'x'] : [], show: arp ? '— (ARP no tiene TTL)' : String(f.ttl) });
    return `<tr><td class="r">${i + 1}</td><td>[[${p}t]]</td><td>[[${p}ms]]</td><td>[[${p}md]]</td><td>[[${p}is]]</td><td>[[${p}id]]</td><td>[[${p}tt]]</td></tr>`;
  });
  return { n: fr.length, html: `<div class="tw"><table><tr><th>#</th><th>Tipo</th><th>MAC origen</th><th>MAC destino</th><th>IP origen</th><th>IP destino</th><th>TTL</th></tr>${rows.join('')}</table></div>` };
}
function ftAssume(sc) {
  return `<ul class="fine"><li>Las ARP caches empiezan vacías. Quien recibe un ARP Request dirigido a él guarda la MAC de quien preguntó.</li><li>${sc.b} responde con TTL inicial <b>${sc.R}</b>; los routers generan sus mensajes ICMP con TTL 64 y con la IP de la interfaz por la que los envían.</li><li>Los routers no envían ICMP Redirect. Sólo se indica el último byte de cada MAC address.</li></ul>`;
}
function ftExp(sc) {
  const ds = sc.ds.map((d, i) => `<li><b>Datagrama ${i + 1}</b> (${FT_TYPES[d.k]}, ${d.src} → ${d.dst}): ${ftTrace(d)}. ${ftEnd(d).replace(/^./, c => c.toUpperCase())}.</li>`).join('');
  return `<ul>${ds}</ul><p>Cada router decrementa el TTL antes de reenviar; si lo recibe con TTL 1, lo descarta y avisa al origen con un Time Exceeded. Nunca se genera un ICMP de error por otro ICMP de error. Ante un loop, el que descarta depende de la paridad del TTL.</p>`;
}

add('ejip', [
  GEN('ej-ft-big', 'Ejercicio de IP/ICMP: ping en una topología', 4, () => {
    const sc = ftMake(['ok', 'replyloop', 'replyloop', 'ttl', 'loop', 'noroute']);
    const F = [], a = [];
    sc.ds.forEach((d, i) => ftDgramFields(sc, d, i + 1, F, a));
    const fr = ftFrameFields(sc, F);
    const net = sc.nets[sc.snif].base + '.0/24';
    return { type: 'calc', title: 'Ejercicio de IP/ICMP: ping en una topología', instr: 'Completá los campos. En los routers que atraviesa, escribí los nombres en orden separados por espacios.',
      prompt: `<p>Dada la siguiente topología de red, el host <b>${sc.a}</b> genera un mensaje <b>ICMP Echo Request con TTL = ${sc.T}</b> hacia el host <b>${sc.b}</b>.</p>${ftSVG(sc)}${ftAssume(sc)}
        <h4>a) Datagramas que se producen</h4><p>En total se generan <b>${sc.ds.length}</b> datagramas distintos. Para cada uno, indicá qué le pasa y el camino que recorre.</p>${a.join('')}
        <h4>b) Tramas que captura el sniffer</h4><p>Un sniffer está en el dominio de broadcast de la red <b class="mono">${net}</b> (marcada en rojo), y la red usa un hub. Captura <b>${fr.n}</b> tramas en todo el escenario. Completalas en orden; en las tramas ARP, poné en IP origen y destino la sender y la target IP.</p>${fr.html}`,
      fields: F, exp: ftExp(sc) };
  }, { big: true }),
  GEN('ej-ft-path', '¿Qué camino sigue el ping?', 2, () => {
    const sc = ftMake(['ok', 'replyloop', 'ttl', 'loop', 'noroute']);
    const F = [], a = [];
    sc.ds.forEach((d, i) => ftDgramFields(sc, d, i + 1, F, a));
    return { type: 'calc', title: '¿Qué camino sigue el ping?', instr: 'Seguí cada datagrama con las tablas de ruteo y los default gateways.',
      prompt: `<p>${sc.a} hace ping a ${sc.b}: envía un <b>ICMP Echo Request con TTL = ${sc.T}</b>. Se generan <b>${sc.ds.length}</b> datagramas en total. Ignorá el sniffer.</p>${ftSVG(sc)}${ftAssume(sc)}${a.join('')}`,
      fields: F, exp: ftExp(sc) };
  }),
  GEN('ej-ft-sniff', 'Tramas en un dominio de broadcast', 3, () => {
    const sc = ftMake(['ok', 'ok', 'replyloop', 'ttl']);
    const F = [], fr = ftFrameFields(sc, F);
    return { type: 'calc', title: 'Tramas en un dominio de broadcast', instr: 'Completá cada trama capturada, en orden.',
      prompt: `<p>${sc.a} envía un <b>ICMP Echo Request con TTL = ${sc.T}</b> a ${sc.b}. Un sniffer conectado a un hub en la red <b class="mono">${sc.nets[sc.snif].base}.0/24</b> captura <b>${fr.n}</b> tramas. Describilas (en ARP, IP origen y destino son la sender y la target IP).</p>${ftSVG(sc)}${ftAssume(sc)}${fr.html}`,
      fields: F, exp: ftExp(sc) };
  })
]);

const SK_WORDS = [['HOLA', 'MUNDO'], ['PING', 'PONG'], ['REDES', 'UDESA'], ['ABC', 'DEFGH'], ['SOL', 'LUNA'], ['ALFA', 'BRAVO'], ['ROJO', 'VERDE']];
add('ejudp', [
  GEN('ej-sock-big', 'Ejercicio de sockets: orden de los datagramas', 4, () => {
    const [w1, w2] = U.pick(SK_WORDS), rev = Math.random() < 0.7, ms = U.pick([5, 10, 15, 20, 30]);
    const q = w => `'${w}'`;
    const first = rev ? w2 : w1, second = rev ? w1 : w2;
    const optsB = [`se leerá ${q(w1)} y ${q(w2)} en ese orden`, `el socket descartará ${q(rev ? w2 : w1)} por llegar fuera de secuencia`,
      `se leerá ${q(first + second)} todo junto`, `se leerá ${q(w2)} y ${q(w1)} en ese orden`, 'ninguna de las anteriores'];
    const ex = U.pick([
      () => {
        const L = Math.max(w1.length, w2.length), w = w1.length >= w2.length ? w1 : w2, b = L - 2;
        return { d: `El server llama a la system call de lectura con un buffer de <b>${b} bytes</b>. ¿Qué lee cuando llega el mensaje ${q(w)}?`,
          u: { ans: `Lee ${q(w.slice(0, b))} y el resto de ese datagrama se descarta`, o: [`Lee ${q(w.slice(0, b))} y en la llamada siguiente ${q(w.slice(b))}`, 'Falla: el datagrama no entra y se descarta entero', 'IP fragmenta el datagrama para que entre en el buffer'],
            why: 'con UDP cada lectura consume un datagrama entero: lo que no entra en el buffer se pierde' },
          t: { ans: `Lee hasta ${b} bytes y lo que falta queda en el buffer de recepción para la próxima llamada`, o: [`Lee ${q(w.slice(0, b))} y el resto se descarta`, 'TCP retransmite el segmento hasta que entre en el buffer', 'Falla la conexión'],
            why: 'TCP es un byte stream: lo no leído queda en el buffer del socket' } };
      },
      () => ({ d: `El datagrama con ${q(w1)} se pierde en la red. ¿Qué lee el server?`,
        u: { ans: `Sólo ${q(w2)}; la siguiente lectura queda bloqueada esperando otro datagrama`, o: [`${q(w1)} y ${q(w2)}: UDP retransmite lo perdido`, `${q(w2)} y después un error de la system call`, 'Nada: el socket descarta todo lo que llegue después de una pérdida'],
          why: 'UDP no confirma ni retransmite; si la aplicación necesita confiabilidad la tiene que implementar ella' },
        t: { ans: `${q(w1 + w2)} en orden, después de que el cliente retransmite el segmento perdido`, o: [`Sólo ${q(w2)}`, `${q(w2)} y después ${q(w1)}`, 'Nada: se cierra la conexión'],
          why: 'TCP detecta la pérdida (no llega el ACK), retransmite y entrega los bytes en orden' } }),
      () => ({ d: 'Antes de recibir, ¿qué system calls necesita el server además de socket() y bind()?',
        u: { ans: 'Ninguna más: puede llamar directamente a recvfrom()', o: ['listen() y accept()', 'connect()', 'Sólo accept()'],
          why: 'UDP no tiene conexión: un socket ligado a un port recibe datagramas de cualquier cliente' },
        t: { ans: 'listen() y accept(), que devuelve un socket nuevo para la conexión', o: ['Ninguna más: puede llamar directamente a recv()', 'connect()', 'Sólo accept(), sin listen()'],
          why: 'el server TCP espera conexiones con listen() y las acepta con accept()' } })
    ])();
    const ch = (key, label, o, why) => ({ key, label, kind: 'choice', options: U.shuffle([o.ans].concat(o.o)), ans: o.ans, why });
    return { type: 'calc', title: 'Ejercicio de sockets: orden de los datagramas',
      prompt: `<p>Una aplicación cliente envía dos datagramas UDP consecutivos a un servidor. El datagrama 1 contiene la cadena ${q(w1)} y el datagrama 2 contiene ${q(w2)}. ${rev ? `Debido a variaciones de retardo (jitter) en la red, el datagrama 2 llega al host destino ${ms} ms antes que el datagrama 1.` : `Llegan al host destino en el mismo orden en que se enviaron, separados por ${ms} ms.`}</p>
        <h4>a) Lectura</h4><div class="flist"><div class="frow"><span class="fl">¿Cuántas llamadas a la system call de lectura necesita hacer el servidor para leer todos los datos?</span>[[n]]</div><div class="frow"><span class="fl">¿Cómo se llama esa system call?</span>[[sc]]</div></div>
        <h4>b) ¿Qué datos leerá la aplicación?</h4><div class="flist"><div class="frow">[[b]]</div></div>
        <h4>c) Si el transporte fuese TCP y los datos viajaran en 2 segmentos</h4><div class="flist"><div class="frow"><span class="fl">¿Cuántas llamadas de lectura hacen falta?</span>[[tn]]</div><div class="frow"><span class="fl">¿Qué datos lee la aplicación?</span>[[tb]]</div></div>
        <h4>d) Otra situación</h4><p>${ex.d}</p><div class="flist"><div class="frow"><span class="fl">Con UDP</span>[[xu]]</div><div class="frow"><span class="fl">Con TCP</span>[[xt]]</div></div>`,
      fields: [
        { key: 'n', label: 'Llamadas de lectura con UDP', ans: 2, why: 'cada llamada devuelve un datagrama completo: UDP preserva los límites de los mensajes' },
        { key: 'sc', label: 'System call de lectura en UDP', kind: 'text', ans: 'recvfrom', alts: ['recvfrom()', 'recv', 'recv()', 'socket.recvfrom', 'socket.recvfrom()', 'sock.recvfrom()', 'recvfrom(2)'], why: 'recvfrom() devuelve los datos y la dirección (IP, port) del emisor' },
        { key: 'b', label: 'Datos que lee con UDP', kind: 'choice', options: optsB, ans: optsB[rev ? 3 : 0], why: rev ? 'UDP no numera ni reordena: el socket entrega los datagramas en el orden en que llegan, sin descartar ninguno' : 'llegan en orden y cada recvfrom devuelve un datagrama' },
        { key: 'tn', label: 'Llamadas de lectura con TCP', kind: 'choice', options: ['Igual: exactamente 2', 'Exactamente 1', 'No se puede asegurar: 1 o más, porque TCP no preserva los límites de los mensajes'],
          ans: 'No se puede asegurar: 1 o más, porque TCP no preserva los límites de los mensajes', why: 'TCP es un byte stream; si los dos segmentos ya están en el buffer, un solo recv puede devolver todo' },
        { key: 'tb', label: 'Datos que lee con TCP', kind: 'choice', options: [`${q(w1)} y ${q(w2)} en orden, posiblemente juntos (${q(w1 + w2)})`, `${q(w2)} y ${q(w1)}, en el orden de llegada`, `${q(w2 + w1)} todo junto`, `Sólo ${q(w1)}: el segmento fuera de orden se descarta`],
          ans: `${q(w1)} y ${q(w2)} en orden, posiblemente juntos (${q(w1 + w2)})`, why: rev ? `TCP reordena por número de secuencia: los bytes de ${q(w2)} esperan en el buffer hasta que llegan los de ${q(w1)}` : 'TCP entrega los bytes en orden' },
        ch('xu', 'Otra situación, con UDP', ex.u, ex.u.why),
        ch('xt', 'Otra situación, con TCP', ex.t, ex.t.why)
      ],
      exp: '<p>UDP: sin conexión, sin orden, sin retransmisión, pero preserva los límites de cada mensaje (un sendto, un recvfrom). TCP: orientado a conexión, confiable y ordenado, pero es un flujo de bytes sin límites entre mensajes.</p>' };
  }, { big: true }),
  MULTI('ej-sock-m', 'Sockets UDP vs TCP', '<p>¿Qué afirmaciones son correctas?</p>', [
    T('Con UDP, cada recvfrom() devuelve a lo sumo un datagrama.'),
    T('Con UDP, si dos datagramas llegan cambiados de orden, la aplicación los lee cambiados de orden.'),
    X('El socket UDP descarta los datagramas que llegan fuera de secuencia.', 'UDP no tiene números de secuencia: entrega lo que llega, en el orden en que llega.'),
    T('Con TCP, dos send() del cliente pueden leerse con un solo recv() en el server.'),
    X('Con TCP, cada recv() devuelve exactamente lo que envió un send().', 'TCP es un byte stream: no preserva los límites de los mensajes.'),
    T('Un server UDP puede atender a varios clientes con un único socket.'),
    X('Un server UDP necesita listen() y accept() antes de recibir.', 'Eso es de TCP; en UDP alcanza con bind() y recvfrom().'),
    T('recvfrom() devuelve, además de los datos, la IP y el port del emisor.'),
    X('Si se pierde un datagrama UDP, el cliente lo retransmite automáticamente.', 'UDP no retransmite: lo tiene que hacer la aplicación si lo necesita.')
  ])
]);

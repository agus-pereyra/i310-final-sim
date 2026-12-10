"use strict";
{
const $ = s => document.querySelector(s);
const LS = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
};
// claves de localStorage: la lista de perfiles es global; el resto va con el prefijo del perfil activo
const PROFILES = 'i310f.profiles', LEGACY = ['stats', 'sel', 'hist', 'mode', 'mode.final'];
const K = {};
function useProfile(name) {
  const p = 'i310f.p.' + encodeURIComponent(name.toLowerCase()) + '.';
  Object.assign(K, { stats: p + 'stats', sel: p + 'sel', hist: p + 'hist', mode: p + 'mode' });
}
const ss = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { } } };
const UNITS = [
  { u: 1, name: 'IPv4, NAT, IPv6', pts: 2, sect: [['fx-ip-fin', 'fx-ip-fin2', 'fx-ip-fin3'], ['fx-ip-hdr', 'fx-ip-hdr2', 'fx-ip-hdr3'], ['fx-ip-addr', 'fx-ip-addr2', 'fx-ip-subnet', 'fx-ip-clases', 'fx-ip-calc'], ['fx-ip-dabr', 'fx-ip-fwd', 'fx-ip-lpm', 'fx-ip-frag', 'fx-ip-fragcalc'], ['fx-v6-why', 'fx-v6-hdr', 'fx-v6-addr', 'fx-v6-nat']] },
  { u: 2, name: 'ARP, ICMP', pts: 0.5, sect: [['fx-arp', 'fx-arp2', 'fx-arp3'], ['fx-icmp', 'fx-icmp2', 'fx-icmp3']] },
  { u: 3, name: 'Routing Protocols', pts: 0.5, sect: [['fx-rp-tabla', 'fx-rp-tabla2'], ['fx-rp-tx', 'fx-rp-rip', 'fx-rp-ospf', 'fx-rp-bgp']] },
  { u: 4, name: 'LAN Ethernet, Switching, WiFi', pts: 1.5, sect: [['fx-eth', 'fx-eth2', 'fx-eth3'], ['fx-sw', 'fx-sw2', 'fx-sw-sim'], ['fx-wf-dg', 'fx-wf-dg2', 'fx-wf-dg3', 'fx-wf-tx', 'fx-wf-tx2']] },
  { u: 5, name: 'STP, VLANs', pts: 1, sect: [['fx-stp', 'fx-stp2', 'fx-stp-sim'], ['fx-vlan', 'fx-vlan2', 'fx-vlan3']] },
  { u: 6, name: 'Dispositivos de Internetworking', pts: 0.5, sect: [['fx-dv-tabla', 'fx-dv-tabla2'], ['fx-dv-tx', 'fx-dv-tx2', 'fx-dv-casos']] },
  { u: 7, name: 'Seguridad', pts: 1, sect: [['cr-env-dg', 'cr-env-tx', 'fx-env-q'], ['cr-fd-dg', 'cr-fd-tx', 'fx-fd-q'], ['fx-dg-privs', 'fx-dg-priva', 'fx-dg-auth', 'fx-sf-dg', 'fx-cr-conc', 'fx-cr-func', 'fx-cr-tls', 'fx-cr-tabla', 'ns-fw', 'ns-dmz', 'ns-vpn']] },
  { u: 8, name: 'Ejercicio de IP, ARP, ICMP', pts: 1, ex: ['ej-ft-big'] },
  { u: 9, name: 'Ejercicio basado en el TP D', pts: 1, ex: ['ej-sock-big'] }
];
const EXAM_MIN = 150;
const S = { mode: 'free', sel: new Set(), insts: [], submitted: false, t0: 0, timer: 0, held: null, onlyFinal: false };
const leaves = i => i.type === 'sect' ? i.parts : [i];
const impFails = i => leaves(i).some(p => p.imp && p.res && p.res.frac < 0.6);
const FINAL_BADGE = '<span class="fbadge" title="Consigna con el formato de los finales anteriores">EJERCICIO-FINAL</span>';

const topicById = id => TOPICS.find(t => t.id === id);
const unitOf = u => UNITS.find(x => x.u === u);
const examLike = () => S.mode === 'exam' || S.mode === 'examrev';
const stats = () => LS.get(K.stats, {});
function mastery(tid) {
  const st = stats(); const its = BANK.filter(b => b.topic === tid);
  const seen = its.filter(b => st[b.id]);
  if (!seen.length) return null;
  return { avg: seen.reduce((a, b) => a + st[b.id].last, 0) / seen.length, seen: seen.length, tot: its.length, bad: seen.filter(b => st[b.id].last < 0.6).length };
}
function weightedPick(items) {
  if (!items.length) return null;
  const st = stats();
  const w = items.map(it => it.type === 'gen' ? 1 : 1 / (1 + 2 * (st[it.id]?.n || 0)));
  let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < items.length; i++) { r -= w[i]; if (r <= 0) return items[i]; }
  return items[items.length - 1];
}

function renderPlate() {
  const groups = UNITS.map(u => ({ u: u.u, label: `${u.u} · ${u.name}`, pts: u.pts })).concat([{ u: 0, label: 'Extra · QoS y VoIP', pts: null }]);
  $('#ports').innerHTML = groups.map(g => {
    const ts = TOPICS.filter(t => t.unit === g.u);
    return `<div class="grp${g.u === 0 ? ' extra' : ''}"><div class="gh"><span>${U.esc(g.label)}</span>${g.pts != null ? `<b>${g.pts.toFixed(1).replace('.', ',')} pts</b>` : '<b>fuera del final</b>'}</div><div class="prow">${ts.map(portHTML).join('')}</div></div>`;
  }).join('');
  document.querySelectorAll('.port').forEach(b => {
    b.addEventListener('click', () => {
      if (examLike()) return;
      const id = b.dataset.t; S.sel.has(id) ? S.sel.delete(id) : S.sel.add(id);
      LS.set(K.sel, [...S.sel]); syncPlate(); updateStart(); showPort(id);
    });
    b.addEventListener('mouseenter', () => showPort(b.dataset.t));
    b.addEventListener('focus', () => showPort(b.dataset.t));
  });
  syncPlate();
}
function portHTML(t) {
  const m = mastery(t.id); const n = BANK.filter(b => b.topic === t.id).length;
  const lvl = !m ? 'off' : m.avg >= 0.8 ? 'hi' : m.avg >= 0.5 ? 'mid' : 'lo';
  return `<button class="port" type="button" id="port-${t.id}" data-t="${t.id}" aria-pressed="false" aria-label="${U.esc(t.name)}">
    <span class="leds"><i class="led lk"></i><i class="led ms ${lvl}"></i></span>
    <span class="jack"><span class="pins"></span></span>
    <span class="pn">${U.esc(t.port)}</span><span class="pt">${U.esc(t.short || t.name)}</span>
    <span class="pm">${m ? Math.round(m.avg * 100) + '%' : n + ' ej.'}</span></button>`;
}
function syncPlate() {
  document.querySelectorAll('.port').forEach(b => {
    const t = topicById(b.dataset.t);
    const on = examLike() ? t.unit > 0 : S.sel.has(t.id);
    b.setAttribute('aria-pressed', String(on));
    b.classList.toggle('dim', examLike() && t.unit === 0);
  });
  $('#plate').classList.toggle('locked', examLike());
}
function showPort(id) {
  const t = topicById(id); const m = mastery(id); const its = BANK.filter(b => b.topic === id);
  const gens = its.filter(b => b.type === 'gen').length;
  const fin = its.filter(b => b.final).length;
  $('#pinfo').innerHTML = `<b>${U.esc(t.port)} · ${U.esc(t.name)}</b> <span>${U.esc(t.desc)}.</span> <span class="pi-n">${its.length} ejercicios${gens ? `, ${gens} con valores aleatorios` : ''}${fin ? `, ${fin} EJERCICIO-FINAL` : ''}${m ? `. Practicaste ${m.seen}: promedio ${Math.round(m.avg * 100)}%${m.bad ? `, ${m.bad} para repasar` : ''}` : ''}.</span>`;
}

function reviewPool() {
  const st = stats(); const ids = S.sel.size ? S.sel : new Set(TOPICS.map(t => t.id));
  return BANK.filter(b => ids.has(b.topic) && st[b.id] && st[b.id].last < 0.6);
}
// incisos del simulacro cuya consigna (alguna de sus variantes) quedó por debajo de 60% la última vez
function examReviewPlan() {
  const st = stats(), bad = id => st[id] && st[id].last < 0.6;
  return UNITS.map(u => ({ u, slots: u.sect ? u.sect.map(ids => ids.filter(bad)).filter(a => a.length) : u.ex.filter(bad) })).filter(x => x.slots.length);
}
function updateStart() {
  const info = $('#startInfo'), btn = $('#startBtn');
  const hist = LS.get(K.hist, []);
  if (S.mode === 'examrev') {
    const plan = examReviewPlan(), n = plan.reduce((a, x) => a + (x.u.sect ? x.slots.length : 1), 0);
    btn.disabled = !plan.length; btn.textContent = 'Empezar simulacro de repaso';
    info.innerHTML = plan.length ? `Con el formato del simulacro, sólo los incisos en los que la última vez sacaste menos de 60%: <b>${n}</b> ${n === 1 ? 'inciso' : 'incisos'} de ${plan.length === 1 ? 'la unidad' : 'las unidades'} ${plan.map(x => x.u.u).join(', ')}. Cada inciso vuelve con alguna de las consignas que fallaste (las de datos aleatorios, con valores nuevos) y cada unidad con su ayuda memoria común. Cuando un inciso supera el 60%, sale del repaso.` : 'No tenés incisos del simulacro pendientes de repaso. Los que respondas con menos de 60% en un simulacro (o en la práctica de consignas EJERCICIO-FINAL) aparecen acá.';
    return;
  }
  if (S.mode === 'exam') {
    info.innerHTML = `Las 9 unidades con la estructura y la grilla del Examen Final Muestra: en las unidades 1 a 7, varios textos, tablas y diagramas para completar con una sola ayuda memoria por unidad; en la 8 y la 9, los ejercicios de IP/ICMP y de sockets. Duración real: ${EXAM_MIN} minutos.${hist.length ? ` Tus últimos simulacros: ${hist.slice(-5).map(h => `<b>${h.nota.toFixed(1).replace('.', ',')}</b>`).join(', ')}.` : ''}`;
    btn.disabled = false; btn.textContent = 'Empezar simulacro'; return;
  }
  const n = S.sel.size;
  if (S.mode === 'review') {
    const p = reviewPool();
    btn.disabled = !p.length; btn.textContent = 'Repasar errores';
    info.textContent = p.length ? `${p.length} ${p.length === 1 ? 'ejercicio' : 'ejercicios'} con menos de 60% la última vez${n ? ' en los puertos marcados' : ''}. Se toman hasta 10.` : 'No hay ejercicios pendientes de repaso en estos temas. Los que respondas con menos de 60% aparecen acá.';
    return;
  }
  const tot = BANK.filter(b => S.sel.has(b.topic) && (!S.onlyFinal || b.final)).length;
  btn.disabled = n === 0 || tot === 0; btn.textContent = 'Armar práctica';
  info.textContent = n === 0 ? 'Encendé al menos un puerto (tema) del panel.' : tot === 0 ? 'Estos temas no tienen consignas EJERCICIO-FINAL (QoS y VoIP no entran en el final).' : `${n} ${n === 1 ? 'tema' : 'temas'}, ${tot} ${S.onlyFinal ? 'consignas EJERCICIO-FINAL' : 'ejercicios'} en el banco: se eligen entre 5 y 10 al azar, priorizando los que menos viste.`;
}

function buildFree(ids) {
  const pools = ids.map(t => BANK.filter(b => b.topic === t && (!S.onlyFinal || b.final))).filter(p => p.length);
  const chosen = []; let budget = 0, oi = 0;
  const order = U.shuffle(pools.map((_, i) => i));
  for (let g = 0; g < 200; g++) {
    if (chosen.length >= 10 || (chosen.length >= 5 && budget >= 15)) break;
    const avail = pools[order[oi++ % order.length]].filter(it => !chosen.includes(it));
    if (!avail.length) { if (pools.every(p => p.every(it => chosen.includes(it)))) break; continue; }
    const it = weightedPick(avail); chosen.push(it); budget += it.c ?? 1;
  }
  return finishFree(chosen);
}
function finishFree(items) {
  const ord = id => TOPICS.findIndex(t => t.id === id);
  const insts = items.map(instantiate).sort((a, b) => ord(a.topic) - ord(b.topic));
  insts.forEach((i, k) => { i.pts = 0.5 * Math.min(i.c, 4); i.label = String(k + 1); if (i.item.final) widenBank(i, topicById(i.topic).unit); });
  return insts;
}
function buildReview() { return finishFree(U.shuffle(reviewPool()).slice(0, 10)); }
function buildExam(plan) {
  const pick = ids => instantiate(weightedPick(BANK.filter(b => ids.includes(b.id))));
  return (plan || UNITS.map(u => ({ u, slots: u.sect || u.ex }))).map(({ u, slots }) => {
    let inst;
    if (u.sect) {
      const parts = slots.map(pick);
      parts.forEach((p, k) => { p.label = 'abcdefgh'[k]; });
      inst = makeSection(u.u, u.name, parts);
      // en el repaso una unidad puede venir con menos incisos: vale la parte proporcional de sus puntos
      inst.pts = Math.round(u.pts * slots.length / u.sect.length * 100) / 100;
    } else { inst = pick(slots); inst.pts = u.pts; }
    inst.unit = u.u; inst.label = String(u.u);
    return inst;
  });
}

function start(reuse) {
  if (!reuse) S.insts = S.mode === 'exam' ? buildExam() : S.mode === 'examrev' ? buildExam(examReviewPlan()) : S.mode === 'review' ? buildReview() : buildFree([...S.sel]);
  else S.insts.forEach(i => { resetAnswers(i); i.checked = false; });
  if (!S.insts.length) return;
  S.submitted = false; clearHeld();
  $('#setup').hidden = true; $('#quiz').hidden = false;
  S.t0 = Date.now(); clearInterval(S.timer); S.timer = setInterval(tick, 1000);
  renderQuiz(); window.scrollTo(0, 0);
}
function tick() {
  const el = $('#clock'); if (!el) return;
  const s = Math.floor((Date.now() - S.t0) / 1000);
  el.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  if (S.mode === 'exam') el.classList.toggle('over', s > EXAM_MIN * 60);
}
function backToSetup() {
  clearInterval(S.timer); clearHeld();
  hideSugg(); $('#quiz').hidden = true; $('#quiz').innerHTML = ''; $('#setup').hidden = false;
  renderPlate(); updateStart(); window.scrollTo(0, 0);
}

function tagOf(inst) {
  if (inst.type === 'sect') return `Unidad ${inst.unit} · ${inst.parts.length} consignas y una ayuda memoria común`;
  if (inst.unit) return `Unidad ${inst.unit} · ${unitOf(inst.unit).name}`;
  const t = topicById(inst.topic); return `${t.port} · ${t.name}`;
}
function exHeader(inst, right) {
  return `<header class="ex-h"><span class="ex-n">${U.esc(inst.label)}</span><div class="ex-t"><h3>${U.esc(inst.title)}${inst.imp && inst.type !== 'sect' ? ' <abbr class="imp" title="Pregunta imperativa">*</abbr>' : ''}</h3><span class="tag">${inst.item && inst.item.final ? FINAL_BADGE + ' ' : ''}${U.esc(tagOf(inst))}</span></div>${right}</header>`;
}

function renderQuiz() {
  const tot = S.insts.reduce((a, i) => a + i.pts, 0);
  const title = S.mode === 'exam' ? 'Simulacro de final' : S.mode === 'examrev' ? 'Simulacro de repaso' : S.mode === 'review' ? 'Repaso de errores' : 'Práctica por temas';
  $('#quiz').innerHTML = `<div class="qbar"><div class="qb-l"><b>${title}</b><span class="qb-m">${S.insts.length} ${examLike() ? (S.insts.length === 1 ? 'unidad' : 'unidades') : 'ejercicios'}, ${U.num(tot)} pts${S.mode === 'exam' ? ' + 1 global' : ''}</span></div>
    <div class="qb-leds" id="qleds">${S.insts.map(i => `<a href="#ex-${i.uid}" class="ql" id="ql-${i.uid}" title="Ejercicio ${U.esc(i.label)}">${U.esc(i.label)}</a>`).join('')}</div>
    <div class="qb-r"><span class="clock"><span id="clock">00:00</span>${S.mode === 'exam' ? `<small> / ${EXAM_MIN}:00</small>` : ''}</span><button class="btn ghost" id="quitBtn" type="button">Salir</button></div></div>
    ${examLike() ? `<div class="cover"><p>${S.mode === 'examrev' ? 'Repaso con el formato del final: sólo los incisos que no aprobaste la última vez. ' : ''}Las preguntas con <abbr class="imp">*</abbr> son <b>imperativas</b>: si no se aprueban, se recupera la unidad. Respondé todo, aunque sea en forma incompleta. Como en el final, al terminar cada unidad está la ayuda memoria con las palabras de toda la unidad: algunas se repiten y muchas sobran.</p></div>` : ''}
    <div id="exList"></div>
    <div id="submitZone" class="submit"><button class="btn big" id="submitBtn" type="button">Entregar y corregir</button></div>`;
  const list = $('#exList');
  S.insts.forEach(i => list.appendChild(renderEx(i)));
  $('#submitBtn').onclick = trySubmit; $('#quitBtn').onclick = backToSetup;
  progress();
}

function fieldHTML(inst, f) {
  const id = `f-${inst.uid}-${f.key}`, lab = U.esc(U.strip(f.label || f.key));
  if (f.kind === 'choice') return `<select class="sel" id="${id}" data-f="${f.key}" aria-label="${lab}"><option value="">Elegir…</option>${f.options.map(o => `<option>${U.esc(o)}</option>`).join('')}</select>`;
  const txt = ['text', 'ip', 'mask', 'v6full', 'v6short', 'seq'].includes(f.kind);
  return `<input class="inp${f.wide ? ' wide' : ''}${f.kind === 'ip' ? ' ipw' : ''}" id="${id}" data-f="${f.key}" type="text" ${txt ? 'autocapitalize="off" spellcheck="false"' : 'inputmode="decimal"'} autocomplete="off" aria-label="${lab}">`;
}
function calcBody(inst, cell) {
  const placed = new Set();
  let html = inst.prompt.replace(/\[\[(\w+)\]\]/g, (_, k) => { const i = inst.fields.findIndex(x => x.key === k); if (i < 0) return '?'; placed.add(k); return cell(inst.fields[i], i); });
  const rest = inst.fields.map((f, i) => [f, i]).filter(([f]) => !placed.has(f.key));
  if (rest.length) html += `<div class="flist">${rest.map(([f, i]) => `<div class="frow"><span class="fl">${f.label}</span>${cell(f, i)}</div>`).join('')}</div>`;
  return html;
}
function renderEx(inst) {
  const card = document.createElement('article'); card.className = 'ex'; card.id = 'ex-' + inst.uid;
  let body = `<p class="instr">${U.esc(inst.instr)}</p>` + (inst.intro ? `<div>${inst.intro}</div>` : '');
  if (inst.type === 'fill') {
    body += fillText(inst);
    if (inst.mode === 'drag') body += bankHTML(inst.bank, 'Ayuda memoria', false);
  } else if (inst.type === 'sect') {
    body += inst.parts.map(p => `<section class="sp" id="ex-${p.uid}">${partHead(p)}${p.intro ? `<div>${p.intro}</div>` : ''}${fillText(p, true)}</section>`).join('');
    body += bankHTML(inst.bank, `Ayuda memoria de la unidad ${inst.unit} · podés escribir en los huecos`, true);
  } else if (inst.type === 'multi' || inst.type === 'single') {
    const ty = inst.type === 'multi' ? 'checkbox' : 'radio';
    body += `<div>${inst.prompt}</div><div class="opts">${inst.opts.map((o, i) => `<label class="opt"><input type="${ty}" name="o-${inst.uid}" id="o-${inst.uid}-${i}" value="${i}"><span class="ot">${o.t}</span></label>`).join('')}</div>`;
  } else if (inst.type === 'match') {
    body += `<div>${inst.prompt || ''}</div><div class="mtab">${inst.pairs.map((p, i) => `<div class="mrow"><div class="mq">${p.q}</div><select class="sel" id="m-${inst.uid}-${i}" data-m="${i}" aria-label="${U.esc(U.strip(p.q))}"><option value="">Elegir…</option>${inst.options.map(o => `<option>${U.esc(o)}</option>`).join('')}</select></div>`).join('')}</div>`;
  } else body += calcBody(inst, f => fieldHTML(inst, f));
  card.innerHTML = exHeader(inst, `<span class="pts">${U.pts(inst.pts)} pts</span>`) + `<div class="ex-b">${body}</div>`
    + `<div class="ck-bar"><button class="btn ghost" type="button">Corregir este ${inst.type === 'sect' || inst.unit ? 'bloque' : 'ejercicio'}</button><span class="fine">Te muestra la nota y los errores ahora; después no se pueden cambiar sus respuestas.</span></div>`;
  wire(card, inst);
  card.querySelector('.ck-bar button').onclick = e => checkOne(inst, e.currentTarget);
  return card;
}

function fillText(inst, typed) {
  return `<div class="ftext">${inst.parts.map(p => {
    if (p.blank == null) return p.html;
    const b = inst.blanks[p.blank];
    if (typed) return `<input class="blank blank-in" type="text" data-u="${inst.uid}" data-b="${b.i}" placeholder="${b.i + 1}" aria-label="Hueco ${b.i + 1}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="next">`;
    if (inst.mode === 'select') return `<select class="sel" data-b="${b.i}" aria-label="Hueco ${b.i + 1}"><option value=""></option>${inst.bank.map(w => `<option>${U.esc(w)}</option>`).join('')}</select>`;
    return `<span class="blank" role="button" tabindex="0" data-u="${inst.uid}" data-b="${b.i}" data-n="${b.i + 1}" aria-label="Hueco ${b.i + 1}"></span>`;
  }).join('')}</div>`;
}
function bankHTML(words, title, big) {
  return `<div class="bank${big ? ' big' : ''}"><div class="bk-h"><span>${U.esc(title)}</span><span>tocá una palabra y después el hueco, o arrastrala · ${words.length} palabras</span></div><div class="chips">${words.map(w => `<button type="button" class="chip" data-w="${U.esc(w)}">${U.esc(w)}</button>`).join('')}</div></div>`;
}
function partHead(p) {
  return `<p class="sp-h"><span class="sp-l">${p.label})</span> ${U.esc(p.title)}${p.imp ? ' <abbr class="imp" title="Pregunta imperativa">*</abbr>' : ''}</p><p class="instr">${U.esc(p.instr)}</p>`;
}
const partOf = (owner, uid) => owner.type === 'sect' ? owner.parts.find(p => p.uid === uid) : owner;
function wireBlanks(card, owner) {
  card.querySelectorAll('.blank').forEach(bl => {
    const part = partOf(owner, bl.dataset.u);
    if (bl.tagName === 'INPUT') { wireTyped(bl, owner, part); return; }
    const act = () => {
      if (S.submitted) return; const i = +bl.dataset.b;
      if (S.held && S.held.inst === owner) { setBlank(part, i, S.held.word); clearHeld(); }
      else if (part.ans[i] != null) setBlank(part, i, null);
      else bl.animate?.([{ transform: 'translateX(0)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'translateX(0)' }], { duration: 180 });
    };
    bl.addEventListener('click', act);
    bl.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } else if (e.key === 'Backspace' || e.key === 'Delete') setBlank(part, +bl.dataset.b, null); });
  });
  card.querySelectorAll('.chip').forEach(ch => {
    ch.addEventListener('click', () => { if (ch._drag) { ch._drag = false; return; } toggleHeld(owner, ch); });
    ch.addEventListener('pointerdown', e => drag(e, owner, ch));
  });
}
function wire(card, inst) {
  if (inst.type === 'sect') wireBlanks(card, inst);
  else if (inst.type === 'fill') {
    if (inst.mode === 'select') { card.querySelectorAll('select[data-b]').forEach(s => s.addEventListener('change', () => { inst.ans[+s.dataset.b] = s.value || null; progress(); })); return; }
    wireBlanks(card, inst);
  } else if (inst.type === 'multi') card.querySelectorAll('input').forEach(c => c.addEventListener('change', () => { c.checked ? inst.ans.add(+c.value) : inst.ans.delete(+c.value); progress(); }));
  else if (inst.type === 'single') card.querySelectorAll('input').forEach(c => c.addEventListener('change', () => { if (c.checked) inst.ans = +c.value; progress(); }));
  else if (inst.type === 'match') card.querySelectorAll('select').forEach(s => s.addEventListener('change', () => { inst.ans[+s.dataset.m] = s.value; progress(); }));
  else card.querySelectorAll('[data-f]').forEach(el => el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => { inst.ans[el.dataset.f] = el.value; progress(); }));
}
function setBlank(inst, i, w) {
  inst.ans[i] = w;
  const el = document.querySelector(`#ex-${inst.uid} .blank[data-b="${i}"]`);
  if (el && el.tagName === 'INPUT') { el.value = w ?? ''; fitInput(el); el.classList.toggle('filled', w != null); }
  else if (el) { el.textContent = w ?? ''; el.classList.toggle('filled', w != null); }
  progress();
}

/* Huecos escribibles del simulacro: sugieren las palabras de la ayuda memoria de su unidad. */
const SG = { box: null, input: null, items: [], on: -1 };
const fitInput = el => { el.style.width = Math.max(7, el.value.length + 2) + 'ch'; };
function suggest(input, words) {
  const q = U.fold(input.value);
  if (!q) { hideSugg(); return; }
  const hits = words.map(w => ({ w, f: U.fold(w) })).filter(x => x.f.includes(q) && x.f !== q)
    .sort((a, b) => (b.f.startsWith(q) - a.f.startsWith(q)) || a.f.length - b.f.length).slice(0, 8);
  if (!hits.length) { hideSugg(); return; }
  if (!SG.box) {
    SG.box = document.createElement('div'); SG.box.className = 'sugg'; SG.box.setAttribute('role', 'listbox'); document.body.appendChild(SG.box);
    SG.box.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); acceptSugg(+b.dataset.k); });
  }
  SG.input = input; SG.items = hits.map(x => x.w); SG.on = 0;
  SG.box.innerHTML = hits.map((x, k) => { const i = x.f.indexOf(q); return `<button type="button" role="option" tabindex="-1" data-k="${k}">${U.esc(x.w.slice(0, i))}<b>${U.esc(x.w.slice(i, i + q.length))}</b>${U.esc(x.w.slice(i + q.length))}</button>`; }).join('');
  markSugg(); placeSugg();
}
function placeSugg() {
  if (!SG.box || !SG.input || !SG.items.length) return;
  const r = SG.input.getBoundingClientRect(), vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
  SG.box.style.display = 'block';
  const h = SG.box.offsetHeight, below = r.bottom + 4 + h <= vh;
  SG.box.style.left = Math.max(8, Math.min(r.left, window.innerWidth - SG.box.offsetWidth - 8)) + window.scrollX + 'px';
  SG.box.style.top = (below ? r.bottom + 4 : r.top - h - 4) + window.scrollY + 'px';
}
function markSugg() { SG.box.querySelectorAll('button').forEach((b, k) => { b.classList.toggle('on', k === SG.on); b.setAttribute('aria-selected', String(k === SG.on)); }); }
function hideSugg() { if (SG.box) SG.box.style.display = 'none'; SG.input = null; SG.items = []; SG.on = -1; }
function acceptSugg(k) {
  const el = SG.input, w = SG.items[k]; if (!el || w == null) return;
  hideSugg(); el.dispatchEvent(new CustomEvent('pick', { detail: w }));
}
function wireTyped(el, owner, part) {
  const i = +el.dataset.b;
  const commit = w => { setBlank(part, i, w && w.trim() ? w.trim() : null); };
  el.addEventListener('input', () => { part.ans[i] = el.value.trim() || null; el.classList.toggle('filled', !!part.ans[i]); fitInput(el); progress(); suggest(el, owner.bank); });
  el.addEventListener('pick', e => { commit(e.detail); const all = [...el.closest('.ex').querySelectorAll('input.blank-in')]; const nx = all[all.indexOf(el) + 1]; if (nx) nx.focus(); });
  el.addEventListener('focus', () => { if (S.held && S.held.inst === owner) { commit(S.held.word); clearHeld(); } });
  el.addEventListener('blur', () => { if (SG.input === el) hideSugg(); });
  el.addEventListener('keydown', e => {
    const open = SG.input === el && SG.items.length;
    if (e.key === 'ArrowDown' && open) { e.preventDefault(); SG.on = (SG.on + 1) % SG.items.length; markSugg(); }
    else if (e.key === 'ArrowUp' && open) { e.preventDefault(); SG.on = (SG.on - 1 + SG.items.length) % SG.items.length; markSugg(); }
    else if (e.key === 'Enter') { e.preventDefault(); if (open && SG.on >= 0) acceptSugg(SG.on); else { hideSugg(); el.dispatchEvent(new CustomEvent('pick', { detail: el.value })); } }
    else if (e.key === 'Escape' && open) { e.stopPropagation(); hideSugg(); }
  });
}
window.addEventListener('scroll', placeSugg, { passive: true });
window.addEventListener('resize', placeSugg);
function toggleHeld(inst, ch) {
  if (S.submitted) return;
  const same = S.held && S.held.chip === ch; clearHeld(); if (same) return;
  S.held = { inst, word: ch.dataset.w, chip: ch }; ch.classList.add('held');
  document.getElementById('ex-' + inst.uid).classList.add('placing');
}
function clearHeld() {
  if (!S.held) return; S.held.chip.classList.remove('held');
  document.getElementById('ex-' + S.held.inst.uid)?.classList.remove('placing');
  S.held = null;
}
function drag(e, inst, ch) {
  if (S.submitted || (e.pointerType === 'mouse' && e.button !== 0)) return;
  const sx = e.clientX, sy = e.clientY; let ghost = null, over = null;
  const move = ev => {
    if (!ghost) {
      if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 7) return;
      ghost = ch.cloneNode(true); ghost.className = 'chip ghost'; document.body.appendChild(ghost); clearHeld();
    }
    ev.preventDefault();
    ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
    const el = document.elementFromPoint(ev.clientX, ev.clientY); const bl = el && el.closest('.blank');
    const ok = bl && bl.closest('#ex-' + inst.uid) ? bl : null;
    if (over && over !== ok) over.classList.remove('hover'); over = ok; if (over) over.classList.add('hover');
    const h = window.innerHeight; if (ev.clientY < 80) window.scrollBy(0, -12); else if (ev.clientY > h - 40) window.scrollBy(0, 12);
  };
  const up = () => {
    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
    if (ghost) { ghost.remove(); ch._drag = true; setTimeout(() => { ch._drag = false; }, 50); if (over) { over.classList.remove('hover'); setBlank(partOf(inst, over.dataset.u), +over.dataset.b, ch.dataset.w); } }
  };
  window.addEventListener('pointermove', move, { passive: false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
}

function progress() {
  let a = 0, t = 0;
  S.insts.forEach(i => {
    if (i.checked) return;
    const [x, y] = answered(i); a += x; t += y;
    const l = document.getElementById('ql-' + i.uid);
    if (l && !S.submitted) l.className = 'ql' + (x === y ? ' done' : x ? ' half' : '');
  });
  const btn = $('#submitBtn');
  if (btn) btn.textContent = S.insts.every(i => i.checked) ? 'Ver la nota final' : S.insts.some(i => i.checked) ? 'Entregar y corregir lo que falta' : 'Entregar y corregir';
  return t - a;
}
function record(insts) {
  const st = stats();
  insts.forEach(i => leaves(i).forEach(p => {
    const o = st[p.item.id] || { n: 0, best: 0 }, f = p.res.frac;
    st[p.item.id] = { n: o.n + 1, last: Math.round(f * 1000) / 1000, best: Math.max(o.best, f) };
  }));
  LS.set(K.stats, st);
}
/* Corrección de un solo bloque: queda fijo con su nota y el resto del simulacro sigue abierto. */
function checkOne(inst, btn) {
  if (S.submitted || inst.checked) return;
  const [x, y] = answered(inst);
  if (x < y && !btn.classList.contains('arm')) {
    btn.classList.add('arm');
    btn.textContent = `${y - x === 1 ? 'Falta 1 respuesta' : `Faltan ${y - x} respuestas`}: ¿corregir igual?`;
    return;
  }
  if (S.held && S.held.inst === inst) clearHeld();
  hideSugg();
  inst.res = grade(inst); inst.got = inst.res.frac * inst.pts; inst.checked = true;
  record([inst]);
  const card = renderReview(inst);
  card.classList.add('checked');
  document.getElementById('ex-' + inst.uid).replaceWith(card);
  const l = document.getElementById('ql-' + inst.uid); if (l) l.className = 'ql ' + lvl(inst.res.frac);
  progress();
  card.scrollIntoView({ block: 'start', behavior: 'smooth' });
}
function trySubmit() {
  const missing = progress(); const zone = $('#submitZone');
  if (missing > 0 && !zone.querySelector('.confirm')) {
    const c = document.createElement('div'); c.className = 'confirm';
    c.innerHTML = `<p>Te ${missing === 1 ? 'queda' : 'quedan'} <b>${missing}</b> ${missing === 1 ? 'respuesta' : 'respuestas'} sin completar. En el final hay que responder todo, aunque sea en forma incompleta. ¿Entregás igual?</p><div class="actions"><button class="btn" type="button" id="confYes">Entregar igual</button><button class="btn ghost" type="button" id="confNo">Seguir respondiendo</button></div>`;
    zone.appendChild(c); $('#confYes').onclick = submit; $('#confNo').onclick = () => c.remove();
    c.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return;
  }
  submit();
}
function submit() {
  clearHeld(); hideSugg(); S.submitted = true; clearInterval(S.timer);
  const open = S.insts.filter(i => !i.checked);
  open.forEach(i => { i.res = grade(i); i.got = i.res.frac * i.pts; });
  record(open);
  const list = $('#exList'); list.innerHTML = ''; list.classList.add('rv');
  S.insts.forEach(i => list.appendChild(renderReview(i)));
  S.insts.forEach(i => { const l = document.getElementById('ql-' + i.uid); if (l) l.className = 'ql ' + lvl(i.res.frac); });
  $('#submitZone').innerHTML = '';
  list.before(renderResults());
  window.scrollTo(0, 0);
}
const lvl = f => f >= 0.999 ? 'full' : f <= 0.001 ? 'zero' : 'part';

function renderResults() {
  const tot = S.insts.reduce((a, i) => a + i.pts, 0), got = S.insts.reduce((a, i) => a + i.got, 0);
  const nota = tot ? 10 * got / tot : 0, pass = nota >= 4;
  const secs = Math.floor((Date.now() - S.t0) / 1000);
  const impFail = S.insts.filter(impFails);
  if (S.mode === 'exam') { const h = LS.get(K.hist, []); h.push({ nota: Math.round(nota * 10) / 10, d: Date.now() }); LS.set(K.hist, h.slice(-20)); }
  let rows;
  if (examLike()) rows = S.insts.map(i => ({ lab: `${i.unit}. ${unitOf(i.unit).name}`, href: i.uid, got: i.got, pts: i.pts, imp: impFails(i) }));
  else rows = S.insts.map(i => ({ lab: `${i.label}. ${i.title}`, href: i.uid, got: i.got, pts: i.pts }));
  const el = document.createElement('section'); el.className = 'res'; el.id = 'results';
  el.innerHTML = `<div class="res-top"><div class="nota-w"><div class="nota ${pass ? 'pass' : 'fail'}">${(Math.round(nota * 10) / 10).toFixed(1).replace('.', ',')}</div><div><div class="verdict ${pass ? 'pass' : 'fail'}">${pass ? 'Aprobado' : 'Desaprobado'}</div><p class="fine">${U.pts(got)} de ${U.pts(tot)} puntos en ${Math.floor(secs / 60)} min ${secs % 60} s${S.mode === 'exam' && secs > EXAM_MIN * 60 ? ' (te pasaste de los 150 minutos)' : ''}. Se aprueba con 4.</p></div></div>
    ${impFail.length ? `<div class="warn"><b>Imperativa no aprobada.</b> En el final, no aprobar una pregunta con * obliga a recuperar la unidad.${impFail.map(i => ` ${i.unit ? 'Unidad ' + i.unit + ': ' : ''}${leaves(i).filter(p => p.imp && p.res.frac < 0.6).map(p => U.esc(p.title)).join(', ')}.`).join('')}</div>` : ''}</div>
    <div class="grid">${rows.map(r => { const f = r.pts ? r.got / r.pts : 0; return `<a class="gr ${lvl(f)}" href="#ex-${r.href}"><span class="gl">${U.esc(r.lab)}${r.imp ? ' <abbr class="imp">*</abbr>' : ''}</span><span class="gbar"><i style="width:${Math.round(f * 100)}%"></i></span><span class="gv">${U.pts(r.got)} / ${U.pts(r.pts)}</span></a>`; }).join('')}
    ${S.mode === 'exam' ? `<div class="gr na"><span class="gl">Global (concepto)</span><span class="gbar"></span><span class="gv">— / 1.00</span></div>` : ''}</div>
    ${S.mode === 'exam' ? '<p class="fine">La nota se calcula sobre los 9 puntos de las unidades. El punto Global lo asigna el profesor en el examen real.</p>' : S.mode === 'examrev' ? `<p class="fine">La nota se calcula sobre los puntos de los incisos repasados. ${examReviewPlan().length ? 'Los que siguen por debajo de 60% vuelven en el próximo repaso.' : 'Ya no te quedan incisos del simulacro para repasar.'}</p>` : ''}
    <div class="actions"><button class="btn" type="button" id="againBtn">${S.mode === 'exam' ? 'Otro simulacro' : S.mode === 'examrev' ? 'Repasar lo que falta' : 'Nueva práctica'}</button><button class="btn ghost" type="button" id="retryBtn">Reintentar el mismo</button><button class="btn ghost" type="button" id="setupBtn">Volver al panel</button></div>`;
  el.querySelector('#againBtn').onclick = () => S.mode === 'examrev' && !examReviewPlan().length ? backToSetup() : start(false);
  el.querySelector('#retryBtn').onclick = () => start(true);
  el.querySelector('#setupBtn').onclick = backToSetup;
  return el;
}

const cap = s => s ? '. ' + s.charAt(0).toUpperCase() + s.slice(1) : '';
function fillReview(inst, fixes, pre) {
  const r = inst.res;
  return `<div class="ftext">${inst.parts.map(p => {
    if (p.blank == null) return p.html;
    const b = inst.blanks[p.blank], d = r.detail[b.i], a = inst.ans[b.i];
    if (d.ok) return `<span class="blank ok">${U.esc(a)}</span>`;
    fixes.push(`<li><span class="k">${pre}Hueco ${b.i + 1}</span>: ${d.empty ? 'sin responder' : `pusiste <s>${U.esc(a)}</s>`}, correcto <b>${U.esc(d.correct)}</b>${cap(b.fb)}</li>`);
    return `<span class="blank ${d.empty ? 'empty' : 'bad'}">${d.empty ? '' : `<s>${U.esc(a)}</s>`}<span class="fix">${U.esc(d.correct)}</span></span>`;
  }).join('')}</div>`;
}
const stillBank = (words, title, note) => `<div class="bank still"><div class="bk-h"><span>${U.esc(title)}</span><span>${note}</span></div><div class="chips">${words.map(w => `<span class="chip">${U.esc(w)}</span>`).join('')}</div></div>`;
function fbBlock(inst, fixes) {
  let h = '';
  if (fixes.length) h += `<h4>Correcciones</h4><ul>${fixes.join('')}</ul>`;
  if (inst.exp) h += inst.res.frac >= 0.999 ? `<details><summary>Ver explicación</summary><div>${inst.exp}</div></details>` : `<h4>Para repasar</h4><div>${inst.exp}</div>`;
  return h ? `<div class="fb">${h}</div>` : '';
}
function tally(inst) {
  const t = { ok: 0, bad: 0, empty: 0, hits: [] };
  const add = (d, v) => { if (d.ok) { t.ok++; if (v != null && v !== '') t.hits.push(String(v)); } else if (d.empty) t.empty++; else t.bad++; };
  if (inst.type === 'sect') inst.parts.forEach(p => { const s = tally(p); t.ok += s.ok; t.bad += s.bad; t.empty += s.empty; t.hits.push(...s.hits); });
  else if (inst.type === 'fill') inst.res.detail.forEach((d, i) => add(d, inst.ans[i]));
  else if (inst.type === 'match') inst.res.detail.forEach((d, i) => add(d, inst.ans[i]));
  else if (inst.type === 'calc') inst.res.detail.forEach((d, k) => add(d, inst.ans[inst.fields[k].key]));
  else if (inst.type === 'single') { const o = inst.opts[inst.ans]; if (!o) t.empty++; else if (o.ok) t.ok++; else t.bad++; }
  else inst.opts.forEach((o, i) => {
    const pk = inst.ans.has(i);
    if (pk && o.ok) { t.ok++; t.hits.push(U.strip(o.t)); } else if (pk) t.bad++; else if (o.ok) t.empty++;
  });
  return t;
}
function sumHTML(inst) {
  const t = tally(inst), f = inst.res.frac, cnt = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const parts = [`<span class="cs-ok">${cnt(t.ok, 'bien', 'bien')}</span>`];
  if (t.bad) parts.push(`<span class="cs-bad">${cnt(t.bad, 'error', 'errores')}</span>`);
  if (t.empty) parts.push(`<span class="cs-mid">${inst.type === 'multi' ? cnt(t.empty, 'correcta sin marcar', 'correctas sin marcar') : cnt(t.empty, 'sin responder', 'sin responder')}</span>`);
  const hits = t.hits.length && inst.type !== 'single' ? `<p class="cs-hits"><b>Bien:</b> ${[...new Set(t.hits)].map(h => `<span class="chip ok">${U.esc(h)}</span>`).join(' ')}</p>` : '';
  return `<div class="ck-sum ${lvl(f)}"><div class="cs-n">${(Math.round(f * 100) / 10).toFixed(1).replace('.', ',')}</div><div class="cs-t"><b>Nota del ${inst.type === 'sect' || inst.unit ? 'bloque' : 'ejercicio'}</b> · ${U.pts(inst.got)} de ${U.pts(inst.pts)} pts<div class="cs-c">${parts.join(' · ')}</div></div>${hits}</div>`;
}
function renderReview(inst) {
  const card = document.createElement('article'); card.className = 'ex'; card.id = 'ex-' + inst.uid;
  const r = inst.res; let body = sumHTML(inst) + (inst.intro ? `<div>${inst.intro}</div>` : ''); const fixes = [];
  if (inst.type === 'fill') {
    body += fillReview(inst, fixes, '');
    if (inst.mode === 'drag') body += stillBank(inst.bank, 'Ayuda memoria', `${r.okn} de ${r.n} huecos correctos`);
  } else if (inst.type === 'sect') {
    body += inst.parts.map(p => `<section class="sp">${partHead(p).replace('</p><p class="instr">', ` <span class="score ${lvl(p.res.frac)}">${Math.round(p.res.frac * 100)}%</span></p><p class="instr">`)}${p.intro ? `<div>${p.intro}</div>` : ''}${fillReview(p, fixes, p.label + ') ')}</section>`).join('');
    const ok = inst.parts.reduce((a, p) => a + p.res.okn, 0), n = inst.parts.reduce((a, p) => a + p.res.n, 0);
    body += stillBank(inst.bank, `Ayuda memoria de la unidad ${inst.unit}`, `${ok} de ${n} huecos correctos`);
  } else if (inst.type === 'multi' || inst.type === 'single') {
    body += `<div>${inst.prompt}</div><div class="opts">${inst.opts.map((o, i) => {
      const pk = inst.type === 'multi' ? inst.ans.has(i) : inst.ans === i;
      const [cls, v] = pk && o.ok ? ['okp', 'Marcada, correcta'] : pk ? ['badp', 'Marcada, es incorrecta'] : o.ok ? ['miss', 'No marcada, era correcta'] : ['', 'No marcada, incorrecta'];
      const why = o.why && (cls === 'badp' || cls === 'miss' || !o.ok) ? `<span class="why">${o.why}</span>` : '';
      return `<div class="opt ${cls}"><span class="mk" aria-hidden="true"></span><span class="ot">${o.t}<span class="vd">${v}</span>${why}</span></div>`;
    }).join('')}</div>`;
  } else if (inst.type === 'match') {
    body += `<div>${inst.prompt || ''}</div><div class="mtab">${inst.pairs.map((p, i) => {
      const d = r.detail[i], a = inst.ans[i];
      if (!d.ok) fixes.push(`<li>${U.esc(U.strip(p.q))} → <b>${U.esc(p.a)}</b>${cap(p.why)}</li>`);
      return `<div class="mrow ${d.ok ? 'ok' : d.empty ? 'empty' : 'bad'}"><div class="mq">${p.q}</div><div>${d.ok ? `<b>${U.esc(a)}</b>` : `${a ? `<s>${U.esc(a)}</s> ` : '<i>sin responder</i> '}<span class="fix">${U.esc(p.a)}</span>`}</div></div>`;
    }).join('')}</div>`;
  } else {
    body += calcBody(inst, (f, k) => {
      const d = r.detail[k], v = inst.ans[f.key], ans = f.show ?? f.ans;
      if (!d.ok) fixes.push(`<li>${f.label}: ${d.empty ? 'sin responder' : `pusiste <s>${U.esc(v)}</s>`}, correcto <b>${U.esc(ans)}</b>${cap(f.why)}</li>`);
      return `<span class="cv ${d.ok ? 'ok' : d.empty ? 'empty' : 'bad'}">${d.ok ? U.esc(v) : d.empty ? '' : `<s>${U.esc(v)}</s>`}${d.ok ? '' : `<span class="fix">${U.esc(ans)}</span>`}</span>`;
    });
  }
  card.innerHTML = exHeader(inst, `<span class="score ${lvl(r.frac)}">${U.pts(inst.got)} / ${U.pts(inst.pts)}</span>`) + `<div class="ex-b">${body}${fbBlock(inst, fixes)}</div>`;
  return card;
}

const profiles = () => LS.get(PROFILES, []);
function profileSummary(name) {
  useProfile(name);
  const st = LS.get(K.stats, {}), h = LS.get(K.hist, []);
  const n = Object.keys(st).length, bad = Object.values(st).filter(x => x.last < 0.6).length;
  return n ? `${n} ${n === 1 ? 'ejercicio practicado' : 'ejercicios practicados'}${bad ? `, ${bad} para repasar` : ''}${h.length ? ` · último simulacro ${h[h.length - 1].nota.toFixed(1).replace('.', ',')}` : ''}` : 'Sin práctica todavía';
}
function showPicker() {
  clearInterval(S.timer); clearHeld();
  $('#quiz').hidden = true; $('#quiz').innerHTML = ''; $('#setup').hidden = true; $('#who').hidden = true; $('#pick').hidden = false;
  const ps = profiles();
  $('#plist').innerHTML = ps.length ? ps.map((p, i) => `<div class="prof"><button type="button" class="go" data-i="${i}"><b>${U.esc(p)}</b><span>${U.esc(profileSummary(p))}</span></button><button type="button" class="del" data-i="${i}" aria-label="Borrar el perfil ${U.esc(p)}">Borrar</button></div>`).join('') : '<p class="fine">Todavía no hay perfiles en este navegador: creá el tuyo.</p>';
  $('#plist').querySelectorAll('.go').forEach(b => { b.onclick = () => enter(ps[+b.dataset.i]); });
  $('#plist').querySelectorAll('.del').forEach(b => {
    b.onclick = () => {
      if (!b.classList.contains('arm')) { b.classList.add('arm'); b.textContent = '¿Borrar todo su progreso?'; return; }
      const name = ps[+b.dataset.i]; useProfile(name);
      [K.stats, K.sel, K.hist, K.mode, K.mode + '.final'].forEach(k => { try { localStorage.removeItem(k); } catch (e) { } });
      LS.set(PROFILES, ps.filter(x => x !== name)); showPicker();
    };
  });
  $('#perr').textContent = '';
  window.scrollTo(0, 0);
}
function createProfile(e) {
  e.preventDefault();
  const name = $('#pname').value.trim().replace(/\s+/g, ' '), ps = profiles();
  if (!name) { $('#perr').textContent = 'Escribí un nombre.'; return; }
  if (ps.some(p => p.toLowerCase() === name.toLowerCase())) { enter(ps.find(p => p.toLowerCase() === name.toLowerCase())); return; }
  ps.push(name); LS.set(PROFILES, ps);
  useProfile(name);
  // el progreso guardado antes de que existieran los perfiles pasa al primer perfil creado
  if (ps.length === 1) LEGACY.forEach(k => {
    try { const v = localStorage.getItem('i310f.' + k); if (v != null) { localStorage.setItem(K[k] || (K.mode + '.final'), v); localStorage.removeItem('i310f.' + k); } } catch (err) { }
  });
  $('#pname').value = '';
  enter(name);
}
function enter(name) {
  S.profile = name; useProfile(name); ss.set('i310f.cur', name);
  $('#pick').hidden = true; $('#setup').hidden = false; $('#who').hidden = false; $('#whoName').textContent = name;
  S.sel = new Set();
  const saved = LS.get(K.sel, null);
  if (Array.isArray(saved)) saved.forEach(t => { if (topicById(t)) S.sel.add(t); });
  if (!S.sel.size) TOPICS.forEach(t => { if (t.unit > 0) S.sel.add(t.id); });
  const m = LS.get(K.mode, 'free'); if (['free', 'exam', 'review', 'examrev'].includes(m)) S.mode = m;
  document.querySelectorAll('input[name=mode]').forEach(r => {
    r.checked = r.value === S.mode;
    r.onchange = () => { S.mode = r.value; LS.set(K.mode, S.mode); syncPlate(); updateStart(); };
  });
  $('#selAll').onclick = () => { TOPICS.forEach(t => S.sel.add(t.id)); LS.set(K.sel, [...S.sel]); syncPlate(); updateStart(); };
  $('#selFinal').onclick = () => { S.sel.clear(); TOPICS.forEach(t => { if (t.unit > 0) S.sel.add(t.id); }); LS.set(K.sel, [...S.sel]); syncPlate(); updateStart(); };
  $('#selNone').onclick = () => { S.sel.clear(); LS.set(K.sel, []); syncPlate(); updateStart(); };
  $('#startBtn').onclick = () => start(false);
  S.onlyFinal = LS.get(K.mode + '.final', false) === true;
  const of = $('#onlyFinal'); of.setAttribute('aria-pressed', String(S.onlyFinal));
  of.onclick = () => { S.onlyFinal = !S.onlyFinal; of.setAttribute('aria-pressed', String(S.onlyFinal)); LS.set(K.mode + '.final', S.onlyFinal); updateStart(); };
  renderPlate(); updateStart(); showPort('ipv4'); window.scrollTo(0, 0);
}
function boot() {
  document.addEventListener('keydown', e => { if (e.key === 'Escape') clearHeld(); });
  $('#bankCount').textContent = `${BANK.length} ejercicios`;
  $('#pnew').onsubmit = createProfile;
  $('#whoChange').onclick = showPicker;
  const cur = ss.get('i310f.cur');
  if (cur && profiles().includes(cur)) enter(cur); else showPicker();
}
boot();
}

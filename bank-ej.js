"use strict";
topic({ id: 'ejip', short: 'IP, ARP, ICMP', unit: 8, port: '8', name: 'Ejercicio IP, ARP, ICMP', desc: 'Ping en una topología de 4 routers (datagramas, loops, TTL, tramas de un sniffer) y topología de dos routers: fragmentación, ARP, ICMP, tablas de ruteo' });
topic({ id: 'ejudp', short: 'TP D (UDP)', unit: 9, port: '9', name: 'Ejercicio TP D (UDP)', desc: 'Dos datagramas UDP de un cliente a un server: orden de llegada vs TCP, recvfrom, Length, fragmentación, pérdida, ICMP' });

function topoHTML(t) {
  const node = (n, sub) => `<span class="tp-n"><b>${n}</b>${sub ? `<small>${sub}</small>` : ''}</span>`;
  const link = (name, net, mtu) => `<span class="tp-l"><small>${name}</small><i></i><small class="mono">${net}</small><small>MTU ${mtu}</small></span>`;
  return `<div class="topo-w"><div class="topo">${node('H1', t.h1)}${link('Red A', t.A + '.0/24', 1500)}${node('R1', `eth0 .1 · eth1 .1`)}${link('Red B', t.B + '.0/24', t.mtu)}${node('R2', `eth0 .2 · eth1 .1`)}${link('Red C', t.C + '.0/24', 1500)}${node('H2', t.h2)}</div></div>`;
}
function mkTopo() {
  const p = U.int(16, 31), o = U.pick([[10, 20, 30], [1, 2, 3], [100, 101, 102]]);
  const t = { A: `172.${p}.${o[0]}`, B: `172.${p}.${o[1]}`, C: `172.${p}.${o[2]}`, mtu: U.pick([576, 1006, 1280, 1440, 1492]) };
  t.h1 = `${t.A}.${U.int(10, 99)}`; t.h2 = `${t.C}.${U.int(10, 99)}`;
  t.r1a = `${t.A}.1`; t.r1b = `${t.B}.1`; t.r2b = `${t.B}.2`; t.r2c = `${t.C}.1`;
  return t;
}

add('ejip', [
  GEN('ej-ip-big', 'Ejercicio de IP, ARP e ICMP', 4, () => {
    const t = mkTopo();
    const mp = Math.floor((t.mtu - 20) / 8) * 8;
    let P; do { P = U.int(t.mtu - 10, 1480); } while (P + 20 <= t.mtu);
    const n = Math.ceil(P / mp);
    const macs = ['MAC H1', 'MAC R1-eth0', 'MAC R1-eth1', 'MAC R2-eth0', 'MAC R2-eth1', 'MAC H2'];
    const ips = [t.h1, t.r1a, t.r1b, t.r2b, t.r2c, t.h2];
    const sc = U.pick([
      { d: `H1 envía a H2 un datagrama con TTL = 1.`, ty: 11, co: 0, who: 'R1', why: 'R1 decrementa el TTL a 0 y descarta' },
      { d: `H1 envía un datagrama a 172.${t.A.split('.')[1]}.250.9. R1 no tiene ruta a esa red ni ruta default.`, ty: 3, co: 0, who: 'R1', why: 'no matchea ninguna ruta: Network Unreachable' },
      { d: `H1 envía un datagrama a ${t.C}.200, pero ese host no existe (nadie responde el ARP Request).`, ty: 3, co: 1, who: 'R2', why: 'R2 es el que hace ARP en la red C y no obtiene respuesta: Host Unreachable' },
      { d: `H1 envía un datagrama UDP a H2, al port 9999, donde no escucha ningún proceso.`, ty: 3, co: 3, who: 'H2', why: 'el datagrama llega, pero no hay socket en ese port: Port Unreachable' },
      { d: `H1 envía a H2 el mismo datagrama de ${P + 20} bytes, pero con DF = 1.`, ty: 3, co: 4, who: 'R1', why: `R1 debería fragmentar para la red B (MTU ${t.mtu}) y no puede` }
    ]);
    return { type: 'calc', title: 'Ejercicio de IP, ARP e ICMP',
      prompt: `<p>Dada la siguiente topología (el default gateway de H1 es R1 y el de H2 es R2; los routers conocen todas las redes del dibujo):</p>${topoHTML(t)}
        <h4>a) Fragmentación</h4><p>H1 envía a H2 un datagrama IPv4 con <b>${P} bytes de payload</b> (header de 20 bytes, DF = 0).</p>
        <div class="flist">
          <div class="frow"><span class="fl">¿Cuántos fragmentos llegan a H2?</span>[[n]]</div>
          <div class="frow"><span class="fl">¿Quién fragmenta?</span>[[who]]</div>
          <div class="frow"><span class="fl">¿Quién reensambla?</span>[[re]]</div>
          <div class="frow"><span class="fl">Total Length del primer fragmento</span>[[tl]]</div>
          <div class="frow"><span class="fl">Fragment offset del último fragmento (valor del campo)</span>[[of]]</div>
        </div>
        <h4>b) Direcciones en la red B</h4><div class="tw"><table><tr><th>MAC origen</th><th>MAC destino</th><th>IP origen</th><th>IP destino</th></tr><tr><td>[[ms]]</td><td>[[md]]</td><td>[[is]]</td><td>[[id]]</td></tr></table></div>
        <h4>c) ARP</h4><div class="flist"><div class="frow"><span class="fl">Si la ARP cache de H1 está vacía, ¿por qué IP pregunta su ARP Request?</span>[[arp]]</div><div class="frow"><span class="fl">¿A qué MAC destino va esa trama?</span>[[arpm]]</div></div>
        <h4>d) ICMP</h4><p>${sc.d}</p><div class="flist"><div class="frow"><span class="fl">ICMP Type</span>[[ty]]</div><div class="frow"><span class="fl">ICMP Code</span>[[co]]</div><div class="frow"><span class="fl">¿Quién envía el mensaje ICMP?</span>[[iw]]</div></div>`,
      fields: [
        { key: 'n', label: 'Cantidad de fragmentos', ans: n, why: `payload máximo por fragmento en la red B: ⌊(${t.mtu} − 20)/8⌋·8 = ${mp}; ⌈${P}/${mp}⌉ = ${n}` },
        { key: 'who', label: 'Quién fragmenta', kind: 'choice', options: ['H1', 'R1', 'R2', 'H2'], ans: 'R1', why: `R1 debe reenviar ${P + 20} bytes por la red B de MTU ${t.mtu}` },
        { key: 're', label: 'Quién reensambla', kind: 'choice', options: ['H1', 'R1', 'R2', 'H2'], ans: 'H2', why: 'sólo el host destino reensambla; R2 reenvía los fragmentos tal cual' },
        { key: 'tl', label: 'Total Length del primer fragmento', ans: mp + 20, why: `${mp} + 20` },
        { key: 'of', label: 'Offset del último fragmento', ans: (n - 1) * mp / 8, why: `${(n - 1) * mp} bytes / 8` },
        { key: 'ms', label: 'MAC origen en la red B', kind: 'choice', options: macs, ans: 'MAC R1-eth1' },
        { key: 'md', label: 'MAC destino en la red B', kind: 'choice', options: macs, ans: 'MAC R2-eth0' },
        { key: 'is', label: 'IP origen en la red B', kind: 'choice', options: ips, ans: t.h1, why: 'las IP no cambian en el camino' },
        { key: 'id', label: 'IP destino en la red B', kind: 'choice', options: ips, ans: t.h2 },
        { key: 'arp', label: 'IP que pregunta el ARP Request de H1', kind: 'choice', options: ips, ans: t.r1a, why: 'H2 está en otra red: H1 resuelve la MAC de su default gateway' },
        { key: 'arpm', label: 'MAC destino del ARP Request', kind: 'choice', options: ['ff:ff:ff:ff:ff:ff', 'MAC R1-eth0', 'MAC H2', '00:00:00:00:00:00'], ans: 'ff:ff:ff:ff:ff:ff' },
        { key: 'ty', label: 'ICMP Type', ans: sc.ty },
        { key: 'co', label: 'ICMP Code', ans: sc.co, why: sc.why },
        { key: 'iw', label: 'Quién envía el ICMP', kind: 'choice', options: ['H1', 'R1', 'R2', 'H2'], ans: sc.who }
      ], exp: `En cada tramo cambian las MAC (las de las interfaces de ese tramo) y se mantienen las IP de extremo a extremo. Los fragmentos atraviesan la red C sin cambios porque su MTU es mayor. ICMP siempre se envía al origen del datagrama (H1), desde la entidad que lo descartó.` };
  }, { big: true }),
  GEN('ej-ip-rt', 'Tablas de ruteo de la topología', 3, () => {
    const t = mkTopo(); const isp = `200.${U.int(1, 200)}.${U.int(0, 255)}.1`;
    return { type: 'calc', title: 'Tablas de ruteo de la topología',
      prompt: `<p>En esta topología, R2 tiene además una interfaz se0 hacia el ISP (next hop <span class="mono">${isp}</span>), y todos los hosts deben poder acceder a Internet.</p>${topoHTML(t)}
        <p>Completá la tabla de ruteo de R1, en el orden que usa CIDR:</p>
        <div class="tw"><table><tr><th>Destination</th><th>Mask</th><th>Next hop</th><th>Interface</th></tr>
        <tr><td class="mono">${t.A}.0</td><td class="mono">/24</td><td>—</td><td>[[ia]]</td></tr>
        <tr><td class="mono">${t.B}.0</td><td class="mono">/24</td><td>—</td><td>[[ib]]</td></tr>
        <tr><td class="mono">${t.C}.0</td><td class="mono">/24</td><td>[[nc]]</td><td>[[ic]]</td></tr>
        <tr><td>[[dd]]</td><td>[[dm]]</td><td>[[nd]]</td><td>eth1</td></tr></table></div>
        <div class="flist"><div class="frow"><span class="fl">Default gateway de H1</span>[[g1]]</div><div class="frow"><span class="fl">Next hop de la ruta default de R2</span>[[g2]]</div></div>`,
      fields: [
        { key: 'ia', label: 'Interfaz hacia la red A', kind: 'choice', options: ['eth0', 'eth1'], ans: 'eth0' },
        { key: 'ib', label: 'Interfaz hacia la red B', kind: 'choice', options: ['eth0', 'eth1'], ans: 'eth1' },
        { key: 'nc', label: 'Next hop hacia la red C', kind: 'ip', ans: t.r2b, why: 'la IP de R2 en la red compartida con R1 (alcanzable por ruta directa)' },
        { key: 'ic', label: 'Interfaz hacia la red C', kind: 'choice', options: ['eth0', 'eth1'], ans: 'eth1' },
        { key: 'dd', label: 'Destination de la ruta default', kind: 'ip', ans: '0.0.0.0' },
        { key: 'dm', label: 'Máscara de la ruta default', kind: 'mask', ans: '/0', show: '/0' },
        { key: 'nd', label: 'Next hop de la ruta default de R1', kind: 'ip', ans: t.r2b },
        { key: 'g1', label: 'Default gateway de H1', kind: 'ip', ans: t.r1a },
        { key: 'g2', label: 'Next hop default de R2', kind: 'ip', ans: isp }
      ], exp: 'Las rutas directas aparecen solas al configurar las interfaces. El next hop siempre es una IP de un router vecino, en una red conectada directamente. La default (/0) va al final porque es la menos específica.' };
  }),
  MULTI('ej-ip-m', 'Razonar sobre la topología', '<p>En una topología H1 — R1 — R2 — H2 (tres redes Ethernet), H1 envía un datagrama a H2. ¿Qué afirmaciones son correctas?</p>', [
    T('La trama que sale de H1 tiene como MAC destino la de R1.'),
    X('La trama que sale de H1 tiene como MAC destino la de H2.', 'H2 no está en la LAN de H1: la trama va al default gateway.'),
    T('El datagrama conserva las IP origen y destino en los tres tramos.'),
    T('R1 y R2 decrementan el TTL y recalculan el header checksum.'),
    X('Si R1 fragmenta, R2 reensambla antes de reenviar a H2.', 'Sólo reensambla el host destino.'),
    T('R2 necesita la MAC de H2, que obtiene por ARP si no la tiene en caché.'),
    X('H1 hace un ARP Request por la IP de H2.', 'Pregunta por la IP de su default gateway.'),
    T('Si un fragmento se pierde, H2 descarta todos al vencer el reassembly timer.'),
    X('Si R2 no tiene ruta a la red destino, envía ICMP a R1.', 'ICMP siempre se envía al host origen del datagrama (H1).')
  ])
]);

add('ejudp', [
  GEN('ej-udp-big', 'Ejercicio basado en el TP D', 4, () => {
    const A = U.pick([U.int(3, 14) * 100 + U.int(0, 99), U.int(15, 44) * 100 + U.int(0, 99)]);
    const B = U.pick([U.int(1, 14) * 100 + U.int(0, 99), U.int(15, 29) * 100 + U.int(0, 99)]);
    const cp = U.int(50000, 60999);
    const n1 = Math.ceil((A + 8) / 1480), n2 = Math.ceil((B + 8) / 1480);
    const lastTl = (A + 8) - (n1 - 1) * 1480 + 20;
    const extra = U.shuffle([
      { key: 'lost', label: n2 > 1 ? 'Se pierde un fragmento del datagrama 2. ¿Qué recibe la aplicación del server?' : 'Se pierde en la red la trama que llevaba el datagrama 2. ¿Qué recibe la aplicación del server?', kind: 'choice', options: ['Sólo el mensaje 1', 'El mensaje 1 y la parte recibida del 2', 'Los dos completos: UDP retransmite lo perdido', 'Nada'], ans: 'Sólo el mensaje 1', why: n2 > 1 ? 'IP descarta todos los fragmentos al vencer el reassembly timer y UDP no retransmite' : 'UDP no confirma ni retransmite' },
      { key: 'down', label: 'Si el server no está corriendo, ¿qué recibe el host cliente?', kind: 'choice', options: ['ICMP Destination Unreachable, Port Unreachable', 'Un TCP RST', 'ICMP Time Exceeded', 'Nada, UDP no tiene forma de avisar'], ans: 'ICMP Destination Unreachable, Port Unreachable', why: 'el host destino responde con ICMP 3/3; sendto() igual no falla porque UDP no tiene conexión' },
      { key: 'big', label: 'Si el mensaje 1 tuviera 70.000 bytes, ¿qué pasaría?', kind: 'choice', options: ['sendto() falla con "Message too long"', 'IP lo fragmenta en 48 fragmentos', 'UDP lo divide en dos datagramas', 'El server recibe sólo los primeros 65.507 bytes'], ans: 'sendto() falla con "Message too long"', why: 'el payload UDP máximo es 65.535 − 20 − 8 = 65.507 bytes' },
      { key: 'mix', label: '¿Puede un recvfrom() devolver el final del mensaje 1 junto con el principio del 2?', kind: 'choice', options: ['No, UDP preserva los límites de cada datagrama', 'Sí, si el buffer es grande', 'Sólo si llegan fragmentados'], ans: 'No, UDP preserva los límites de cada datagrama', why: 'a diferencia de TCP (byte stream), cada recvfrom() entrega un datagrama' }
    ]).slice(0, 2);
    return { type: 'calc', title: 'Ejercicio basado en el TP D',
      prompt: `<p>Una aplicación cliente (como la del TP D) envía dos datagramas UDP consecutivos con <span class="mono">sendto()</span> a un servidor que escucha en el port <b>12345</b>: el mensaje 1 tiene <b>${U.num(A, 0)} bytes</b> de datos y el mensaje 2, <b>${U.num(B, 0)} bytes</b>. El socket del cliente usa el port efímero ${cp}. El server hace <span class="mono">recvfrom(65507)</span> en un loop. Ambos hosts están en Ethernet (MTU 1500) y los headers IP no tienen options.</p>`,
      fields: [
        { key: 'r', label: '¿Cuántas llamadas a recvfrom() necesita el server para leer los dos mensajes?', ans: 2, why: 'una por datagrama' },
        { key: 'ul', label: 'Campo Length del header UDP del datagrama 1', ans: A + 8, why: `${A} + 8 de header UDP` },
        { key: 'tl', label: 'Total Length IP del datagrama 1 antes de fragmentar', ans: A + 28, why: `${A} + 8 + 20` },
        { key: 'f1', label: 'Fragmentos IP del datagrama 1', ans: n1, why: `⌈(${A} + 8) / 1480⌉` },
        { key: 'f2', label: 'Fragmentos IP del datagrama 2', ans: n2, why: `⌈(${B} + 8) / 1480⌉` },
        { key: 'lt', label: 'Total Length del último fragmento del datagrama 1', ans: n1 > 1 ? lastTl : A + 28, why: n1 > 1 ? `${A + 8} − ${(n1 - 1) * 1480} + 20` : 'no se fragmenta' },
        { key: 'ord', label: '¿UDP garantiza que el server lea el mensaje 1 antes que el 2?', kind: 'choice', options: ['Sí', 'No'], ans: 'No', why: 'UDP no numera ni ordena' },
        ...extra
      ], exp: 'El header UDP (8 bytes) viaja sólo en el primer fragmento: el payload IP a fragmentar es datos + 8, en trozos de 1480 bytes (1500 − 20). UDP es no orientado a conexión, no confiable, sin orden ni control de flujo, y preserva los límites de cada mensaje.' };
  }, { big: true }),
  FILL('ej-udp-sock', 'Sockets UDP del TP', `Para crear un socket UDP se llama a socket() con AF_INET y {{SOCK_DGRAM}}. El server hace {{bind()}} a una dirección y un port (por ejemplo 0.0.0.0:12345, es decir, todas las interfaces) y luego recibe con {{recvfrom()}}, que devuelve los datos y la {{dirección del cliente}}. El cliente no necesita connect(): envía cada mensaje con {{sendto()}} indicando IP y port destino.<br>El buffer del server es de 65507 bytes porque es el payload UDP máximo: 65535 − {{20}} del header IP − {{8}} del header UDP.<br>Errores típicos: "Address already in use" si el {{port}} ya está tomado por otro socket, y "Permission denied" al usar ports menores a {{1024}} sin ser root.`,
    ['SOCK_STREAM', 'listen()', 'accept()', 'send()', '40', '16', '65535', 'connect()'],
    'El header UDP tiene sólo Source Port, Destination Port, Length y Checksum: no hay números de secuencia, ACKs ni ventana.'),
  MULTI('ej-udp-m', 'Características de UDP vistas en la demo', '<p>¿Qué afirmaciones sobre UDP son correctas?</p>', [
    T('Si se detiene el server, el cliente puede seguir llamando a sendto() sin error.'),
    T('UDP no garantiza la entrega ni el orden de los datagramas.'),
    T('El header UDP mide 8 bytes.'),
    X('UDP hace control de flujo para no saturar al receptor.', 'No hay control de flujo: el emisor puede saturar al receptor.'),
    X('UDP establece una conexión con un handshake antes de enviar.', 'Es no orientado a conexión.'),
    T('Varios clientes pueden enviar al mismo socket UDP del server, que los distingue por la dirección que devuelve recvfrom().'),
    X('Un mensaje de 3000 bytes enviado con un sendto() llega en tres recvfrom().', 'Llega en un único recvfrom(): IP fragmenta y reensambla por debajo.'),
    T('En Wireshark, con el filtro udp.port == 12345 se ven los datagramas de la demo.'),
    X('El campo Length de UDP indica sólo la longitud de los datos.', 'Incluye el header: datos + 8.')
  ]),
  S1('ej-udp-s', 'Fragmentos de un datagrama UDP', '<p>Un cliente envía con sendto() 2952 bytes de datos por Ethernet (MTU 1500). ¿Cuántos fragmentos IP se generan?</p>', '2', ['3', '1', '4'], '2952 + 8 = 2960 bytes de payload IP = 2 × 1480 exactos.')
]);

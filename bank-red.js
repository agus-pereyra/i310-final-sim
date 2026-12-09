"use strict";
topic({ id: 'ipv4', unit: 1, port: '1a', name: 'IPv4', desc: 'Header, direccionamiento, subnetting FLSM/VLSM, ruteo CIDR, fragmentación, plan de direccionamiento' });
topic({ id: 'nat6', short: 'NAT e IPv6', unit: 1, port: '1b', name: 'NAT, multicast, IPv6', desc: 'Direcciones privadas, NAT/NAPT, multicast, autoridades, IPv6: header, direcciones, extensiones' });
topic({ id: 'arpicmp', unit: 2, port: '2', name: 'ARP e ICMP', desc: 'ARP Request/Reply, caché, GARP, Proxy ARP, ICMP types y codes, ping, traceroute' });
topic({ id: 'routing', unit: 3, port: '3', name: 'Routing Protocols', desc: 'Ruteo estático/dinámico, vector distancia, link state, RIP, OSPF, EIGRP, BGP' });

add('ipv4', [
  FILL('ip-capa', 'Capa de interred e IP', `La finalidad de la capa Internetwork de TCP/IP (capa 3 de OSI) es brindar conectividad de {{extremo a extremo}} utilizando tecnologías de red subyacentes {{heterogéneas}} (LAN o WAN). Para lograrlo debe resolver tres problemas: el direccionamiento de las redes subyacentes es {{inapropiado}} (algunas WAN punto a punto no usan direcciones y las MAC no dan información topológica), las redes tienen distintos {{MTU}}, y hace falta conocer el {{camino}} y elegir el mejor.<br>Por eso las tres funciones de IP son {{direccionamiento^f}}, {{ruteo^f}} y {{fragmentación^f}}. La arquitectura TCP/IP define en esta capa los protocolos {{IP^p}}, {{ARP^p}} e {{ICMP^p}}.`,
    ['homogéneas', 'MSS', 'multiplexado', 'TCP', 'control de flujo', 'punto a punto'],
    'Sale de los "resultados del aprendizaje" de la teórica 5a: finalidad, problemas a resolver y protocolos de la capa de interred.'),
  FILL('ip-header', 'Header IPv4', `El campo {{IHL}} indica la longitud del header en palabras de 32 bits: el mínimo (sin options) es {{20}} bytes y el máximo {{60}} bytes. El campo {{Total Length}} (16 bits) indica la longitud de header + payload, por lo que un datagrama mide menos de 64 KiB.<br>El {{TTL}} se especifica en saltos: cada router lo decrementa y al llegar a 0 el datagrama se descarta. El campo {{Protocol}} indica qué viaja encapsulado: 1 para {{ICMP}}, 6 para {{TCP}} y 17 para {{UDP}}. El {{Header checksum}} sólo detecta errores en el header.<br>Para la fragmentación se usan {{Identification}}, el flag {{MF}} (More Fragments), el flag {{DF}} (Don't Fragment) y el {{Fragment offset}}. El antiguo ToS hoy se reemplaza por {{DSCP}} (6 bits) + ECN (2 bits), usado para QoS.`,
    ['MSS', 'Window', 'Hop Limit', 'Next Header', '40', '1500', 'Flow Label', 'ARP'],
    'Los campos que cambian en cada salto son el TTL y, por consiguiente, el header checksum (y los de fragmentación si un router fragmenta). Hop Limit, Next Header y Flow Label son nombres de IPv6.'),
  FILL('ip-dir', 'Direccionamiento IPv4', `Una dirección IPv4 tiene {{32}} bits y se escribe en notación {{DDN}}. Toda interfaz IP de un host o router tiene asignada una IP address y una {{NetMask}}, que permite identificar la red a la que está conectada.<br>Todas las interfaces de una misma red comparten el {{prefijo}} y difieren en el Host Number. La dirección con Host Number en 0 es la {{Network Address}} y se obtiene con la {{AND}} entre la IP y la máscara; la que tiene el Host Number con todos los bits en 1 es la {{Broadcast Address}} y se obtiene con la {{OR}} entre la IP y la máscara negada.<br>Una máscara /n particiona el espacio en redes de 2^(32−n) direcciones, de las cuales se pueden asignar a hosts 2^(32−n) − {{2}}.`,
    ['48', '128', 'XOR', 'MAC Address', 'FQDN', '1', 'sufijo'],
    'Ej: 192.168.10.77/26 → red 192.168.10.64, broadcast 192.168.10.127, 62 hosts asignables.'),
  FILL('ip-clases', 'Clases, subnetting y CIDR', `Las direcciones se dividían en clases según los bits más significativos: clase {{A}} (primer octeto 0–127, máscara default /8), clase {{B}} (128–191, /16), clase {{C}} (192–223, /24), clase {{D}} (224–239) para {{multicast}} y clase E (240–255) reservada.<br>El {{subnetting}} usa máscaras más largas que la default para aprovechar mejor el espacio. Con {{FLSM}} todas las subredes de un mismo Net# tienen la misma máscara; con {{VLSM}} pueden tener máscaras distintas, lo que aprovecha mejor el espacio.<br>El ruteo {{classful}} sólo soporta FLSM. {{CIDR}} agrega la máscara a cada ruta y soporta FLSM, VLSM y la {{sumarización}} (agregación) de rutas, que reduce el tamaño de las tablas de ruteo.`,
    ['broadcast', 'NAT', 'supernetting inverso', 'DABR', 'E'],
    'CIDR = Classless Inter-Domain Routing. Sumarizar 200.0.2.0/24 y 200.0.3.0/24 da 200.0.2.0/23.'),
  FILL('ip-ruteo', 'Ruteo IP y tabla CIDR', `El ruteo IP se basa en la dirección destino ({{DABR}}). La tabla CIDR tiene los campos Destination, {{Mask}}, Interface, {{Next Hop}} y {{Metric}}. Una ruta "matchea" cuando DestAddress AND RouteMask = {{RouteDestination}}.<br>La tabla se recorre de rutas más {{específicas}} a más genéricas: si matchean varias se usa la de máscara más {{larga}}, y a igual máscara la de menor {{métrica}}. Si no matchea ninguna, el datagrama se {{descarta}}.<br>Una ruta {{directa}} (métrica 0) alcanza hosts sin pasar por routers y se da de alta sola al configurar IP y máscara en una interfaz. Una ruta {{indirecta}} (métrica ≥ 1) usa un Next Hop, que debe ser alcanzable por una ruta directa. La ruta {{default}} tiene destination 0.0.0.0 y máscara {{/0}}, por lo que matchea cualquier dirección.`,
    ['corta', 'genéricas', 'reenvía por todas las interfaces', '/32', 'SBR', 'mayor'],
    'Algoritmo classless de la teórica: si la DA es de una interfaz local se entrega a la capa superior indicada en Protocol; si no, longest prefix match y, a igualdad, menor métrica.'),
  FILL('ip-frag', 'Fragmentación IPv4', `IP fragmenta cuando el datagrama es más largo que el {{MTU}} de la red por la que debe hacer el forwarding. Pueden fragmentar el host {{origen^q}} o un {{router^q}}, pero sólo reensambla el host {{destino}}, que inicia un {{reassembly timer}}: si vence antes de recibir todos los fragmentos, {{descarta todos}} los fragmentos.<br>El campo {{Identification}} permite distinguir fragmentos de datagramas distintos. El primer fragmento tiene offset {{0}} y MF = {{1}}; los intermedios, offset distinto de 0 y MF = 1; el último, offset distinto de 0 y MF = {{0}}. Un datagrama no fragmentado tiene offset 0 y MF = 0.<br>El offset tiene 13 bits y cuenta en unidades de {{8}} bytes, por eso el payload de todo fragmento salvo el último debe ser múltiplo de 8. El header de TCP/UDP/ICMP viaja sólo en el {{primer}} fragmento.`,
    ['MSS', 'switch', 'retransmite el último', 'último', '4', 'TTL'],
    'Si un fragmento se pierde, IP no retransmite: vence el reassembly timer y se descarta todo (ICMP Time Exceeded, code 1). Recuperar es tarea de TCP o de la aplicación.'),
  MULTI('ip-m-header', 'Header y funciones de IPv4', '<p>¿Qué afirmaciones sobre IPv4 son correctas?</p>', [
    T('El IHL vale 5 en un datagrama sin options.', '5 palabras × 4 bytes = 20 bytes.'),
    X('El IHL indica la longitud del header en bytes.', 'Lo indica en palabras de 32 bits (4 bytes).'),
    T('El TTL se decrementa en cada router y al llegar a 0 el datagrama se descarta.'),
    T('En cada salto cambian el TTL y el header checksum.'),
    X('La Source Address se reemplaza en cada router por la IP de la interfaz de salida.', 'Las direcciones IP origen y destino viajan de extremo a extremo (salvo NAT); lo que cambia en cada tramo son las MAC.'),
    T('El Total Length incluye header y payload, por eso un datagrama no supera los 65535 bytes.'),
    X('El header checksum protege header y payload.', 'Sólo cubre el header; el payload lo protegen TCP/UDP con su propio checksum.'),
    T('Protocol = 6 indica que el payload es un segmento TCP.'),
    X('Protocol = 17 indica ICMP.', '17 es UDP; ICMP es 1.'),
    T('Las options permiten pedir servicios especiales como Record Route o Time Stamp.'),
    X('El datagrama IP se encapsula en segmentos TCP.', 'Es al revés: el segmento TCP viaja en el payload del datagrama IP, que va en una trama de capa 2.'),
    T('Un mismo datagrama original y todos sus fragmentos comparten el valor de Identification.')
  ]),
  MULTI('ip-m-rutas', 'Ruteo IP', '<p>¿Qué afirmaciones sobre el ruteo IP son correctas?</p>', [
    T('Todo host y todo router tiene su propia tabla de ruteo IP.'),
    T('Al configurar la IP y la máscara de una interfaz se da de alta la ruta directa a su red.'),
    X('Un host sin ruta default ni ruta específica envía el datagrama por todas sus interfaces.', 'Lo descarta (drop). El flooding es comportamiento de switch.'),
    T('Una ruta de host tiene máscara /32.'),
    X('Entre una ruta /16 y una /24 que matchean, se elige la /16 por ser más general.', 'Se elige la más específica: la /24.'),
    T('A igual longitud de máscara, se elige la ruta de menor métrica.'),
    X('El Next Hop de una ruta indirecta puede ser cualquier router de Internet.', 'Debe ser alcanzable por una ruta directa: un router vecino en una red conectada.'),
    T('El ruteo classful deduce la máscara a partir de la clase de la dirección, por eso sólo soporta FLSM.'),
    T('PBR permite decidir el reenvío por criterios distintos de la dirección destino, como la dirección origen o el DSCP.'),
    X('El ruteo IP y el forwarding de capa 2 eligen siempre el mejor camino.', 'El forwarding de capa 2 usa el único camino que deja STP; el ruteo sí elige el mejor.'),
    T('Las rutas indirectas se pueden dar de alta estáticamente o dinámicamente (DHCP, ICMP Redirect o protocolos de ruteo).'),
    X('La máscara de una ruta y la máscara de una interfaz cumplen exactamente la misma función.', 'La de interfaz define la red a la que está conectada; la de ruta define qué destinos abarca la ruta (y permite sumarizar).')
  ]),
  MULTI('ip-m-plan', 'Plan de direccionamiento', '<p>Sobre la elaboración de un plan de direccionamiento IP, ¿qué afirmaciones son correctas?</p>', [
    T('Hay que contar también los enlaces punto a punto entre routers como subredes.'),
    T('La cantidad de hosts de cada subred debe prever el crecimiento a mediano plazo.'),
    T('La máscara /n de cada subred se elige para que 2^(32−n) − 2 alcance para todas sus interfaces (incluidas las de router).'),
    X('Conviene asignar las subredes empezando por la más chica para no desperdiciar direcciones.', 'Se asignan de la más grande a la más chica, así cada bloque queda alineado a su tamaño.'),
    X('La primera dirección de cada subred se asigna al router.', 'La primera (host# = 0) es la network address y no se asigna; el router suele llevar la primera asignable.'),
    T('Un enlace punto a punto alcanza con un /30.'),
    X('Con VLSM todas las subredes del netblock deben usar la misma máscara.', 'Eso es FLSM. VLSM permite máscaras distintas.'),
    T('El netblock debe tener al menos tantas direcciones como la suma de los tamaños de todas las subredes.'),
    X('La broadcast address de una subred se puede asignar a la interfaz del router.', 'No se asigna a ningún host: sirve para enviar a todos los hosts de la red.')
  ]),
  S1('ip-s-ihl', 'IHL', '<p>Un datagrama IPv4 tiene IHL = 6. ¿Cuánto mide su header?</p>', '24 bytes', ['6 bytes', '20 bytes', '48 bytes'], '6 palabras de 32 bits = 24 bytes: 20 del header fijo + 4 de options.'),
  S1('ip-s-hosts', 'Hosts por subred', '<p>¿Cuántas direcciones asignables a hosts tiene una subred /27?</p>', '30', ['32', '62', '14'], '2^(32−27) = 32 direcciones, menos network y broadcast = 30.'),
  S1('ip-s-mf', 'Identificar fragmentos', '<p>Un fragmento llega con MF = 0 y offset = 185. ¿Qué es?</p>', 'El último fragmento de un datagrama fragmentado', ['El primer fragmento', 'Un datagrama sin fragmentar', 'Un fragmento intermedio'], 'MF = 0 indica que no vienen más; offset ≠ 0 indica que no es el primero. Sin fragmentar sería offset 0 y MF 0.'),
  S1('ip-s-offset', 'Offset en bytes', '<p>Un fragmento tiene Fragment offset = 185. ¿En qué byte del payload original empiezan sus datos?</p>', '1480', ['185', '1500', '2960'], 'El offset cuenta en unidades de 8 bytes: 185 × 8 = 1480.'),
  S1('ip-s-pbr', 'Policy Based Routing', '<p>Un administrador quiere que el tráfico de VoIP (marcado con DSCP EF) salga por un enlace distinto que el resto, aunque vaya al mismo destino. ¿Qué usa?</p>', 'PBR (Policy Based Routing)', ['Una ruta de host /32', 'Sumarización de rutas', 'Ruteo classful'], 'DABR decide sólo por destino; PBR permite criterios como dirección origen, tamaño, protocolo o TOS/DSCP.'),
  MATCH('ip-mt-campos', 'Campos del header IPv4', '', [
    P('IHL', 'Longitud del header en palabras de 32 bits'),
    P('Total Length', 'Longitud de header + payload en bytes'),
    P('Identification', 'Agrupa los fragmentos de un mismo datagrama original'),
    P('MF', 'Indica que no es el último fragmento'),
    P('DF', 'Pide que el datagrama no sea fragmentado'),
    P('Fragment offset', 'Posición del fragmento, en múltiplos de 8 bytes'),
    P('TTL', 'Cantidad de saltos antes de descartar el datagrama'),
    P('Protocol', 'Protocolo encapsulado en el payload'),
    P('DSCP', 'Marca de QoS (reemplaza al ToS)')
  ]),
  GEN('ip-g-calc', 'Red, broadcast y rango de hosts', 2, () => {
    const n = U.pick([20, 22, 23, 24, 25, 26, 27, 28, 29, 30]);
    const o1 = U.pick([10, 172, 192, 200, 150, 190]);
    const ip = [o1, o1 === 192 ? 168 : o1 === 172 ? U.int(16, 31) : U.int(0, 255), U.int(0, 255), U.int(1, 254)];
    const v = NET.toN(ip.join('.')), net = NET.net(v, n), bc = NET.bc(v, n);
    return { type: 'calc', title: 'Red, broadcast y rango de hosts',
      prompt: `<p>Una interfaz tiene configurada la dirección <b class="mono">${ip.join('.')}/${n}</b>.</p>`,
      fields: [
        { key: 'm', label: 'Netmask en DDN', kind: 'mask', ans: NET.toS(NET.mask(n)), show: NET.toS(NET.mask(n)), why: `/${n}: ${n} bits en 1` },
        { key: 'net', label: 'Network address', kind: 'ip', ans: NET.toS(net), why: 'IP AND máscara' },
        { key: 'bc', label: 'Broadcast address', kind: 'ip', ans: NET.toS(bc), why: 'IP OR (NOT máscara)' },
        { key: 'h1', label: 'Primera dirección asignable', kind: 'ip', ans: NET.toS(net + 1) },
        { key: 'h2', label: 'Última dirección asignable', kind: 'ip', ans: NET.toS(bc - 1) },
        { key: 'nh', label: 'Cantidad de hosts asignables', ans: 2 ** (32 - n) - 2, why: `2^${32 - n} − 2` }
      ], exp: 'La network address tiene el host number en 0 y la broadcast lo tiene en 1. Ninguna de las dos se asigna a una interfaz.' };
  }),
  GEN('ip-g-vlsm', 'Plan de direccionamiento VLSM', 3, () => {
    let blk, sizes, guard = 0;
    do {
      blk = U.pick([{ b: '200.1.2.0', n: 23 }, { b: '192.168.10.0', n: 23 }, { b: '172.20.4.0', n: 22 }, { b: '10.1.8.0', n: 22 }, { b: '190.5.64.0', n: 24 }]);
      const B = 2 ** (32 - blk.n);
      const cand = [B / 2, B / 4, B / 8, B / 16, 64, 32, 16].filter(s => s >= 8 && s <= B / 2);
      sizes = Array.from({ length: U.int(3, 4) }, () => U.pick(cand));
      guard++;
      if (sizes.reduce((a, b) => a + b, 0) + 4 <= B) break;
    } while (guard < 50);
    const names = U.shuffle(['A', 'B', 'C', 'D']).slice(0, sizes.length);
    const nets = sizes.map((s, i) => ({ name: 'Red ' + names[i], need: U.int(s / 2 - 1, s - 2), size: s }));
    nets.push({ name: 'Enlace R1–R2', need: 2, size: 4, p2p: true });
    const order = nets.slice().sort((a, b) => b.size - a.size || U.cmp(a.name, b.name));
    let cur = NET.toN(blk.b);
    order.forEach(x => { x.n = 32 - Math.log2(x.size); x.addr = NET.toS(cur); cur += x.size; });
    const shown = U.shuffle(nets.filter(x => !x.p2p)).concat(nets.filter(x => x.p2p));
    const rows = shown.map(x => `<tr><td>${x.name}</td><td class="r">${x.need}</td><td>[[m_${x.name.replace(/\W/g, '')}]]</td><td>[[a_${x.name.replace(/\W/g, '')}]]</td></tr>`).join('');
    const fields = [];
    shown.forEach(x => {
      const k = x.name.replace(/\W/g, '');
      fields.push({ key: 'm_' + k, label: `Máscara de ${x.name}`, kind: 'mask', ans: '/' + x.n, why: `${x.need} direcciones → bloque de ${x.size}` });
      fields.push({ key: 'a_' + k, label: `Network address de ${x.name}`, kind: 'ip', ans: x.addr, why: `${order.indexOf(x) + 1}° en el orden de asignación` });
    });
    return { type: 'calc', title: 'Plan de direccionamiento VLSM',
      prompt: `<p>Se dispone del netblock <b class="mono">${blk.b}/${blk.n}</b>. Cada red necesita la cantidad de direcciones indicada (hosts más interfaces de router). Asigná la máscara más larga posible a cada red y sus network addresses <b>empezando por la red más grande</b> desde el inicio del netblock (a igual tamaño, en orden alfabético).</p>
        <div class="tw"><table><tr><th>Red</th><th>Direcciones</th><th>Máscara /n</th><th>Network address</th></tr>${rows}</table></div>`,
      fields, exp: `Para cada red se busca el menor 2^h tal que 2^h − 2 ≥ direcciones necesarias, y /n = 32 − h. Orden de asignación: ${order.map(x => `${x.name} ${x.addr}/${x.n}`).join(' · ')}.` };
  }),
  GEN('ip-g-route', '¿Qué ruta se usa?', 2, () => {
    const X1 = U.pick([10, 150, 172, 190]), Y = U.int(16, 31), Z = U.int(1, 250), A = U.int(1, 200), B = U.int(1, 250);
    const lan = `200.${A}.${B}`, nh1 = `${lan}.254`, nh2 = '100.64.0.2';
    const hasDef = Math.random() < 0.7;
    const routes = [
      { d: `${X1}.${Y}.${Z}.64`, m: 26, i: 'eth1', h: nh1, me: 3 },
      { d: `${X1}.${Y}.${Z}.0`, m: 24, i: 'se0', h: nh2, me: 1 },
      { d: `${lan}.0`, m: 24, i: 'eth1', h: '—', me: 0 },
      { d: '100.64.0.0', m: 30, i: 'se0', h: '—', me: 0 },
      { d: `${X1}.${Y}.0.0`, m: 16, i: 'eth1', h: nh1, me: 2 }
    ];
    if (hasDef) routes.push({ d: '0.0.0.0', m: 0, i: 'se0', h: nh2, me: 10 });
    const kind = U.pick(['r26', 'r24', 'r16', 'lan', 'other']);
    let dst;
    if (kind === 'r26') dst = `${X1}.${Y}.${Z}.${U.int(65, 126)}`;
    else if (kind === 'r24') dst = `${X1}.${Y}.${Z}.${U.pick([U.int(1, 63), U.int(128, 254)])}`;
    else if (kind === 'r16') dst = `${X1}.${Y}.${(Z + U.int(1, 3)) % 256}.${U.int(1, 254)}`;
    else if (kind === 'lan') dst = `${lan}.${U.int(2, 253)}`;
    else dst = `${U.pick([8, 45, 181, 201])}.${U.int(0, 255)}.${U.int(0, 255)}.${U.int(1, 254)}`;
    const dv = NET.toN(dst);
    const hits = routes.filter(r => NET.net(dv, r.m) === NET.toN(r.d)).sort((a, b) => b.m - a.m || a.me - b.me);
    const win = hits[0];
    const lab = r => `${r.d}/${r.m} → ${r.i}${r.h !== '—' ? ', next hop ' + r.h : ' (directa)'}`;
    const shown = U.shuffle(routes);
    const opts = routes.map(r => r === win ? T(lab(r)) : X(lab(r)));
    opts.push(win ? X('Se descarta: ninguna ruta matchea') : T('Se descarta: ninguna ruta matchea'));
    return { type: 'single', title: '¿Qué ruta se usa?',
      prompt: `<p>La tabla de ruteo de un router es la siguiente (sin orden particular):</p><div class="tw"><table><tr><th>Destination</th><th>Mask</th><th>Interface</th><th>Next hop</th><th>Metric</th></tr>${shown.map(r => `<tr><td class="mono">${r.d}</td><td class="mono">/${r.m}</td><td class="mono">${r.i}</td><td class="mono">${r.h}</td><td class="r">${r.me}</td></tr>`).join('')}</table></div><p>Llega un datagrama con destino <b class="mono">${dst}</b>. ¿Por qué ruta lo reenvía?</p>`,
      opts, exp: win ? `Matchean ${hits.map(r => '/' + r.m).join(', ')}; gana la de máscara más larga: ${lab(win)}.` : 'Ninguna ruta matchea y no hay ruta default: el router descarta el datagrama (y envía ICMP Destination Network Unreachable al origen).' };
  }),
  GEN('ip-g-frag', 'Fragmentar un datagrama', 3, () => {
    let P, M, mp, n;
    do { M = U.pick([576, 1006, 1280, 1440, 1492, 1500]); P = U.int(9, 60) * 100 + U.pick([0, 20, 40, 80]); mp = Math.floor((M - 20) / 8) * 8; n = Math.ceil(P / mp); } while (n < 2 || n > 4);
    const frs = Array.from({ length: n }, (_, i) => { const pl = i < n - 1 ? mp : P - mp * (n - 1); return { tl: pl + 20, mf: i < n - 1 ? 1 : 0, of: i * mp / 8 }; });
    const rows = frs.map((f, i) => `<tr><td>Fragmento ${i + 1}</td><td>[[tl${i}]]</td><td>[[mf${i}]]</td><td>[[of${i}]]</td></tr>`).join('');
    const fields = [{ key: 'n', label: 'Cantidad de fragmentos', ans: n, why: `⌈${P} / ${mp}⌉` }];
    frs.forEach((f, i) => {
      fields.push({ key: 'tl' + i, label: `Total Length del fragmento ${i + 1}`, ans: f.tl, why: `${f.tl - 20} de payload + 20 de header` });
      fields.push({ key: 'mf' + i, label: `MF del fragmento ${i + 1}`, kind: 'choice', options: ['0', '1'], ans: String(f.mf) });
      fields.push({ key: 'of' + i, label: `Offset del fragmento ${i + 1}`, ans: f.of, why: `${f.of * 8} bytes / 8` });
    });
    return { type: 'calc', title: 'Fragmentar un datagrama',
      prompt: `<p>Un router recibe un datagrama IPv4 de <b>${P + 20} bytes</b> de Total Length (header de 20 bytes, sin options, DF = 0) y debe reenviarlo por una red de <b>MTU ${M}</b>. Indicá cuántos fragmentos genera y los campos de cada uno. El offset va como valor del campo (unidades de 8 bytes).</p>
        <p>Cantidad de fragmentos: [[n]]</p><div class="tw"><table><tr><th></th><th>Total Length</th><th>MF</th><th>Offset</th></tr>${rows}</table></div>`,
      fields, exp: `Payload máximo por fragmento: (${M} − 20) = ${M - 20}, redondeado hacia abajo a múltiplo de 8 = ${mp} bytes. El último lleva el resto: ${P - mp * (n - 1)} bytes. Todos comparten el Identification del original y lo reensambla sólo el host destino.` };
  }),
  GEN('ip-g-summ', 'Sumarización de rutas', 2, () => {
    const k = U.pick([2, 4]), o1 = U.pick([200, 190, 172, 10]), o2 = U.int(0, 255), o3 = U.int(0, 63) * 4;
    const nets = Array.from({ length: k }, (_, i) => `${o1}.${o2}.${o3 + i}.0/24`);
    const m = 24 - Math.log2(k);
    return { type: 'calc', title: 'Sumarización de rutas',
      prompt: `<p>Un router tiene estas rutas, todas con el mismo next hop y la misma interfaz:</p><p class="mono">${nets.join('<br>')}</p><p>¿Qué única ruta CIDR las reemplaza sin abarcar direcciones de más?</p>`,
      fields: [
        { key: 'd', label: 'Destination', kind: 'ip', ans: `${o1}.${o2}.${o3}.0` },
        { key: 'm', label: 'Máscara', kind: 'mask', ans: '/' + m, show: '/' + m }
      ], exp: `${k} redes /24 contiguas y alineadas forman un bloque de ${k * 256} direcciones: /${m}. Sumarizar reduce la tabla de ruteo y es posible gracias a CIDR.` };
  })
]);

add('nat6', [
  FILL('n6-nat', 'Direcciones privadas y NAT', `Ante la escasez de direcciones IPv4 se optó por usar direcciones privadas en las redes corporativas y SOHO, y hacer {{NAT}} en el perímetro con Internet. El RFC {{1918}} reserva los netblocks {{10.0.0.0/8^priv}}, {{172.16.0.0/12^priv}} y {{192.168.0.0/16^priv}}.<br>El mecanismo lo implementa el {{router o firewall}} de control perimetral: traduce la {{Source Address}} del datagrama que sale a Internet y la {{Destination Address}} del que entra a la red privada.<br>Con {{one to one}} mapping se mapea una IP privada a una pública, típicamente para exponer un {{server}}. Con {{many to one}} mapping muchas IP privadas comparten una pública para que varios clientes accedan a Internet, haciendo {{NAPT}}, que traduce también los {{ports}}.`,
    ['169.254.0.0/16', '127.0.0.0/8', 'switch', 'MAC Address', 'TTL', 'DHCP', '2460'],
    'La teórica marca NAT y CIDR como "soluciones provisorias" a la escasez de IPv4; la solución de fondo es IPv6.'),
  FILL('n6-mcast', 'Multicast y autoridades', `Una dirección multicast está asociada a un {{grupo}} de hosts receptores. Para multicast IPv4 se usan las direcciones de clase {{D}}: de 224.0.0.0 a {{239.255.255.255}}. El emisor envía un único datagrama y los {{routers}} hacen las copias; la mayoría de las aplicaciones multicast usan {{UDP}}.<br>En una LAN IPv4 la distribución la controla {{IGMP}}, en IPv6 {{MLD}}; dentro de un sistema autónomo se usa {{PIM}} y entre sistemas autónomos {{MBGP}}.<br>Las direcciones IP se administran bajo la autoridad de {{ICANN}}, que las asigna a registros regionales como ARIN, RIPE, APNIC y {{LACNIC}}.`,
    ['C', 'TCP', 'ARP', 'OSPF', 'switches', 'IETF', '255.255.255.255'],
    ''),
  FILL('n6-v6', 'IPv6: motivaciones y header', `IPv6 surge por la escasez de direcciones IPv4 (agotadas desde 2011); CIDR y NAT fueron sólo parches. Se publicó como RFC {{2460}} en 1998. Sus direcciones tienen {{128}} bits y su header es de longitud fija de {{40}} bytes, por lo que no necesita IHL.<br>Equivalencias con IPv4: {{Traffic Class}} reemplaza al ToS, {{Payload Length}} al Total Length, {{Next Header}} a Protocol y {{Hop Limit}} al TTL. El {{Flow Label}} identifica datagramas que deben recibir el mismo tratamiento en cada router.<br>IPv6 no hace {{checksum}} del header en cada salto y los routers no {{fragmentan}}: el origen hace antes un {{Path MTU Discovery}}. Las opciones van en {{extension headers}} encadenados mediante Next Header.`,
    ['32', '20', '60', 'IHL', 'Identification', 'TTL', 'reensamblan', '1918'],
    'Otras novedades: autoconfiguración SLAAC con ICMPv6, soporte de IPsec, Mobile IP y QoS integrada.'),
  FILL('n6-dir', 'Direcciones IPv6', `IPv6 tiene tres tipos de direcciones: {{unicast^t}}, {{multicast^t}} y {{anycast^t}}; no hay broadcast, que es un caso particular de multicast. Un datagrama enviado a una dirección anycast se entrega a {{una}} de las interfaces del conjunto.<br>Se escriben en notación {{colon hexadecimal}}: se pueden omitir los ceros a la izquierda de cada grupo y una sola cadena de grupos en cero se abrevia con {{::}}.<br>Direcciones especiales: ::/0 es la {{ruta default}}, ::1/128 el {{loopback}}, fe80::/10 son direcciones {{link-local}}, fc00::/7 las {{ULA}} (redes privadas), ff00::/8 el prefijo {{multicast}} y 2001:db8::/32 es para {{documentación}}.<br>A cada segmento se le suele asignar un prefijo /{{64}}; los 64 bits menos significativos identifican la {{interfaz}}.`,
    ['DDN', 'todas', 'broadcast', '48', '128', 'NAT', 'site-local'],
    'Ej: 2803:9800:a008:82e5:d2dc:6c81:5e95:45ae → 2803:9800 identifica al ISP (un /32 asignado por el RIR), a008:82e5 a la red y los últimos 64 bits a la interfaz.'),
  MULTI('n6-m-nat', 'NAT y direcciones privadas', '<p>¿Qué afirmaciones son correctas?</p>', [
    T('172.20.5.4 es una dirección privada.'),
    X('172.40.1.1 es una dirección privada.', 'El bloque privado es 172.16.0.0/12: de 172.16.0.0 a 172.31.255.255.'),
    T('192.168.200.10 es una dirección privada.'),
    X('11.0.0.1 es una dirección privada.', 'Sólo 10.0.0.0/8 es privado en ese rango.'),
    T('Cuando un datagrama sale de la red privada, el NAT traduce la dirección origen.'),
    X('Cuando un datagrama entra a la red privada, el NAT traduce la dirección origen.', 'Al entrar traduce la destino (la pública por la privada).'),
    T('NAPT permite que muchos clientes compartan una única IP pública distinguiéndolos por port.'),
    T('One to one mapping es la forma típica de publicar un server de la red privada.'),
    X('NAT se implementa típicamente en un LAN switch.', 'Lo implementa el router o firewall perimetral.'),
    T('NAT se relaciona con el control perimetral porque desde Internet no se puede iniciar tráfico a un host privado sin un mapeo.'),
    X('El NAT elimina la necesidad de direcciones públicas.', 'El perímetro sigue necesitando al menos una IP pública.')
  ]),
  MULTI('n6-m-v6', 'IPv6', '<p>¿Qué afirmaciones sobre IPv6 son correctas?</p>', [
    T('El header IPv6 mide siempre 40 bytes.'),
    X('Los routers IPv6 fragmentan cuando el datagrama supera el MTU, igual que en IPv4.', 'En IPv6 sólo fragmenta el origen (con el extension header de fragmentación) tras un Path MTU Discovery.'),
    T('IPv6 no tiene checksum en el header.'),
    T('Hop Limit cumple la función del TTL de IPv4.'),
    X('IPv6 conserva el broadcast de IPv4.', 'No hay broadcast: se usa multicast (ff02::1 llega a todos los nodos del enlace).'),
    T('Una dirección anycast se entrega a una sola de las interfaces del grupo.'),
    X('El extension header Hop-by-Hop sólo lo procesa el destino.', 'Es el único que procesan todos los routers del camino.'),
    T('El header ESP se usa para cifrar el contenido del datagrama.'),
    T('El header AH se usa para controlar la integridad y autenticidad del datagrama.'),
    X('En una dirección IPv6 se puede usar :: varias veces para abreviar.', 'Sólo una vez; si no, la dirección sería ambigua.'),
    T('fe80::/10 son direcciones válidas sólo en el enlace físico.'),
    X('2001:db8::/32 es el prefijo de las direcciones globales de Argentina.', 'Es el prefijo reservado para documentación.'),
    T('El identificador de interfaz tiene 64 bits.')
  ]),
  MATCH('n6-mt-esp', 'Direcciones y prefijos IPv6', '', [
    P('::/0', 'Ruta default'),
    P('::1/128', 'Loopback'),
    P('::/128', 'Dirección no especificada'),
    P('fe80::/10', 'Link-local'),
    P('fc00::/7', 'Unique Local Address (redes privadas)'),
    P('ff00::/8', 'Multicast'),
    P('2001:db8::/32', 'Documentación'),
    P('::200.1.1.1/96', 'Dirección compatible con IPv4')
  ]),
  MATCH('n6-mt-ext', 'Extension headers IPv6', '', [
    P('Hop-by-Hop', 'Lo procesan todos los routers del camino'),
    P('Routing', 'Especifica ruteo de origen (source routing)'),
    P('Fragmentation', 'Lo usa el host origen para fragmentar'),
    P('Authentication Header', 'Integridad y autenticación del contenido'),
    P('Encapsulating Security Payload', 'Cifrado del contenido'),
    P('Destination options', 'Opciones que sólo procesa el destino'),
    P('Mobility', 'Soporte de Mobile IPv6')
  ], { k: 5, extra: 1 }),
  S1('n6-s-ff02', 'Todos los nodos del enlace', '<p>¿A qué dirección se envía un datagrama IPv6 dirigido a todos los nodos del enlace local?</p>', 'ff02::1', ['ff:ff:ff:ff:ff:ff', '::1', 'fe80::1'], 'ff02::1 es el grupo multicast "all nodes" de alcance link-local; reemplaza al broadcast.'),
  S1('n6-s-prefix', 'Prefijo más largo de una red', '<p>¿Qué longitud de prefijo se asigna normalmente a un segmento de red IPv6?</p>', '/64', ['/48', '/128', '/32'], '/64 para la red y 64 bits para el identificador de interfaz. /32 es lo típico de un ISP y /128 identifica una sola interfaz.'),
  S1('n6-s-mcast', 'Rango multicast IPv4', '<p>¿Cuál de estas direcciones es multicast IPv4?</p>', '239.1.2.3', ['223.1.2.3', '192.168.255.255', '255.255.255.255'], 'Clase D: 224.0.0.0 a 239.255.255.255. 223.x es clase C y 255.255.255.255 es broadcast limitado.'),
  GEN('n6-g-abrev', 'Abreviar y expandir IPv6', 2, () => {
    const grp = () => U.pick(['0', '0', U.int(1, 15).toString(16), U.int(16, 255).toString(16), U.int(256, 65535).toString(16)]);
    const g = ['2001', U.pick(['db8', '470', 'a8', '1218']), ...Array.from({ length: 6 }, grp)];
    const z = U.int(2, 5), len = U.int(2, 3);
    for (let i = z; i < Math.min(8, z + len); i++) g[i] = '0';
    const full = g.map(x => x.padStart(4, '0'));
    const short = V6.compress(full);
    const g2 = ['fe80', '0', '0', '0', U.int(0, 65535).toString(16), U.int(0, 65535).toString(16), '0', U.int(1, 255).toString(16)].map(x => x.padStart(4, '0'));
    const s2 = V6.compress(g2);
    return { type: 'calc', title: 'Abreviar y expandir IPv6',
      prompt: `<p>a) Escribí la forma más abreviada de <span class="mono">${full.join(':')}</span>.</p><p>[[a]]</p><p>b) Escribí la forma completa (8 grupos de 4 dígitos) de <span class="mono">${s2}</span>.</p><p>[[b]]</p><p>c) ¿De qué tipo es la dirección del punto b)? [[c]]</p>`,
      fields: [
        { key: 'a', label: 'Forma abreviada', kind: 'v6short', ans: short, wide: true, why: 'se quitan los ceros a la izquierda y la cadena de ceros más larga se reemplaza por ::' },
        { key: 'b', label: 'Forma completa', kind: 'v6full', ans: g2.join(':'), wide: true },
        { key: 'c', label: 'Tipo', kind: 'choice', options: ['Link-local', 'Multicast', 'ULA', 'Global unicast', 'Loopback'], ans: 'Link-local', why: 'empieza con fe80 (fe80::/10)' }
      ], exp: ':: se usa una sola vez y reemplaza la cadena de grupos en cero más larga.' };
  }),
  GEN('n6-g-napt', 'Traducción NAPT', 2, () => {
    const pub = `200.${U.int(1, 250)}.${U.int(0, 255)}.${U.int(1, 254)}`, cli = `192.168.1.${U.int(10, 99)}`, cp = U.int(1100, 5000), np = U.int(40001, 40099);
    const srv = `${U.pick([8, 104, 157, 181])}.${U.int(0, 255)}.${U.int(0, 255)}.${U.int(1, 254)}`, sp = U.pick([80, 443, 53]);
    return { type: 'calc', title: 'Traducción NAPT',
      prompt: `<p>El firewall perimetral de una red SOHO hace NAPT (many to one) con la IP pública <b class="mono">${pub}</b>. El cliente <b class="mono">${cli}:${cp}</b> envía un segmento al server <b class="mono">${srv}:${sp}</b>, y el NAT le asigna el port <b>${np}</b>.</p>
        <div class="tw"><table><tr><th>Tramo</th><th>IP origen</th><th>Port origen</th><th>IP destino</th><th>Port destino</th></tr>
        <tr><td>Saliendo hacia Internet</td><td>[[s1]]</td><td>[[s2]]</td><td class="mono">${srv}</td><td class="mono">${sp}</td></tr>
        <tr><td>Respuesta llegando al NAT</td><td class="mono">${srv}</td><td class="mono">${sp}</td><td>[[r1]]</td><td>[[r2]]</td></tr>
        <tr><td>Respuesta entrando a la LAN</td><td class="mono">${srv}</td><td class="mono">${sp}</td><td>[[i1]]</td><td>[[i2]]</td></tr></table></div>`,
      fields: [
        { key: 's1', label: 'IP origen al salir', kind: 'ip', ans: pub }, { key: 's2', label: 'Port origen al salir', ans: np },
        { key: 'r1', label: 'IP destino de la respuesta en Internet', kind: 'ip', ans: pub }, { key: 'r2', label: 'Port destino de la respuesta en Internet', ans: np },
        { key: 'i1', label: 'IP destino de la respuesta en la LAN', kind: 'ip', ans: cli }, { key: 'i2', label: 'Port destino de la respuesta en la LAN', ans: cp }
      ], exp: `Al salir se traduce el origen (${cli}:${cp} ↔ ${pub}:${np}); al entrar se traduce el destino usando la misma entrada de la tabla NAPT.` };
  })
]);

add('arpicmp', [
  FILL('ai-arp', 'ARP', `En las redes LAN hace falta conocer la correspondencia entre IP address y MAC address. {{ARP}} (RFC 826) permite, dada una {{IP address}}, averiguar su {{MAC address}}.<br>El mensaje ARP viaja encapsulado directamente en una {{trama MAC}} con EtherType {{0x0806}}. El ARP Request se envía a la MAC destino {{ff:ff:ff:ff:ff:ff}} (broadcast) y lo reciben todos los hosts, pero sólo responde el dueño de la IP con un ARP Reply en {{unicast}}.<br>Las respuestas se guardan en la {{ARP cache}} durante aproximadamente {{20 minutos}}; también se pueden cargar entradas {{estáticas}}. En el mensaje, el Opcode vale {{1}} para un Request y {{2}} para un Reply.`,
    ['datagrama IP', '0x0800', 'multicast', '20 segundos', 'FQDN', '6', 'segmento UDP'],
    'Si un router no obtiene respuesta a un ARP Request para el destino final, descarta el datagrama y envía ICMP Destination Host Unreachable al origen.'),
  FILL('ai-icmp', 'ICMP', `ICMP se usa para pasar mensajes de {{error}} y de control en una red IP. Es parte integral de IP y viaja encapsulado en un {{datagrama IP}} con Protocol = {{1}}. Sólo reporta errores al host {{remitente}} del datagrama, y no se generan mensajes ICMP a partir de mensajes ICMP (salvo Echo).<br>Todo mensaje ICMP tiene los campos {{Type}}, {{Code}} y checksum. Type {{8}} es Echo Request y Type {{0}} es Echo Reply; Type {{3}} es Destination Unreachable; Type {{11}} es Time Exceeded y Type {{5}} es Redirect.<br>Destination Unreachable con code {{Network Unreachable}} indica que el datagrama no matcheó ninguna ruta; con code {{Host Unreachable}}, que no hubo respuesta al ARP Request; con code {{Port Unreachable}}, que no había proceso escuchando en ese port.`,
    ['segmento UDP', '6', 'destinatario', 'Protocol Unreachable', '17', '4', 'Length'],
    'Time Exceeded tiene dos codes: 0 (TTL expirado en tránsito) y 1 (vencimiento del reassembly timer de fragmentos).'),
  FILL('ai-trace', 'ping y traceroute', `El comando {{ping}} envía un ICMP Echo Request y espera un ICMP {{Echo Reply}} antes de que expire el tiempo de espera; sirve para conocer la {{alcanzabilidad}} de un host.<br>El comando {{traceroute}} (tracert en Windows) envía Echo Requests con TTL = 1, 2, 3, …: cada router donde el TTL llega a 0 responde con un ICMP {{Time Exceeded}}, hasta que el destino responde con un Echo Reply. Así se descubre el {{path}} hasta el destino.<br>En la salida "Respuesta desde 8.8.8.8: bytes=32 tiempo=4ms TTL=110", el TTL=110 es el del datagrama {{recibido}} (el Echo Reply).`,
    ['arp -a', 'nslookup', 'Echo Request', 'Destination Unreachable', 'enviado', 'Redirect'],
    ''),
  MULTI('ai-m-arp', 'ARP', '<p>¿Qué afirmaciones sobre ARP son correctas?</p>', [
    T('El ARP Request contiene la IP buscada y la IP y MAC del que pregunta.'),
    X('El ARP Reply se envía en broadcast para que todos actualicen su caché.', 'El Reply va en unicast al que preguntó.'),
    T('Si un host quiere enviar a una IP de otra red, hace ARP por la IP de su default gateway.'),
    X('Si un host quiere enviar a una IP de otra red, hace ARP por la IP del destino final.', 'La MAC del destino final no es alcanzable en su LAN: resuelve la MAC del next hop (gateway).'),
    T('Un Gratuitous ARP es un ARP por la propia IP, útil para anunciar un cambio de MAC.'),
    T('En ARP probing, un host verifica si alguien ya usa una IP antes de empezar a usarla.'),
    T('Proxy ARP: el ARP Request lo responde otro host (por ejemplo, un router) en nombre del destino.'),
    X('ARP se encapsula en IP con Protocol = 0x0806.', '0x0806 es un EtherType: ARP va directamente en la trama, no en IP.'),
    T('Para Ethernet e IPv4: Hardware Type 1, Hardware Address Length 6, Protocol Type 0x0800, Protocol Address Length 4.'),
    X('RARP es la versión actual de ARP para IPv6.', 'RARP (Reverse ARP) es obsoleto; IPv6 usa ICMPv6 (Neighbor Discovery).'),
    T('Las entradas estáticas en la ARP cache evitan consultas y pueden proteger contra respuestas falsificadas.'),
    X('El comando para ver la ARP cache es netstat -r.', 'Es arp -a; netstat -r muestra la tabla de ruteo.')
  ]),
  MULTI('ai-m-icmp', 'ICMP', '<p>¿Qué afirmaciones sobre ICMP son correctas?</p>', [
    T('Si un router descarta un datagrama porque el TTL llegó a 0, envía ICMP Time Exceeded (code 0) al origen.'),
    T('Si el reassembly timer vence en el destino, se envía ICMP Time Exceeded con code 1.'),
    X('Si se pierde un fragmento, ICMP pide su retransmisión.', 'ICMP no retransmite nada: informa el vencimiento del reassembly timer.'),
    T('El mensaje ICMP Destination Unreachable lo envía la entidad IP (host o router) que figura como IP origen del ICMP.'),
    X('ICMP reporta los errores al router anterior en el camino.', 'Sólo los reporta al host remitente del datagrama original.'),
    T('Code 4 de Destination Unreachable indica que hacía falta fragmentar y el datagrama tenía DF en 1.'),
    X('Echo Request es Type 0.', 'Echo Request es Type 8; Echo Reply es Type 0.'),
    T('Un router puede enviar ICMP Redirect para indicar a un host un mejor next hop.'),
    X('ICMP es un protocolo de transporte como UDP.', 'Es parte integral de IP (capa de interred), aunque se encapsule en un datagrama IP.'),
    T('traceroute usa el TTL para provocar mensajes Time Exceeded en cada router del camino.')
  ]),
  MATCH('ai-mt-icmp', 'Situación → mensaje ICMP', '', [
    P('El destino no matchea ninguna ruta del router', 'Destination Unreachable, Network Unreachable (3/0)'),
    P('El router no obtiene respuesta al ARP Request por el destino', 'Destination Unreachable, Host Unreachable (3/1)'),
    P('No hay proceso escuchando en el port UDP destino', 'Destination Unreachable, Port Unreachable (3/3)'),
    P('Hay que fragmentar pero DF = 1', 'Destination Unreachable, Fragmentation needed (3/4)'),
    P('El TTL llegó a 0 en un router', 'Time Exceeded, TTL expired in transit (11/0)'),
    P('Venció el reassembly timer en el destino', 'Time Exceeded, Fragment reassembly (11/1)'),
    P('ping a un host que está activo', 'Echo Request (8) y Echo Reply (0)')
  ]),
  S1('ai-s-dstmac', 'Trama del ARP Request', '<p>¿A qué MAC destino va dirigida la trama Ethernet que lleva un ARP Request?</p>', 'ff:ff:ff:ff:ff:ff', ['La MAC del host buscado', 'La MAC del default gateway', '00:00:00:00:00:00'], 'Se envía en broadcast porque todavía no se conoce la MAC buscada. El campo "Destination hardware address" del mensaje ARP sí va en 0.'),
  S1('ai-s-ttl', 'traceroute', '<p>Al hacer traceroute hacia un host a 4 saltos (3 routers en el medio), ¿qué recibe el origen ante el datagrama enviado con TTL = 2?</p>', 'ICMP Time Exceeded del segundo router', ['ICMP Echo Reply del destino', 'ICMP Destination Unreachable del segundo router', 'Nada, porque el datagrama se descarta en silencio'], 'El segundo router decrementa el TTL a 0, descarta y avisa con Time Exceeded (code 0).'),
  S1('ai-s-cache', 'ARP cache vacía', '<p>Un host quiere enviar un datagrama a un vecino de su misma LAN pero su ARP cache está vacía. ¿Qué pasa?</p>', 'Envía un ARP Request en broadcast y retiene el datagrama hasta recibir el Reply', ['Envía el datagrama en broadcast', 'Le pregunta al DNS la MAC del vecino', 'Descarta el datagrama y envía ICMP Host Unreachable'], 'Cuando llega el Reply, actualiza la caché y envía el datagrama en una trama unicast.')
]);

add('routing', [
  FILL('rp-est', 'Ruteo estático y dinámico', `En el ruteo {{estático}} las rutas se agregan, modifican o eliminan mediante comandos o archivos de configuración en cada host y router; conviene en topologías con {{pocas}} redes y sin {{redundancias}}.<br>En el ruteo {{dinámico}} las rutas las administran procesos que intercambian información mediante un {{protocolo de ruteo}}; conviene en topologías con muchas redes y con caminos redundantes.<br>Hay que distinguir el proceso de {{ruteo}} que hace la entidad IP con cada datagrama (consulta la tabla) del proceso de {{distribución de rutas}} que hace el protocolo de ruteo (llena la tabla).`,
    ['muchas', 'DHCP', 'flooding', 'ARP', 'colisiones'],
    'Un proceso de ruteo que sólo aprende rutas sin publicar (modo pasivo) es útil, por ejemplo, en un host que escucha RIP.'),
  FILL('rp-alg', 'Vector distancia y link state', `En el algoritmo {{vector distancia}} (Bellman-Ford), cada nodo calcula su distancia a los demás y envía su tabla a sus {{vecinos}}. No escala bien, los cambios se propagan nodo por nodo y sufre el problema de {{conteo a infinito}}, que se mitiga con unreachable, {{split horizon}} y {{poison reverse}}.<br>En el algoritmo {{link state}} (SPF), cada router conoce la topología y calcula el camino más corto con el algoritmo de {{Dijkstra}}.<br>Se llama tiempo de {{convergencia}} a lo que tarda la red en tener tablas consistentes tras un cambio. Los protocolos que admiten actualizaciones {{parciales}} envían sólo lo que cambió.`,
    ['Prim', 'flooding', 'STP', 'completas', 'todos los routers del mundo', 'TTL'],
    ''),
  FILL('rp-protos', 'RIP, OSPF, EIGRP y BGP', `Un {{sistema autónomo}} es un dominio de ruteo bajo una misma administración, identificado por un {{ASN}}. Los protocolos que intercambian rutas dentro de un AS son {{IGP}} y los que lo hacen entre AS son {{EGP}}.<br>{{RIP}} es vector distancia, usa la cantidad de saltos como métrica y se encapsula en UDP port {{520}}.<br>{{OSPF}} es link state, propuesto por el IETF, se encapsula en IP con protocol number {{89}} y permite multipath con paths de igual métrica. {{EIGRP}} es propietario de Cisco, usa el algoritmo {{DUAL}} y métricas combinadas. {{BGP}} es el protocolo exterior de Internet, se encapsula en TCP port {{179}} y usa el {{AS-PATH}}.`,
    ['53', '1918', 'STP', 'TTL', 'DHCP', 'Dijkstra'],
    'Tabla comparativa de la teórica: RIP IGP/VD; OSPF IGP/LS, abierto, multipath; EIGRP IGP/DUAL, propietario, multipath; BGP EGP, abierto.'),
  MULTI('rp-m', 'Protocolos de ruteo', '<p>¿Qué afirmaciones son correctas?</p>', [
    T('BGP es el único de RIP, OSPF, EIGRP y BGP que es un protocolo de ruteo externo.'),
    T('EIGRP es propietario de Cisco.'),
    X('OSPF se encapsula en UDP port 520.', 'Eso es RIP. OSPF va directo en IP con protocol number 89.'),
    T('BGP se encapsula en TCP port 179.'),
    T('OSPF y EIGRP admiten balanceo de carga (multipath).'),
    X('RIP usa el ancho de banda como métrica.', 'RIP usa saltos (hops).'),
    T('El conteo a infinito es un problema de los algoritmos vector distancia.'),
    X('El algoritmo de Dijkstra es el que usa RIP.', 'RIP usa Bellman-Ford; Dijkstra es el de link state (OSPF).'),
    T('EIGRP combina características de vector distancia y link state (DUAL).'),
    X('El ruteo estático es conveniente en topologías grandes y con muchos caminos redundantes.', 'Ahí conviene el dinámico, que reacciona solo ante fallas.'),
    T('Las métricas posibles incluyen hops, delay, bandwidth, load, cost y reliability.')
  ]),
  S1('rp-s-mitig', 'Mitigar el conteo a infinito', '<p>¿Qué técnica consiste en no anunciar una ruta por la misma interfaz por la que se la aprendió?</p>', 'Split horizon', ['Poison reverse', 'Triggered update', 'Sumarización'], 'Poison reverse sí la anuncia, pero con métrica infinita (unreachable).'),
  S1('rp-s-bgp', 'Entre sistemas autónomos', '<p>Dos ISPs con distinto ASN quieren intercambiar rutas. ¿Qué protocolo usan?</p>', 'BGP', ['OSPF', 'RIPv2', 'EIGRP'], 'Entre AS se usa un EGP; BGP4 reemplazó al antiguo EGP.'),
  S1('rp-s-conv', 'Convergencia', '<p>¿Qué desventaja de vector distancia se relaciona con que las actualizaciones viajan nodo por nodo?</p>', 'Convergencia lenta', ['Necesita conocer toda la topología', 'Usa mucha CPU para correr Dijkstra', 'No funciona sobre IP'], 'Link state converge más rápido a costa de más memoria y CPU.')
]);

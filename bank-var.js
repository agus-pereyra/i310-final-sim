"use strict";
/* Variantes EJERCICIO-FINAL de cada inciso del simulacro: otros textos sobre el mismo tema y
   consignas con datos aleatorios (GEN), para que no se pueda memorizar la resolución. */

const FXG = o => FX(Object.assign({ fillGen: true }, o || {}));
const FXGI = o => FXG(Object.assign({ imp: true }, o || {}));
const FX_INSTR = 'Complete el siguiente texto donde corresponda.';
const tab = (head, rows) => `<div class="tw"><table class="fxt"><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<th>${c}</th>`).join('')}</tr>`).join('')}</table></div>`;

/* ---------- Unidad 1 ---------- */

const PROTO_N = { ICMP: 1, TCP: 6, UDP: 17 };

add('ipv4', [
  FILL('fx-ip-fin2', 'Servicio que brinda IP', `IP brinda un servicio de entrega de datagramas {{no confiable^s}} y {{sin conexión^s}}, también llamado {{best effort}}: no garantiza que los datagramas lleguen, ni que lleguen en {{orden}}, ni que lleguen sin duplicados. Si la aplicación necesita confiabilidad, la agrega {{TCP}} en la capa de {{transporte}} de los hosts.<br>Cada datagrama se rutea de manera {{independiente}}, por lo que dos datagramas del mismo origen al mismo destino pueden seguir caminos distintos.<br>Los {{routers}} interconectan redes heterogéneas: reciben el datagrama encapsulado en una trama de capa {{2}}, lo desencapsulan, deciden el next hop con su {{tabla de ruteo|routing table}} y lo vuelven a encapsular en una trama de la red de salida, decrementando el {{time to live}}.<br>Los errores y el diagnóstico de IP se reportan con mensajes {{ICMP}}.`,
    ['confiable', 'orientado a conexión', 'UDP', 'switches', 'aplicación', 'forwarding table', '3', 'ARP'], 'IP no retransmite ni ordena: eso lo hace TCP en los extremos. Así los routers quedan simples.', FXI()),
  FILL('fx-ip-fin3', 'IP en la arquitectura TCP/IP', `En la arquitectura TCP/IP, IP es el protocolo de la capa de {{red}} (capa {{3}}) y es el que permite {{interconectar}} redes de distintas tecnologías: debajo de IP puede haber cualquier tecnología de capa 2 (Ethernet, WiFi, enlaces WAN), y arriba de IP están los protocolos de transporte {{TCP^t}} y {{UDP^t}}, además de {{ICMP}}.<br>El campo {{protocol}} del header indica a qué protocolo hay que entregar el payload en el host destino: {{6}} para TCP, {{17}} para UDP y {{1}} para ICMP.<br>En la trama Ethernet, el Ethertype {{0x0800}} indica que el payload es un datagrama IPv4.<br>Las direcciones IP identifican {{interfases}}, no hosts: un router tiene una dirección IP en cada una de sus interfases, y cada una pertenece a una {{red}} distinta.`,
    ['enlace', 'transporte', '2', '4', '8', '0x0806', '0x86DD', 'hosts', 'header length'], 'El campo protocol (8 bits) es el que permite demultiplexar en el host destino.', FXI()),

  FILL('fx-ip-hdr2', 'Uso de los campos del header IPv4', `Cuando un router recibe un datagrama, primero verifica el {{header checksum}}; si es incorrecto, lo descarta. Después decrementa el {{time to live}}: si llega a 0, descarta el datagrama y envía un ICMP {{Time Exceeded}} a la dirección del campo {{source ip address}}. Como el header cambió, debe recalcular el {{header checksum}}.<br>Para decidir el next hop, el router usa sólo el campo {{destination ip address}}.<br>Si el datagrama es más grande que el MTU de la interfase de salida y tiene {{don´t fragment}} en 1, el router lo descarta y envía un ICMP {{Destination Unreachable}} (fragmentation needed). Si no, lo fragmenta: todos los fragmentos conservan el mismo valor de {{identification}}.<br>En el host destino, el campo {{protocol}} indica a qué protocolo entregar el payload, y el campo {{header length}} indica dónde termina el header, que puede tener {{options}} de longitud variable.`,
    ['total length', 'type of service', 'fragment offset', 'Echo Reply', 'Redirect', 'flow label', 'hop limit', 'more fragments'], 'En cada salto cambian el TTL y el checksum; si el router fragmenta, también total length, flags y offset de cada fragmento.', FX()),
  GEN('fx-ip-hdr3', 'Lectura de un header IPv4', 2, () => {
    const ihl = U.pick([5, 5, 6]), hb = ihl * 4, len = U.int(6, 180) * 8 + hb, ttl = U.int(3, 128), proto = U.pick(['ICMP', 'TCP', 'UDP']);
    const kind = U.pick(['nofrag', 'first', 'middle', 'last']);
    const off = kind === 'nofrag' || kind === 'first' ? 0 : U.int(1, 400);
    const df = kind === 'nofrag' ? U.pick([0, 1]) : 0, mf = kind === 'first' || kind === 'middle' ? 1 : 0;
    const name = { nofrag: 'datagrama no fragmentado', first: 'primer fragmento', middle: 'fragmento intermedio', last: 'último fragmento' }[kind];
    const rows = [['Version', 4], ['Header length', ihl], ['Total length', len], ['Identification', U.int(1000, 60000)], ['Flags (DF, MF)', `${df}, ${mf}`], ['Fragment offset', off], ['Time to live', ttl], ['Protocol', PROTO_N[proto]]];
    return { type: 'fill', title: 'Lectura de un header IPv4', instr: FX_INSTR,
      text: `<p>Un router recibe un datagrama IPv4 con estos valores en su header:</p>${tab(['Campo', 'Valor'], rows)}El header mide {{${hb}}} bytes y el payload mide {{${len - hb}}} bytes.<br>El payload es un mensaje {{${proto}}}.<br>Se trata de un {{${name}}}${off ? `, y su primer byte de datos es el byte {{${off * 8}}} del payload del datagrama original` : ''}.<br>Si el router lo reenvía, el datagrama sale con time to live {{${ttl - 1}}} y con un {{header checksum}} recalculado.`,
      d: [String(hb + 4), String(len - 20 - 4), String(len), String(ttl + 1), String(off || 8), 'datagrama no fragmentado', 'primer fragmento', 'fragmento intermedio', 'último fragmento', 'ICMP', 'TCP', 'UDP', 'total length', 'identification'],
      exp: `Header = IHL × 4 = ${ihl} × 4 = ${hb} bytes; payload = ${len} − ${hb} = ${len - hb}. Protocol ${PROTO_N[proto]} = ${proto}. MF = ${mf} y offset = ${off}: ${name}.${off ? ` El offset se mide en unidades de 8 bytes: ${off} × 8 = ${off * 8}.` : ''} El TTL baja de ${ttl} a ${ttl - 1}.` };
  }, FXG()),

  FILL('fx-ip-addr2', 'Direcciones IPv4 especiales', `En cada red IP hay dos direcciones que no se asignan a interfases: la dirección de {{red}}, que tiene todos los bits de host en {{0}}, y la dirección de {{broadcast}}, que tiene todos los bits de host en {{1}}. Por eso una red con h bits de host admite 2^h − {{2}} hosts.<br>La dirección {{0.0.0.0}} con máscara /0 representa la ruta default, y la dirección 255.255.255.255 es el broadcast {{limitado}}, que no atraviesa routers.<br>Las direcciones 127.x.x.x son de {{loopback}}: el datagrama no sale del host.<br>Las direcciones {{privadas}} (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16) pueden repetirse en distintas organizaciones porque no se rutean en Internet; para salir a Internet se traducen con {{NAT}}.<br>La máscara /24 en DDN es {{255.255.255.0}}, y la /26 es {{255.255.255.192}}.`,
    ['multicast', 'públicas', '255.255.255.255', '255.255.255.128', '255.255.0.0', 'dirigido', '4'], 'Hosts = 2^h − 2. /26 deja 6 bits de host: 62 hosts.', FXI()),
  GEN('fx-ip-calc', 'Red, broadcast y hosts de una interfase', 2, () => {
    const n = U.int(19, 28);
    const base = U.pick([NET.toN('10.0.0.0') + U.int(0, 0xffffff), NET.toN('172.16.0.0') + U.int(0, 0xfffff), NET.toN('192.168.0.0') + U.int(0, 0xffff)]) >>> 0;
    const net = NET.net(base, n), bc = NET.bc(base, n);
    let ip = (net + U.int(1, Math.min(bc - net - 1, 4000))) >>> 0;
    const S = NET.toS, hosts = 2 ** (32 - n) - 2, size = 2 ** (32 - n);
    return { type: 'fill', title: 'Red, broadcast y hosts de una interfase', instr: FX_INSTR,
      text: `Una interfase tiene la dirección <b>${S(ip)}/${n}</b>.<br>La máscara en notación DDN es {{${S(NET.mask(n))}}}. La dirección de la red es {{${S(net)}}} y la de broadcast es {{${S(bc)}}}.<br>El primer host utilizable es {{${S(net + 1)}}} y el último es {{${S(bc - 1)}}}, así que la red admite {{${hosts}}} hosts.<br>Si esta red se divide en 4 subredes de igual tamaño (FLSM), la máscara de cada subred es /{{${n + 2}}} y cada una admite {{${2 ** (30 - n) - 2}}} hosts.`,
      d: [S(NET.mask(n + 1)), S(NET.mask(n - 1)), S((net + size) >>> 0), S((net - 1) >>> 0), S(bc - 2), S(net + 2), String(hosts + 2), String(2 ** (30 - n)), String(n + 1), String(n + 4)],
      exp: `Red = IP AND máscara = ${S(net)}. Broadcast = red con los ${32 - n} bits de host en 1 = ${S(bc)}. Hosts = 2^${32 - n} − 2 = ${hosts}. Con 4 subredes se toman 2 bits más: /${n + 2}, con 2^${30 - n} − 2 = ${2 ** (30 - n) - 2} hosts cada una.` };
  }, FXG()),

  FILL('fx-ip-fwd', 'Envío de un datagrama: host y routers', `Cuando un host quiere enviar un datagrama, busca en su {{tabla de ruteo|routing table}} las rutas que matchean con la dirección {{destino}} y elige la de máscara más {{larga}}.<br>Si el destino está en su misma red, la ruta que matchea es una ruta {{directa}} (métrica 0): el host resuelve con {{ARP}} la MAC del propio {{host destino}} y le envía la trama directamente.<br>Si el destino está en otra red, normalmente matchea la ruta {{default}}, cuyo next hop es el default gateway: el host resuelve con ARP la MAC del {{router}} y le envía la trama. La dirección IP destino del datagrama {{no cambia}}, pero la MAC destino de la trama es la del router.<br>En cada salto, el router recibe la trama, desencapsula el datagrama, decrementa el {{time to live}} y repite el mismo algoritmo con su propia tabla. Si ninguna ruta matchea, el datagrama se descarta y se envía un ICMP {{Destination Unreachable}}.`,
    ['corta', 'indirecta', 'DNS', 'host origen', 'cambia', 'Time Exceeded', 'source address', 'Redirect'], 'Las direcciones IP origen y destino se mantienen de extremo a extremo (sin NAT); las MAC cambian en cada salto.', FXI()),
  GEN('fx-ip-lpm', 'Selección de ruta en una tabla CIDR', 3, () => {
    const a = U.int(1, 250), b = U.int(1, 250), c = U.int(1, 250), [d1, d2, d3, d4] = U.shuffle(['R1', 'R2', 'R3', 'R4']);
    const routes = [
      [`10.${a}.0.0`, 16, d1, 'eth1', 2], [`10.${a}.${b}.0`, 24, d2, 'eth1', 3], [`10.${a}.${b}.128`, 25, d3, 'eth2', 1],
      [`192.168.${c}.0`, 24, 'directo', 'eth0', 0], ['0.0.0.0', 0, d4, 'eth3', 1]];
    const look = ip => { const v = NET.toN(ip); return routes.filter(r => NET.net(v, r[1]) === NET.toN(r[0])).sort((x, y) => y[1] - x[1] || x[4] - y[4])[0]; };
    const dsts = U.shuffle([`10.${a}.${b}.${U.int(129, 254)}`, `10.${a}.${b}.${U.int(1, 126)}`, `10.${a}.${(b + U.int(1, 4)) % 251}.${U.int(1, 254)}`, `192.168.${c}.${U.int(1, 254)}`, `172.${U.int(16, 31)}.${U.int(0, 255)}.${U.int(1, 254)}`]).slice(0, 4);
    const rows = U.shuffle(routes).map(r => [`${r[0]}`, `/${r[1]}`, r[2], r[3], r[4]]);
    return { type: 'fill', title: 'Selección de ruta en una tabla CIDR', instr: FX_INSTR,
      text: `<p>Un router tiene la siguiente tabla de ruteo:</p>${tab(['Route destination', 'Route mask', 'Next hop', 'Interfase', 'Métrica'], rows)}${dsts.map(ip => { const r = look(ip); return `Un datagrama con destino <b>${ip}</b> matchea como ruta más larga la de máscara /{{${r[1]}}} y se reenvía al next hop {{${r[2]}}} por la interfase {{${r[3]}}}.`; }).join('<br>')}`,
      d: ['8', '32', 'descartado'],
      exp: dsts.map(ip => { const r = look(ip); return `${ip}: matchea ${r[0]}/${r[1]} (la más larga) → ${r[2]} por ${r[3]}.`; }).join(' ') + ' La ruta default 0.0.0.0/0 matchea con cualquier destino, pero es la más corta.' };
  }, FXGI()),

  GEN('fx-ip-fragcalc', 'Cálculo de fragmentos', 2, () => {
    let mtu, data, max, nf;
    do {
      mtu = U.pick([576, 620, 800, 1006, 1280, 1500]);
      data = U.int(60, 500) * 8 + U.pick([0, 0, 4]);
      max = Math.floor((mtu - 20) / 8) * 8; nf = Math.ceil(data / max);
    } while (nf < 2 || nf > 5);
    const last = data - (nf - 1) * max;
    return { type: 'fill', title: 'Cálculo de fragmentos', instr: FX_INSTR,
      text: `Un datagrama IPv4 sin options, con total length <b>${data + 20}</b> bytes y don´t fragment en 0, debe atravesar un enlace con MTU de <b>${mtu}</b> bytes.<br>Cada fragmento puede llevar como máximo {{${max}}} bytes de datos, ya que el header ocupa {{20}} bytes y la cantidad de datos de cada fragmento (salvo el último) debe ser múltiplo de {{8}}. Por lo tanto, se generan {{${nf}}} fragmentos.<br>El primer fragmento tiene fragment offset {{0}} y more fragments en {{1}}. El segundo fragmento tiene fragment offset {{${max / 8}}}.<br>El último fragmento tiene total length {{${last + 20}}}, fragment offset {{${(nf - 1) * max / 8}}} y more fragments en {{0}}.<br>Todos los fragmentos llevan el mismo valor de {{identification}}, y se reensamblan en el {{host destino}}.`,
      d: [String(mtu - 20), String(max + 8), String(nf + 1), String(max), String(last), String((nf - 1) * max), '16', 'router', 'time to live'],
      exp: `Datos = ${data + 20} − 20 = ${data} bytes. Máximo por fragmento = ⌊(${mtu} − 20) / 8⌋ × 8 = ${max}. Fragmentos = ⌈${data} / ${max}⌉ = ${nf}. El offset se mide en unidades de 8 bytes: el segundo empieza en ${max} / 8 = ${max / 8}; el último lleva ${last} bytes de datos (total length ${last + 20}) y offset ${(nf - 1) * max} / 8 = ${(nf - 1) * max / 8}.` };
  }, FXG())
]);

add('nat6', [
  FILL('fx-v6-addr', 'Direcciones IPv6', `Las direcciones IPv6 tienen {{128}} bits y se escriben en {{hexadecimal}} {{colon}} notation: {{8}} grupos de {{16}} bits separados por dos puntos. Para abreviarlas se pueden omitir los {{ceros}} a la izquierda de cada grupo, y una sola vez se puede reemplazar una secuencia de grupos en cero por {{::}}. Por ejemplo, 2001:0db8:0000:0000:0000:0000:0000:0001 se abrevia 2001:db8::1.<br>La dirección de loopback es {{::1}}. Las direcciones {{link-local}} (fe80::/10) sólo son válidas dentro del enlace, y en IPv6 no existe el {{broadcast}}: se usa {{multicast}}.<br>Normalmente una red IPv6 usa un prefijo /{{64}}, y los 64 bits restantes identifican la interfase.<br>En IPv6, ARP es reemplazado por el protocolo Neighbor Discovery, que usa mensajes {{ICMPv6}}.`,
    ['32', '4', 'dot', 'decimal', 'unos', 'anycast', '48', '127.0.0.1', 'ARP'], 'El "::" puede aparecer una sola vez; si no, la dirección sería ambigua.', FXI()),
  FILL('fx-v6-nat', 'NAT y NAPT', `{{NAT}} (Network Address Translation) permite que los hosts de una red con direcciones {{privadas}} accedan a Internet: el router NAT reemplaza la dirección IP {{origen}} de los datagramas salientes por una dirección {{pública}}, y en las respuestas reemplaza la dirección IP {{destino}} por la privada original, usando una {{tabla de traducción}}.<br>Con {{NAPT}} también se traducen los números de {{port}} de TCP y UDP, por lo que muchos hosts pueden compartir una única dirección pública.<br>Un host de Internet no puede iniciar una conexión hacia un host privado, a menos que se configure un {{port forwarding}} en el router.<br>Como el router modifica el header IP, debe recalcular el {{header checksum}} (y también el checksum de TCP o UDP). NAT rompe el principio de conectividad {{extremo a extremo}}, y es una de las razones para migrar a {{IPv6}}.`,
    ['MAC address', 'routing table', 'time to live', 'DHCP', 'hop limit', 'IPv4', 'ARP cache', 'protocol'], 'NAT es un paliativo para la escasez de direcciones IPv4; con IPv6 cada host puede tener una dirección pública.', FXI())
]);

/* ---------- Unidad 2 ---------- */

const ICMP_T = [['0', 'Echo Reply', 'consulta'], ['3', 'Destination Unreachable', 'error'], ['5', 'Redirect', 'error'], ['8', 'Echo Request', 'consulta'], ['11', 'Time Exceeded', 'error'], ['12', 'Parameter Problem', 'error']];
add('arpicmp', [
  FILL('fx-arp2', 'Resolución ARP paso a paso', `El host A quiere enviar un datagrama al host B, que está en su misma LAN. Primero busca la IP de B en su {{ARP cache}}. Si no la encuentra, envía un {{ARP Request}} con MAC destino {{ff:ff:ff:ff:ff:ff}}, que incluye su propia IP y MAC y la {{IP address}} buscada.<br>Todas las estaciones de la LAN reciben la trama, pero sólo B responde. Antes de responder, B {{guarda}} en su ARP cache la IP y la MAC de A, porque es muy probable que tenga que contestarle.<br>B envía un {{ARP Reply}} en {{unicast}} directamente a la MAC de A, con su propia MAC. A guarda la asociación en su cache y recién entonces envía el datagrama, en una trama con la MAC destino de {{B}}.<br>Las entradas de la cache {{expiran}} después de un tiempo, para adaptarse a cambios en la LAN. Los mensajes ARP no atraviesan {{routers}}, porque no van dentro de un datagrama IP.`,
    ['broadcast', 'multicast', '00:00:00:00:00:00', 'switches', 'descarta', 'DNS', 'A', 'routing table'], 'Si B estuviera en otra red, A preguntaría por la IP de su default gateway.', FXI()),
  FILL('fx-arp3', 'Mensaje ARP y casos especiales', `El mensaje ARP tiene, entre otros, el campo {{operation}}, que vale {{1}} en un request y {{2}} en un reply, y los campos de dirección del emisor (sender MAC y sender IP) y del {{target}} (target MAC y target IP). En un ARP Request, la target MAC va en {{0}}, porque es justamente lo que se quiere averiguar.<br>Un {{gratuitous ARP}} es un ARP Request en el que un host pregunta por su propia IP: sirve para detectar direcciones IP {{duplicadas}} y para que las demás estaciones actualicen sus caches.<br>En un {{proxy ARP}}, un router responde un ARP Request con su propia MAC en nombre de un host de otra red.<br>El mensaje ARP va directamente en una trama de capa 2 con Ethertype {{0x0806}}. Para ver la ARP cache de un host se usa el comando {{arp -a}}.`,
    ['3', '4', 'ff', 'RARP', 'ping', 'netstat', '0x0800', 'source'], '', FXI()),
  FILL('fx-icmp2', 'ping y traceroute', `El comando {{ping}} verifica la conectividad con un host enviando mensajes ICMP {{Echo Request}}; el destino responde con un {{Echo Reply}}. Para cada respuesta, ping informa el {{RTT}} (round trip time) y el {{TTL}} del datagrama recibido.<br>El comando {{traceroute}} descubre los routers del camino enviando datagramas con TTL = 1, 2, 3… El router que recibe el datagrama con TTL = 1 lo descarta y responde con un ICMP {{Time Exceeded}}, revelando así su dirección. Cuando el datagrama llega al destino, este responde con un ICMP {{Port Unreachable}} (si se usaron datagramas {{UDP}} a un port alto) o con un {{Echo Reply}} (si se usaron Echo Request).<br>Si un router no tiene ruta para el destino, el ping recibe un ICMP {{Destination Unreachable}}. Si no llega ninguna respuesta, ping informa un {{timeout}}.`,
    ['nslookup', 'arp -a', 'TCP', 'Redirect', 'Source Quench', 'MTU', 'Host Unreachable', 'hop limit'], 'Port Unreachable es un Destination Unreachable con code 3.', FX()),
  GEN('fx-icmp3', 'Tabla de mensajes ICMP', 2, () => {
    const rows = U.shuffle(ICMP_T).slice(0, 5).map(([t, n, k]) => {
      const showType = Math.random() < 0.5;
      return [showType ? t : `{{${t}}}`, showType ? `{{${n}}}` : n, `{{${k}}}`];
    });
    return { type: 'fill', title: 'Tabla de mensajes ICMP', instr: FX_TAB,
      text: `<p>Complete el type, el nombre y la clase (error o consulta) de cada mensaje ICMP:</p>${tab(['Type', 'Mensaje', 'Clase'], rows.map(r => [r[0], r[1], r[2]]))}`,
      d: ['1', '4', '13', 'Source Quench', 'Router Advertisement', 'Port Unreachable', 'aviso'],
      exp: 'Consultas: Echo Request (8) y Echo Reply (0). Errores: Destination Unreachable (3), Redirect (5), Time Exceeded (11), Parameter Problem (12). Nunca se genera un error ICMP por otro error ICMP.' };
  }, FXG())
]);

/* ---------- Unidad 3 ---------- */

const RP_COLS = {
  'IGP o EGP': { RIPv2: 'IGP', OSPF: 'IGP', EIGRP: 'IGP', BGP: 'EGP' },
  'VD o LS': { RIPv2: 'VD', OSPF: 'LS', EIGRP: 'Dual|VD', BGP: 'VD' },
  'Mask': { RIPv2: 'Mask', OSPF: 'Mask', EIGRP: 'Mask', BGP: 'Mask' },
  'Standard': { RIPv2: 'Open', OSPF: 'Open', EIGRP: 'Prop', BGP: 'Open' },
  'Multipath': { RIPv2: 'NO Multipath', OSPF: 'Multipath', EIGRP: 'Multipath', BGP: 'NO Multipath' },
  'Algoritmo': { RIPv2: 'Bellman-Ford', OSPF: 'Dijkstra', EIGRP: 'DUAL', BGP: 'path vector' },
  'Métrica': { RIPv2: 'hops', OSPF: 'costo', EIGRP: 'bandwidth y delay', BGP: 'AS-PATH y políticas' },
  'Encapsulado en': { RIPv2: 'UDP 520', OSPF: 'IP 89', EIGRP: 'IP 88', BGP: 'TCP 179' }
};
add('routing', [
  GEN('fx-rp-tabla2', 'Tabla comparativa de routing protocols', 2, () => {
    const extra = ['Algoritmo', 'Métrica', 'Encapsulado en'], base = ['IGP o EGP', 'VD o LS', 'Mask', 'Standard', 'Multipath'];
    const cols = [...U.shuffle(extra).slice(0, U.int(2, 3)), ...U.shuffle(base)].slice(0, 4);
    const protos = ['RIPv2', 'OSPF', 'EIGRP', 'BGP'];
    return { type: 'fill', title: 'Tabla comparativa de routing protocols', instr: FX_TAB,
      text: `<p>Complete la siguiente tabla comparativa de routing protocols:</p>${tab(['', ...cols], protos.map(p => [p, ...cols.map(c => `{{${RP_COLS[c][p]}}}`)]))}`,
      d: ['UDP 179', 'TCP 520', 'Prim', 'Kruskal', 'delay', 'NO Mask', 'LS', 'EGP', 'Prop', 'Open', 'IGP'],
      exp: 'RIP: vector distancia (Bellman-Ford), métrica hops, UDP 520. OSPF: link state (Dijkstra), métrica costo, IP protocol 89, multipath. EIGRP: DUAL, métrica compuesta de bandwidth y delay, IP protocol 88, propietario, multipath. BGP: EGP path vector, elige por AS-PATH y políticas, TCP 179.' };
  }, FXGI()),
  FILL('fx-rp-rip', 'RIP', `{{RIP}} es un protocolo de ruteo {{vector distancia}} que usa como métrica la cantidad de {{hops}}. El máximo es {{15}} hops: una métrica de {{16}} significa distancia infinita, o sea red inalcanzable, lo que limita el tamaño de las redes donde se puede usar.<br>Cada router envía su tabla completa a sus vecinos cada {{30}} segundos, en datagramas {{UDP}} al port {{520}}.<br>Para evitar loops y el {{conteo a infinito}} se usan {{split horizon}} (no anunciar una ruta por la interfase por la que se aprendió), {{poison reverse}} (anunciarla por esa interfase con métrica 16) y {{triggered updates}} (enviar la actualización apenas cambia una ruta, sin esperar el período).<br>Como converge {{lentamente}}, RIP sólo se usa en redes chicas.`,
    ['link state', 'Dijkstra', 'costo', 'TCP', '179', '89', '255', '60', 'rápidamente'], '', FX()),
  FILL('fx-rp-ospf', 'OSPF', `{{OSPF}} es un protocolo de ruteo {{link state}}: cada router describe el estado de sus enlaces en mensajes {{LSA}} que se distribuyen por {{flooding}} a todos los routers del área. Así todos arman la misma base de datos de la topología (LSDB), y cada uno calcula el árbol de caminos más cortos con el algoritmo de {{Dijkstra}} (SPF).<br>La métrica es el {{costo}} de cada enlace, que por defecto depende de su {{bandwidth}}.<br>Los routers descubren a sus vecinos con mensajes {{Hello}}. Para escalar, la red se divide en {{áreas}}, todas conectadas al área {{0}} o backbone.<br>OSPF converge más {{rápido}} que RIP, soporta VLSM y {{multipath}} con caminos de igual costo, y se encapsula directamente en IP con protocol number {{89}}.`,
    ['vector distancia', 'Bellman-Ford', 'hops', '520', 'UDP', 'lento', '179', 'DUAL'], '', FX()),
  FILL('fx-rp-bgp', 'Sistemas autónomos y BGP', `Internet está formada por miles de {{sistemas autónomos}}, cada uno identificado por un {{ASN}}. Entre ellos se usa {{BGP}}, el protocolo {{EGP}} de Internet.<br>BGP es un protocolo {{path vector}}: cada ruta anunciada incluye el atributo {{AS-PATH}}, la lista de AS que atraviesa, lo que permite detectar {{loops}}: un router descarta una ruta que ya contiene su propio AS.<br>La elección de rutas en BGP no se basa sólo en una métrica sino en {{políticas}} definidas por cada AS, que reflejan acuerdos comerciales.<br>BGP se transporta sobre {{TCP}}, port {{179}}, por lo que la confiabilidad la provee la capa de transporte. Las sesiones entre routers de distintos AS se llaman {{eBGP}}, y las sesiones dentro de un mismo AS, {{iBGP}}.`,
    ['IGP', 'link state', 'UDP', '520', 'Dijkstra', 'hops', 'OSPF', '89'], '', FX())
]);

/* ---------- Unidad 4 ---------- */

add('ether', [
  FILL('fx-eth2', 'Direcciones MAC y medio compartido', `Las direcciones MAC tienen {{48}} bits y se escriben como 6 bytes en {{hexadecimal}}, por ejemplo 00:1a:2b:3c:4d:5e. Los primeros {{24}} bits son el {{OUI}}, que identifica al fabricante, y el resto lo asigna el fabricante a cada placa.<br>Si el bit menos significativo del primer byte vale 1, la dirección es {{multicast}}; la dirección con todos los bits en 1, ff:ff:ff:ff:ff:ff, es la de {{broadcast}}.<br>Una placa de red acepta las tramas dirigidas a su propia MAC, las de broadcast y las de los grupos multicast a los que pertenece; el resto las descarta, salvo que esté en modo {{promiscuo}}.<br>En Ethernet {{half duplex}} las estaciones comparten el medio y usan CSMA/CD; en {{full duplex}}, con un switch y un enlace punto a punto, no hay colisiones y no se usa CSMA/CD.<br>Con un {{hub}} la topología física es de estrella, pero la lógica es de {{bus}}: todas las estaciones están en el mismo dominio de {{colisión}}.`,
    ['32', '16', 'decimal', 'unicast', 'anycast', 'router', 'anillo', 'MTU'], '', FXI()),
  FILL('fx-eth3', 'CSMA/CD en detalle', `En {{CSMA/CD}}, una estación que quiere transmitir primero escucha el medio ({{Carrier Sense}}). Si está libre, transmite; si está ocupado, espera a que se libere.<br>Mientras transmite, sigue escuchando para detectar colisiones ({{Collision Detection}}). Si detecta una colisión, deja de transmitir los datos y envía una señal de {{jam}} para asegurarse de que todas las estaciones se enteren.<br>Después de la n-ésima colisión, espera un número aleatorio de slot times entre 0 y 2^k − 1, con k = mín(n, {{10}}): es el algoritmo de {{back-off}} exponencial binario. Tras {{16}} intentos fallidos, descarta la trama.<br>El slot time es de {{512}} bit times, el tiempo de transmitir una trama mínima de {{64}} bytes: la estación tiene que seguir transmitiendo cuando le llega la colisión desde el extremo más lejano, por eso la trama mínima limita el {{diámetro}} máximo del dominio de colisión.<br>Una colisión detectada después de los primeros 64 bytes se llama colisión {{tardía}} e indica un problema en la red.`,
    ['CSMA/CA', 'ACK', 'RTS', '1500', '46', '32', '8', 'temprana'], '', FXI())
]);

const SW_HOSTS = { A: 1, B: 1, C: 2, D: 3, E: 4 };
add('switch', [
  FILL('fx-sw2', 'Forwarding table del switch', `La {{forwarding table}} de un switch asocia cada MAC address con el {{port}} por el que se la puede alcanzar. Se completa en forma automática con el proceso de {{learning}}, mirando la MAC {{origen}} de cada trama recibida.<br>Cada entrada tiene un tiempo de vida ({{aging}}): si no se vuelve a ver una trama de esa MAC, la entrada se borra. Así el switch se adapta cuando un host se mueve a otro port.<br>Cuando llega una trama, el switch busca su MAC {{destino}} en la tabla. Si no la encuentra, o si es broadcast, hace {{flooding}}. Si la encuentra en el mismo port por el que llegó la trama, hace {{filtering}}: la descarta. Si la encuentra en otro port, la reenvía sólo por ese port ({{forwarding}}).<br>Como los switches son {{transparentes}}, los hosts no necesitan configurar nada para usarlos.`,
    ['routing table', 'ARP cache', 'IP address', 'TTL', 'routing', 'broadcast', 'hold down'], '', FX()),
  GEN('fx-sw-sim', 'Simulación de un switch', 3, () => {
    let frames, acts;
    for (let tries = 0; tries < 300; tries++) {
      const tbl = {}; frames = []; acts = [];
      for (let i = 0; i < 5; i++) {
        const s = U.pick(Object.keys(SW_HOSTS)), dst = Math.random() < 0.2 ? 'broadcast' : U.pick(Object.keys(SW_HOSTS).filter(h => h !== s));
        const pin = SW_HOSTS[s]; tbl[s] = pin;
        let act, out;
        if (dst === 'broadcast' || !(dst in tbl)) { act = 'flooding'; out = `todos menos el ${pin}`; }
        else if (tbl[dst] === pin) { act = 'filtering'; out = 'ninguno'; }
        else { act = 'forwarding'; out = String(tbl[dst]); }
        frames.push([s, dst]); acts.push([act, out]);
      }
      const kinds = new Set(acts.map(a => a[0]));
      if (kinds.size === 3) break;
    }
    const learned = new Set(frames.map(f => f[0])).size;
    return { type: 'fill', title: 'Simulación de un switch', instr: FX_INSTR,
      text: `<p>Un switch de 4 ports tiene la forwarding table vacía. En el port 1 hay un hub con los hosts A y B; en el port 2 está C, en el port 3 está D y en el port 4 está E. Se transmiten, en orden, las siguientes tramas. Indique qué hace el switch con cada una y por qué port(s) la reenvía.</p>${tab(['Trama', 'Acción del switch', 'Sale por el port'], frames.map(([s, d], i) => [`${i + 1}. ${s} → ${d}`, `{{${acts[i][0]}}}`, `{{${acts[i][1]}}}`]))}Al final, la forwarding table tiene {{${learned}}} entradas.`,
      d: ['learning', 'routing', '1', '2', '3', '4', 'todos menos el 1', 'todos menos el 2', 'todos menos el 3', 'todos menos el 4', 'ninguno', '5', '0'],
      exp: 'El switch aprende la MAC origen de cada trama en el port por el que llegó. Destino broadcast o desconocido: flooding por todos los ports menos el de llegada. Destino conocido en el mismo port de llegada (A y B comparten el hub del port 1): filtering, se descarta. Destino conocido en otro port: forwarding sólo por ese port.' };
  }, FXG())
]);

add('wifi', [
  FILL('fx-wf-dg2', 'Asociación a un AP (diagrama)', `<p>Una station se conecta a un AP usando active scanning. Indicar el tipo/subtipo de cada trama, sin mostrar los ACK.</p>` + FX_LAD([
      ['', '>', 'tipo {{Management^m1}} / subtipo {{Probe Request}}', ''],
      ['', '<', 'tipo {{Management^m2}} / subtipo {{Probe Response}}', ''],
      ['', '>', 'tipo {{Management^m3}} / subtipo {{Authentication^a1}}', ''],
      ['', '<', 'tipo {{Management^m4}} / subtipo {{Authentication^a2}}', ''],
      ['', '>', 'tipo {{Management^m5}} / subtipo {{Association Request}}', ''],
      ['', '<', 'tipo {{Management^m6}} / subtipo {{Association Response}}', '']]),
    ['Control', 'Data', 'Beacon', 'RTS', 'CTS', 'ACK', 'Deauthentication', 'Reassociation Request'], 'Con passive scanning la station espera los Beacon que el AP envía periódicamente, en lugar de enviar Probe Request. Todas estas tramas son de tipo Management.', FXI({ instr: FX_DG })),
  FILL('fx-wf-dg3', 'Intercambio de datos sin RTS/CTS (diagrama)', `<p>La station envía una trama de datos al AP y luego el AP le envía una trama de datos a la station, sin usar RTS/CTS. Indicar el tipo/subtipo de cada trama y los intervalos entre tramas.</p>` + FX_LAD([
      ['{{DIFS::El medio debe estar libre un DIFS (más el back-off) antes de transmitir datos}}', '>', 'tipo {{Data^d1}} / subtipo {{Data^d2}}', ''],
      ['{{SIFS::El ACK se envía tras un SIFS: tiene prioridad sobre cualquier otra trama}}', '<', 'tipo {{Control^c1}} / subtipo {{ACK^k1}}', ''],
      ['{{DIFS}} + back-off', '<', 'tipo {{Data^d3}} / subtipo {{Data^d4}}', ''],
      ['{{SIFS}}', '>', 'tipo {{Control^c2}} / subtipo {{ACK^k2}}', '']]),
    ['Management', 'RTS', 'CTS', 'Beacon', 'PIFS', 'NAV', 'Jam'], 'Cada trama de datos unicast se confirma con un ACK tras un SIFS. Para la trama siguiente vuelve a esperarse un DIFS más el back-off aleatorio.', FXI({ instr: FX_DG })),
  FILL('fx-wf-tx2', 'Direcciones y campos de la trama 802.11', `La trama 802.11 tiene hasta {{4}} campos de dirección, porque además del origen y el destino puede hacer falta identificar al AP. Los bits {{To DS^b}} y {{From DS^b}} del Frame Control indican cómo interpretarlos.<br>Cuando una station envía una trama a un host de la red cableada, la trama lleva To DS = {{1}} y From DS = {{0}}: Address 1 es el {{BSSID}} (el AP que la recibe), Address 2 es la MAC {{origen}} y Address 3 es la MAC {{destino}}.<br>El campo Duration permite a las demás stations actualizar su {{NAV}} (Network Allocation Vector), el tiempo durante el cual deben diferir su acceso aunque no escuchen la transmisión: es el carrier sense {{virtual}}.<br>A diferencia de Ethernet, en WiFi cada trama de datos unicast debe ser confirmada con un {{ACK}}; si no llega, la trama se {{retransmite}}.`,
    ['2', '3', 'SSID', 'físico', 'CTS', 'descarta', 'DIFS', 'ESS'], 'Cuando el AP reenvía a una station una trama que vino de la red cableada, lleva To DS = 0 y From DS = 1.', FX())
]);

/* ---------- Unidad 5 ---------- */

add('stp', [
  FILL('fx-stp2', 'Estados de los ports y timers de STP', `Un port STP puede estar en estado {{blocking}} (no reenvía tramas ni aprende MACs, sólo escucha BPDUs), {{listening}} (participa de la elección, pero todavía no aprende), {{learning}} (aprende MACs, pero no reenvía tramas) o {{forwarding}} (reenvía tramas). Un port apagado administrativamente está {{disabled}}.<br>El root bridge envía BPDUs cada {{2}} segundos (hello time). Si un switch deja de recibir BPDUs durante el max age de {{20}} segundos, considera que la topología cambió.<br>Para pasar de blocking a forwarding, un port pasa por listening y learning, cada uno durante el forward delay de {{15}} segundos: por eso STP puede tardar entre 30 y 50 segundos en converger. Los estados intermedios existen para evitar {{loops}} temporales mientras la topología converge.`,
    ['discarding', 'root', '30', '10', '5', 'designated', 'flooding'], '', FXI()),
  GEN('fx-stp-sim', 'Root bridge, root ports y ports bloqueados', 3, () => {
    const mac = U.shuffle([...Array(200).keys()].map(i => i + 16)).slice(0, 4);
    const sw = ['S1', 'S2', 'S3', 'S4'].map((n, i) => ({ n, pr: U.pick([4096, 32768, 32768, 32768, 32768]), mac: mac[i] }));
    const bid = s => s.pr * 256 + s.mac, by = n => sw.find(s => s.n === n);
    const pairs = [['S1', 'S2'], ['S2', 'S3'], ['S3', 'S4'], ['S4', 'S1']].concat(Math.random() < 0.6 ? [U.pick([['S1', 'S3'], ['S2', 'S4']])] : []);
    const pc = {};
    const links = pairs.map(([a, b]) => { pc[a] = (pc[a] || 0) + 1; pc[b] = (pc[b] || 0) + 1; return { a, b, pa: `${a}/p${pc[a]}`, pb: `${b}/p${pc[b]}`, c: U.pick([4, 19, 19]) }; });
    const root = sw.reduce((x, y) => bid(y) < bid(x) ? y : x).n;
    const cost = { [root]: 0 }, left = new Set(sw.map(s => s.n).filter(n => n !== root));
    while (left.size) {
      let best = null;
      for (const l of links) for (const [u, v] of [[l.a, l.b], [l.b, l.a]]) if (u in cost && left.has(v)) { const c = cost[u] + l.c; if (!best || c < best[1]) best = [v, c]; }
      cost[best[0]] = best[1]; left.delete(best[0]);
    }
    const ports = [];
    links.forEach(l => { ports.push({ sw: l.a, p: l.pa, nb: l.b, l }); ports.push({ sw: l.b, p: l.pb, nb: l.a, l }); });
    const rp = {};
    sw.filter(s => s.n !== root).forEach(s => {
      const cands = ports.filter(x => x.sw === s.n).map(x => ({ x, k: [cost[x.nb] + x.l.c, bid(by(x.nb)), x.l.a === x.nb ? x.l.pa : x.l.pb] }));
      cands.sort((u, v) => u.k[0] - v.k[0] || u.k[1] - v.k[1] || U.cmp(u.k[2], v.k[2]));
      rp[s.n] = cands[0].x.p;
    });
    const desig = new Set(links.map(l => {
      const ka = [cost[l.a], bid(by(l.a)), l.pa], kb = [cost[l.b], bid(by(l.b)), l.pb];
      return (ka[0] - kb[0] || ka[1] - kb[1] || U.cmp(ka[2], kb[2])) < 0 ? l.pa : l.pb;
    }));
    const blocked = ports.map(x => x.p).filter(p => !desig.has(p) && !Object.values(rp).includes(p));
    const nonRoot = sw.filter(s => s.n !== root);
    const hx = v => v.toString(16).padStart(2, '0');
    return { type: 'fill', title: 'Root bridge, root ports y ports bloqueados', instr: FX_INSTR,
      text: `<p>Cuatro switches corren STP. Sus prioridades y MAC addresses son:</p>${tab(['Switch', 'Prioridad', 'MAC address'], sw.map(s => [s.n, s.pr, `00:00:0c:00:00:${hx(s.mac)}`]))}<p>Y están conectados así (Sx/py es el port y del switch Sx):</p>${tab(['Enlace', 'Costo'], links.map(l => [`${l.pa} — ${l.pb}`, l.c]))}El root bridge es {{${root}}}, porque tiene el menor {{Bridge ID}}.<br>${nonRoot.map(s => `El root port de ${s.n} es {{${rp[s.n]}}}, con root path cost {{${cost[s.n]}}}.`).join('<br>')}<br>Los ports que quedan en blocking son: ${blocked.map(p => `{{${p}^bl}}`).join(', ')}.`,
      d: ports.map(x => x.p).concat(['MAC address', 'prioridad', '0', '8', '23', '38', 'S1', 'S2', 'S3', 'S4']),
      exp: `Root: ${root} (menor prioridad y, a igual prioridad, menor MAC). Root path cost: ${nonRoot.map(s => `${s.n} = ${cost[s.n]}`).join(', ')}. Cada switch elige como root port el de menor costo al root; en cada enlace es designated el port del switch más cercano al root (a igual costo, el de menor Bridge ID). Los ports que no son root ni designated quedan bloqueados: ${blocked.join(', ')}.` };
  }, FXGI())
]);

add('vlan', [
  FILL('fx-vlan2', 'Etiquetado de tramas en trunks', `En un {{trunk}}, cada trama lleva un tag de {{4}} bytes que se inserta entre la MAC {{origen}} y el campo Type de la trama Ethernet. El tag empieza con el TPID {{0x8100}}, que indica que la trama está etiquetada, seguido de 3 bits de {{prioridad}} y del {{VLAN ID}} de {{12}} bits, que permite hasta {{4094}} VLANs.<br>Los ports {{access}} pertenecen a una sola VLAN y envían las tramas sin tag: los hosts no se enteran de que están en una VLAN. Los ports trunk transportan tramas de varias VLANs; las tramas de la VLAN {{nativa}} viajan sin tag.<br>Como el tag cambia el contenido de la trama, el switch debe recalcular el {{FCS}}.`,
    ['destino', '0x0800', '16', '4096', '8', 'checksum', 'TTL', 'hybrid'], 'Con 12 bits hay 4096 valores, pero el 0 y el 4095 están reservados.', FX()),
  FILL('fx-vlan3', 'Ruteo entre VLANs', `Cada VLAN es un dominio de {{broadcast}} distinto y normalmente se le asigna una {{subred}} IP distinta. Como dos hosts de VLANs distintas están en redes distintas, para comunicarse necesitan un {{router}}: el host envía el datagrama a su {{default gateway}}.<br>En la configuración router-on-a-stick, un único enlace {{trunk}} conecta el switch con el router, que tiene una {{subinterfaz}} por cada VLAN, cada una con una dirección IP de esa subred.<br>Un switch de capa {{3}} puede hacer el ruteo entre VLANs internamente, con una interfaz virtual por VLAN, sin pasar por un router externo.<br>Un ARP Request de un host de la VLAN 10 {{no llega}} a los hosts de la VLAN 20, porque es un broadcast de capa {{2}}.`,
    ['colisión', 'hub', 'access', 'llega', 'DNS', 'MAC address', 'proxy', '7'], '', FX())
]);

/* ---------- Unidad 6 ---------- */

const DV2 = [
  ['Repeater', '1', 'no', 'no', 'ninguna'], ['Hub', '1', 'no', 'no', 'ninguna'], ['Bridge', '2', 'si', 'no', 'MAC'],
  ['Switch', '2', 'si', 'no', 'MAC'], ['Router', '3', 'si', 'si', 'IP'], ['Proxy', '7', 'si', 'si', 'aplicación']];
const DV_CASOS = [
  ['Extender un cable más allá de su distancia máxima, regenerando la señal bit a bit', 'repeater|hub'],
  ['Interconectar una LAN con Internet, eligiendo el mejor camino', 'router'],
  ['Separar dominios de colisión dentro de una LAN, sin separar el dominio de broadcast', 'switch|bridge'],
  ['Interconectar redes con distinto MTU', 'router'],
  ['Hacer cache de páginas web y controlar los contenidos a los que acceden los usuarios', 'proxy'],
  ['Interconectar estaciones con el mínimo delay y el menor costo, aunque compartan un dominio de colisión', 'hub'],
  ['Interconectar una red que usa una arquitectura de protocolos distinta de TCP/IP', 'gateway|proxy'],
  ['Separar dominios de broadcast', 'router'],
  ['Conectar estaciones de 100 Mbps y de 1 Gbps en una misma LAN', 'switch|bridge'],
  ['Filtrar en capa 7 el tráfico de una aplicación (application firewall)', 'proxy|gateway']];
add('devices', [
  GEN('fx-dv-tabla2', 'Dispositivos: capa, dominios y direcciones', 2, () => {
    const rows = DV2.filter(r => r[0] !== 'Repeater' || Math.random() < 0.5).filter((r, i, a) => a.length <= 5 || r[0] !== 'Bridge');
    const cell = v => `{{${v === 'si' ? 'si|sí' : v}}}`;
    return { type: 'fill', title: 'Dispositivos: capa, dominios y direcciones', instr: FX_TAB,
      text: `<p>Complete la tabla. En las columnas de dominios responda si o no; en la última, ninguna, MAC, IP o aplicación.</p>${tab(['', 'Capa (1, 2, 3, 7)', 'Separa dominios de colisión', 'Separa dominios de broadcast', 'Forwardea según la dirección'], rows.map(r => [r[0], ...r.slice(1).map(cell)]))}`,
      d: ['4', 'puerto', 'URL'],
      exp: 'Repeaters y hubs repiten bits: no separan nada. Bridges y switches separan dominios de colisión usando la MAC destino. Routers separan además dominios de broadcast usando la IP destino. Los proxies trabajan con la información de la aplicación.' };
  }, FXGI()),
  FILL('fx-dv-tx2', 'Transparencia, store and forward y delay', `Un dispositivo {{transparente}} es aquel que los hosts no necesitan conocer ni configurar: hubs y {{switches}} lo son, pero los routers no, porque los hosts tienen que configurar su {{default gateway}}.<br>Con {{store and forward}}, el dispositivo recibe la trama completa antes de reenviarla. Esto permite verificar el {{FCS}} y descartar tramas con errores, y también adaptar distintos {{bit rates}}, pero agrega {{delay}}. Además, como el tiempo de espera depende del tamaño de la trama y de la carga, introduce variaciones de delay, o {{jitter}}.<br>Cuanto más alta es la capa en la que trabaja un dispositivo, más procesamiento realiza: por eso un {{proxy}} tiene el mayor delay y costo, y un {{hub}} el menor.<br>Los routers {{escalan}} porque sus tablas contienen redes y no hosts, y además separan dominios de {{broadcast}}.`,
    ['routers', 'cut-through', 'checksum', 'MTU', 'throughput', 'bridge', 'colisión', 'ARP cache'], '', FX()),
  GEN('fx-dv-casos', 'Qué dispositivo usar', 2, () => {
    const cs = U.shuffle(DV_CASOS).slice(0, 6);
    return { type: 'fill', title: 'Qué dispositivo usar', instr: FX_INSTR,
      text: `Para cada situación, indique el dispositivo de internetworking más simple que la resuelve:<br>${cs.map(([q, a]) => `- ${q}: {{${a}}}.`).join('<br>')}`,
      d: ['repeater', 'hub', 'switch', 'router', 'proxy', 'bridge', 'access point', 'modem'],
      exp: cs.map(([q, a]) => `${q}: ${a.split('|').join(' o ')}.`).join(' ') };
  }, FXG())
]);

/* ---------- Unidad 7 ---------- */

add('crypto', [
  FILL('fx-env-q', 'Propiedades del sobre digital', `El sobre digital brinda {{privacidad}}: sólo el destinatario puede leer el mensaje, porque sólo él tiene la clave {{secreta}} con la que se descifra la {{clave de sesión}}. No brinda autenticación del origen, porque cualquiera puede cifrar con la clave {{pública}} del destinatario.<br>La clave de sesión se genera {{aleatoriamente}} para cada mensaje, y el mensaje se cifra con un cifrador {{simétrico}} porque es mucho más {{rápido}} que uno asimétrico; con el asimétrico sólo se cifra la clave de sesión, que es {{corta}}.<br>El origen envía el mensaje cifrado C(M) junto con la clave de sesión cifrada {{C(Kses)}}.<br>Si además se quiere garantizar la integridad y el no repudio, el mensaje se {{firma}} antes de meterlo en el sobre.`,
    ['lento', 'asimétrico', 'origen', 'fija', 'larga', 'integridad', 'hash', 'C(M)'], 'Se combina la velocidad del cifrador simétrico con la facilidad de distribución de claves del asimétrico.', FXI()),
  FILL('fx-fd-q', 'Propiedades de la firma digital', `La firma digital garantiza la {{integridad^p}} del mensaje, la {{autenticación^p}} del firmante y el {{no repudio^p}}, pero no la {{privacidad}}: el mensaje viaja en claro junto con la firma.<br>Se firma el {{hash}} del mensaje y no el mensaje completo porque el cifrador asimétrico es {{lento}} y el hash tiene un tamaño {{fijo}} y corto.<br>Si un atacante modifica el mensaje en el camino, el hash que calcula el receptor no coincide con el que obtiene al descifrar la firma: h ≠ {{h´}}. Y el atacante no puede generar una firma nueva, porque no tiene la clave {{secreta}} del firmante.<br>Para estar seguro de que la clave {{pública}} con la que verifica pertenece realmente al firmante, el receptor la obtiene de un {{certificado}} X.509 firmado por una {{Autoridad Certificante}}.`,
    ['rápido', 'variable', 'Kses', 'simétrico', 'sobre digital', 'DNS', 'compresión'], '', FXI()),
  FILL('fx-sf-dg', 'Firma digital y sobre digital combinados (diagrama)', `<p>Indique esquemáticamente cómo se envía un mensaje <b>firmado</b> y <b>privado</b>: el origen lo firma y mete el mensaje firmado en un sobre digital; el destino abre el sobre y verifica la firma.</p>${FX_DGK}<p class="fine">H: función de hash · h: hash de M · h´: hash que se obtiene al descifrar la firma · FD: firma digital · Kses: clave de sesión aleatoria · C(M, FD): mensaje firmado cifrado · C(Kses): clave de sesión cifrada.</p>` +
    DG.wrap('Origen · 1) Firma el mensaje',
      DG.row(DG.v('{{M}}'), DG.a, DG.op('{{H::Primero se calcula el hash del mensaje}}'), DG.a, DG.v('{{h}}'), DG.a, DG.op('{{Ea}}', '{{Ksecsrc::Se firma con la clave secreta del origen: sólo él pudo generar la firma}}'), DG.a, DG.v('{{FD}}'), DG.a, DG.doc('M', 'FD'))) +
    DG.wrap('Origen · 2) Mete el mensaje firmado en un sobre digital',
      DG.row(DG.doc('M', 'FD'), DG.a, DG.op('{{Es::El mensaje firmado se cifra con el simétrico, que es rápido}}', '{{Kses::Se usa una clave de sesión aleatoria}}'), DG.a, DG.v('C(M, FD)')),
      DG.row(DG.v('{{Kses}}'), DG.a, DG.op('{{Ea}}', '{{Kpubdst::La clave de sesión se cifra con la clave pública del destinatario}}'), DG.a, DG.v('C(Kses)')),
      DG.row(DG.v('Se envía'), DG.a, DG.doc('C(M, FD)', 'C(Kses)'))) +
    DG.wrap('Destino · 3) Abre el sobre',
      DG.row(DG.v('C(Kses)'), DG.a, DG.op('{{Da}}', '{{Ksecdst::Sólo el destinatario tiene su clave secreta para recuperar Kses}}'), DG.a, DG.v('{{Kses}}')),
      DG.row(DG.v('C(M, FD)'), DG.a, DG.op('{{Ds}}', '{{Kses}}'), DG.a, DG.doc('M', 'FD'))) +
    DG.wrap('Destino · 4) Verifica la firma',
      DG.row(DG.v('FD'), DG.a, DG.op('{{Da}}', '{{Kpubsrc::La firma se verifica con la clave pública del origen}}'), DG.a, DG.v('{{h´}}')),
      DG.row(DG.v('M'), DG.a, DG.op('{{H}}'), DG.a, DG.v('{{h::El destino recalcula el hash del mensaje recibido}}'), DG.a, DG.v('¿h´ = h?'))),
    ['K', 'C(M)', 'Es', 'Ds'], 'Origen: h = H(M), FD = Ea(h) con Ksecsrc; luego M y FD se cifran con Es y una Kses aleatoria, y Kses se cifra con Ea y Kpubdst. Destino: recupera Kses con Da y Ksecdst, descifra M y FD con Ds y Kses, obtiene h´ = Da(FD) con Kpubsrc y lo compara con h = H(M). Se obtienen privacidad, integridad, autenticación y no repudio.', FX({ instr: FX_DG })),
  FILL('fx-cr-tabla', 'Qué garantiza cada mecanismo (tabla)', `<p>Complete la tabla indicando qué propiedades de seguridad garantiza cada mecanismo:</p>${tab(['', 'Privacidad', 'Integridad', 'Autenticación', 'No repudio'], [
      ['Sobre digital', '{{si|sí}}', '{{no}}', '{{no}}', '{{no}}'],
      ['Firma digital', '{{no}}', '{{si|sí}}', '{{si|sí}}', '{{si|sí}}'],
      ['Firma digital + sobre digital', '{{si|sí}}', '{{si|sí}}', '{{si|sí}}', '{{si|sí}}']])}La firma digital se crea con la clave {{secreta}} del origen; el sobre digital se cierra con la clave {{pública}} del destinatario.`,
    ['a veces', 'privada del destino', 'Kses'], 'El sobre sólo oculta el contenido; la firma prueba quién lo escribió y que no fue modificado, pero no lo oculta.', FX({ instr: FX_TAB }))
]);

BANK.filter(b => ['cr-env-tx', 'cr-fd-tx', 'ns-fw', 'ns-dmz', 'ns-vpn'].includes(b.id)).forEach(b => { b.final = true; });

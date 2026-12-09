"use strict";
topic({ id: 'lanwan', short: 'LAN y WAN', unit: 4, port: '4a', name: 'Fundamentos LAN y WAN', desc: 'Capa física, codificación, medios (UTP, fibra), topologías, capa de enlace, LAN vs WAN' });
topic({ id: 'ether', unit: 4, port: '4b', name: 'Ethernet', desc: 'CSMA/CD, back-off, trama Ethernet II e IEEE 802.3, MAC addresses, EtherTypes, medios 10/100/1000' });
topic({ id: 'switch', unit: 4, port: '4c', name: 'LAN Switching', desc: 'Transparent bridging: S&F, filtering, flooding, learning; dominios de colisión y broadcast' });
topic({ id: 'wifi', short: 'WiFi 802.11', unit: 4, port: '4d', name: 'WiFi IEEE 802.11', desc: 'Bandas, modulación, BSS/ESS/IBSS, SSID/BSSID, tramas, To DS/From DS, CSMA/CA, RTS/CTS, seguridad' });
topic({ id: 'stp', unit: 5, port: '5a', name: 'STP', desc: 'Loops, BPDU, Root Bridge, Root/Designated/Blocked ports, timers, estados, estándares' });
topic({ id: 'vlan', unit: 5, port: '5b', name: 'VLANs', desc: 'Segmentación lógica, dominios de broadcast, tipos de VLAN, trunking IEEE 802.1q' });
topic({ id: 'devices', short: 'Dispositivos', unit: 6, port: '6', name: 'Dispositivos de internetworking', desc: 'Repeaters/hubs, bridges/switches, routers, proxies/gateways: capas, funciones, pros y contras' });

add('lanwan', [
  FILL('lw-fis', 'Capa física', `Según su extensión, las redes se clasifican en {{PAN}}, {{LAN}}, {{MAN}} y {{WAN}}. Las tecnologías LAN y WAN definen las capas {{física^c}} y de {{enlace de datos^c}}.<br>La capa física tiene por finalidad {{codificar}} los bits de la trama y adaptar la señal digital al {{medio}} de transmisión. En la transmisión {{baseband}} la señal ocupa toda la banda del medio; en la {{carrier based}} ocupa una banda determinada, modulando una portadora en frecuencia, fase y/o amplitud.<br>Codificaciones baseband: NRZ, NRZI, {{Manchester}}, Bipolar (AMI), MLT-3 y PAM-5; 4B5B transforma cada nibble de 4 bits en un código de {{5}} bits.`,
    ['red', 'transporte', 'broadband', 'encriptar', 'CSMA/CD', '8'],
    'Ethernet 10 Mbps usa Manchester; 100BASE-TX, 4B5B + MLT-3; 100BASE-FX, 4B5B + NRZI.'),
  FILL('lw-medios', 'Medios de transmisión', `Los medios guiados son el cable {{coaxial}}, los {{pares trenzados}} de cobre y la {{fibra óptica}}; el medio no guiado es el {{inalámbrico}}.<br>El trenzado de los pares disminuye el {{crosstalk}} (diafonía). El {{STP}} ofrece mayor inmunidad a las interferencias electromagnéticas (EMI) que el UTP, pero a un costo muy superior; el {{FTP}} tiene inmunidad y costo intermedios.<br>La fibra óptica ofrece alta inmunidad a EMI y mayor alcance. La fibra {{monomodo}} logra más ancho de banda y distancia que la {{multimodo}}, a mayor costo. Las ventanas de transmisión de la fibra son 850 nm, 1300 nm y {{1550}} nm.`,
    ['jitter', 'colisión', 'coaxial thin', 'UTP', '1500', '2400']),
  FILL('lw-enl', 'Capa de enlace: LAN y WAN', `La capa de enlace intercambia PDUs llamadas {{tramas}} entre nodos. Según la tecnología implementa {{framing}}, {{detección de errores}}, {{control de acceso al medio}} (en enlaces punto a multipunto) y {{direccionamiento}} (también en punto a multipunto).<br>Las tecnologías WAN usan medios {{dedicados}} y topología {{punto a punto}}, por lo que no requieren control de acceso al medio ni direccionamiento.<br>Las LAN usan medios {{compartidos}} y algún MAC: {{aleatorio}} como CSMA/CD de Ethernet o CSMA/CA de WiFi, o {{determinístico}} como el token passing de Token Ring o FDDI. Como tienen bajo BER, sólo hacen detección de errores, sin control fuerte de errores.`,
    ['segmentos', 'ruteo', 'fragmentación', 'anillo', 'cifrado'],
    ''),
  MULTI('lw-m', 'LAN vs WAN', '<p>¿Qué afirmaciones son correctas?</p>', [
    T('Las LAN buscan bajar el costo por interfaz porque tienen gran cantidad de accesos.'),
    T('Las WAN tienen alto costo por bps, por lo que buscan aprovechar mejor el ancho de banda.'),
    X('Las WAN siempre requieren direcciones MAC para identificar a los extremos.', 'En punto a punto no hace falta direccionamiento.'),
    T('Las LAN usan multiplexado STDM y conmutación de paquetes/tramas.'),
    X('Las LAN implementan corrección de errores fuerte porque tienen alto BER.', 'Tienen bajo BER y sólo detectan errores.'),
    T('Ethernet, IP/MPLS y GPON son ejemplos de tecnologías MAN/WAN cableadas.'),
    T('4G/5G, WiMax y los satélites GEO y LEO son tecnologías WAN inalámbricas.'),
    X('Token passing es un control de acceso al medio aleatorio.', 'Es determinístico; CSMA/CD y CSMA/CA son aleatorios.'),
    T('La fibra monomodo OS2 permite 100 Gb/s a 120 km.'),
    X('El cable coaxial es más barato y fácil de instalar que el UTP.', 'Es más costoso y difícil de instalar y mantener.'),
    T('En half duplex se transmite en ambos sentidos, pero no simultáneamente.')
  ]),
  MATCH('lw-mt-top', 'Topologías y modos', '', [
    P('Bus', 'Todas las stations comparten un mismo medio'),
    P('Estrella/árbol', 'Cada station conectada por un medio dedicado a un nodo central'),
    P('Totalmente mallada', 'Cada nodo enlazado con todos los demás'),
    P('Punto a punto', 'Un enlace que conecta sólo dos sitios'),
    P('Simplex', 'Transmisión en un solo sentido'),
    P('Full duplex', 'Transmisión en ambos sentidos a la vez')
  ]),
  S1('lw-s-4b5b', '4B5B', '<p>¿Para qué se usa una codificación como 4B5B?</p>', 'Para asegurar suficientes transiciones en la señal y facilitar el sincronismo', ['Para cifrar los datos de la trama', 'Para detectar y corregir errores', 'Para comprimir los datos'], 'Cada nibble se mapea a un código de 5 bits con pocos ceros seguidos; el costo es un 25% de overhead.')
]);

add('ether', [
  FILL('et-tec', 'Tecnología Ethernet', `Ethernet es una tecnología LAN de banda base creada por {{Xerox}} en los 70. Usa topología {{bus}} (física, o lógica sobre una estrella/árbol) y un control de acceso al medio aleatorio: {{CSMA/CD}}. Su PDU es la {{trama}}, su MTU es de {{1500}} bytes y usa direcciones de {{48}} bits llamadas MAC address.<br>El {{repeater}} regenera la señal para alcanzar mayores distancias y puede adaptar medios; el {{hub}} es un repeater de varios ports que simula un bus lógico copiando la señal a todos los demás ports.`,
    ['IBM', 'CSMA/CA', 'anillo', '32', '1460', 'switch', '1000'],
    'La cantidad máxima de repeaters/hubs baja con la velocidad: 5 en Ethernet, 2 en FastEthernet, 1 en GigabitEthernet.'),
  FILL('et-trama', 'Trama Ethernet', `La trama comienza con un preámbulo de {{7}} bytes para sincronismo y un {{SFD}} de 1 byte. Siguen la MAC destino (6 bytes), la MAC origen (6 bytes), el campo {{Type/Length}} de 2 bytes, los datos (de {{46}} a 1500 bytes) y el {{FCS}} de 4 bytes, un {{CRC}} sobre toda la trama.<br>Si el campo de 2 bytes vale 1500 o menos es la {{longitud}} de los datos (formato IEEE 802.3, con LLC 802.2 o SNAP); si supera 1536 es un {{EtherType}} (formato Ethernet II).<br>EtherTypes: 0x0800 {{IPv4}}, 0x0806 {{ARP}}, 0x86DD {{IPv6}} y 0x8100 trama con tag de {{VLAN}}.`,
    ['TTL', '64', 'checksum', 'ICMP', 'puerto', 'Hop Limit', '8'],
    'El mínimo de 46 bytes de datos hace que la trama mida al menos 64 bytes (sin preámbulo), condición de CSMA/CD para detectar colisiones.'),
  FILL('et-csma', 'CSMA/CD', `En CSMA/CD cada station escucha el medio antes de transmitir ({{carrier sense}}, listen before talking). Si dos transmiten a la vez se produce una {{colisión}}, que se detecta y se señaliza con una {{jam signal}}. Luego cada una espera un tiempo aleatorio según el {{truncated binary exponential back-off}}: W = i · T con 0 ≤ i ≤ 2^k y k = min(n, {{10}}), donde n es la cantidad de {{colisiones}} y T el {{slot time}} (51,2 µs en 10 Mbps).<br>Tras 10 intentos fallidos W no crece más, y tras {{16}} intentos se aborta y se informa error. Para que la station detecte la colisión mientras transmite se exige una longitud {{mínima}} de trama y una extensión {{máxima}} de segmento: si A transmite en t = 0 y la colisión ocurre cerca de B en t ≈ τ, A recién la detecta en t = {{2τ}}.`,
    ['RTS/CTS', 'token', 'máxima', 'mínima de segmento', '15', 'τ', 'ACK'],
    'La probabilidad de colisión crece con la cantidad de stations y con la "longitud" del bus.'),
  FILL('et-mac', 'MAC addresses', `Una MAC address tiene {{48}} bits (6 octetos) y se escribe como {{12}} dígitos hexadecimales, por ejemplo b0:ec:dd:ea:e3:a3. Un bit indica si es {{unicast}} o broadcast/multicast, y otro si es administrada {{globalmente}} o localmente.<br>Las placas de red tienen una dirección globalmente única: los primeros {{24}} bits son el {{OUI}}, asignado por el {{IEEE}} a cada fabricante, y los 24 restantes los define el {{fabricante}}. La dirección de broadcast es {{ff:ff:ff:ff:ff:ff}}.<br>En Windows se ve con el comando {{ipconfig /all}} como "Physical address".`,
    ['32', 'ICANN', 'IANA', 'netstat -r', '00:00:00:00:00:00', 'NIC.ar'],
    'Ej: b0:ec:dd corresponde a Huawei.'),
  MULTI('et-m', 'Ethernet', '<p>¿Qué afirmaciones sobre Ethernet son correctas?</p>', [
    T('Un dominio de colisión es el conjunto de stations cuyas transmisiones pueden colisionar entre sí.'),
    T('Un hub no separa dominios de colisión.'),
    X('Un hub aprende en qué port está cada MAC.', 'El hub opera en capa 1: regenera y copia la señal a todos los ports.'),
    T('Para separar dominios de colisión, el IS debe hacer Store & Forward (switch o router).'),
    X('El FCS de Ethernet usa un checksum de 16 bits igual al de IP.', 'Es un CRC de 32 bits (4 bytes) sobre toda la trama.'),
    T('La topología física puede ser estrella y la lógica de capa MAC seguir siendo un bus.'),
    X('Con CSMA/CD una station puede transmitir aunque detecte portadora.', 'Si sensa portadora, espera (listen before talking).'),
    T('GigabitEthernet usa CSMA/CD sólo en half duplex.'),
    X('En el formato IEEE 802.3, el campo de 2 bytes después de las MAC es el EtherType.', 'En 802.3 es Length; el tipo de protocolo va en LLC/SNAP.'),
    T('1000BASE-SX usa fibra multimodo en 850 nm.'),
    T('1000BASE-LX usa 1310 nm y llega hasta 5 km en monomodo.'),
    X('Ethernet garantiza la entrega de tramas con un ACK por trama.', 'Ethernet no confirma tramas: sólo detecta errores y descarta.')
  ]),
  S1('et-s-min', 'Trama mínima', '<p>¿Cuál es la longitud mínima de una trama Ethernet sin contar preámbulo y SFD?</p>', '64 bytes', ['46 bytes', '72 bytes', '1500 bytes'], '6 + 6 + 2 + 46 + 4 = 64 bytes = 512 bits = 51,2 µs a 10 Mbps, el slot time.'),
  S1('et-s-type', 'Type/Length', '<p>En una trama, el campo de 2 bytes que sigue a las MAC vale 0x0806. ¿Qué indica?</p>', 'Es una trama Ethernet II que lleva un mensaje ARP', ['Es una trama IEEE 802.3 de 2054 bytes', 'Lleva un datagrama IPv4', 'Es una trama con tag de VLAN'], '0x0806 = 2054 > 1536, así que es un EtherType, y 0x0806 es ARP.'),
  GEN('et-g-bo', 'Back-off de CSMA/CD', 2, () => {
    const n = U.pick([1, 2, 3, 4, 5, 6, 8, 10, 12, 15]), k = Math.min(n, 10), T0 = 51.2;
    return { type: 'calc', title: 'Back-off de CSMA/CD',
      prompt: `<p>Una station de Ethernet 10 Mbps (slot time T = 51,2 µs) acaba de sufrir su colisión número <b>${n}</b> con la misma trama. Usá la fórmula de la teórica: W = i · T, con 0 ≤ i ≤ 2^k y k = min(n, 10).</p>`,
      fields: [
        { key: 'k', label: 'Valor de k', ans: k, why: `min(${n}, 10)` },
        { key: 'i', label: 'Valor máximo que puede tomar i', ans: 2 ** k, why: `2^${k}` },
        { key: 'w', label: 'Espera máxima W [µs]', ans: 2 ** k * T0, rel: 0.005, why: `${2 ** k} × 51,2 µs` },
        { key: 'q', label: '¿Qué hace si falla el intento 16?', kind: 'choice', options: ['Aborta y reporta error', 'Reinicia k en 0', 'Sigue duplicando W', 'Pasa a CSMA/CA'], ans: 'Aborta y reporta error' }
      ], exp: 'El back-off es exponencial binario truncado: duplica el rango de espera en cada colisión hasta k = 10 y aborta a los 16 intentos.' };
  })
]);

add('switch', [
  FILL('sw-func', 'Transparent bridging', `Un LAN switch toma decisiones en función de las direcciones {{MAC}} y opera en la capa {{2}}. Implementa:<ul><li>{{Store and forward}}: recibe la trama completa antes de reenviarla, por lo que separa dominios de {{colisión}}, adapta distintos bit rates y evita propagar tramas con {{errores}}.</li><li>{{Filtering}}: sólo reenvía la trama al port donde escucha la MAC {{destino}}.</li><li>{{Flooding}}: los broadcasts y las {{unknown frames}} se reenvían a todos los demás ports.</li><li>{{Learning}}: al recibir una trama, asocia la MAC {{origen}} al port por el que llegó.</li></ul>Una topología redundante genera {{loops}}, que se evitan con STP.`,
    ['IP', '3', 'broadcast', 'dropping', 'routing', 'cut-through', 'jam signal'],
    'IP (Internet) y las LAN son redes de packet switching con multiplexado STDM.'),
  FILL('sw-tabla', 'Repeating vs switching vs routing', `Comparando: el repeating {{no^r}} hace store & forward; el switching y el routing {{sí^s}}. El switching filtra por {{MAC address}} y el routing por {{IP address}}.<br>Ante un destino que no está en su tabla, el switch hace {{flooding}} y el router hace {{dropping}}. El repeater no separa dominios de colisión; el switch separa dominios de colisión, pero no de {{broadcast}}; el router separa ambos.<br>Frente a topologías con loops o enlaces redundantes, el {{router}} los aprovecha y elige el mejor camino, mientras el switch necesita {{STP}}.`,
    ['learning', 'FQDN', 'hub', 'ARP', 'colisión'],
    'Es la tabla "Repeating vs Bridging/Switching vs Routing" de la teórica 6c.'),
  MULTI('sw-m', 'LAN switching', '<p>¿Qué afirmaciones son correctas?</p>', [
    T('Un switch reenvía una trama unicast con MAC destino desconocida por todos los ports salvo el de entrada.'),
    X('Un switch aprende las MAC a partir de la dirección destino.', 'Aprende con la origen.'),
    T('Si la MAC destino está asociada al mismo port por el que llegó la trama, el switch la descarta (filtering).'),
    T('Un switch con 24 ports en una única VLAN tiene 24 dominios de colisión y 1 dominio de broadcast.'),
    X('Un switch separa dominios de broadcast.', 'Sólo los routers (o las VLANs) separan dominios de broadcast.'),
    T('Store & forward permite que el switch interconecte un port de 100 Mb/s con uno de 1 Gb/s.'),
    X('Un switch introduce menos delay que un hub.', 'Al hacer S&F introduce más delay y jitter que un hub.'),
    T('En una topología redundante sin STP, un broadcast puede circular indefinidamente.'),
    X('Un switch elige el mejor camino entre varios disponibles.', 'Los switches no seleccionan el mejor camino; usan el árbol que deja STP.'),
    T('La tabla MAC-port de un switch se llama forwarding table.')
  ]),
  S1('sw-s-dom', 'Contar dominios', '<p>Una oficina tiene un router con 2 interfaces LAN. En cada una hay un switch de 8 ports con 6 PCs conectadas, y una de las PCs de un switch tiene a su vez un hub con 3 PCs. ¿Cuántos dominios de broadcast hay?</p>', '2', ['1', '3', '14'], 'Cada interfaz del router delimita un dominio de broadcast. Hubs y switches no los separan.'),
  S1('sw-s-learn', 'Learning', '<p>Llega al port 3 de un switch una trama con MAC origen AA y MAC destino BB. BB no está en la tabla. ¿Qué hace?</p>', 'Asocia AA al port 3 y reenvía la trama por todos los ports menos el 3', ['Asocia BB al port 3 y descarta la trama', 'Envía un ARP Request para averiguar dónde está BB', 'Descarta la trama porque BB es desconocida'], 'Learning con la MAC origen y flooding de la unknown frame.')
]);

add('wifi', [
  FILL('wf-std', 'WiFi: capa física y RF', `El estándar IEEE 802.11 define las redes WiFi: bandas de frecuencia y canales, velocidades, tipos de modulación, protocolos de acceso al medio, arreglos de antenas y mecanismos de seguridad. Trabaja en la capa {{física}} y en la subcapa {{MAC}} de la capa de enlace.<br>Las bandas en uso son 2,4 GHz, 5 GHz y 6 GHz. La propagación de RF se ve afectada por la frecuencia, la {{distancia}}, los obstáculos y la {{interferencia}}.<br>Las modulaciones usadas son BPSK, QPSK, {{QAM}} y {{OFDM}}; con varias antenas se usa {{MIMO}}.`,
    ['red', 'CSMA/CD', 'Manchester', 'TDM', 'DSSS'],
    'La banda de 2,4 GHz tiene mayor alcance; la de 5 GHz, menos interferencias y más canales.'),
  FILL('wf-top', 'Elementos y topologías 802.11', `Los elementos de una red 802.11 son las stations ({{STA}}) y los Access Points ({{AP}}). En una red {{IBSS}} o ad hoc no hay APs, sólo STAs. Un {{BSS}} está formado por un AP y su área de cobertura. Un {{ESS}} es un conjunto de 2 o más BSS interconectados por una red cableada llamada {{DS}} (Distribution System). Un {{MBSS}} interconecta BSS por medios inalámbricos.<br>Cada BSS se identifica con un {{BSSID}}, que suele ser la {{MAC}} del AP. Cada red inalámbrica se identifica con un {{SSID}}, una cadena de hasta 32 caracteres. Un ESS tiene un SSID pero {{varios}} BSSIDs.`,
    ['VLAN', 'IP', 'un solo', 'Root Bridge', 'switch'],
    'Un AP con varios SSID tiene varios BSSID; un AP multibanda tiene un BSSID por interfaz de RF.'),
  FILL('wf-mac', 'Acceso al medio en 802.11', `En inalámbrico una station no puede detectar colisiones mientras transmite, por eso se usa {{CSMA/CA}} (Collision Avoidance). Antes de transmitir, la station espera el medio libre durante un {{DIFS}}; el receptor responde con un {{ACK}} tras un {{SIFS}}, que es más corto.<br>Dos problemas típicos son el de la estación {{oculta}} (dos STAs que no se escuchan entre sí transmiten al mismo AP) y el de la estación {{expuesta}}. Para el primero se usa el intercambio {{RTS}} / {{CTS}} (Request to Send / Clear to Send).<br>Las tramas 802.11 pueden ser de {{gestión}} (Type 0: beacon, association, authentication), de {{control}} (Type 1: RTS, CTS, ACK) o de {{datos}} (Type 2).`,
    ['CSMA/CD', 'jam signal', 'BPDU', 'flooding', 'colisionada', 'SYN'],
    ''),
  MULTI('wf-m', 'WiFi', '<p>¿Qué afirmaciones sobre IEEE 802.11 son correctas?</p>', [
    T('La banda de 2,4 GHz tiene mayor alcance; la de 5 GHz, menos interferencias y más canales.'),
    X('WiFi usa CSMA/CD igual que Ethernet.', 'Usa CSMA/CA.'),
    T('El beacon es una trama de gestión que anuncia la red.'),
    T('RTS/CTS ayuda a resolver el problema de la estación oculta.'),
    X('El SSID es la MAC del Access Point.', 'Eso es el BSSID; el SSID es el nombre de la red.'),
    T('Una trama de datos de una STA hacia el AP lleva To DS = 1 y From DS = 0.'),
    T('Con To DS = 1 y From DS = 1 la trama lleva 4 direcciones y se intercambia entre APs.'),
    X('WEP es el mecanismo de seguridad más robusto de WiFi.', 'WEP (1999, RC4) es el más débil; lo siguieron WPA (2003), WPA2 (2004) y WPA3.'),
    T('En modo infraestructura las STAs se comunican a través del AP.'),
    X('El ACK de 802.11 lo envía el AP sólo al final de cada sesión.', 'En 802.11 se confirma cada trama de datos unicast con un ACK tras un SIFS.')
  ]),
  MATCH('wf-mt-ds', 'To DS / From DS', '<p>¿Qué operación corresponde a cada combinación?</p>', [
    P('To DS 0, From DS 0', 'STA a STA en un IBSS, o tramas de control y gestión'),
    P('To DS 0, From DS 1', 'Datos del AP hacia una STA'),
    P('To DS 1, From DS 0', 'Datos de una STA hacia el AP'),
    P('To DS 1, From DS 1', 'Datos entre dos APs (4 direcciones, MBSS)')
  ], { k: 4, extra: 0 }),
  S1('wf-s-ess', 'Roaming', '<p>Un campus tiene 12 APs cableados a la misma red y todos publican la red "UdeSA". ¿Qué es?</p>', 'Un ESS: un SSID y 12 BSSIDs', ['Un IBSS con 12 BSSIDs', 'Un BSS con 12 SSIDs', 'Un MBSS: los APs se enlazan por radio'], 'Varios BSS unidos por un Distribution System cableado forman un ESS con un único SSID.')
]);

add('stp', [
  FILL('st-por', 'Por qué STP', `Una topología con caminos redundantes tiene como ventaja una mayor {{disponibilidad}}, pero genera {{loops}} por los broadcasts y las unknown frames. Para evitarlos, {{STP}} (Spanning Tree Protocol) transforma la topología mallada en un {{árbol}}, bloqueando ports; no elige el {{mejor}} camino para cada trama.<br>STP intercambia {{BPDUs}} (Bridge PDUs) que se encapsulan en tramas {{802.3}} y se envían cada {{Hello Time}}. Una BPDU lleva RootID, {{RootPathCost}}, BridgeID y PortID, y los timers Message Age, Max Age, Hello Time y Forward Delay.<br>Estándares: STP {{IEEE 802.1d}}, Rapid STP IEEE 802.1w, Multiple STP IEEE 802.1s y SPB IEEE 802.1aq.`,
    ['colisiones', 'IP', 'peor', 'anillo', 'IEEE 802.1q', 'datagramas IP', 'TTL'],
    ''),
  FILL('st-elec', 'Elección de roles', `El BridgeID se forma con la Bridge Priority y la {{MAC}} del switch. El switch con {{menor}} BridgeID se elige {{Root Bridge}}.<br>Con el Port Cost se calcula el {{Root Path Cost}}. En cada switch que no es root, el port con menor Root Path Cost es el {{Root Port}}.<br>En cada dominio de colisión (segmento) se elige un {{Designated Port}}, el único que sigue transmitiendo BPDUs; todos los ports del root bridge son designated. Todo port que no es Root Port ni Designated Port queda {{bloqueado}}.<br>Timers: Hello {{2}} s, Max Age {{20}} s y Forward Delay {{15}} s, que controla el tiempo en los estados listening y learning. El Message Age se incrementa en 1 cada vez que un switch reenvía la BPDU, como un TTL.`,
    ['mayor', 'IP', 'Designated Bridge', 'Blocked Port', '30', '10', '5'],
    'Si el Age de la BPDU recibida en un port alcanza el Max Age, se inicia la elección de un nuevo root.'),
  MULTI('st-m', 'STP', '<p>¿Qué afirmaciones sobre STP son correctas?</p>', [
    T('El root bridge es el switch con menor BridgeID (prioridad + MAC).'),
    X('El root bridge es el switch con mayor prioridad numérica.', 'Gana el menor valor de BridgeID.'),
    T('A igual Bridge Priority, gana el switch de menor MAC.'),
    T('Cada switch no root tiene exactamente un Root Port.'),
    X('El root bridge tiene un Root Port.', 'El root no tiene root port: todos sus ports son designated.'),
    T('En cada segmento hay un único Designated Port.'),
    X('Un port bloqueado deja de recibir BPDUs.', 'Sigue escuchando BPDUs; lo que no hace es reenviar tramas de datos.'),
    T('Ante la falla de un enlace, un port bloqueado puede pasar a forwarding.'),
    X('STP opera en capa 3 y se encapsula en IP.', 'Opera en capa 2: las BPDUs van en tramas 802.3.'),
    T('Los estados de un port incluyen blocking, listening, learning, forwarding y disabled.')
  ]),
  MATCH('st-mt', 'Conceptos de STP', '', [
    P('Root Bridge', 'Switch con menor BridgeID'),
    P('Root Port', 'Port de menor Root Path Cost en cada switch no root'),
    P('Designated Port', 'Único port de cada segmento que transmite BPDUs'),
    P('Blocked Port', 'Port que no es root ni designated'),
    P('Hello Time', 'Cada cuánto se envían las BPDUs (2 s)'),
    P('Max Age', 'Tiempo sin BPDUs tras el cual se recalcula (20 s)'),
    P('Forward Delay', 'Tiempo en listening y en learning (15 s)')
  ]),
  GEN('st-g-root', 'Elegir el Root Bridge', 2, () => {
    const pr = [32768, 32768, 32768, 4096, 8192, 28672, 61440];
    const sw = ['SW1', 'SW2', 'SW3', 'SW4'].map(n => ({ n, p: U.pick(pr), mac: Array.from({ length: 6 }, () => U.int(0, 255).toString(16).padStart(2, '0')).join(':') }));
    if (Math.random() < 0.5) sw.forEach(s => s.p = 32768);
    const best = sw.slice().sort((a, b) => a.p - b.p || U.cmp(a.mac, b.mac))[0];
    return { type: 'calc', title: 'Elegir el Root Bridge',
      prompt: `<p>Cuatro switches con STP están interconectados formando una malla (todos con todos).</p><div class="tw"><table><tr><th>Switch</th><th>Bridge Priority</th><th>MAC</th></tr>${sw.map(s => `<tr><td>${s.n}</td><td class="r">${s.p}</td><td class="mono">${s.mac}</td></tr>`).join('')}</table></div>`,
      fields: [
        { key: 'r', label: '¿Cuál es el Root Bridge?', kind: 'choice', options: sw.map(s => s.n), ans: best.n, why: 'menor prioridad y, a igualdad, menor MAC' },
        { key: 'rp', label: '¿Cuántos Root Ports hay en total?', ans: 3, why: 'uno por cada switch que no es root' },
        { key: 'dp', label: `¿Cuántos ports del root (${best.n}) quedan como Designated?`, ans: 3, why: 'todos los ports del root son designated' },
        { key: 'seg', label: 'Hay 6 enlaces punto a punto. ¿Cuántos Designated Ports hay en total?', ans: 6, why: 'uno por segmento' },
        { key: 'bp', label: '¿Cuántos ports quedan bloqueados?', ans: 3, why: '12 ports − 3 root ports − 6 designated' }
      ], exp: 'El BridgeID compara primero la prioridad y después la MAC. Con 4 switches en malla completa hay 6 enlaces y 12 ports: 3 root ports, 6 designated y el resto bloqueados.' };
  })
]);

add('vlan', [
  FILL('vl-def', 'VLANs', `Una VLAN es una segmentación {{lógica}} de una LAN, independiente de la topología y estructura física, según aplicación, grupo de trabajo u otro criterio. Cada VLAN es un dominio de {{broadcast}}.<br>Las VLANs pueden ser por {{port}} (estáticas), por {{MAC address}} (dinámicas) o por {{protocolo}} (dinámicas).<br>Cuando varias VLANs deben cruzar un mismo enlace entre switches se usa un {{trunk}}: las tramas se {{etiquetan}} según IEEE 802.1q, con un Tag Protocol ID {{0x8100}} y un {{VLAN ID}} que va de 1 a 4094.<br>Para que dos hosts de VLANs distintas se comuniquen hace falta un {{router}} (o un switch de capa 3).`,
    ['física', 'colisión', '0x0800', 'hub', 'IP address', 'SSID'],
    'Ventajas: seguridad, menos tráfico de broadcast por dominio y flexibilidad para mover usuarios sin recablear.'),
  MULTI('vl-m', 'VLANs', '<p>¿Qué afirmaciones son correctas?</p>', [
    T('Cada VLAN es un dominio de broadcast distinto.'),
    X('Dos PCs en VLANs distintas del mismo switch se comunican directamente en capa 2.', 'Necesitan un router o un switch de capa 3.'),
    T('Una VLAN por port asigna la VLAN según el port del switch donde se conecta el equipo.'),
    T('En una VLAN dinámica por MAC, un equipo conserva su VLAN aunque cambie de port.'),
    X('El tagging 802.1q se usa en los ports de acceso donde se conectan las PCs.', 'Se usa en los trunks entre switches (o hacia un router), donde viajan varias VLANs.'),
    T('Una trama con tag 802.1q tiene el valor 0x8100 donde normalmente iría el EtherType.'),
    X('Las VLANs separan dominios de colisión pero no de broadcast.', 'Es al revés: separar dominios de broadcast es su función principal.'),
    T('Las VLANs permiten agrupar usuarios por área aunque estén en distintos pisos.'),
    X('El VLAN ID puede valer de 0 a 65535.', 'Los valores válidos van de 1 a 4094.')
  ]),
  S1('vl-s-trunk', 'Trunk', '<p>Dos switches tienen PCs de las VLANs 10, 20 y 30. Se quiere interconectarlos con un único cable. ¿Qué se configura en ese enlace?</p>', 'Un trunk 802.1q que etiqueta las tramas con el VLAN ID', ['Un port de acceso en la VLAN 1', 'STP con prioridad 0', 'Una ruta default'], 'El trunk multiplexa varias VLANs en un enlace; el tag permite al otro switch saber a qué VLAN pertenece cada trama.'),
  S1('vl-s-bc', 'Broadcast en VLAN', '<p>Una PC de la VLAN 20 envía un ARP Request. ¿Quiénes lo reciben?</p>', 'Sólo los equipos de la VLAN 20, incluso los de otros switches unidos por trunk', ['Todos los equipos del switch', 'Todos los equipos de todas las VLANs', 'Sólo el router'], 'El broadcast queda contenido en su VLAN.')
]);

add('devices', [
  FILL('dv-capas', 'Capas de forwarding', `Los repeaters, hubs y media converters hacen forwarding en la capa {{1}} del modelo OSI; los bridges y LAN switches, en la capa {{2}}; los routers, en la capa {{3}}; y los proxies y gateways, en la capa {{7}}.<br>Los que usan Store & Forward son los {{switches^sf}}, los {{routers^sf}} y los {{proxies^sf}}. Los hubs regeneran la señal con {{mínimo}} delay, pero no adaptan distintos bit rates ni evitan {{colisiones}}.<br>Los routers separan dominios de {{broadcast}}, adaptan distintos {{MTU}} mediante fragmentación y seleccionan el {{mejor camino}}. Los gateways adaptan protocolos de capas superiores para hacer internetworking entre distintas {{arquitecturas}}.`,
    ['4', 'hubs', 'máximo', 'MAC', 'VLANs', '5'],
    ''),
  MULTI('dv-m', 'Dispositivos de internetworking', '<p>¿Qué afirmaciones son correctas?</p>', [
    T('Hubs y switches son transparentes para los ES.'),
    X('Los routers son transparentes: el host no necesita saber que existen.', 'No son transparentes: el host los configura como default gateway.'),
    T('Sólo el router, entre hub, switch, router y proxy, selecciona el mejor camino.'),
    T('El proxy permite hacer cache y control de contenidos.'),
    X('El hub adapta distintas velocidades entre sus ports.', 'Para adaptar bit rates hace falta Store & Forward.'),
    T('El delay y jitter de un proxy es alto comparado con un hub.'),
    T('Un router puede funcionar como packet filtering firewall.'),
    X('Los switches no escalan porque no hacen Store & Forward.', 'Sí hacen S&F; no escalan porque no seleccionan caminos, no adaptan MTU y propagan broadcasts.'),
    T('Los LAN switches son ideales para redes locales corporativas y los hub-switches para SOHO.'),
    T('Un media converter adapta un medio físico a otro (por ejemplo, UTP a fibra) en capa 1.'),
    X('Un proxy opera en capa 3.', 'Un proxy o gateway opera hasta la capa 7.')
  ]),
  MATCH('dv-mt', 'Función → dispositivo', '', [
    P('Regenera la señal con mínimo delay, sin evitar colisiones', 'Hub / repeater'),
    P('Filtra por MAC y hace flooding de unknown frames', 'LAN switch'),
    P('Fragmenta para adaptar distintos MTU', 'Router'),
    P('Hace cache de contenidos y control perimetral de aplicación', 'Proxy / gateway'),
    P('No propaga broadcasts y elige el mejor camino', 'Router')
  ], { k: 4, extra: 0, d: ['Access Point'] }),
  S1('dv-s-sw', 'Contras de los switches', '<p>¿Cuál de estos es un "contra" de los bridges/LAN switches según la teórica?</p>', 'No seleccionan el mejor camino ni adaptan distintos MTU', ['No separan dominios de colisión', 'No regeneran la señal', 'Fragmentan los datagramas'], 'Además introducen más delay y jitter que los hubs y son más caros que ellos.')
]);

add('switch', [
  S1('sw-s-sf', 'Store & Forward', '<p>¿Por qué un switch puede evitar propagar tramas con errores y un hub no?</p>', 'Porque recibe la trama completa y verifica el FCS antes de reenviarla', ['Porque usa CSMA/CA', 'Porque corrige los bits erróneos con el CRC', 'Porque consulta la tabla de ruteo'], 'Con S&F la trama se almacena entera; si el FCS no coincide se descarta. El hub reenvía bit a bit.'),
  MATCH('sw-mt', 'Funciones del switch', '', [
    P('Store and forward', 'Separa dominios de colisión y adapta bit rates'),
    P('Filtering', 'Reenvía sólo al port donde escucha la MAC destino'),
    P('Flooding', 'Reenvía broadcasts y unknown frames a todos los demás ports'),
    P('Learning', 'Asocia la MAC origen al port de llegada'),
    P('STP', 'Evita loops en topologías redundantes')
  ], { extra: 0, d: ['Fragmenta según el MTU'] })
]);
add('stp', [
  S1('st-s-rp', 'Root Port', '<p>SW3 recibe BPDUs del root por dos ports: por el port 1 con Root Path Cost 19 y por el port 2 con Root Path Cost 38. ¿Qué rol tiene el port 2, si en su segmento el otro switch anuncia un costo menor?</p>', 'Blocked Port', ['Root Port', 'Designated Port', 'Root Bridge'], 'El port 1 (menor costo) es el Root Port. El port 2 no es root ni designated de su segmento: queda bloqueado.'),
  S1('st-s-bpdu', 'BPDU', '<p>¿En qué viajan las BPDUs de STP?</p>', 'En tramas IEEE 802.3, sin IP', ['En datagramas UDP al port 520', 'En segmentos TCP al port 179', 'En paquetes ICMP'], 'STP es un protocolo de capa 2 entre switches.'),
]);
add('vlan', [
  MATCH('vl-mt', 'Tipos de VLAN y trunking', '', [
    P('VLAN por port', 'Estática: la define el port del switch'),
    P('VLAN por MAC address', 'Dinámica: la define la MAC del equipo'),
    P('VLAN por protocolo', 'Dinámica: la define el protocolo de capa 3'),
    P('Trunk', 'Enlace que transporta varias VLANs con tramas etiquetadas')
  ], { extra: 0 }),
  S1('vl-s-router', 'Entre VLANs', '<p>Una PC de la VLAN 10 hace ping a una PC de la VLAN 20 del mismo switch de capa 2. ¿Qué hace falta?</p>', 'Un router (o switch de capa 3) con una interfaz en cada VLAN', ['Nada: están en el mismo switch', 'Un hub entre ambas VLANs', 'Habilitar STP'], 'Cada VLAN es una red IP y un dominio de broadcast distinto: el tráfico entre ellas se rutea.')
]);
add('devices', [
  S1('dv-s-l7', 'Forwarding en capa 7', '<p>¿Qué dispositivo hace forwarding en la capa 7 y puede adaptar protocolos de distintas arquitecturas?</p>', 'Gateway / proxy', ['Router', 'LAN switch', 'Media converter'], 'Los gateways adaptan protocolos de capas 5, 6 y 7; además sirven como application firewalls y cache.'),
  S1('dv-s-cost', 'Costo y delay', '<p>Según la tabla comparativa de la teórica, ¿qué dispositivo tiene delay y jitter bajos y costo bajo?</p>', 'Hub', ['Switch', 'Router', 'Proxy'], 'Hub: bajo/bajo. Switch: medio/medio. Router: medio/alto. Proxy: alto/alto.'),
  MULTI('dv-m-fn', 'Funciones de internetworking', '<p>¿Qué funciones cumple un router?</p>', [
    T('Separar dominios de broadcast.'), T('Adaptar distintos MTU fragmentando.'), T('Seleccionar el mejor camino.'), T('Hacer packet filtering como firewall.'), T('Priorizar tráfico según QoS.'),
    X('Hacer flooding de unknown frames.', 'Eso es del switch; el router descarta lo que no matchea.'),
    X('Ser transparente para los hosts.', 'Los hosts lo configuran como default gateway.'),
    X('Hacer cache de contenidos web.', 'Eso lo hace un proxy.')
  ])
]);

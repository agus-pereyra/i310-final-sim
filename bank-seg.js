"use strict";
topic({ id: 'crypto', short: 'Criptografía', unit: 7, port: '7a', name: 'Criptografía y aplicaciones', desc: 'Amenazas, autenticación, hash, cifradores simétricos y asimétricos, sobre digital, firma digital, X.509' });
topic({ id: 'netsec', short: 'Seguridad en redes', unit: 7, port: '7b', name: 'Seguridad en redes', desc: 'SSL/TLS, HTTPS, SSH, firewalls, ACLs, filtrado dinámico, DMZ, proxies, IDS/IPS, VPNs e IPsec' });
topic({ id: 'qos', unit: 0, port: 'Q', name: 'QoS', desc: 'Network impairments, best effort, IntServ y DiffServ, PHB, encolado, token bucket, shaping y policing' });
topic({ id: 'voip', unit: 0, port: 'V', name: 'VoIP', desc: 'Digitalización, PCM, códecs y MOS, VAD, bundling, RTP/RTCP, H.323 y SIP, impairments' });

const DG = {
  v: x => `<span class="dg-v">${x}</span>`,
  op: (fn, key) => `<span class="dg-op">${key ? `<span class="dg-k">${key}<i aria-hidden="true">↓</i></span>` : ''}<span class="dg-c">${fn}</span></span>`,
  a: '<span class="dg-a" aria-hidden="true">→</span>',
  row: (...xs) => `<div class="dg-row">${xs.join('')}</div>`,
  doc: (top, bot) => `<span class="dg-doc"><span>${top}</span><span>${bot}</span></span>`,
  wrap: (cap, ...rows) => `<figure class="dg">${cap ? `<figcaption>${cap}</figcaption>` : ''}${rows.join('')}</figure>`
};
const KEYS_NOTE = '<p class="fine">M: mensaje · Es/Ds: cifrado y descifrado simétrico · Ea/Da: cifrado y descifrado asimétrico · C: mensaje cifrado · Kses: clave de sesión · Ksecsrc/Kpubsrc: claves secreta y pública del origen · Ksecdst/Kpubdst: claves secreta y pública del destinatario · H: función de hash · h: hash de M · h´: hash desencriptado · FD: firma digital.</p>';

add('crypto', [
  FILL('cr-env-dg', 'Digital Envelope (diagrama)', `<p>Completá el diagrama del <b>sobre digital</b> usando un cifrador simétrico y uno asimétrico.</p>${KEYS_NOTE}` + DG.wrap('',
    DG.row(DG.v('{{Kses::La clave de sesión es lo que se protege con el cifrador asimétrico}}'), DG.a, DG.op('{{Ea}}', '{{Kpubdst::Se cifra con la clave pública del destinatario: sólo él tiene la secreta para abrirlo}}'), DG.a, DG.v('C(Kses)'), DG.a, DG.op('{{Da}}', '{{Ksecdst::Sólo el destinatario tiene su clave secreta}}'), DG.a, DG.v('{{Kses}}')),
    DG.row(DG.v('{{M}}'), DG.a, DG.op('{{Es::El mensaje se cifra con el simétrico, que es 100 a 1000 veces más rápido}}', '{{Kses}}'), DG.a, DG.v('C(M)'), DG.a, DG.op('{{Ds}}', '{{Kses}}'), DG.a, DG.v('{{M}}'))),
    ['Kpubsrc', 'Ksecsrc', 'H', 'h', 'FD'],
    'El mensaje se cifra con un cifrador simétrico y una clave de sesión aleatoria; esa clave se cifra con la clave pública del destinatario. Se combina la velocidad del simétrico con la distribución de claves del asimétrico.',
    { imp: true, instr: 'Completá el diagrama arrastrando (o tocando) los símbolos de la ayuda memoria. Algunos se repiten y otros sobran.' }),
  FILL('cr-fd-dg', 'Firma digital (diagrama)', `<p>Completá los procesos de <b>creación</b> y <b>verificación</b> de una firma digital usando una función de hash y un cifrador asimétrico.</p>${KEYS_NOTE}` +
    DG.wrap('Creación', DG.row(DG.v('{{M}}'), DG.a, DG.op('{{H}}'), DG.a, DG.v('{{h}}'), DG.a, DG.op('{{Ea}}', '{{Ksecsrc::Se cifra con la clave secreta del firmante: sólo él pudo generarla (no repudio)}}'), DG.a, DG.v('{{FD}}'), DG.a, DG.doc('M', '{{FD::Se envía el mensaje junto con su firma}}'))) +
    DG.wrap('Verificación', DG.row(DG.doc('M', 'FD'), DG.a, DG.v('FD'), DG.a, DG.op('{{Da}}', '{{Kpubsrc::Cualquiera verifica con la clave pública del firmante}}'), DG.a, DG.v('{{h´}}')),
      DG.row(DG.v('M'), DG.a, DG.op('{{H}}'), DG.a, DG.v('{{h}}'), DG.a, DG.v('¿h´ = h?'))),
    ['Kpubdst', 'Ksecdst', 'Es', 'Ds', 'Kses', 'C'],
    'Creación: h = H(M) y FD = Ea(h) con Ksecsrc. Verificación: h´ = Da(FD) con Kpubsrc, se recalcula h = H(M) y se comparan. Si coinciden, el mensaje no fue alterado (integridad) y lo firmó quien tiene Ksecsrc (autenticación y no repudio).',
    { imp: true, instr: 'Completá el diagrama arrastrando (o tocando) los símbolos de la ayuda memoria. Algunos se repiten y otros sobran.' }),
  FILL('cr-env-tx', 'Digital Envelope', `Los sistemas de clave pública son mucho más {{lentos}} que los simétricos, por eso para privacidad se los combina en un sobre digital:<ul><li>con un cifrador {{simétrico}} se cifra el mensaje M usando una {{clave de sesión}};</li><li>con un cifrador de {{clave pública}} se cifra la clave de sesión usando la clave {{pública}} del {{destinatario}};</li><li>el destinatario descifra la clave de sesión con su clave {{secreta}} y con ella descifra el mensaje.</li></ul>Así se resuelve el problema de la {{distribución}} de la clave simétrica.`,
    ['rápidos', 'hash', 'origen', 'firma digital', 'integridad', 'privada del origen'],
    '', { imp: true }),
  FILL('cr-fd-tx', 'Firma digital', `Para crear una firma digital, el firmante calcula el {{hash}} h del mensaje M y lo cifra con un cifrador {{asimétrico}} usando su clave {{secreta}}; el resultado es la {{firma digital}}, que se envía junto con M.<br>Para verificarla, el receptor descifra la firma con la clave {{pública}} del firmante obteniendo h´, calcula el hash de M y compara: si h´ = h, se verifica la {{integridad}} del mensaje y la {{autenticación}} del firmante, lo que permite el {{no repudio}}.`,
    ['simétrico', 'clave de sesión', 'privacidad', 'del destinatario', 'compresión'],
    'La firma no oculta el mensaje (no da privacidad): se combina con un sobre digital si también hace falta.', { imp: true }),
  FILL('cr-conc', 'Conceptos de seguridad', `Una {{amenaza}} es cualquier ocurrencia potencial, maliciosa o no, con efectos indeseables sobre los recursos de un sistema. Una {{vulnerabilidad}} es una característica desafortunada del sistema que hace posible una amenaza. Un {{ataque}} es la acción de un intruso que aprovecha vulnerabilidades para hacer que ocurra una amenaza.<br>Tipos de amenaza: revelación (disclosure), {{integridad}}, negación de servicio ({{DoS}}), repetición ({{replay}}) y robo de sesión ({{session hijacking}}).<br>Con la {{identificación}} alguien indica su identidad mediante {{credenciales}}; con la {{autenticación}} se asegura, mediante {{verificadores}}, que esa identidad es verdadera. Los verificadores pueden ser algo que se {{posee}}, algo intrínsecamente propio o algo {{sabido}}.`,
    ['riesgo', 'firewall', 'phishing', 'cifrado', 'hash', 'certificados'],
    'Privacidad evita la revelación; integridad detecta alteraciones (no las impide); no repudio impide negar una acción y requiere identificación autenticada más integridad.'),
  FILL('cr-hash', 'Hash y cifradores', `Una función de hash H toma un mensaje M y produce un resultado h de tamaño {{fijo}}. Es segura si dado M es {{fácil}} computar h, dado h es {{difícil}} encontrar M, y es difícil encontrar otro M´ con el mismo hash. Ejemplos: MD5 de {{128}} bits y SHA de 160 bits.<br>En los cifradores {{simétricos}} la clave es la misma para cifrar y descifrar; sus problemas son la distribución de la clave, que el no repudio es imposible y que hacen falta {{n(n−1)/2}} claves para n usuarios. Ejemplos: DES, 3DES, RC4, IDEA, {{AES}}.<br>En los {{asimétricos}} se genera una clave secreta al azar y de ella se deduce la pública; lo que se cifra con una se descifra con la otra. Son 100 a 1000 veces más {{lentos}} y usan claves más largas. Ejemplos: Diffie-Hellman, {{RSA}}, ElGamal, DSA. Son vulnerables a la sustitución de clave pública, el ataque {{man-in-the-middle}}.`,
    ['variable', '2n', '256', 'rápidos', 'MD5', 'replay', 'SHA'],
    'Criptología estudia los códigos, criptografía los crea y criptoanálisis busca descifrarlos sin la clave.'),
  FILL('cr-x509', 'Certificados X.509', `X.509 es un estándar de la {{ITU-T}} para {{PKI}} que asume un sistema jerárquico de {{autoridades certificantes}}. Un certificado de clave pública contiene la clave pública del {{sujeto}} y está firmado digitalmente por la {{CA}}; su sintaxis se define en {{ASN.1}}.<br>Sus campos son: versión, número de serie, algoritmo de firma, {{Issuer}} (la CA, en notación Distinguished Name), {{Validity}} (no antes de / no después de), {{Subject}} (con CN, OU, O y C), Subject Public Key Info y la firma digital de la CA.<br>Sirve para evitar la sustitución de clave pública: quien confía en la CA puede confiar en que esa clave pública pertenece al sujeto.`,
    ['IETF', 'clave secreta', 'XML', 'TTL', 'cliente', 'IEEE'],
    ''),
  MULTI('cr-m-cif', 'Cifradores y hash', '<p>¿Qué afirmaciones son correctas?</p>', [
    T('Para privacidad con un cifrador asimétrico se cifra con la clave pública del destinatario.'),
    X('Para privacidad con un cifrador asimétrico se cifra con la clave secreta del origen.', 'Cualquiera con la pública del origen podría descifrarlo: eso es lo que hace una firma, no privacidad.'),
    T('Los cifradores simétricos son computacionalmente más rápidos que los asimétricos.'),
    X('Con un cifrador simétrico se logra no repudio.', 'La clave la comparten dos: cualquiera de los dos pudo cifrar ("shared secret is no secret").'),
    T('Con 10 usuarios y un cifrador simétrico hacen falta 45 claves para que cada par tenga la suya.'),
    T('Una función de hash segura hace difícil encontrar dos mensajes con el mismo hash.'),
    X('A partir del hash h se puede recuperar el mensaje original M.', 'Debe ser difícil (computacionalmente inviable) encontrar M dado h.'),
    T('AES, DES, 3DES, IDEA y RC4 son cifradores simétricos.'),
    X('RSA es una función de hash.', 'RSA es un cifrador asimétrico; MD5 y SHA son funciones de hash.'),
    T('Diffie-Hellman se usa para la distribución de claves.'),
    T('El ataque man-in-the-middle sobre clave pública consiste en sustituir la clave pública de una de las partes.'),
    X('La clave pública se elige al azar y de ella se deduce la secreta.', 'Es al revés: se genera la secreta al azar y se deduce la pública.')
  ]),
  MULTI('cr-m-app', 'Aplicaciones criptográficas', '<p>¿Qué afirmaciones sobre sobre digital, firma digital y certificados son correctas?</p>', [
    T('La firma digital brinda integridad, autenticación del firmante y no repudio.'),
    X('La firma digital brinda privacidad del mensaje.', 'El mensaje viaja en claro junto a la firma.'),
    T('En la firma digital se cifra el hash del mensaje, no el mensaje completo.'),
    T('El sobre digital combina un cifrador simétrico para el mensaje y uno asimétrico para la clave de sesión.'),
    X('En el sobre digital, la clave de sesión se cifra con la clave secreta del origen.', 'Se cifra con la pública del destinatario, para que sólo él la recupere.'),
    T('Una CA firma el certificado con su propia clave secreta.'),
    X('Un certificado X.509 contiene la clave secreta del sujeto.', 'Contiene la pública; la secreta nunca sale del sujeto.'),
    T('El campo Validity de un certificado indica desde y hasta cuándo es válido.'),
    T('Para verificar una firma se usa la clave pública del firmante.'),
    X('Si h´ ≠ h, la firma es válida pero el mensaje está cifrado.', 'Si no coinciden, el mensaje fue alterado o no lo firmó quien dice.')
  ]),
  MATCH('cr-mt-amen', 'Amenazas y mecanismos', '', [
    P('Revelación (disclosure)', 'Se mitiga con privacidad (cifrado)'),
    P('Alteración de un documento', 'Se detecta con un mecanismo de integridad (hash, firma)'),
    P('Denegación de servicio (DoS)', 'Dejar un recurso inaccesible a usuarios legítimos'),
    P('Repetición (replay)', 'Reenviar mensajes legítimos capturados'),
    P('Robo de sesión (hijacking)', 'Tomar el control de una sesión ya autenticada'),
    P('Negar haber enviado un mensaje', 'Se evita con no repudio (firma digital)')
  ]),
  MATCH('cr-mt-alg', 'Algoritmos', '<p>Clasificá cada algoritmo.</p>', [
    P('AES', 'Cifrador simétrico'), P('3DES', 'Cifrador simétrico'), P('IDEA', 'Cifrador simétrico'),
    P('RSA', 'Cifrador asimétrico'), P('ElGamal', 'Cifrador asimétrico'), P('DSA', 'Algoritmo de firma digital'),
    P('MD5', 'Función de hash'), P('SHA', 'Función de hash'), P('Diffie-Hellman', 'Distribución de claves')
  ], { k: 6, extra: 0 }),
  S1('cr-s-verif', 'Verificadores', '<p>Un sistema pide contraseña y un código de una app de token en el celular. ¿Qué tipos de verificador combina?</p>', 'Algo sabido y algo que se posee', ['Algo intrínsecamente propio y algo sabido', 'Dos veces algo sabido', 'Credencial e identificación'], 'La huella digital o los rasgos biométricos serían "algo intrínsecamente propio".'),
  GEN('cr-g-keys', 'Cantidad de claves', 2, () => {
    const n = U.pick([5, 8, 10, 20, 50, 100]);
    return { type: 'calc', title: 'Cantidad de claves',
      prompt: `<p>Un grupo de <b>${n}</b> usuarios quiere que cada par pueda comunicarse en privado.</p>`,
      fields: [
        { key: 's', label: 'Claves necesarias con un cifrador simétrico (una por par)', ans: n * (n - 1) / 2, why: `${n}·${n - 1}/2` },
        { key: 'a', label: 'Pares de claves (pública + secreta) con un cifrador asimétrico', ans: n, why: 'un par por usuario' },
        { key: 'q', label: 'Para enviarle algo privado al usuario 3, ¿con qué clave se cifra?', kind: 'choice', options: ['Kpub del usuario 3', 'Ksec del usuario 3', 'Kpub del remitente', 'Ksec del remitente'], ans: 'Kpub del usuario 3' }
      ], exp: 'El crecimiento cuadrático de claves simétricas es uno de sus problemas fundamentales (podría usarse un key server, que debe ser muy seguro). Con clave pública alcanza con un par por usuario.' };
  })
]);

add('netsec', [
  FILL('ns-tls', 'SSL/TLS, HTTPS y SSH', `Las funcionalidades de seguridad que se suelen implementar en protocolos de aplicación son {{autenticación^f}}, {{integridad^f}} y {{privacidad^f}}.<br>{{SSL/TLS}} (SSL de Netscape, TLS del IETF) agrega esas tres funcionalidades de extremo a extremo y se intercala entre la capa de aplicación y la capa de transporte {{TCP}}. Usa {{PKI}} con certificados X.509: negocia los algoritmos, intercambia claves públicas autenticando con certificados y luego cifra el tráfico con cifrado {{simétrico}}.<br>{{HTTPS}} corre HTTP sobre SSL/TLS en el port {{443}}/TCP; el server usa un certificado X.509 y el usuario suele no usarlo. {{SSH}} es la versión segura del acceso remoto, en el port {{22}}/TCP.`,
    ['UDP', 'asimétrico', 'IP', '80', '23', 'disponibilidad', 'IPsec'],
    'Bibliotecas que lo implementan: OpenSSL, NSS, GnuTLS.'),
  FILL('ns-fw', 'Firewalls y protección perimetral', `La {{protección perimetral}} de una red privada se hace con un firewall entre la red interna e Internet. Sus elementos son: packet filters ({{ACLs}}), {{application gateways}} (proxies), circuit level gateways, stateful inspection packet filters, address translation e {{IDS/IPS}}.<br>Un packet filter firewall hace forwarding en capa {{3}} y filtra por interfaz de entrada y salida, IP origen y destino, protocolo, ports origen y destino, el bit {{ACK}} del header TCP y el tipo ICMP. Al final de cada ACL hay una regla implícita de {{denegación}}.<br>Los filtros estáticos tienen dificultades con {{UDP}}, ICMP y {{FTP}}, porque no guardan contexto. El filtrado {{dinámico}} (stateful o context based) recuerda los paquetes anteriores y sólo deja entrar respuestas a pedidos salientes permitidos.`,
    ['7', 'permiso', 'SYN', 'HTTP', 'DNSSEC', 'switches'],
    'Con filtros estáticos, para permitir sesiones UDP o FTP iniciadas desde adentro hay que abrir los ports efímeros (> 1023) entrantes, exponiendo la red interna.'),
  FILL('ns-dmz', 'DMZ, proxies, IDS/IPS', `En la arquitectura {{three-legged}} firewall, la {{DMZ}} es una red local ubicada entre la red interna e Internet: se permite tráfico desde Internet hacia la DMZ, pero en general no hacia la red {{interna}}. Allí se ubican los servidores que deben ser accedidos desde fuera, como correo, web y {{DNS}}.<br>Un {{application gateway}} firewall hace forwarding en capa 7: el usuario se comunica con el proxy, que obtiene el servicio. Es específico de cada aplicación, permite filtrado {{granular}} y logging por operación, pero es más {{lento}}. Un {{circuit level}} gateway es un proxy de TCP/UDP: no interpreta el protocolo aplicativo, es menos granular y más rápido.<br>Un {{IDS}} sólo detecta y genera alertas; un {{IPS}} además puede bloquear el tráfico peligroso. Detectan por firmas de ataques o por heurística.`,
    ['VLAN', 'externa', 'DHCP', 'rápido', 'grueso', 'NAT'],
    ''),
  FILL('ns-vpn', 'VPNs e IPsec', `Una {{VPN}} permite traficar datos con integridad y privacidad a través de una red promiscua como Internet. Puede ser host to host, host to {{site}} o site to site.<br>El estándar usado en redes IP es {{IPsec}}, que opera en la capa {{3}} y ofrece privacidad, integridad, autenticación mutua y no repetición. Consta de tres protocolos: {{AH}} (Authentication Header), {{ESP}} (Encapsulating Security Payload) e {{IKE}} (Internet Key Exchange).<br>Opera en dos modos: en modo {{transport}} sólo encripta el payload del datagrama, típico de VPN host to host; en modo {{tunnel}} encripta todo el datagrama y lo encapsula en otro datagrama IP, típico de host to site y site to site.`,
    ['TLS', '4', 'SSH', 'DES', 'trunk', 'GRE'],
    ''),
  MULTI('ns-m-fw', 'Firewalls y ACLs', '<p>¿Qué afirmaciones son correctas?</p>', [
    T('Todo lo que una ACL no permite explícitamente queda denegado por la regla implícita final.'),
    T('"deny ip 192.168.200.0 0.0.0.255 any" en la interfaz externa es una regla anti IP source address spoofing si esa red es interna.'),
    X('Las ACLs estáticas son ideales para filtrar UDP porque no necesitan contexto.', 'Justamente por no tener contexto, con UDP hay que abrir los ports efímeros.'),
    T('"permit tcp any any gt 1023 established" deja pasar segmentos TCP de conexiones ya iniciadas (con ACK).'),
    T('Un stateful packet filter permite una conexión FTP de datos entrante sólo si corresponde a un comando iniciado por un cliente interno.'),
    X('Un application gateway es más rápido que un packet filter.', 'Es más lento: interpreta el protocolo de aplicación.'),
    T('Un application gateway permite combinar caching e inspección de contenidos (antivirus).'),
    X('Un circuit level gateway interpreta el protocolo HTTP.', 'Es un proxy de TCP/UDP que no interpreta el protocolo aplicativo.'),
    T('Los packet filters tienen capacidad de log muy limitada.'),
    X('Un IDS bloquea automáticamente el tráfico malicioso.', 'Eso es un IPS; el IDS sólo detecta y alerta.'),
    T('En la DMZ se ubican los servidores accesibles desde Internet, como web y correo.')
  ]),
  MULTI('ns-m-vpn', 'TLS, VPN e IPsec', '<p>¿Qué afirmaciones son correctas?</p>', [
    T('SSL/TLS se ubica entre la capa de aplicación y TCP.'),
    X('IPsec opera en la capa de aplicación.', 'IPsec opera en capa 3.'),
    T('En modo tunnel, IPsec encapsula el datagrama completo dentro de otro datagrama IP.'),
    T('El modo transport es el típico de una VPN host to host.'),
    X('ESP sólo autentica y no cifra.', 'ESP cifra el contenido; AH da autenticación e integridad.'),
    T('IKE se usa para el intercambio de claves en IPsec.'),
    X('HTTPS usa el port 80.', 'HTTPS usa el 443/TCP; HTTP el 80.'),
    T('En HTTPS normalmente sólo el server presenta un certificado X.509.'),
    T('Una VPN site to site une dos redes a través de Internet con un túnel entre sus gateways.'),
    X('TLS usa cifrado asimétrico para todo el tráfico de la sesión.', 'Usa asimétrico para autenticar e intercambiar claves y simétrico para cifrar el tráfico.')
  ]),
  MATCH('ns-mt', 'Elemento de seguridad', '', [
    P('Filtra por IP, protocolo, ports y bit ACK sin recordar contexto', 'Packet filter (ACL estática)'),
    P('Recuerda pedidos salientes y sólo deja entrar sus respuestas', 'Stateful inspection packet filter'),
    P('Proxy específico de cada aplicación con logging por operación', 'Application gateway firewall'),
    P('Proxy de TCP/UDP que no interpreta el protocolo aplicativo', 'Circuit level gateway'),
    P('Detecta ataques por firmas y genera alertas', 'IDS'),
    P('Red entre la interna e Internet para los servidores públicos', 'DMZ')
  ]),
  GEN('ns-g-acl', '¿Pasa o no pasa?', 2, () => {
    const all = [
      { t: 'deny ip 192.168.200.0 0.0.0.255 any', m: p => p.src.startsWith('192.168.200.'), ok: false },
      { t: 'permit tcp any any eq 80', m: p => p.pr === 'tcp' && p.dp === 80, ok: true },
      { t: 'permit tcp any any eq 25', m: p => p.pr === 'tcp' && p.dp === 25, ok: true },
      { t: 'permit udp any any eq 53', m: p => p.pr === 'udp' && p.dp === 53, ok: true },
      { t: 'permit tcp any host 200.1.1.10 eq 443', m: p => p.pr === 'tcp' && p.dst === '200.1.1.10' && p.dp === 443, ok: true }
    ];
    const acl = all.filter((r, i) => i === 0 || Math.random() < 0.75);
    const pk = U.pick([
      { pr: 'tcp', src: '192.168.200.7', dst: '200.1.1.10', dp: 80 },
      { pr: 'tcp', src: '181.4.7.9', dst: '200.1.1.10', dp: 80 },
      { pr: 'tcp', src: '181.4.7.9', dst: '200.1.1.11', dp: 443 },
      { pr: 'tcp', src: '181.4.7.9', dst: '200.1.1.10', dp: 443 },
      { pr: 'udp', src: '8.8.8.8', dst: '200.1.1.53', dp: 53 },
      { pr: 'tcp', src: '45.9.1.2', dst: '200.1.1.25', dp: 25 },
      { pr: 'tcp', src: '45.9.1.2', dst: '200.1.1.10', dp: 23 },
      { pr: 'udp', src: '45.9.1.2', dst: '200.1.1.10', dp: 161 }
    ]);
    const hit = acl.find(r => r.m(pk));
    const lines = acl.map((r, i) => `access-list 101 ${r.t}`);
    return { type: 'calc', title: '¿Pasa o no pasa?',
      prompt: `<p>Un router perimetral tiene aplicada <span class="mono">ip access-group 101 in</span> en su interfaz hacia Internet, con esta ACL (la red interna es 192.168.200.0/24):</p><pre>${lines.join('\n')}</pre><p>Llega desde Internet un paquete <b>${pk.pr.toUpperCase()}</b> de <span class="mono">${pk.src}</span> a <span class="mono">${pk.dst}</span>, port destino <b>${pk.dp}</b>.</p>`,
      fields: [
        { key: 'r', label: '¿Qué regla decide?', kind: 'choice', options: lines.map((l, i) => `Línea ${i + 1}`).concat(['La denegación implícita']), ans: hit ? `Línea ${acl.indexOf(hit) + 1}` : 'La denegación implícita', why: 'se evalúan en orden y decide la primera que matchea' },
        { key: 'v', label: '¿El paquete pasa?', kind: 'choice', options: ['Pasa', 'Se descarta'], ans: hit && hit.ok ? 'Pasa' : 'Se descarta' }
      ], exp: `Las ACLs se recorren en orden y la primera regla que matchea decide; si ninguna matchea, aplica la denegación implícita. ${pk.src.startsWith('192.168.200.') ? 'Un paquete que llega desde Internet con origen en la red interna es un caso de IP spoofing.' : ''}` };
  })
]);

add('qos', [
  FILL('qs-imp', 'Network impairments y QoS', `En las redes de packet switching los impairments son el {{packet loss}}, por errores (ruido) y por drops (congestión), y el {{delay}} y {{delay jitter}}, que se deben al tiempo de propagación, de serialización, a los paquetes de longitud variable y al tiempo de {{encolado}}. A mayor tráfico, mayor loss y delay.<br>En circuit switching son mucho menores, pero a mayor {{costo}} por los recursos reservados.<br>Una red {{best effort}} no implementa mecanismos de QoS; sobredimensionada ({{over-provisioning}}) ofrece buena calidad a alto costo. Una red con QoS, dimensionada con lo justo, da a cada usuario lo que requiere a menor costo. Los mecanismos de QoS son la {{priorización}} de tráfico y la {{reserva}} de ancho de banda.`,
    ['throughput', 'colisiones', 'jam', 'cifrado', 'menor costo'],
    ''),
  FILL('qs-ds', 'IntServ y DiffServ', `{{IntServ}} implementa el enfoque parametrizado: las aplicaciones usan el protocolo {{RSVP}} para reservar recursos a lo largo de la red. {{DiffServ}} implementa el modelo priorizado: los paquetes se marcan con el {{DSCP}} en el campo ToS de IPv4 o en el {{Traffic Class}} de IPv6, y cada router aplica un {{PHB}} (Per Hop Behaviour): clasificación, marcado, encolado, priorización, policing y shaping.<br>Clases PHB: {{Default Forwarding}} para best effort, {{Expedited Forwarding}} para tráfico de baja pérdida y baja latencia como VoIP, {{Assured Forwarding}} con garantía de entrega bajo ciertas condiciones, y {{Class Selector}} por compatibilidad con IP precedence.<br>Técnicas de encolado: FIFO, Priority Queuing, Fair Queuing, {{Weighted Fair Queuing}} y Random Early Detection.`,
    ['ARP', 'TTL', 'Flow Label', 'STP', 'Best Forwarding'],
    ''),
  FILL('qs-tb', 'Shaping, policing y token bucket', `A veces el throughput de un acceso debe limitarse a un {{CIR}} (Committed Information Rate) menor que el bit rate. Para medir si el tráfico lo supera se usa el método {{token bucket}}: periódicamente se agregan tokens al bucket; un paquete es {{conforme}} si hay suficientes tokens, y se "cobran" tantos como bytes tenga.<br>Con el tráfico no conforme se puede: dejarlo pasar marcado ({{marking}}), diferirlo ({{shaping}}) o descartarlo ({{policing}}).<br>Parámetros: CBS = CIR × {{T}}, PIR > CIR y EBS = {{PIR}} × T. El single rate three color marking usa {{2}} token buckets.`,
    ['MTU', 'flooding', 'RTO', 'MSS', '3', 'CIR'],
    ''),
  MULTI('qs-m', 'QoS', '<p>¿Qué afirmaciones son correctas?</p>', [
    T('El tráfico de VoIP se marca típicamente con la clase EF.'),
    X('Default Forwarding es la clase de máxima prioridad.', 'DF es best effort.'),
    T('DiffServ actúa salto por salto (PHB) sin reservar recursos de extremo a extremo.'),
    X('IntServ marca los paquetes con DSCP sin reservar recursos.', 'IntServ reserva recursos con RSVP; marcar con DSCP es DiffServ.'),
    T('El shaping difiere el tráfico en exceso en vez de descartarlo.'),
    X('El policing almacena el tráfico en exceso para enviarlo más tarde.', 'Policing lo descarta (o lo marca); diferirlo es shaping.'),
    T('El tiempo de encolado es la componente del delay asociada a la congestión.'),
    T('Una red sobredimensionada ofrece buena calidad sin QoS, pero a alto costo.'),
    X('Packet switching tiene menos jitter que circuit switching.', 'Al revés: las colas de S&F introducen jitter variable.'),
    T('Weighted Fair Queuing reparte el ancho de banda entre colas según pesos.')
  ]),
  MATCH('qs-mt', 'Clases PHB', '', [
    P('Default Forwarding (DF)', 'Tráfico best effort'),
    P('Expedited Forwarding (EF)', 'Baja pérdida y baja latencia, como VoIP'),
    P('Assured Forwarding (AF)', 'Entrega asegurada bajo condiciones prescriptas'),
    P('Class Selector (CS)', 'Compatibilidad con el campo IP precedence')
  ], { k: 4, extra: 0 }),
  GEN('qs-g-tb', 'Token bucket', 2, () => {
    const cir = U.pick([1, 2, 4, 8, 10]), pir = cir * U.pick([2, 3]), T0 = U.pick([100, 125, 200, 250]);
    const cbs = cir * 1e6 * T0 / 1000 / 8, ebs = pir * 1e6 * T0 / 1000 / 8;
    const tok = U.pick([800, 1200, 1500, 3000]), pkt = U.pick([600, 1000, 1500]);
    return { type: 'calc', title: 'Token bucket',
      prompt: `<p>Un ISP limita un acceso de 100 Mb/s con un CIR de <b>${cir} Mb/s</b> y un PIR de <b>${pir} Mb/s</b>. El bucket se incrementa cada <b>T = ${T0} ms</b>.</p>`,
      fields: [
        { key: 'c', label: 'CBS [bytes]', ans: cbs, rel: 0.005, why: `${cir}·10⁶ b/s × ${T0 / 1000} s / 8` },
        { key: 'e', label: 'EBS [bytes]', ans: ebs, rel: 0.005, why: `${pir}·10⁶ b/s × ${T0 / 1000} s / 8` },
        { key: 'k', label: `En un instante el bucket tiene ${tok} bytes de tokens y llega un paquete de ${pkt} bytes. ¿Es conforme?`, kind: 'choice', options: ['Sí', 'No'], ans: tok >= pkt ? 'Sí' : 'No' },
        { key: 'q', label: 'Si se decide diferir el tráfico no conforme, eso se llama…', kind: 'choice', options: ['Shaping', 'Policing', 'Marking', 'Flooding'], ans: 'Shaping' }
      ], exp: 'CBS = CIR × T y EBS = PIR × T, pasados a bytes. Un paquete es conforme si hay al menos tantos tokens como bytes tiene.' };
  })
]);

add('voip', [
  FILL('vp-dig', 'Digitalización de la voz', `El canal de voz tiene un ancho de banda de {{4 kHz}}. Según el teorema de {{Nyquist}}, hay que muestrear al doble: {{8000}} muestras por segundo. La telefonía digital "toll quality" ({{PCM}}, G.711) usa {{8}} bits por muestra, o sea {{64 kbps}}.<br>Los {{códecs}} digitalizan y comprimen la voz. El costo de comprimir es una menor calidad y más procesamiento y delay.<br>El {{MOS}} (Mean Opinion Score) mide la calidad percibida: el L-MOS es de escucha y el {{C-MOS}} es conversacional, que considera también el delay.<br>El {{VAD}} (Voice Activity Detection) no transmite durante los silencios, lo que reduce el ancho de banda en un enlace con muchas comunicaciones.`,
    ['2 kHz', '16000', '16', '128 kbps', 'Shannon', 'RTP'],
    '8 bits × 8000 muestras/s = 64 kbps. Los códecs wideband (HD voice) cubren un rango de frecuencias mayor que los 4 kHz del canal telefónico.'),
  FILL('vp-rtp', 'RTP y señalización', `Los voice packets se transportan con {{RTP}} (Real Time Protocol) sobre {{UDP}}; la cabecera RTP/UDP/IP agrega {{40}} bytes de overhead. El {{RTCP}} es el protocolo de control asociado.<br>Agrupar varias muestras de voz en un mismo paquete se llama {{bundling}}: reduce el overhead relativo, pero agrega {{delay}}.<br>Para la señalización de llamadas se estandarizaron {{H.323}}, de la ITU-T (con H.225.0, H.245, H.235 y el gatekeeper), y {{SIP}}, del IETF (RFC 2543), un protocolo orientado a {{texto}} como SMTP y HTTP que usa {{SDP}} para describir la sesión y fue adoptado por el 3GPP.<br>Frente a los impairments: ante la pérdida se agrega información {{redundante}}; ante el jitter se usa un {{delay buffer}}; y con QoS se les asigna la clase {{EF}}.`,
    ['TCP', '20', 'binario', 'AF', 'FTP', 'fragmentación'],
    'SIP usa los ports 5060 (y 5061 sobre TLS).'),
  MULTI('vp-m', 'VoIP', '<p>¿Qué afirmaciones son correctas?</p>', [
    T('Comprimir más la voz baja el ancho de banda a costa de un MOS menor.'),
    X('RTP se encapsula en TCP para garantizar la entrega.', 'Va sobre UDP: una retransmisión llegaría tarde para reproducirse.'),
    T('Hacer bundling reduce el overhead por muestra pero aumenta el delay.'),
    T('El jitter se compensa con un delay buffer en el receptor.'),
    X('El C-MOS no depende del delay.', 'El C-MOS (conversacional) sí considera el delay; el L-MOS sólo la escucha.'),
    T('SIP es un protocolo de señalización orientado a texto, del IETF.'),
    X('H.323 es un estándar del IETF.', 'H.323 es de la ITU-T.'),
    T('Una IP PBX como Asterisk puede interconectarse con la red telefónica mediante gateways con ports FXS/FXO o troncales E1/T1.'),
    T('El VAD aprovecha los silencios de la conversación para no enviar paquetes.')
  ]),
  GEN('vp-g-bw', 'Ancho de banda de una llamada', 2, () => {
    const cod = U.pick([{ n: 'G.711', r: 64 }, { n: 'G.729A', r: 8 }]);
    const ms = U.pick([10, 20, 30, 40]);
    const pay = cod.r * ms / 8, pkt = pay + 40, pps = 1000 / ms, bw = pkt * 8 * pps / 1000;
    return { type: 'calc', title: 'Ancho de banda de una llamada',
      prompt: `<p>Una llamada usa el códec <b>${cod.n}</b> (${cod.r} kbps) y arma un voice packet cada <b>${ms} ms</b>, encapsulado en RTP/UDP/IP (40 bytes de overhead). Ignorá la capa 2 y el VAD.</p>`,
      fields: [
        { key: 'p', label: 'Payload de voz por paquete [bytes]', ans: pay, rel: 0.005, why: `${cod.r} kbps × ${ms} ms / 8` },
        { key: 'l', label: 'Tamaño del datagrama IP [bytes]', ans: pkt, rel: 0.005, why: `${pay} + 40` },
        { key: 's', label: 'Paquetes por segundo en cada sentido', ans: pps, rel: 0.005, why: `1000 / ${ms}` },
        { key: 'b', label: 'Ancho de banda IP por sentido [kbps]', ans: bw, rel: 0.01, why: `${pkt} × 8 × ${U.num(pps)} / 1000` }
      ], exp: `El overhead fijo de 40 bytes pesa más cuanto más chico es el payload: con ${cod.n} a ${ms} ms representa el ${U.num(100 * 40 / pkt, 0)}% del paquete. Más bundling (paquetes más largos) baja el overhead pero suma delay.` };
  })
]);

add('voip', [
  S1('vp-s-nyq', 'Nyquist', '<p>¿Por qué la voz se muestrea a 8000 muestras por segundo?</p>', 'Porque el canal de voz tiene 4 kHz y Nyquist pide muestrear al doble', ['Porque cada muestra tiene 8 bits', 'Porque RTP envía 8000 paquetes por segundo', 'Porque el MOS máximo es 8'], 'Con 8 bits por muestra: 8 × 8000 = 64 kbps (PCM, G.711).'),
  S1('vp-s-jit', 'Chopeo', '<p>¿Qué se hace en el receptor para reproducir la voz sin "chopeo" a pesar del jitter?</p>', 'Usar un delay buffer (jitter buffer)', ['Retransmitir con TCP', 'Aumentar el MTU', 'Desactivar el VAD'], 'El buffer absorbe la variación de delay a cambio de agregar algo de delay fijo.')
]);
add('qos', [
  S1('qs-s-be', 'Best effort', '<p>¿Qué es una red best effort?</p>', 'Una red que no implementa ningún mecanismo de QoS', ['Una red que garantiza el ancho de banda', 'Una red con DiffServ y clase EF', 'Una red de circuit switching'], 'Para dar buena calidad sin QoS hay que sobredimensionarla (over-provisioning), a alto costo.')
]);

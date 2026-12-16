/**
 * Textos de la pestaña DNS de Mi red (P8), en los 16 idiomas. `es` es la forma de referencia.
 */
const es = {
  tarjeta: {
    nombre: 'DNS de un dominio',
    descripcion:
      'Ver los registros A, AAAA, CNAME, MX, TXT y NS de un dominio y revisar su SPF y DMARC.',
  },
  pestanas: { miRed: 'Mi red', dns: 'DNS' },
  claves: 'dominio registros correo servidores nombres',
  intro:
    'Escriba un dominio para ver a dónde apunta, qué servidores reciben su correo y si está protegido contra la suplantación.',
  dominio: 'Dominio',
  consultar: 'Consultar',
  privacidad:
    'La consulta va a los servidores DNS que ya usa su equipo, igual que al abrir una página. No se guarda nada.',
  servidores: (lista: string) => `Se preguntó a: ${lista}`,
  noExiste: 'El servidor DNS dice que este dominio no existe. Revise que esté bien escrito.',
  registros: 'Registros',
  tipos: {
    A: 'Dirección IPv4',
    AAAA: 'Dirección IPv6',
    CNAME: 'Alias de otro nombre',
    MX: 'Servidores de correo',
    TXT: 'Notas de texto (verificaciones, SPF…)',
    NS: 'Servidores de nombres',
  },
  sinRegistros: 'Sin registros',
  sinRespuesta: 'El servidor no respondió',
  prioridad: (n: number) => `prioridad ${n}`,
  correo: 'Correo: SPF y DMARC',
  niveles: { bien: 'Bien', aviso: 'Revisar', mal: 'Problema', info: 'Sin datos' },
  spf: {
    falta: 'No hay registro SPF: cualquiera puede enviar correo haciéndose pasar por este dominio.',
    varios:
      'Hay más de un registro SPF. Solo puede haber uno: con varios, los servidores de correo lo dan por no válido.',
    estricto:
      'Termina en «-all»: el correo que no venga de los servidores de la lista se rechaza. Es lo recomendado.',
    suave:
      'Termina en «~all»: el correo que no venga de la lista se marca como sospechoso, pero se entrega.',
    neutral:
      'Termina en «?all»: no dice qué hacer con el correo que no venga de la lista. Protege poco.',
    abierto: 'Termina en «+all»: permite enviar a cualquiera. Es como no tener SPF.',
    redirige: 'Delega en el SPF de otro dominio (redirect). Consulte ese dominio para revisarlo.',
    sin_all: 'No termina en «all»: no dice qué hacer con el correo que no venga de la lista.',
    desconocido: 'No se pudo leer: el servidor no respondió a la consulta de TXT.',
  },
  dmarc: {
    falta:
      'No hay registro DMARC: los servidores no saben qué hacer con el correo que falla SPF o DKIM.',
    varios: 'Hay más de un registro DMARC. Solo puede haber uno.',
    vigila: 'Política «none»: solo vigila, no bloquea nada. Sirve para empezar, pero no protege.',
    cuarentena: 'Política «quarantine»: el correo que falla va a la carpeta de no deseado.',
    rechaza: 'Política «reject»: el correo que falla se rechaza. Es la protección más fuerte.',
    invalido: 'El registro no trae una política «p=» válida (none, quarantine o reject).',
    desconocido: 'No se pudo leer: el servidor no respondió.',
  },
  informes: 'Pide informes a una dirección (rua).',
  copiarTodo: 'Copiar todo',
  errores: {
    dominio:
      'Eso no es un nombre de dominio. Escriba solo el dominio, como example.com, sin https:// ni rutas.',
    sin_servidor: 'Este equipo no tiene ningún servidor DNS configurado. Revise su conexión.',
    sin_respuesta:
      'Ningún servidor DNS respondió a tiempo. Revise su conexión e inténtelo de nuevo.',
  },
};

export type TextosDns = typeof es;

const en: TextosDns = {
  tarjeta: {
    nombre: 'DNS of a domain',
    descripcion:
      'See the A, AAAA, CNAME, MX, TXT and NS records of a domain and check its SPF and DMARC.',
  },
  pestanas: { miRed: 'My network', dns: 'DNS' },
  claves: 'domain records mail servers nameservers',
  intro:
    'Type a domain to see where it points, which servers receive its mail and whether it is protected against spoofing.',
  dominio: 'Domain',
  consultar: 'Look up',
  privacidad:
    'The query goes to the DNS servers your computer already uses, just like opening a page. Nothing is saved.',
  servidores: (lista) => `Asked: ${lista}`,
  noExiste: 'The DNS server says this domain does not exist. Check the spelling.',
  registros: 'Records',
  tipos: {
    A: 'IPv4 address',
    AAAA: 'IPv6 address',
    CNAME: 'Alias of another name',
    MX: 'Mail servers',
    TXT: 'Text notes (verifications, SPF…)',
    NS: 'Name servers',
  },
  sinRegistros: 'No records',
  sinRespuesta: 'The server did not answer',
  prioridad: (n) => `priority ${n}`,
  correo: 'Mail: SPF and DMARC',
  niveles: { bien: 'Good', aviso: 'Review', mal: 'Problem', info: 'No data' },
  spf: {
    falta: 'There is no SPF record: anyone can send mail pretending to be this domain.',
    varios:
      'There is more than one SPF record. Only one is allowed: with several, mail servers treat it as invalid.',
    estricto:
      'It ends in "-all": mail that does not come from the listed servers is rejected. This is the recommended setting.',
    suave:
      'It ends in "~all": mail that does not come from the list is marked as suspicious but still delivered.',
    neutral:
      'It ends in "?all": it does not say what to do with mail from outside the list. Weak protection.',
    abierto: 'It ends in "+all": it lets anyone send. It is like having no SPF.',
    redirige:
      'It delegates to the SPF of another domain (redirect). Look up that domain to check it.',
    sin_all:
      'It does not end in "all": it does not say what to do with mail from outside the list.',
    desconocido: 'It could not be read: the server did not answer the TXT query.',
  },
  dmarc: {
    falta:
      'There is no DMARC record: servers do not know what to do with mail that fails SPF or DKIM.',
    varios: 'There is more than one DMARC record. Only one is allowed.',
    vigila:
      'Policy "none": it only monitors and blocks nothing. Fine to start with, but no protection.',
    cuarentena: 'Policy "quarantine": mail that fails goes to the junk folder.',
    rechaza: 'Policy "reject": mail that fails is rejected. This is the strongest protection.',
    invalido: 'The record has no valid "p=" policy (none, quarantine or reject).',
    desconocido: 'It could not be read: the server did not answer.',
  },
  informes: 'It asks for reports to an address (rua).',
  copiarTodo: 'Copy all',
  errores: {
    dominio:
      'That is not a domain name. Type only the domain, such as example.com, without https:// or paths.',
    sin_servidor: 'This computer has no DNS server configured. Check your connection.',
    sin_respuesta: 'No DNS server answered in time. Check your connection and try again.',
  },
};

const fr: TextosDns = {
  tarjeta: {
    nombre: 'DNS d’un domaine',
    descripcion:
      'Voir les enregistrements A, AAAA, CNAME, MX, TXT et NS d’un domaine et vérifier son SPF et son DMARC.',
  },
  pestanas: { miRed: 'Mon réseau', dns: 'DNS' },
  claves: 'domaine enregistrements courrier serveurs noms',
  intro:
    'Saisissez un domaine pour voir vers où il pointe, quels serveurs reçoivent son courrier et s’il est protégé contre l’usurpation.',
  dominio: 'Domaine',
  consultar: 'Interroger',
  privacidad:
    'La requête part vers les serveurs DNS que votre ordinateur utilise déjà, comme à l’ouverture d’une page. Rien n’est enregistré.',
  servidores: (lista) => `Serveurs interrogés : ${lista}`,
  noExiste: 'Le serveur DNS indique que ce domaine n’existe pas. Vérifiez l’orthographe.',
  registros: 'Enregistrements',
  tipos: {
    A: 'Adresse IPv4',
    AAAA: 'Adresse IPv6',
    CNAME: 'Alias d’un autre nom',
    MX: 'Serveurs de messagerie',
    TXT: 'Notes de texte (vérifications, SPF…)',
    NS: 'Serveurs de noms',
  },
  sinRegistros: 'Aucun enregistrement',
  sinRespuesta: 'Le serveur n’a pas répondu',
  prioridad: (n) => `priorité ${n}`,
  correo: 'Courrier : SPF et DMARC',
  niveles: { bien: 'Bien', aviso: 'À vérifier', mal: 'Problème', info: 'Pas de données' },
  spf: {
    falta:
      'Aucun enregistrement SPF : n’importe qui peut envoyer du courrier en se faisant passer pour ce domaine.',
    varios:
      'Il y a plusieurs enregistrements SPF. Un seul est permis : avec plusieurs, les serveurs de messagerie le jugent invalide.',
    estricto:
      'Il se termine par « -all » : le courrier qui ne vient pas des serveurs de la liste est rejeté. C’est le réglage recommandé.',
    suave:
      'Il se termine par « ~all » : le courrier hors liste est marqué comme suspect, mais il est livré.',
    neutral:
      'Il se termine par « ?all » : il ne dit pas quoi faire du courrier hors liste. Protection faible.',
    abierto:
      'Il se termine par « +all » : tout le monde peut envoyer. C’est comme ne pas avoir de SPF.',
    redirige:
      'Il délègue au SPF d’un autre domaine (redirect). Interrogez ce domaine pour le vérifier.',
    sin_all: 'Il ne se termine pas par « all » : il ne dit pas quoi faire du courrier hors liste.',
    desconocido: 'Lecture impossible : le serveur n’a pas répondu à la requête TXT.',
  },
  dmarc: {
    falta:
      'Aucun enregistrement DMARC : les serveurs ne savent pas quoi faire du courrier qui échoue à SPF ou DKIM.',
    varios: 'Il y a plusieurs enregistrements DMARC. Un seul est permis.',
    vigila:
      'Politique « none » : elle surveille seulement et ne bloque rien. Utile pour commencer, mais sans protection.',
    cuarentena: 'Politique « quarantine » : le courrier en échec va dans les indésirables.',
    rechaza:
      'Politique « reject » : le courrier en échec est rejeté. C’est la protection la plus forte.',
    invalido: 'L’enregistrement n’a pas de politique « p= » valide (none, quarantine ou reject).',
    desconocido: 'Lecture impossible : le serveur n’a pas répondu.',
  },
  informes: 'Il demande des rapports à une adresse (rua).',
  copiarTodo: 'Tout copier',
  errores: {
    dominio:
      'Ce n’est pas un nom de domaine. Saisissez seulement le domaine, comme example.com, sans https:// ni chemin.',
    sin_servidor: 'Cet ordinateur n’a aucun serveur DNS configuré. Vérifiez votre connexion.',
    sin_respuesta: 'Aucun serveur DNS n’a répondu à temps. Vérifiez votre connexion et réessayez.',
  },
};

const pt: TextosDns = {
  tarjeta: {
    nombre: 'DNS de um domínio',
    descripcion:
      'Ver os registros A, AAAA, CNAME, MX, TXT e NS de um domínio e conferir o SPF e o DMARC.',
  },
  pestanas: { miRed: 'Minha rede', dns: 'DNS' },
  claves: 'domínio registros e-mail servidores nomes',
  intro:
    'Escreva um domínio para ver para onde ele aponta, quais servidores recebem o e-mail e se está protegido contra falsificação.',
  dominio: 'Domínio',
  consultar: 'Consultar',
  privacidad:
    'A consulta vai para os servidores DNS que o seu computador já usa, como ao abrir uma página. Nada é guardado.',
  servidores: (lista) => `Servidores consultados: ${lista}`,
  noExiste: 'O servidor DNS diz que este domínio não existe. Confira se está bem escrito.',
  registros: 'Registros',
  tipos: {
    A: 'Endereço IPv4',
    AAAA: 'Endereço IPv6',
    CNAME: 'Apelido de outro nome',
    MX: 'Servidores de e-mail',
    TXT: 'Notas de texto (verificações, SPF…)',
    NS: 'Servidores de nomes',
  },
  sinRegistros: 'Sem registros',
  sinRespuesta: 'O servidor não respondeu',
  prioridad: (n) => `prioridade ${n}`,
  correo: 'E-mail: SPF e DMARC',
  niveles: { bien: 'Bom', aviso: 'Revisar', mal: 'Problema', info: 'Sem dados' },
  spf: {
    falta: 'Não há registro SPF: qualquer um pode enviar e-mail fingindo ser este domínio.',
    varios:
      'Há mais de um registro SPF. Só pode haver um: com vários, os servidores de e-mail o consideram inválido.',
    estricto:
      'Termina em "-all": o e-mail que não vem dos servidores da lista é rejeitado. É o recomendado.',
    suave:
      'Termina em "~all": o e-mail que não vem da lista é marcado como suspeito, mas é entregue.',
    neutral:
      'Termina em "?all": não diz o que fazer com o e-mail que não vem da lista. Protege pouco.',
    abierto: 'Termina em "+all": permite que qualquer um envie. É como não ter SPF.',
    redirige: 'Delega ao SPF de outro domínio (redirect). Consulte esse domínio para conferir.',
    sin_all: 'Não termina em "all": não diz o que fazer com o e-mail que não vem da lista.',
    desconocido: 'Não foi possível ler: o servidor não respondeu à consulta de TXT.',
  },
  dmarc: {
    falta:
      'Não há registro DMARC: os servidores não sabem o que fazer com o e-mail que falha em SPF ou DKIM.',
    varios: 'Há mais de um registro DMARC. Só pode haver um.',
    vigila: 'Política "none": só monitora, não bloqueia nada. Serve para começar, mas não protege.',
    cuarentena: 'Política "quarantine": o e-mail que falha vai para o lixo eletrônico.',
    rechaza: 'Política "reject": o e-mail que falha é rejeitado. É a proteção mais forte.',
    invalido: 'O registro não traz uma política "p=" válida (none, quarantine ou reject).',
    desconocido: 'Não foi possível ler: o servidor não respondeu.',
  },
  informes: 'Pede relatórios para um endereço (rua).',
  copiarTodo: 'Copiar tudo',
  errores: {
    dominio:
      'Isso não é um nome de domínio. Escreva só o domínio, como example.com, sem https:// nem caminhos.',
    sin_servidor: 'Este computador não tem nenhum servidor DNS configurado. Confira a conexão.',
    sin_respuesta: 'Nenhum servidor DNS respondeu a tempo. Confira a conexão e tente de novo.',
  },
};

const de: TextosDns = {
  tarjeta: {
    nombre: 'DNS einer Domain',
    descripcion:
      'Die Einträge A, AAAA, CNAME, MX, TXT und NS einer Domain ansehen und SPF und DMARC prüfen.',
  },
  pestanas: { miRed: 'Mein Netzwerk', dns: 'DNS' },
  claves: 'domain einträge mail server nameserver',
  intro:
    'Geben Sie eine Domain ein, um zu sehen, wohin sie zeigt, welche Server ihre E-Mails annehmen und ob sie vor Fälschung geschützt ist.',
  dominio: 'Domain',
  consultar: 'Abfragen',
  privacidad:
    'Die Abfrage geht an die DNS-Server, die Ihr Computer bereits verwendet, wie beim Öffnen einer Seite. Nichts wird gespeichert.',
  servidores: (lista) => `Gefragte Server: ${lista}`,
  noExiste:
    'Der DNS-Server meldet, dass diese Domain nicht existiert. Prüfen Sie die Schreibweise.',
  registros: 'Einträge',
  tipos: {
    A: 'IPv4-Adresse',
    AAAA: 'IPv6-Adresse',
    CNAME: 'Alias eines anderen Namens',
    MX: 'Mailserver',
    TXT: 'Textnotizen (Verifizierungen, SPF…)',
    NS: 'Nameserver',
  },
  sinRegistros: 'Keine Einträge',
  sinRespuesta: 'Der Server hat nicht geantwortet',
  prioridad: (n) => `Priorität ${n}`,
  correo: 'E-Mail: SPF und DMARC',
  niveles: { bien: 'Gut', aviso: 'Prüfen', mal: 'Problem', info: 'Keine Daten' },
  spf: {
    falta: 'Kein SPF-Eintrag: Jeder kann E-Mails senden und sich als diese Domain ausgeben.',
    varios:
      'Es gibt mehr als einen SPF-Eintrag. Erlaubt ist nur einer: Bei mehreren gilt er für Mailserver als ungültig.',
    estricto:
      'Endet auf „-all“: E-Mails, die nicht von den aufgeführten Servern kommen, werden abgelehnt. Das ist die empfohlene Einstellung.',
    suave:
      'Endet auf „~all“: E-Mails von außerhalb der Liste werden als verdächtig markiert, aber zugestellt.',
    neutral:
      'Endet auf „?all“: Es wird nicht gesagt, was mit E-Mails von außerhalb der Liste geschehen soll. Schwacher Schutz.',
    abierto: 'Endet auf „+all“: Jeder darf senden. Das ist wie kein SPF.',
    redirige:
      'Verweist auf das SPF einer anderen Domain (redirect). Fragen Sie diese Domain ab, um es zu prüfen.',
    sin_all:
      'Endet nicht auf „all“: Es wird nicht gesagt, was mit E-Mails von außerhalb der Liste geschehen soll.',
    desconocido: 'Nicht lesbar: Der Server hat auf die TXT-Abfrage nicht geantwortet.',
  },
  dmarc: {
    falta:
      'Kein DMARC-Eintrag: Server wissen nicht, was sie mit E-Mails tun sollen, die bei SPF oder DKIM durchfallen.',
    varios: 'Es gibt mehr als einen DMARC-Eintrag. Erlaubt ist nur einer.',
    vigila:
      'Richtlinie „none“: Es wird nur beobachtet, nichts blockiert. Gut für den Anfang, aber kein Schutz.',
    cuarentena: 'Richtlinie „quarantine“: Durchgefallene E-Mails landen im Spam-Ordner.',
    rechaza:
      'Richtlinie „reject“: Durchgefallene E-Mails werden abgelehnt. Das ist der stärkste Schutz.',
    invalido: 'Der Eintrag enthält keine gültige Richtlinie „p=“ (none, quarantine oder reject).',
    desconocido: 'Nicht lesbar: Der Server hat nicht geantwortet.',
  },
  informes: 'Fordert Berichte an eine Adresse an (rua).',
  copiarTodo: 'Alles kopieren',
  errores: {
    dominio:
      'Das ist kein Domainname. Geben Sie nur die Domain ein, etwa example.com, ohne https:// und ohne Pfad.',
    sin_servidor:
      'Auf diesem Computer ist kein DNS-Server eingerichtet. Prüfen Sie die Verbindung.',
    sin_respuesta:
      'Kein DNS-Server hat rechtzeitig geantwortet. Prüfen Sie die Verbindung und versuchen Sie es erneut.',
  },
};

const hi: TextosDns = {
  tarjeta: {
    nombre: 'डोमेन का DNS',
    descripcion:
      'किसी डोमेन के A, AAAA, CNAME, MX, TXT और NS रिकॉर्ड देखें और उसके SPF व DMARC की जाँच करें।',
  },
  pestanas: { miRed: 'मेरा नेटवर्क', dns: 'DNS' },
  claves: 'डोमेन रिकॉर्ड ईमेल सर्वर नेमसर्वर',
  intro:
    'कोई डोमेन लिखें और देखें कि वह कहाँ इशारा करता है, उसका ईमेल कौन-से सर्वर लेते हैं और वह नकली ईमेल से सुरक्षित है या नहीं।',
  dominio: 'डोमेन',
  consultar: 'जाँचें',
  privacidad:
    'यह पूछताछ उन्हीं DNS सर्वरों को जाती है जिन्हें आपका कंप्यूटर पहले से इस्तेमाल करता है, जैसे कोई पेज खोलने पर। कुछ भी सहेजा नहीं जाता।',
  servidores: (lista) => `इन सर्वरों से पूछा गया: ${lista}`,
  noExiste: 'DNS सर्वर के अनुसार यह डोमेन मौजूद नहीं है। वर्तनी जाँच लें।',
  registros: 'रिकॉर्ड',
  tipos: {
    A: 'IPv4 पता',
    AAAA: 'IPv6 पता',
    CNAME: 'किसी दूसरे नाम का उपनाम',
    MX: 'ईमेल सर्वर',
    TXT: 'टेक्स्ट नोट (सत्यापन, SPF…)',
    NS: 'नेम सर्वर',
  },
  sinRegistros: 'कोई रिकॉर्ड नहीं',
  sinRespuesta: 'सर्वर ने जवाब नहीं दिया',
  prioridad: (n) => `प्राथमिकता ${n}`,
  correo: 'ईमेल: SPF और DMARC',
  niveles: { bien: 'ठीक', aviso: 'जाँचें', mal: 'समस्या', info: 'जानकारी नहीं' },
  spf: {
    falta: 'SPF रिकॉर्ड नहीं है: कोई भी इस डोमेन के नाम से ईमेल भेज सकता है।',
    varios: 'एक से ज़्यादा SPF रिकॉर्ड हैं। सिर्फ़ एक होना चाहिए: कई होने पर ईमेल सर्वर उसे अमान्य मानते हैं।',
    estricto: 'यह "-all" पर ख़त्म होता है: सूची के बाहर के सर्वर से आया ईमेल अस्वीकार होता है। यही अनुशंसित है।',
    suave:
      'यह "~all" पर ख़त्म होता है: सूची के बाहर से आया ईमेल संदिग्ध चिह्नित होता है, पर पहुँचा दिया जाता है।',
    neutral:
      'यह "?all" पर ख़त्म होता है: सूची के बाहर के ईमेल का क्या करना है, यह नहीं बताता। सुरक्षा कमज़ोर है।',
    abierto: 'यह "+all" पर ख़त्म होता है: कोई भी भेज सकता है। यह SPF न होने जैसा है।',
    redirige: 'यह किसी दूसरे डोमेन के SPF पर भेजता है (redirect)। जाँचने के लिए उस डोमेन को देखें।',
    sin_all: 'यह "all" पर ख़त्म नहीं होता: सूची के बाहर के ईमेल का क्या करना है, यह नहीं बताता।',
    desconocido: 'पढ़ा नहीं जा सका: सर्वर ने TXT पूछताछ का जवाब नहीं दिया।',
  },
  dmarc: {
    falta: 'DMARC रिकॉर्ड नहीं है: सर्वर नहीं जानते कि SPF या DKIM में विफल ईमेल का क्या करें।',
    varios: 'एक से ज़्यादा DMARC रिकॉर्ड हैं। सिर्फ़ एक होना चाहिए।',
    vigila: 'नीति "none": सिर्फ़ निगरानी करती है, कुछ रोकती नहीं। शुरुआत के लिए ठीक है, पर सुरक्षा नहीं देती।',
    cuarentena: 'नीति "quarantine": विफल ईमेल स्पैम फ़ोल्डर में जाता है।',
    rechaza: 'नीति "reject": विफल ईमेल अस्वीकार होता है। यह सबसे मज़बूत सुरक्षा है।',
    invalido: 'रिकॉर्ड में मान्य "p=" नीति नहीं है (none, quarantine या reject)।',
    desconocido: 'पढ़ा नहीं जा सका: सर्वर ने जवाब नहीं दिया।',
  },
  informes: 'यह किसी पते पर रिपोर्ट माँगता है (rua)।',
  copiarTodo: 'सब कॉपी करें',
  errores: {
    dominio: 'यह डोमेन नाम नहीं है। सिर्फ़ डोमेन लिखें, जैसे example.com, बिना https:// और बिना पथ के।',
    sin_servidor: 'इस कंप्यूटर में कोई DNS सर्वर सेट नहीं है। अपना कनेक्शन जाँचें।',
    sin_respuesta: 'किसी DNS सर्वर ने समय पर जवाब नहीं दिया। कनेक्शन जाँचें और फिर कोशिश करें।',
  },
};

const id: TextosDns = {
  tarjeta: {
    nombre: 'DNS sebuah domain',
    descripcion:
      'Melihat record A, AAAA, CNAME, MX, TXT, dan NS sebuah domain serta memeriksa SPF dan DMARC-nya.',
  },
  pestanas: { miRed: 'Jaringan saya', dns: 'DNS' },
  claves: 'domain record email server nameserver',
  intro:
    'Ketik sebuah domain untuk melihat ke mana ia mengarah, server mana yang menerima emailnya, dan apakah ia terlindung dari pemalsuan.',
  dominio: 'Domain',
  consultar: 'Periksa',
  privacidad:
    'Permintaan dikirim ke server DNS yang sudah dipakai komputer Anda, sama seperti saat membuka halaman. Tidak ada yang disimpan.',
  servidores: (lista) => `Server yang ditanya: ${lista}`,
  noExiste: 'Server DNS menyatakan domain ini tidak ada. Periksa ejaannya.',
  registros: 'Record',
  tipos: {
    A: 'Alamat IPv4',
    AAAA: 'Alamat IPv6',
    CNAME: 'Alias dari nama lain',
    MX: 'Server email',
    TXT: 'Catatan teks (verifikasi, SPF…)',
    NS: 'Server nama',
  },
  sinRegistros: 'Tidak ada record',
  sinRespuesta: 'Server tidak menjawab',
  prioridad: (n) => `prioritas ${n}`,
  correo: 'Email: SPF dan DMARC',
  niveles: { bien: 'Baik', aviso: 'Periksa', mal: 'Masalah', info: 'Tidak ada data' },
  spf: {
    falta:
      'Tidak ada record SPF: siapa pun dapat mengirim email dengan mengaku sebagai domain ini.',
    varios:
      'Ada lebih dari satu record SPF. Hanya boleh satu: jika lebih, server email menganggapnya tidak sah.',
    estricto:
      'Berakhir dengan "-all": email yang tidak berasal dari server dalam daftar ditolak. Ini yang disarankan.',
    suave:
      'Berakhir dengan "~all": email dari luar daftar ditandai mencurigakan, tetapi tetap dikirim.',
    neutral:
      'Berakhir dengan "?all": tidak menyebut apa yang harus dilakukan pada email dari luar daftar. Perlindungannya lemah.',
    abierto: 'Berakhir dengan "+all": siapa pun boleh mengirim. Sama saja dengan tidak punya SPF.',
    redirige: 'Menyerahkan ke SPF domain lain (redirect). Periksa domain itu untuk meninjaunya.',
    sin_all:
      'Tidak berakhir dengan "all": tidak menyebut apa yang harus dilakukan pada email dari luar daftar.',
    desconocido: 'Tidak dapat dibaca: server tidak menjawab permintaan TXT.',
  },
  dmarc: {
    falta:
      'Tidak ada record DMARC: server tidak tahu harus berbuat apa pada email yang gagal SPF atau DKIM.',
    varios: 'Ada lebih dari satu record DMARC. Hanya boleh satu.',
    vigila:
      'Kebijakan "none": hanya memantau, tidak memblokir apa pun. Cocok untuk memulai, tetapi tidak melindungi.',
    cuarentena: 'Kebijakan "quarantine": email yang gagal masuk ke folder spam.',
    rechaza: 'Kebijakan "reject": email yang gagal ditolak. Ini perlindungan terkuat.',
    invalido: 'Record tidak memuat kebijakan "p=" yang sah (none, quarantine, atau reject).',
    desconocido: 'Tidak dapat dibaca: server tidak menjawab.',
  },
  informes: 'Meminta laporan ke sebuah alamat (rua).',
  copiarTodo: 'Salin semua',
  errores: {
    dominio:
      'Itu bukan nama domain. Ketik domainnya saja, misalnya example.com, tanpa https:// dan tanpa jalur.',
    sin_servidor: 'Komputer ini tidak memiliki server DNS yang diatur. Periksa koneksi Anda.',
    sin_respuesta:
      'Tidak ada server DNS yang menjawab tepat waktu. Periksa koneksi Anda dan coba lagi.',
  },
};

const it: TextosDns = {
  tarjeta: {
    nombre: 'DNS di un dominio',
    descripcion:
      'Vedere i record A, AAAA, CNAME, MX, TXT e NS di un dominio e controllarne SPF e DMARC.',
  },
  pestanas: { miRed: 'La mia rete', dns: 'DNS' },
  claves: 'dominio record posta server nomi',
  intro:
    'Scriva un dominio per vedere dove punta, quali server ricevono la sua posta e se è protetto dalla falsificazione.',
  dominio: 'Dominio',
  consultar: 'Interroga',
  privacidad:
    'La richiesta va ai server DNS che il suo computer usa già, come quando apre una pagina. Non viene salvato nulla.',
  servidores: (lista) => `Server interrogati: ${lista}`,
  noExiste: 'Il server DNS dice che questo dominio non esiste. Controlli che sia scritto bene.',
  registros: 'Record',
  tipos: {
    A: 'Indirizzo IPv4',
    AAAA: 'Indirizzo IPv6',
    CNAME: 'Alias di un altro nome',
    MX: 'Server di posta',
    TXT: 'Note di testo (verifiche, SPF…)',
    NS: 'Server dei nomi',
  },
  sinRegistros: 'Nessun record',
  sinRespuesta: 'Il server non ha risposto',
  prioridad: (n) => `priorità ${n}`,
  correo: 'Posta: SPF e DMARC',
  niveles: { bien: 'Bene', aviso: 'Da rivedere', mal: 'Problema', info: 'Nessun dato' },
  spf: {
    falta: 'Non c’è un record SPF: chiunque può inviare posta fingendosi questo dominio.',
    varios:
      'C’è più di un record SPF. Ne è ammesso uno solo: con più record i server di posta lo considerano non valido.',
    estricto:
      'Termina con «-all»: la posta che non arriva dai server in elenco viene rifiutata. È l’impostazione consigliata.',
    suave:
      'Termina con «~all»: la posta fuori elenco viene segnata come sospetta, ma è consegnata.',
    neutral: 'Termina con «?all»: non dice che cosa fare della posta fuori elenco. Protegge poco.',
    abierto: 'Termina con «+all»: permette a chiunque di inviare. È come non avere SPF.',
    redirige:
      'Rimanda allo SPF di un altro dominio (redirect). Interroghi quel dominio per controllarlo.',
    sin_all: 'Non termina con «all»: non dice che cosa fare della posta fuori elenco.',
    desconocido: 'Impossibile leggerlo: il server non ha risposto alla richiesta TXT.',
  },
  dmarc: {
    falta:
      'Non c’è un record DMARC: i server non sanno che cosa fare della posta che non supera SPF o DKIM.',
    varios: 'C’è più di un record DMARC. Ne è ammesso uno solo.',
    vigila:
      'Criterio «none»: osserva soltanto, non blocca nulla. Va bene per iniziare, ma non protegge.',
    cuarentena: 'Criterio «quarantine»: la posta che non supera i controlli finisce nello spam.',
    rechaza:
      'Criterio «reject»: la posta che non supera i controlli viene rifiutata. È la protezione più forte.',
    invalido: 'Il record non ha un criterio «p=» valido (none, quarantine o reject).',
    desconocido: 'Impossibile leggerlo: il server non ha risposto.',
  },
  informes: 'Chiede rapporti a un indirizzo (rua).',
  copiarTodo: 'Copia tutto',
  errores: {
    dominio:
      'Questo non è un nome di dominio. Scriva solo il dominio, come example.com, senza https:// né percorsi.',
    sin_servidor: 'Questo computer non ha alcun server DNS configurato. Controlli la connessione.',
    sin_respuesta: 'Nessun server DNS ha risposto in tempo. Controlli la connessione e riprovi.',
  },
};

const ja: TextosDns = {
  tarjeta: {
    nombre: 'ドメインの DNS',
    descripcion:
      'ドメインの A、AAAA、CNAME、MX、TXT、NS レコードを表示し、SPF と DMARC を確認します。',
  },
  pestanas: { miRed: 'マイネットワーク', dns: 'DNS' },
  claves: 'ドメイン レコード メール サーバー ネームサーバー',
  intro:
    'ドメインを入力すると、その向き先、メールを受け取るサーバー、なりすまし対策の有無を確認できます。',
  dominio: 'ドメイン',
  consultar: '調べる',
  privacidad:
    '問い合わせは、ページを開くときと同じく、このコンピューターが使っている DNS サーバーに送られます。何も保存されません。',
  servidores: (lista) => `問い合わせ先: ${lista}`,
  noExiste: 'DNS サーバーによると、このドメインは存在しません。つづりを確認してください。',
  registros: 'レコード',
  tipos: {
    A: 'IPv4 アドレス',
    AAAA: 'IPv6 アドレス',
    CNAME: '別の名前へのエイリアス',
    MX: 'メールサーバー',
    TXT: 'テキストのメモ（認証、SPF など）',
    NS: 'ネームサーバー',
  },
  sinRegistros: 'レコードなし',
  sinRespuesta: 'サーバーから応答がありません',
  prioridad: (n) => `優先度 ${n}`,
  correo: 'メール: SPF と DMARC',
  niveles: { bien: '良好', aviso: '要確認', mal: '問題あり', info: 'データなし' },
  spf: {
    falta: 'SPF レコードがありません。誰でもこのドメインになりすましてメールを送れます。',
    varios:
      'SPF レコードが複数あります。1 つだけにしてください。複数あるとメールサーバーは無効と見なします。',
    estricto:
      '「-all」で終わっています。一覧にないサーバーからのメールは拒否されます。推奨の設定です。',
    suave: '「~all」で終わっています。一覧にないメールは疑わしいと印が付きますが、配信されます。',
    neutral: '「?all」で終わっています。一覧にないメールの扱いを指定していません。保護は弱めです。',
    abierto: '「+all」で終わっています。誰でも送信できます。SPF がないのと同じです。',
    redirige:
      '別のドメインの SPF に委ねています（redirect）。確認するにはそのドメインを調べてください。',
    sin_all: '「all」で終わっていません。一覧にないメールの扱いを指定していません。',
    desconocido: '読み取れませんでした。サーバーが TXT の問い合わせに応答しませんでした。',
  },
  dmarc: {
    falta:
      'DMARC レコードがありません。SPF や DKIM に失敗したメールをどう扱うか、サーバーには分かりません。',
    varios: 'DMARC レコードが複数あります。1 つだけにしてください。',
    vigila:
      'ポリシー「none」: 監視するだけで何もブロックしません。導入時には適していますが、保護にはなりません。',
    cuarentena: 'ポリシー「quarantine」: 失敗したメールは迷惑メールフォルダーに入ります。',
    rechaza: 'ポリシー「reject」: 失敗したメールは拒否されます。最も強い保護です。',
    invalido: 'レコードに有効な「p=」ポリシー（none、quarantine、reject）がありません。',
    desconocido: '読み取れませんでした。サーバーから応答がありません。',
  },
  informes: 'レポートの送信先アドレスを指定しています（rua）。',
  copiarTodo: 'すべてコピー',
  errores: {
    dominio:
      'ドメイン名ではありません。https:// やパスを付けず、example.com のようにドメインだけを入力してください。',
    sin_servidor:
      'このコンピューターには DNS サーバーが設定されていません。接続を確認してください。',
    sin_respuesta:
      'DNS サーバーから時間内に応答がありませんでした。接続を確認して、もう一度お試しください。',
  },
};

const ko: TextosDns = {
  tarjeta: {
    nombre: '도메인의 DNS',
    descripcion: '도메인의 A, AAAA, CNAME, MX, TXT, NS 레코드를 보고 SPF와 DMARC를 점검합니다.',
  },
  pestanas: { miRed: '내 네트워크', dns: 'DNS' },
  claves: '도메인 레코드 메일 서버 네임서버',
  intro:
    '도메인을 입력하면 어디를 가리키는지, 어떤 서버가 메일을 받는지, 사칭으로부터 보호되는지 볼 수 있습니다.',
  dominio: '도메인',
  consultar: '조회',
  privacidad:
    '조회는 페이지를 열 때와 마찬가지로 컴퓨터가 이미 사용하는 DNS 서버로 전달됩니다. 아무것도 저장하지 않습니다.',
  servidores: (lista) => `질의한 서버: ${lista}`,
  noExiste: 'DNS 서버가 이 도메인은 없다고 응답했습니다. 철자를 확인하세요.',
  registros: '레코드',
  tipos: {
    A: 'IPv4 주소',
    AAAA: 'IPv6 주소',
    CNAME: '다른 이름의 별칭',
    MX: '메일 서버',
    TXT: '텍스트 메모(인증, SPF 등)',
    NS: '네임 서버',
  },
  sinRegistros: '레코드 없음',
  sinRespuesta: '서버가 응답하지 않았습니다',
  prioridad: (n) => `우선순위 ${n}`,
  correo: '메일: SPF와 DMARC',
  niveles: { bien: '양호', aviso: '확인 필요', mal: '문제', info: '데이터 없음' },
  spf: {
    falta: 'SPF 레코드가 없습니다. 누구나 이 도메인을 사칭해 메일을 보낼 수 있습니다.',
    varios:
      'SPF 레코드가 둘 이상입니다. 하나만 있어야 합니다. 여러 개면 메일 서버가 무효로 처리합니다.',
    estricto: '"-all"로 끝납니다. 목록에 없는 서버에서 온 메일은 거부됩니다. 권장 설정입니다.',
    suave: '"~all"로 끝납니다. 목록에 없는 메일은 의심 표시가 붙지만 전달됩니다.',
    neutral: '"?all"로 끝납니다. 목록에 없는 메일을 어떻게 할지 정하지 않습니다. 보호가 약합니다.',
    abierto: '"+all"로 끝납니다. 누구나 보낼 수 있습니다. SPF가 없는 것과 같습니다.',
    redirige: '다른 도메인의 SPF에 위임합니다(redirect). 확인하려면 그 도메인을 조회하세요.',
    sin_all: '"all"로 끝나지 않습니다. 목록에 없는 메일을 어떻게 할지 정하지 않습니다.',
    desconocido: '읽을 수 없습니다. 서버가 TXT 조회에 응답하지 않았습니다.',
  },
  dmarc: {
    falta: 'DMARC 레코드가 없습니다. SPF나 DKIM에 실패한 메일을 어떻게 할지 서버가 알 수 없습니다.',
    varios: 'DMARC 레코드가 둘 이상입니다. 하나만 있어야 합니다.',
    vigila:
      '정책 "none": 지켜보기만 하고 아무것도 차단하지 않습니다. 시작용으로는 좋지만 보호하지는 않습니다.',
    cuarentena: '정책 "quarantine": 실패한 메일은 스팸함으로 갑니다.',
    rechaza: '정책 "reject": 실패한 메일은 거부됩니다. 가장 강한 보호입니다.',
    invalido: '레코드에 올바른 "p=" 정책(none, quarantine, reject)이 없습니다.',
    desconocido: '읽을 수 없습니다. 서버가 응답하지 않았습니다.',
  },
  informes: '보고서를 받을 주소를 지정했습니다(rua).',
  copiarTodo: '모두 복사',
  errores: {
    dominio: '도메인 이름이 아닙니다. https://나 경로 없이 example.com처럼 도메인만 입력하세요.',
    sin_servidor: '이 컴퓨터에 설정된 DNS 서버가 없습니다. 연결을 확인하세요.',
    sin_respuesta: '제시간에 응답한 DNS 서버가 없습니다. 연결을 확인하고 다시 시도하세요.',
  },
};

const nl: TextosDns = {
  tarjeta: {
    nombre: 'DNS van een domein',
    descripcion:
      'De A-, AAAA-, CNAME-, MX-, TXT- en NS-records van een domein bekijken en SPF en DMARC controleren.',
  },
  pestanas: { miRed: 'Mijn netwerk', dns: 'DNS' },
  claves: 'domein records mail servers naamservers',
  intro:
    'Typ een domein om te zien waar het naartoe wijst, welke servers de mail ontvangen en of het beschermd is tegen vervalsing.',
  dominio: 'Domein',
  consultar: 'Opvragen',
  privacidad:
    'De vraag gaat naar de DNS-servers die uw computer al gebruikt, net als bij het openen van een pagina. Er wordt niets bewaard.',
  servidores: (lista) => `Gevraagd aan: ${lista}`,
  noExiste: 'De DNS-server meldt dat dit domein niet bestaat. Controleer de spelling.',
  registros: 'Records',
  tipos: {
    A: 'IPv4-adres',
    AAAA: 'IPv6-adres',
    CNAME: 'Alias van een andere naam',
    MX: 'Mailservers',
    TXT: 'Tekstnotities (verificaties, SPF…)',
    NS: 'Naamservers',
  },
  sinRegistros: 'Geen records',
  sinRespuesta: 'De server gaf geen antwoord',
  prioridad: (n) => `prioriteit ${n}`,
  correo: 'Mail: SPF en DMARC',
  niveles: { bien: 'Goed', aviso: 'Nakijken', mal: 'Probleem', info: 'Geen gegevens' },
  spf: {
    falta: 'Er is geen SPF-record: iedereen kan mail versturen en zich voordoen als dit domein.',
    varios:
      'Er is meer dan één SPF-record. Er mag er maar één zijn: bij meerdere zien mailservers het als ongeldig.',
    estricto:
      'Eindigt op "-all": mail die niet van de servers in de lijst komt, wordt geweigerd. Dit is de aanbevolen instelling.',
    suave:
      'Eindigt op "~all": mail van buiten de lijst wordt als verdacht gemarkeerd, maar wel afgeleverd.',
    neutral:
      'Eindigt op "?all": er staat niet wat er met mail van buiten de lijst moet gebeuren. Zwakke bescherming.',
    abierto: 'Eindigt op "+all": iedereen mag versturen. Dat is hetzelfde als geen SPF.',
    redirige:
      'Verwijst naar de SPF van een ander domein (redirect). Vraag dat domein op om het te controleren.',
    sin_all:
      'Eindigt niet op "all": er staat niet wat er met mail van buiten de lijst moet gebeuren.',
    desconocido: 'Niet te lezen: de server gaf geen antwoord op de TXT-vraag.',
  },
  dmarc: {
    falta:
      'Er is geen DMARC-record: servers weten niet wat ze moeten doen met mail die niet door SPF of DKIM komt.',
    varios: 'Er is meer dan één DMARC-record. Er mag er maar één zijn.',
    vigila:
      'Beleid "none": alleen meekijken, er wordt niets geblokkeerd. Goed om te beginnen, maar geen bescherming.',
    cuarentena: 'Beleid "quarantine": mail die niet slaagt, gaat naar de map met ongewenste mail.',
    rechaza:
      'Beleid "reject": mail die niet slaagt, wordt geweigerd. Dit is de sterkste bescherming.',
    invalido: 'Het record heeft geen geldig "p="-beleid (none, quarantine of reject).',
    desconocido: 'Niet te lezen: de server gaf geen antwoord.',
  },
  informes: 'Vraagt rapporten op een adres (rua).',
  copiarTodo: 'Alles kopiëren',
  errores: {
    dominio:
      'Dat is geen domeinnaam. Typ alleen het domein, zoals example.com, zonder https:// en zonder pad.',
    sin_servidor: 'Op deze computer is geen DNS-server ingesteld. Controleer uw verbinding.',
    sin_respuesta:
      'Geen enkele DNS-server antwoordde op tijd. Controleer uw verbinding en probeer het opnieuw.',
  },
};

const pl: TextosDns = {
  tarjeta: {
    nombre: 'DNS domeny',
    descripcion: 'Zobacz rekordy A, AAAA, CNAME, MX, TXT i NS domeny oraz sprawdź jej SPF i DMARC.',
  },
  pestanas: { miRed: 'Moja sieć', dns: 'DNS' },
  claves: 'domena rekordy poczta serwery nazwy',
  intro:
    'Wpisz domenę, aby zobaczyć, dokąd wskazuje, które serwery odbierają jej pocztę i czy jest chroniona przed podszywaniem się.',
  dominio: 'Domena',
  consultar: 'Sprawdź',
  privacidad:
    'Zapytanie trafia do serwerów DNS, których komputer już używa, tak jak przy otwieraniu strony. Nic nie jest zapisywane.',
  servidores: (lista) => `Zapytane serwery: ${lista}`,
  noExiste: 'Serwer DNS podaje, że ta domena nie istnieje. Sprawdź pisownię.',
  registros: 'Rekordy',
  tipos: {
    A: 'Adres IPv4',
    AAAA: 'Adres IPv6',
    CNAME: 'Alias innej nazwy',
    MX: 'Serwery poczty',
    TXT: 'Notatki tekstowe (weryfikacje, SPF…)',
    NS: 'Serwery nazw',
  },
  sinRegistros: 'Brak rekordów',
  sinRespuesta: 'Serwer nie odpowiedział',
  prioridad: (n) => `priorytet ${n}`,
  correo: 'Poczta: SPF i DMARC',
  niveles: { bien: 'Dobrze', aviso: 'Do sprawdzenia', mal: 'Problem', info: 'Brak danych' },
  spf: {
    falta: 'Brak rekordu SPF: każdy może wysyłać pocztę, podszywając się pod tę domenę.',
    varios:
      'Jest więcej niż jeden rekord SPF. Może być tylko jeden: przy kilku serwery poczty uznają go za nieważny.',
    estricto:
      'Kończy się na „-all”: poczta spoza serwerów z listy jest odrzucana. To zalecane ustawienie.',
    suave:
      'Kończy się na „~all”: poczta spoza listy jest oznaczana jako podejrzana, ale dostarczana.',
    neutral: 'Kończy się na „?all”: nie mówi, co zrobić z pocztą spoza listy. Słaba ochrona.',
    abierto: 'Kończy się na „+all”: pozwala wysyłać każdemu. To tak, jakby SPF nie było.',
    redirige: 'Odsyła do SPF innej domeny (redirect). Sprawdź tamtą domenę.',
    sin_all: 'Nie kończy się na „all”: nie mówi, co zrobić z pocztą spoza listy.',
    desconocido: 'Nie udało się odczytać: serwer nie odpowiedział na zapytanie TXT.',
  },
  dmarc: {
    falta:
      'Brak rekordu DMARC: serwery nie wiedzą, co zrobić z pocztą, która nie przechodzi SPF lub DKIM.',
    varios: 'Jest więcej niż jeden rekord DMARC. Może być tylko jeden.',
    vigila:
      'Polityka „none”: tylko obserwuje, niczego nie blokuje. Dobra na początek, ale nie chroni.',
    cuarentena: 'Polityka „quarantine”: poczta, która nie przechodzi, trafia do spamu.',
    rechaza:
      'Polityka „reject”: poczta, która nie przechodzi, jest odrzucana. To najsilniejsza ochrona.',
    invalido: 'Rekord nie zawiera poprawnej polityki „p=” (none, quarantine lub reject).',
    desconocido: 'Nie udało się odczytać: serwer nie odpowiedział.',
  },
  informes: 'Prosi o raporty na adres (rua).',
  copiarTodo: 'Kopiuj wszystko',
  errores: {
    dominio:
      'To nie jest nazwa domeny. Wpisz samą domenę, na przykład example.com, bez https:// i bez ścieżki.',
    sin_servidor: 'Ten komputer nie ma ustawionego żadnego serwera DNS. Sprawdź połączenie.',
    sin_respuesta:
      'Żaden serwer DNS nie odpowiedział na czas. Sprawdź połączenie i spróbuj ponownie.',
  },
};

const ru: TextosDns = {
  tarjeta: {
    nombre: 'DNS домена',
    descripcion:
      'Посмотреть записи A, AAAA, CNAME, MX, TXT и NS домена и проверить его SPF и DMARC.',
  },
  pestanas: { miRed: 'Моя сеть', dns: 'DNS' },
  claves: 'домен записи почта серверы имена',
  intro:
    'Введите домен, чтобы увидеть, куда он указывает, какие серверы принимают его почту и защищён ли он от подделки.',
  dominio: 'Домен',
  consultar: 'Запросить',
  privacidad:
    'Запрос идёт на DNS-серверы, которые ваш компьютер уже использует, как при открытии страницы. Ничего не сохраняется.',
  servidores: (lista) => `Опрошенные серверы: ${lista}`,
  noExiste: 'DNS-сервер сообщает, что такого домена нет. Проверьте написание.',
  registros: 'Записи',
  tipos: {
    A: 'Адрес IPv4',
    AAAA: 'Адрес IPv6',
    CNAME: 'Псевдоним другого имени',
    MX: 'Почтовые серверы',
    TXT: 'Текстовые заметки (проверки, SPF…)',
    NS: 'Серверы имён',
  },
  sinRegistros: 'Записей нет',
  sinRespuesta: 'Сервер не ответил',
  prioridad: (n) => `приоритет ${n}`,
  correo: 'Почта: SPF и DMARC',
  niveles: { bien: 'Хорошо', aviso: 'Проверить', mal: 'Проблема', info: 'Нет данных' },
  spf: {
    falta: 'Записи SPF нет: кто угодно может отправлять почту от имени этого домена.',
    varios:
      'Записей SPF больше одной. Допускается только одна: при нескольких почтовые серверы считают её недействительной.',
    estricto:
      'Заканчивается на «-all»: почта не с серверов из списка отклоняется. Это рекомендуемая настройка.',
    suave:
      'Заканчивается на «~all»: почта не из списка помечается как подозрительная, но доставляется.',
    neutral:
      'Заканчивается на «?all»: не сказано, что делать с почтой не из списка. Защита слабая.',
    abierto: 'Заканчивается на «+all»: отправлять может кто угодно. Это всё равно что без SPF.',
    redirige: 'Ссылается на SPF другого домена (redirect). Запросите тот домен, чтобы проверить.',
    sin_all: 'Не заканчивается на «all»: не сказано, что делать с почтой не из списка.',
    desconocido: 'Не удалось прочитать: сервер не ответил на запрос TXT.',
  },
  dmarc: {
    falta: 'Записи DMARC нет: серверы не знают, что делать с почтой, не прошедшей SPF или DKIM.',
    varios: 'Записей DMARC больше одной. Допускается только одна.',
    vigila:
      'Политика «none»: только наблюдение, ничего не блокируется. Подходит для начала, но не защищает.',
    cuarentena: 'Политика «quarantine»: не прошедшая проверку почта попадает в спам.',
    rechaza:
      'Политика «reject»: не прошедшая проверку почта отклоняется. Это самая сильная защита.',
    invalido: 'В записи нет допустимой политики «p=» (none, quarantine или reject).',
    desconocido: 'Не удалось прочитать: сервер не ответил.',
  },
  informes: 'Запрашивает отчёты на адрес (rua).',
  copiarTodo: 'Копировать всё',
  errores: {
    dominio:
      'Это не имя домена. Введите только домен, например example.com, без https:// и без пути.',
    sin_servidor: 'На этом компьютере не настроен ни один DNS-сервер. Проверьте подключение.',
    sin_respuesta:
      'Ни один DNS-сервер не ответил вовремя. Проверьте подключение и попробуйте снова.',
  },
};

const tr: TextosDns = {
  tarjeta: {
    nombre: 'Bir alan adının DNS kayıtları',
    descripcion:
      'Bir alan adının A, AAAA, CNAME, MX, TXT ve NS kayıtlarını görün; SPF ve DMARC ayarını denetleyin.',
  },
  pestanas: { miRed: 'Ağım', dns: 'DNS' },
  claves: 'alan kayıtlar e-posta sunucular adlar',
  intro:
    'Bir alan adı yazın; nereye yönlendiğini, e-postasını hangi sunucuların aldığını ve sahteciliğe karşı korunup korunmadığını görün.',
  dominio: 'Alan adı',
  consultar: 'Sorgula',
  privacidad:
    'Sorgu, bir sayfa açarken olduğu gibi bilgisayarınızın zaten kullandığı DNS sunucularına gider. Hiçbir şey kaydedilmez.',
  servidores: (lista) => `Sorulan sunucular: ${lista}`,
  noExiste: 'DNS sunucusu bu alan adının olmadığını bildiriyor. Yazımı denetleyin.',
  registros: 'Kayıtlar',
  tipos: {
    A: 'IPv4 adresi',
    AAAA: 'IPv6 adresi',
    CNAME: 'Başka bir adın takma adı',
    MX: 'E-posta sunucuları',
    TXT: 'Metin notları (doğrulamalar, SPF…)',
    NS: 'Ad sunucuları',
  },
  sinRegistros: 'Kayıt yok',
  sinRespuesta: 'Sunucu yanıt vermedi',
  prioridad: (n) => `öncelik ${n}`,
  correo: 'E-posta: SPF ve DMARC',
  niveles: { bien: 'İyi', aviso: 'Gözden geçirin', mal: 'Sorun', info: 'Veri yok' },
  spf: {
    falta: 'SPF kaydı yok: herkes bu alan adı gibi görünerek e-posta gönderebilir.',
    varios:
      'Birden fazla SPF kaydı var. Yalnızca bir tane olabilir: birden fazlaysa e-posta sunucuları geçersiz sayar.',
    estricto:
      '"-all" ile bitiyor: listedeki sunuculardan gelmeyen e-posta reddedilir. Önerilen ayar budur.',
    suave:
      '"~all" ile bitiyor: liste dışından gelen e-posta şüpheli olarak işaretlenir ama teslim edilir.',
    neutral:
      '"?all" ile bitiyor: liste dışından gelen e-postaya ne yapılacağını söylemiyor. Koruma zayıf.',
    abierto: '"+all" ile bitiyor: herkesin göndermesine izin verir. SPF hiç yokmuş gibidir.',
    redirige:
      'Başka bir alan adının SPF kaydına yönlendiriyor (redirect). Denetlemek için o alan adını sorgulayın.',
    sin_all: '"all" ile bitmiyor: liste dışından gelen e-postaya ne yapılacağını söylemiyor.',
    desconocido: 'Okunamadı: sunucu TXT sorgusuna yanıt vermedi.',
  },
  dmarc: {
    falta:
      'DMARC kaydı yok: sunucular SPF veya DKIM denetiminden geçemeyen e-postaya ne yapacağını bilmiyor.',
    varios: 'Birden fazla DMARC kaydı var. Yalnızca bir tane olabilir.',
    vigila:
      '"none" ilkesi: yalnızca izler, hiçbir şeyi engellemez. Başlangıç için uygundur ama korumaz.',
    cuarentena: '"quarantine" ilkesi: denetimden geçemeyen e-posta istenmeyen klasörüne gider.',
    rechaza: '"reject" ilkesi: denetimden geçemeyen e-posta reddedilir. En güçlü koruma budur.',
    invalido: 'Kayıtta geçerli bir "p=" ilkesi yok (none, quarantine veya reject).',
    desconocido: 'Okunamadı: sunucu yanıt vermedi.',
  },
  informes: 'Bir adrese rapor istiyor (rua).',
  copiarTodo: 'Tümünü kopyala',
  errores: {
    dominio:
      'Bu bir alan adı değil. Yalnızca alan adını yazın; örneğin example.com. https:// veya yol eklemeyin.',
    sin_servidor: 'Bu bilgisayarda ayarlı bir DNS sunucusu yok. Bağlantınızı denetleyin.',
    sin_respuesta:
      'Hiçbir DNS sunucusu zamanında yanıt vermedi. Bağlantınızı denetleyip yeniden deneyin.',
  },
};

const uk: TextosDns = {
  tarjeta: {
    nombre: 'DNS домену',
    descripcion:
      'Переглянути записи A, AAAA, CNAME, MX, TXT і NS домену та перевірити його SPF і DMARC.',
  },
  pestanas: { miRed: 'Моя мережа', dns: 'DNS' },
  claves: 'домен записи пошта сервери імена',
  intro:
    'Введіть домен, щоб побачити, куди він вказує, які сервери приймають його пошту і чи захищений він від підробки.',
  dominio: 'Домен',
  consultar: 'Запитати',
  privacidad:
    'Запит іде на DNS-сервери, якими ваш комп’ютер уже користується, як під час відкриття сторінки. Нічого не зберігається.',
  servidores: (lista) => `Опитані сервери: ${lista}`,
  noExiste: 'DNS-сервер повідомляє, що такого домену немає. Перевірте написання.',
  registros: 'Записи',
  tipos: {
    A: 'Адреса IPv4',
    AAAA: 'Адреса IPv6',
    CNAME: 'Псевдонім іншого імені',
    MX: 'Поштові сервери',
    TXT: 'Текстові нотатки (перевірки, SPF…)',
    NS: 'Сервери імен',
  },
  sinRegistros: 'Записів немає',
  sinRespuesta: 'Сервер не відповів',
  prioridad: (n) => `пріоритет ${n}`,
  correo: 'Пошта: SPF і DMARC',
  niveles: { bien: 'Добре', aviso: 'Перевірити', mal: 'Проблема', info: 'Немає даних' },
  spf: {
    falta: 'Запису SPF немає: будь-хто може надсилати пошту від імені цього домену.',
    varios:
      'Записів SPF більше одного. Дозволено лише один: за кількох поштові сервери вважають його недійсним.',
    estricto:
      'Закінчується на «-all»: пошту не з серверів зі списку відхиляють. Це рекомендоване налаштування.',
    suave: 'Закінчується на «~all»: пошту не зі списку позначають як підозрілу, але доставляють.',
    neutral: 'Закінчується на «?all»: не сказано, що робити з поштою не зі списку. Захист слабкий.',
    abierto: 'Закінчується на «+all»: надсилати може будь-хто. Це те саме, що без SPF.',
    redirige: 'Посилається на SPF іншого домену (redirect). Запитайте той домен, щоб перевірити.',
    sin_all: 'Не закінчується на «all»: не сказано, що робити з поштою не зі списку.',
    desconocido: 'Не вдалося прочитати: сервер не відповів на запит TXT.',
  },
  dmarc: {
    falta:
      'Запису DMARC немає: сервери не знають, що робити з поштою, яка не пройшла SPF або DKIM.',
    varios: 'Записів DMARC більше одного. Дозволено лише один.',
    vigila:
      'Політика «none»: лише спостереження, нічого не блокується. Годиться для початку, але не захищає.',
    cuarentena: 'Політика «quarantine»: пошта, що не пройшла перевірку, потрапляє до спаму.',
    rechaza:
      'Політика «reject»: пошту, що не пройшла перевірку, відхиляють. Це найсильніший захист.',
    invalido: 'У записі немає дійсної політики «p=» (none, quarantine або reject).',
    desconocido: 'Не вдалося прочитати: сервер не відповів.',
  },
  informes: 'Просить звіти на адресу (rua).',
  copiarTodo: 'Копіювати все',
  errores: {
    dominio:
      'Це не ім’я домену. Введіть лише домен, наприклад example.com, без https:// і без шляху.',
    sin_servidor: 'На цьому комп’ютері не налаштовано жодного DNS-сервера. Перевірте з’єднання.',
    sin_respuesta: 'Жоден DNS-сервер не відповів вчасно. Перевірте з’єднання і спробуйте ще раз.',
  },
};

const zh: TextosDns = {
  tarjeta: {
    nombre: '域名的 DNS',
    descripcion: '查看域名的 A、AAAA、CNAME、MX、TXT 和 NS 记录，并检查它的 SPF 和 DMARC。',
  },
  pestanas: { miRed: '我的网络', dns: 'DNS' },
  claves: '域名 记录 邮件 服务器 名称服务器',
  intro: '输入一个域名，查看它指向哪里、由哪些服务器接收邮件，以及是否有防伪造保护。',
  dominio: '域名',
  consultar: '查询',
  privacidad: '查询会发送到您的电脑已在使用的 DNS 服务器，与打开网页时一样。不会保存任何内容。',
  servidores: (lista) => `已询问的服务器：${lista}`,
  noExiste: 'DNS 服务器表示这个域名不存在。请检查拼写。',
  registros: '记录',
  tipos: {
    A: 'IPv4 地址',
    AAAA: 'IPv6 地址',
    CNAME: '另一个名称的别名',
    MX: '邮件服务器',
    TXT: '文本备注（验证、SPF 等）',
    NS: '名称服务器',
  },
  sinRegistros: '没有记录',
  sinRespuesta: '服务器没有应答',
  prioridad: (n) => `优先级 ${n}`,
  correo: '邮件：SPF 和 DMARC',
  niveles: { bien: '良好', aviso: '需检查', mal: '有问题', info: '无数据' },
  spf: {
    falta: '没有 SPF 记录：任何人都可以冒充这个域名发送邮件。',
    varios: 'SPF 记录不止一条。只能有一条：有多条时，邮件服务器会把它视为无效。',
    estricto: '以“-all”结尾：不是来自列表中服务器的邮件会被拒收。这是推荐的设置。',
    suave: '以“~all”结尾：不在列表中的邮件会被标记为可疑，但仍会投递。',
    neutral: '以“?all”结尾：没有说明如何处理不在列表中的邮件。保护较弱。',
    abierto: '以“+all”结尾：允许任何人发送。这等于没有 SPF。',
    redirige: '它转交给另一个域名的 SPF（redirect）。请查询那个域名来检查。',
    sin_all: '没有以“all”结尾：没有说明如何处理不在列表中的邮件。',
    desconocido: '无法读取：服务器没有应答 TXT 查询。',
  },
  dmarc: {
    falta: '没有 DMARC 记录：服务器不知道如何处理未通过 SPF 或 DKIM 的邮件。',
    varios: 'DMARC 记录不止一条。只能有一条。',
    vigila: '策略“none”：只监视，不拦截任何邮件。适合起步，但没有保护作用。',
    cuarentena: '策略“quarantine”：未通过的邮件会进入垃圾邮件文件夹。',
    rechaza: '策略“reject”：未通过的邮件会被拒收。这是最强的保护。',
    invalido: '记录中没有有效的“p=”策略（none、quarantine 或 reject）。',
    desconocido: '无法读取：服务器没有应答。',
  },
  informes: '它要求把报告发送到某个地址（rua）。',
  copiarTodo: '全部复制',
  errores: {
    dominio: '这不是域名。请只输入域名，例如 example.com，不要带 https:// 或路径。',
    sin_servidor: '这台电脑没有配置任何 DNS 服务器。请检查网络连接。',
    sin_respuesta: '没有 DNS 服务器及时应答。请检查网络连接后重试。',
  },
};

export const textosDns = { es, en, fr, pt, de, hi, id, it, ja, ko, nl, pl, ru, tr, uk, zh };

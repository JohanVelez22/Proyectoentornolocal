/**
 * Textos de «Revisar archivo», en los 16 idiomas. `es` es la forma de referencia. Los nombres de
 * los antivirus (Microsoft Defender, ClamAV, VirusTotal) no se traducen.
 */
const es = {
  tarjeta: {
    nombre: 'Revisar archivo',
    descripcion: 'Saber si un archivo es limpio, sospechoso o malicioso antes de abrirlo.',
  },
  claves: 'virus antivirus malware amenaza troyano huella seguro descarga',
  intro:
    'Revise un archivo antes de abrirlo. WolfCore Dev no es un antivirus: junta la huella del archivo, el antivirus de su equipo, VirusTotal y unas señales sencillas, y le explica el resultado.',
  honestidad: {
    titulo: 'Qué hace y qué no hace',
    texto:
      'El archivo nunca se abre ni se ejecuta. A VirusTotal solo se envía su huella (un código que lo identifica), salvo que usted decida subirlo. Ningún método detecta todas las amenazas: si un archivo no le inspira confianza, no lo abra aunque salga limpio.',
  },
  soltar: {
    titulo: 'Arrastre un archivo aquí',
    o: 'o',
    elegir: 'Elegir archivo',
    limite: (mb: number) => `Un archivo de hasta ${mb} MB.`,
    suelte: 'Suelte el archivo para revisarlo',
  },
  leyendo: 'Calculando la huella del archivo…',
  errores: {
    noEsArchivo: 'Eso no es un archivo. Elija un archivo, no una carpeta.',
    vacio: 'El archivo está vacío: no hay nada que revisar.',
    grande: (mb: number) => `El archivo pasa de ${mb} MB, el máximo que se puede revisar aquí.`,
    ilegible: 'No se pudo leer el archivo. Compruebe que existe y que tiene permiso para abrirlo.',
    cancelado: 'Se canceló la revisión.',
    varios: 'Suelte un solo archivo.',
  },
  archivo: {
    titulo: 'El archivo',
    tamano: 'Tamaño',
    tipo: 'Tipo real',
    extension: 'Extensión',
    sinExtension: 'sin extensión',
    huella: 'Huella SHA-256',
    copiarHuella: 'Copiar huella',
    ruta: 'Ubicación',
    copiarRuta: 'Copiar la ruta',
    descargado: (sitio: string) => `Descargado de internet, desde ${sitio}.`,
    descargadoSinSitio: 'Descargado de internet.',
  },
  tipos: {
    pe: 'Programa de Windows',
    elf: 'Programa de Linux',
    macho: 'Programa de macOS',
    zip: 'Archivo comprimido ZIP',
    office: 'Documento de Office',
    ole: 'Documento antiguo de Office o instalador',
    pdf: 'Documento PDF',
    script: 'Script (órdenes de texto)',
    lnk: 'Acceso directo de Windows',
    rar: 'Archivo comprimido RAR',
    '7z': 'Archivo comprimido 7z',
    gzip: 'Archivo comprimido gzip',
    imagen: 'Imagen',
    texto: 'Texto',
    desconocido: 'No reconocido',
  },
  veredicto: {
    titulos: {
      limpio: 'Limpio',
      sospechoso: 'Sospechoso',
      malicioso: 'Malicioso',
      desconocido: 'Desconocido',
    },
    resumen: {
      limpio: 'No se encontró nada peligroso.',
      sospechoso: 'Hay motivos para desconfiar. Mire el detalle antes de abrirlo.',
      malicioso: 'Es muy probable que sea dañino. No lo abra.',
      desconocido: 'No hay datos suficientes para saberlo.',
    },
    comprobando: 'Comprobando…',
    porQue: 'Por qué',
    tipoAmenaza: 'Tipo de amenaza',
  },
  motivos: {
    antivirusAmenaza: (motor: string, nombre: string) => `${motor} lo detecta como ${nombre}.`,
    antivirusAmenazaSinNombre: (motor: string) => `${motor} detecta una amenaza.`,
    antivirusLimpio: (motor: string) => `${motor} no encontró amenazas.`,
    vtMuchos: (n: number, total: number) => `${n} de ${total} antivirus de VirusTotal lo detectan.`,
    vtPocos: (n: number, total: number) =>
      `Solo ${n} de ${total} antivirus de VirusTotal lo detectan.`,
    vtSospechoso: (n: number, total: number) =>
      `${n} de ${total} antivirus de VirusTotal lo ven sospechoso.`,
    vtLimpio: (total: number) => `Ninguno de los ${total} antivirus de VirusTotal lo detecta.`,
    vtDesconocido: 'VirusTotal no conoce este archivo: nadie lo ha analizado todavía.',
    senalAlta: (n: number) =>
      n === 1
        ? 'Tiene una señal de engaño (vea «Señales»).'
        : `Tiene ${n} señales de engaño (vea «Señales»).`,
    firmado: (nombre: string) => `Está firmado digitalmente por ${nombre}.`,
    firmadoSinNombre: 'Está firmado digitalmente.',
    posibleFalsoPositivo:
      'Pocas detecciones o un programa firmado: puede ser un falso positivo. Compruébelo en VirusTotal.',
    sinComprobar: 'No se pudo comprobar con ningún antivirus.',
  },
  motores: { defender: 'Microsoft Defender', clamav: 'ClamAV' },
  categorias: {
    ransomware: {
      nombre: 'Ransomware',
      texto: 'Cifra sus archivos y pide dinero por devolverlos.',
    },
    trojan: {
      nombre: 'Troyano',
      texto: 'Se hace pasar por algo útil para colarse y hacer daño a escondidas.',
    },
    backdoor: {
      nombre: 'Puerta trasera',
      texto: 'Deja que otra persona controle su equipo a distancia.',
    },
    spyware: {
      nombre: 'Espía o ladrón de datos',
      texto: 'Roba contraseñas, datos del banco u otra información.',
    },
    worm: { nombre: 'Gusano', texto: 'Se copia solo a otros equipos de la red o por correo.' },
    virus: { nombre: 'Virus', texto: 'Se pega a otros archivos para extenderse.' },
    miner: {
      nombre: 'Minero',
      texto: 'Usa su equipo para minar criptomonedas: lo vuelve lento y gasta luz.',
    },
    downloader: {
      nombre: 'Descargador',
      texto: 'Descarga e instala otros programas dañinos.',
    },
    exploit: {
      nombre: 'Exploit',
      texto: 'Aprovecha un fallo de un programa para entrar en el equipo.',
    },
    hacktool: {
      nombre: 'Herramienta de hacking',
      texto:
        'Sirve para atacar o espiar equipos. A veces la usan administradores, pero conviene saberlo.',
    },
    adware: {
      nombre: 'Adware',
      texto: 'Llena el equipo o el navegador de anuncios.',
    },
    pua: {
      nombre: 'Programa no deseado (PUA)',
      texto:
        'No es un virus, pero hace cosas que quizá no quiere: barras, anuncios u otros programas añadidos.',
    },
    phishing: {
      nombre: 'Engaño (phishing)',
      texto: 'Imita a un banco o servicio conocido para robarle sus datos.',
    },
    test: {
      nombre: 'Archivo de prueba',
      texto: 'Es un archivo inofensivo que se usa para comprobar que el antivirus funciona.',
    },
    packed: {
      nombre: 'Empaquetado',
      texto:
        'Está comprimido o protegido para ocultar su contenido. Muchos programas legítimos también lo hacen: es un falso positivo habitual.',
    },
    other: { nombre: 'Otro', texto: 'Un tipo de amenaza que no tiene explicación sencilla.' },
  },
  contadores: {
    titulo: 'Resultado de VirusTotal',
    malicioso: 'Malicioso',
    sospechoso: 'Sospechoso',
    inofensivo: 'Inofensivo',
    sinDetectar: 'Sin detectar',
    deTotal: (total: number) => `de ${total} antivirus`,
  },
  antivirus: {
    titulo: 'Antivirus de su equipo',
    revisando: (motor: string) => `${motor} está revisando el archivo…`,
    limpio: (motor: string) => `${motor} no encontró amenazas.`,
    amenaza: (motor: string) => `${motor} encontró:`,
    sinNombre: 'una amenaza sin nombre',
    desactivado: (motor: string) =>
      `${motor} está desactivado o lo sustituye otro antivirus. Revise el archivo con ese antivirus.`,
    noHayDefender: 'No se encontró Microsoft Defender en este equipo.',
    noInstalado:
      'ClamAV no está instalado. Puede instalarlo usted con una de estas órdenes en una terminal:',
    error: (codigo: number) => `El antivirus terminó con un error (código ${codigo}).`,
    cambiado: 'El archivo cambió después de revisarlo. Revíselo otra vez.',
    caducado: 'Esta revisión ya no está disponible. Elija el archivo otra vez.',
    cancelado: 'Se canceló el análisis.',
    repetir: 'Analizar de nuevo',
    nota: 'Solo se lee su resultado: no se cambia nada del antivirus ni se mueve el archivo.',
  },
  vt: {
    titulo: 'VirusTotal',
    explicacion:
      'VirusTotal revisa archivos con unos 70 antivirus. Con su clave gratuita, WolfCore Dev le pregunta por la huella y le muestra el resultado aquí.',
    sinClave: 'Sin clave, puede ver el resultado en la web de VirusTotal.',
    clave: 'Clave de la API de VirusTotal',
    claveMarcador: 'Pegue aquí su clave',
    guardarClave: 'Guardar clave',
    conseguirClave: 'Conseguir una clave gratis',
    claveGuardada: (final: string) => `Clave guardada (termina en ${final}).`,
    quitarClave: 'Quitar clave',
    claveFormato: 'Esa clave no parece de VirusTotal: son letras y números, sin espacios.',
    sinCifrado: 'Este equipo no puede guardar claves cifradas, así que la clave no se guardó.',
    claveNota:
      'Se guarda cifrada en este equipo y solo se envía a virustotal.com. El plan gratis permite 4 consultas por minuto y 500 al día.',
    consultando: 'Consultando VirusTotal…',
    consultar: 'Consultar de nuevo',
    ver: 'Ver en VirusTotal',
    desconocido: 'VirusTotal no conoce este archivo. Puede subirlo para que lo analicen.',
    fallos: {
      sinClave: 'Guarde su clave de VirusTotal para consultar aquí.',
      claveInvalida: 'VirusTotal no acepta la clave. Revísela o pegue otra.',
      cuota:
        'Se acabó la cuota de VirusTotal (plan gratis: 4 consultas por minuto y 500 al día). Espere un minuto y vuelva a intentarlo.',
      sinRed: 'No se pudo conectar con VirusTotal. Compruebe la conexión a internet.',
      plazo: 'VirusTotal tardó demasiado en responder. Inténtelo de nuevo.',
      respuestaRara: 'VirusTotal respondió algo inesperado. Inténtelo más tarde.',
      cancelado: 'Se canceló la consulta.',
      caducado: 'Esta revisión ya no está disponible. Elija el archivo otra vez.',
    },
    detalle: {
      etiqueta: 'Nombre de la amenaza',
      familias: 'Familias',
      nombre: 'Nombre conocido',
      tipo: 'Tipo según VirusTotal',
      primeraVez: 'Visto por primera vez',
      ultimo: 'Último análisis',
      reputacion: 'Reputación',
      firma: 'Firma digital',
      sinFirma: 'Sin firma digital',
      motores: (n: number) => `Antivirus que lo detectan (${n})`,
      sinDetecciones: 'Ningún antivirus lo detecta.',
      sospechoso: 'sospechoso',
      sinNombre: 'sin nombre',
    },
    firmaNota:
      'La firma digital es la que informa VirusTotal; WolfCore Dev no la comprueba en su equipo.',
  },
  subir: {
    boton: 'Subir a VirusTotal',
    confirmarTitulo: '¿Subir el archivo a VirusTotal?',
    confirmarTexto:
      'Lo que suba queda guardado en VirusTotal y lo pueden descargar sus clientes (empresas de seguridad e investigadores). No suba documentos con datos personales, contraseñas ni nada privado.',
    confirmar: 'Subir',
    subiendo: 'Subiendo el archivo…',
    enCola: 'En la cola de VirusTotal…',
    analizando: 'VirusTotal lo está analizando…',
    esperar: 'Dejar de esperar',
    tarda: 'El análisis sigue en VirusTotal. Consulte de nuevo en unos minutos.',
    fallos: {
      sinConfirmar: 'No se subió nada: hace falta su confirmación.',
      grande: 'El archivo es demasiado grande para subirlo a VirusTotal.',
      cambiado: 'El archivo cambió después de revisarlo: no se subió. Revíselo otra vez.',
      ilegible: 'No se pudo leer el archivo para subirlo.',
    },
  },
  senales: {
    titulo: 'Señales',
    nota: 'Pistas sencillas que WolfCore Dev mira por su cuenta. No son un veredicto: ayudan a decidir.',
    ninguna: 'No se vio ninguna señal rara.',
    niveles: { alta: 'Importante', media: 'A tener en cuenta', info: 'Informativa' },
    textos: {
      dobleExtension: (dato: string) =>
        `El nombre tiene dos extensiones (${dato}): parece un documento, pero se abre como programa. Es un truco habitual.`,
      caracterRtl:
        'El nombre lleva un carácter invisible que da la vuelta al texto para esconder la extensión real.',
      ejecutableDisfrazado: (dato: string) =>
        dato
          ? `Por dentro es un programa, aunque su extensión (.${dato}) dice que es otra cosa.`
          : 'Por dentro es un programa, aunque no tiene extensión de programa.',
      scriptDescargado: (dato: string) =>
        `Es un script descargado de internet${dato ? ` (${dato})` : ''}. Al abrirlo ejecuta órdenes en su equipo.`,
      ejecutableDescargado: (dato: string) =>
        `Es un programa descargado de internet${dato ? ` (${dato})` : ''}. Ábralo solo si confía en el sitio.`,
      macrosOffice:
        'Tiene macros: pequeños programas dentro del documento. Si no las espera, no las active.',
      pdfActivo: (dato: string) =>
        `El PDF puede ejecutar acciones o lleva archivos dentro (${dato}).`,
      extensionRiesgo: (dato: string) =>
        `Los archivos .${dato} pueden ejecutar órdenes al abrirlos.`,
    },
  },
  acciones: {
    titulo: 'Qué hacer',
    papelera: 'Mover a la papelera',
    abrirCarpeta: 'Abrir carpeta',
    otro: 'Revisar otro',
    confirmarTitulo: '¿Mover el archivo a la papelera?',
    confirmarTexto: (nombre: string) =>
      `«${nombre}» irá a la papelera del sistema. Si se equivoca, podrá recuperarlo desde allí.`,
    confirmar: 'Mover a la papelera',
    enPapelera: 'El archivo está en la papelera.',
    fallos: {
      sinConfirmar: 'No se movió nada: hace falta su confirmación.',
      caducado: 'Esta revisión ya no está disponible. Elija el archivo otra vez.',
      cambiado: 'El archivo cambió después de revisarlo: no se movió. Revíselo otra vez.',
      sinPapelera:
        'No se pudo mover a la papelera (por ejemplo, en una memoria USB o una unidad de red). No se borró nada.',
    },
    nunca: 'WolfCore Dev nunca abre, ejecuta ni borra el archivo por su cuenta.',
  },
};

export type TextosRevisarArchivo = typeof es;

const en: TextosRevisarArchivo = {
  tarjeta: {
    nombre: 'Check file',
    descripcion: 'Find out whether a file is clean, suspicious or malicious before opening it.',
  },
  claves: 'virus antivirus malware threat trojan hash safe download scan',
  intro:
    'Check a file before you open it. WolfCore Dev is not an antivirus: it combines the file hash, your computer’s antivirus, VirusTotal and a few simple signals, and explains the result.',
  honestidad: {
    titulo: 'What it does and what it does not',
    texto:
      'The file is never opened or run. Only its hash (a code that identifies it) is sent to VirusTotal, unless you decide to upload it. No method catches every threat: if you do not trust a file, do not open it even if it comes out clean.',
  },
  soltar: {
    titulo: 'Drag a file here',
    o: 'or',
    elegir: 'Choose file',
    limite: (mb) => `One file up to ${mb} MB.`,
    suelte: 'Drop the file to check it',
  },
  leyendo: 'Calculating the file hash…',
  errores: {
    noEsArchivo: 'That is not a file. Choose a file, not a folder.',
    vacio: 'The file is empty: there is nothing to check.',
    grande: (mb) => `The file is over ${mb} MB, the most that can be checked here.`,
    ilegible: 'The file could not be read. Check that it exists and that you can open it.',
    cancelado: 'The check was cancelled.',
    varios: 'Drop a single file.',
  },
  archivo: {
    titulo: 'The file',
    tamano: 'Size',
    tipo: 'Real type',
    extension: 'Extension',
    sinExtension: 'no extension',
    huella: 'SHA-256 hash',
    copiarHuella: 'Copy hash',
    ruta: 'Location',
    copiarRuta: 'Copy the path',
    descargado: (sitio) => `Downloaded from the internet, from ${sitio}.`,
    descargadoSinSitio: 'Downloaded from the internet.',
  },
  tipos: {
    pe: 'Windows program',
    elf: 'Linux program',
    macho: 'macOS program',
    zip: 'ZIP archive',
    office: 'Office document',
    ole: 'Old Office document or installer',
    pdf: 'PDF document',
    script: 'Script (text commands)',
    lnk: 'Windows shortcut',
    rar: 'RAR archive',
    '7z': '7z archive',
    gzip: 'gzip archive',
    imagen: 'Image',
    texto: 'Text',
    desconocido: 'Not recognised',
  },
  veredicto: {
    titulos: {
      limpio: 'Clean',
      sospechoso: 'Suspicious',
      malicioso: 'Malicious',
      desconocido: 'Unknown',
    },
    resumen: {
      limpio: 'Nothing dangerous was found.',
      sospechoso: 'There are reasons to be careful. Look at the details before opening it.',
      malicioso: 'It is very likely harmful. Do not open it.',
      desconocido: 'There is not enough data to tell.',
    },
    comprobando: 'Checking…',
    porQue: 'Why',
    tipoAmenaza: 'Type of threat',
  },
  motivos: {
    antivirusAmenaza: (motor, nombre) => `${motor} detects it as ${nombre}.`,
    antivirusAmenazaSinNombre: (motor) => `${motor} detects a threat.`,
    antivirusLimpio: (motor) => `${motor} found no threats.`,
    vtMuchos: (n, total) => `${n} of ${total} VirusTotal antiviruses detect it.`,
    vtPocos: (n, total) => `Only ${n} of ${total} VirusTotal antiviruses detect it.`,
    vtSospechoso: (n, total) => `${n} of ${total} VirusTotal antiviruses find it suspicious.`,
    vtLimpio: (total) => `None of the ${total} VirusTotal antiviruses detect it.`,
    vtDesconocido: 'VirusTotal does not know this file: nobody has analysed it yet.',
    senalAlta: (n) =>
      n === 1
        ? 'It has one sign of deception (see “Signals”).'
        : `It has ${n} signs of deception (see “Signals”).`,
    firmado: (nombre) => `It is digitally signed by ${nombre}.`,
    firmadoSinNombre: 'It is digitally signed.',
    posibleFalsoPositivo:
      'Few detections or a signed program: it may be a false positive. Check it on VirusTotal.',
    sinComprobar: 'It could not be checked with any antivirus.',
  },
  motores: { defender: 'Microsoft Defender', clamav: 'ClamAV' },
  categorias: {
    ransomware: {
      nombre: 'Ransomware',
      texto: 'Encrypts your files and asks for money to give them back.',
    },
    trojan: {
      nombre: 'Trojan',
      texto: 'Pretends to be something useful to sneak in and do harm in secret.',
    },
    backdoor: { nombre: 'Backdoor', texto: 'Lets someone else control your computer remotely.' },
    spyware: {
      nombre: 'Spyware or data stealer',
      texto: 'Steals passwords, bank details or other information.',
    },
    worm: { nombre: 'Worm', texto: 'Copies itself to other computers on the network or by email.' },
    virus: { nombre: 'Virus', texto: 'Attaches itself to other files to spread.' },
    miner: {
      nombre: 'Miner',
      texto: 'Uses your computer to mine cryptocurrency: it slows it down and uses power.',
    },
    downloader: { nombre: 'Downloader', texto: 'Downloads and installs other harmful programs.' },
    exploit: { nombre: 'Exploit', texto: 'Uses a flaw in a program to get into the computer.' },
    hacktool: {
      nombre: 'Hacking tool',
      texto:
        'Used to attack or spy on computers. Administrators sometimes use it, but it is worth knowing.',
    },
    adware: { nombre: 'Adware', texto: 'Fills your computer or browser with ads.' },
    pua: {
      nombre: 'Unwanted program (PUA)',
      texto: 'Not a virus, but it does things you may not want: toolbars, ads or extra programs.',
    },
    phishing: {
      nombre: 'Phishing',
      texto: 'Imitates a bank or well-known service to steal your details.',
    },
    test: { nombre: 'Test file', texto: 'A harmless file used to check that the antivirus works.' },
    packed: {
      nombre: 'Packed',
      texto:
        'It is compressed or protected to hide its content. Many legitimate programs do this too: a common false positive.',
    },
    other: { nombre: 'Other', texto: 'A type of threat with no simple explanation.' },
  },
  contadores: {
    titulo: 'VirusTotal result',
    malicioso: 'Malicious',
    sospechoso: 'Suspicious',
    inofensivo: 'Harmless',
    sinDetectar: 'Undetected',
    deTotal: (total) => `of ${total} antiviruses`,
  },
  antivirus: {
    titulo: 'Your computer’s antivirus',
    revisando: (motor) => `${motor} is checking the file…`,
    limpio: (motor) => `${motor} found no threats.`,
    amenaza: (motor) => `${motor} found:`,
    sinNombre: 'an unnamed threat',
    desactivado: (motor) =>
      `${motor} is turned off or replaced by another antivirus. Check the file with that antivirus.`,
    noHayDefender: 'Microsoft Defender was not found on this computer.',
    noInstalado:
      'ClamAV is not installed. You can install it yourself with one of these commands in a terminal:',
    error: (codigo) => `The antivirus ended with an error (code ${codigo}).`,
    cambiado: 'The file changed after it was checked. Check it again.',
    caducado: 'This check is no longer available. Choose the file again.',
    cancelado: 'The scan was cancelled.',
    repetir: 'Scan again',
    nota: 'Only its result is read: nothing in the antivirus is changed and the file is not moved.',
  },
  vt: {
    titulo: 'VirusTotal',
    explicacion:
      'VirusTotal checks files with about 70 antiviruses. With your free key, WolfCore Dev asks it about the hash and shows the result here.',
    sinClave: 'Without a key, you can see the result on the VirusTotal website.',
    clave: 'VirusTotal API key',
    claveMarcador: 'Paste your key here',
    guardarClave: 'Save key',
    conseguirClave: 'Get a free key',
    claveGuardada: (final) => `Key saved (ends in ${final}).`,
    quitarClave: 'Remove key',
    claveFormato:
      'That does not look like a VirusTotal key: it is letters and numbers, without spaces.',
    sinCifrado: 'This computer cannot store encrypted keys, so the key was not saved.',
    claveNota:
      'It is stored encrypted on this computer and only sent to virustotal.com. The free plan allows 4 lookups per minute and 500 per day.',
    consultando: 'Asking VirusTotal…',
    consultar: 'Ask again',
    ver: 'View on VirusTotal',
    desconocido: 'VirusTotal does not know this file. You can upload it to have it analysed.',
    fallos: {
      sinClave: 'Save your VirusTotal key to look it up here.',
      claveInvalida: 'VirusTotal does not accept the key. Check it or paste another one.',
      cuota:
        'The VirusTotal quota is used up (free plan: 4 lookups per minute and 500 per day). Wait a minute and try again.',
      sinRed: 'Could not connect to VirusTotal. Check your internet connection.',
      plazo: 'VirusTotal took too long to answer. Try again.',
      respuestaRara: 'VirusTotal gave an unexpected answer. Try again later.',
      cancelado: 'The lookup was cancelled.',
      caducado: 'This check is no longer available. Choose the file again.',
    },
    detalle: {
      etiqueta: 'Threat name',
      familias: 'Families',
      nombre: 'Known name',
      tipo: 'Type according to VirusTotal',
      primeraVez: 'First seen',
      ultimo: 'Last analysis',
      reputacion: 'Reputation',
      firma: 'Digital signature',
      sinFirma: 'No digital signature',
      motores: (n) => `Antiviruses that detect it (${n})`,
      sinDetecciones: 'No antivirus detects it.',
      sospechoso: 'suspicious',
      sinNombre: 'no name',
    },
    firmaNota:
      'The digital signature is the one VirusTotal reports; WolfCore Dev does not verify it on your computer.',
  },
  subir: {
    boton: 'Upload to VirusTotal',
    confirmarTitulo: 'Upload the file to VirusTotal?',
    confirmarTexto:
      'What you upload is stored at VirusTotal and its customers (security companies and researchers) can download it. Do not upload documents with personal data, passwords or anything private.',
    confirmar: 'Upload',
    subiendo: 'Uploading the file…',
    enCola: 'In the VirusTotal queue…',
    analizando: 'VirusTotal is analysing it…',
    esperar: 'Stop waiting',
    tarda: 'The analysis is still running at VirusTotal. Ask again in a few minutes.',
    fallos: {
      sinConfirmar: 'Nothing was uploaded: your confirmation is needed.',
      grande: 'The file is too large to upload to VirusTotal.',
      cambiado: 'The file changed after it was checked: it was not uploaded. Check it again.',
      ilegible: 'The file could not be read to upload it.',
    },
  },
  senales: {
    titulo: 'Signals',
    nota: 'Simple clues WolfCore Dev looks at on its own. They are not a verdict: they help you decide.',
    ninguna: 'No unusual signal was seen.',
    niveles: { alta: 'Important', media: 'Worth noting', info: 'For information' },
    textos: {
      dobleExtension: (dato) =>
        `The name has two extensions (${dato}): it looks like a document, but it opens as a program. This is a common trick.`,
      caracterRtl:
        'The name contains an invisible character that reverses the text to hide the real extension.',
      ejecutableDisfrazado: (dato) =>
        dato
          ? `Inside it is a program, although its extension (.${dato}) says it is something else.`
          : 'Inside it is a program, although it has no program extension.',
      scriptDescargado: (dato) =>
        `It is a script downloaded from the internet${dato ? ` (${dato})` : ''}. Opening it runs commands on your computer.`,
      ejecutableDescargado: (dato) =>
        `It is a program downloaded from the internet${dato ? ` (${dato})` : ''}. Only open it if you trust the site.`,
      macrosOffice:
        'It has macros: small programs inside the document. If you do not expect them, do not enable them.',
      pdfActivo: (dato) => `The PDF can run actions or carries files inside (${dato}).`,
      extensionRiesgo: (dato) => `.${dato} files can run commands when opened.`,
    },
  },
  acciones: {
    titulo: 'What to do',
    papelera: 'Move to the trash',
    abrirCarpeta: 'Open folder',
    otro: 'Check another',
    confirmarTitulo: 'Move the file to the trash?',
    confirmarTexto: (nombre) =>
      `“${nombre}” will go to the system trash. If you make a mistake, you can restore it from there.`,
    confirmar: 'Move to the trash',
    enPapelera: 'The file is in the trash.',
    fallos: {
      sinConfirmar: 'Nothing was moved: your confirmation is needed.',
      caducado: 'This check is no longer available. Choose the file again.',
      cambiado: 'The file changed after it was checked: it was not moved. Check it again.',
      sinPapelera:
        'It could not be moved to the trash (for example, on a USB stick or a network drive). Nothing was deleted.',
    },
    nunca: 'WolfCore Dev never opens, runs or deletes the file on its own.',
  },
};

const fr: TextosRevisarArchivo = {
  tarjeta: {
    nombre: 'Vérifier un fichier',
    descripcion: 'Savoir si un fichier est sain, suspect ou malveillant avant de l’ouvrir.',
  },
  claves: 'virus antivirus malware menace cheval de Troie empreinte sûr téléchargement analyse',
  intro:
    'Vérifiez un fichier avant de l’ouvrir. WolfCore Dev n’est pas un antivirus : il réunit l’empreinte du fichier, l’antivirus de votre ordinateur, VirusTotal et quelques indices simples, puis vous explique le résultat.',
  honestidad: {
    titulo: 'Ce qu’il fait et ce qu’il ne fait pas',
    texto:
      'Le fichier n’est jamais ouvert ni exécuté. Seule son empreinte (un code qui l’identifie) est envoyée à VirusTotal, sauf si vous décidez de l’envoyer. Aucune méthode ne détecte toutes les menaces : si un fichier ne vous inspire pas confiance, ne l’ouvrez pas, même s’il ressort comme sain.',
  },
  soltar: {
    titulo: 'Faites glisser un fichier ici',
    o: 'ou',
    elegir: 'Choisir un fichier',
    limite: (mb) => `Un fichier de ${mb} Mo au maximum.`,
    suelte: 'Déposez le fichier pour le vérifier',
  },
  leyendo: 'Calcul de l’empreinte du fichier…',
  errores: {
    noEsArchivo: 'Ce n’est pas un fichier. Choisissez un fichier, pas un dossier.',
    vacio: 'Le fichier est vide : il n’y a rien à vérifier.',
    grande: (mb) => `Le fichier dépasse ${mb} Mo, le maximum qui peut être vérifié ici.`,
    ilegible:
      'Impossible de lire le fichier. Vérifiez qu’il existe et que vous avez le droit de l’ouvrir.',
    cancelado: 'La vérification a été annulée.',
    varios: 'Déposez un seul fichier.',
  },
  archivo: {
    titulo: 'Le fichier',
    tamano: 'Taille',
    tipo: 'Type réel',
    extension: 'Extension',
    sinExtension: 'aucune extension',
    huella: 'Empreinte SHA-256',
    copiarHuella: 'Copier l’empreinte',
    ruta: 'Emplacement',
    copiarRuta: 'Copier le chemin',
    descargado: (sitio) => `Téléchargé depuis internet, depuis ${sitio}.`,
    descargadoSinSitio: 'Téléchargé depuis internet.',
  },
  tipos: {
    pe: 'Programme Windows',
    elf: 'Programme Linux',
    macho: 'Programme macOS',
    zip: 'Archive compressée ZIP',
    office: 'Document Office',
    ole: 'Ancien document Office ou programme d’installation',
    pdf: 'Document PDF',
    script: 'Script (commandes en texte)',
    lnk: 'Raccourci Windows',
    rar: 'Archive compressée RAR',
    '7z': 'Archive compressée 7z',
    gzip: 'Archive compressée gzip',
    imagen: 'Image',
    texto: 'Texte',
    desconocido: 'Non reconnu',
  },
  veredicto: {
    titulos: {
      limpio: 'Sain',
      sospechoso: 'Suspect',
      malicioso: 'Malveillant',
      desconocido: 'Inconnu',
    },
    resumen: {
      limpio: 'Rien de dangereux n’a été trouvé.',
      sospechoso: 'Il y a des raisons de se méfier. Regardez le détail avant de l’ouvrir.',
      malicioso: 'Il est très probablement nuisible. Ne l’ouvrez pas.',
      desconocido: 'Les données sont insuffisantes pour le savoir.',
    },
    comprobando: 'Vérification…',
    porQue: 'Pourquoi',
    tipoAmenaza: 'Type de menace',
  },
  motivos: {
    antivirusAmenaza: (motor, nombre) => `${motor} le détecte comme ${nombre}.`,
    antivirusAmenazaSinNombre: (motor) => `${motor} détecte une menace.`,
    antivirusLimpio: (motor) => `${motor} n’a trouvé aucune menace.`,
    vtMuchos: (n, total) => `${n} antivirus de VirusTotal sur ${total} le détectent.`,
    vtPocos: (n, total) => `Seuls ${n} antivirus de VirusTotal sur ${total} le détectent.`,
    vtSospechoso: (n, total) => `${n} antivirus de VirusTotal sur ${total} le jugent suspect.`,
    vtLimpio: (total) => `Aucun des ${total} antivirus de VirusTotal ne le détecte.`,
    vtDesconocido: 'VirusTotal ne connaît pas ce fichier : personne ne l’a encore analysé.',
    senalAlta: (n) =>
      n === 1
        ? 'Il présente un signe de tromperie (voir « Indices »).'
        : `Il présente ${n} signes de tromperie (voir « Indices »).`,
    firmado: (nombre) => `Il est signé numériquement par ${nombre}.`,
    firmadoSinNombre: 'Il est signé numériquement.',
    posibleFalsoPositivo:
      'Peu de détections ou un programme signé : il peut s’agir d’un faux positif. Vérifiez-le sur VirusTotal.',
    sinComprobar: 'Aucun antivirus n’a pu le vérifier.',
  },
  motores: { defender: 'Microsoft Defender', clamav: 'ClamAV' },
  categorias: {
    ransomware: {
      nombre: 'Rançongiciel',
      texto: 'Chiffre vos fichiers et exige de l’argent pour les rendre.',
    },
    trojan: {
      nombre: 'Cheval de Troie',
      texto:
        'Se fait passer pour quelque chose d’utile afin de s’introduire et de nuire en cachette.',
    },
    backdoor: {
      nombre: 'Porte dérobée',
      texto: 'Permet à une autre personne de contrôler votre ordinateur à distance.',
    },
    spyware: {
      nombre: 'Logiciel espion ou voleur de données',
      texto: 'Vole des mots de passe, des données bancaires ou d’autres informations.',
    },
    worm: {
      nombre: 'Ver',
      texto: 'Se copie tout seul sur d’autres ordinateurs du réseau ou par e-mail.',
    },
    virus: { nombre: 'Virus', texto: 'S’attache à d’autres fichiers pour se propager.' },
    miner: {
      nombre: 'Mineur',
      texto:
        'Utilise votre ordinateur pour miner des cryptomonnaies : il le ralentit et consomme de l’électricité.',
    },
    downloader: {
      nombre: 'Téléchargeur',
      texto: 'Télécharge et installe d’autres programmes nuisibles.',
    },
    exploit: {
      nombre: 'Exploit',
      texto: 'Profite d’une faille d’un programme pour entrer dans l’ordinateur.',
    },
    hacktool: {
      nombre: 'Outil de piratage',
      texto:
        'Sert à attaquer ou espionner des ordinateurs. Des administrateurs l’utilisent parfois, mais il vaut mieux le savoir.',
    },
    adware: {
      nombre: 'Logiciel publicitaire',
      texto: 'Remplit votre ordinateur ou votre navigateur de publicités.',
    },
    pua: {
      nombre: 'Programme indésirable (PUA)',
      texto:
        'Ce n’est pas un virus, mais il fait des choses que vous ne souhaitez peut-être pas : barres d’outils, publicités ou programmes ajoutés.',
    },
    phishing: {
      nombre: 'Hameçonnage (phishing)',
      texto: 'Imite une banque ou un service connu pour voler vos données.',
    },
    test: {
      nombre: 'Fichier de test',
      texto: 'Un fichier inoffensif qui sert à vérifier que l’antivirus fonctionne.',
    },
    packed: {
      nombre: 'Empaqueté',
      texto:
        'Il est compressé ou protégé pour cacher son contenu. Beaucoup de programmes légitimes le font aussi : c’est un faux positif fréquent.',
    },
    other: { nombre: 'Autre', texto: 'Un type de menace sans explication simple.' },
  },
  contadores: {
    titulo: 'Résultat de VirusTotal',
    malicioso: 'Malveillant',
    sospechoso: 'Suspect',
    inofensivo: 'Inoffensif',
    sinDetectar: 'Non détecté',
    deTotal: (total) => `sur ${total} antivirus`,
  },
  antivirus: {
    titulo: 'Antivirus de votre ordinateur',
    revisando: (motor) => `${motor} vérifie le fichier…`,
    limpio: (motor) => `${motor} n’a trouvé aucune menace.`,
    amenaza: (motor) => `${motor} a trouvé :`,
    sinNombre: 'une menace sans nom',
    desactivado: (motor) =>
      `${motor} est désactivé ou remplacé par un autre antivirus. Vérifiez le fichier avec cet antivirus.`,
    noHayDefender: 'Microsoft Defender est introuvable sur cet ordinateur.',
    noInstalado:
      'ClamAV n’est pas installé. Vous pouvez l’installer vous-même avec l’une de ces commandes dans un terminal :',
    error: (codigo) => `L’antivirus s’est terminé avec une erreur (code ${codigo}).`,
    cambiado: 'Le fichier a changé après sa vérification. Vérifiez-le à nouveau.',
    caducado: 'Cette vérification n’est plus disponible. Choisissez à nouveau le fichier.',
    cancelado: 'L’analyse a été annulée.',
    repetir: 'Analyser à nouveau',
    nota: 'Seul son résultat est lu : rien n’est modifié dans l’antivirus et le fichier n’est pas déplacé.',
  },
  vt: {
    titulo: 'VirusTotal',
    explicacion:
      'VirusTotal vérifie les fichiers avec environ 70 antivirus. Avec votre clé gratuite, WolfCore Dev l’interroge sur l’empreinte et affiche le résultat ici.',
    sinClave: 'Sans clé, vous pouvez voir le résultat sur le site de VirusTotal.',
    clave: 'Clé d’API VirusTotal',
    claveMarcador: 'Collez votre clé ici',
    guardarClave: 'Enregistrer la clé',
    conseguirClave: 'Obtenir une clé gratuite',
    claveGuardada: (final) => `Clé enregistrée (se termine par ${final}).`,
    quitarClave: 'Supprimer la clé',
    claveFormato:
      'Cela ne ressemble pas à une clé VirusTotal : ce sont des lettres et des chiffres, sans espaces.',
    sinCifrado:
      'Cet ordinateur ne peut pas enregistrer de clés chiffrées ; la clé n’a donc pas été enregistrée.',
    claveNota:
      'Elle est enregistrée chiffrée sur cet ordinateur et n’est envoyée qu’à virustotal.com. L’offre gratuite permet 4 requêtes par minute et 500 par jour.',
    consultando: 'Interrogation de VirusTotal…',
    consultar: 'Interroger à nouveau',
    ver: 'Voir sur VirusTotal',
    desconocido:
      'VirusTotal ne connaît pas ce fichier. Vous pouvez l’envoyer pour le faire analyser.',
    fallos: {
      sinClave: 'Enregistrez votre clé VirusTotal pour consulter le résultat ici.',
      claveInvalida: 'VirusTotal n’accepte pas la clé. Vérifiez-la ou collez-en une autre.',
      cuota:
        'Le quota de VirusTotal est épuisé (offre gratuite : 4 requêtes par minute et 500 par jour). Attendez une minute et réessayez.',
      sinRed: 'Connexion à VirusTotal impossible. Vérifiez votre connexion internet.',
      plazo: 'VirusTotal a mis trop de temps à répondre. Réessayez.',
      respuestaRara: 'VirusTotal a donné une réponse inattendue. Réessayez plus tard.',
      cancelado: 'La requête a été annulée.',
      caducado: 'Cette vérification n’est plus disponible. Choisissez à nouveau le fichier.',
    },
    detalle: {
      etiqueta: 'Nom de la menace',
      familias: 'Familles',
      nombre: 'Nom connu',
      tipo: 'Type selon VirusTotal',
      primeraVez: 'Vu pour la première fois',
      ultimo: 'Dernière analyse',
      reputacion: 'Réputation',
      firma: 'Signature numérique',
      sinFirma: 'Aucune signature numérique',
      motores: (n) => `Antivirus qui le détectent (${n})`,
      sinDetecciones: 'Aucun antivirus ne le détecte.',
      sospechoso: 'suspect',
      sinNombre: 'sans nom',
    },
    firmaNota:
      'La signature numérique est celle indiquée par VirusTotal ; WolfCore Dev ne la vérifie pas sur votre ordinateur.',
  },
  subir: {
    boton: 'Envoyer à VirusTotal',
    confirmarTitulo: 'Envoyer le fichier à VirusTotal ?',
    confirmarTexto:
      'Ce que vous envoyez est conservé par VirusTotal et ses clients (entreprises de sécurité et chercheurs) peuvent le télécharger. N’envoyez pas de documents contenant des données personnelles, des mots de passe ou quoi que ce soit de privé.',
    confirmar: 'Envoyer',
    subiendo: 'Envoi du fichier…',
    enCola: 'Dans la file d’attente de VirusTotal…',
    analizando: 'VirusTotal l’analyse…',
    esperar: 'Ne plus attendre',
    tarda: 'L’analyse se poursuit chez VirusTotal. Consultez à nouveau dans quelques minutes.',
    fallos: {
      sinConfirmar: 'Rien n’a été envoyé : votre confirmation est nécessaire.',
      grande: 'Le fichier est trop volumineux pour être envoyé à VirusTotal.',
      cambiado:
        'Le fichier a changé après sa vérification : il n’a pas été envoyé. Vérifiez-le à nouveau.',
      ilegible: 'Impossible de lire le fichier pour l’envoyer.',
    },
  },
  senales: {
    titulo: 'Indices',
    nota: 'Des indices simples que WolfCore Dev examine de lui-même. Ce n’est pas un verdict : ils vous aident à décider.',
    ninguna: 'Aucun indice inhabituel n’a été relevé.',
    niveles: { alta: 'Important', media: 'À prendre en compte', info: 'Pour information' },
    textos: {
      dobleExtension: (dato) =>
        `Le nom a deux extensions (${dato}) : il ressemble à un document, mais s’ouvre comme un programme. C’est une ruse courante.`,
      caracterRtl:
        'Le nom contient un caractère invisible qui inverse le texte pour cacher la véritable extension.',
      ejecutableDisfrazado: (dato) =>
        dato
          ? `À l’intérieur, c’est un programme, alors que son extension (.${dato}) indique autre chose.`
          : 'À l’intérieur, c’est un programme, alors qu’il n’a pas d’extension de programme.',
      scriptDescargado: (dato) =>
        `C’est un script téléchargé depuis internet${dato ? ` (${dato})` : ''}. Son ouverture exécute des commandes sur votre ordinateur.`,
      ejecutableDescargado: (dato) =>
        `C’est un programme téléchargé depuis internet${dato ? ` (${dato})` : ''}. Ne l’ouvrez que si vous faites confiance au site.`,
      macrosOffice:
        'Il contient des macros : de petits programmes à l’intérieur du document. Si vous ne les attendiez pas, ne les activez pas.',
      pdfActivo: (dato) => `Le PDF peut exécuter des actions ou contient des fichiers (${dato}).`,
      extensionRiesgo: (dato) =>
        `Les fichiers .${dato} peuvent exécuter des commandes à l’ouverture.`,
    },
  },
  acciones: {
    titulo: 'Que faire',
    papelera: 'Mettre à la corbeille',
    abrirCarpeta: 'Ouvrir le dossier',
    otro: 'Vérifier un autre fichier',
    confirmarTitulo: 'Mettre le fichier à la corbeille ?',
    confirmarTexto: (nombre) =>
      `« ${nombre} » ira dans la corbeille du système. En cas d’erreur, vous pourrez le récupérer depuis celle-ci.`,
    confirmar: 'Mettre à la corbeille',
    enPapelera: 'Le fichier est dans la corbeille.',
    fallos: {
      sinConfirmar: 'Rien n’a été déplacé : votre confirmation est nécessaire.',
      caducado: 'Cette vérification n’est plus disponible. Choisissez à nouveau le fichier.',
      cambiado:
        'Le fichier a changé après sa vérification : il n’a pas été déplacé. Vérifiez-le à nouveau.',
      sinPapelera:
        'Impossible de le mettre à la corbeille (par exemple sur une clé USB ou un lecteur réseau). Rien n’a été supprimé.',
    },
    nunca: 'WolfCore Dev n’ouvre, n’exécute ni ne supprime jamais le fichier de lui-même.',
  },
};

const pt: TextosRevisarArchivo = {
  tarjeta: {
    nombre: 'Verificar arquivo',
    descripcion: 'Saber se um arquivo está limpo, é suspeito ou malicioso antes de abri-lo.',
  },
  claves: 'vírus antivírus malware ameaça cavalo de troia hash seguro download verificar',
  intro:
    'Verifique um arquivo antes de abri-lo. O WolfCore Dev não é um antivírus: ele reúne o hash do arquivo, o antivírus do seu computador, o VirusTotal e alguns sinais simples, e explica o resultado.',
  honestidad: {
    titulo: 'O que faz e o que não faz',
    texto:
      'O arquivo nunca é aberto nem executado. Ao VirusTotal só é enviado o hash (um código que o identifica), a menos que você decida enviar o arquivo. Nenhum método detecta todas as ameaças: se um arquivo não lhe inspira confiança, não o abra, mesmo que o resultado seja limpo.',
  },
  soltar: {
    titulo: 'Arraste um arquivo até aqui',
    o: 'ou',
    elegir: 'Escolher arquivo',
    limite: (mb) => `Um arquivo de até ${mb} MB.`,
    suelte: 'Solte o arquivo para verificá-lo',
  },
  leyendo: 'Calculando o hash do arquivo…',
  errores: {
    noEsArchivo: 'Isso não é um arquivo. Escolha um arquivo, não uma pasta.',
    vacio: 'O arquivo está vazio: não há nada para verificar.',
    grande: (mb) => `O arquivo passa de ${mb} MB, o máximo que pode ser verificado aqui.`,
    ilegible:
      'Não foi possível ler o arquivo. Confira se ele existe e se você tem permissão para abri-lo.',
    cancelado: 'A verificação foi cancelada.',
    varios: 'Solte um único arquivo.',
  },
  archivo: {
    titulo: 'O arquivo',
    tamano: 'Tamanho',
    tipo: 'Tipo real',
    extension: 'Extensão',
    sinExtension: 'sem extensão',
    huella: 'Hash SHA-256',
    copiarHuella: 'Copiar hash',
    ruta: 'Localização',
    copiarRuta: 'Copiar o caminho',
    descargado: (sitio) => `Baixado da internet, de ${sitio}.`,
    descargadoSinSitio: 'Baixado da internet.',
  },
  tipos: {
    pe: 'Programa do Windows',
    elf: 'Programa do Linux',
    macho: 'Programa do macOS',
    zip: 'Arquivo compactado ZIP',
    office: 'Documento do Office',
    ole: 'Documento antigo do Office ou instalador',
    pdf: 'Documento PDF',
    script: 'Script (comandos em texto)',
    lnk: 'Atalho do Windows',
    rar: 'Arquivo compactado RAR',
    '7z': 'Arquivo compactado 7z',
    gzip: 'Arquivo compactado gzip',
    imagen: 'Imagem',
    texto: 'Texto',
    desconocido: 'Não reconhecido',
  },
  veredicto: {
    titulos: {
      limpio: 'Limpo',
      sospechoso: 'Suspeito',
      malicioso: 'Malicioso',
      desconocido: 'Desconhecido',
    },
    resumen: {
      limpio: 'Nada perigoso foi encontrado.',
      sospechoso: 'Há motivos para desconfiar. Veja os detalhes antes de abri-lo.',
      malicioso: 'É muito provável que seja nocivo. Não o abra.',
      desconocido: 'Não há dados suficientes para saber.',
    },
    comprobando: 'Verificando…',
    porQue: 'Por quê',
    tipoAmenaza: 'Tipo de ameaça',
  },
  motivos: {
    antivirusAmenaza: (motor, nombre) => `${motor} o detecta como ${nombre}.`,
    antivirusAmenazaSinNombre: (motor) => `${motor} detecta uma ameaça.`,
    antivirusLimpio: (motor) => `${motor} não encontrou ameaças.`,
    vtMuchos: (n, total) => `${n} de ${total} antivírus do VirusTotal o detectam.`,
    vtPocos: (n, total) => `Apenas ${n} de ${total} antivírus do VirusTotal o detectam.`,
    vtSospechoso: (n, total) => `${n} de ${total} antivírus do VirusTotal o consideram suspeito.`,
    vtLimpio: (total) => `Nenhum dos ${total} antivírus do VirusTotal o detecta.`,
    vtDesconocido: 'O VirusTotal não conhece este arquivo: ninguém o analisou ainda.',
    senalAlta: (n) =>
      n === 1
        ? 'Tem um sinal de engano (veja “Sinais”).'
        : `Tem ${n} sinais de engano (veja “Sinais”).`,
    firmado: (nombre) => `Está assinado digitalmente por ${nombre}.`,
    firmadoSinNombre: 'Está assinado digitalmente.',
    posibleFalsoPositivo:
      'Poucas detecções ou um programa assinado: pode ser um falso positivo. Confira no VirusTotal.',
    sinComprobar: 'Não foi possível verificá-lo com nenhum antivírus.',
  },
  motores: { defender: 'Microsoft Defender', clamav: 'ClamAV' },
  categorias: {
    ransomware: {
      nombre: 'Ransomware',
      texto: 'Criptografa seus arquivos e pede dinheiro para devolvê-los.',
    },
    trojan: {
      nombre: 'Cavalo de troia',
      texto: 'Finge ser algo útil para entrar e causar danos às escondidas.',
    },
    backdoor: {
      nombre: 'Porta dos fundos',
      texto: 'Permite que outra pessoa controle o seu computador a distância.',
    },
    spyware: {
      nombre: 'Espião ou ladrão de dados',
      texto: 'Rouba senhas, dados bancários ou outras informações.',
    },
    worm: {
      nombre: 'Verme',
      texto: 'Copia-se sozinho para outros computadores da rede ou por e-mail.',
    },
    virus: { nombre: 'Vírus', texto: 'Gruda em outros arquivos para se espalhar.' },
    miner: {
      nombre: 'Minerador',
      texto: 'Usa o seu computador para minerar criptomoedas: deixa-o lento e gasta energia.',
    },
    downloader: { nombre: 'Baixador', texto: 'Baixa e instala outros programas nocivos.' },
    exploit: {
      nombre: 'Exploit',
      texto: 'Aproveita uma falha de um programa para entrar no computador.',
    },
    hacktool: {
      nombre: 'Ferramenta de hacking',
      texto:
        'Serve para atacar ou espionar computadores. Às vezes é usada por administradores, mas é bom saber.',
    },
    adware: { nombre: 'Adware', texto: 'Enche o computador ou o navegador de anúncios.' },
    pua: {
      nombre: 'Programa indesejado (PUA)',
      texto:
        'Não é um vírus, mas faz coisas que talvez você não queira: barras de ferramentas, anúncios ou programas adicionais.',
    },
    phishing: {
      nombre: 'Golpe (phishing)',
      texto: 'Imita um banco ou serviço conhecido para roubar seus dados.',
    },
    test: {
      nombre: 'Arquivo de teste',
      texto: 'Um arquivo inofensivo usado para verificar se o antivírus funciona.',
    },
    packed: {
      nombre: 'Empacotado',
      texto:
        'Está compactado ou protegido para ocultar o conteúdo. Muitos programas legítimos também fazem isso: é um falso positivo comum.',
    },
    other: { nombre: 'Outro', texto: 'Um tipo de ameaça sem explicação simples.' },
  },
  contadores: {
    titulo: 'Resultado do VirusTotal',
    malicioso: 'Malicioso',
    sospechoso: 'Suspeito',
    inofensivo: 'Inofensivo',
    sinDetectar: 'Não detectado',
    deTotal: (total) => `de ${total} antivírus`,
  },
  antivirus: {
    titulo: 'Antivírus do seu computador',
    revisando: (motor) => `${motor} está verificando o arquivo…`,
    limpio: (motor) => `${motor} não encontrou ameaças.`,
    amenaza: (motor) => `${motor} encontrou:`,
    sinNombre: 'uma ameaça sem nome',
    desactivado: (motor) =>
      `${motor} está desativado ou foi substituído por outro antivírus. Verifique o arquivo com esse antivírus.`,
    noHayDefender: 'O Microsoft Defender não foi encontrado neste computador.',
    noInstalado:
      'O ClamAV não está instalado. Você mesmo pode instalá-lo com um destes comandos em um terminal:',
    error: (codigo) => `O antivírus terminou com um erro (código ${codigo}).`,
    cambiado: 'O arquivo mudou depois de verificado. Verifique-o novamente.',
    caducado: 'Esta verificação não está mais disponível. Escolha o arquivo novamente.',
    cancelado: 'A análise foi cancelada.',
    repetir: 'Analisar novamente',
    nota: 'Só o resultado é lido: nada é alterado no antivírus e o arquivo não é movido.',
  },
  vt: {
    titulo: 'VirusTotal',
    explicacion:
      'O VirusTotal verifica arquivos com cerca de 70 antivírus. Com a sua chave gratuita, o WolfCore Dev o consulta pelo hash e mostra o resultado aqui.',
    sinClave: 'Sem chave, você pode ver o resultado no site do VirusTotal.',
    clave: 'Chave da API do VirusTotal',
    claveMarcador: 'Cole sua chave aqui',
    guardarClave: 'Salvar chave',
    conseguirClave: 'Obter uma chave grátis',
    claveGuardada: (final) => `Chave salva (termina em ${final}).`,
    quitarClave: 'Remover chave',
    claveFormato: 'Isso não parece uma chave do VirusTotal: são letras e números, sem espaços.',
    sinCifrado:
      'Este computador não consegue guardar chaves criptografadas, por isso a chave não foi salva.',
    claveNota:
      'Ela fica salva criptografada neste computador e só é enviada a virustotal.com. O plano grátis permite 4 consultas por minuto e 500 por dia.',
    consultando: 'Consultando o VirusTotal…',
    consultar: 'Consultar novamente',
    ver: 'Ver no VirusTotal',
    desconocido:
      'O VirusTotal não conhece este arquivo. Você pode enviá-lo para que seja analisado.',
    fallos: {
      sinClave: 'Salve sua chave do VirusTotal para consultar aqui.',
      claveInvalida: 'O VirusTotal não aceita a chave. Confira-a ou cole outra.',
      cuota:
        'A cota do VirusTotal acabou (plano grátis: 4 consultas por minuto e 500 por dia). Espere um minuto e tente novamente.',
      sinRed: 'Não foi possível conectar ao VirusTotal. Verifique a conexão com a internet.',
      plazo: 'O VirusTotal demorou demais para responder. Tente novamente.',
      respuestaRara: 'O VirusTotal deu uma resposta inesperada. Tente mais tarde.',
      cancelado: 'A consulta foi cancelada.',
      caducado: 'Esta verificação não está mais disponível. Escolha o arquivo novamente.',
    },
    detalle: {
      etiqueta: 'Nome da ameaça',
      familias: 'Famílias',
      nombre: 'Nome conhecido',
      tipo: 'Tipo segundo o VirusTotal',
      primeraVez: 'Visto pela primeira vez',
      ultimo: 'Última análise',
      reputacion: 'Reputação',
      firma: 'Assinatura digital',
      sinFirma: 'Sem assinatura digital',
      motores: (n) => `Antivírus que o detectam (${n})`,
      sinDetecciones: 'Nenhum antivírus o detecta.',
      sospechoso: 'suspeito',
      sinNombre: 'sem nome',
    },
    firmaNota:
      'A assinatura digital é a informada pelo VirusTotal; o WolfCore Dev não a verifica no seu computador.',
  },
  subir: {
    boton: 'Enviar ao VirusTotal',
    confirmarTitulo: 'Enviar o arquivo ao VirusTotal?',
    confirmarTexto:
      'O que você enviar fica guardado no VirusTotal e os clientes dele (empresas de segurança e pesquisadores) podem baixá-lo. Não envie documentos com dados pessoais, senhas nem nada privado.',
    confirmar: 'Enviar',
    subiendo: 'Enviando o arquivo…',
    enCola: 'Na fila do VirusTotal…',
    analizando: 'O VirusTotal está analisando…',
    esperar: 'Parar de esperar',
    tarda: 'A análise continua no VirusTotal. Consulte novamente em alguns minutos.',
    fallos: {
      sinConfirmar: 'Nada foi enviado: é necessária a sua confirmação.',
      grande: 'O arquivo é grande demais para ser enviado ao VirusTotal.',
      cambiado: 'O arquivo mudou depois de verificado: não foi enviado. Verifique-o novamente.',
      ilegible: 'Não foi possível ler o arquivo para enviá-lo.',
    },
  },
  senales: {
    titulo: 'Sinais',
    nota: 'Pistas simples que o WolfCore Dev observa por conta própria. Não são um veredito: ajudam você a decidir.',
    ninguna: 'Nenhum sinal estranho foi visto.',
    niveles: { alta: 'Importante', media: 'Levar em conta', info: 'Informativo' },
    textos: {
      dobleExtension: (dato) =>
        `O nome tem duas extensões (${dato}): parece um documento, mas abre como programa. É um truque comum.`,
      caracterRtl:
        'O nome contém um caractere invisível que inverte o texto para esconder a extensão real.',
      ejecutableDisfrazado: (dato) =>
        dato
          ? `Por dentro é um programa, embora a extensão (.${dato}) diga que é outra coisa.`
          : 'Por dentro é um programa, embora não tenha extensão de programa.',
      scriptDescargado: (dato) =>
        `É um script baixado da internet${dato ? ` (${dato})` : ''}. Ao abri-lo, ele executa comandos no seu computador.`,
      ejecutableDescargado: (dato) =>
        `É um programa baixado da internet${dato ? ` (${dato})` : ''}. Abra-o somente se confiar no site.`,
      macrosOffice:
        'Tem macros: pequenos programas dentro do documento. Se você não as espera, não as ative.',
      pdfActivo: (dato) => `O PDF pode executar ações ou contém arquivos dentro (${dato}).`,
      extensionRiesgo: (dato) => `Arquivos .${dato} podem executar comandos ao serem abertos.`,
    },
  },
  acciones: {
    titulo: 'O que fazer',
    papelera: 'Mover para a lixeira',
    abrirCarpeta: 'Abrir pasta',
    otro: 'Verificar outro',
    confirmarTitulo: 'Mover o arquivo para a lixeira?',
    confirmarTexto: (nombre) =>
      `“${nombre}” irá para a lixeira do sistema. Se você se enganar, poderá recuperá-lo de lá.`,
    confirmar: 'Mover para a lixeira',
    enPapelera: 'O arquivo está na lixeira.',
    fallos: {
      sinConfirmar: 'Nada foi movido: é necessária a sua confirmação.',
      caducado: 'Esta verificação não está mais disponível. Escolha o arquivo novamente.',
      cambiado: 'O arquivo mudou depois de verificado: não foi movido. Verifique-o novamente.',
      sinPapelera:
        'Não foi possível mover para a lixeira (por exemplo, em um pen drive ou uma unidade de rede). Nada foi apagado.',
    },
    nunca: 'O WolfCore Dev nunca abre, executa nem apaga o arquivo por conta própria.',
  },
};

const de: TextosRevisarArchivo = {
  tarjeta: {
    nombre: 'Datei prüfen',
    descripcion: 'Vor dem Öffnen erfahren, ob eine Datei sauber, verdächtig oder schädlich ist.',
  },
  claves: 'Virus Antivirus Malware Bedrohung Trojaner Hash sicher Download Scan',
  intro:
    'Prüfen Sie eine Datei, bevor Sie sie öffnen. WolfCore Dev ist kein Antivirenprogramm: Es führt den Hash der Datei, das Antivirenprogramm Ihres Computers, VirusTotal und einige einfache Hinweise zusammen und erklärt Ihnen das Ergebnis.',
  honestidad: {
    titulo: 'Was es tut und was nicht',
    texto:
      'Die Datei wird nie geöffnet oder ausgeführt. An VirusTotal wird nur ihr Hash (ein Code, der sie identifiziert) gesendet, es sei denn, Sie entscheiden sich, sie hochzuladen. Keine Methode erkennt alle Bedrohungen: Wenn Sie einer Datei nicht trauen, öffnen Sie sie nicht, auch wenn sie als sauber gilt.',
  },
  soltar: {
    titulo: 'Ziehen Sie eine Datei hierher',
    o: 'oder',
    elegir: 'Datei auswählen',
    limite: (mb) => `Eine Datei mit höchstens ${mb} MB.`,
    suelte: 'Lassen Sie die Datei los, um sie zu prüfen',
  },
  leyendo: 'Der Hash der Datei wird berechnet…',
  errores: {
    noEsArchivo: 'Das ist keine Datei. Wählen Sie eine Datei, keinen Ordner.',
    vacio: 'Die Datei ist leer: Es gibt nichts zu prüfen.',
    grande: (mb) => `Die Datei ist größer als ${mb} MB, das Maximum, das hier geprüft werden kann.`,
    ilegible:
      'Die Datei konnte nicht gelesen werden. Prüfen Sie, ob sie existiert und ob Sie sie öffnen dürfen.',
    cancelado: 'Die Prüfung wurde abgebrochen.',
    varios: 'Legen Sie nur eine einzige Datei ab.',
  },
  archivo: {
    titulo: 'Die Datei',
    tamano: 'Größe',
    tipo: 'Tatsächlicher Typ',
    extension: 'Dateiendung',
    sinExtension: 'keine Endung',
    huella: 'SHA-256-Hash',
    copiarHuella: 'Hash kopieren',
    ruta: 'Speicherort',
    copiarRuta: 'Pfad kopieren',
    descargado: (sitio) => `Aus dem Internet heruntergeladen, von ${sitio}.`,
    descargadoSinSitio: 'Aus dem Internet heruntergeladen.',
  },
  tipos: {
    pe: 'Windows-Programm',
    elf: 'Linux-Programm',
    macho: 'macOS-Programm',
    zip: 'ZIP-Archiv',
    office: 'Office-Dokument',
    ole: 'Altes Office-Dokument oder Installationsprogramm',
    pdf: 'PDF-Dokument',
    script: 'Skript (Textbefehle)',
    lnk: 'Windows-Verknüpfung',
    rar: 'RAR-Archiv',
    '7z': '7z-Archiv',
    gzip: 'gzip-Archiv',
    imagen: 'Bild',
    texto: 'Text',
    desconocido: 'Nicht erkannt',
  },
  veredicto: {
    titulos: {
      limpio: 'Sauber',
      sospechoso: 'Verdächtig',
      malicioso: 'Schädlich',
      desconocido: 'Unbekannt',
    },
    resumen: {
      limpio: 'Es wurde nichts Gefährliches gefunden.',
      sospechoso:
        'Es gibt Gründe zur Vorsicht. Sehen Sie sich die Details an, bevor Sie sie öffnen.',
      malicioso: 'Sie ist sehr wahrscheinlich schädlich. Öffnen Sie sie nicht.',
      desconocido: 'Es liegen nicht genug Daten vor, um das zu beurteilen.',
    },
    comprobando: 'Wird geprüft…',
    porQue: 'Warum',
    tipoAmenaza: 'Art der Bedrohung',
  },
  motivos: {
    antivirusAmenaza: (motor, nombre) => `${motor} erkennt sie als ${nombre}.`,
    antivirusAmenazaSinNombre: (motor) => `${motor} erkennt eine Bedrohung.`,
    antivirusLimpio: (motor) => `${motor} hat keine Bedrohungen gefunden.`,
    vtMuchos: (n, total) => `${n} von ${total} Antivirenprogrammen bei VirusTotal erkennen sie.`,
    vtPocos: (n, total) => `Nur ${n} von ${total} Antivirenprogrammen bei VirusTotal erkennen sie.`,
    vtSospechoso: (n, total) =>
      `${n} von ${total} Antivirenprogrammen bei VirusTotal halten sie für verdächtig.`,
    vtLimpio: (total) => `Keines der ${total} Antivirenprogramme bei VirusTotal erkennt sie.`,
    vtDesconocido: 'VirusTotal kennt diese Datei nicht: Noch niemand hat sie analysiert.',
    senalAlta: (n) =>
      n === 1
        ? 'Sie weist ein Täuschungsmerkmal auf (siehe „Hinweise“).'
        : `Sie weist ${n} Täuschungsmerkmale auf (siehe „Hinweise“).`,
    firmado: (nombre) => `Sie ist von ${nombre} digital signiert.`,
    firmadoSinNombre: 'Sie ist digital signiert.',
    posibleFalsoPositivo:
      'Wenige Erkennungen oder ein signiertes Programm: Es kann ein Fehlalarm sein. Prüfen Sie es auf VirusTotal.',
    sinComprobar: 'Sie konnte mit keinem Antivirenprogramm geprüft werden.',
  },
  motores: { defender: 'Microsoft Defender', clamav: 'ClamAV' },
  categorias: {
    ransomware: {
      nombre: 'Ransomware',
      texto: 'Verschlüsselt Ihre Dateien und verlangt Geld für die Rückgabe.',
    },
    trojan: {
      nombre: 'Trojaner',
      texto:
        'Gibt sich als etwas Nützliches aus, um sich einzuschleichen und heimlich Schaden anzurichten.',
    },
    backdoor: {
      nombre: 'Hintertür',
      texto: 'Ermöglicht einer anderen Person, Ihren Computer aus der Ferne zu steuern.',
    },
    spyware: {
      nombre: 'Spionageprogramm oder Datendieb',
      texto: 'Stiehlt Passwörter, Bankdaten oder andere Informationen.',
    },
    worm: {
      nombre: 'Wurm',
      texto: 'Kopiert sich selbst auf andere Computer im Netzwerk oder per E-Mail.',
    },
    virus: { nombre: 'Virus', texto: 'Hängt sich an andere Dateien an, um sich zu verbreiten.' },
    miner: {
      nombre: 'Miner',
      texto:
        'Nutzt Ihren Computer zum Schürfen von Kryptowährungen: Er wird langsamer und verbraucht Strom.',
    },
    downloader: {
      nombre: 'Downloader',
      texto: 'Lädt andere schädliche Programme herunter und installiert sie.',
    },
    exploit: {
      nombre: 'Exploit',
      texto: 'Nutzt eine Schwachstelle in einem Programm, um in den Computer einzudringen.',
    },
    hacktool: {
      nombre: 'Hacking-Werkzeug',
      texto:
        'Dient dazu, Computer anzugreifen oder auszuspionieren. Administratoren nutzen es manchmal, aber Sie sollten davon wissen.',
    },
    adware: { nombre: 'Adware', texto: 'Überschwemmt Ihren Computer oder Browser mit Werbung.' },
    pua: {
      nombre: 'Unerwünschtes Programm (PUA)',
      texto:
        'Kein Virus, aber es tut Dinge, die Sie vielleicht nicht wollen: Symbolleisten, Werbung oder zusätzliche Programme.',
    },
    phishing: {
      nombre: 'Phishing',
      texto: 'Ahmt eine Bank oder einen bekannten Dienst nach, um Ihre Daten zu stehlen.',
    },
    test: {
      nombre: 'Testdatei',
      texto: 'Eine harmlose Datei, mit der geprüft wird, ob das Antivirenprogramm funktioniert.',
    },
    packed: {
      nombre: 'Gepackt',
      texto:
        'Sie ist komprimiert oder geschützt, um ihren Inhalt zu verbergen. Viele seriöse Programme tun das auch: ein häufiger Fehlalarm.',
    },
    other: { nombre: 'Sonstiges', texto: 'Eine Art von Bedrohung ohne einfache Erklärung.' },
  },
  contadores: {
    titulo: 'Ergebnis von VirusTotal',
    malicioso: 'Schädlich',
    sospechoso: 'Verdächtig',
    inofensivo: 'Harmlos',
    sinDetectar: 'Nicht erkannt',
    deTotal: (total) => `von ${total} Antivirenprogrammen`,
  },
  antivirus: {
    titulo: 'Antivirenprogramm Ihres Computers',
    revisando: (motor) => `${motor} prüft die Datei…`,
    limpio: (motor) => `${motor} hat keine Bedrohungen gefunden.`,
    amenaza: (motor) => `${motor} hat gefunden:`,
    sinNombre: 'eine Bedrohung ohne Namen',
    desactivado: (motor) =>
      `${motor} ist deaktiviert oder durch ein anderes Antivirenprogramm ersetzt. Prüfen Sie die Datei mit diesem Programm.`,
    noHayDefender: 'Microsoft Defender wurde auf diesem Computer nicht gefunden.',
    noInstalado:
      'ClamAV ist nicht installiert. Sie können es selbst mit einem dieser Befehle in einem Terminal installieren:',
    error: (codigo) => `Das Antivirenprogramm wurde mit einem Fehler beendet (Code ${codigo}).`,
    cambiado: 'Die Datei wurde nach der Prüfung geändert. Prüfen Sie sie erneut.',
    caducado: 'Diese Prüfung ist nicht mehr verfügbar. Wählen Sie die Datei erneut aus.',
    cancelado: 'Der Scan wurde abgebrochen.',
    repetir: 'Erneut scannen',
    nota: 'Es wird nur das Ergebnis gelesen: Am Antivirenprogramm wird nichts geändert und die Datei wird nicht verschoben.',
  },
  vt: {
    titulo: 'VirusTotal',
    explicacion:
      'VirusTotal prüft Dateien mit etwa 70 Antivirenprogrammen. Mit Ihrem kostenlosen Schlüssel fragt WolfCore Dev nach dem Hash und zeigt das Ergebnis hier an.',
    sinClave: 'Ohne Schlüssel können Sie das Ergebnis auf der Website von VirusTotal ansehen.',
    clave: 'VirusTotal-API-Schlüssel',
    claveMarcador: 'Fügen Sie hier Ihren Schlüssel ein',
    guardarClave: 'Schlüssel speichern',
    conseguirClave: 'Kostenlosen Schlüssel holen',
    claveGuardada: (final) => `Schlüssel gespeichert (endet auf ${final}).`,
    quitarClave: 'Schlüssel entfernen',
    claveFormato:
      'Das sieht nicht wie ein VirusTotal-Schlüssel aus: Er besteht aus Buchstaben und Zahlen ohne Leerzeichen.',
    sinCifrado:
      'Dieser Computer kann keine verschlüsselten Schlüssel speichern, daher wurde der Schlüssel nicht gespeichert.',
    claveNota:
      'Er wird verschlüsselt auf diesem Computer gespeichert und nur an virustotal.com gesendet. Der kostenlose Tarif erlaubt 4 Abfragen pro Minute und 500 pro Tag.',
    consultando: 'VirusTotal wird abgefragt…',
    consultar: 'Erneut abfragen',
    ver: 'Auf VirusTotal ansehen',
    desconocido:
      'VirusTotal kennt diese Datei nicht. Sie können sie hochladen, damit sie analysiert wird.',
    fallos: {
      sinClave: 'Speichern Sie Ihren VirusTotal-Schlüssel, um hier abzufragen.',
      claveInvalida:
        'VirusTotal akzeptiert den Schlüssel nicht. Prüfen Sie ihn oder fügen Sie einen anderen ein.',
      cuota:
        'Das VirusTotal-Kontingent ist aufgebraucht (kostenloser Tarif: 4 Abfragen pro Minute und 500 pro Tag). Warten Sie eine Minute und versuchen Sie es erneut.',
      sinRed: 'Keine Verbindung zu VirusTotal. Prüfen Sie Ihre Internetverbindung.',
      plazo: 'VirusTotal hat zu lange nicht geantwortet. Versuchen Sie es erneut.',
      respuestaRara: 'VirusTotal hat unerwartet geantwortet. Versuchen Sie es später erneut.',
      cancelado: 'Die Abfrage wurde abgebrochen.',
      caducado: 'Diese Prüfung ist nicht mehr verfügbar. Wählen Sie die Datei erneut aus.',
    },
    detalle: {
      etiqueta: 'Name der Bedrohung',
      familias: 'Familien',
      nombre: 'Bekannter Name',
      tipo: 'Typ laut VirusTotal',
      primeraVez: 'Erstmals gesehen',
      ultimo: 'Letzte Analyse',
      reputacion: 'Reputation',
      firma: 'Digitale Signatur',
      sinFirma: 'Keine digitale Signatur',
      motores: (n) => `Antivirenprogramme, die sie erkennen (${n})`,
      sinDetecciones: 'Kein Antivirenprogramm erkennt sie.',
      sospechoso: 'verdächtig',
      sinNombre: 'ohne Namen',
    },
    firmaNota:
      'Die digitale Signatur ist die von VirusTotal gemeldete; WolfCore Dev prüft sie nicht auf Ihrem Computer.',
  },
  subir: {
    boton: 'Zu VirusTotal hochladen',
    confirmarTitulo: 'Datei zu VirusTotal hochladen?',
    confirmarTexto:
      'Was Sie hochladen, wird bei VirusTotal gespeichert, und dessen Kunden (Sicherheitsfirmen und Forscher) können es herunterladen. Laden Sie keine Dokumente mit persönlichen Daten, Passwörtern oder sonst Privatem hoch.',
    confirmar: 'Hochladen',
    subiendo: 'Die Datei wird hochgeladen…',
    enCola: 'In der Warteschlange von VirusTotal…',
    analizando: 'VirusTotal analysiert sie…',
    esperar: 'Nicht länger warten',
    tarda: 'Die Analyse läuft bei VirusTotal weiter. Fragen Sie in einigen Minuten erneut ab.',
    fallos: {
      sinConfirmar: 'Es wurde nichts hochgeladen: Ihre Bestätigung ist erforderlich.',
      grande: 'Die Datei ist zu groß, um sie zu VirusTotal hochzuladen.',
      cambiado:
        'Die Datei wurde nach der Prüfung geändert: Sie wurde nicht hochgeladen. Prüfen Sie sie erneut.',
      ilegible: 'Die Datei konnte zum Hochladen nicht gelesen werden.',
    },
  },
  senales: {
    titulo: 'Hinweise',
    nota: 'Einfache Anhaltspunkte, die WolfCore Dev selbst prüft. Sie sind kein Urteil, sondern helfen Ihnen bei der Entscheidung.',
    ninguna: 'Es wurden keine ungewöhnlichen Hinweise gefunden.',
    niveles: { alta: 'Wichtig', media: 'Zu beachten', info: 'Zur Information' },
    textos: {
      dobleExtension: (dato) =>
        `Der Name hat zwei Endungen (${dato}): Er sieht wie ein Dokument aus, wird aber als Programm geöffnet. Das ist ein häufiger Trick.`,
      caracterRtl:
        'Der Name enthält ein unsichtbares Zeichen, das den Text umkehrt, um die echte Endung zu verbergen.',
      ejecutableDisfrazado: (dato) =>
        dato
          ? `Im Inneren ist es ein Programm, obwohl die Endung (.${dato}) etwas anderes angibt.`
          : 'Im Inneren ist es ein Programm, obwohl es keine Programmendung hat.',
      scriptDescargado: (dato) =>
        `Es ist ein aus dem Internet heruntergeladenes Skript${dato ? ` (${dato})` : ''}. Beim Öffnen führt es Befehle auf Ihrem Computer aus.`,
      ejecutableDescargado: (dato) =>
        `Es ist ein aus dem Internet heruntergeladenes Programm${dato ? ` (${dato})` : ''}. Öffnen Sie es nur, wenn Sie der Website vertrauen.`,
      macrosOffice:
        'Es enthält Makros: kleine Programme im Dokument. Wenn Sie diese nicht erwarten, aktivieren Sie sie nicht.',
      pdfActivo: (dato) =>
        `Die PDF-Datei kann Aktionen ausführen oder enthält eingebettete Dateien (${dato}).`,
      extensionRiesgo: (dato) => `.${dato}-Dateien können beim Öffnen Befehle ausführen.`,
    },
  },
  acciones: {
    titulo: 'Was tun',
    papelera: 'In den Papierkorb verschieben',
    abrirCarpeta: 'Ordner öffnen',
    otro: 'Weitere Datei prüfen',
    confirmarTitulo: 'Datei in den Papierkorb verschieben?',
    confirmarTexto: (nombre) =>
      `„${nombre}“ wird in den Papierkorb des Systems verschoben. Falls das ein Irrtum war, können Sie die Datei dort wiederherstellen.`,
    confirmar: 'In den Papierkorb verschieben',
    enPapelera: 'Die Datei befindet sich im Papierkorb.',
    fallos: {
      sinConfirmar: 'Es wurde nichts verschoben: Ihre Bestätigung ist erforderlich.',
      caducado: 'Diese Prüfung ist nicht mehr verfügbar. Wählen Sie die Datei erneut aus.',
      cambiado:
        'Die Datei wurde nach der Prüfung geändert: Sie wurde nicht verschoben. Prüfen Sie sie erneut.',
      sinPapelera:
        'Die Datei konnte nicht in den Papierkorb verschoben werden (zum Beispiel auf einem USB-Stick oder einem Netzlaufwerk). Es wurde nichts gelöscht.',
    },
    nunca: 'WolfCore Dev öffnet, startet oder löscht die Datei niemals von sich aus.',
  },
};

const hi: TextosRevisarArchivo = {
  tarjeta: {
    nombre: 'फ़ाइल जाँचें',
    descripcion: 'फ़ाइल खोलने से पहले जानें कि वह साफ़, संदिग्ध या दुर्भावनापूर्ण है।',
  },
  claves: 'वायरस एंटीवायरस मैलवेयर खतरा ट्रोजन हैश सुरक्षित डाउनलोड स्कैन',
  intro:
    'किसी फ़ाइल को खोलने से पहले उसकी जाँच करें। WolfCore Dev कोई एंटीवायरस नहीं है: यह फ़ाइल का हैश, आपके कंप्यूटर का एंटीवायरस, VirusTotal और कुछ आसान संकेत एक साथ देखता है, और आपको नतीजा समझाता है।',
  honestidad: {
    titulo: 'यह क्या करता है और क्या नहीं',
    texto:
      'फ़ाइल को कभी खोला या चलाया नहीं जाता। VirusTotal को केवल उसका हैश (फ़ाइल की पहचान करने वाला कोड) भेजा जाता है, जब तक आप खुद उसे अपलोड करने का फ़ैसला न करें। कोई भी तरीका हर खतरे को नहीं पकड़ सकता: अगर आपको किसी फ़ाइल पर भरोसा नहीं है, तो वह साफ़ निकले तब भी उसे न खोलें।',
  },
  soltar: {
    titulo: 'फ़ाइल को खींचकर यहाँ लाएँ',
    o: 'या',
    elegir: 'फ़ाइल चुनें',
    limite: (mb) => `${mb} MB तक की एक फ़ाइल।`,
    suelte: 'जाँच के लिए फ़ाइल यहाँ छोड़ें',
  },
  leyendo: 'फ़ाइल का हैश निकाला जा रहा है…',
  errores: {
    noEsArchivo: 'यह फ़ाइल नहीं है। कृपया फ़ोल्डर नहीं, कोई फ़ाइल चुनें।',
    vacio: 'फ़ाइल खाली है: जाँचने के लिए कुछ नहीं है।',
    grande: (mb) => `फ़ाइल ${mb} MB से बड़ी है। यहाँ अधिकतम ${mb} MB की फ़ाइल जाँची जा सकती है।`,
    ilegible: 'फ़ाइल पढ़ी नहीं जा सकी। देख लें कि वह मौजूद है और आपको उसे खोलने की अनुमति है।',
    cancelado: 'जाँच रद्द कर दी गई।',
    varios: 'केवल एक फ़ाइल छोड़ें।',
  },
  archivo: {
    titulo: 'फ़ाइल',
    tamano: 'आकार',
    tipo: 'असली प्रकार',
    extension: 'एक्सटेंशन',
    sinExtension: 'कोई एक्सटेंशन नहीं',
    huella: 'SHA-256 हैश',
    copiarHuella: 'हैश कॉपी करें',
    ruta: 'स्थान',
    copiarRuta: 'पथ कॉपी करें',
    descargado: (sitio) => `इंटरनेट से, ${sitio} से डाउनलोड की गई।`,
    descargadoSinSitio: 'इंटरनेट से डाउनलोड की गई।',
  },
  tipos: {
    pe: 'Windows प्रोग्राम',
    elf: 'Linux प्रोग्राम',
    macho: 'macOS प्रोग्राम',
    zip: 'ZIP संपीड़ित फ़ाइल',
    office: 'Office दस्तावेज़',
    ole: 'पुराना Office दस्तावेज़ या इंस्टॉलर',
    pdf: 'PDF दस्तावेज़',
    script: 'स्क्रिप्ट (टेक्स्ट कमांड)',
    lnk: 'Windows शॉर्टकट',
    rar: 'RAR संपीड़ित फ़ाइल',
    '7z': '7z संपीड़ित फ़ाइल',
    gzip: 'gzip संपीड़ित फ़ाइल',
    imagen: 'चित्र',
    texto: 'टेक्स्ट',
    desconocido: 'पहचाना नहीं गया',
  },
  veredicto: {
    titulos: {
      limpio: 'साफ़',
      sospechoso: 'संदिग्ध',
      malicioso: 'दुर्भावनापूर्ण',
      desconocido: 'अज्ञात',
    },
    resumen: {
      limpio: 'कुछ भी खतरनाक नहीं मिला।',
      sospechoso: 'सावधान रहने के कारण हैं। खोलने से पहले विवरण देखें।',
      malicioso: 'इसके हानिकारक होने की बहुत संभावना है। इसे न खोलें।',
      desconocido: 'बताने के लिए पर्याप्त जानकारी नहीं है।',
    },
    comprobando: 'जाँच हो रही है…',
    porQue: 'क्यों',
    tipoAmenaza: 'खतरे का प्रकार',
  },
  motivos: {
    antivirusAmenaza: (motor, nombre) => `${motor} इसे ${nombre} के रूप में पहचानता है।`,
    antivirusAmenazaSinNombre: (motor) => `${motor} को एक खतरा मिला है।`,
    antivirusLimpio: (motor) => `${motor} को कोई खतरा नहीं मिला।`,
    vtMuchos: (n, total) => `VirusTotal के ${total} में से ${n} एंटीवायरस इसे पकड़ते हैं।`,
    vtPocos: (n, total) => `VirusTotal के ${total} में से केवल ${n} एंटीवायरस इसे पकड़ते हैं।`,
    vtSospechoso: (n, total) => `VirusTotal के ${total} में से ${n} एंटीवायरस इसे संदिग्ध मानते हैं।`,
    vtLimpio: (total) => `VirusTotal के ${total} एंटीवायरस में से कोई भी इसे नहीं पकड़ता।`,
    vtDesconocido: 'VirusTotal इस फ़ाइल को नहीं जानता: अभी तक किसी ने इसका विश्लेषण नहीं किया है।',
    senalAlta: (n) =>
      n === 1 ? 'इसमें धोखे का एक संकेत है (“संकेत” देखें)।' : `इसमें धोखे के ${n} संकेत हैं (“संकेत” देखें)।`,
    firmado: (nombre) => `इस पर ${nombre} के डिजिटल हस्ताक्षर हैं।`,
    firmadoSinNombre: 'इस पर डिजिटल हस्ताक्षर हैं।',
    posibleFalsoPositivo:
      'बहुत कम पहचान या हस्ताक्षर वाला प्रोग्राम: यह गलत चेतावनी हो सकती है। VirusTotal पर जाँच लें।',
    sinComprobar: 'किसी भी एंटीवायरस से इसकी जाँच नहीं हो सकी।',
  },
  motores: { defender: 'Microsoft Defender', clamav: 'ClamAV' },
  categorias: {
    ransomware: {
      nombre: 'रैनसमवेयर',
      texto: 'आपकी फ़ाइलें एन्क्रिप्ट कर देता है और उन्हें लौटाने के लिए पैसे माँगता है।',
    },
    trojan: { nombre: 'ट्रोजन', texto: 'किसी उपयोगी चीज़ का रूप लेकर घुस आता है और चुपचाप नुकसान करता है।' },
    backdoor: { nombre: 'बैकडोर', texto: 'किसी दूसरे व्यक्ति को दूर से आपका कंप्यूटर नियंत्रित करने देता है।' },
    spyware: { nombre: 'स्पाइवेयर या डेटा चोर', texto: 'पासवर्ड, बैंक की जानकारी या अन्य सूचना चुराता है।' },
    worm: { nombre: 'वर्म', texto: 'नेटवर्क या ईमेल के ज़रिए खुद को दूसरे कंप्यूटरों में कॉपी करता है।' },
    virus: { nombre: 'वायरस', texto: 'फैलने के लिए खुद को दूसरी फ़ाइलों से जोड़ लेता है।' },
    miner: {
      nombre: 'माइनर',
      texto:
        'क्रिप्टोकरेंसी माइन करने के लिए आपके कंप्यूटर का इस्तेमाल करता है: इससे कंप्यूटर धीमा होता है और बिजली खर्च होती है।',
    },
    downloader: { nombre: 'डाउनलोडर', texto: 'दूसरे हानिकारक प्रोग्राम डाउनलोड और इंस्टॉल करता है।' },
    exploit: {
      nombre: 'एक्सप्लॉइट',
      texto: 'कंप्यूटर में घुसने के लिए किसी प्रोग्राम की खामी का फ़ायदा उठाता है।',
    },
    hacktool: {
      nombre: 'हैकिंग टूल',
      texto:
        'कंप्यूटरों पर हमला या जासूसी करने के काम आता है। कभी-कभी एडमिनिस्ट्रेटर भी इसे इस्तेमाल करते हैं, पर आपको इसकी जानकारी होनी चाहिए।',
    },
    adware: { nombre: 'एडवेयर', texto: 'आपके कंप्यूटर या ब्राउज़र को विज्ञापनों से भर देता है।' },
    pua: {
      nombre: 'अनचाहा प्रोग्राम (PUA)',
      texto:
        'यह वायरस नहीं है, पर ऐसे काम करता है जो शायद आप न चाहें: टूलबार, विज्ञापन या साथ में अतिरिक्त प्रोग्राम।',
    },
    phishing: {
      nombre: 'फ़िशिंग',
      texto: 'आपकी जानकारी चुराने के लिए किसी बैंक या जानी-मानी सेवा की नकल करता है।',
    },
    test: {
      nombre: 'परीक्षण फ़ाइल',
      texto: 'एक हानिरहित फ़ाइल जिससे जाँचा जाता है कि एंटीवायरस काम कर रहा है।',
    },
    packed: {
      nombre: 'पैक की गई फ़ाइल',
      texto:
        'अपनी सामग्री छिपाने के लिए इसे संपीड़ित या सुरक्षित किया गया है। कई असली प्रोग्राम भी ऐसा करते हैं: इसमें गलत चेतावनी आम है।',
    },
    other: { nombre: 'अन्य', texto: 'ऐसा खतरा जिसे आसान शब्दों में नहीं समझाया जा सकता।' },
  },
  contadores: {
    titulo: 'VirusTotal का नतीजा',
    malicioso: 'दुर्भावनापूर्ण',
    sospechoso: 'संदिग्ध',
    inofensivo: 'हानिरहित',
    sinDetectar: 'पकड़ा नहीं गया',
    deTotal: (total) => `${total} एंटीवायरस में से`,
  },
  antivirus: {
    titulo: 'आपके कंप्यूटर का एंटीवायरस',
    revisando: (motor) => `${motor} फ़ाइल की जाँच कर रहा है…`,
    limpio: (motor) => `${motor} को कोई खतरा नहीं मिला।`,
    amenaza: (motor) => `${motor} को यह मिला:`,
    sinNombre: 'एक बिना नाम का खतरा',
    desactivado: (motor) =>
      `${motor} बंद है या उसकी जगह कोई दूसरा एंटीवायरस काम कर रहा है। उस एंटीवायरस से फ़ाइल की जाँच करें।`,
    noHayDefender: 'इस कंप्यूटर पर Microsoft Defender नहीं मिला।',
    noInstalado: 'ClamAV इंस्टॉल नहीं है। आप टर्मिनल में इनमें से किसी एक कमांड से इसे खुद इंस्टॉल कर सकते हैं:',
    error: (codigo) => `एंटीवायरस एक त्रुटि के साथ बंद हुआ (कोड ${codigo})।`,
    cambiado: 'जाँच के बाद फ़ाइल बदल गई है। कृपया दोबारा जाँचें।',
    caducado: 'यह जाँच अब उपलब्ध नहीं है। कृपया फ़ाइल दोबारा चुनें।',
    cancelado: 'स्कैन रद्द कर दिया गया।',
    repetir: 'दोबारा स्कैन करें',
    nota: 'केवल उसका नतीजा पढ़ा जाता है: एंटीवायरस में कुछ नहीं बदला जाता और फ़ाइल को हटाया या खिसकाया नहीं जाता।',
  },
  vt: {
    titulo: 'VirusTotal',
    explicacion:
      'VirusTotal लगभग 70 एंटीवायरस से फ़ाइलें जाँचता है। आपकी मुफ़्त कुंजी से WolfCore Dev उससे हैश के बारे में पूछता है और नतीजा यहीं दिखाता है।',
    sinClave: 'कुंजी के बिना भी आप VirusTotal की वेबसाइट पर नतीजा देख सकते हैं।',
    clave: 'VirusTotal की API कुंजी',
    claveMarcador: 'अपनी कुंजी यहाँ चिपकाएँ',
    guardarClave: 'कुंजी सहेजें',
    conseguirClave: 'मुफ़्त कुंजी पाएँ',
    claveGuardada: (final) => `कुंजी सहेज ली गई (अंत में ${final})।`,
    quitarClave: 'कुंजी हटाएँ',
    claveFormato: 'यह VirusTotal की कुंजी जैसी नहीं लगती: कुंजी में अक्षर और अंक होते हैं, खाली जगह नहीं।',
    sinCifrado: 'यह कंप्यूटर कुंजी को एन्क्रिप्ट करके नहीं रख सकता, इसलिए कुंजी सहेजी नहीं गई।',
    claveNota:
      'यह इस कंप्यूटर पर एन्क्रिप्ट करके रखी जाती है और केवल virustotal.com को भेजी जाती है। मुफ़्त प्लान में हर मिनट 4 और हर दिन 500 बार पूछा जा सकता है।',
    consultando: 'VirusTotal से पूछा जा रहा है…',
    consultar: 'दोबारा पूछें',
    ver: 'VirusTotal पर देखें',
    desconocido: 'VirusTotal इस फ़ाइल को नहीं जानता। विश्लेषण के लिए आप इसे अपलोड कर सकते हैं।',
    fallos: {
      sinClave: 'यहाँ खोजने के लिए अपनी VirusTotal कुंजी सहेजें।',
      claveInvalida: 'VirusTotal ने कुंजी स्वीकार नहीं की। उसे जाँचें या कोई दूसरी कुंजी चिपकाएँ।',
      cuota:
        'VirusTotal का कोटा खत्म हो गया है (मुफ़्त प्लान: हर मिनट 4 और हर दिन 500 बार)। एक मिनट रुककर फिर कोशिश करें।',
      sinRed: 'VirusTotal से कनेक्ट नहीं हो सका। अपना इंटरनेट कनेक्शन जाँचें।',
      plazo: 'VirusTotal ने जवाब देने में बहुत देर लगाई। फिर से कोशिश करें।',
      respuestaRara: 'VirusTotal से अनपेक्षित जवाब मिला। बाद में फिर कोशिश करें।',
      cancelado: 'खोज रद्द कर दी गई।',
      caducado: 'यह जाँच अब उपलब्ध नहीं है। कृपया फ़ाइल दोबारा चुनें।',
    },
    detalle: {
      etiqueta: 'खतरे का नाम',
      familias: 'फ़ैमिली',
      nombre: 'जाना-पहचाना नाम',
      tipo: 'VirusTotal के अनुसार प्रकार',
      primeraVez: 'पहली बार देखा गया',
      ultimo: 'पिछला विश्लेषण',
      reputacion: 'प्रतिष्ठा',
      firma: 'डिजिटल हस्ताक्षर',
      sinFirma: 'कोई डिजिटल हस्ताक्षर नहीं',
      motores: (n) => `इसे पकड़ने वाले एंटीवायरस (${n})`,
      sinDetecciones: 'कोई भी एंटीवायरस इसे नहीं पकड़ता।',
      sospechoso: 'संदिग्ध',
      sinNombre: 'बिना नाम',
    },
    firmaNota:
      'डिजिटल हस्ताक्षर की जानकारी VirusTotal से मिली है; WolfCore Dev आपके कंप्यूटर पर इसकी पुष्टि नहीं करता।',
  },
  subir: {
    boton: 'VirusTotal पर अपलोड करें',
    confirmarTitulo: 'क्या फ़ाइल VirusTotal पर अपलोड करें?',
    confirmarTexto:
      'आप जो अपलोड करेंगे वह VirusTotal पर सहेजा जाता है और उसके ग्राहक (सुरक्षा कंपनियाँ और शोधकर्ता) उसे डाउनलोड कर सकते हैं। निजी जानकारी, पासवर्ड या कोई भी गोपनीय चीज़ वाले दस्तावेज़ अपलोड न करें।',
    confirmar: 'अपलोड करें',
    subiendo: 'फ़ाइल अपलोड हो रही है…',
    enCola: 'VirusTotal की कतार में…',
    analizando: 'VirusTotal इसका विश्लेषण कर रहा है…',
    esperar: 'इंतज़ार बंद करें',
    tarda: 'VirusTotal पर विश्लेषण अभी जारी है। कुछ मिनट बाद दोबारा पूछें।',
    fallos: {
      sinConfirmar: 'कुछ भी अपलोड नहीं हुआ: आपकी पुष्टि ज़रूरी है।',
      grande: 'फ़ाइल VirusTotal पर अपलोड करने के लिए बहुत बड़ी है।',
      cambiado: 'जाँच के बाद फ़ाइल बदल गई: इसे अपलोड नहीं किया गया। कृपया दोबारा जाँचें।',
      ilegible: 'अपलोड के लिए फ़ाइल पढ़ी नहीं जा सकी।',
    },
  },
  senales: {
    titulo: 'संकेत',
    nota: 'आसान सुराग जिन्हें WolfCore Dev अपनी ओर से देखता है। ये अंतिम फ़ैसला नहीं हैं: ये आपको तय करने में मदद करते हैं।',
    ninguna: 'कोई असामान्य संकेत नहीं दिखा।',
    niveles: { alta: 'महत्वपूर्ण', media: 'ध्यान देने योग्य', info: 'जानकारी के लिए' },
    textos: {
      dobleExtension: (dato) =>
        `नाम में दो एक्सटेंशन हैं (${dato}): यह दस्तावेज़ जैसा दिखता है, पर प्रोग्राम की तरह खुलता है। यह एक आम चाल है।`,
      caracterRtl: 'नाम में एक अदृश्य अक्षर है जो असली एक्सटेंशन छिपाने के लिए टेक्स्ट को उलट देता है।',
      ejecutableDisfrazado: (dato) =>
        dato
          ? `अंदर से यह एक प्रोग्राम है, हालाँकि इसका एक्सटेंशन (.${dato}) इसे कुछ और बताता है।`
          : 'अंदर से यह एक प्रोग्राम है, हालाँकि इसका एक्सटेंशन प्रोग्राम वाला नहीं है।',
      scriptDescargado: (dato) =>
        `यह इंटरनेट से डाउनलोड की गई स्क्रिप्ट है${dato ? ` (${dato})` : ''}। इसे खोलने पर आपके कंप्यूटर पर कमांड चलते हैं।`,
      ejecutableDescargado: (dato) =>
        `यह इंटरनेट से डाउनलोड किया गया प्रोग्राम है${dato ? ` (${dato})` : ''}। इसे तभी खोलें जब आपको उस साइट पर भरोसा हो।`,
      macrosOffice:
        'इसमें मैक्रो हैं: दस्तावेज़ के अंदर छोटे प्रोग्राम। अगर आपको इनकी उम्मीद नहीं थी, तो इन्हें चालू न करें।',
      pdfActivo: (dato) => `यह PDF कार्रवाइयाँ चला सकता है या इसके अंदर फ़ाइलें हैं (${dato})।`,
      extensionRiesgo: (dato) => `.${dato} फ़ाइलें खोलने पर कमांड चला सकती हैं।`,
    },
  },
  acciones: {
    titulo: 'क्या करें',
    papelera: 'ट्रैश में डालें',
    abrirCarpeta: 'फ़ोल्डर खोलें',
    otro: 'दूसरी फ़ाइल जाँचें',
    confirmarTitulo: 'क्या फ़ाइल को ट्रैश में डालें?',
    confirmarTexto: (nombre) =>
      `“${nombre}” सिस्टम के ट्रैश में चली जाएगी। अगर गलती हो जाए, तो आप उसे वहाँ से वापस ला सकते हैं।`,
    confirmar: 'ट्रैश में डालें',
    enPapelera: 'फ़ाइल ट्रैश में है।',
    fallos: {
      sinConfirmar: 'कुछ भी नहीं हटाया गया: आपकी पुष्टि ज़रूरी है।',
      caducado: 'यह जाँच अब उपलब्ध नहीं है। कृपया फ़ाइल दोबारा चुनें।',
      cambiado: 'जाँच के बाद फ़ाइल बदल गई: इसे नहीं हटाया गया। कृपया दोबारा जाँचें।',
      sinPapelera:
        'फ़ाइल ट्रैश में नहीं डाली जा सकी (जैसे, USB ड्राइव या नेटवर्क ड्राइव पर)। कुछ भी मिटाया नहीं गया।',
    },
    nunca: 'WolfCore Dev कभी भी अपने-आप फ़ाइल को न खोलता है, न चलाता है, न मिटाता है।',
  },
};

const id: TextosRevisarArchivo = {
  tarjeta: {
    nombre: 'Periksa berkas',
    descripcion:
      'Ketahui apakah suatu berkas bersih, mencurigakan, atau berbahaya sebelum Anda membukanya.',
  },
  claves: 'virus antivirus malware ancaman trojan hash aman unduhan pindai',
  intro:
    'Periksa berkas sebelum Anda membukanya. WolfCore Dev bukan antivirus: aplikasi ini menggabungkan hash berkas, antivirus di komputer Anda, VirusTotal, dan beberapa tanda sederhana, lalu menjelaskan hasilnya.',
  honestidad: {
    titulo: 'Apa yang dilakukan dan tidak dilakukan',
    texto:
      'Berkas tidak pernah dibuka atau dijalankan. Hanya hash-nya (kode yang mengenalinya) yang dikirim ke VirusTotal, kecuali Anda memutuskan untuk mengunggahnya. Tidak ada cara yang dapat menangkap semua ancaman: jika Anda tidak memercayai suatu berkas, jangan membukanya meskipun hasilnya bersih.',
  },
  soltar: {
    titulo: 'Seret berkas ke sini',
    o: 'atau',
    elegir: 'Pilih berkas',
    limite: (mb) => `Satu berkas berukuran hingga ${mb} MB.`,
    suelte: 'Lepaskan berkas untuk memeriksanya',
  },
  leyendo: 'Menghitung hash berkas…',
  errores: {
    noEsArchivo: 'Itu bukan berkas. Pilih berkas, bukan folder.',
    vacio: 'Berkas kosong: tidak ada yang bisa diperiksa.',
    grande: (mb) => `Ukuran berkas melebihi ${mb} MB, batas terbesar yang dapat diperiksa di sini.`,
    ilegible:
      'Berkas tidak dapat dibaca. Pastikan berkas tersebut ada dan Anda memiliki izin untuk membukanya.',
    cancelado: 'Pemeriksaan dibatalkan.',
    varios: 'Lepaskan satu berkas saja.',
  },
  archivo: {
    titulo: 'Berkas',
    tamano: 'Ukuran',
    tipo: 'Jenis sebenarnya',
    extension: 'Ekstensi',
    sinExtension: 'tanpa ekstensi',
    huella: 'Hash SHA-256',
    copiarHuella: 'Salin hash',
    ruta: 'Lokasi',
    copiarRuta: 'Salin jalur',
    descargado: (sitio) => `Diunduh dari internet, dari ${sitio}.`,
    descargadoSinSitio: 'Diunduh dari internet.',
  },
  tipos: {
    pe: 'Program Windows',
    elf: 'Program Linux',
    macho: 'Program macOS',
    zip: 'Arsip ZIP',
    office: 'Dokumen Office',
    ole: 'Dokumen Office lama atau penginstal',
    pdf: 'Dokumen PDF',
    script: 'Skrip (perintah teks)',
    lnk: 'Pintasan Windows',
    rar: 'Arsip RAR',
    '7z': 'Arsip 7z',
    gzip: 'Arsip gzip',
    imagen: 'Gambar',
    texto: 'Teks',
    desconocido: 'Tidak dikenali',
  },
  veredicto: {
    titulos: {
      limpio: 'Bersih',
      sospechoso: 'Mencurigakan',
      malicioso: 'Berbahaya',
      desconocido: 'Tidak diketahui',
    },
    resumen: {
      limpio: 'Tidak ditemukan hal yang berbahaya.',
      sospechoso: 'Ada alasan untuk berhati-hati. Lihat rinciannya sebelum membukanya.',
      malicioso: 'Sangat mungkin berbahaya. Jangan membukanya.',
      desconocido: 'Data belum cukup untuk memastikannya.',
    },
    comprobando: 'Memeriksa…',
    porQue: 'Alasannya',
    tipoAmenaza: 'Jenis ancaman',
  },
  motivos: {
    antivirusAmenaza: (motor, nombre) => `${motor} mendeteksinya sebagai ${nombre}.`,
    antivirusAmenazaSinNombre: (motor) => `${motor} mendeteksi ancaman.`,
    antivirusLimpio: (motor) => `${motor} tidak menemukan ancaman.`,
    vtMuchos: (n, total) => `${n} dari ${total} antivirus VirusTotal mendeteksinya.`,
    vtPocos: (n, total) => `Hanya ${n} dari ${total} antivirus VirusTotal yang mendeteksinya.`,
    vtSospechoso: (n, total) =>
      `${n} dari ${total} antivirus VirusTotal menganggapnya mencurigakan.`,
    vtLimpio: (total) => `Tidak satu pun dari ${total} antivirus VirusTotal mendeteksinya.`,
    vtDesconocido: 'VirusTotal tidak mengenal berkas ini: belum ada yang menganalisisnya.',
    senalAlta: (n) =>
      n === 1
        ? 'Ada satu tanda penipuan (lihat “Sinyal”).'
        : `Ada ${n} tanda penipuan (lihat “Sinyal”).`,
    firmado: (nombre) => `Ditandatangani secara digital oleh ${nombre}.`,
    firmadoSinNombre: 'Ditandatangani secara digital.',
    posibleFalsoPositivo:
      'Deteksi sedikit atau program bertanda tangan: bisa jadi ini positif palsu. Periksa di VirusTotal.',
    sinComprobar: 'Tidak dapat diperiksa dengan antivirus apa pun.',
  },
  motores: { defender: 'Microsoft Defender', clamav: 'ClamAV' },
  categorias: {
    ransomware: {
      nombre: 'Ransomware',
      texto: 'Mengenkripsi berkas Anda dan meminta uang untuk mengembalikannya.',
    },
    trojan: {
      nombre: 'Trojan',
      texto: 'Berpura-pura menjadi sesuatu yang berguna agar bisa menyusup dan merusak diam-diam.',
    },
    backdoor: {
      nombre: 'Pintu belakang',
      texto: 'Memungkinkan orang lain mengendalikan komputer Anda dari jauh.',
    },
    spyware: {
      nombre: 'Mata-mata atau pencuri data',
      texto: 'Mencuri kata sandi, data bank, atau informasi lain.',
    },
    worm: {
      nombre: 'Cacing (worm)',
      texto: 'Menyalin diri sendiri ke komputer lain di jaringan atau lewat email.',
    },
    virus: { nombre: 'Virus', texto: 'Menempel pada berkas lain untuk menyebar.' },
    miner: {
      nombre: 'Penambang kripto',
      texto:
        'Memakai komputer Anda untuk menambang mata uang kripto: komputer jadi lambat dan boros listrik.',
    },
    downloader: { nombre: 'Pengunduh', texto: 'Mengunduh dan memasang program berbahaya lainnya.' },
    exploit: {
      nombre: 'Exploit',
      texto: 'Memanfaatkan celah pada suatu program untuk masuk ke komputer.',
    },
    hacktool: {
      nombre: 'Alat peretasan',
      texto:
        'Dipakai untuk menyerang atau memata-matai komputer. Kadang digunakan oleh administrator, tetapi sebaiknya Anda tahu.',
    },
    adware: { nombre: 'Adware', texto: 'Memenuhi komputer atau peramban Anda dengan iklan.' },
    pua: {
      nombre: 'Program yang tidak diinginkan (PUA)',
      texto:
        'Bukan virus, tetapi melakukan hal yang mungkin tidak Anda inginkan: bilah alat, iklan, atau program tambahan.',
    },
    phishing: {
      nombre: 'Penipuan (phishing)',
      texto: 'Meniru bank atau layanan terkenal untuk mencuri data Anda.',
    },
    test: {
      nombre: 'Berkas uji',
      texto: 'Berkas tidak berbahaya yang dipakai untuk memastikan antivirus berfungsi.',
    },
    packed: {
      nombre: 'Dikemas',
      texto:
        'Dikompresi atau dilindungi untuk menyembunyikan isinya. Banyak program sah juga melakukannya: ini positif palsu yang umum.',
    },
    other: { nombre: 'Lainnya', texto: 'Jenis ancaman yang tidak memiliki penjelasan sederhana.' },
  },
  contadores: {
    titulo: 'Hasil VirusTotal',
    malicioso: 'Berbahaya',
    sospechoso: 'Mencurigakan',
    inofensivo: 'Tidak berbahaya',
    sinDetectar: 'Tidak terdeteksi',
    deTotal: (total) => `dari ${total} antivirus`,
  },
  antivirus: {
    titulo: 'Antivirus di komputer Anda',
    revisando: (motor) => `${motor} sedang memeriksa berkas…`,
    limpio: (motor) => `${motor} tidak menemukan ancaman.`,
    amenaza: (motor) => `${motor} menemukan:`,
    sinNombre: 'ancaman tanpa nama',
    desactivado: (motor) =>
      `${motor} dinonaktifkan atau digantikan oleh antivirus lain. Periksa berkas dengan antivirus tersebut.`,
    noHayDefender: 'Microsoft Defender tidak ditemukan di komputer ini.',
    noInstalado:
      'ClamAV belum terpasang. Anda dapat memasangnya sendiri dengan salah satu perintah berikut di terminal:',
    error: (codigo) => `Antivirus berhenti dengan kesalahan (kode ${codigo}).`,
    cambiado: 'Berkas berubah setelah diperiksa. Periksa lagi.',
    caducado: 'Pemeriksaan ini sudah tidak tersedia. Pilih berkasnya lagi.',
    cancelado: 'Pemindaian dibatalkan.',
    repetir: 'Pindai lagi',
    nota: 'Hanya hasilnya yang dibaca: tidak ada yang diubah pada antivirus dan berkas tidak dipindahkan.',
  },
  vt: {
    titulo: 'VirusTotal',
    explicacion:
      'VirusTotal memeriksa berkas dengan sekitar 70 antivirus. Dengan kunci gratis Anda, WolfCore Dev menanyakan hash berkas kepadanya dan menampilkan hasilnya di sini.',
    sinClave: 'Tanpa kunci, Anda dapat melihat hasilnya di situs web VirusTotal.',
    clave: 'Kunci API VirusTotal',
    claveMarcador: 'Tempel kunci Anda di sini',
    guardarClave: 'Simpan kunci',
    conseguirClave: 'Dapatkan kunci gratis',
    claveGuardada: (final) => `Kunci tersimpan (berakhiran ${final}).`,
    quitarClave: 'Hapus kunci',
    claveFormato: 'Itu tidak tampak seperti kunci VirusTotal: isinya huruf dan angka, tanpa spasi.',
    sinCifrado:
      'Komputer ini tidak dapat menyimpan kunci terenkripsi, sehingga kunci tidak disimpan.',
    claveNota:
      'Disimpan terenkripsi di komputer ini dan hanya dikirim ke virustotal.com. Paket gratis mengizinkan 4 permintaan per menit dan 500 per hari.',
    consultando: 'Menanyakan ke VirusTotal…',
    consultar: 'Tanyakan lagi',
    ver: 'Lihat di VirusTotal',
    desconocido: 'VirusTotal tidak mengenal berkas ini. Anda dapat mengunggahnya agar dianalisis.',
    fallos: {
      sinClave: 'Simpan kunci VirusTotal Anda untuk memeriksanya di sini.',
      claveInvalida: 'VirusTotal tidak menerima kunci tersebut. Periksa atau tempel kunci lain.',
      cuota:
        'Kuota VirusTotal sudah habis (paket gratis: 4 permintaan per menit dan 500 per hari). Tunggu satu menit lalu coba lagi.',
      sinRed: 'Tidak dapat terhubung ke VirusTotal. Periksa koneksi internet Anda.',
      plazo: 'VirusTotal terlalu lama menjawab. Coba lagi.',
      respuestaRara: 'VirusTotal memberikan jawaban yang tidak terduga. Coba lagi nanti.',
      cancelado: 'Permintaan dibatalkan.',
      caducado: 'Pemeriksaan ini sudah tidak tersedia. Pilih berkasnya lagi.',
    },
    detalle: {
      etiqueta: 'Nama ancaman',
      familias: 'Keluarga',
      nombre: 'Nama yang dikenal',
      tipo: 'Jenis menurut VirusTotal',
      primeraVez: 'Pertama kali terlihat',
      ultimo: 'Analisis terakhir',
      reputacion: 'Reputasi',
      firma: 'Tanda tangan digital',
      sinFirma: 'Tanpa tanda tangan digital',
      motores: (n) => `Antivirus yang mendeteksinya (${n})`,
      sinDetecciones: 'Tidak ada antivirus yang mendeteksinya.',
      sospechoso: 'mencurigakan',
      sinNombre: 'tanpa nama',
    },
    firmaNota:
      'Tanda tangan digital ini adalah yang dilaporkan VirusTotal; WolfCore Dev tidak memverifikasinya di komputer Anda.',
  },
  subir: {
    boton: 'Unggah ke VirusTotal',
    confirmarTitulo: 'Unggah berkas ke VirusTotal?',
    confirmarTexto:
      'Apa pun yang Anda unggah akan disimpan di VirusTotal dan dapat diunduh oleh pelanggannya (perusahaan keamanan dan peneliti). Jangan unggah dokumen berisi data pribadi, kata sandi, atau hal pribadi apa pun.',
    confirmar: 'Unggah',
    subiendo: 'Mengunggah berkas…',
    enCola: 'Dalam antrean VirusTotal…',
    analizando: 'VirusTotal sedang menganalisisnya…',
    esperar: 'Berhenti menunggu',
    tarda: 'Analisis masih berjalan di VirusTotal. Tanyakan lagi dalam beberapa menit.',
    fallos: {
      sinConfirmar: 'Tidak ada yang diunggah: konfirmasi Anda diperlukan.',
      grande: 'Berkas terlalu besar untuk diunggah ke VirusTotal.',
      cambiado: 'Berkas berubah setelah diperiksa: tidak diunggah. Periksa lagi.',
      ilegible: 'Berkas tidak dapat dibaca untuk diunggah.',
    },
  },
  senales: {
    titulo: 'Sinyal',
    nota: 'Petunjuk sederhana yang dilihat sendiri oleh WolfCore Dev. Ini bukan keputusan akhir: hanya membantu Anda memutuskan.',
    ninguna: 'Tidak terlihat tanda yang aneh.',
    niveles: { alta: 'Penting', media: 'Perlu diperhatikan', info: 'Informasi' },
    textos: {
      dobleExtension: (dato) =>
        `Namanya memiliki dua ekstensi (${dato}): tampak seperti dokumen, tetapi terbuka sebagai program. Ini trik yang umum.`,
      caracterRtl:
        'Namanya mengandung karakter tak terlihat yang membalik teks untuk menyembunyikan ekstensi aslinya.',
      ejecutableDisfrazado: (dato) =>
        dato
          ? `Isinya adalah program, meskipun ekstensinya (.${dato}) menunjukkan hal lain.`
          : 'Isinya adalah program, meskipun tidak memiliki ekstensi program.',
      scriptDescargado: (dato) =>
        `Ini skrip yang diunduh dari internet${dato ? ` (${dato})` : ''}. Jika dibuka, skrip ini menjalankan perintah di komputer Anda.`,
      ejecutableDescargado: (dato) =>
        `Ini program yang diunduh dari internet${dato ? ` (${dato})` : ''}. Buka hanya jika Anda memercayai situsnya.`,
      macrosOffice:
        'Berisi makro: program kecil di dalam dokumen. Jika Anda tidak mengharapkannya, jangan aktifkan.',
      pdfActivo: (dato) =>
        `PDF ini dapat menjalankan tindakan atau membawa berkas di dalamnya (${dato}).`,
      extensionRiesgo: (dato) => `Berkas .${dato} dapat menjalankan perintah saat dibuka.`,
    },
  },
  acciones: {
    titulo: 'Yang harus dilakukan',
    papelera: 'Pindahkan ke tempat sampah',
    abrirCarpeta: 'Buka folder',
    otro: 'Periksa berkas lain',
    confirmarTitulo: 'Pindahkan berkas ke tempat sampah?',
    confirmarTexto: (nombre) =>
      `“${nombre}” akan masuk ke tempat sampah sistem. Jika Anda keliru, Anda dapat memulihkannya dari sana.`,
    confirmar: 'Pindahkan ke tempat sampah',
    enPapelera: 'Berkas ada di tempat sampah.',
    fallos: {
      sinConfirmar: 'Tidak ada yang dipindahkan: konfirmasi Anda diperlukan.',
      caducado: 'Pemeriksaan ini sudah tidak tersedia. Pilih berkasnya lagi.',
      cambiado: 'Berkas berubah setelah diperiksa: tidak dipindahkan. Periksa lagi.',
      sinPapelera:
        'Tidak dapat dipindahkan ke tempat sampah (misalnya, di flashdisk USB atau drive jaringan). Tidak ada yang dihapus.',
    },
    nunca:
      'WolfCore Dev tidak pernah membuka, menjalankan, atau menghapus berkas atas kemauannya sendiri.',
  },
};

const it: TextosRevisarArchivo = {
  tarjeta: {
    nombre: 'Controlla file',
    descripcion: 'Sapere se un file è pulito, sospetto o dannoso prima di aprirlo.',
  },
  claves: 'virus antivirus malware minaccia trojan impronta hash sicuro download scansione',
  intro:
    'Controlli un file prima di aprirlo. WolfCore Dev non è un antivirus: mette insieme l’impronta del file, l’antivirus del suo computer, VirusTotal e alcuni segnali semplici, e le spiega il risultato.',
  honestidad: {
    titulo: 'Che cosa fa e che cosa non fa',
    texto:
      'Il file non viene mai aperto né eseguito. A VirusTotal viene inviata solo la sua impronta (un codice che lo identifica), a meno che lei non decida di caricarlo. Nessun metodo rileva tutte le minacce: se un file non le ispira fiducia, non lo apra, anche se risulta pulito.',
  },
  soltar: {
    titulo: 'Trascini qui un file',
    o: 'oppure',
    elegir: 'Scegli file',
    limite: (mb) => `Un file di massimo ${mb} MB.`,
    suelte: 'Rilasci il file per controllarlo',
  },
  leyendo: 'Calcolo dell’impronta del file…',
  errores: {
    noEsArchivo: 'Questo non è un file. Scelga un file, non una cartella.',
    vacio: 'Il file è vuoto: non c’è niente da controllare.',
    grande: (mb) => `Il file supera ${mb} MB, il massimo che si può controllare qui.`,
    ilegible:
      'Impossibile leggere il file. Verifichi che esista e che lei abbia il permesso di aprirlo.',
    cancelado: 'Il controllo è stato annullato.',
    varios: 'Rilasci un solo file.',
  },
  archivo: {
    titulo: 'Il file',
    tamano: 'Dimensione',
    tipo: 'Tipo reale',
    extension: 'Estensione',
    sinExtension: 'senza estensione',
    huella: 'Impronta SHA-256',
    copiarHuella: 'Copia impronta',
    ruta: 'Posizione',
    copiarRuta: 'Copia il percorso',
    descargado: (sitio) => `Scaricato da internet, da ${sitio}.`,
    descargadoSinSitio: 'Scaricato da internet.',
  },
  tipos: {
    pe: 'Programma per Windows',
    elf: 'Programma per Linux',
    macho: 'Programma per macOS',
    zip: 'Archivio compresso ZIP',
    office: 'Documento di Office',
    ole: 'Vecchio documento di Office o programma di installazione',
    pdf: 'Documento PDF',
    script: 'Script (comandi di testo)',
    lnk: 'Collegamento di Windows',
    rar: 'Archivio compresso RAR',
    '7z': 'Archivio compresso 7z',
    gzip: 'Archivio compresso gzip',
    imagen: 'Immagine',
    texto: 'Testo',
    desconocido: 'Non riconosciuto',
  },
  veredicto: {
    titulos: {
      limpio: 'Pulito',
      sospechoso: 'Sospetto',
      malicioso: 'Dannoso',
      desconocido: 'Sconosciuto',
    },
    resumen: {
      limpio: 'Non è stato trovato nulla di pericoloso.',
      sospechoso: 'Ci sono motivi per diffidare. Guardi i dettagli prima di aprirlo.',
      malicioso: 'È molto probabile che sia dannoso. Non lo apra.',
      desconocido: 'Non ci sono dati sufficienti per saperlo.',
    },
    comprobando: 'Controllo in corso…',
    porQue: 'Perché',
    tipoAmenaza: 'Tipo di minaccia',
  },
  motivos: {
    antivirusAmenaza: (motor, nombre) => `${motor} lo rileva come ${nombre}.`,
    antivirusAmenazaSinNombre: (motor) => `${motor} rileva una minaccia.`,
    antivirusLimpio: (motor) => `${motor} non ha trovato minacce.`,
    vtMuchos: (n, total) => `${n} antivirus di VirusTotal su ${total} lo rilevano.`,
    vtPocos: (n, total) => `Solo ${n} antivirus di VirusTotal su ${total} lo rilevano.`,
    vtSospechoso: (n, total) => `${n} antivirus di VirusTotal su ${total} lo considerano sospetto.`,
    vtLimpio: (total) => `Nessuno dei ${total} antivirus di VirusTotal lo rileva.`,
    vtDesconocido: 'VirusTotal non conosce questo file: nessuno lo ha ancora analizzato.',
    senalAlta: (n) =>
      n === 1
        ? 'Ha un segnale di inganno (vedere “Segnali”).'
        : `Ha ${n} segnali di inganno (vedere “Segnali”).`,
    firmado: (nombre) => `È firmato digitalmente da ${nombre}.`,
    firmadoSinNombre: 'È firmato digitalmente.',
    posibleFalsoPositivo:
      'Poche rilevazioni o un programma firmato: può essere un falso positivo. Lo verifichi su VirusTotal.',
    sinComprobar: 'Non è stato possibile controllarlo con nessun antivirus.',
  },
  motores: { defender: 'Microsoft Defender', clamav: 'ClamAV' },
  categorias: {
    ransomware: {
      nombre: 'Ransomware',
      texto: 'Cifra i suoi file e chiede denaro per restituirli.',
    },
    trojan: {
      nombre: 'Trojan',
      texto: 'Si spaccia per qualcosa di utile per intrufolarsi e fare danni di nascosto.',
    },
    backdoor: {
      nombre: 'Backdoor',
      texto: 'Permette a un’altra persona di controllare il suo computer a distanza.',
    },
    spyware: {
      nombre: 'Spyware o ladro di dati',
      texto: 'Ruba password, dati bancari o altre informazioni.',
    },
    worm: {
      nombre: 'Worm',
      texto: 'Si copia da solo su altri computer della rete o tramite e-mail.',
    },
    virus: { nombre: 'Virus', texto: 'Si attacca ad altri file per diffondersi.' },
    miner: {
      nombre: 'Miner',
      texto: 'Usa il suo computer per generare criptovalute: lo rallenta e consuma corrente.',
    },
    downloader: { nombre: 'Downloader', texto: 'Scarica e installa altri programmi dannosi.' },
    exploit: {
      nombre: 'Exploit',
      texto: 'Sfrutta un difetto di un programma per entrare nel computer.',
    },
    hacktool: {
      nombre: 'Strumento di hacking',
      texto:
        'Serve ad attaccare o spiare computer. A volte lo usano gli amministratori, ma è bene saperlo.',
    },
    adware: { nombre: 'Adware', texto: 'Riempie il computer o il browser di pubblicità.' },
    pua: {
      nombre: 'Programma indesiderato (PUA)',
      texto:
        'Non è un virus, ma fa cose che forse lei non vuole: barre degli strumenti, pubblicità o programmi aggiuntivi.',
    },
    phishing: {
      nombre: 'Phishing',
      texto: 'Imita una banca o un servizio noto per rubarle i dati.',
    },
    test: {
      nombre: 'File di prova',
      texto: 'Un file innocuo usato per verificare che l’antivirus funzioni.',
    },
    packed: {
      nombre: 'Compattato',
      texto:
        'È compresso o protetto per nascondere il contenuto. Lo fanno anche molti programmi legittimi: è un falso positivo frequente.',
    },
    other: { nombre: 'Altro', texto: 'Un tipo di minaccia senza una spiegazione semplice.' },
  },
  contadores: {
    titulo: 'Risultato di VirusTotal',
    malicioso: 'Dannoso',
    sospechoso: 'Sospetto',
    inofensivo: 'Innocuo',
    sinDetectar: 'Non rilevato',
    deTotal: (total) => `su ${total} antivirus`,
  },
  antivirus: {
    titulo: 'Antivirus del suo computer',
    revisando: (motor) => `${motor} sta controllando il file…`,
    limpio: (motor) => `${motor} non ha trovato minacce.`,
    amenaza: (motor) => `${motor} ha trovato:`,
    sinNombre: 'una minaccia senza nome',
    desactivado: (motor) =>
      `${motor} è disattivato o sostituito da un altro antivirus. Controlli il file con quell’antivirus.`,
    noHayDefender: 'Microsoft Defender non è stato trovato su questo computer.',
    noInstalado:
      'ClamAV non è installato. Può installarlo lei con uno di questi comandi in un terminale:',
    error: (codigo) => `L’antivirus è terminato con un errore (codice ${codigo}).`,
    cambiado: 'Il file è cambiato dopo il controllo. Lo controlli di nuovo.',
    caducado: 'Questo controllo non è più disponibile. Scelga di nuovo il file.',
    cancelado: 'La scansione è stata annullata.',
    repetir: 'Analizza di nuovo',
    nota: 'Viene letto solo il risultato: non si modifica nulla dell’antivirus e il file non viene spostato.',
  },
  vt: {
    titulo: 'VirusTotal',
    explicacion:
      'VirusTotal controlla i file con circa 70 antivirus. Con la sua chiave gratuita, WolfCore Dev lo interroga sull’impronta e mostra qui il risultato.',
    sinClave: 'Senza chiave, può vedere il risultato sul sito di VirusTotal.',
    clave: 'Chiave API di VirusTotal',
    claveMarcador: 'Incolli qui la sua chiave',
    guardarClave: 'Salva chiave',
    conseguirClave: 'Ottieni una chiave gratis',
    claveGuardada: (final) => `Chiave salvata (termina con ${final}).`,
    quitarClave: 'Rimuovi chiave',
    claveFormato: 'Non sembra una chiave di VirusTotal: è fatta di lettere e numeri, senza spazi.',
    sinCifrado:
      'Questo computer non può conservare chiavi cifrate, quindi la chiave non è stata salvata.',
    claveNota:
      'Viene salvata cifrata su questo computer e inviata solo a virustotal.com. Il piano gratuito consente 4 richieste al minuto e 500 al giorno.',
    consultando: 'Interrogazione di VirusTotal…',
    consultar: 'Interroga di nuovo',
    ver: 'Vedi su VirusTotal',
    desconocido: 'VirusTotal non conosce questo file. Può caricarlo per farlo analizzare.',
    fallos: {
      sinClave: 'Salvi la sua chiave di VirusTotal per consultare qui.',
      claveInvalida: 'VirusTotal non accetta la chiave. La controlli o ne incolli un’altra.',
      cuota:
        'La quota di VirusTotal è esaurita (piano gratuito: 4 richieste al minuto e 500 al giorno). Attenda un minuto e riprovi.',
      sinRed: 'Impossibile connettersi a VirusTotal. Controlli la connessione a internet.',
      plazo: 'VirusTotal ha impiegato troppo tempo a rispondere. Riprovi.',
      respuestaRara: 'VirusTotal ha dato una risposta inattesa. Riprovi più tardi.',
      cancelado: 'La richiesta è stata annullata.',
      caducado: 'Questo controllo non è più disponibile. Scelga di nuovo il file.',
    },
    detalle: {
      etiqueta: 'Nome della minaccia',
      familias: 'Famiglie',
      nombre: 'Nome noto',
      tipo: 'Tipo secondo VirusTotal',
      primeraVez: 'Visto per la prima volta',
      ultimo: 'Ultima analisi',
      reputacion: 'Reputazione',
      firma: 'Firma digitale',
      sinFirma: 'Senza firma digitale',
      motores: (n) => `Antivirus che lo rilevano (${n})`,
      sinDetecciones: 'Nessun antivirus lo rileva.',
      sospechoso: 'sospetto',
      sinNombre: 'senza nome',
    },
    firmaNota:
      'La firma digitale è quella riportata da VirusTotal; WolfCore Dev non la verifica sul suo computer.',
  },
  subir: {
    boton: 'Carica su VirusTotal',
    confirmarTitulo: 'Caricare il file su VirusTotal?',
    confirmarTexto:
      'Ciò che carica resta conservato su VirusTotal e i suoi clienti (aziende di sicurezza e ricercatori) possono scaricarlo. Non carichi documenti con dati personali, password o altro di privato.',
    confirmar: 'Carica',
    subiendo: 'Caricamento del file…',
    enCola: 'In coda su VirusTotal…',
    analizando: 'VirusTotal lo sta analizzando…',
    esperar: 'Smetti di aspettare',
    tarda: 'L’analisi continua su VirusTotal. Consulti di nuovo tra qualche minuto.',
    fallos: {
      sinConfirmar: 'Non è stato caricato nulla: serve la sua conferma.',
      grande: 'Il file è troppo grande per essere caricato su VirusTotal.',
      cambiado:
        'Il file è cambiato dopo il controllo: non è stato caricato. Lo controlli di nuovo.',
      ilegible: 'Impossibile leggere il file per caricarlo.',
    },
  },
  senales: {
    titulo: 'Segnali',
    nota: 'Indizi semplici che WolfCore Dev esamina per conto proprio. Non sono un verdetto: la aiutano a decidere.',
    ninguna: 'Non è stato notato nessun segnale strano.',
    niveles: { alta: 'Importante', media: 'Da tenere presente', info: 'Informativo' },
    textos: {
      dobleExtension: (dato) =>
        `Il nome ha due estensioni (${dato}): sembra un documento, ma si apre come un programma. È un trucco frequente.`,
      caracterRtl:
        'Il nome contiene un carattere invisibile che capovolge il testo per nascondere l’estensione vera.',
      ejecutableDisfrazado: (dato) =>
        dato
          ? `All’interno è un programma, anche se la sua estensione (.${dato}) dice che è un’altra cosa.`
          : 'All’interno è un programma, anche se non ha un’estensione da programma.',
      scriptDescargado: (dato) =>
        `È uno script scaricato da internet${dato ? ` (${dato})` : ''}. Aprendolo esegue comandi sul suo computer.`,
      ejecutableDescargado: (dato) =>
        `È un programma scaricato da internet${dato ? ` (${dato})` : ''}. Lo apra solo se si fida del sito.`,
      macrosOffice:
        'Contiene macro: piccoli programmi dentro il documento. Se non se le aspetta, non le attivi.',
      pdfActivo: (dato) => `Il PDF può eseguire azioni o contiene file al suo interno (${dato}).`,
      extensionRiesgo: (dato) => `I file .${dato} possono eseguire comandi quando vengono aperti.`,
    },
  },
  acciones: {
    titulo: 'Che cosa fare',
    papelera: 'Sposta nel cestino',
    abrirCarpeta: 'Apri cartella',
    otro: 'Controlla un altro',
    confirmarTitulo: 'Spostare il file nel cestino?',
    confirmarTexto: (nombre) =>
      `“${nombre}” andrà nel cestino di sistema. In caso di errore, potrà recuperarlo da lì.`,
    confirmar: 'Sposta nel cestino',
    enPapelera: 'Il file è nel cestino.',
    fallos: {
      sinConfirmar: 'Non è stato spostato nulla: serve la sua conferma.',
      caducado: 'Questo controllo non è più disponibile. Scelga di nuovo il file.',
      cambiado:
        'Il file è cambiato dopo il controllo: non è stato spostato. Lo controlli di nuovo.',
      sinPapelera:
        'Impossibile spostarlo nel cestino (per esempio su una chiavetta USB o un’unità di rete). Non è stato eliminato nulla.',
    },
    nunca: 'WolfCore Dev non apre, esegue né elimina mai il file di propria iniziativa.',
  },
};

const ja: TextosRevisarArchivo = {
  tarjeta: {
    nombre: 'ファイルを検査',
    descripcion: 'ファイルを開く前に、安全か、疑わしいか、悪意があるかを確認します。',
  },
  claves:
    'ウイルス アンチウイルス マルウェア 脅威 トロイの木馬 ハッシュ 安全 ダウンロード 検査 スキャン',
  intro:
    'ファイルは開く前に検査してください。WolfCore Dev はアンチウイルスではありません。ファイルのハッシュ値、お使いのパソコンのアンチウイルス、VirusTotal、いくつかの簡単な手がかりを組み合わせて、結果を説明します。',
  honestidad: {
    titulo: 'できることと、できないこと',
    texto:
      'ファイルを開いたり実行したりすることはありません。VirusTotal に送るのはハッシュ値（ファイルを識別するコード）だけです。アップロードすると決めた場合は別です。どんな方法でもすべての脅威を検出することはできません。信用できないファイルは、安全という結果が出ても開かないでください。',
  },
  soltar: {
    titulo: 'ここにファイルをドラッグしてください',
    o: 'または',
    elegir: 'ファイルを選択',
    limite: (mb) => `${mb} MB までのファイルを 1 つ。`,
    suelte: 'ファイルをドロップすると検査します',
  },
  leyendo: 'ファイルのハッシュ値を計算しています…',
  errores: {
    noEsArchivo: 'これはファイルではありません。フォルダーではなく、ファイルを選んでください。',
    vacio: 'ファイルが空のため、検査するものがありません。',
    grande: (mb) => `ファイルが ${mb} MB を超えています。ここで検査できるのは ${mb} MB までです。`,
    ilegible:
      'ファイルを読み込めませんでした。ファイルがあるか、開く権限があるかを確認してください。',
    cancelado: '検査はキャンセルされました。',
    varios: 'ファイルは 1 つだけドロップしてください。',
  },
  archivo: {
    titulo: 'ファイル',
    tamano: 'サイズ',
    tipo: '実際の種類',
    extension: '拡張子',
    sinExtension: '拡張子なし',
    huella: 'SHA-256 ハッシュ値',
    copiarHuella: 'ハッシュ値をコピー',
    ruta: '場所',
    copiarRuta: 'パスをコピー',
    descargado: (sitio) => `インターネット（${sitio}）からダウンロードされたファイルです。`,
    descargadoSinSitio: 'インターネットからダウンロードされたファイルです。',
  },
  tipos: {
    pe: 'Windows のプログラム',
    elf: 'Linux のプログラム',
    macho: 'macOS のプログラム',
    zip: 'ZIP 圧縮ファイル',
    office: 'Office 文書',
    ole: '古い形式の Office 文書またはインストーラー',
    pdf: 'PDF 文書',
    script: 'スクリプト（テキストの命令）',
    lnk: 'Windows のショートカット',
    rar: 'RAR 圧縮ファイル',
    '7z': '7z 圧縮ファイル',
    gzip: 'gzip 圧縮ファイル',
    imagen: '画像',
    texto: 'テキスト',
    desconocido: '認識できません',
  },
  veredicto: {
    titulos: {
      limpio: '安全',
      sospechoso: '疑わしい',
      malicioso: '悪意あり',
      desconocido: '不明',
    },
    resumen: {
      limpio: '危険なものは見つかりませんでした。',
      sospechoso: '注意すべき理由があります。開く前に詳細を確認してください。',
      malicioso: '有害である可能性がとても高いです。開かないでください。',
      desconocido: '判断するための情報が足りません。',
    },
    comprobando: '確認しています…',
    porQue: '理由',
    tipoAmenaza: '脅威の種類',
  },
  motivos: {
    antivirusAmenaza: (motor, nombre) => `${motor} が ${nombre} として検出しました。`,
    antivirusAmenazaSinNombre: (motor) => `${motor} が脅威を検出しました。`,
    antivirusLimpio: (motor) => `${motor} では脅威は見つかりませんでした。`,
    vtMuchos: (n, total) => `VirusTotal のアンチウイルス ${total} 件中 ${n} 件が検出しています。`,
    vtPocos: (n, total) =>
      `検出したのは、VirusTotal のアンチウイルス ${total} 件中 ${n} 件だけです。`,
    vtSospechoso: (n, total) =>
      `VirusTotal のアンチウイルス ${total} 件中 ${n} 件が疑わしいと判断しています。`,
    vtLimpio: (total) => `VirusTotal のアンチウイルス ${total} 件は、どれも検出していません。`,
    vtDesconocido: 'VirusTotal にはこのファイルの情報がありません。まだ誰も分析していません。',
    senalAlta: (n) =>
      n === 1
        ? 'だます手口の兆候が 1 つあります（「手がかり」をご覧ください）。'
        : `だます手口の兆候が ${n} つあります（「手がかり」をご覧ください）。`,
    firmado: (nombre) => `${nombre} のデジタル署名があります。`,
    firmadoSinNombre: 'デジタル署名があります。',
    posibleFalsoPositivo:
      '検出が少ないか、署名のあるプログラムです。誤検出の可能性があります。VirusTotal で確認してください。',
    sinComprobar: 'どのアンチウイルスでも確認できませんでした。',
  },
  motores: { defender: 'Microsoft Defender', clamav: 'ClamAV' },
  categorias: {
    ransomware: {
      nombre: 'ランサムウェア',
      texto: 'ファイルを暗号化し、元に戻す代わりにお金を要求します。',
    },
    trojan: {
      nombre: 'トロイの木馬',
      texto: '役に立つもののふりをして入り込み、こっそり害を与えます。',
    },
    backdoor: {
      nombre: 'バックドア',
      texto: '他人がお使いのパソコンを遠隔操作できるようにします。',
    },
    spyware: { nombre: 'スパイウェア・情報窃取', texto: 'パスワード、銀行の情報などを盗みます。' },
    worm: {
      nombre: 'ワーム',
      texto: 'ネットワーク上の他のパソコンやメールを通じて、自分自身をコピーします。',
    },
    virus: { nombre: 'ウイルス', texto: '他のファイルに取りついて広がります。' },
    miner: {
      nombre: 'マイナー',
      texto: 'お使いのパソコンで暗号資産を採掘します。動作が遅くなり、電気を消費します。',
    },
    downloader: {
      nombre: 'ダウンローダー',
      texto: '他の有害なプログラムをダウンロードしてインストールします。',
    },
    exploit: {
      nombre: 'エクスプロイト',
      texto: 'プログラムの欠陥を悪用してパソコンに侵入します。',
    },
    hacktool: {
      nombre: 'ハッキングツール',
      texto:
        'パソコンへの攻撃や監視に使われます。管理者が使うこともありますが、知っておくべきものです。',
    },
    adware: { nombre: 'アドウェア', texto: 'パソコンやブラウザーに広告をたくさん表示します。' },
    pua: {
      nombre: '望ましくないプログラム（PUA）',
      texto:
        'ウイルスではありませんが、ツールバー、広告、追加のプログラムなど、望まないことをする場合があります。',
    },
    phishing: {
      nombre: 'フィッシング',
      texto: '銀行や有名なサービスになりすまして、情報を盗みます。',
    },
    test: {
      nombre: 'テストファイル',
      texto: 'アンチウイルスが動作するかを確認するための、無害なファイルです。',
    },
    packed: {
      nombre: 'パックされたファイル',
      texto:
        '中身を隠すために圧縮や保護がされています。正規のプログラムでもよく行われるため、誤検出がよくあります。',
    },
    other: { nombre: 'その他', texto: '簡単には説明できない種類の脅威です。' },
  },
  contadores: {
    titulo: 'VirusTotal の結果',
    malicioso: '悪意あり',
    sospechoso: '疑わしい',
    inofensivo: '無害',
    sinDetectar: '未検出',
    deTotal: (total) => `アンチウイルス ${total} 件中`,
  },
  antivirus: {
    titulo: 'お使いのパソコンのアンチウイルス',
    revisando: (motor) => `${motor} がファイルを検査しています…`,
    limpio: (motor) => `${motor} では脅威は見つかりませんでした。`,
    amenaza: (motor) => `${motor} が見つけたもの：`,
    sinNombre: '名前のない脅威',
    desactivado: (motor) =>
      `${motor} は無効になっているか、別のアンチウイルスに置き換えられています。そのアンチウイルスでファイルを検査してください。`,
    noHayDefender: 'このパソコンには Microsoft Defender が見つかりませんでした。',
    noInstalado:
      'ClamAV がインストールされていません。ターミナルで次のいずれかのコマンドを実行すると、ご自身でインストールできます：',
    error: (codigo) => `アンチウイルスがエラーで終了しました（コード ${codigo}）。`,
    cambiado: '検査の後にファイルが変更されました。もう一度検査してください。',
    caducado: 'この検査結果は利用できなくなりました。もう一度ファイルを選んでください。',
    cancelado: 'スキャンはキャンセルされました。',
    repetir: 'もう一度スキャン',
    nota: '結果を読み取るだけです。アンチウイルスの設定は変更せず、ファイルも移動しません。',
  },
  vt: {
    titulo: 'VirusTotal',
    explicacion:
      'VirusTotal は約 70 種類のアンチウイルスでファイルを検査します。無料のキーがあれば、WolfCore Dev がハッシュ値を問い合わせて、結果をここに表示します。',
    sinClave: 'キーがなくても、VirusTotal のウェブサイトで結果を確認できます。',
    clave: 'VirusTotal の API キー',
    claveMarcador: 'ここにキーを貼り付けてください',
    guardarClave: 'キーを保存',
    conseguirClave: '無料のキーを取得',
    claveGuardada: (final) => `キーを保存しました（末尾は ${final}）。`,
    quitarClave: 'キーを削除',
    claveFormato: 'VirusTotal のキーではないようです。キーは英字と数字で、空白は含みません。',
    sinCifrado: 'このパソコンはキーを暗号化して保存できないため、キーは保存されませんでした。',
    claveNota:
      'キーはこのパソコンに暗号化して保存され、virustotal.com にだけ送信されます。無料プランでは 1 分に 4 回、1 日に 500 回まで問い合わせできます。',
    consultando: 'VirusTotal に問い合わせています…',
    consultar: 'もう一度問い合わせる',
    ver: 'VirusTotal で見る',
    desconocido:
      'VirusTotal にはこのファイルの情報がありません。アップロードすると分析してもらえます。',
    fallos: {
      sinClave: 'ここで調べるには、VirusTotal のキーを保存してください。',
      claveInvalida:
        'VirusTotal がキーを受け付けません。キーを確認するか、別のキーを貼り付けてください。',
      cuota:
        'VirusTotal の利用上限に達しました（無料プラン：1 分に 4 回、1 日に 500 回）。1 分ほど待ってから、もう一度お試しください。',
      sinRed: 'VirusTotal に接続できませんでした。インターネット接続を確認してください。',
      plazo: 'VirusTotal の応答に時間がかかりすぎました。もう一度お試しください。',
      respuestaRara: 'VirusTotal から予期しない応答がありました。後でもう一度お試しください。',
      cancelado: '問い合わせはキャンセルされました。',
      caducado: 'この検査結果は利用できなくなりました。もう一度ファイルを選んでください。',
    },
    detalle: {
      etiqueta: '脅威の名前',
      familias: 'ファミリー',
      nombre: '知られている名前',
      tipo: 'VirusTotal による種類',
      primeraVez: '初めて確認された日',
      ultimo: '最後の分析',
      reputacion: '評価',
      firma: 'デジタル署名',
      sinFirma: 'デジタル署名なし',
      motores: (n) => `検出したアンチウイルス（${n}）`,
      sinDetecciones: 'どのアンチウイルスも検出していません。',
      sospechoso: '疑わしい',
      sinNombre: '名前なし',
    },
    firmaNota:
      'デジタル署名は VirusTotal が報告したものです。WolfCore Dev はお使いのパソコンで署名を検証していません。',
  },
  subir: {
    boton: 'VirusTotal にアップロード',
    confirmarTitulo: 'ファイルを VirusTotal にアップロードしますか？',
    confirmarTexto:
      'アップロードしたファイルは VirusTotal に保存され、その利用者（セキュリティ企業や研究者）がダウンロードできます。個人情報、パスワード、その他の非公開の内容を含む文書はアップロードしないでください。',
    confirmar: 'アップロード',
    subiendo: 'ファイルをアップロードしています…',
    enCola: 'VirusTotal の順番待ちです…',
    analizando: 'VirusTotal が分析しています…',
    esperar: '待つのをやめる',
    tarda: 'VirusTotal での分析はまだ続いています。数分後にもう一度問い合わせてください。',
    fallos: {
      sinConfirmar: '何もアップロードされませんでした。確認の操作が必要です。',
      grande: 'ファイルが大きすぎて、VirusTotal にアップロードできません。',
      cambiado:
        '検査の後にファイルが変更されたため、アップロードしませんでした。もう一度検査してください。',
      ilegible: 'アップロードするファイルを読み込めませんでした。',
    },
  },
  senales: {
    titulo: '手がかり',
    nota: 'WolfCore Dev が独自に確認する簡単なヒントです。最終的な判定ではなく、判断の参考にするものです。',
    ninguna: '不審な手がかりは見つかりませんでした。',
    niveles: { alta: '重要', media: '注意', info: '参考情報' },
    textos: {
      dobleExtension: (dato) =>
        `名前に拡張子が 2 つあります（${dato}）。文書のように見えますが、プログラムとして開きます。よく使われる手口です。`,
      caracterRtl:
        '名前に、文字の順序を逆にして本当の拡張子を隠す、目に見えない文字が含まれています。',
      ejecutableDisfrazado: (dato) =>
        dato
          ? `中身はプログラムですが、拡張子（.${dato}）は別のものを示しています。`
          : '中身はプログラムですが、プログラムの拡張子がありません。',
      scriptDescargado: (dato) =>
        `インターネットからダウンロードされたスクリプトです${dato ? ` (${dato})` : ''}。開くと、お使いのパソコンで命令が実行されます。`,
      ejecutableDescargado: (dato) =>
        `インターネットからダウンロードされたプログラムです${dato ? ` (${dato})` : ''}。そのサイトを信頼できる場合にだけ開いてください。`,
      macrosOffice:
        'マクロ（文書内の小さなプログラム）が含まれています。心当たりがない場合は、有効にしないでください。',
      pdfActivo: (dato) =>
        `この PDF は操作を実行できるか、中にファイルが含まれています（${dato}）。`,
      extensionRiesgo: (dato) => `.${dato} ファイルは、開くと命令を実行できます。`,
    },
  },
  acciones: {
    titulo: '対処方法',
    papelera: 'ごみ箱に移動',
    abrirCarpeta: 'フォルダーを開く',
    otro: '別のファイルを検査',
    confirmarTitulo: 'ファイルをごみ箱に移動しますか？',
    confirmarTexto: (nombre) =>
      `「${nombre}」をシステムのごみ箱に移動します。間違えた場合は、ごみ箱から元に戻せます。`,
    confirmar: 'ごみ箱に移動',
    enPapelera: 'ファイルはごみ箱にあります。',
    fallos: {
      sinConfirmar: '何も移動されませんでした。確認の操作が必要です。',
      caducado: 'この検査結果は利用できなくなりました。もう一度ファイルを選んでください。',
      cambiado:
        '検査の後にファイルが変更されたため、移動しませんでした。もう一度検査してください。',
      sinPapelera:
        'ごみ箱に移動できませんでした（USB メモリやネットワークドライブの場合など）。何も削除されていません。',
    },
    nunca: 'WolfCore Dev が勝手にファイルを開いたり、実行したり、削除したりすることはありません。',
  },
};

const ko: TextosRevisarArchivo = {
  tarjeta: {
    nombre: '파일 검사',
    descripcion: '파일을 열기 전에 안전한지, 의심스러운지, 악성인지 확인합니다.',
  },
  claves: '바이러스 백신 악성코드 위협 트로이목마 해시 안전 다운로드 검사 스캔',
  intro:
    '파일을 열기 전에 검사해 주세요. WolfCore Dev는 백신 프로그램이 아닙니다. 파일의 해시값, 컴퓨터의 백신, VirusTotal, 그리고 몇 가지 간단한 단서를 모아 결과를 설명해 드립니다.',
  honestidad: {
    titulo: '하는 일과 하지 않는 일',
    texto:
      '파일을 열거나 실행하는 일은 절대 없습니다. 직접 업로드하기로 하지 않는 한, VirusTotal에는 해시값(파일을 식별하는 코드)만 보냅니다. 어떤 방법도 모든 위협을 찾아내지는 못합니다. 믿음이 가지 않는 파일은 안전하다고 나와도 열지 마세요.',
  },
  soltar: {
    titulo: '여기에 파일을 끌어다 놓으세요',
    o: '또는',
    elegir: '파일 선택',
    limite: (mb) => `${mb} MB 이하의 파일 1개.`,
    suelte: '파일을 놓으면 검사합니다',
  },
  leyendo: '파일의 해시값을 계산하는 중…',
  errores: {
    noEsArchivo: '파일이 아닙니다. 폴더가 아닌 파일을 선택해 주세요.',
    vacio: '파일이 비어 있어 검사할 내용이 없습니다.',
    grande: (mb) => `파일이 ${mb} MB를 넘습니다. 여기서는 최대 ${mb} MB까지 검사할 수 있습니다.`,
    ilegible: '파일을 읽을 수 없습니다. 파일이 있는지, 열 수 있는 권한이 있는지 확인해 주세요.',
    cancelado: '검사가 취소되었습니다.',
    varios: '파일은 하나만 놓아 주세요.',
  },
  archivo: {
    titulo: '파일 정보',
    tamano: '크기',
    tipo: '실제 형식',
    extension: '확장자',
    sinExtension: '확장자 없음',
    huella: 'SHA-256 해시값',
    copiarHuella: '해시값 복사',
    ruta: '위치',
    copiarRuta: '경로 복사',
    descargado: (sitio) => `인터넷(${sitio})에서 다운로드한 파일입니다.`,
    descargadoSinSitio: '인터넷에서 다운로드한 파일입니다.',
  },
  tipos: {
    pe: 'Windows 프로그램',
    elf: 'Linux 프로그램',
    macho: 'macOS 프로그램',
    zip: 'ZIP 압축 파일',
    office: 'Office 문서',
    ole: '구형 Office 문서 또는 설치 파일',
    pdf: 'PDF 문서',
    script: '스크립트(텍스트 명령)',
    lnk: 'Windows 바로 가기',
    rar: 'RAR 압축 파일',
    '7z': '7z 압축 파일',
    gzip: 'gzip 압축 파일',
    imagen: '이미지',
    texto: '텍스트',
    desconocido: '알 수 없는 형식',
  },
  veredicto: {
    titulos: {
      limpio: '안전',
      sospechoso: '의심',
      malicioso: '악성',
      desconocido: '알 수 없음',
    },
    resumen: {
      limpio: '위험한 것은 발견되지 않았습니다.',
      sospechoso: '조심해야 할 이유가 있습니다. 열기 전에 자세한 내용을 확인해 주세요.',
      malicioso: '해로운 파일일 가능성이 매우 높습니다. 열지 마세요.',
      desconocido: '판단하기에 정보가 부족합니다.',
    },
    comprobando: '확인하는 중…',
    porQue: '이유',
    tipoAmenaza: '위협 유형',
  },
  motivos: {
    antivirusAmenaza: (motor, nombre) => `${motor}에서 ${nombre}(으)로 탐지했습니다.`,
    antivirusAmenazaSinNombre: (motor) => `${motor}에서 위협을 탐지했습니다.`,
    antivirusLimpio: (motor) => `${motor}에서 위협을 발견하지 못했습니다.`,
    vtMuchos: (n, total) => `VirusTotal의 백신 ${total}개 중 ${n}개가 탐지했습니다.`,
    vtPocos: (n, total) => `VirusTotal의 백신 ${total}개 중 ${n}개만 탐지했습니다.`,
    vtSospechoso: (n, total) =>
      `VirusTotal의 백신 ${total}개 중 ${n}개가 의심스럽다고 판단했습니다.`,
    vtLimpio: (total) => `VirusTotal의 백신 ${total}개 중 탐지한 것이 없습니다.`,
    vtDesconocido: 'VirusTotal에 이 파일의 정보가 없습니다. 아직 아무도 분석하지 않았습니다.',
    senalAlta: (n) =>
      n === 1
        ? '속임수로 보이는 신호가 1개 있습니다(“신호” 참조).'
        : `속임수로 보이는 신호가 ${n}개 있습니다(“신호” 참조).`,
    firmado: (nombre) => `${nombre}의 디지털 서명이 있습니다.`,
    firmadoSinNombre: '디지털 서명이 있습니다.',
    posibleFalsoPositivo:
      '탐지가 적거나 서명된 프로그램입니다. 오탐일 수 있으니 VirusTotal에서 확인해 주세요.',
    sinComprobar: '어떤 백신으로도 확인하지 못했습니다.',
  },
  motores: { defender: 'Microsoft Defender', clamav: 'ClamAV' },
  categorias: {
    ransomware: {
      nombre: '랜섬웨어',
      texto: '파일을 암호화하고 되돌려 주는 대가로 돈을 요구합니다.',
    },
    trojan: { nombre: '트로이목마', texto: '유용한 것처럼 꾸며 몰래 들어와 해를 끼칩니다.' },
    backdoor: { nombre: '백도어', texto: '다른 사람이 원격으로 컴퓨터를 조종할 수 있게 합니다.' },
    spyware: {
      nombre: '스파이웨어·정보 탈취',
      texto: '비밀번호, 은행 정보 등 여러 정보를 훔칩니다.',
    },
    worm: { nombre: '웜', texto: '네트워크나 이메일을 통해 스스로 다른 컴퓨터에 복사됩니다.' },
    virus: { nombre: '바이러스', texto: '다른 파일에 달라붙어 퍼집니다.' },
    miner: {
      nombre: '채굴 프로그램',
      texto: '컴퓨터로 암호화폐를 채굴합니다. 컴퓨터가 느려지고 전기를 소모합니다.',
    },
    downloader: { nombre: '다운로더', texto: '다른 해로운 프로그램을 내려받아 설치합니다.' },
    exploit: { nombre: '익스플로잇', texto: '프로그램의 결함을 이용해 컴퓨터에 침입합니다.' },
    hacktool: {
      nombre: '해킹 도구',
      texto:
        '컴퓨터를 공격하거나 감시하는 데 쓰입니다. 관리자가 사용하기도 하지만 알아 두시는 것이 좋습니다.',
    },
    adware: { nombre: '애드웨어', texto: '컴퓨터나 브라우저를 광고로 채웁니다.' },
    pua: {
      nombre: '원치 않는 프로그램(PUA)',
      texto:
        '바이러스는 아니지만 도구 모음, 광고, 추가 프로그램처럼 원치 않는 일을 할 수 있습니다.',
    },
    phishing: { nombre: '피싱', texto: '은행이나 잘 알려진 서비스를 흉내 내어 정보를 훔칩니다.' },
    test: {
      nombre: '테스트 파일',
      texto: '백신이 작동하는지 확인할 때 쓰는 해가 없는 파일입니다.',
    },
    packed: {
      nombre: '패킹된 파일',
      texto:
        '내용을 숨기려고 압축하거나 보호해 놓았습니다. 정상 프로그램도 많이 쓰는 방식이라 오탐이 흔합니다.',
    },
    other: { nombre: '기타', texto: '간단히 설명하기 어려운 유형의 위협입니다.' },
  },
  contadores: {
    titulo: 'VirusTotal 결과',
    malicioso: '악성',
    sospechoso: '의심',
    inofensivo: '무해',
    sinDetectar: '미탐지',
    deTotal: (total) => `백신 ${total}개 중`,
  },
  antivirus: {
    titulo: '컴퓨터의 백신',
    revisando: (motor) => `${motor}에서 파일을 검사하는 중…`,
    limpio: (motor) => `${motor}에서 위협을 발견하지 못했습니다.`,
    amenaza: (motor) => `${motor}에서 발견한 항목:`,
    sinNombre: '이름 없는 위협',
    desactivado: (motor) =>
      `${motor}이(가) 꺼져 있거나 다른 백신이 대신하고 있습니다. 해당 백신으로 파일을 검사해 주세요.`,
    noHayDefender: '이 컴퓨터에서 Microsoft Defender를 찾지 못했습니다.',
    noInstalado:
      'ClamAV가 설치되어 있지 않습니다. 터미널에서 다음 명령 중 하나로 직접 설치할 수 있습니다:',
    error: (codigo) => `백신이 오류로 종료되었습니다(코드 ${codigo}).`,
    cambiado: '검사한 뒤에 파일이 바뀌었습니다. 다시 검사해 주세요.',
    caducado: '이 검사는 더 이상 사용할 수 없습니다. 파일을 다시 선택해 주세요.',
    cancelado: '분석이 취소되었습니다.',
    repetir: '다시 분석',
    nota: '결과만 읽습니다. 백신 설정은 바꾸지 않고 파일도 옮기지 않습니다.',
  },
  vt: {
    titulo: 'VirusTotal',
    explicacion:
      'VirusTotal은 약 70개의 백신으로 파일을 검사합니다. 무료 키가 있으면 WolfCore Dev가 해시값을 조회해 결과를 여기에 보여 드립니다.',
    sinClave: '키가 없어도 VirusTotal 웹사이트에서 결과를 볼 수 있습니다.',
    clave: 'VirusTotal API 키',
    claveMarcador: '여기에 키를 붙여 넣으세요',
    guardarClave: '키 저장',
    conseguirClave: '무료 키 받기',
    claveGuardada: (final) => `키를 저장했습니다(끝자리 ${final}).`,
    quitarClave: '키 삭제',
    claveFormato: 'VirusTotal 키가 아닌 것 같습니다. 키는 공백 없이 영문자와 숫자로 되어 있습니다.',
    sinCifrado: '이 컴퓨터에서는 키를 암호화해 저장할 수 없어 키를 저장하지 않았습니다.',
    claveNota:
      '키는 이 컴퓨터에 암호화되어 저장되며 virustotal.com으로만 전송됩니다. 무료 요금제는 분당 4회, 하루 500회까지 조회할 수 있습니다.',
    consultando: 'VirusTotal에 조회하는 중…',
    consultar: '다시 조회',
    ver: 'VirusTotal에서 보기',
    desconocido: 'VirusTotal에 이 파일의 정보가 없습니다. 업로드하면 분석을 받을 수 있습니다.',
    fallos: {
      sinClave: '여기에서 조회하려면 VirusTotal 키를 저장해 주세요.',
      claveInvalida:
        'VirusTotal에서 키를 받아들이지 않습니다. 키를 확인하거나 다른 키를 붙여 넣어 주세요.',
      cuota:
        'VirusTotal 사용 한도를 다 썼습니다(무료 요금제: 분당 4회, 하루 500회). 1분 정도 기다린 뒤 다시 시도해 주세요.',
      sinRed: 'VirusTotal에 연결할 수 없습니다. 인터넷 연결을 확인해 주세요.',
      plazo: 'VirusTotal의 응답이 너무 늦습니다. 다시 시도해 주세요.',
      respuestaRara: 'VirusTotal에서 예상치 못한 응답이 왔습니다. 나중에 다시 시도해 주세요.',
      cancelado: '조회가 취소되었습니다.',
      caducado: '이 검사는 더 이상 사용할 수 없습니다. 파일을 다시 선택해 주세요.',
    },
    detalle: {
      etiqueta: '위협 이름',
      familias: '계열',
      nombre: '알려진 이름',
      tipo: 'VirusTotal 기준 형식',
      primeraVez: '처음 발견',
      ultimo: '최근 분석',
      reputacion: '평판',
      firma: '디지털 서명',
      sinFirma: '디지털 서명 없음',
      motores: (n) => `탐지한 백신(${n})`,
      sinDetecciones: '탐지한 백신이 없습니다.',
      sospechoso: '의심',
      sinNombre: '이름 없음',
    },
    firmaNota:
      '디지털 서명은 VirusTotal에서 알려 준 정보입니다. WolfCore Dev는 컴퓨터에서 서명을 검증하지 않습니다.',
  },
  subir: {
    boton: 'VirusTotal에 업로드',
    confirmarTitulo: '파일을 VirusTotal에 업로드할까요?',
    confirmarTexto:
      '업로드한 파일은 VirusTotal에 보관되며, VirusTotal의 고객(보안 업체와 연구자)이 내려받을 수 있습니다. 개인정보, 비밀번호, 그 밖의 비공개 내용이 담긴 문서는 업로드하지 마세요.',
    confirmar: '업로드',
    subiendo: '파일을 업로드하는 중…',
    enCola: 'VirusTotal 대기열에 있습니다…',
    analizando: 'VirusTotal에서 분석하는 중…',
    esperar: '기다리지 않기',
    tarda: 'VirusTotal에서 아직 분석 중입니다. 몇 분 뒤에 다시 조회해 주세요.',
    fallos: {
      sinConfirmar: '아무것도 업로드하지 않았습니다. 확인이 필요합니다.',
      grande: '파일이 너무 커서 VirusTotal에 업로드할 수 없습니다.',
      cambiado: '검사한 뒤에 파일이 바뀌어 업로드하지 않았습니다. 다시 검사해 주세요.',
      ilegible: '업로드할 파일을 읽을 수 없습니다.',
    },
  },
  senales: {
    titulo: '신호',
    nota: 'WolfCore Dev가 자체적으로 살펴보는 간단한 단서입니다. 최종 판정이 아니며 결정하는 데 참고하는 정보입니다.',
    ninguna: '특이한 신호는 발견되지 않았습니다.',
    niveles: { alta: '중요', media: '주의', info: '참고' },
    textos: {
      dobleExtension: (dato) =>
        `이름에 확장자가 두 개 있습니다(${dato}). 문서처럼 보이지만 프로그램으로 실행됩니다. 흔히 쓰는 속임수입니다.`,
      caracterRtl:
        '이름에 글자 순서를 뒤집어 실제 확장자를 숨기는 보이지 않는 문자가 들어 있습니다.',
      ejecutableDisfrazado: (dato) =>
        dato
          ? `내용은 프로그램인데, 확장자(.${dato})는 다른 형식으로 표시되어 있습니다.`
          : '내용은 프로그램인데, 프로그램 확장자가 없습니다.',
      scriptDescargado: (dato) =>
        `인터넷에서 다운로드한 스크립트입니다${dato ? ` (${dato})` : ''}. 열면 컴퓨터에서 명령이 실행됩니다.`,
      ejecutableDescargado: (dato) =>
        `인터넷에서 다운로드한 프로그램입니다${dato ? ` (${dato})` : ''}. 해당 사이트를 신뢰할 때만 여세요.`,
      macrosOffice:
        '매크로(문서 안의 작은 프로그램)가 있습니다. 예상한 것이 아니라면 사용하도록 설정하지 마세요.',
      pdfActivo: (dato) => `이 PDF는 동작을 실행할 수 있거나 안에 파일이 들어 있습니다(${dato}).`,
      extensionRiesgo: (dato) => `.${dato} 파일은 열 때 명령을 실행할 수 있습니다.`,
    },
  },
  acciones: {
    titulo: '어떻게 해야 하나요',
    papelera: '휴지통으로 이동',
    abrirCarpeta: '폴더 열기',
    otro: '다른 파일 검사',
    confirmarTitulo: '파일을 휴지통으로 옮길까요?',
    confirmarTexto: (nombre) =>
      `“${nombre}” 파일을 시스템 휴지통으로 옮깁니다. 실수한 경우 휴지통에서 복원할 수 있습니다.`,
    confirmar: '휴지통으로 이동',
    enPapelera: '파일이 휴지통에 있습니다.',
    fallos: {
      sinConfirmar: '아무것도 옮기지 않았습니다. 확인이 필요합니다.',
      caducado: '이 검사는 더 이상 사용할 수 없습니다. 파일을 다시 선택해 주세요.',
      cambiado: '검사한 뒤에 파일이 바뀌어 옮기지 않았습니다. 다시 검사해 주세요.',
      sinPapelera:
        '휴지통으로 옮길 수 없습니다(예: USB 메모리나 네트워크 드라이브). 아무것도 삭제하지 않았습니다.',
    },
    nunca: 'WolfCore Dev는 파일을 마음대로 열거나 실행하거나 삭제하지 않습니다.',
  },
};

const nl: TextosRevisarArchivo = {
  tarjeta: {
    nombre: 'Bestand controleren',
    descripcion: 'Weten of een bestand schoon, verdacht of kwaadaardig is voordat u het opent.',
  },
  claves: 'virus antivirus malware dreiging trojan hash veilig download scan',
  intro:
    'Controleer een bestand voordat u het opent. WolfCore Dev is geen antivirusprogramma: het combineert de hash van het bestand, de antivirus van uw computer, VirusTotal en een paar eenvoudige signalen, en legt u het resultaat uit.',
  honestidad: {
    titulo: 'Wat het wel en niet doet',
    texto:
      'Het bestand wordt nooit geopend of uitgevoerd. Alleen de hash (een code die het bestand herkent) wordt naar VirusTotal gestuurd, tenzij u besluit het te uploaden. Geen enkele methode vindt alle dreigingen: vertrouwt u een bestand niet, open het dan niet, ook als het schoon lijkt.',
  },
  soltar: {
    titulo: 'Sleep hier een bestand naartoe',
    o: 'of',
    elegir: 'Bestand kiezen',
    limite: (mb) => `Eén bestand van maximaal ${mb} MB.`,
    suelte: 'Laat het bestand los om het te controleren',
  },
  leyendo: 'De hash van het bestand wordt berekend…',
  errores: {
    noEsArchivo: 'Dat is geen bestand. Kies een bestand, geen map.',
    vacio: 'Het bestand is leeg: er is niets te controleren.',
    grande: (mb) =>
      `Het bestand is groter dan ${mb} MB, het maximum dat hier kan worden gecontroleerd.`,
    ilegible:
      'Het bestand kon niet worden gelezen. Controleer of het bestaat en of u het mag openen.',
    cancelado: 'De controle is geannuleerd.',
    varios: 'Sleep maar één bestand tegelijk hierheen.',
  },
  archivo: {
    titulo: 'Het bestand',
    tamano: 'Grootte',
    tipo: 'Werkelijk type',
    extension: 'Extensie',
    sinExtension: 'geen extensie',
    huella: 'SHA-256-hash',
    copiarHuella: 'Hash kopiëren',
    ruta: 'Locatie',
    copiarRuta: 'Pad kopiëren',
    descargado: (sitio) => `Gedownload van internet, van ${sitio}.`,
    descargadoSinSitio: 'Gedownload van internet.',
  },
  tipos: {
    pe: 'Windows-programma',
    elf: 'Linux-programma',
    macho: 'macOS-programma',
    zip: 'Gecomprimeerd ZIP-bestand',
    office: 'Office-document',
    ole: 'Oud Office-document of installatieprogramma',
    pdf: 'PDF-document',
    script: 'Script (tekstopdrachten)',
    lnk: 'Windows-snelkoppeling',
    rar: 'Gecomprimeerd RAR-bestand',
    '7z': 'Gecomprimeerd 7z-bestand',
    gzip: 'Gecomprimeerd gzip-bestand',
    imagen: 'Afbeelding',
    texto: 'Tekst',
    desconocido: 'Niet herkend',
  },
  veredicto: {
    titulos: {
      limpio: 'Schoon',
      sospechoso: 'Verdacht',
      malicioso: 'Kwaadaardig',
      desconocido: 'Onbekend',
    },
    resumen: {
      limpio: 'Er is niets gevaarlijks gevonden.',
      sospechoso: 'Er zijn redenen om voorzichtig te zijn. Bekijk de details voordat u het opent.',
      malicioso: 'Het is zeer waarschijnlijk schadelijk. Open het niet.',
      desconocido: 'Er zijn niet genoeg gegevens om het te weten.',
    },
    comprobando: 'Controleren…',
    porQue: 'Waarom',
    tipoAmenaza: 'Soort dreiging',
  },
  motivos: {
    antivirusAmenaza: (motor, nombre) => `${motor} herkent het als ${nombre}.`,
    antivirusAmenazaSinNombre: (motor) => `${motor} vindt een dreiging.`,
    antivirusLimpio: (motor) => `${motor} heeft geen dreigingen gevonden.`,
    vtMuchos: (n, total) =>
      `${n} van de ${total} antivirusprogramma’s van VirusTotal herkennen het.`,
    vtPocos: (n, total) =>
      `Slechts ${n} van de ${total} antivirusprogramma’s van VirusTotal herkennen het.`,
    vtSospechoso: (n, total) =>
      `${n} van de ${total} antivirusprogramma’s van VirusTotal vinden het verdacht.`,
    vtLimpio: (total) => `Geen van de ${total} antivirusprogramma’s van VirusTotal herkent het.`,
    vtDesconocido: 'VirusTotal kent dit bestand niet: niemand heeft het nog geanalyseerd.',
    senalAlta: (n) =>
      n === 1
        ? 'Het vertoont één teken van misleiding (zie “Signalen”).'
        : `Het vertoont ${n} tekenen van misleiding (zie “Signalen”).`,
    firmado: (nombre) => `Het is digitaal ondertekend door ${nombre}.`,
    firmadoSinNombre: 'Het is digitaal ondertekend.',
    posibleFalsoPositivo:
      'Weinig detecties of een ondertekend programma: het kan een vals alarm zijn. Controleer het op VirusTotal.',
    sinComprobar: 'Het kon met geen enkel antivirusprogramma worden gecontroleerd.',
  },
  motores: { defender: 'Microsoft Defender', clamav: 'ClamAV' },
  categorias: {
    ransomware: {
      nombre: 'Ransomware',
      texto: 'Versleutelt uw bestanden en vraagt geld om ze terug te geven.',
    },
    trojan: {
      nombre: 'Trojaans paard',
      texto:
        'Doet zich voor als iets nuttigs om binnen te komen en ongemerkt schade aan te richten.',
    },
    backdoor: {
      nombre: 'Achterdeur',
      texto: 'Laat iemand anders uw computer op afstand besturen.',
    },
    spyware: {
      nombre: 'Spyware of gegevensdief',
      texto: 'Steelt wachtwoorden, bankgegevens of andere informatie.',
    },
    worm: {
      nombre: 'Worm',
      texto: 'Kopieert zichzelf naar andere computers in het netwerk of via e-mail.',
    },
    virus: { nombre: 'Virus', texto: 'Hecht zich aan andere bestanden om zich te verspreiden.' },
    miner: {
      nombre: 'Miner',
      texto:
        'Gebruikt uw computer om cryptomunten te delven: hij wordt trager en verbruikt stroom.',
    },
    downloader: {
      nombre: 'Downloader',
      texto: 'Downloadt en installeert andere schadelijke programma’s.',
    },
    exploit: {
      nombre: 'Exploit',
      texto: 'Misbruikt een fout in een programma om in de computer te komen.',
    },
    hacktool: {
      nombre: 'Hackgereedschap',
      texto:
        'Dient om computers aan te vallen of te bespioneren. Beheerders gebruiken het soms, maar het is goed om te weten.',
    },
    adware: { nombre: 'Adware', texto: 'Vult uw computer of browser met advertenties.' },
    pua: {
      nombre: 'Ongewenst programma (PUA)',
      texto:
        'Geen virus, maar het doet dingen die u misschien niet wilt: werkbalken, advertenties of extra programma’s.',
    },
    phishing: {
      nombre: 'Phishing',
      texto: 'Bootst een bank of bekende dienst na om uw gegevens te stelen.',
    },
    test: {
      nombre: 'Testbestand',
      texto: 'Een onschuldig bestand om te controleren of de antivirus werkt.',
    },
    packed: {
      nombre: 'Ingepakt',
      texto:
        'Het is gecomprimeerd of beschermd om de inhoud te verbergen. Veel betrouwbare programma’s doen dit ook: een veelvoorkomend vals alarm.',
    },
    other: { nombre: 'Overig', texto: 'Een soort dreiging zonder eenvoudige uitleg.' },
  },
  contadores: {
    titulo: 'Resultaat van VirusTotal',
    malicioso: 'Kwaadaardig',
    sospechoso: 'Verdacht',
    inofensivo: 'Onschuldig',
    sinDetectar: 'Niet gedetecteerd',
    deTotal: (total) => `van ${total} antivirusprogramma’s`,
  },
  antivirus: {
    titulo: 'Antivirus van uw computer',
    revisando: (motor) => `${motor} controleert het bestand…`,
    limpio: (motor) => `${motor} heeft geen dreigingen gevonden.`,
    amenaza: (motor) => `${motor} heeft gevonden:`,
    sinNombre: 'een dreiging zonder naam',
    desactivado: (motor) =>
      `${motor} is uitgeschakeld of vervangen door een ander antivirusprogramma. Controleer het bestand met dat programma.`,
    noHayDefender: 'Microsoft Defender is niet gevonden op deze computer.',
    noInstalado:
      'ClamAV is niet geïnstalleerd. U kunt het zelf installeren met een van deze opdrachten in een terminal:',
    error: (codigo) => `De antivirus is gestopt met een fout (code ${codigo}).`,
    cambiado: 'Het bestand is na de controle gewijzigd. Controleer het opnieuw.',
    caducado: 'Deze controle is niet meer beschikbaar. Kies het bestand opnieuw.',
    cancelado: 'De scan is geannuleerd.',
    repetir: 'Opnieuw scannen',
    nota: 'Alleen het resultaat wordt gelezen: er verandert niets aan de antivirus en het bestand wordt niet verplaatst.',
  },
  vt: {
    titulo: 'VirusTotal',
    explicacion:
      'VirusTotal controleert bestanden met ongeveer 70 antivirusprogramma’s. Met uw gratis sleutel vraagt WolfCore Dev de hash op en toont het resultaat hier.',
    sinClave: 'Zonder sleutel kunt u het resultaat op de website van VirusTotal bekijken.',
    clave: 'API-sleutel van VirusTotal',
    claveMarcador: 'Plak hier uw sleutel',
    guardarClave: 'Sleutel opslaan',
    conseguirClave: 'Gratis sleutel aanvragen',
    claveGuardada: (final) => `Sleutel opgeslagen (eindigt op ${final}).`,
    quitarClave: 'Sleutel verwijderen',
    claveFormato:
      'Dat lijkt geen sleutel van VirusTotal: die bestaat uit letters en cijfers, zonder spaties.',
    sinCifrado:
      'Deze computer kan geen versleutelde sleutels bewaren, dus de sleutel is niet opgeslagen.',
    claveNota:
      'Hij wordt versleuteld op deze computer opgeslagen en alleen naar virustotal.com gestuurd. Het gratis abonnement staat 4 opvragingen per minuut en 500 per dag toe.',
    consultando: 'VirusTotal wordt geraadpleegd…',
    consultar: 'Opnieuw opvragen',
    ver: 'Bekijken op VirusTotal',
    desconocido:
      'VirusTotal kent dit bestand niet. U kunt het uploaden om het te laten analyseren.',
    fallos: {
      sinClave: 'Sla uw sleutel van VirusTotal op om hier op te vragen.',
      claveInvalida: 'VirusTotal accepteert de sleutel niet. Controleer hem of plak een andere.',
      cuota:
        'Het tegoed van VirusTotal is op (gratis abonnement: 4 opvragingen per minuut en 500 per dag). Wacht een minuut en probeer het opnieuw.',
      sinRed: 'Kan geen verbinding maken met VirusTotal. Controleer uw internetverbinding.',
      plazo: 'VirusTotal deed er te lang over om te antwoorden. Probeer het opnieuw.',
      respuestaRara: 'VirusTotal gaf een onverwacht antwoord. Probeer het later opnieuw.',
      cancelado: 'De opvraging is geannuleerd.',
      caducado: 'Deze controle is niet meer beschikbaar. Kies het bestand opnieuw.',
    },
    detalle: {
      etiqueta: 'Naam van de dreiging',
      familias: 'Families',
      nombre: 'Bekende naam',
      tipo: 'Type volgens VirusTotal',
      primeraVez: 'Voor het eerst gezien',
      ultimo: 'Laatste analyse',
      reputacion: 'Reputatie',
      firma: 'Digitale handtekening',
      sinFirma: 'Geen digitale handtekening',
      motores: (n) => `Antivirusprogramma’s die het herkennen (${n})`,
      sinDetecciones: 'Geen enkel antivirusprogramma herkent het.',
      sospechoso: 'verdacht',
      sinNombre: 'zonder naam',
    },
    firmaNota:
      'De digitale handtekening is die welke VirusTotal meldt; WolfCore Dev controleert deze niet op uw computer.',
  },
  subir: {
    boton: 'Uploaden naar VirusTotal',
    confirmarTitulo: 'Het bestand uploaden naar VirusTotal?',
    confirmarTexto:
      'Wat u uploadt, wordt bij VirusTotal bewaard en de klanten ervan (beveiligingsbedrijven en onderzoekers) kunnen het downloaden. Upload geen documenten met persoonsgegevens, wachtwoorden of iets anders dat privé is.',
    confirmar: 'Uploaden',
    subiendo: 'Het bestand wordt geüpload…',
    enCola: 'In de wachtrij van VirusTotal…',
    analizando: 'VirusTotal analyseert het…',
    esperar: 'Niet langer wachten',
    tarda: 'De analyse loopt nog bij VirusTotal. Vraag het over een paar minuten opnieuw op.',
    fallos: {
      sinConfirmar: 'Er is niets geüpload: uw bevestiging is nodig.',
      grande: 'Het bestand is te groot om naar VirusTotal te uploaden.',
      cambiado:
        'Het bestand is na de controle gewijzigd: het is niet geüpload. Controleer het opnieuw.',
      ilegible: 'Het bestand kon niet worden gelezen om het te uploaden.',
    },
  },
  senales: {
    titulo: 'Signalen',
    nota: 'Eenvoudige aanwijzingen die WolfCore Dev zelf bekijkt. Ze zijn geen oordeel: ze helpen u beslissen.',
    ninguna: 'Er is geen vreemd signaal gezien.',
    niveles: { alta: 'Belangrijk', media: 'Om rekening mee te houden', info: 'Ter informatie' },
    textos: {
      dobleExtension: (dato) =>
        `De naam heeft twee extensies (${dato}): het lijkt een document, maar het wordt als programma geopend. Dit is een veelgebruikte truc.`,
      caracterRtl:
        'De naam bevat een onzichtbaar teken dat de tekst omdraait om de echte extensie te verbergen.',
      ejecutableDisfrazado: (dato) =>
        dato
          ? `Vanbinnen is het een programma, hoewel de extensie (.${dato}) zegt dat het iets anders is.`
          : 'Vanbinnen is het een programma, hoewel het geen programma-extensie heeft.',
      scriptDescargado: (dato) =>
        `Het is een script dat van internet is gedownload${dato ? ` (${dato})` : ''}. Als u het opent, voert het opdrachten uit op uw computer.`,
      ejecutableDescargado: (dato) =>
        `Het is een programma dat van internet is gedownload${dato ? ` (${dato})` : ''}. Open het alleen als u de website vertrouwt.`,
      macrosOffice:
        'Het bevat macro’s: kleine programma’s in het document. Verwacht u ze niet, schakel ze dan niet in.',
      pdfActivo: (dato) => `De PDF kan acties uitvoeren of bevat bestanden (${dato}).`,
      extensionRiesgo: (dato) =>
        `.${dato}-bestanden kunnen opdrachten uitvoeren wanneer ze worden geopend.`,
    },
  },
  acciones: {
    titulo: 'Wat te doen',
    papelera: 'Naar de prullenbak verplaatsen',
    abrirCarpeta: 'Map openen',
    otro: 'Een ander bestand controleren',
    confirmarTitulo: 'Het bestand naar de prullenbak verplaatsen?',
    confirmarTexto: (nombre) =>
      `“${nombre}” gaat naar de prullenbak van het systeem. Als u zich vergist, kunt u het daar terughalen.`,
    confirmar: 'Naar de prullenbak verplaatsen',
    enPapelera: 'Het bestand staat in de prullenbak.',
    fallos: {
      sinConfirmar: 'Er is niets verplaatst: uw bevestiging is nodig.',
      caducado: 'Deze controle is niet meer beschikbaar. Kies het bestand opnieuw.',
      cambiado:
        'Het bestand is na de controle gewijzigd: het is niet verplaatst. Controleer het opnieuw.',
      sinPapelera:
        'Het kon niet naar de prullenbak worden verplaatst (bijvoorbeeld op een USB-stick of een netwerkschijf). Er is niets verwijderd.',
    },
    nunca: 'WolfCore Dev opent, start of verwijdert het bestand nooit uit zichzelf.',
  },
};

const pl: TextosRevisarArchivo = {
  tarjeta: {
    nombre: 'Sprawdź plik',
    descripcion: 'Proszę sprawdzić przed otwarciem, czy plik jest czysty, podejrzany czy złośliwy.',
  },
  claves: 'wirus antywirus malware zagrożenie trojan skrót bezpieczny pobrany skanowanie',
  intro:
    'Proszę sprawdzić plik przed otwarciem. WolfCore Dev nie jest antywirusem: łączy skrót pliku, antywirusa na tym komputerze, VirusTotal i kilka prostych sygnałów, a potem wyjaśnia wynik.',
  honestidad: {
    titulo: 'Co robi, a czego nie robi',
    texto:
      'Plik nigdy nie jest otwierany ani uruchamiany. Do VirusTotal wysyłany jest tylko jego skrót (kod, który go identyfikuje), chyba że zdecyduje Pan/Pani o przesłaniu pliku. Żadna metoda nie wykrywa wszystkich zagrożeń: jeśli plik nie budzi zaufania, proszę go nie otwierać, nawet gdy wynik jest czysty.',
  },
  soltar: {
    titulo: 'Przeciągnij plik tutaj',
    o: 'lub',
    elegir: 'Wybierz plik',
    limite: (mb) => `Jeden plik do ${mb} MB.`,
    suelte: 'Upuść plik, aby go sprawdzić',
  },
  leyendo: 'Obliczanie skrótu pliku…',
  errores: {
    noEsArchivo: 'To nie jest plik. Proszę wybrać plik, a nie folder.',
    vacio: 'Plik jest pusty: nie ma czego sprawdzać.',
    grande: (mb) => `Plik ma ponad ${mb} MB, czyli więcej, niż można tu sprawdzić.`,
    ilegible:
      'Nie udało się odczytać pliku. Proszę upewnić się, że istnieje i że ma Pan/Pani prawo go otworzyć.',
    cancelado: 'Sprawdzanie anulowano.',
    varios: 'Proszę upuścić tylko jeden plik.',
  },
  archivo: {
    titulo: 'Plik',
    tamano: 'Rozmiar',
    tipo: 'Rzeczywisty typ',
    extension: 'Rozszerzenie',
    sinExtension: 'brak rozszerzenia',
    huella: 'Skrót SHA-256',
    copiarHuella: 'Kopiuj skrót',
    ruta: 'Lokalizacja',
    copiarRuta: 'Kopiuj ścieżkę',
    descargado: (sitio) => `Pobrany z internetu, z witryny ${sitio}.`,
    descargadoSinSitio: 'Pobrany z internetu.',
  },
  tipos: {
    pe: 'Program dla Windows',
    elf: 'Program dla Linux',
    macho: 'Program dla macOS',
    zip: 'Archiwum ZIP',
    office: 'Dokument Office',
    ole: 'Starszy dokument Office lub instalator',
    pdf: 'Dokument PDF',
    script: 'Skrypt (polecenia tekstowe)',
    lnk: 'Skrót systemu Windows',
    rar: 'Archiwum RAR',
    '7z': 'Archiwum 7z',
    gzip: 'Archiwum gzip',
    imagen: 'Obraz',
    texto: 'Tekst',
    desconocido: 'Nierozpoznany',
  },
  veredicto: {
    titulos: {
      limpio: 'Czysty',
      sospechoso: 'Podejrzany',
      malicioso: 'Złośliwy',
      desconocido: 'Nieznany',
    },
    resumen: {
      limpio: 'Nie znaleziono niczego niebezpiecznego.',
      sospechoso: 'Są powody do ostrożności. Przed otwarciem proszę przejrzeć szczegóły.',
      malicioso: 'Bardzo prawdopodobne, że jest szkodliwy. Proszę go nie otwierać.',
      desconocido: 'Jest za mało danych, aby to ocenić.',
    },
    comprobando: 'Sprawdzanie…',
    porQue: 'Dlaczego',
    tipoAmenaza: 'Rodzaj zagrożenia',
  },
  motivos: {
    antivirusAmenaza: (motor, nombre) => `${motor} wykrywa go jako ${nombre}.`,
    antivirusAmenazaSinNombre: (motor) => `${motor} wykrywa zagrożenie.`,
    antivirusLimpio: (motor) => `${motor} nie znalazł zagrożeń.`,
    vtMuchos: (n, total) => `Antywirusy VirusTotal, które go wykrywają: ${n} z ${total}.`,
    vtPocos: (n, total) => `Wykrywają go tylko nieliczne antywirusy VirusTotal: ${n} z ${total}.`,
    vtSospechoso: (n, total) =>
      `Antywirusy VirusTotal, które uznają go za podejrzany: ${n} z ${total}.`,
    vtLimpio: (total) => `Żaden z antywirusów VirusTotal (łącznie ${total}) go nie wykrywa.`,
    vtDesconocido: 'VirusTotal nie zna tego pliku: nikt go jeszcze nie przeanalizował.',
    senalAlta: (n) =>
      n === 1
        ? 'Ma jedną oznakę oszustwa (zob. „Sygnały”).'
        : `Liczba oznak oszustwa: ${n} (zob. „Sygnały”).`,
    firmado: (nombre) => `Ma podpis cyfrowy: ${nombre}.`,
    firmadoSinNombre: 'Ma podpis cyfrowy.',
    posibleFalsoPositivo:
      'Niewiele wykryć lub podpisany program: może to być fałszywy alarm. Proszę to sprawdzić w VirusTotal.',
    sinComprobar: 'Nie udało się go sprawdzić żadnym antywirusem.',
  },
  motores: { defender: 'Microsoft Defender', clamav: 'ClamAV' },
  categorias: {
    ransomware: {
      nombre: 'Ransomware',
      texto: 'Szyfruje pliki i żąda pieniędzy za ich odzyskanie.',
    },
    trojan: {
      nombre: 'Trojan',
      texto: 'Udaje coś przydatnego, aby się dostać do środka i szkodzić po kryjomu.',
    },
    backdoor: { nombre: 'Tylne drzwi', texto: 'Pozwala innej osobie zdalnie sterować komputerem.' },
    spyware: {
      nombre: 'Program szpiegujący lub wykradający dane',
      texto: 'Kradnie hasła, dane bankowe lub inne informacje.',
    },
    worm: {
      nombre: 'Robak',
      texto: 'Sam kopiuje się na inne komputery w sieci lub przez pocztę e-mail.',
    },
    virus: { nombre: 'Wirus', texto: 'Dołącza się do innych plików, aby się rozprzestrzeniać.' },
    miner: {
      nombre: 'Koparka kryptowalut',
      texto: 'Używa komputera do wydobywania kryptowalut: spowalnia go i zużywa prąd.',
    },
    downloader: {
      nombre: 'Program pobierający',
      texto: 'Pobiera i instaluje inne szkodliwe programy.',
    },
    exploit: {
      nombre: 'Exploit',
      texto: 'Wykorzystuje błąd w programie, aby dostać się do komputera.',
    },
    hacktool: {
      nombre: 'Narzędzie hakerskie',
      texto:
        'Służy do atakowania lub szpiegowania komputerów. Czasem używają go administratorzy, ale warto o tym wiedzieć.',
    },
    adware: { nombre: 'Adware', texto: 'Zasypuje komputer lub przeglądarkę reklamami.' },
    pua: {
      nombre: 'Niechciany program (PUA)',
      texto:
        'To nie wirus, ale robi rzeczy, których można nie chcieć: paski narzędzi, reklamy lub dodatkowe programy.',
    },
    phishing: {
      nombre: 'Oszustwo (phishing)',
      texto: 'Podszywa się pod bank lub znaną usługę, aby wykraść dane.',
    },
    test: {
      nombre: 'Plik testowy',
      texto: 'Nieszkodliwy plik służący do sprawdzenia, czy antywirus działa.',
    },
    packed: {
      nombre: 'Spakowany',
      texto:
        'Jest skompresowany lub zabezpieczony, aby ukryć zawartość. Robi tak też wiele legalnych programów: to częsty fałszywy alarm.',
    },
    other: { nombre: 'Inne', texto: 'Rodzaj zagrożenia, którego nie da się prosto wyjaśnić.' },
  },
  contadores: {
    titulo: 'Wynik z VirusTotal',
    malicioso: 'Złośliwy',
    sospechoso: 'Podejrzany',
    inofensivo: 'Nieszkodliwy',
    sinDetectar: 'Niewykryty',
    deTotal: (total) => `antywirusy łącznie: ${total}`,
  },
  antivirus: {
    titulo: 'Antywirus na tym komputerze',
    revisando: (motor) => `${motor} sprawdza plik…`,
    limpio: (motor) => `${motor} nie znalazł zagrożeń.`,
    amenaza: (motor) => `${motor} znalazł:`,
    sinNombre: 'zagrożenie bez nazwy',
    desactivado: (motor) =>
      `${motor} jest wyłączony lub zastępuje go inny antywirus. Proszę sprawdzić plik tamtym antywirusem.`,
    noHayDefender: 'Na tym komputerze nie znaleziono programu Microsoft Defender.',
    noInstalado:
      'ClamAV nie jest zainstalowany. Można go zainstalować samodzielnie jednym z tych poleceń w terminalu:',
    error: (codigo) => `Antywirus zakończył działanie z błędem (kod ${codigo}).`,
    cambiado: 'Plik zmienił się po sprawdzeniu. Proszę sprawdzić go ponownie.',
    caducado: 'To sprawdzenie nie jest już dostępne. Proszę ponownie wybrać plik.',
    cancelado: 'Skanowanie anulowano.',
    repetir: 'Skanuj ponownie',
    nota: 'Odczytywany jest tylko wynik: w antywirusie nic się nie zmienia, a plik nie jest przenoszony.',
  },
  vt: {
    titulo: 'VirusTotal',
    explicacion:
      'VirusTotal sprawdza pliki około 70 antywirusami. Z Pana/Pani darmowym kluczem WolfCore Dev pyta go o skrót i pokazuje wynik tutaj.',
    sinClave: 'Bez klucza wynik można zobaczyć na stronie VirusTotal.',
    clave: 'Klucz API VirusTotal',
    claveMarcador: 'Proszę wkleić tutaj klucz',
    guardarClave: 'Zapisz klucz',
    conseguirClave: 'Uzyskaj darmowy klucz',
    claveGuardada: (final) => `Klucz zapisany (kończy się na ${final}).`,
    quitarClave: 'Usuń klucz',
    claveFormato: 'To nie wygląda na klucz VirusTotal: składa się on z liter i cyfr, bez spacji.',
    sinCifrado:
      'Ten komputer nie może przechowywać zaszyfrowanych kluczy, więc klucz nie został zapisany.',
    claveNota:
      'Klucz jest zapisany w postaci zaszyfrowanej na tym komputerze i wysyłany tylko do virustotal.com. Darmowy plan pozwala na 4 zapytania na minutę i 500 dziennie.',
    consultando: 'Odpytywanie VirusTotal…',
    consultar: 'Zapytaj ponownie',
    ver: 'Zobacz w VirusTotal',
    desconocido: 'VirusTotal nie zna tego pliku. Można go przesłać do analizy.',
    fallos: {
      sinClave: 'Proszę zapisać klucz VirusTotal, aby sprawdzać tutaj.',
      claveInvalida: 'VirusTotal nie przyjmuje klucza. Proszę go sprawdzić lub wkleić inny.',
      cuota:
        'Limit VirusTotal został wyczerpany (darmowy plan: 4 zapytania na minutę i 500 dziennie). Proszę odczekać minutę i spróbować ponownie.',
      sinRed: 'Nie udało się połączyć z VirusTotal. Proszę sprawdzić połączenie z internetem.',
      plazo: 'VirusTotal zbyt długo nie odpowiadał. Proszę spróbować ponownie.',
      respuestaRara: 'VirusTotal odpowiedział w nieoczekiwany sposób. Proszę spróbować później.',
      cancelado: 'Zapytanie anulowano.',
      caducado: 'To sprawdzenie nie jest już dostępne. Proszę ponownie wybrać plik.',
    },
    detalle: {
      etiqueta: 'Nazwa zagrożenia',
      familias: 'Rodziny',
      nombre: 'Znana nazwa',
      tipo: 'Typ według VirusTotal',
      primeraVez: 'Po raz pierwszy widziany',
      ultimo: 'Ostatnia analiza',
      reputacion: 'Reputacja',
      firma: 'Podpis cyfrowy',
      sinFirma: 'Brak podpisu cyfrowego',
      motores: (n) => `Antywirusy, które go wykrywają (${n})`,
      sinDetecciones: 'Żaden antywirus go nie wykrywa.',
      sospechoso: 'podejrzany',
      sinNombre: 'bez nazwy',
    },
    firmaNota:
      'Informacja o podpisie cyfrowym pochodzi z VirusTotal; WolfCore Dev nie weryfikuje go na tym komputerze.',
  },
  subir: {
    boton: 'Prześlij do VirusTotal',
    confirmarTitulo: 'Przesłać plik do VirusTotal?',
    confirmarTexto:
      'Przesłane pliki pozostają w VirusTotal i mogą je pobierać jego klienci (firmy zajmujące się bezpieczeństwem i badacze). Proszę nie przesyłać dokumentów z danymi osobowymi, hasłami ani niczego prywatnego.',
    confirmar: 'Prześlij',
    subiendo: 'Przesyłanie pliku…',
    enCola: 'W kolejce VirusTotal…',
    analizando: 'VirusTotal analizuje plik…',
    esperar: 'Przestań czekać',
    tarda: 'Analiza w VirusTotal nadal trwa. Proszę zapytać ponownie za kilka minut.',
    fallos: {
      sinConfirmar: 'Niczego nie przesłano: potrzebne jest potwierdzenie.',
      grande: 'Plik jest zbyt duży, aby przesłać go do VirusTotal.',
      cambiado:
        'Plik zmienił się po sprawdzeniu: nie został przesłany. Proszę sprawdzić go ponownie.',
      ilegible: 'Nie udało się odczytać pliku w celu przesłania.',
    },
  },
  senales: {
    titulo: 'Sygnały',
    nota: 'Proste wskazówki, które WolfCore Dev sprawdza samodzielnie. To nie jest werdykt: pomagają podjąć decyzję.',
    ninguna: 'Nie zauważono żadnych nietypowych sygnałów.',
    niveles: { alta: 'Ważne', media: 'Warto zwrócić uwagę', info: 'Informacja' },
    textos: {
      dobleExtension: (dato) =>
        `Nazwa ma dwa rozszerzenia (${dato}): wygląda jak dokument, ale otwiera się jak program. To częsta sztuczka.`,
      caracterRtl:
        'Nazwa zawiera niewidoczny znak, który odwraca tekst, aby ukryć prawdziwe rozszerzenie.',
      ejecutableDisfrazado: (dato) =>
        dato
          ? `W środku to program, choć rozszerzenie (.${dato}) wskazuje na coś innego.`
          : 'W środku to program, choć nie ma rozszerzenia programu.',
      scriptDescargado: (dato) =>
        `To skrypt pobrany z internetu${dato ? ` (${dato})` : ''}. Po otwarciu wykonuje polecenia na komputerze.`,
      ejecutableDescargado: (dato) =>
        `To program pobrany z internetu${dato ? ` (${dato})` : ''}. Proszę otworzyć go tylko, jeśli ufa Pan/Pani tej witrynie.`,
      macrosOffice:
        'Zawiera makra: małe programy wewnątrz dokumentu. Jeśli nie są oczekiwane, proszę ich nie włączać.',
      pdfActivo: (dato) => `Ten PDF może wykonywać działania lub zawiera w sobie pliki (${dato}).`,
      extensionRiesgo: (dato) => `Pliki .${dato} mogą po otwarciu wykonywać polecenia.`,
    },
  },
  acciones: {
    titulo: 'Co zrobić',
    papelera: 'Przenieś do kosza',
    abrirCarpeta: 'Otwórz folder',
    otro: 'Sprawdź inny',
    confirmarTitulo: 'Przenieść plik do kosza?',
    confirmarTexto: (nombre) =>
      `„${nombre}” trafi do kosza systemowego. W razie pomyłki można go stamtąd przywrócić.`,
    confirmar: 'Przenieś do kosza',
    enPapelera: 'Plik jest w koszu.',
    fallos: {
      sinConfirmar: 'Niczego nie przeniesiono: potrzebne jest potwierdzenie.',
      caducado: 'To sprawdzenie nie jest już dostępne. Proszę ponownie wybrać plik.',
      cambiado:
        'Plik zmienił się po sprawdzeniu: nie został przeniesiony. Proszę sprawdzić go ponownie.',
      sinPapelera:
        'Nie udało się przenieść do kosza (na przykład z pendrive’a lub dysku sieciowego). Niczego nie usunięto.',
    },
    nunca: 'WolfCore Dev nigdy sam nie otwiera, nie uruchamia ani nie usuwa pliku.',
  },
};

const ru: TextosRevisarArchivo = {
  tarjeta: {
    nombre: 'Проверить файл',
    descripcion:
      'Узнайте, чистый это файл, подозрительный или вредоносный, прежде чем открывать его.',
  },
  claves: 'вирус антивирус вредоносная программа угроза троян хеш безопасный загрузка проверка',
  intro:
    'Проверьте файл, прежде чем открывать его. WolfCore Dev не является антивирусом: он объединяет хеш файла, антивирус вашего компьютера, VirusTotal и несколько простых признаков и объясняет результат.',
  honestidad: {
    titulo: 'Что делает и чего не делает',
    texto:
      'Файл никогда не открывается и не запускается. В VirusTotal отправляется только его хеш (код, по которому его можно опознать), если вы сами не решите загрузить файл. Ни один способ не обнаруживает все угрозы: если файл не вызывает у вас доверия, не открывайте его, даже если проверка показала, что он чистый.',
  },
  soltar: {
    titulo: 'Перетащите файл сюда',
    o: 'или',
    elegir: 'Выбрать файл',
    limite: (mb) => `Один файл размером до ${mb} МБ.`,
    suelte: 'Отпустите файл, чтобы проверить его',
  },
  leyendo: 'Вычисляется хеш файла…',
  errores: {
    noEsArchivo: 'Это не файл. Выберите файл, а не папку.',
    vacio: 'Файл пуст: проверять нечего.',
    grande: (mb) =>
      `Размер файла превышает ${mb} МБ — это максимум, который можно проверить здесь.`,
    ilegible:
      'Не удалось прочитать файл. Убедитесь, что он существует и что у вас есть разрешение на его открытие.',
    cancelado: 'Проверка отменена.',
    varios: 'Перетащите только один файл.',
  },
  archivo: {
    titulo: 'Файл',
    tamano: 'Размер',
    tipo: 'Настоящий тип',
    extension: 'Расширение',
    sinExtension: 'без расширения',
    huella: 'Хеш SHA-256',
    copiarHuella: 'Копировать хеш',
    ruta: 'Расположение',
    copiarRuta: 'Копировать путь',
    descargado: (sitio) => `Скачан из интернета, с сайта ${sitio}.`,
    descargadoSinSitio: 'Скачан из интернета.',
  },
  tipos: {
    pe: 'Программа Windows',
    elf: 'Программа Linux',
    macho: 'Программа macOS',
    zip: 'Архив ZIP',
    office: 'Документ Office',
    ole: 'Старый документ Office или установщик',
    pdf: 'Документ PDF',
    script: 'Скрипт (текстовые команды)',
    lnk: 'Ярлык Windows',
    rar: 'Архив RAR',
    '7z': 'Архив 7z',
    gzip: 'Архив gzip',
    imagen: 'Изображение',
    texto: 'Текст',
    desconocido: 'Не распознан',
  },
  veredicto: {
    titulos: {
      limpio: 'Чистый',
      sospechoso: 'Подозрительный',
      malicioso: 'Вредоносный',
      desconocido: 'Неизвестно',
    },
    resumen: {
      limpio: 'Ничего опасного не найдено.',
      sospechoso:
        'Есть причины для осторожности. Посмотрите подробности, прежде чем открывать файл.',
      malicioso: 'Очень вероятно, что он вредоносный. Не открывайте его.',
      desconocido: 'Недостаточно данных, чтобы это определить.',
    },
    comprobando: 'Проверка…',
    porQue: 'Почему',
    tipoAmenaza: 'Тип угрозы',
  },
  motivos: {
    antivirusAmenaza: (motor, nombre) => `${motor} определяет его как ${nombre}.`,
    antivirusAmenazaSinNombre: (motor) => `${motor} обнаруживает угрозу.`,
    antivirusLimpio: (motor) => `${motor} не нашёл угроз.`,
    vtMuchos: (n, total) => `Антивирусы VirusTotal, которые его обнаруживают: ${n} из ${total}.`,
    vtPocos: (n, total) =>
      `Его обнаруживают лишь немногие антивирусы VirusTotal: ${n} из ${total}.`,
    vtSospechoso: (n, total) =>
      `Антивирусы VirusTotal, считающие его подозрительным: ${n} из ${total}.`,
    vtLimpio: (total) => `Ни один из антивирусов VirusTotal (всего ${total}) его не обнаруживает.`,
    vtDesconocido: 'VirusTotal не знает этот файл: его ещё никто не анализировал.',
    senalAlta: (n) =>
      n === 1
        ? 'Есть один признак обмана (см. «Сигналы»).'
        : `Признаков обмана: ${n} (см. «Сигналы»).`,
    firmado: (nombre) => `Имеет цифровую подпись: ${nombre}.`,
    firmadoSinNombre: 'Имеет цифровую подпись.',
    posibleFalsoPositivo:
      'Мало срабатываний или программа с подписью: это может быть ложное срабатывание. Проверьте на VirusTotal.',
    sinComprobar: 'Не удалось проверить ни одним антивирусом.',
  },
  motores: { defender: 'Microsoft Defender', clamav: 'ClamAV' },
  categorias: {
    ransomware: {
      nombre: 'Программа-вымогатель',
      texto: 'Шифрует ваши файлы и требует деньги за их возврат.',
    },
    trojan: {
      nombre: 'Троян',
      texto: 'Выдаёт себя за что-то полезное, чтобы проникнуть и тайно вредить.',
    },
    backdoor: {
      nombre: 'Бэкдор',
      texto: 'Позволяет другому человеку удалённо управлять вашим компьютером.',
    },
    spyware: {
      nombre: 'Шпион или похититель данных',
      texto: 'Крадёт пароли, банковские данные и другую информацию.',
    },
    worm: {
      nombre: 'Червь',
      texto: 'Сам копируется на другие компьютеры в сети или через электронную почту.',
    },
    virus: { nombre: 'Вирус', texto: 'Прикрепляется к другим файлам, чтобы распространяться.' },
    miner: {
      nombre: 'Майнер',
      texto:
        'Использует ваш компьютер для добычи криптовалюты: замедляет его и расходует электричество.',
    },
    downloader: {
      nombre: 'Загрузчик',
      texto: 'Скачивает и устанавливает другие вредоносные программы.',
    },
    exploit: {
      nombre: 'Эксплойт',
      texto: 'Использует ошибку в программе, чтобы проникнуть в компьютер.',
    },
    hacktool: {
      nombre: 'Хакерский инструмент',
      texto:
        'Служит для атак на компьютеры или слежки за ними. Иногда его используют администраторы, но об этом стоит знать.',
    },
    adware: { nombre: 'Рекламная программа', texto: 'Заполняет компьютер или браузер рекламой.' },
    pua: {
      nombre: 'Нежелательная программа (PUA)',
      texto:
        'Это не вирус, но делает то, что вам может быть не нужно: панели инструментов, реклама или лишние программы.',
    },
    phishing: {
      nombre: 'Обман (фишинг)',
      texto: 'Притворяется банком или известным сервисом, чтобы украсть ваши данные.',
    },
    test: {
      nombre: 'Тестовый файл',
      texto: 'Безвредный файл, которым проверяют, работает ли антивирус.',
    },
    packed: {
      nombre: 'Упакованный',
      texto:
        'Сжат или защищён, чтобы скрыть содержимое. Так поступают и многие обычные программы: это частое ложное срабатывание.',
    },
    other: { nombre: 'Другое', texto: 'Тип угрозы, у которого нет простого объяснения.' },
  },
  contadores: {
    titulo: 'Результат VirusTotal',
    malicioso: 'Вредоносный',
    sospechoso: 'Подозрительный',
    inofensivo: 'Безвредный',
    sinDetectar: 'Не обнаружено',
    deTotal: (total) => `всего антивирусов: ${total}`,
  },
  antivirus: {
    titulo: 'Антивирус вашего компьютера',
    revisando: (motor) => `${motor} проверяет файл…`,
    limpio: (motor) => `${motor} не нашёл угроз.`,
    amenaza: (motor) => `${motor} нашёл:`,
    sinNombre: 'угрозу без названия',
    desactivado: (motor) =>
      `${motor} отключён или заменён другим антивирусом. Проверьте файл этим антивирусом.`,
    noHayDefender: 'На этом компьютере не найден Microsoft Defender.',
    noInstalado:
      'ClamAV не установлен. Вы можете установить его сами одной из этих команд в терминале:',
    error: (codigo) => `Антивирус завершил работу с ошибкой (код ${codigo}).`,
    cambiado: 'Файл изменился после проверки. Проверьте его снова.',
    caducado: 'Эта проверка больше недоступна. Выберите файл снова.',
    cancelado: 'Сканирование отменено.',
    repetir: 'Сканировать снова',
    nota: 'Читается только результат: в антивирусе ничего не меняется, а файл не перемещается.',
  },
  vt: {
    titulo: 'VirusTotal',
    explicacion:
      'VirusTotal проверяет файлы примерно 70 антивирусами. С вашим бесплатным ключом WolfCore Dev запрашивает его по хешу и показывает результат здесь.',
    sinClave: 'Без ключа результат можно посмотреть на сайте VirusTotal.',
    clave: 'Ключ API VirusTotal',
    claveMarcador: 'Вставьте сюда ваш ключ',
    guardarClave: 'Сохранить ключ',
    conseguirClave: 'Получить бесплатный ключ',
    claveGuardada: (final) => `Ключ сохранён (заканчивается на ${final}).`,
    quitarClave: 'Удалить ключ',
    claveFormato: 'Это не похоже на ключ VirusTotal: в нём только буквы и цифры, без пробелов.',
    sinCifrado: 'Этот компьютер не может хранить зашифрованные ключи, поэтому ключ не сохранён.',
    claveNota:
      'Ключ хранится на этом компьютере в зашифрованном виде и отправляется только на virustotal.com. Бесплатный тариф позволяет 4 запроса в минуту и 500 в день.',
    consultando: 'Запрос к VirusTotal…',
    consultar: 'Запросить снова',
    ver: 'Посмотреть на VirusTotal',
    desconocido: 'VirusTotal не знает этот файл. Вы можете загрузить его для анализа.',
    fallos: {
      sinClave: 'Сохраните ваш ключ VirusTotal, чтобы проверять здесь.',
      claveInvalida: 'VirusTotal не принимает ключ. Проверьте его или вставьте другой.',
      cuota:
        'Лимит VirusTotal исчерпан (бесплатный тариф: 4 запроса в минуту и 500 в день). Подождите минуту и попробуйте снова.',
      sinRed: 'Не удалось подключиться к VirusTotal. Проверьте подключение к интернету.',
      plazo: 'VirusTotal слишком долго не отвечал. Попробуйте снова.',
      respuestaRara: 'VirusTotal прислал неожиданный ответ. Попробуйте позже.',
      cancelado: 'Запрос отменён.',
      caducado: 'Эта проверка больше недоступна. Выберите файл снова.',
    },
    detalle: {
      etiqueta: 'Название угрозы',
      familias: 'Семейства',
      nombre: 'Известное название',
      tipo: 'Тип по данным VirusTotal',
      primeraVez: 'Впервые замечен',
      ultimo: 'Последний анализ',
      reputacion: 'Репутация',
      firma: 'Цифровая подпись',
      sinFirma: 'Нет цифровой подписи',
      motores: (n) => `Антивирусы, которые его обнаруживают (${n})`,
      sinDetecciones: 'Ни один антивирус его не обнаруживает.',
      sospechoso: 'подозрительный',
      sinNombre: 'без названия',
    },
    firmaNota:
      'Сведения о цифровой подписи получены от VirusTotal; WolfCore Dev не проверяет её на вашем компьютере.',
  },
  subir: {
    boton: 'Загрузить в VirusTotal',
    confirmarTitulo: 'Загрузить файл в VirusTotal?',
    confirmarTexto:
      'Всё загруженное сохраняется в VirusTotal, и его клиенты (компании по безопасности и исследователи) могут это скачать. Не загружайте документы с личными данными, паролями или чем-либо конфиденциальным.',
    confirmar: 'Загрузить',
    subiendo: 'Загрузка файла…',
    enCola: 'В очереди VirusTotal…',
    analizando: 'VirusTotal анализирует файл…',
    esperar: 'Не ждать',
    tarda: 'Анализ в VirusTotal ещё идёт. Запросите результат снова через несколько минут.',
    fallos: {
      sinConfirmar: 'Ничего не загружено: требуется ваше подтверждение.',
      grande: 'Файл слишком большой для загрузки в VirusTotal.',
      cambiado: 'Файл изменился после проверки и не был загружен. Проверьте его снова.',
      ilegible: 'Не удалось прочитать файл для загрузки.',
    },
  },
  senales: {
    titulo: 'Сигналы',
    nota: 'Простые подсказки, которые WolfCore Dev проверяет самостоятельно. Это не окончательный вывод: они помогают принять решение.',
    ninguna: 'Никаких необычных признаков не замечено.',
    niveles: { alta: 'Важно', media: 'Стоит учесть', info: 'Для сведения' },
    textos: {
      dobleExtension: (dato) =>
        `У имени два расширения (${dato}): файл выглядит как документ, но открывается как программа. Это распространённая уловка.`,
      caracterRtl:
        'В имени есть невидимый символ, который переворачивает текст, чтобы скрыть настоящее расширение.',
      ejecutableDisfrazado: (dato) =>
        dato
          ? `Внутри это программа, хотя расширение (.${dato}) говорит о другом.`
          : 'Внутри это программа, хотя у файла нет расширения программы.',
      scriptDescargado: (dato) =>
        `Это скрипт, скачанный из интернета${dato ? ` (${dato})` : ''}. При открытии он выполняет команды на вашем компьютере.`,
      ejecutableDescargado: (dato) =>
        `Это программа, скачанная из интернета${dato ? ` (${dato})` : ''}. Открывайте её, только если доверяете сайту.`,
      macrosOffice:
        'Содержит макросы: небольшие программы внутри документа. Если вы их не ожидали, не включайте их.',
      pdfActivo: (dato) =>
        `Этот PDF может выполнять действия или содержит вложенные файлы (${dato}).`,
      extensionRiesgo: (dato) => `Файлы .${dato} могут выполнять команды при открытии.`,
    },
  },
  acciones: {
    titulo: 'Что делать',
    papelera: 'Переместить в корзину',
    abrirCarpeta: 'Открыть папку',
    otro: 'Проверить другой',
    confirmarTitulo: 'Переместить файл в корзину?',
    confirmarTexto: (nombre) =>
      `«${nombre}» попадёт в системную корзину. Если вы ошиблись, его можно будет восстановить оттуда.`,
    confirmar: 'Переместить в корзину',
    enPapelera: 'Файл в корзине.',
    fallos: {
      sinConfirmar: 'Ничего не перемещено: требуется ваше подтверждение.',
      caducado: 'Эта проверка больше недоступна. Выберите файл снова.',
      cambiado: 'Файл изменился после проверки и не был перемещён. Проверьте его снова.',
      sinPapelera:
        'Не удалось переместить в корзину (например, с USB-накопителя или сетевого диска). Ничего не удалено.',
    },
    nunca: 'WolfCore Dev никогда сам не открывает, не запускает и не удаляет файл.',
  },
};

const tr: TextosRevisarArchivo = {
  tarjeta: {
    nombre: 'Dosya denetle',
    descripcion: 'Bir dosyayı açmadan önce temiz mi, şüpheli mi yoksa zararlı mı olduğunu öğrenin.',
  },
  claves: 'virüs antivirüs kötü amaçlı yazılım tehdit truva atı özet güvenli indirme tarama',
  intro:
    'Bir dosyayı açmadan önce denetleyin. WolfCore Dev bir antivirüs değildir: dosyanın özetini, bilgisayarınızın antivirüsünü, VirusTotal’ı ve birkaç basit işareti bir araya getirir ve sonucu size açıklar.',
  honestidad: {
    titulo: 'Ne yapar, ne yapmaz',
    texto:
      'Dosya hiçbir zaman açılmaz veya çalıştırılmaz. Siz yüklemeye karar vermedikçe VirusTotal’a yalnızca dosyanın özeti (onu tanımlayan bir kod) gönderilir. Hiçbir yöntem tüm tehditleri yakalayamaz: bir dosyaya güvenmiyorsanız, temiz çıksa bile açmayın.',
  },
  soltar: {
    titulo: 'Buraya bir dosya sürükleyin',
    o: 'veya',
    elegir: 'Dosya seçin',
    limite: (mb) => `En fazla ${mb} MB boyutunda tek bir dosya.`,
    suelte: 'Denetlemek için dosyayı bırakın',
  },
  leyendo: 'Dosyanın özeti hesaplanıyor…',
  errores: {
    noEsArchivo: 'Bu bir dosya değil. Klasör değil, dosya seçin.',
    vacio: 'Dosya boş: denetlenecek bir şey yok.',
    grande: (mb) => `Dosya ${mb} MB sınırını aşıyor; burada denetlenebilecek en büyük boyut budur.`,
    ilegible: 'Dosya okunamadı. Dosyanın var olduğunu ve açma izniniz olduğunu kontrol edin.',
    cancelado: 'Denetim iptal edildi.',
    varios: 'Tek bir dosya bırakın.',
  },
  archivo: {
    titulo: 'Dosya',
    tamano: 'Boyut',
    tipo: 'Gerçek tür',
    extension: 'Uzantı',
    sinExtension: 'uzantısız',
    huella: 'SHA-256 özeti',
    copiarHuella: 'Özeti kopyala',
    ruta: 'Konum',
    copiarRuta: 'Yolu kopyala',
    descargado: (sitio) => `İnternetten indirilmiş, kaynak: ${sitio}.`,
    descargadoSinSitio: 'İnternetten indirilmiş.',
  },
  tipos: {
    pe: 'Windows programı',
    elf: 'Linux programı',
    macho: 'macOS programı',
    zip: 'ZIP arşivi',
    office: 'Office belgesi',
    ole: 'Eski Office belgesi veya yükleyici',
    pdf: 'PDF belgesi',
    script: 'Betik (metin komutları)',
    lnk: 'Windows kısayolu',
    rar: 'RAR arşivi',
    '7z': '7z arşivi',
    gzip: 'gzip arşivi',
    imagen: 'Resim',
    texto: 'Metin',
    desconocido: 'Tanınmadı',
  },
  veredicto: {
    titulos: {
      limpio: 'Temiz',
      sospechoso: 'Şüpheli',
      malicioso: 'Zararlı',
      desconocido: 'Bilinmiyor',
    },
    resumen: {
      limpio: 'Tehlikeli bir şey bulunmadı.',
      sospechoso: 'Dikkatli olmak için nedenler var. Açmadan önce ayrıntılara bakın.',
      malicioso: 'Büyük olasılıkla zararlı. Açmayın.',
      desconocido: 'Karar vermek için yeterli veri yok.',
    },
    comprobando: 'Denetleniyor…',
    porQue: 'Neden',
    tipoAmenaza: 'Tehdit türü',
  },
  motivos: {
    antivirusAmenaza: (motor, nombre) => `${motor} bunu ${nombre} olarak algılıyor.`,
    antivirusAmenazaSinNombre: (motor) => `${motor} bir tehdit algılıyor.`,
    antivirusLimpio: (motor) => `${motor} tehdit bulmadı.`,
    vtMuchos: (n, total) => `VirusTotal’daki ${total} antivirüsten ${n} tanesi bunu algılıyor.`,
    vtPocos: (n, total) =>
      `VirusTotal’daki ${total} antivirüsten yalnızca ${n} tanesi bunu algılıyor.`,
    vtSospechoso: (n, total) =>
      `VirusTotal’daki ${total} antivirüsten ${n} tanesi bunu şüpheli buluyor.`,
    vtLimpio: (total) => `VirusTotal’daki ${total} antivirüsün hiçbiri bunu algılamıyor.`,
    vtDesconocido: 'VirusTotal bu dosyayı tanımıyor: henüz kimse analiz etmemiş.',
    senalAlta: (n) =>
      n === 1
        ? 'Bir aldatma işareti var (“İşaretler” bölümüne bakın).'
        : `${n} aldatma işareti var (“İşaretler” bölümüne bakın).`,
    firmado: (nombre) => `Dijital olarak imzalanmış. İmzalayan: ${nombre}.`,
    firmadoSinNombre: 'Dijital olarak imzalanmış.',
    posibleFalsoPositivo:
      'Az sayıda algılama veya imzalı bir program: yanlış alarm olabilir. VirusTotal’da kontrol edin.',
    sinComprobar: 'Hiçbir antivirüsle denetlenemedi.',
  },
  motores: { defender: 'Microsoft Defender', clamav: 'ClamAV' },
  categorias: {
    ransomware: {
      nombre: 'Fidye yazılımı',
      texto: 'Dosyalarınızı şifreler ve geri vermek için para ister.',
    },
    trojan: {
      nombre: 'Truva atı',
      texto: 'İçeri sızmak ve gizlice zarar vermek için yararlı bir şey gibi görünür.',
    },
    backdoor: {
      nombre: 'Arka kapı',
      texto: 'Başka birinin bilgisayarınızı uzaktan yönetmesine izin verir.',
    },
    spyware: {
      nombre: 'Casus yazılım veya veri hırsızı',
      texto: 'Parolaları, banka bilgilerini veya başka bilgileri çalar.',
    },
    worm: {
      nombre: 'Solucan',
      texto: 'Ağdaki diğer bilgisayarlara veya e-postayla kendini kopyalar.',
    },
    virus: { nombre: 'Virüs', texto: 'Yayılmak için başka dosyalara yapışır.' },
    miner: {
      nombre: 'Kripto madencisi',
      texto:
        'Kripto para üretmek için bilgisayarınızı kullanır: onu yavaşlatır ve elektrik harcar.',
    },
    downloader: { nombre: 'İndirici', texto: 'Başka zararlı programları indirip kurar.' },
    exploit: {
      nombre: 'Açık istismarı',
      texto: 'Bilgisayara girmek için bir programdaki hatadan yararlanır.',
    },
    hacktool: {
      nombre: 'Bilgisayar korsanlığı aracı',
      texto:
        'Bilgisayarlara saldırmaya veya casusluk yapmaya yarar. Bazen yöneticiler de kullanır, ama bilmenizde fayda var.',
    },
    adware: {
      nombre: 'Reklam yazılımı',
      texto: 'Bilgisayarınızı veya tarayıcınızı reklamlarla doldurur.',
    },
    pua: {
      nombre: 'İstenmeyen program (PUA)',
      texto:
        'Virüs değildir, ama istemeyebileceğiniz şeyler yapar: araç çubukları, reklamlar veya ek programlar.',
    },
    phishing: {
      nombre: 'Oltalama (phishing)',
      texto: 'Bilgilerinizi çalmak için bir bankayı veya bilinen bir hizmeti taklit eder.',
    },
    test: {
      nombre: 'Test dosyası',
      texto: 'Antivirüsün çalıştığını kontrol etmek için kullanılan zararsız bir dosya.',
    },
    packed: {
      nombre: 'Paketlenmiş',
      texto:
        'İçeriğini gizlemek için sıkıştırılmış veya korunmuş. Birçok meşru program da bunu yapar: sık görülen bir yanlış alarmdır.',
    },
    other: { nombre: 'Diğer', texto: 'Basit bir açıklaması olmayan bir tehdit türü.' },
  },
  contadores: {
    titulo: 'VirusTotal sonucu',
    malicioso: 'Zararlı',
    sospechoso: 'Şüpheli',
    inofensivo: 'Zararsız',
    sinDetectar: 'Algılanmadı',
    deTotal: (total) => `toplam ${total} antivirüs`,
  },
  antivirus: {
    titulo: 'Bilgisayarınızın antivirüsü',
    revisando: (motor) => `${motor} dosyayı denetliyor…`,
    limpio: (motor) => `${motor} tehdit bulmadı.`,
    amenaza: (motor) => `${motor} şunu buldu:`,
    sinNombre: 'adsız bir tehdit',
    desactivado: (motor) =>
      `${motor} kapalı veya yerine başka bir antivirüs kullanılıyor. Dosyayı o antivirüsle denetleyin.`,
    noHayDefender: 'Bu bilgisayarda Microsoft Defender bulunamadı.',
    noInstalado: 'ClamAV kurulu değil. Terminalde şu komutlardan biriyle kendiniz kurabilirsiniz:',
    error: (codigo) => `Antivirüs bir hatayla sonlandı (kod ${codigo}).`,
    cambiado: 'Dosya denetlendikten sonra değişti. Yeniden denetleyin.',
    caducado: 'Bu denetim artık kullanılamıyor. Dosyayı yeniden seçin.',
    cancelado: 'Tarama iptal edildi.',
    repetir: 'Yeniden tara',
    nota: 'Yalnızca sonucu okunur: antivirüste hiçbir şey değiştirilmez ve dosya taşınmaz.',
  },
  vt: {
    titulo: 'VirusTotal',
    explicacion:
      'VirusTotal dosyaları yaklaşık 70 antivirüsle denetler. Ücretsiz anahtarınızla WolfCore Dev ona özeti sorar ve sonucu burada gösterir.',
    sinClave: 'Anahtar olmadan sonucu VirusTotal web sitesinde görebilirsiniz.',
    clave: 'VirusTotal API anahtarı',
    claveMarcador: 'Anahtarınızı buraya yapıştırın',
    guardarClave: 'Anahtarı kaydet',
    conseguirClave: 'Ücretsiz anahtar alın',
    claveGuardada: (final) => `Anahtar kaydedildi (son karakterleri: ${final}).`,
    quitarClave: 'Anahtarı kaldır',
    claveFormato:
      'Bu bir VirusTotal anahtarına benzemiyor: anahtar harf ve rakamlardan oluşur, boşluk içermez.',
    sinCifrado: 'Bu bilgisayar şifrelenmiş anahtar saklayamadığı için anahtar kaydedilmedi.',
    claveNota:
      'Bu bilgisayarda şifrelenmiş olarak saklanır ve yalnızca virustotal.com adresine gönderilir. Ücretsiz plan dakikada 4, günde 500 sorguya izin verir.',
    consultando: 'VirusTotal’a soruluyor…',
    consultar: 'Yeniden sor',
    ver: 'VirusTotal’da görüntüle',
    desconocido: 'VirusTotal bu dosyayı tanımıyor. Analiz edilmesi için yükleyebilirsiniz.',
    fallos: {
      sinClave: 'Burada sorgulamak için VirusTotal anahtarınızı kaydedin.',
      claveInvalida:
        'VirusTotal anahtarı kabul etmiyor. Kontrol edin veya başka bir anahtar yapıştırın.',
      cuota:
        'VirusTotal kotası doldu (ücretsiz plan: dakikada 4, günde 500 sorgu). Bir dakika bekleyip yeniden deneyin.',
      sinRed: 'VirusTotal’a bağlanılamadı. İnternet bağlantınızı kontrol edin.',
      plazo: 'VirusTotal’ın yanıt vermesi çok uzun sürdü. Yeniden deneyin.',
      respuestaRara: 'VirusTotal beklenmedik bir yanıt verdi. Daha sonra yeniden deneyin.',
      cancelado: 'Sorgu iptal edildi.',
      caducado: 'Bu denetim artık kullanılamıyor. Dosyayı yeniden seçin.',
    },
    detalle: {
      etiqueta: 'Tehdit adı',
      familias: 'Aileler',
      nombre: 'Bilinen ad',
      tipo: 'VirusTotal’a göre tür',
      primeraVez: 'İlk görülme',
      ultimo: 'Son analiz',
      reputacion: 'İtibar',
      firma: 'Dijital imza',
      sinFirma: 'Dijital imza yok',
      motores: (n) => `Bunu algılayan antivirüsler (${n})`,
      sinDetecciones: 'Hiçbir antivirüs bunu algılamıyor.',
      sospechoso: 'şüpheli',
      sinNombre: 'adsız',
    },
    firmaNota:
      'Dijital imza bilgisi VirusTotal’ın bildirdiğidir; WolfCore Dev bunu bilgisayarınızda doğrulamaz.',
  },
  subir: {
    boton: 'VirusTotal’a yükle',
    confirmarTitulo: 'Dosya VirusTotal’a yüklensin mi?',
    confirmarTexto:
      'Yüklediğiniz her şey VirusTotal’da saklanır ve müşterileri (güvenlik şirketleri ve araştırmacılar) indirebilir. Kişisel veri, parola veya özel herhangi bir şey içeren belgeleri yüklemeyin.',
    confirmar: 'Yükle',
    subiendo: 'Dosya yükleniyor…',
    enCola: 'VirusTotal sırasında…',
    analizando: 'VirusTotal analiz ediyor…',
    esperar: 'Beklemeyi bırak',
    tarda: 'Analiz VirusTotal’da hâlâ sürüyor. Birkaç dakika sonra yeniden sorun.',
    fallos: {
      sinConfirmar: 'Hiçbir şey yüklenmedi: onayınız gerekiyor.',
      grande: 'Dosya VirusTotal’a yüklemek için çok büyük.',
      cambiado: 'Dosya denetlendikten sonra değişti: yüklenmedi. Yeniden denetleyin.',
      ilegible: 'Dosya yüklenmek üzere okunamadı.',
    },
  },
  senales: {
    titulo: 'İşaretler',
    nota: 'WolfCore Dev’in kendi baktığı basit ipuçları. Bunlar kesin karar değildir: karar vermenize yardımcı olur.',
    ninguna: 'Olağandışı bir işaret görülmedi.',
    niveles: { alta: 'Önemli', media: 'Dikkate alınmalı', info: 'Bilgi amaçlı' },
    textos: {
      dobleExtension: (dato) =>
        `Adında iki uzantı var (${dato}): belge gibi görünür ama program olarak açılır. Bu sık kullanılan bir hiledir.`,
      caracterRtl:
        'Adında, gerçek uzantıyı gizlemek için metni tersine çeviren görünmez bir karakter var.',
      ejecutableDisfrazado: (dato) =>
        dato
          ? `Uzantısı (.${dato}) başka bir şey olduğunu söylese de içeriği bir programdır.`
          : 'Program uzantısı olmasa da içeriği bir programdır.',
      scriptDescargado: (dato) =>
        `Bu, internetten indirilmiş bir betiktir${dato ? ` (${dato})` : ''}. Açıldığında bilgisayarınızda komut çalıştırır.`,
      ejecutableDescargado: (dato) =>
        `Bu, internetten indirilmiş bir programdır${dato ? ` (${dato})` : ''}. Yalnızca siteye güveniyorsanız açın.`,
      macrosOffice:
        'Makro içeriyor: belgenin içindeki küçük programlar. Beklemiyorsanız etkinleştirmeyin.',
      pdfActivo: (dato) => `Bu PDF işlem çalıştırabilir veya içinde dosya taşır (${dato}).`,
      extensionRiesgo: (dato) => `.${dato} dosyaları açıldığında komut çalıştırabilir.`,
    },
  },
  acciones: {
    titulo: 'Ne yapmalı',
    papelera: 'Çöp kutusuna taşı',
    abrirCarpeta: 'Klasörü aç',
    otro: 'Başka bir dosya denetle',
    confirmarTitulo: 'Dosya çöp kutusuna taşınsın mı?',
    confirmarTexto: (nombre) =>
      `“${nombre}” sistemin çöp kutusuna gidecek. Yanlışlık olursa oradan geri alabilirsiniz.`,
    confirmar: 'Çöp kutusuna taşı',
    enPapelera: 'Dosya çöp kutusunda.',
    fallos: {
      sinConfirmar: 'Hiçbir şey taşınmadı: onayınız gerekiyor.',
      caducado: 'Bu denetim artık kullanılamıyor. Dosyayı yeniden seçin.',
      cambiado: 'Dosya denetlendikten sonra değişti: taşınmadı. Yeniden denetleyin.',
      sinPapelera:
        'Çöp kutusuna taşınamadı (örneğin USB bellekte veya ağ sürücüsünde). Hiçbir şey silinmedi.',
    },
    nunca: 'WolfCore Dev dosyayı hiçbir zaman kendiliğinden açmaz, çalıştırmaz veya silmez.',
  },
};

const uk: TextosRevisarArchivo = {
  tarjeta: {
    nombre: 'Перевірити файл',
    descripcion: 'Дізнайтеся, чистий це файл, підозрілий чи шкідливий, перш ніж відкривати його.',
  },
  claves: 'вірус антивірус шкідлива програма загроза троян хеш безпечний завантаження перевірка',
  intro:
    'Перевірте файл, перш ніж відкривати його. WolfCore Dev не є антивірусом: він поєднує хеш файлу, антивірус вашого комп’ютера, VirusTotal і кілька простих ознак та пояснює результат.',
  honestidad: {
    titulo: 'Що робить і чого не робить',
    texto:
      'Файл ніколи не відкривається й не запускається. До VirusTotal надсилається лише його хеш (код, за яким його можна впізнати), якщо ви самі не вирішите завантажити файл. Жоден спосіб не виявляє всіх загроз: якщо файл не викликає у вас довіри, не відкривайте його, навіть якщо перевірка показала, що він чистий.',
  },
  soltar: {
    titulo: 'Перетягніть файл сюди',
    o: 'або',
    elegir: 'Вибрати файл',
    limite: (mb) => `Один файл розміром до ${mb} МБ.`,
    suelte: 'Відпустіть файл, щоб перевірити його',
  },
  leyendo: 'Обчислюється хеш файлу…',
  errores: {
    noEsArchivo: 'Це не файл. Виберіть файл, а не папку.',
    vacio: 'Файл порожній: перевіряти нічого.',
    grande: (mb) => `Розмір файлу перевищує ${mb} МБ — це максимум, який можна перевірити тут.`,
    ilegible:
      'Не вдалося прочитати файл. Переконайтеся, що він існує і що у вас є дозвіл його відкривати.',
    cancelado: 'Перевірку скасовано.',
    varios: 'Перетягніть лише один файл.',
  },
  archivo: {
    titulo: 'Файл',
    tamano: 'Розмір',
    tipo: 'Справжній тип',
    extension: 'Розширення',
    sinExtension: 'без розширення',
    huella: 'Хеш SHA-256',
    copiarHuella: 'Копіювати хеш',
    ruta: 'Розташування',
    copiarRuta: 'Копіювати шлях',
    descargado: (sitio) => `Завантажено з інтернету, із сайту ${sitio}.`,
    descargadoSinSitio: 'Завантажено з інтернету.',
  },
  tipos: {
    pe: 'Програма Windows',
    elf: 'Програма Linux',
    macho: 'Програма macOS',
    zip: 'Архів ZIP',
    office: 'Документ Office',
    ole: 'Старий документ Office або інсталятор',
    pdf: 'Документ PDF',
    script: 'Скрипт (текстові команди)',
    lnk: 'Ярлик Windows',
    rar: 'Архів RAR',
    '7z': 'Архів 7z',
    gzip: 'Архів gzip',
    imagen: 'Зображення',
    texto: 'Текст',
    desconocido: 'Не розпізнано',
  },
  veredicto: {
    titulos: {
      limpio: 'Чистий',
      sospechoso: 'Підозрілий',
      malicioso: 'Шкідливий',
      desconocido: 'Невідомо',
    },
    resumen: {
      limpio: 'Нічого небезпечного не знайдено.',
      sospechoso: 'Є причини бути обережними. Перегляньте подробиці, перш ніж відкривати файл.',
      malicioso: 'Дуже ймовірно, що він шкідливий. Не відкривайте його.',
      desconocido: 'Недостатньо даних, щоб це визначити.',
    },
    comprobando: 'Перевірка…',
    porQue: 'Чому',
    tipoAmenaza: 'Тип загрози',
  },
  motivos: {
    antivirusAmenaza: (motor, nombre) => `${motor} визначає його як ${nombre}.`,
    antivirusAmenazaSinNombre: (motor) => `${motor} виявляє загрозу.`,
    antivirusLimpio: (motor) => `${motor} не знайшов загроз.`,
    vtMuchos: (n, total) => `Антивіруси VirusTotal, які його виявляють: ${n} із ${total}.`,
    vtPocos: (n, total) => `Його виявляють лише деякі антивіруси VirusTotal: ${n} із ${total}.`,
    vtSospechoso: (n, total) =>
      `Антивіруси VirusTotal, які вважають його підозрілим: ${n} із ${total}.`,
    vtLimpio: (total) => `Жоден з антивірусів VirusTotal (усього ${total}) його не виявляє.`,
    vtDesconocido: 'VirusTotal не знає цього файлу: його ще ніхто не аналізував.',
    senalAlta: (n) =>
      n === 1 ? 'Є одна ознака обману (див. «Сигнали»).' : `Ознак обману: ${n} (див. «Сигнали»).`,
    firmado: (nombre) => `Має цифровий підпис: ${nombre}.`,
    firmadoSinNombre: 'Має цифровий підпис.',
    posibleFalsoPositivo:
      'Мало спрацювань або програма з підписом: це може бути хибне спрацювання. Перевірте на VirusTotal.',
    sinComprobar: 'Не вдалося перевірити жодним антивірусом.',
  },
  motores: { defender: 'Microsoft Defender', clamav: 'ClamAV' },
  categorias: {
    ransomware: {
      nombre: 'Програма-вимагач',
      texto: 'Шифрує ваші файли й вимагає гроші за їх повернення.',
    },
    trojan: {
      nombre: 'Троян',
      texto: 'Видає себе за щось корисне, щоб проникнути й потайки шкодити.',
    },
    backdoor: {
      nombre: 'Бекдор',
      texto: 'Дає змогу іншій людині віддалено керувати вашим комп’ютером.',
    },
    spyware: {
      nombre: 'Шпигун або викрадач даних',
      texto: 'Краде паролі, банківські дані та іншу інформацію.',
    },
    worm: {
      nombre: 'Хробак',
      texto: 'Сам копіюється на інші комп’ютери в мережі або через електронну пошту.',
    },
    virus: { nombre: 'Вірус', texto: 'Приєднується до інших файлів, щоб поширюватися.' },
    miner: {
      nombre: 'Майнер',
      texto:
        'Використовує ваш комп’ютер для видобутку криптовалюти: сповільнює його й витрачає електроенергію.',
    },
    downloader: {
      nombre: 'Завантажувач',
      texto: 'Завантажує та встановлює інші шкідливі програми.',
    },
    exploit: {
      nombre: 'Експлойт',
      texto: 'Використовує помилку в програмі, щоб проникнути в комп’ютер.',
    },
    hacktool: {
      nombre: 'Хакерський інструмент',
      texto:
        'Служить для атак на комп’ютери або стеження за ними. Іноді його використовують адміністратори, але про це варто знати.',
    },
    adware: { nombre: 'Рекламна програма', texto: 'Заповнює комп’ютер або браузер рекламою.' },
    pua: {
      nombre: 'Небажана програма (PUA)',
      texto:
        'Це не вірус, але робить те, що вам може бути непотрібне: панелі інструментів, реклама чи зайві програми.',
    },
    phishing: {
      nombre: 'Обман (фішинг)',
      texto: 'Прикидається банком або відомим сервісом, щоб викрасти ваші дані.',
    },
    test: {
      nombre: 'Тестовий файл',
      texto: 'Нешкідливий файл, яким перевіряють, чи працює антивірус.',
    },
    packed: {
      nombre: 'Запакований',
      texto:
        'Стиснутий або захищений, щоб приховати вміст. Так роблять і багато звичайних програм: це часте хибне спрацювання.',
    },
    other: { nombre: 'Інше', texto: 'Тип загрози, який не має простого пояснення.' },
  },
  contadores: {
    titulo: 'Результат VirusTotal',
    malicioso: 'Шкідливий',
    sospechoso: 'Підозрілий',
    inofensivo: 'Нешкідливий',
    sinDetectar: 'Не виявлено',
    deTotal: (total) => `усього антивірусів: ${total}`,
  },
  antivirus: {
    titulo: 'Антивірус вашого комп’ютера',
    revisando: (motor) => `${motor} перевіряє файл…`,
    limpio: (motor) => `${motor} не знайшов загроз.`,
    amenaza: (motor) => `${motor} знайшов:`,
    sinNombre: 'загрозу без назви',
    desactivado: (motor) =>
      `${motor} вимкнений або замінений іншим антивірусом. Перевірте файл тим антивірусом.`,
    noHayDefender: 'На цьому комп’ютері не знайдено Microsoft Defender.',
    noInstalado:
      'ClamAV не встановлено. Ви можете встановити його самостійно однією з цих команд у терміналі:',
    error: (codigo) => `Антивірус завершив роботу з помилкою (код ${codigo}).`,
    cambiado: 'Файл змінився після перевірки. Перевірте його знову.',
    caducado: 'Ця перевірка вже недоступна. Виберіть файл знову.',
    cancelado: 'Сканування скасовано.',
    repetir: 'Сканувати знову',
    nota: 'Зчитується лише результат: в антивірусі нічого не змінюється, а файл не переміщується.',
  },
  vt: {
    titulo: 'VirusTotal',
    explicacion:
      'VirusTotal перевіряє файли приблизно 70 антивірусами. З вашим безкоштовним ключем WolfCore Dev надсилає запит за хешем і показує результат тут.',
    sinClave: 'Без ключа результат можна переглянути на сайті VirusTotal.',
    clave: 'Ключ API VirusTotal',
    claveMarcador: 'Вставте сюди ваш ключ',
    guardarClave: 'Зберегти ключ',
    conseguirClave: 'Отримати безкоштовний ключ',
    claveGuardada: (final) => `Ключ збережено (закінчується на ${final}).`,
    quitarClave: 'Видалити ключ',
    claveFormato: 'Це не схоже на ключ VirusTotal: у ньому лише літери й цифри, без пробілів.',
    sinCifrado: 'Цей комп’ютер не може зберігати зашифровані ключі, тому ключ не збережено.',
    claveNota:
      'Ключ зберігається на цьому комп’ютері в зашифрованому вигляді й надсилається лише на virustotal.com. Безкоштовний тариф дозволяє 4 запити за хвилину та 500 за день.',
    consultando: 'Запит до VirusTotal…',
    consultar: 'Запитати знову',
    ver: 'Переглянути на VirusTotal',
    desconocido: 'VirusTotal не знає цього файлу. Ви можете завантажити його для аналізу.',
    fallos: {
      sinClave: 'Збережіть ваш ключ VirusTotal, щоб перевіряти тут.',
      claveInvalida: 'VirusTotal не приймає ключ. Перевірте його або вставте інший.',
      cuota:
        'Ліміт VirusTotal вичерпано (безкоштовний тариф: 4 запити за хвилину та 500 за день). Зачекайте хвилину та спробуйте знову.',
      sinRed: 'Не вдалося підключитися до VirusTotal. Перевірте з’єднання з інтернетом.',
      plazo: 'VirusTotal надто довго не відповідав. Спробуйте знову.',
      respuestaRara: 'VirusTotal надіслав неочікувану відповідь. Спробуйте пізніше.',
      cancelado: 'Запит скасовано.',
      caducado: 'Ця перевірка вже недоступна. Виберіть файл знову.',
    },
    detalle: {
      etiqueta: 'Назва загрози',
      familias: 'Сімейства',
      nombre: 'Відома назва',
      tipo: 'Тип за даними VirusTotal',
      primeraVez: 'Уперше помічено',
      ultimo: 'Останній аналіз',
      reputacion: 'Репутація',
      firma: 'Цифровий підпис',
      sinFirma: 'Немає цифрового підпису',
      motores: (n) => `Антивіруси, які його виявляють (${n})`,
      sinDetecciones: 'Жоден антивірус його не виявляє.',
      sospechoso: 'підозрілий',
      sinNombre: 'без назви',
    },
    firmaNota:
      'Відомості про цифровий підпис надає VirusTotal; WolfCore Dev не перевіряє його на вашому комп’ютері.',
  },
  subir: {
    boton: 'Завантажити до VirusTotal',
    confirmarTitulo: 'Завантажити файл до VirusTotal?',
    confirmarTexto:
      'Усе завантажене зберігається у VirusTotal, і його клієнти (компанії з безпеки та дослідники) можуть це скачати. Не завантажуйте документи з особистими даними, паролями чи будь-чим конфіденційним.',
    confirmar: 'Завантажити',
    subiendo: 'Завантаження файлу…',
    enCola: 'У черзі VirusTotal…',
    analizando: 'VirusTotal аналізує файл…',
    esperar: 'Не чекати',
    tarda: 'Аналіз у VirusTotal ще триває. Запитайте знову через кілька хвилин.',
    fallos: {
      sinConfirmar: 'Нічого не завантажено: потрібне ваше підтвердження.',
      grande: 'Файл завеликий для завантаження до VirusTotal.',
      cambiado: 'Файл змінився після перевірки, тому його не завантажено. Перевірте його знову.',
      ilegible: 'Не вдалося прочитати файл для завантаження.',
    },
  },
  senales: {
    titulo: 'Сигнали',
    nota: 'Прості підказки, які WolfCore Dev перевіряє самостійно. Це не остаточний висновок: вони допомагають прийняти рішення.',
    ninguna: 'Жодних незвичних ознак не помічено.',
    niveles: { alta: 'Важливо', media: 'Варто врахувати', info: 'До відома' },
    textos: {
      dobleExtension: (dato) =>
        `Назва має два розширення (${dato}): файл схожий на документ, але відкривається як програма. Це поширений трюк.`,
      caracterRtl:
        'У назві є невидимий символ, який перевертає текст, щоб приховати справжнє розширення.',
      ejecutableDisfrazado: (dato) =>
        dato
          ? `Усередині це програма, хоча розширення (.${dato}) вказує на інше.`
          : 'Усередині це програма, хоча у файлу немає розширення програми.',
      scriptDescargado: (dato) =>
        `Це скрипт, завантажений з інтернету${dato ? ` (${dato})` : ''}. Під час відкриття він виконує команди на вашому комп’ютері.`,
      ejecutableDescargado: (dato) =>
        `Це програма, завантажена з інтернету${dato ? ` (${dato})` : ''}. Відкривайте її, лише якщо довіряєте сайту.`,
      macrosOffice:
        'Містить макроси: невеликі програми всередині документа. Якщо ви на них не чекали, не вмикайте їх.',
      pdfActivo: (dato) => `Цей PDF може виконувати дії або містить вкладені файли (${dato}).`,
      extensionRiesgo: (dato) => `Файли .${dato} можуть виконувати команди під час відкриття.`,
    },
  },
  acciones: {
    titulo: 'Що робити',
    papelera: 'Перемістити в кошик',
    abrirCarpeta: 'Відкрити папку',
    otro: 'Перевірити інший',
    confirmarTitulo: 'Перемістити файл у кошик?',
    confirmarTexto: (nombre) =>
      `«${nombre}» потрапить у системний кошик. Якщо ви помилилися, його можна буде відновити звідти.`,
    confirmar: 'Перемістити в кошик',
    enPapelera: 'Файл у кошику.',
    fallos: {
      sinConfirmar: 'Нічого не переміщено: потрібне ваше підтвердження.',
      caducado: 'Ця перевірка вже недоступна. Виберіть файл знову.',
      cambiado: 'Файл змінився після перевірки, тому його не переміщено. Перевірте його знову.',
      sinPapelera:
        'Не вдалося перемістити в кошик (наприклад, з USB-накопичувача чи мережевого диска). Нічого не видалено.',
    },
    nunca: 'WolfCore Dev ніколи самостійно не відкриває, не запускає й не видаляє файл.',
  },
};

const zh: TextosRevisarArchivo = {
  tarjeta: {
    nombre: '检查文件',
    descripcion: '在打开文件之前，了解它是安全、可疑还是恶意的。',
  },
  claves: '病毒 杀毒 恶意软件 威胁 木马 哈希 安全 下载 扫描 检查',
  intro:
    '打开文件之前，请先检查。WolfCore Dev 不是杀毒软件：它会结合文件的哈希值、您电脑上的杀毒软件、VirusTotal 和一些简单的迹象，并向您解释结果。',
  honestidad: {
    titulo: '能做什么，不能做什么',
    texto:
      '文件绝不会被打开或运行。发送给 VirusTotal 的只有它的哈希值（用于识别文件的代码），除非您决定上传文件。任何方法都无法发现所有威胁：如果您不信任某个文件，即使结果显示安全，也请不要打开。',
  },
  soltar: {
    titulo: '将文件拖到这里',
    o: '或',
    elegir: '选择文件',
    limite: (mb) => `一个文件，最大 ${mb} MB。`,
    suelte: '松开鼠标即可检查文件',
  },
  leyendo: '正在计算文件的哈希值…',
  errores: {
    noEsArchivo: '这不是文件。请选择文件，而不是文件夹。',
    vacio: '文件是空的：没有可检查的内容。',
    grande: (mb) => `文件超过 ${mb} MB，这里最多只能检查 ${mb} MB。`,
    ilegible: '无法读取该文件。请确认文件存在，并且您有权限打开它。',
    cancelado: '检查已取消。',
    varios: '请只拖入一个文件。',
  },
  archivo: {
    titulo: '文件信息',
    tamano: '大小',
    tipo: '实际类型',
    extension: '扩展名',
    sinExtension: '无扩展名',
    huella: 'SHA-256 哈希值',
    copiarHuella: '复制哈希值',
    ruta: '位置',
    copiarRuta: '复制路径',
    descargado: (sitio) => `从互联网下载，来源：${sitio}。`,
    descargadoSinSitio: '从互联网下载。',
  },
  tipos: {
    pe: 'Windows 程序',
    elf: 'Linux 程序',
    macho: 'macOS 程序',
    zip: 'ZIP 压缩文件',
    office: 'Office 文档',
    ole: '旧版 Office 文档或安装程序',
    pdf: 'PDF 文档',
    script: '脚本（文本命令）',
    lnk: 'Windows 快捷方式',
    rar: 'RAR 压缩文件',
    '7z': '7z 压缩文件',
    gzip: 'gzip 压缩文件',
    imagen: '图片',
    texto: '文本',
    desconocido: '无法识别',
  },
  veredicto: {
    titulos: {
      limpio: '安全',
      sospechoso: '可疑',
      malicioso: '恶意',
      desconocido: '未知',
    },
    resumen: {
      limpio: '未发现任何危险内容。',
      sospechoso: '有理由提高警惕。打开前请查看详细信息。',
      malicioso: '很可能有害。请不要打开。',
      desconocido: '数据不足，无法判断。',
    },
    comprobando: '正在检查…',
    porQue: '原因',
    tipoAmenaza: '威胁类型',
  },
  motivos: {
    antivirusAmenaza: (motor, nombre) => `${motor} 将其检测为 ${nombre}。`,
    antivirusAmenazaSinNombre: (motor) => `${motor} 检测到威胁。`,
    antivirusLimpio: (motor) => `${motor} 未发现威胁。`,
    vtMuchos: (n, total) => `VirusTotal 的 ${total} 款杀毒软件中有 ${n} 款检测到它。`,
    vtPocos: (n, total) => `VirusTotal 的 ${total} 款杀毒软件中只有 ${n} 款检测到它。`,
    vtSospechoso: (n, total) => `VirusTotal 的 ${total} 款杀毒软件中有 ${n} 款认为它可疑。`,
    vtLimpio: (total) => `VirusTotal 的 ${total} 款杀毒软件都没有检测到它。`,
    vtDesconocido: 'VirusTotal 没有这个文件的记录：还没有人分析过它。',
    senalAlta: (n) =>
      n === 1 ? '它有一个欺骗迹象（请查看“迹象”）。' : `它有 ${n} 个欺骗迹象（请查看“迹象”）。`,
    firmado: (nombre) => `它带有 ${nombre} 的数字签名。`,
    firmadoSinNombre: '它带有数字签名。',
    posibleFalsoPositivo: '检测结果很少，或者是带签名的程序：可能是误报。请在 VirusTotal 上确认。',
    sinComprobar: '无法用任何杀毒软件进行检查。',
  },
  motores: { defender: 'Microsoft Defender', clamav: 'ClamAV' },
  categorias: {
    ransomware: { nombre: '勒索软件', texto: '加密您的文件，并索要钱财才肯还原。' },
    trojan: { nombre: '木马', texto: '伪装成有用的东西混进来，暗中搞破坏。' },
    backdoor: { nombre: '后门', texto: '让别人能够远程控制您的电脑。' },
    spyware: { nombre: '间谍软件或窃密程序', texto: '窃取密码、银行信息或其他资料。' },
    worm: { nombre: '蠕虫', texto: '通过网络或电子邮件把自己复制到其他电脑。' },
    virus: { nombre: '病毒', texto: '附着在其他文件上进行传播。' },
    miner: { nombre: '挖矿程序', texto: '利用您的电脑挖掘加密货币：让电脑变慢，还费电。' },
    downloader: { nombre: '下载器', texto: '下载并安装其他有害程序。' },
    exploit: { nombre: '漏洞利用程序', texto: '利用某个程序的缺陷侵入电脑。' },
    hacktool: {
      nombre: '黑客工具',
      texto: '用于攻击或监视电脑。管理员有时也会使用，但您应当知情。',
    },
    adware: { nombre: '广告软件', texto: '让电脑或浏览器里充满广告。' },
    pua: {
      nombre: '潜在有害程序（PUA）',
      texto: '它不是病毒，但会做一些您可能不希望的事：工具栏、广告或附带安装的其他程序。',
    },
    phishing: { nombre: '网络钓鱼', texto: '冒充银行或知名服务来窃取您的信息。' },
    test: { nombre: '测试文件', texto: '一个无害的文件，用来确认杀毒软件是否正常工作。' },
    packed: {
      nombre: '加壳文件',
      texto: '经过压缩或保护以隐藏内容。很多正规程序也这样做：这是常见的误报。',
    },
    other: { nombre: '其他', texto: '一种无法简单解释的威胁。' },
  },
  contadores: {
    titulo: 'VirusTotal 结果',
    malicioso: '恶意',
    sospechoso: '可疑',
    inofensivo: '无害',
    sinDetectar: '未检出',
    deTotal: (total) => `共 ${total} 款杀毒软件`,
  },
  antivirus: {
    titulo: '您电脑上的杀毒软件',
    revisando: (motor) => `${motor} 正在检查文件…`,
    limpio: (motor) => `${motor} 未发现威胁。`,
    amenaza: (motor) => `${motor} 发现：`,
    sinNombre: '一个未命名的威胁',
    desactivado: (motor) => `${motor} 已关闭，或已被其他杀毒软件取代。请用那款杀毒软件检查文件。`,
    noHayDefender: '在这台电脑上未找到 Microsoft Defender。',
    noInstalado: '尚未安装 ClamAV。您可以在终端中使用以下任一命令自行安装：',
    error: (codigo) => `杀毒软件因错误而结束（代码 ${codigo}）。`,
    cambiado: '文件在检查后发生了变化。请重新检查。',
    caducado: '本次检查已失效。请重新选择文件。',
    cancelado: '扫描已取消。',
    repetir: '重新扫描',
    nota: '只读取它的结果：不会更改杀毒软件的任何设置，也不会移动文件。',
  },
  vt: {
    titulo: 'VirusTotal',
    explicacion:
      'VirusTotal 使用约 70 款杀毒软件检查文件。有了您的免费密钥，WolfCore Dev 就能向它查询哈希值，并在这里显示结果。',
    sinClave: '没有密钥时，您可以在 VirusTotal 网站上查看结果。',
    clave: 'VirusTotal API 密钥',
    claveMarcador: '在此粘贴您的密钥',
    guardarClave: '保存密钥',
    conseguirClave: '获取免费密钥',
    claveGuardada: (final) => `密钥已保存（尾号 ${final}）。`,
    quitarClave: '删除密钥',
    claveFormato: '这看起来不像 VirusTotal 密钥：密钥由字母和数字组成，不含空格。',
    sinCifrado: '这台电脑无法加密保存密钥，因此密钥未被保存。',
    claveNota:
      '密钥会加密保存在这台电脑上，只发送给 virustotal.com。免费方案每分钟可查询 4 次，每天 500 次。',
    consultando: '正在查询 VirusTotal…',
    consultar: '重新查询',
    ver: '在 VirusTotal 上查看',
    desconocido: 'VirusTotal 没有这个文件的记录。您可以上传它进行分析。',
    fallos: {
      sinClave: '请保存您的 VirusTotal 密钥，以便在这里查询。',
      claveInvalida: 'VirusTotal 不接受该密钥。请检查密钥或粘贴另一个。',
      cuota: 'VirusTotal 的配额已用完（免费方案：每分钟 4 次，每天 500 次）。请等待一分钟后重试。',
      sinRed: '无法连接到 VirusTotal。请检查您的网络连接。',
      plazo: 'VirusTotal 响应时间过长。请重试。',
      respuestaRara: 'VirusTotal 返回了意外的结果。请稍后再试。',
      cancelado: '查询已取消。',
      caducado: '本次检查已失效。请重新选择文件。',
    },
    detalle: {
      etiqueta: '威胁名称',
      familias: '家族',
      nombre: '已知名称',
      tipo: 'VirusTotal 判定的类型',
      primeraVez: '首次发现',
      ultimo: '最近一次分析',
      reputacion: '信誉',
      firma: '数字签名',
      sinFirma: '没有数字签名',
      motores: (n) => `检测到它的杀毒软件（${n}）`,
      sinDetecciones: '没有杀毒软件检测到它。',
      sospechoso: '可疑',
      sinNombre: '无名称',
    },
    firmaNota: '数字签名信息来自 VirusTotal；WolfCore Dev 不会在您的电脑上验证它。',
  },
  subir: {
    boton: '上传到 VirusTotal',
    confirmarTitulo: '要将文件上传到 VirusTotal 吗？',
    confirmarTexto:
      '您上传的内容会保存在 VirusTotal，其客户（安全公司和研究人员）可以下载。请不要上传含有个人信息、密码或任何私密内容的文档。',
    confirmar: '上传',
    subiendo: '正在上传文件…',
    enCola: '正在 VirusTotal 队列中等待…',
    analizando: 'VirusTotal 正在分析…',
    esperar: '停止等待',
    tarda: 'VirusTotal 仍在分析中。请几分钟后再查询。',
    fallos: {
      sinConfirmar: '未上传任何内容：需要您的确认。',
      grande: '文件太大，无法上传到 VirusTotal。',
      cambiado: '文件在检查后发生了变化：未上传。请重新检查。',
      ilegible: '无法读取要上传的文件。',
    },
  },
  senales: {
    titulo: '迹象',
    nota: 'WolfCore Dev 自行查看的一些简单线索。它们不是最终结论，只是帮助您做决定。',
    ninguna: '未发现异常迹象。',
    niveles: { alta: '重要', media: '请留意', info: '仅供参考' },
    textos: {
      dobleExtension: (dato) =>
        `文件名有两个扩展名（${dato}）：看起来像文档，打开时却是程序。这是常见的伎俩。`,
      caracterRtl: '文件名中含有一个看不见的字符，它会颠倒文字顺序，以隐藏真正的扩展名。',
      ejecutableDisfrazado: (dato) =>
        dato
          ? `它的内容实际上是程序，但扩展名（.${dato}）却显示为其他类型。`
          : '它的内容实际上是程序，但没有程序的扩展名。',
      scriptDescargado: (dato) =>
        `这是从互联网下载的脚本${dato ? ` (${dato})` : ''}。打开它会在您的电脑上执行命令。`,
      ejecutableDescargado: (dato) =>
        `这是从互联网下载的程序${dato ? ` (${dato})` : ''}。只有在您信任该网站时才打开。`,
      macrosOffice: '它含有宏：文档内的小程序。如果您事先并不知道会有宏，请不要启用。',
      pdfActivo: (dato) => `该 PDF 可以执行操作，或内部附带文件（${dato}）。`,
      extensionRiesgo: (dato) => `.${dato} 文件在打开时可以执行命令。`,
    },
  },
  acciones: {
    titulo: '该怎么办',
    papelera: '移到回收站',
    abrirCarpeta: '打开文件夹',
    otro: '检查另一个文件',
    confirmarTitulo: '要将文件移到回收站吗？',
    confirmarTexto: (nombre) => `“${nombre}”将移到系统回收站。如果操作有误，您可以从那里恢复。`,
    confirmar: '移到回收站',
    enPapelera: '文件已在回收站中。',
    fallos: {
      sinConfirmar: '未移动任何内容：需要您的确认。',
      caducado: '本次检查已失效。请重新选择文件。',
      cambiado: '文件在检查后发生了变化：未移动。请重新检查。',
      sinPapelera: '无法移到回收站（例如文件位于 U 盘或网络驱动器上）。未删除任何内容。',
    },
    nunca: 'WolfCore Dev 绝不会擅自打开、运行或删除文件。',
  },
};

export const textosRevisarArchivo = {
  es,
  en,
  fr,
  pt,
  de,
  hi,
  id,
  it,
  ja,
  ko,
  nl,
  pl,
  ru,
  tr,
  uk,
  zh,
};

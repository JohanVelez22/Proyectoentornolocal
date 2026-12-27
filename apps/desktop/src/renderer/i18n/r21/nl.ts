import type { TextosR21 } from './es';

export const r21Nl: TextosR21 = {
  terminal: {
    lista: {
      nombre: 'Terminal opnemen',
      descripcion:
        'Neem op wat u in een console op deze computer doet, bewaar het en deel het met een asciinema-link.',
    },
    claves: 'opnemen console handleiding demonstratie link delen video',
    pestanas: {
      grabar: 'Opnemen',
      mias: 'Mijn opnamen',
      reproductor: 'Speler',
      cuenta: 'Account',
    },
    consola: 'Console',
    titulo: 'Titel (optioneel)',
    tituloEjemplo: 'Laravel stap voor stap installeren',
    donde: 'Openen in',
    lugares: { inicio: 'Mijn map', proyecto: 'Een project', otra: 'Een andere map' },
    elegirCarpeta: 'Map kiezen…',
    faltaConsola: 'Kies een console.',
    faltaProyecto: 'Kies een project.',
    faltaCarpeta: 'Kies een map.',
    faltaNombre: 'Typ een naam.',
    aviso:
      'Alles wat in de console verschijnt wordt opgenomen, ook sleutels die worden getoond. Het blijft op deze computer: het wordt alleen gepubliceerd als u op ‘Uploaden naar asciinema’ klikt.',
    empezar: 'Openen en opnemen',
    abriendo: 'Console openen…',
    grabandoAyuda:
      'Typ uw opdrachten. Met ‘Stoppen en opslaan’, of door exit te typen, wordt de opname vanzelf opgeslagen.',
    detener: 'Stoppen en opslaan',
    guardando: 'Opname opslaan…',
    guardada: 'Opname opgeslagen',
    vacia: 'Er is niets opgeslagen: de console toonde geen tekst.',
    reintentar: 'Opnieuw proberen',
    otra: 'Nieuwe opname',
    importar: '.cast importeren',
    abrirCarpeta: 'Map openen',
    sinGrabaciones: 'Nog geen opnamen. Wat u bij ‘Opnemen’ maakt, verschijnt hier.',
    origenes: { local: 'Deze computer', remota: 'Server', importada: 'Geïmporteerd' },
    exportar: 'Kopie opslaan',
    renombrar: 'Naam wijzigen',
    borrar: 'Verwijderen',
    borrarTitulo: 'Deze opname verwijderen?',
    borrarTexto: (n) =>
      `‘${n}’ wordt van deze computer verwijderd. Als u de opname naar asciinema hebt geüpload, blijft ze daar gepubliceerd.`,
    pegarTexto: (n) =>
      `U gaat ${n} regels plakken. Elk regeleinde kan een opdracht uitvoeren op deze computer.`,
    guardarEnMias: 'Opslaan in Mijn opnamen',
    cuentaTexto:
      'U kunt zonder account opnemen en opslaan. Koppel er een als u links wilt publiceren die niet verlopen en ze bij asciinema wilt beheren.',
    cuentaPasos: [
      'Klik op ‘Koppelen aan mijn account’: asciinema opent in uw browser.',
      'Meld u aan met uw e-mail; asciinema stuurt u een link, zonder wachtwoord.',
      'Kom hier terug: wat u vanaf deze computer uploadt, komt in uw account.',
    ],
    cuentaNota:
      'WolfCore Dev ziet uw e-mail en sessie niet: het bewaart alleen de identificatie van deze computer, versleuteld. Ontkoppelen doet u in de instellingen van uw asciinema-account.',
  },
  voz: {
    lista: {
      nombre: 'Spraakrecorder',
      descripcion:
        'Neem uw stem op of open een audiobestand, knip het bij, haal ruis weg, stel de klank af en sla het op. Alles op deze computer.',
    },
    claves: 'opnemen stem audio microfoon equalizer knippen ruis notitie podcast voice-over',
    nombreInicial: 'Mijn opname',
    grabar: 'Opnemen',
    detener: 'Stoppen',
    pausar: 'Pauzeren',
    seguir: 'Doorgaan',
    abrir: 'Audio openen',
    microfono: 'Microfoon',
    microfonoSistema: 'Die van het systeem',
    limpiarAlGrabar: 'Echo en ruis verminderen tijdens het opnemen',
    nivel: 'Microfoonniveau',
    ayuda: 'Tot 20 minuten. U kunt hier ook een audiobestand neerzetten.',
    grabandoAyuda:
      'Spreek met de balk in het groen. Wordt hij rood, ga dan iets verder van de microfoon af.',
    sinPermiso:
      'Het systeem staat het gebruik van de microfoon niet toe. Zet dit aan in de privacy-instellingen van de computer en probeer het opnieuw.',
    sinMicrofono: 'Geen microfoon gevonden. Sluit er een aan en probeer het opnieuw.',
    falloMicrofono:
      'De microfoon kon niet worden geopend. Controleer of een ander programma hem gebruikt.',
    falloAudio: 'Dit bestand is geen audio die kan worden geopend.',
    archivoGrande: 'Het bestand is groter dan 200 MB.',
    abriendo: 'Audio openen…',
    limpiando: 'Ruis verwijderen…',
    sinRuido: 'Er is geen achtergrondruis gevonden om te verwijderen.',
    onda: 'Golfvorm van de audio',
    seleccion: 'Geselecteerd deel',
    elegido: (a, b) => `Geselecteerd van ${a} tot ${b}`,
    comoElegir: 'Sleep over de golfvorm om een deel te selecteren.',
    sinSeleccion: 'Selecteer eerst een deel van de golfvorm.',
    mientrasGraba: 'Stop eerst de opname.',
    escuchar: 'Beluisteren',
    parar: 'Stoppen',
    recortar: 'Alleen dit houden',
    quitar: 'Dit weghalen',
    silenciar: 'Dempen',
    fundidoEntrada: 'Invloeien',
    fundidoSalida: 'Uitvloeien',
    quitarRuido: 'Achtergrondruis weghalen',
    normalizar: 'Volume aanpassen',
    deshacer: 'Ongedaan maken',
    rehacer: 'Opnieuw',
    nadaQueDeshacer: 'Er zijn geen wijzigingen om ongedaan te maken.',
    nadaQueRehacer: 'Er zijn geen wijzigingen om opnieuw uit te voeren.',
    descartar: 'Weggooien',
    descartarTitulo: 'Deze audio weggooien?',
    descartarTexto: 'Wat u niet hebt opgeslagen gaat verloren.',
    ecualizador: 'Equalizer',
    ecualizadorAyuda: 'Verstel hem tijdens het luisteren: wat u hoort, wordt opgeslagen.',
    preajuste: 'Stijl',
    propio: 'Aangepast',
    preajustes: {
      natural: 'Natuurlijk',
      clara: 'Heldere stem',
      podcast: 'Podcast',
      radio: 'Radio',
      calida: 'Warm',
      telefono: 'Telefoon',
    },
    bandas: ['Bas', 'Body', 'Midden', 'Presentie', 'Helderheid', 'Lucht'],
    cortarGraves: 'Bonken en gebrom weghalen',
    nivelar: 'Gelijkmatige stem',
    volumen: 'Volume',
    nombre: 'Bestandsnaam',
    formato: 'Formaat',
    formatoWav: 'WAV: zonder verlies, goed om verder te bewerken. Ongeveer 6 MB per minuut.',
    formatoOgg: 'OGG (Opus): ongeveer acht keer kleiner, handig om via chat te sturen.',
    guardar: 'Opslaan…',
    guardado: (ruta) => `Opgeslagen in ${ruta}`,
  },
  acciones: {
    pinTitulo: 'Voer uw pincode in',
    pinTexto: 'Om een actie op afstand aan te zetten is uw pincode nodig, ook hier.',
    pinCampo: 'Pincode',
    activar: 'Aanzetten',
  },
  nube: {
    asistente: {
      nubeComo: 'Hoe uploaden',
      nubeDirecta: 'Rechtstreeks',
      nubeDirectaAyuda:
        'WolfCore Dev uploadt elke back-up met uw account naar uw cloud, zonder iets anders te installeren.',
      nubeApp: 'Met de app',
      nubeAppAyuda:
        'WolfCore Dev zet elke back-up in de map die de app van de dienst met de cloud synchroniseert.',
      nubeAppEncontrada: (s: string): string => `${s}-app gevonden`,
      nubeAppFalta: (s: string): string =>
        `De ${s}-app is niet gevonden op deze computer. Download hem van de officiële pagina, log in en zoek opnieuw, of kies de map.`,
      nubeAppDescargar: (s: string): string => `${s} downloaden`,
      nubeAppBuscar: 'Opnieuw zoeken',
      nubeAppElegir: 'Map kiezen…',
      nube: 'Uploaden naar de cloud',
      nubeOpcionAyuda:
        'Google Drive, OneDrive, Dropbox, MEGA, pCloud of Box: rechtstreeks met uw account of via hun desktopapp.',
      nubeServicio: 'Dienst',
      nubeCarpeta: 'Map in de cloud',
      nubePrograma:
        'Rechtstreeks naar de cloud uploaden vraagt rclone, een gratis opensourceprogramma (ongeveer 30 MB). Het wordt van de officiële pagina gedownload en de vingerafdruk wordt vóór gebruik gecontroleerd.',
      nubeProgramaAlterado:
        'Het programma rclone is sinds het downloaden gewijzigd en wordt niet gebruikt. Download het opnieuw.',
      nubeInstalar: 'rclone downloaden',
      nubeReinstalar: 'Opnieuw downloaden',
      nubeCuentaLista: (s: string): string => `${s}-account verbonden`,
      nubeDesconectar: 'Ontkoppelen',
      nubeCorreo: 'E-mail van het account',
      nubeClave: 'Wachtwoord',
      nubeAyudaClave:
        'Het wordt vóór het opslaan gecontroleerd en door het systeem versleuteld. Een MEGA-account met verificatie in twee stappen kan zo niet worden verbonden.',
      nubeAyudaNavegador: (s: string): string =>
        `${s} opent in uw browser om in te loggen en toegang te geven. WolfCore Dev ziet uw wachtwoord nooit; de sessie blijft versleuteld op deze computer.`,
      nubeConectar: (s: string): string => `${s} verbinden`,
      nubeCancelar: 'Annuleren',
      nubeEsperando: 'Rond het inloggen in de browser af; dit venster gaat daarna vanzelf verder.',
      nubeFaltaClave: 'Vul het e-mailadres en het wachtwoord in.',
      nubeConectada: (s: string): string => `${s} verbonden.`,
      nubeNota:
        'MediaFire en TeleDrive kunnen niet worden gebruikt: ze hebben geen verbinding die rclone ondersteunt.',
      ningunaDetectada:
        'OneDrive, Google Drive of Dropbox niet gevonden op deze computer. Kies „Cloud met uw account”, een andere map of S3-opslag.',
    },
    descripcion:
      'Back-ups van uw projecten, WolfCore Dev-databases en instellingen in een gesynchroniseerde map, rechtstreeks in uw cloud (Google Drive, OneDrive, Dropbox, MEGA, pCloud of Box) of in S3-compatibele opslag. Nooit met .env, sleutels of node_modules.',
  },
  portapapeles: {
    lista: {
      nombre: 'Klembord',
      descripcion:
        'Geschiedenis van wat u kopieert (tekst en afbeeldingen) om het opnieuw te plakken met een sneltoets, op Windows, Linux en macOS.',
    },
    nombre: 'Klembord',
    cerrar: 'Sluiten',
    contador: (n: number): string => `${n} van 15`,
    inactivo: 'De geschiedenis staat uit. Zet hem aan via Gereedschap › Klembord.',
    vacio: 'Nog niets. Kopieer een tekst of afbeelding en die verschijnt hier.',
    imagen: (a: number, b: number): string => `Afbeelding ${a} × ${b}`,
    eliminar: 'Verwijderen',
    arrastrar: 'Sleep om de volgorde te wijzigen (in het venstertje ook Alt+↑ en Alt+↓)',
    pie: (p: string): string =>
      `Kies met de pijltjes en Enter: het wordt gekopieerd en u plakt met ${p}.`,
    activar: 'Bewaar wat ik kopieer',
    activarAyuda: (n: number, a: string): string =>
      `Bewaart de laatste ${n} teksten en afbeeldingen die u in elk programma kopieert. Open met ${a} en kies er een om opnieuw te plakken.`,
    atajoOcupado: (a: string): string =>
      `Een ander programma gebruikt ${a} al: open de geschiedenis met de knop hier.`,
    noPersistente:
      'Systeemversleuteling is niet beschikbaar: de geschiedenis wordt gewist als WolfCore Dev sluit.',
    privacidad:
      'Wordt versleuteld op deze computer bewaard en verlaat hem nooit. Wat een wachtwoordbeheerder als verborgen markeert, wordt nooit bewaard.',
    abrirVentana: 'Klein venster openen',
    copiar: 'Kopiëren',
    copiado: (p: string): string => `Gekopieerd. Plak met ${p}.`,
    vaciar: 'Alles wissen',
    vaciarTitulo: 'Geschiedenis wissen?',
    vaciarTexto:
      'De hele bewaarde geschiedenis wordt gewist. Wat nu gekopieerd is, blijft op het klembord.',
    caracteres: (n: number): string => `${n} tekens`,
  },
  certificadosVista: {
    descripcion:
      'Het https://-slotje van uw projecten: wat het is, waarvoor het dient en waar het vertrouwd wordt.',
    queEsTitulo: 'Wat is het?',
    queEs:
      'Met HTTPS aan maakt WolfCore Dev op deze computer een eigen certificaatautoriteit en ondertekent daarmee het certificaat van elk project, bijvoorbeeld winkel.test. De browser toont het slotje alleen als hij die autoriteit vertrouwt.',
    porQueTitulo: 'Waarvoor dient het?',
    porQue:
      'Zonder dat vertrouwen ziet u “Uw verbinding is niet privé” en werkt niet meer wat HTTPS vereist: inloggen met Google, veilige cookies, camera, meldingen of testbetalingen.',
    seguroTitulo: 'Is het veilig?',
    seguro:
      'Ja. De autoriteit bestaat alleen op deze computer, de privésleutel verlaat die nooit en ze ondertekent alleen lokale domeinen. U kunt haar altijd verwijderen in Instellingen.',
    dondeTitulo: 'Waar wordt ze vertrouwd?',
    donde:
      'Het systeem (en daarmee Chrome en Edge) vertrouwt haar bij het aanmaken. Firefox, Node.js en Python hebben een eigen lijst: zet ze hier alleen aan als uw projecten ze gebruiken.',
    falta:
      'Het slotje werkt nog niet: het systeem moet de autoriteit van WolfCore Dev nog vertrouwen. Bij het inschakelen vraagt het systeem om bevestiging.',
    activar: 'Certificaat inschakelen',
    listo: 'De autoriteit is aangemaakt en het systeem vertrouwt haar.',
    revisar: 'Controleren met de Doctor',
  },
  letsEncrypt: {
    titulo: 'Certificaat voor een eigen domein (Let’s Encrypt)',
    descripcion:
      'Als u een internetdomein hebt, haal hier een echt wildcard-certificaat *.uwdomein van Let’s Encrypt — geldig in elke browser, via de handmatige weg (zonder de sleutels van uw DNS-provider te geven).',
    queEs:
      'De lokale autoriteit hierboven is voor .test-domeinen op deze computer. Een echt internetdomein heeft een certificaat van een openbare autoriteit zoals Let’s Encrypt nodig.',
    comodinNota:
      'Er wordt een wildcard *.uwdomein (en uwdomein zelf) aangevraagd, zodat één certificaat al uw subdomeinen dekt.',
    pruebas: 'Testomgeving (de eerste keer aanbevolen)',
    pruebasNota:
      'De testomgeving van Let’s Encrypt heeft geen limieten, maar browsers vertrouwen de certificaten niet. Gebruik die om te oefenen en zet die uit voor het definitieve certificaat.',
    dominio: 'Uw domein',
    pedir: 'Certificaat aanvragen',
    aceptoTerminos: 'Ik accepteer de voorwaarden van Let’s Encrypt',
    verTerminos: 'Voorwaarden lezen',
    paso1: 'Stap 1: maak dit record aan in de DNS van uw domein',
    paso1Nota:
      'Open het paneel waar u uw domein beheert en maak het aangegeven TXT-record aan. Het verspreiden kan enkele minuten duren.',
    nombre: 'Naam',
    valor: 'Waarde',
    paso2: 'Stap 2: controleer en geef uit',
    paso2Nota:
      'Zodra het record in uw DNS is aangemaakt, klik zodat Let’s Encrypt het controleert en het certificaat uitgeeft.',
    emitir: 'Controleren en uitgeven',
    emitido: 'Certificaat uitgegeven en op deze computer opgeslagen.',
    guardados: 'Opgeslagen certificaten',
    sinGuardados: 'Nog geen Let’s Encrypt-certificaten.',
    caducado: 'Verlopen',
    renovarPronto: 'Binnenkort vernieuwen',
    vencePronto: (dias: number) =>
      `Verloopt over ${dias} ${dias === 1 ? 'dag' : 'dagen'} — nu vernieuwen`,
    borrarConfirma:
      'De opgeslagen kopie van dit certificaat verwijderen? Dit raakt uw domein noch Let’s Encrypt; het verwijdert alleen de kopie op deze computer.',
    claveNota: 'De privésleutel van het certificaat blijft op deze computer en verlaat die nooit.',
    guiaTitulo: 'Hoe het werkt',
    guia1:
      'U hebt een eigen internetdomein nodig (bijvoorbeeld mijndomein.com) en toegang tot het paneel waar de DNS wordt beheerd.',
    guia2:
      'WolfCore Dev vraagt het certificaat aan bij Let’s Encrypt en toont u een TXT-record «_acme-challenge» dat u in uw DNS aanmaakt; zo controleert Let’s Encrypt dat het domein van u is.',
    guia3:
      'Na de controle geeft het een wildcard-certificaat *.uwdomein uit dat in elke browser geldig is, en waarschuwt u vóór het verloopt om te vernieuwen.',
    caducaEn: (dias: number) => `Verloopt over ${dias} ${dias === 1 ? 'dag' : 'dagen'}`,
  },
  doctorAyuda: {
    antivirusAbrir: 'Uitsluitingen openen',
    antivirusNota:
      'WolfCore Dev heeft geen eigen antivirus en heeft die niet nodig: het gaat om die van uw computer (op Windows Microsoft Defender). De WolfCore Dev-map uitsluiten laat PHP en databases sneller starten.',
    antivirusPasos: 'Klik in het geopende venster op “Een uitsluiting toevoegen” › “Map” en kies:',
    antivirusCarpeta: 'Map kopiëren',
    recomprobar: 'Opnieuw controleren',
  },
  reglasEditor: {
    suyas: 'Door u aangepast',
    titulo: 'Inhoud van het bestand',
    ayuda:
      'Schrijf hier wat de AI over dit project moet weten. Bij het opslaan ziet u wat er verandert en blijft er een kopie van het vorige bewaard.',
    ejemplo: 'Het bestand bestaat nog niet: klik op “Projectblad toevoegen” of schrijf uw regels.',
    avisoSuyas:
      'U hebt de regels van WolfCore Dev gewijzigd. Na het opslaan zijn ze van u en werkt WolfCore Dev ze niet meer bij.',
    ficha: 'Projectblad toevoegen',
    descartar: 'Wijzigingen verwerpen',
    releer: 'Opnieuw lezen',
  },
  habilidades: {
    pestana: 'Vaardigheden',
    intro:
      'Richtlijnen die de AI volgt afhankelijk van uw vraag, zodat ze met methode antwoordt en niets verzint. De Chat gebruikt ze.',
    nueva: 'Nieuwe vaardigheid',
    importar: 'SKILL.md importeren',
    descubrir: 'Ontdekken op GitHub',
    siempre: 'Altijd gebruiken',
    incluida: 'Inbegrepen',
    nombre: 'Naam',
    cuando: 'Wanneer gebruiken',
    instrucciones: 'Instructies',
    copiar: 'Kopiëren en bewerken',
    borrarTitulo: 'Deze vaardigheid verwijderen?',
    importada: 'Controleer de tekst voor het opslaan: de AI volgt die letterlijk.',
    contexto: 'Gedeelde context',
    contextoAyuda:
      'Wat de AI altijd moet weten. Chat en Zen-Pas lezen het. Bij een cloudmodel gaat het naar die aanbieder: schrijf geen sleutels.',
    contextoEjemplo:
      'Ik werk met Laravel en MySQL. Ik heb liever korte antwoorden met voorbeelden.',
    guardado: 'Opgeslagen.',
    conectar: 'MCP-tools',
    conectarAyuda:
      'Verbind Claude Code, Codex, Cursor en andere met uw projecten en diensten in WolfCore Dev.',
    conectarBoton: 'Verbindingen bekijken',
    editarTitulo: 'Vaardigheid bewerken',
    incluidas: {
      'wc-sin-inventar': { nombre: 'Niets verzinnen', descripcion: 'In alle antwoorden.' },
      'wc-programar': {
        nombre: 'Programmeren',
        descripcion: 'Code, scripts en webpagina’s schrijven of wijzigen.',
      },
      'wc-depurar': {
        nombre: 'Fouten vinden',
        descripcion: 'Foutmeldingen en dingen die niet werken.',
      },
      'wc-sql': { nombre: 'Databases', descripcion: 'SQL-query’s, tabellen en datamodellen.' },
      'wc-redactar': {
        nombre: 'Schrijven en corrigeren',
        descripcion: 'E-mails, brieven, rapporten en tekstcorrectie.',
      },
      'wc-explicar': {
        nombre: 'Eenvoudig uitleggen',
        descripcion: 'Een onderwerp vanaf nul begrijpen.',
      },
    },
  },
  extensiones: {
    plugins: 'Plug-ins',
    pluginsAyuda:
      'Ze bundelen vaardigheden en hooks in de indeling van Claude Code. Voor het installeren ziet u alles wat erin zit.',
    pluginsVacio: 'Nog geen plug-ins.',
    deCarpeta: 'Map openen',
    deGithub: 'Van GitHub',
    repoAyuda:
      'Er wordt een kopie gedownload om te bekijken. Er wordt niets geïnstalleerd of uitgevoerd tot u beslist.',
    elegirUno: 'Deze repository bevat meerdere plug-ins. Kies er een.',
    verContenido: 'Inhoud bekijken',
    trae: (h: number, g: number): string => `Vaardigheden: ${h} · Hooks: ${g}`,
    noSirve: 'Niet ondersteund',
    mcp: (x: string): string =>
      `Geeft MCP-servers op (${x}). Die gebruikt u vanuit Claude Code of een andere agent, niet hier.`,
    instalado: 'Plug-in geïnstalleerd.',
    instaladoHooks: 'Plug-in geïnstalleerd. De hooks wachten op uw toestemming.',
    alterado: 'Bestanden gewijzigd: gestopt',
    quitarPlugin: 'Deze plug-in verwijderen?',
    quitarHook: 'Deze hook verwijderen?',
    hooks: 'Hooks',
    hooksAyuda:
      'Programma’s die vanzelf draaien op een moment in de Chat of Bewerken met AI. Elk vraagt uw toestemming en kan op deze computer alles wat u kunt: keur alleen goed wat u begrijpt.',
    hooksVacio: 'Nog geen hooks.',
    encender: 'Hooks toestaan',
    nuevo: 'Hook toevoegen',
    archivo: 'Kies een .js-, .php- of .py-bestand',
    cambioNota:
      'Als de hook het bestand wijzigt, kunt u die wijziging niet meer ongedaan maken in Bewerken met AI.',
    revisar: 'Bekijken en goedkeuren',
    retirar: 'Toestemming intrekken',
    aprobar: 'Goedkeuren',
    aprobarTitulo: 'Dit wordt uitgevoerd',
    aprobarNota:
      'Lees het voordat u goedkeurt. Als het bestand later verandert, stopt het en wordt het u opnieuw gevraagd.',
    ultimaBien: 'De laatste keer ging het goed',
    ultimaMal: (s: string): string => `De laatste keer mislukte het: ${s}`,
    cuando: {
      pregunta: 'Voordat een vraag in de Chat wordt verzonden',
      respuesta: 'Wanneer een antwoord in de Chat klaar is',
      cambio: 'Wanneer u een wijziging van Bewerken met AI accepteert',
    },
    permiso: {
      pendiente: 'Geen toestemming',
      aprobado: 'Goedgekeurd',
      cambio: 'Gewijzigd: bekijken',
      falta: 'Niet gevonden',
    },
  },
  revisionArreglo: {
    conIa: 'Herstellen met AI',
    guia: 'WolfCore Dev herstelt met één klik wat het kent (services, afhankelijkheden, database). Wat in de code zit, stelt de AI voor: ze toont elke wijziging en u beslist.',
  },
  pruebasProyecto: {
    que: 'Zoekt de tests van het project (bestanden en opdrachten die controleren of de code werkt) en voert ze voor u uit.',
    archivosTxt: (n: number): string => (n === 1 ? '1 testbestand' : `${n} testbestanden`),
    vacioTitulo: 'Dit project heeft nog geen tests',
    vacio:
      'Een test is een klein bestand dat controleert of iets werkt. Met tests weet u meteen of een wijziging iets heeft stukgemaakt.',
    faltaComposer:
      'De PHP-afhankelijkheden (Composer) ontbreken: installeer ze om de tests uit te voeren.',
    faltaNode: 'De Node-afhankelijkheden ontbreken: installeer ze om de tests uit te voeren.',
    instalar: 'Afhankelijkheden installeren',
    memoria:
      'Uw gegevens zijn veilig: de tests gebruiken een tijdelijke database in het geheugen, nooit die van het project.',
    bloqueada:
      'Kan niet worden uitgevoerd: de tests zouden de echte database gebruiken en kunnen legen. Wis de configuratiecache (php artisan config:clear) of geef in phpunit.xml een andere database op.',
    crear: 'Voorbeeldtest maken',
    creada: (x: string): string => `Test gemaakt: ${x}. U kunt hem nu uitvoeren.`,
    crearIa: 'Tests maken met AI',
    encargoCrear:
      'Maak automatische tests voor de belangrijkste onderdelen van dit project met het hulpmiddel dat het al gebruikt. Wijzig bestaande code niet, gebruik testgegevens en raak de echte database niet aan.',
    fallaron: 'Mislukte tests',
    corregirIa: 'Herstellen met AI',
    encargoCorregir:
      'Herstel het project zodat deze tests slagen, zonder tests te verwijderen of af te zwakken:',
    verMas: (n: number): string => `en nog ${n}`,
  },
  buscadorServicios: {
    buscar: 'Zoek een service of taal',
    nada: (x: string): string => `Niets komt overeen met “${x}”.`,
  },
  gitTarjeta: {
    guardarSubir: 'Opslaan en pushen',
    guardarSubirAyuda:
      'Bekijk wat er veranderd is, sla het op met een commit en stuur het naar de repository',
    alDia: 'Gelijk met de repository',
    comprobado: (x: string): string => `Gecontroleerd: ${x}`,
    traerAyuda: 'Bekijk wat er in de repository is gekomen en haal het naar deze map',
    unir: {
      abrir: 'Beide samenvoegen…',
      titulo: 'Uw wijzigingen samenvoegen met de repository',
      mirando: 'Controleren of ze samen kunnen…',
      limpia: (a: number, b: number): string =>
        `Ze voegen zichzelf samen: ${a} van hier en ${b} uit de repository. Van geen van beide gaat iets verloren.`,
      sinGuardar:
        'Er zijn niet-opgeslagen wijzigingen op deze computer. Sla ze eerst op met een commit en probeer het opnieuw.',
      choques: (n: number): string =>
        `Beide kanten hebben dezelfde regels gewijzigd in ${n} bestand(en). Kies per bestand wat blijft.`,
      todoMio: 'Alles van mij',
      todoSuyo: 'Alles uit de repository',
      mio: 'Van mij',
      suyo: 'Repository',
      nota: 'U beslist alleen waar het botst: de overige wijzigingen van beide kanten blijven behouden. Als iets mislukt, wordt alles weer zoals het was.',
      faltan: (n: number): string => `Nog te kiezen: ${n}`,
      boton: 'Samenvoegen',
      hecho: 'Wijzigingen samengevoegd. U kunt ze nu naar de repository sturen.',
    },
    ramas: {
      cambiar: 'Wisselen',
      nueva: 'Branch maken',
      ejemplo: 'Naam van de nieuwe branch, bijvoorbeeld payment-fix',
    },
    falsas: {
      boton: 'Dit zijn geen echte sleutels…',
      titulo: 'Weet u zeker dat het geen sleutels zijn?',
      texto: (r: string): string =>
        `Controleer deze bestanden voordat u doorgaat: ${r}. Een echte sleutel is bruikbaar voor iedereen die de repository ziet.`,
      si: 'Gecontroleerd, opnemen',
    },
  },
  desechable: {
    nombre: 'Wegwerpmachine',
    intro:
      'Een volledige Linux in een venster: probeer een installatieprogramma, een script of een verdacht bestand uit. Bij het sluiten wordt alles gewist wat erin gebeurde.',
    pasos: {
      equipo: {
        titulo: 'Computer controleren',
        explicacion:
          'De machine gebruikt de virtualisatie van de processor en heeft minstens 6 GB geheugen nodig.',
        hecho: 'Deze computer voldoet.',
      },
      programa: {
        titulo: 'QEMU installeren',
        explicacion: 'Dit vrije programma laat de machine werken. U installeert het maar één keer.',
        hecho: 'QEMU is geïnstalleerd.',
      },
      imagen: {
        titulo: 'Systeem kiezen',
        explicacion:
          'Het wordt één keer van de officiële site gedownload en gecontroleerd op wijzigingen door anderen.',
      },
      abrir: {
        titulo: 'Openen',
        explicacion:
          'Kies of een van uw mappen binnenin zichtbaar is en of de machine netwerktoegang krijgt.',
      },
    },
    sinKvm:
      'Dit systeem biedt geen KVM, de virtualisatie van Linux. Werk de kernel bij of zet het aan in BIOS/UEFI en controleer opnieuw.',
    sinPermiso:
      'Uw gebruiker mag de virtualisatie nog niet gebruiken. Plak deze opdracht in de terminal, meld u af en weer aan:',
    sinOrden: 'Installeer QEMU via het softwarebeheer van uw distributie en controleer opnieuw.',
    noArm: 'Er is geen image voor de processor van deze computer.',
    verificar: 'Controleren of de image de officiële is…',
    seguir: 'Download hervatten',
    descargada: 'Gedownload',
    borrar: 'Deze image verwijderen? U krijgt de ruimte terug en kunt hem opnieuw downloaden.',
    vacia: 'Zonder een van uw mappen',
    carpetaAyuda:
      'Binnenin verschijnt hij als een alleen-lezen USB-stick: een kopie zonder node_modules, vendor en .git, tot 450 MB.',
    redAyuda:
      'Met het netwerk aan is wat deze computer aanbiedt binnenin te zien op http://10.0.2.2.',
    abierta: 'De machine is geopend in een ander venster. Sluit haar om alles te wissen.',
    mostrar: 'Bestand tonen',
    otros: 'Andere programma’s voor virtuele machines',
    proyecto: 'Openen in een wegwerpmachine',
    incorporada: 'Ingebouwd in PHP',
    memoria: (gb: number): string => `Deze computer heeft ${gb} GB geheugen en er is 6 GB nodig.`,
    descargar: (tam: string): string => `Downloaden (${tam})`,
    sistemas: {
      fedora: 'GNOME-bureaublad met de nieuwste software.',
      ubuntu: 'De bekendste, in de versie met lange ondersteuning.',
      debian: 'Stabiel en sober, met GNOME-bureaublad.',
      arch: 'Alleen console: voor wie Linux al kent.',
    },
    utm: {
      titulo: 'Gebruiken met UTM',
      pasos: [
        'Download de image hier en klik op “Bestand tonen”.',
        'Kies in UTM “Nieuwe virtuele machine maken”, “Virtualiseren” en “Linux”.',
        'Kies bij “Opstart-ISO-image” het gedownloade bestand, met 4 GB geheugen.',
        'Open haar met “Uitvoeren zonder wijzigingen op te slaan” zodat er niets bewaard blijft.',
      ],
    },
  },
  unix: {
    terminalAbierta:
      'Er is een terminal geopend met de opdracht. Typ daar uw wachtwoord en klik na afloop op ‘{boton}’.',
    sinPaquete:
      'Dit systeem heeft geen pakket om het hiervandaan te installeren. Download het van de officiële pagina:',
    noDisponibles: 'Geen officiële versie voor {sistema}: {nombres}.',
    pgIncluido:
      'Het wordt met PostgreSQL meegeleverd. Zit het niet in uw versie, installeer dan een nieuwere via Services › Versies.',
    hosts:
      'Open een terminal, plak deze opdracht en druk op Enter. Er wordt om uw wachtwoord gevraagd.',
    terminalSistema: 'Die van het systeem',
    terminalAyuda:
      'De terminal die ‘Terminal’ in projecten opent, met de PHP en variabelen van elk project.',
    cortafuegos:
      'WolfCore Dev wijzigt de firewall niet. Blokkeert de uwe de verbinding, voer dan deze opdracht uit in een terminal: die opent alleen deze poort.',
    cli: 'Bedien WolfCore Dev vanuit de terminal: wolf status, wolf use php@8.4, wolf share, wolf logs. Werkt alleen als de app open is.',
    fuenteTerm:
      'Terminals wijzigen hun lettertype niet vanzelf. Hier wordt het in VS Code ingesteld door één sleutel van de instellingen te wijzigen. Kies het in uw terminal bij de voorkeuren.',
    descomprimir:
      'Opent ZIP, 7z, RAR, tar.gz (tgz), tar.bz2 en tar.xz. Op Linux is voor 7z en RAR ‘bsdtar’ nodig: het pakket heet libarchive-tools in Debian en Ubuntu, bsdtar in Fedora en libarchive in Arch.',
    ruby: 'Ruby wordt in een eigen map geïnstalleerd, zonder het PATH te wijzigen. Gems met native extensies hebben de buildtools van uw systeem nodig.',
    podmanSin:
      'Podman draait containers in een lichte virtuele machine. Deze computer heeft er nog geen; daarom reageert Podman niet.',
    podmanCrear:
      'De officiële image van de Podman-machine wordt gedownload (ongeveer 1 GB) en één keer aangemaakt.',
    gestor:
      'Het wordt geïnstalleerd met de pakketbeheerder van uw systeem. U ziet eerst de exacte opdracht.',
    hermes:
      'Hermes Agent heeft geen desktop-app en het installatieprogramma is een script zonder gepubliceerde hash: WolfCore Dev voert het niet uit. Volg de officiële handleiding.',
    posh: 'Oh My Posh toont in Bash en Zsh een prompt met kleuren en Git-gegevens. WolfCore Dev downloadt het met gecontroleerde hash en schrijft alleen een gemarkeerd blok in uw opstartbestand, met voorbeeld en kopie.',
    poshPerfil: 'Opstartbestand van uw shell',
    poshFuente:
      'Doet u het liever zelf, voer dan deze opdracht uit in een terminal of download een lettertype van nerdfonts.com. Kies het daarna in de voorkeuren van uw terminal.',
    poshLista: 'Nerd Font-lettertype en Oh My Posh-thema voor Bash en Zsh.',
  },
  codigos: {
    'desechable.no_cumple':
      'Er ontbreekt nog een stap voordat de machine kan openen. Controleer opnieuw via Hulpmiddelen › Wegwerpmachine.',
    'desechable.ocupada':
      'Die machine is geopend of wordt gedownload. Sluit haar of wacht tot het klaar is.',
    'desechable.sin_espacio':
      'Er is geen ruimte voor de image: {necesarios} GB nodig, {libres} GB vrij.',
    'desechable.carpeta_grande':
      'De map is groter dan {maximo} MB, het maximum van de machine. Kies een kleinere.',
    'desechable.no_abrio': 'De machine kon niet worden geopend. {detalle}',
    'extensiones.no_valido':
      'Die map is geen bruikbare plug-in: geen vaardigheden, hooks of MCP-servers.',
    'extensiones.con_enlaces':
      'De plug-in bevat een koppeling ({ruta}) die buiten de map kan wijzen. Hij is niet geopend.',
    'extensiones.muy_grande':
      'De plug-in is te groot (maximaal {archivos} bestanden en {megas} MB).',
    'extensiones.sin_confirmar': 'Bevestig dit eerst.',
    'extensiones.cambio': 'De inhoud is gewijzigd. Bekijk deze opnieuw voordat u goedkeurt.',
    'extensiones.bloqueado': 'De hook ‘{nombre}’ heeft de vraag gestopt. {detalle}',
    'git.unir_fallo': 'Samenvoegen is mislukt. Het project is ongewijzigd. {detalle}',
    'git.sin_identidad':
      'Geef eerst op wie de commits ondertekent: naam en e-mail in Repository bekijken › Wijzigingen.',
    'git.rama_invalida':
      'Die branchnaam is niet geldig: gebruik letters, cijfers, koppeltekens of /.',
    'git.rama_existe': 'Er is al een branch met die naam.',
    'git.rama_fallo': 'Wisselen van branch is mislukt. {detalle}',
    'pruebas.base_real':
      'De tests zouden de echte database gebruiken en kunnen legen: ze zijn niet uitgevoerd.',
    'copias.nube_sin_programa':
      'rclone, het programma dat naar de cloud uploadt, ontbreekt. Download het via Back-ups › Instellen › Cloud met uw account.',
    'copias.nube_sin_cuenta': 'Verbind eerst uw cloudaccount via Back-ups › Instellen.',
    'copias.nube_sesion':
      'De cloud weigerde de sessie (verlopen, toegang ingetrokken of verkeerd wachtwoord). Verbind het account opnieuw.',
    'copias.nube_sin_espacio':
      'Uw cloud heeft geen ruimte voor de back-up. Maak ruimte vrij of bewaar minder back-ups.',
    'copias.nube_red':
      'Kon de cloud niet bereiken. Controleer de internetverbinding en probeer het opnieuw.',
    'copias.nube_fallo': 'De cloud gaf een fout terug. Probeer het over enkele minuten opnieuw.',
    'copias.nube_sin_respuesta':
      'Het inloggen in de browser is niet binnen 5 minuten voltooid. Druk opnieuw op Verbinden en geef toestemming op de pagina die opent.',
    'ia.bloqueada':
      'De aanbieder heeft het antwoord geblokkeerd met zijn inhoudsfilters. Formuleer het verzoek anders of gebruik een ander model.',
    'escritorio.sin_cliente':
      'Er is geen programma voor Extern bureaublad op deze computer. Installeer op Linux FreeRDP of Remmina; installeer op de Mac ‘Windows App’ uit de App Store. Klik daarna opnieuw op Verbinden.',
    'escritorio.no_abrio':
      'Extern bureaublad sloot meteen: controleer de gebruiker en het wachtwoord, en of die gebruiker zich via Extern bureaublad mag aanmelden.',
    'sftp.nombre_invalido':
      'Die naam is niet geldig op de server: gebruik geen schuine strepen en laat hem niet leeg.',
    'sftp.cancelado': 'De overdracht is geannuleerd.',
    'sftp.no_existe': 'Dat staat niet meer op de server: lees de map opnieuw.',
    'sftp.sin_permiso':
      'Uw gebruiker heeft daar op de server geen toestemming voor. Probeer het in uw persoonlijke map of meld u aan als een andere gebruiker.',
    'sftp.disco_lleno':
      'Er is geen ruimte meer op de schijf: maak ruimte vrij en probeer het opnieuw.',
    'sftp.fallo':
      'De server kon de bewerking niet voltooien. Lees de map opnieuw en probeer het nog eens.',
    'sftp.solo_archivos':
      'Alleen losse bestanden kunnen worden geüpload en gedownload. Comprimeer de map om die in zijn geheel over te zetten.',
    'sftp.ya_existe': 'Er staat al iets met de naam ‘{nombre}’ op de server: kies een andere naam.',
    'sftp.no_reemplazable':
      '‘{nombre}’ is een map op de server en kan niet door een bestand worden vervangen.',
    'sftp.carpeta_no_vacia': 'De map is niet leeg: verwijder eerst wat erin staat.',
    'sftp.no_disponible':
      'Deze server laat zijn bestanden niet via SSH zien (SFTP uitgeschakeld). De terminal blijft werken.',
    'sftp.ocupado': 'Er is al een overdracht bezig: wacht tot die klaar is of annuleer die.',
    'proyectos.destino_no_elegido':
      'Kloon in uw projectmap of in een map die u kiest met “Map kiezen”.',
    'copias.nube_cancelada': 'Inloggen is geannuleerd.',
    'copias.nube_carpeta':
      'De naam van de cloudmap is ongeldig: gebruik letters, cijfers, spaties, punten, streepjes of haakjes.',
    'cast.no_existe': 'Die opname staat niet meer in de map.',
    'cast.no_guardada':
      'De opname kon niet worden opgeslagen. Controleer de vrije ruimte en de rechten van de gegevensmap en klik op ‘Opnieuw proberen’.',
    'telegram.cambio_no_guardado':
      'De wijziging kon niet worden opgeslagen: alles blijft zoals het was. Controleer de ruimte en rechten van de gegevensmap en probeer het opnieuw.',
    'telegram.espera_sin_aviso':
      'De wachttijd van 24 uur moet iemand kunnen waarschuwen: koppel eerst een Telegram- of WhatsApp-chat, of gebruik de herstelcode of de code per e-mail.',
  },
};

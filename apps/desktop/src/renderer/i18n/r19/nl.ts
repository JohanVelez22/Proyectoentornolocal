/** Textos de la ronda de avisos, reloj, chat y GitHub (17 de diciembre). */
import type { TextosR19 } from './es';

export const r19Nl: TextosR19 = {
  avisos: {
    filtrar: 'Meldingen filteren',
    todos: 'Alle',
    error: 'Fouten',
    aviso: 'Waarschuwingen',
    info: 'Informatie',
    sinLeer: 'Ongelezen',
    nada: 'Geen meldingen van dit type.',
  },
  tonos: {
    elegir: 'Toon kiezen',
    fuerte: 'luid',
    probar: 'Beluisteren',
    detener: 'Stoppen',
  },
  hora: {
    formato: 'Tijdnotatie',
    formatoAyuda: 'Hoe tijden in het hele programma worden getoond: 5:00 PM of 17:00.',
    automatico: 'Automatisch',
    doce: '12 uur',
    veinticuatro: '24 uur',
    horas: 'Uren',
    minutos: 'Minuten',
  },
  cercanos: {
    titulo: 'Binnenkort',
    ver: 'Bekijken in Agenda',
    tarde: 'Later herinneren',
    hora: 'Verbergen tot het zover is',
    insistir: 'Vooraf blijven herinneren',
    insistirAyuda:
      'In de twee dagen ervoor verschijnt het bij het openen van het programma en elke vier uur, alleen overdag, tot u reageert of het zover is.',
    evento: 'Aan deze afspraak herinneren',
    eventoAyuda: 'In de twee dagen ervoor en, met een tijd, ook 1 uur en 10 minuten vooraf.',
  },
  bot: {
    reservado:
      'Die informatie is niet toegestaan: ik houd haar voor me uit respect voor de integriteit van het project. Ik leg u graag uit hoe u elk onderdeel van WolfCore Dev gebruikt.',
    esto: 'Dit hebt u genoteerd:',
    nada: 'U hebt op dit moment niets genoteerd.',
    mas: (n: number): string => `en nog ${n}`,
    abrir: 'Openen',
    apagada: 'uit',
    yaTieneAntes:
      'Voordat ik het aanmaak heb ik gekeken wat u al hebt, en er is iets dat er sterk op lijkt:',
    yaTiene: 'U hebt dit al',
    deTodosModos: 'Toch aanmaken',
    yaEnMarcha: 'Is al actief.',
    yaDetenido: 'Is al gestopt.',
    alModelo: 'Dat bedoelde ik niet: naar het model sturen',
  },
  chat: {
    guardarTodos: (n: number): string => `Alle ${n} bestanden opslaan`,
    guardarTodosAyuda:
      'Kies een map: alles wordt met de eigen naam opgeslagen en niets wordt vervangen.',
    guardados: (n: number): string => `${n} bestanden opgeslagen`,
    guardarRespuesta: 'Opslaan als…',
    guardado: 'Opgeslagen',
    formatos: {
      docx: 'Word-document',
      pdf: 'PDF',
      xlsx: 'Excel (de tabellen)',
      html: 'Webpagina (HTML)',
      md: 'Markdown',
    },
  },
  githubFicha: {
    nombre: 'GitHub',
    descripcion:
      "Sterren, gemelde problemen, reacties, wijzigingen, branches en downloads van uw repository's, zonder de site te openen.",
  },
  github: {
    conectar:
      "Verbind uw account om te zien hoe het met uw repository's gaat. Alleen lezen: er wordt niets gepubliceerd zonder uw bevestiging.",
    buscar: "Repository's zoeken",
    seguir: 'Volgen',
    seguirAyuda:
      'Zoek een repository: typ eigenaar/naam, plak het adres of een paar woorden en kies welke u volgt.',
    dejar: 'Niet meer volgen',
    siguiendo: 'Gevolgd',
    perdido: (repo: string): string =>
      `GitHub vindt ${repo} niet meer: mogelijk hernoemd, privé gemaakt of verwijderd.`,
    vacio: "Nog geen repository's. Publiceer een project vanuit Projecten of volg er een.",
    volver: "Alle repository's",
    privado: 'Privé',
    publico: 'Openbaar',
    sugerencias: {
      tema: (x: string): string =>
        `"${x}" is een GitHub-onderwerppagina, geen repository. Dit zijn de populairste van het onderwerp; kies er een om te volgen:`,
      cuenta: (x: string): string =>
        `"${x}" is een GitHub-account, geen repository. Dit zijn de repository's ervan:`,
      busqueda: (x: string): string =>
        `"${x}" is geen repository. Deze komen overeen met de zoekopdracht:`,
      noEncontrado: (x: string): string =>
        `GitHub vindt "${x}" niet: het bestaat niet, is hernoemd of is privé en uw account kan het niet zien. Misschien bedoelde u een van deze:`,
      invalido: 'Dat is geen GitHub-repository.',
      ninguno: 'Er kwam geen repository naar voren.',
      ejemplos:
        'Geldige vormen: vuejs/pinia · https://github.com/vuejs/pinia · git@github.com:vuejs/pinia.git',
      cerrar: 'Sluiten',
      titulo: 'Geen repository',
    },
    visibilidad: {
      titulo: 'Tonen',
      todos: 'Alle',
      publicos: 'Openbaar',
      privados: 'Privé',
      seguidos: 'Gevolgd',
    },
    abrir: 'Openen op GitHub',
    consultado: (cuando: string): string => `Gecontroleerd: ${cuando}`,
    cifras: {
      estrellas: 'Sterren',
      descargas: 'Downloads',
      problemas: 'Open problemen',
      propuestas: 'Open voorstellen',
      copias: 'Kopieën (forks)',
      observadores: 'Volgers',
      visitas: 'Bezoeken (14 dagen)',
    },
    visitantes: (n: number): string => (n === 1 ? '1 persoon' : `${n} verschillende personen`),
    cifraAyuda: {
      estrellas: 'Bekijk wie een ster gaf',
      descargas: 'Bekijk de versies en hun downloads',
      problemas: 'Bekijk de open issues',
      propuestas: 'Bekijk de open pull requests',
      copias: 'Bekijk de forks op GitHub',
      observadores: 'Bekijk wie het volgt op GitHub',
      visitas: 'Bekijk het verkeer op GitHub',
    },
    tipoFiltro: {
      titulo: 'Soort',
      todos: 'Alles',
      problemas: 'Issues',
      propuestas: 'Pull requests',
    },
    buscarRepo: 'Zoeken',
    encontrado: {
      titulo: 'Repository gevonden',
      texto: 'Dit is de repository. Klik op „Volgen” om hem aan uw lijst toe te voegen:',
      resultados: 'Resultaten',
    },
    pestanas: {
      conversaciones: 'Problemen en voorstellen',
      cambios: 'Wijzigingen',
      ramas: 'Branches',
      versiones: 'Versies',
      estrellas: 'Nieuwste sterren',
    },
    filtro: {
      titulo: 'Wat tonen',
      abiertos: 'Open',
      cerrados: 'Gesloten',
      todos: 'Alle',
    },
    tipo: {
      problema: 'Probleem',
      propuesta: 'Voorstel',
    },
    estado: {
      abierto: 'Open',
      cerrado: 'Gesloten',
      fusionado: 'Samengevoegd',
    },
    sinConversaciones: 'Niets hier: niemand heeft zoiets gemeld.',
    sinVersiones: 'Deze repository heeft geen versies gepubliceerd.',
    sinEstrellas: 'Nog niemand gaf een ster, of GitHub toont niet wie.',
    principal: 'Hoofd',
    previa: 'Testversie',
    descargas: (n: string): string => (n === '1' ? '1 download' : `${n} downloads`),
    comentarios: (n: number): string => (n === 1 ? '1 reactie' : `${n} reacties`),
    anteriores: (n: number): string => `Er zijn ${n} eerdere reacties: bekijk ze op GitHub.`,
    sinTexto: 'Geen beschrijving.',
    responder: 'Uw antwoord',
    publicar: 'Antwoord plaatsen',
    confirmar: (repo: string, usuario: string): string =>
      `Het wordt met uw account (${usuario}) op ${repo} geplaatst en is zichtbaar voor iedereen die de repository kan zien.`,
    publicada: 'Antwoord geplaatst',
    bloqueada: 'Deze conversatie is gesloten voor reacties.',
    verTodo: 'Sterren, branches en versies bekijken',
    deOtros: 'Wat anderen op GitHub schrijven wordt ongewijzigd getoond; niets opent vanzelf.',
    archivos: 'Bestanden',
  },
  ia: {
    pensar: 'Langer nadenken',
    pensarSi:
      'Langer nadenken staat aan: het model redeneert voordat het antwoordt en doet er langer over. Klik voor directe antwoorden.',
    pensarNo:
      'Het model antwoordt direct (het snelst). Klik om het langer te laten nadenken over moeilijke vragen.',
    masModelos: 'Meer modellen',
    claveGratis: 'Een gratis sleutel gebruiken…',
    respaldo: (p: string): string =>
      `Het model op deze computer antwoordde omdat ${p} dat niet kon.`,
    suscripcion: (donde: string): string =>
      `Betaalt u al voor Claude, ChatGPT of Gemini? Die abonnementen werken met hun officiële programma’s, in ${donde}. De chat en de assistent gebruiken API-sleutels (er zijn gratis) of een model op deze computer.`,
    supertonic: (i: string): string =>
      `4 stemmen die ${i} spreken. Minder dan de helft van Kokoro en sneller.`,
    geminiGratis:
      'Zeer natuurlijke stemmen, gratis met een sleutel van Google AI Studio, met een daglimiet. In de gratis versie mag Google de teksten gebruiken om zijn producten te verbeteren.',
    lecturaIntro:
      'Standaard worden antwoorden op deze computer voorgelezen. Wilt u een stem van Google Gemini (gratis met uw sleutel), OpenAI of een andere compatibele aanbieder, kies die dan hier. De Telegram-bot blijft antwoorden met de stemmen van deze computer.',
    lecturaSinProveedor:
      'Er is geen aanbieder met stemmen. Voeg Google Gemini (gratis met een AI Studio-sleutel), OpenAI of een compatibele aanbieder met /audio/speech toe.',
    lecturaAgregar:
      'Google Gemini heeft gratis stemmen en OpenAI biedt eigen stemmen (gpt-4o-mini-tts): kies bij ‘Aanbieder toevoegen’ een van beide.',
  },
  raiz: {
    etiqueta: 'Map die in de browser opent',
    misma: 'De projectmap',
    ayuda: 'Wordt automatisch herkend. Wijzig deze alleen als de pagina leeg is of 404 geeft.',
    subio: (carpeta: string): string =>
      `U koos de openbare map van het project. De volledige projectmap wordt gebruikt: ${carpeta}`,
    bajo: (carpeta: string): string =>
      `Het project zit in de gekozen map. Gebruikt wordt: ${carpeta}`,
  },
  permiso: {
    titulo: 'Toestemming voor domeinen',
    dado: 'Windows vraagt er niet meer om',
    falta: 'Windows vraagt er elke keer om',
    dar: 'Niet meer vragen',
    quitar: 'Weer vragen',
    ayuda:
      'Windows vraagt toestemming bij het toevoegen van een domein. Accepteer dit één keer en volgende sites worden zonder vensters gemaakt. Geldt alleen voor lokale domeinen zoals .test.',
    hecho: 'Klaar: volgende sites worden zonder Windows-vensters gemaakt.',
    retirado: 'Windows vraagt weer toestemming bij het toevoegen van een domein.',
    fallo:
      'De toestemming is niet gegeven. Geen probleem: Windows vraagt erom wanneer dat nodig is.',
  },
  abre: {
    reparar: 'Alles repareren',
    repararAyuda:
      'Installeert de ontbrekende versie, zet aan wat het project nodig heeft en start de processen opnieuw.',
    errorComprobar: 'Kan het project niet controleren',
    reparando: 'Bezig met repareren…',
    nadaQueReparar: 'Er was niets te repareren: het project heeft al wat het nodig heeft.',
    informe: {
      titulo: 'Herstelrapport',
      intro: 'Dit vond „Alles repareren” en dit deed het, stap voor stap.',
      hecho: {
        instalar: (x: string) => `${x} ontbrak: het is geïnstalleerd.`,
        configuracion: 'De Nginx-configuratie van uw sites is opnieuw gemaakt.',
        encender: (x: string) => `${x} stond uit: het is gestart.`,
        proceso: (x: string) => `${x} was gestopt: het is opnieuw gestart.`,
      },
      fallo: {
        instalar: (x: string) => `${x} ontbreekt en kon niet worden geïnstalleerd.`,
        configuracion: 'De Nginx-configuratie kon niet opnieuw worden gemaakt.',
        encender: (x: string) => `${x} staat uit en kon niet worden gestart.`,
        proceso: (x: string) => `${x} is gestopt en kon niet worden gestart.`,
      },
      abre: (x: string) => `Resultaat: het project opent nu op ${x}`,
      noAbre: 'Resultaat: iets houdt het openen nog tegen:',
      puertoAjeno:
        'Herstellen sluit geen programma’s buiten WolfCore: sluit het zelf of wijzig de poort in Instellingen.',
      entendido: 'Begrepen',
      copiar: 'Rapport kopiëren',
      copiado: 'Rapport gekopieerd',
    },
    hecho: 'Dit is er gedaan:',
    pasos: {
      instalar: 'Geïnstalleerd',
      configuracion: 'Configuratie opnieuw gemaakt',
      encender: 'Gestart',
      proceso: 'Gestart',
    },
    porReparar: {
      instalar: 'Installeren',
      encender: 'Starten',
      iniciar: 'Starten',
    },
    faltaVersion: (nombre: string, pide: string): string =>
      `Het project vraagt ${nombre} ${pide}, dat niet is geïnstalleerd.`,
    faltaPista: 'Klik rechts op „Alles repareren” om die te installeren.',
    faltaUsa: (nombre: string, pide: string, usa: string): string =>
      `Het project vraagt ${nombre} ${pide}, dat niet is geïnstalleerd; intussen wordt ${usa} gebruikt.`,
    instalar: 'Installeren',
    instalando: 'Bezig met installeren…',
    sinVersion: (nombre: string, pide: string): string =>
      `Er is geen versie van ${nombre} ${pide} met officiële controlesom. Kies een andere in Services › Versies.`,
    noInstalado: 'Niet geïnstalleerd',
    sinProyecto: (dominio: string): string => `Er is geen project met het domein ${dominio}.`,
    menu: 'Controleren of het opent',
    titulo: (sitio: string): string => `Opent ${sitio}?`,
    codigo: (codigo: number): string => `De browser toont fout ${codigo}.`,
    causas: {
      carpeta:
        'De gekozen map heeft geen startpagina. Kies de projectmap of de publieke map ervan.',
      sitio_desconocido:
        'De webserver kent deze site nog niet. Open hem met Bewerken en sla op om hem opnieuw te registreren.',
      host_rechazado:
        'Het project accepteert dit domein niet. Voeg .test toe aan de toegestane hosts in de instellingen (in Django: ALLOWED_HOSTS in settings.py).',
      proceso:
        'De server van het project staat uit of start nog. Zet hem aan en controleer opnieuw.',
      php: 'PHP reageert niet. Herstart het bij Services.',
      dependencias:
        'De afhankelijkheden van het project ontbreken. Herhaal de voorbereiding om ze te installeren.',
      clave_app:
        'De applicatiesleutel (APP_KEY) ontbreekt. Herhaal de voorbereiding om hem te maken.',
      base_apagada:
        'De database staat uit of gebruikt een andere poort. Zet hem aan bij Services en controleer DB_PORT in de .env.',
      base_falta:
        'De database uit de .env bestaat niet. Herhaal de voorbereiding: die maakt hem aan of zet uw back-up terug.',
      base_clave:
        'De database weigert de gebruiker of het wachtwoord. Controleer DB_USERNAME en DB_PASSWORD in de .env.',
      base_tablas:
        'In de database ontbreken tabellen. Herhaal de voorbereiding: die maakt de tabellen of zet uw back-up terug.',
      base_controlador:
        'PHP mist de extensie voor deze database. Zet die aan bij Services, in de PHP-instellingen.',
      compilar:
        'De gebouwde stijlen en scripts ontbreken. Herhaal de voorbereiding om ze te bouwen.',
      sin_portada:
        'Het project werkt, maar heeft geen pagina op het hoofdadres. Probeer een ander adres, zoals /admin of /api.',
      tarda:
        'Het project doet er te lang over om te reageren. De eerste keer kan dat normaal zijn: wacht een minuut en controleer opnieuw.',
      error_proyecto:
        'De server werkt, maar de code van het project faalt. De precieze reden staat in de logboeken.',
    },
    acciones: {
      editar: 'Site bewerken',
      preparar: 'Voorbereiding herhalen',
      env: '.env openen',
      registros: 'Logboeken bekijken',
      servicios: 'Naar Services',
    },
  },
  doctor: {
    buscarCausa: 'Zoek de oorzaak met Doctor',
  },
  red: {
    sinConexion:
      'Kan geen verbinding maken met de server. Controleer uw internetverbinding en probeer het opnieuw. Werkt die goed, wacht dan even: de dienst kan uit de lucht zijn, of een virusscanner, VPN of proxy blokkeert hem.',
  },
  revision: {
    titulo: (dominio: string): string => `${dominio} controleren`,
    menu: 'Project controleren',
    etiqueta: 'Controle',
    sinHacer: 'Nog niet gecontroleerd',
    intro:
      'WolfCore loopt als een bezoeker door uw project en vertelt wat er misgaat en hoe u het oplost. Bekende problemen herstelt het met uw toestemming. Tijdens de controle verstuurt het geen formulieren en verwijdert het niets.',
    limite:
      'Betalingen, berekeningen en formulieren worden niet gecontroleerd: test die zelf voordat u publiceert.',
    paginas: 'Te controleren pagina’s',
    hasta: (n: number): string => `Tot ${n}`,
    externos: 'Ook links naar andere sites controleren',
    externosAyuda: 'Vraagt die sites of de pagina bestaat. Internet vereist.',
    capturas: 'Bewijsschermafbeeldingen opslaan',
    capturasAyuda:
      'Een afbeelding van de homepage en van pagina’s met problemen. Op uw apparaat opgeslagen.',
    evidenciaTitulo: 'Bewijs',
    borrarCapturas: 'Schermafbeeldingen verwijderen',
    capturasBorradas: 'Schermafbeeldingen verwijderd.',
    sesion: 'Eerst inloggen, dan controleren',
    sesionAyuda:
      'Er opent een venster met uw project zodat u kunt inloggen en ook privépagina’s worden gecontroleerd. De sessie wordt daarna vergeten.',
    empezar: 'Nu controleren',
    otraVez: 'Opnieuw controleren',
    detener: 'Stoppen',
    continuar: 'Ik ben ingelogd, doorgaan',
    ventanaSesion: 'Log in en sluit dit venster om de controle te starten',
    esperandoSesion: 'Log in in het geopende venster. De controle begint zodra u het sluit.',
    mirando: (ruta: string): string => `Bekijkt ${ruta}`,
    comprobando: 'Links en bestanden controleren…',
    bien: 'Alles in orde: niets te herstellen.',
    nivel: {
      grave: 'Te herstellen',
      aviso: 'Het bekijken waard',
      sugerencia: 'Te verbeteren',
    },
    vistas: (n: number): string => `Gecontroleerde pagina’s: ${n}`,
    ultima: (fecha: string): string => `Laatste controle: ${fecha}`,
    resueltos: (n: number): string => `Opgelost sinds de vorige keer: ${n}`,
    pendientes: (n: number): string =>
      `Niet bezocht door de limiet: ${n}. Kies meer pagina’s om ze mee te nemen.`,
    omitidos: (n: number): string =>
      `Niet geopende links die iets konden verwijderen, versturen of uitloggen: ${n}`,
    pidenSesion: (n: number): string =>
      `Pagina’s die om inloggen vragen: ${n}. Vink ‘Eerst inloggen, dan controleren’ aan om ze mee te nemen.`,
    cancelada: 'Controle gestopt: dit is maar een deel.',
    verPaginas: 'Gecontroleerde pagina’s bekijken',
    mas: (n: number): string => `en nog ${n}`,
    copiar: 'Rapport kopiëren',
    copiado: 'Rapport gekopieerd',
    abrir: 'Pagina openen',
    sinProblemas: 'Geen problemen',
    tipo: {
      no_abre: 'De pagina opent niet',
      error_servidor: 'De pagina heeft een interne fout',
      error_visible: 'Er staat een fout op de pagina',
      archivo_expuesto: 'Een privébestand is zichtbaar op het web',
      enlace_roto: 'Link die nergens heen gaat',
      pagina_vacia: 'De pagina is leeg',
      recurso_falta: 'Een benodigd bestand ontbreekt',
      imagen_rota: 'Afbeelding wordt niet getoond',
      error_js: 'JavaScript-fout',
      lenta: 'Laadt te langzaam',
      movil_desborda: 'Valt buiten het scherm op een telefoon',
      movil_sin_ajuste: 'Niet aangepast aan telefoons',
      contenido_mixto: 'Onveilige inhoud op een beveiligde pagina',
      certificado: 'De browser vertrouwt het slotje niet',
      externo_roto: 'Link naar een site die niet meer bestaat',
      pesada: 'Zeer zware bestanden',
      sin_titulo: 'Pagina zonder titel',
      imagen_sin_texto: 'Afbeelding zonder beschrijving',
      sin_nombre: 'Veld of knop zonder naam',
      sin_idioma: 'Vermeldt de taal niet',
    },
    ayuda: {
      no_abre:
        'Het project reageerde niet zoals het hoort. Controleer bij Services of alles draait, of laat Doctor de oorzaak zoeken.',
      error_servidor:
        'De code van het project stopte met een fout en bezoekers zien de pagina niet. Bekijk de logs: de eerste regel zegt wat ontbreekt, vaak de database of een waarde in .env.',
      error_visible:
        'De pagina opent, maar toont een codefout. Daarin staan het bestand en de regel: herstel het daar.',
      archivo_expuesto:
        'Iedereen die dat adres opent, ziet interne gegevens, zelfs sleutels. Bied alleen de openbare map aan (bij Laravel public) en publiceer pas na herstel.',
      enlace_roto:
        'Wie klikt, ziet ‘niet gevonden’. Verbeter het adres op die pagina of maak de ontbrekende aan.',
      pagina_vacia:
        'De pagina reageert maar toont niets. Meestal een JavaScript-fout of een ontbrekende build: voer npm run build uit of start het ontwikkelproces.',
      recurso_falta:
        'Zonder dit bestand kan de pagina stijlloos zijn of niet werken. Controleer de bestandsnaam; gebruikt u Vite, voer dan npm run build uit.',
      imagen_rota:
        'Controleer of het bestand bestaat en de naam klopt, ook hoofdletters. Bij Laravel en geüploade afbeeldingen: voer php artisan storage:link uit.',
      error_js:
        'U ziet het niet meteen, maar een knop, menu of lijst reageert mogelijk niet. De melding zegt wat er misging.',
      lenta:
        'Ook de tweede keer meer dan 3 seconden. Meestal een lange lijst zonder pagina’s, veel databasevragen of zware afbeeldingen.',
      movil_desborda:
        'U moet opzij schuiven om te lezen. Het detail noemt het onderdeel: geef het maximaal 100% breedte of zet een tabel in een schuifbaar vak.',
      movil_sin_ajuste:
        'Op een telefoon wordt ze piepklein. Voeg toe binnen <head>: <meta name="viewport" content="width=device-width, initial-scale=1">',
      contenido_mixto:
        'De browser kan dit blokkeren. Wijzig http:// in https://; controleer bij Laravel ook APP_URL.',
      certificado:
        'Bij het openen verschijnt ‘niet beveiligd’. Ga naar HTTPS en installeer het lokale certificaat van WolfCore.',
      externo_roto: 'De doelpagina bestaat niet. Werk het adres bij of verwijder de link.',
      pesada:
        'Bij een trage verbinding duurt het lang. Verklein afbeeldingen of zet ze om naar WebP via Gereedschap › Afbeeldingen.',
      sin_titulo: 'Dit is de naam op het tabblad en in Google. Zet die in <title>, binnen <head>.',
      imagen_sin_texto:
        'Blinden en Google weten niet wat erop staat. Voeg alt="wat te zien is" toe, of alt="" als het alleen versiering is.',
      sin_nombre:
        'Het is onduidelijk wat het vraagt of doet. Geef het veld een <label>, of aria-label="wat het doet" als de knop alleen een pictogram heeft.',
      sin_idioma:
        'Browsers kunnen een verkeerde vertaling aanbieden. Zet de taal vooraan: <html lang="nl">',
    },
    reales:
      'Dit project gebruikt echte gegevens. De controle opent alleen pagina’s, maar maak eerst een back-up van de database voor het geval er een gegevens wijzigt.',
    arreglo: {
      encender_base: 'Database starten',
      dependencias: 'Ontbrekende installeren',
      clave_app: 'Projectsleutel maken',
      base: 'Database aanmaken',
      tablas: 'Ontbrekende tabellen maken',
      compilar: 'Stijlen bouwen',
      imagenes: 'Geüploade afbeeldingen koppelen',
    },
    arreglarTodo: (n: number): string => `Herstel wat kan (${n})`,
    arreglar: 'Herstellen',
    confirmar: (nombre: string): string => `${nombre} herstellen?`,
    seHara: 'Dit wordt in uw project gedaan. Uw code verandert niet.',
    conCopia:
      'Eerst wordt een kopie van de database bewaard. Lukt dat niet, dan verandert er niets.',
    arreglando: 'Bezig met herstellen… Dit kan enkele minuten duren.',
    hecho: 'Herstel toegepast. Er wordt opnieuw gecontroleerd ter bevestiging.',
    sinArreglar: 'Het herstel kon niet worden voltooid.',
    copiaEn: (ruta: string): string => `Databasekopie: ${ruta}`,
    preguntarTodo: 'Alles aan Zen-Pas vragen',
    pregunta: (nombre: string): string =>
      `Ik controleerde mijn project ${nombre} en dit kwam eruit. Wat herstel ik eerst en hoe, stap voor stap?`,
    doctorTitulo: 'Projecten met iets te herstellen',
    verYArreglar: 'Bekijken en herstellen',
    aplicado: 'Herstel toegepast.',
  },
  temas: {
    propios: "Uw thema's",
    crear: 'Thema maken',
    editar: (nombre: string): string => `‘${nombre}’ bewerken`,
    tituloNuevo: 'Nieuw thema',
    tituloEditar: 'Thema bewerken',
    ayuda: 'Wijzig de kleuren en zie meteen het resultaat. Er wordt niets toegepast tot u opslaat.',
    nombre: 'Naam van het thema',
    nombreInicial: 'Mijn thema',
    nombreFalta: 'Voer een naam in voor het thema.',
    partir: 'Beginnen met de kleuren van',
    fondo: 'Achtergrond',
    degradado: 'Achtergrond met verloop',
    fondo2: 'Tweede achtergrondkleur',
    tarjeta: 'Kaarten en menu',
    acento: 'Hoofdkleur',
    texto: 'Tekst',
    vista: 'Zo gaat het eruitzien',
    modoClaro: 'Licht thema',
    modoOscuro: 'Donker thema',
    legible: 'Met deze kleuren is alles goed leesbaar.',
    ajustado: (colores: string): string =>
      `Om alles goed leesbaar te houden, wordt dit bij het tonen licht aangepast: ${colores}.`,
    guardar: 'Opslaan en gebruiken',
    borrar: 'Thema verwijderen',
    borrarAviso: (nombre: string): string =>
      `‘${nombre}’ verwijderen? Dit kan niet ongedaan worden gemaakt. Als u het gebruikt, komt het WolfCore-thema terug.`,
    lleno: (max: number): string =>
      `U hebt al ${max} thema's van deze soort. Verwijder er één om een ander op te slaan.`,
    creado: 'Door u gemaakt',
    acentoAqui:
      'Dit thema gebruikt zijn eigen hoofdkleur: u kunt die wijzigen door het te bewerken.',
  },
  avance: {
    corregir: (nombre: string): string =>
      `Los in de code van “${nombre}” deze problemen op die de controle vond, zonder iets anders te wijzigen:`,
    restante: (x: string): string => `Nog ongeveer ${x}`,
    paso: (a: number, b: number): string => `Stap ${a} van ${b}`,
    memoria: {
      medir: 'Geheugen meten',
      elegir: 'Programma’s kiezen',
      vaciar: (n: number): string => `Geheugen van ${n} programma’s vrijmaken`,
      cache: 'Cache legen: accepteer de vraag van Windows',
      comprobar: 'Resultaat controleren',
    },
  },
  revisarFicha: {
    nombre: 'Project controleren',
    descripcion:
      "Test uw project als een bezoeker: vindt kapotte pagina's, fouten en beveiligingsproblemen en vertelt hoe u ze oplost.",
  },
  revisarHerr: {
    elegir: 'Kies het project dat u wilt testen.',
    sinProyectos: 'U hebt nog geen projecten. Voeg er een toe en kom terug om het te controleren.',
    revisar: 'Controleren',
    irProyectos: 'Naar Projecten',
  },
  gitRepo: {
    nota: 'Bekijk wat er is gewijzigd, sla het op met een commit en push het vanaf hier. Er wordt niets gepusht zonder uw bevestiging.',
    botonAyuda: 'Wijzigingen, commits, branches en activiteit van dit project',
    subir: 'Pushen',
    subirTitulo: 'Uw commits pushen?',
    subirTexto: (rama: string): string =>
      `De commits van branch ‘${rama}’ worden naar de externe repository gestuurd. Wat daar al staat, wordt niet verwijderd of vervangen.`,
    subido: (n: number, destino: string): string => `Commits gepusht naar ${destino}: ${n}`,
    alDia: 'Alles was al gepusht.',
    traerPrimero:
      'Er is niets gepusht: de externe repository heeft commits die u niet hebt. Haal de wijzigingen op en push opnieuw.',
    sinRemoto: 'Dit project staat nog niet op GitHub. Publiceer het vanaf de kaart.',
    sinCommits:
      'Er is niets geüpload: dit project heeft nog geen enkele commit. Maak er minstens één en upload opnieuw.',
    nadaQueSubir: 'Er is niets nieuws om te uploaden.',
    bloqueadoSubir:
      'Er is niets gepusht: deze bestanden bevatten sleutels of privégegevens die zichtbaar zouden worden.',
    bloqueadoPreparar:
      'Uit veiligheid weggelaten: ze lijken sleutels of kopieën van gegevens te bevatten.',
    consejoClaves:
      'Bewaar sleutels in het .env-bestand en voeg het toe aan .gitignore. Is een sleutel ooit gepusht, wijzig hem dan.',
    incluir: (ruta: string): string => `${ruta} opnemen in de commit`,
    ejemplo: 'Schrijf wat er is gewijzigd, bijv.: Contactformulier herstellen',
    seGuardan: (n: number): string => `Bestanden om op te slaan: ${n}`,
    marque: 'Vink de bestanden aan die u wilt opslaan.',
    firmaTitulo: 'Met welke naam ondertekent u uw wijzigingen?',
    firmaTexto:
      'Git vraagt voor elke commit een naam en e-mailadres. Ze worden alleen in dit project opgeslagen. Als u het publiceert, kan iedereen die de repository ziet het e-mailadres zien.',
    firmaNombre: 'Naam',
    firmaCorreo: 'E-mailadres',
    actividad: 'Activiteit',
    actividadAyuda:
      'Wat er in dit project is gebeurd, nieuwste eerst: commits, pushes, GitHub, fouten en controles.',
    filtroTodo: 'Alles',
    filtroCambios: 'Wijzigingen',
    filtroErrores: 'Fouten en controle',
    subida: (destino: string): string => `Wijzigingen gepusht naar ${destino}`,
    recibido: (destino: string): string => `Wijzigingen ontvangen van ${destino}`,
    veces: (n: number): string => `${n} keer gezien`,
    revisionBien: 'Projectcontrole: alles in orde',
    revisionMal: (n: number): string => `Projectcontrole: ${n} te herstellen`,
    sinActividad: 'Hier is nog niets te tonen.',
    copiar: 'Rapport kopiëren',
    deshacer: 'Ongedaan maken',
    deshacerArchivo: (r: string): string => `Wijzigingen in ${r} ongedaan maken`,
    deshacerGrupo: 'Alles ongedaan maken',
    deshacerGrupoAyuda: 'Zet deze bestanden terug naar de laatste commit',
    deshacerTitulo: 'Wijzigingen ongedaan maken?',
    deshacerTexto: (n: number, l: string): string =>
      `Ze gaan terug naar de laatste commit; een nieuw bestand wordt verwijderd. Bestanden: ${n} (${l}). Eerst wordt een kopie bewaard die u terughaalt met „Ongedane herstellen”.`,
    deshecho: (n: number): string => `Ongedaan gemaakte wijzigingen: ${n}`,
    recuperar: (n: number): string => `Ongedane herstellen (${n})`,
    recuperarAyuda: 'Er zijn ongedaan gemaakte wijzigingen bewaard in een kopie.',
    recuperado: 'Het ongedane is hersteld.',
  },
  crearImagenesFicha: {
    nombre: 'Afbeeldingen maken',
    descripcion:
      'Genereer met AI afbeeldingen uit een beschrijving, of bewerk er een die u uploadt; met Gemini, OpenAI of een lokale server.',
  },
  editarIaFicha: {
    nombre: 'Bewerken met AI',
    descripcion:
      'Vraag om een wijziging in uw project en bekijk die in rood en groen voordat u akkoord gaat, met de live pagina ernaast.',
  },
  editarIa: {
    proyecto: 'Project',
    quien: 'Wie de wijziging maakt',
    conModelo: 'AI-model',
    conAsistente: 'Abonnement',
    elegirAsistente: 'Kies een assistent',
    sinInstalar: 'niet geïnstalleerd',
    sinAsistentes:
      'Om uw abonnement te gebruiken, installeert u eerst een van deze assistenten en meldt u zich aan.',
    irAgentes: 'Assistenten installeren',
    notaAsistente:
      'Werkt op een kopie van het project, zonder .env of sleutels. Uw code gaat naar de aanbieder van uw abonnement.',
    vacioTitulo: 'Wat wilt u wijzigen?',
    vacioTexto:
      'Vraag het in uw eigen woorden. Er wordt niets in het project geschreven tot u akkoord gaat, en u kunt het altijd ongedaan maken.',
    ejemplo1: 'Wijzig de kleur van de hoofdknop en rond de hoeken af',
    ejemplo2: 'Voeg een contactformulier toe met naam, e-mail en bericht',
    ejemplo3: 'Zoek fouten in de code en los ze op',
    pedir: 'Typ de gewenste wijziging…',
    seguir: 'Vraag om nog een aanpassing…',
    archivos: 'Bestanden om op te letten (optioneel)',
    enviar: 'Wijzigingen voorstellen',
    detener: 'Stoppen',
    trabajando: 'Bezig met uw project…',
    fasePensando: 'Denkt na…',
    faseEscribiendo: 'Schrijft het antwoord…',
    faseEditando: (archivo: string): string => `Bewerkt ${archivo}…`,
    faseRevisando: 'Controleert het werk…',
    plan: 'Plan',
    sinPropuesta: 'Er is geen bestandswijziging voorgesteld.',
    sinPropuestaPista:
      'Heel kleine modellen zeggen soms dat ze iets veranderd hebben zonder het te doen: probeer een groter model of een abonnementsassistent.',
    editar: 'Bewerken',
    editarAyuda:
      'Werk het voorstel met de hand bij (een tekst, een emoji…) voordat u het accepteert.',
    guardarEdicion: 'Wijzigingen opslaan',
    editado: 'Opgeslagen: controleer het en accepteer het om het in het project te schrijven.',
    descartado: 'Wijziging afgewezen: het bestand blijft zoals het was.',
    proponiendo: 'Stelt voor…',
    faseLeyendo: 'Leest het bestand…',
    nueva: 'Nieuw gesprek',
    cambios: 'Wijzigingen',
    vista: 'Live weergave',
    historial: 'Geschiedenis',
    pasos: (n: number): string => `Stappen: ${n}`,
    pasoLeer: 'Gelezen:',
    pasoBuscar: 'Gezocht:',
    pasoEditar: 'Stelt wijziging voor:',
    pasoCrear: 'Stelt nieuw bestand voor:',
    pasoBorrar: 'Stelt verwijderen voor:',
    pasoCorregir: 'Verbetert het voorstel voor',
    pasoOmitir: 'Niet gedeeld:',
    sinCambios:
      'Hier ziet u elke voorgestelde wijziging: rood wat verdwijnt, groen wat erbij komt.',
    aMedias: 'Gestopt voor het klaar was. U kunt vragen om door te gaan.',
    nada: 'Het lukte niet de wijziging voor te stellen. Vraag het uitgebreider of kies een krachtiger model.',
    aceptar: 'Accepteren',
    rechazar: 'Weigeren',
    deshacer: 'Ongedaan maken',
    aceptarTodo: 'Alles accepteren',
    rechazarTodo: 'Alles weigeren',
    deshacerTodo: 'Alles ongedaan maken',
    aceptado: 'Geaccepteerd',
    rechazado: 'Geweigerd',
    nuevo: 'Nieuw',
    seBorra: 'Wordt verwijderd',
    quedan: (n: number): string => `Te beslissen: ${n}`,
    decidido: 'Alles beslist',
    iguales: (n: number): string => `Ongewijzigde regels: ${n}`,
    seQuita: 'Verdwijnt',
    sePone: 'Komt erbij',
    ajeno:
      'Dit bestand is elders gewijzigd. Vraag de wijziging opnieuw, zodat niets wordt overschreven.',
    fallos: (lista: string): string => `Niet geschreven omdat ze elders zijn gewijzigd: ${lista}`,
    enProyecto: 'Staat nu in uw project',
    historialVacio:
      'Uw gesprekken over dit project blijven hier, om ze te hervatten of later een wijziging ongedaan te maken.',
    resumen: (n: number, a: number, p: number): string =>
      `Bestanden: ${n} · Geaccepteerd: ${a} · Te beslissen: ${p}`,
    abrir: 'Openen',
    borrar: 'Verwijderen',
    borrarTexto:
      'Dit gesprek wordt verwijderd en u kunt de wijzigingen hier niet meer ongedaan maken. Projectbestanden blijven ongemoeid.',
    movil: 'Telefoon',
    tableta: 'Tablet',
    escritorio: 'Volledig',
    ancho: 'Paginabreedte',
    atras: 'Terug',
    recargar: 'Herladen',
    navegador: 'In browser openen',
    vistaFallo: 'De pagina ging niet open. Controleer hier wat er ontbreekt:',
    errores: (n: number): string => `Fouten op de pagina: ${n}`,
    sinErrores: 'Geen fouten op de pagina',
    corregir: 'Laten oplossen',
    corregirTexto: (url: string): string =>
      `De pagina ${url} toont deze fouten. Zoek de oorzaak en los die op:`,
    sinProyectos:
      'U hebt nog geen projecten. Voeg er een toe en kom terug om het met AI te bewerken.',
    secretos: 'Iets dat op een sleutel leek is vóór verzending uit uw bericht verwijderd.',
    origen: 'Bewerken met AI',
  },
  versiones: {
    titulo: 'Versies',
    cambiar: 'Wijzigen',
    ocultar: 'Verbergen',
    verResumen: 'PHP, Python, Node…',
    resumenVacio: 'Geen versie gekozen',
    explicacion:
      'Kies de versie van elke taal voor dit project. Bij toepassen wordt de configuratie bijgewerkt, worden de processen herstart en wordt gestart wat nodig is.',
    ninguna: 'Dit project gebruikt geen talen met versies om te kiezen.',
    automatica: 'Automatisch (wat het project vraagt)',
    elegir: (n: string): string => `${n}-versie`,
    sinInstaladas: (n: string): string => `Geen ${n}-versie geïnstalleerd`,
    instalarOtra: 'Andere installeren',
    aplicar: 'Toepassen',
    elijaOtra: 'Kies een andere versie uit de lijst om toe te passen.',
    aplicado: 'Versies gewijzigd.',
    fallo: 'Kan de versie niet wijzigen',
    falta: (n: string, v: string): string => `${n} ${v} (niet geïnstalleerd)`,
    puertosPhp: 'Intern voor PHP (FastCGI), vast per versie',
  },
};

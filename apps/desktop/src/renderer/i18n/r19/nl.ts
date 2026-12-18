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
    seguirAyuda: 'Volg elke repository: typ eigenaar/naam of plak het adres.',
    dejar: 'Niet meer volgen',
    siguiendo: 'Gevolgd',
    perdido: (repo: string): string =>
      `GitHub vindt ${repo} niet meer: mogelijk hernoemd, privé gemaakt of verwijderd.`,
    vacio: "Nog geen repository's. Publiceer een project vanuit Projecten of volg er een.",
    volver: "Alle repository's",
    privado: 'Privé',
    publico: 'Openbaar',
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
    visitantes: (n: number): string => `${n} verschillende personen`,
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
    descargas: (n: string): string => `${n} downloads`,
    comentarios: (n: number): string => `${n} reacties`,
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
};

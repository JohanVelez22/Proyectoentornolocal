import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en nl. Misma forma que `es.ts`. */
export const telegramPantallaNl: TextosTelegramPantalla = {
  descripcion:
    'Uw Telegram-bot: verbinding, gesprek, antwoordend model, gebeurtenissen, toegestane opdrachten en beveiligingspincode.',
  etiquetaPestanas: 'Telegram-onderdelen',
  pestanas: {
    conexion: 'Verbinding',
    conversacion: 'Gesprek',
    modelo: 'Model',
    eventos: 'Gebeurtenissen',
    comandos: 'Opdrachten en rechten',
    seguridad: 'Beveiliging (pincode)',
  },
  tarjetaAjustes: {
    texto:
      'Telegram heeft een eigen scherm: verbinding, gesprek, antwoordend model en gebeurtenissen.',
    abrir: 'Telegram openen',
  },
  modelo: {
    titulo: 'Antwoordend model',
    ayuda:
      'Vrije tekst in de chat wordt door Zen-Pas beantwoord met het model dat u hier kiest: een model op deze computer of een in AI ingestelde aanbieder.',
    responde: 'Antwoordt met: {modelo}',
    sinModelo:
      'Er is nu geen model beschikbaar: de bot meldt in de chat dat hij niet kan antwoorden.',
    nube: 'Berichten uit de Telegram-chat worden naar {proveedor} verzonden.',
    nubeAyuda:
      'De bot waarschuwt u de eerste keer in de chat en wacht op uw «Ja». De geheimenbewaking blijft actief: een bericht met sleutels wordt niet verzonden.',
    ultima: 'Laatste antwoord: {modelo}, {segundos} s.',
    lentaTitulo: 'Het lokale model antwoordt traag',
    lenta:
      'Het laatste antwoord duurde {segundos} s. Probeer een lichter lokaal model of een model in de cloud (dan verlaat de chattekst uw computer).',
    irIa: 'Modellen bekijken in AI',
    escribiendo: 'Terwijl het model nadenkt, toont de chat «typt…».',
  },
  conversacion: {
    titulo: 'Gesprek',
    ayuda:
      'Wat de gekoppelde chat heeft ontvangen en verzonden, zonder token of sleutels. Alleen op deze computer opgeslagen.',
    verComoChat: 'Weergeven als chat',
    mensajeRecibido: 'Bericht ontvangen om {hora}',
    mensajeEnviado: 'Bericht verzonden om {hora}',
    sistema: 'Systeem',
  },
  eventos: {
    titulo: 'Gebeurtenissen',
    ayuda:
      'Elk bericht, elke opdracht en elk antwoord van de bot, met id, chat, resultaat en duur. Bevat nooit het token of sleutels.',
    tope: 'De laatste {n} gebeurtenissen worden bewaard.',
    vacio: 'Er zijn nog geen gebeurtenissen.',
    columnas: {
      id: 'Id',
      hora: 'Tijd',
      chat: 'Chat',
      usuario: 'Gebruiker',
      tipo: 'Type',
      resumen: 'Samenvatting',
      resultado: 'Resultaat',
      duracion: 'Duur',
    },
    tipos: {
      mensaje: 'Bericht',
      comando: 'Opdracht',
      respuesta: 'Antwoord',
      pin: 'Pincode',
      seguridad: 'Beveiliging',
    },
    resultados: {
      ok: 'Geslaagd',
      error: 'Fout',
      ignorado: 'Genegeerd',
      limitado: 'Limiet',
      pendiente: 'Bezig',
    },
    pin: {
      correcto: 'Pincode juist',
      incorrecto: 'Pincode onjuist',
    },
    exportar: 'CSV exporteren',
    exportado: 'CSV opgeslagen.',
    verEnRegistros: 'Bekijken in Logboeken',
    borrar: 'Gebeurtenissen wissen',
    borrarTitulo: 'De Telegram-gebeurtenissen wissen?',
    borrarTexto: 'Wist de lijst met gebeurtenissen op deze computer. In Telegram verandert niets.',
    errorExportar: 'De CSV kon niet worden geëxporteerd',
  },
  conexionPin: {
    texto:
      'Acties vanuit de chat (aanzetten, uitzetten, herstarten of stoppen) staan standaard uit en vragen altijd een pincode die hier, in de app, wordt gemaakt.',
    comandos: 'Opdrachten en rechten',
    seguridad: 'Beveiliging (pincode)',
  },
  indicador: {
    bloqueado: 'Telegram: acties op afstand geblokkeerd',
    notificacionTitulo: 'Acties op afstand van Telegram geblokkeerd',
    notificacion:
      'Er waren 5 onjuiste pincodes. Acties vanuit de chat zijn geblokkeerd tot {hora}. Telegram is ook gewaarschuwd.',
  },
  comandos: {
    titulo: 'Opdrachten en rechten',
    ayuda:
      'De bot accepteert alleen deze vaste lijst met opdrachten. Hij voert nooit vrije opdrachten uit: vrije tekst wordt beantwoord door Zen-Pas, die niets kan wijzigen.',
    consultasTitulo: 'Opvragingen (zonder pincode)',
    accionesTitulo: 'Acties (vragen de pincode)',
    accionesAyuda:
      'Ze wijzigen iets op deze computer. Ze staan standaard uit: zet alleen aan wat u nodig hebt. Elke actie vraagt uw pincode en accepteert alleen diensten of processen die bestaan.',
    sinPin: 'Maak eerst een pincode om acties aan te zetten.',
    irSeguridad: 'Naar Beveiliging (pincode)',
    limite:
      'Hoogstens {n} acties per minuut. Elke opdracht en het pincoderesultaat staan in Gebeurtenissen.',
    errorGuardar: 'De rechten konden niet worden opgeslagen',
    consultas: {
      estado: 'Status van de diensten',
      servicios: 'Diensten en processen met hun id',
      disco: 'Vrije schijfruimte',
      eventos: 'Laatste gebeurtenissen van de bot',
      ayuda: 'Lijst met opdrachten',
      recuperar_pin: 'Stuurt een code naar uw herstel-e-mail (nooit naar de chat)',
    },
    acciones: {
      encender: 'Een dienst aanzetten',
      apagar: 'Een dienst uitzetten',
      reiniciar: 'Een dienst herstarten',
      detener_proceso: 'Een projectproces stoppen',
    },
  },
  seguridad: {
    pinTitulo: 'Pincode voor acties op afstand',
    pinAyuda:
      'Acties vanuit Telegram vragen om deze pincode. Hij wordt alleen hier gemaakt en gewijzigd, nooit vanuit de chat. Alleen een versleutelde vingerafdruk (scrypt) wordt bewaard: niemand kan hem lezen.',
    sinPin: 'Er is nog geen pincode: acties op afstand kunnen niet worden gebruikt.',
    conPin: 'Pincode gemaakt. Nog {n} pogingen tot de blokkering.',
    pinNuevo: 'Nieuwe pincode',
    pinRepetir: 'Herhaal de pincode',
    pinActual: 'Huidige pincode',
    pinFormato: '6 tot 12 cijfers.',
    pinCorto: '8 cijfers of meer wordt aangeraden: een korte pincode is makkelijker te raden.',
    noCoinciden: 'De pincodes komen niet overeen.',
    crear: 'Pincode maken',
    cambiar: 'Pincode wijzigen',
    quitar: 'Pincode verwijderen',
    quitarTitulo: 'Pincode verwijderen?',
    quitarTexto: 'Acties op afstand worden uitgezet. Typ de huidige pincode om te bevestigen.',
    creado: 'Pincode gemaakt.',
    cambiado: 'Pincode gewijzigd.',
    quitado: 'Pincode verwijderd. Acties op afstand zijn uitgezet.',
    error: 'De pincodeactie kon niet worden voltooid',
    bloqueoTitulo: 'Acties op afstand geblokkeerd',
    bloqueo:
      'Er waren 5 onjuiste pincodes. Acties vanuit de chat zijn geblokkeerd tot {hora}. De volgende blokkering duurt langer.',
    comoFunciona:
      'Na 5 onjuiste pincodes worden acties {minutos} min geblokkeerd (elke keer twee keer zo lang). Het bericht met de pincode wordt uit de chat verwijderd zodra het binnenkomt.',
    olvidoTitulo: 'Pincode vergeten?',
    olvidoAyuda:
      'Hij kan alleen hier, op deze computer, worden hersteld. Telegram wordt gewaarschuwd.',
    olvidoConCorreo:
      'Er wordt een code naar {correo} gestuurd. Typ hem hier samen met de nieuwe pincode.',
    olvidoSinCorreo: 'Er is geen herstel-e-mail: na bevestigen vervangt de nieuwe pincode de oude.',
    enviarCodigo: 'Code sturen',
    codigo: 'Code uit de e-mail',
    restablecer: 'Pincode herstellen',
    restablecerTitulo: 'Pincode herstellen?',
    restablecerTexto:
      'De oude pincode werkt niet meer, de blokkering wordt opgeheven en Telegram wordt gewaarschuwd.',
    restablecido: 'Pincode hersteld.',
    codigoEnviado: 'Code verstuurd. Controleer uw e-mail: hij is 10 minuten geldig.',
    correoTitulo: 'Herstel-e-mail (optioneel)',
    correoAyuda:
      'Als u de pincode vergeet, komt de herstelcode hier binnen. Hij wordt verstuurd met een SMTP-provider uit E-mail via een versleutelde verbinding (TLS); het wachtwoord blijft versleuteld op deze computer.',
    correoVinculado: 'Gekoppeld: {correo} (via {proveedor}).',
    sinProveedores: 'Stel eerst in E-mail een e-mailprovider met wachtwoord in.',
    irCorreo: 'E-mail openen',
    direccion: 'E-mailadres',
    proveedor: 'SMTP-provider',
    enviarVerificacion: 'Verificatiecode sturen',
    verificar: 'Verifiëren',
    vincularTitulo: 'Een code naar {correo} sturen?',
    vincularTexto:
      'Er wordt een echte e-mail verstuurd via {proveedor}. Hoogstens 3 codes per uur.',
    vinculado: 'Herstel-e-mail gekoppeld.',
    cambiarCorreo: 'E-mail wijzigen',
    quitarCorreo: 'E-mail verwijderen',
    quitarCorreoTitulo: 'Herstel-e-mail verwijderen?',
    quitarCorreoTexto: 'Als u de pincode vergeet, kunt u hem hier zonder code herstellen.',
    restantes: 'U kunt dit uur nog {n} codes aanvragen.',
    autorizarAyuda:
      'Typ uw huidige pincode of de code die naar {correo} wordt gestuurd om de e-mail te wijzigen of te verwijderen.',
    enviarCodigoActual: 'Code naar mijn huidige e-mail sturen',
    codigoActual: 'Code uit de huidige e-mail',
    cancelar: 'Annuleren',
  },
};

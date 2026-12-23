import type { TextosR20 } from './es';

export const r20Nl: TextosR20 = {
  pin: {
    recTitulo: 'Herstelcode',
    recTexto:
      'Bewaar hem buiten deze computer: op papier of in uw wachtwoordbeheerder. Hij wordt maar één keer getoond en dient om een nieuwe pincode te maken als u de huidige vergeet.',
    recGuardado: 'Ik heb hem bewaard',
    recHay: 'U hebt een bewaarde herstelcode.',
    recFalta: 'U hebt nog geen herstelcode.',
    recCrear: 'Nieuwe code maken',
    recCrearTexto: 'De vorige code geldt dan niet meer. Typ uw huidige pincode.',
    olvidoAyuda:
      'Herstellen kan alleen op deze computer en met bewijs dat u het bent. Uw chats krijgen een melding.',
    como: 'Hoe bewijst u dat u het bent',
    porCodigo: 'Herstelcode',
    porCorreo: 'Code per e-mail',
    porEspera: '24 uur wachten',
    esperaTexto:
      'Hebt u de code en de e-mail niet, vraag dan een wachttijd van 24 uur aan. Uw chats krijgen een melding en kunnen die annuleren met /cancelar_espera, voor het geval iemand anders erom vroeg. Daarna kunt u een nieuwe pincode maken; de acties op afstand staan dan uit.',
    esperaPedir: 'Wachttijd starten',
    esperaCancelar: 'Wachttijd annuleren',
    esperaHasta: 'U kunt een nieuwe pincode maken vanaf {fecha}.',
    esperaLista: 'De wachttijd is voorbij: u kunt nu een nieuwe pincode maken.',
    correoPin: 'Typ uw huidige pincode om het e-mailadres te koppelen.',
    correoCuales:
      'De code kan naar elk adres, ook Outlook of Hotmail. Versturen kan met Gmail en een app-wachtwoord; Microsoft staat versturen met een wachtwoord via Outlook en Hotmail niet meer toe.',
    quitarCorreoTexto:
      'Als u de pincode vergeet, kunt u die alleen herstellen met de herstelcode of door 24 uur te wachten.',
    sinProveedorGuia:
      'Om u de code te sturen heeft de app een account nodig dat e-mail verstuurt. Het makkelijkst is uw Gmail: in een minuut ingesteld. De code kan naar elk adres, ook Outlook of Hotmail.',
    configurarGmail: 'Instellen met Gmail',
  },
  gmail: {
    titulo: 'Zo verstuurt u met uw Gmail',
    paso1: 'Schakel verificatie in twee stappen in voor uw Google-account, als dat nog niet zo is.',
    paso2:
      'Maak een app-wachtwoord (16 letters). Het is niet het wachtwoord van uw account en u kunt het altijd verwijderen.',
    paso3:
      'Typ hieronder uw Gmail-adres als gebruiker en plak dat app-wachtwoord. De afzender vult zich vanzelf in.',
    boton: 'App-wachtwoord maken',
  },
  comandos: {
    proyectos: 'Uw projecten en of ze aan staan',
    cancelar_espera: 'Stopt een wachttijd van 24 uur om de pincode te herstellen',
    git: 'Branch, niet-gecommitte wijzigingen en laatste commits',
    captura: 'Een foto van het scherm van deze computer',
    tunel: 'De openbare link van een project openen of sluiten',
    compartidas: 'Deze opdrachten, de rechten en de pincode gelden ook voor WhatsApp.',
  },
  wa: {
    resumen:
      'Ontvang meldingen en praat met uw computer via WhatsApp. Er zijn twee manieren: WAHA, gekoppeld met een QR-code, en de officiële van Meta.',
    titulo: 'Chatten via WhatsApp',
    texto:
      'Vraag hetzelfde als via Telegram: status van de diensten, projecten, schermafbeeldingen, openbare links, Git-wijzigingen en vragen aan Zen-Pas, ook met spraakberichten. Met dezelfde pincode en rechten.',
    permisos: 'Rechten en pincode',
    via: 'Manier van verbinden',
    viaWaha: 'QR-code (WAHA)',
    viaMeta: 'Officieel van Meta',
    wahaTexto:
      'Gratis en zonder Meta-account. WAHA is open source, draait in een Docker- of Podman-container op deze computer en wordt gekoppeld zoals WhatsApp Web.',
    wahaRiesgo:
      "WAHA is geen officieel kanaal van Meta: WhatsApp kan het nummer blokkeren. Met de beveiligingen van de app is het risico klein: ze antwoordt alleen uw nummer, schrijft nooit als eerste of naar anderen, stuurt geen massaberichten en antwoordt in menselijk tempo (markeert als gelezen, toont 'aan het typen…' en spreidt de antwoorden). Het veiligst is een tweede nummer koppelen.",
    metaTexto:
      'Geen risico voor uw nummer. Nodig zijn stap 1 en 2 van de meldingenassistent hieronder en het App Secret. Meta staat antwoorden alleen toe binnen 24 uur na uw laatste bericht.',
    telefono: 'Uw WhatsApp-nummer',
    telefonoAyuda:
      'Met de landcode (bijvoorbeeld 57 300 123 4567). De app antwoordt alleen dit nummer.',
    motor: 'Container met',
    tunel: 'Openbare link met',
    encender: 'Inschakelen',
    apagar: 'Uitschakelen',
    encenderTitulo: 'De WhatsApp-chat inschakelen?',
    encenderBaja:
      'WAHA wordt gedownload (ongeveer {mb} MB, alleen de eerste keer) en op deze computer gestart.',
    encenderWaha: 'WAHA wordt op deze computer gestart.',
    encenderMeta:
      'Er wordt een openbare link geopend die alleen door Meta ondertekende berichten accepteert.',
    fases: {
      apagado: 'Uit',
      descargando: 'WAHA downloaden…',
      arrancando: 'Starten…',
      qr: 'Wachten tot u de code scant',
      telefono: 'Bevestig de koppeling op uw telefoon',
      conectado: 'Verbonden',
      tunel: 'Link openen…',
      registrando: 'Adres naar Meta sturen…',
      error: 'Verbinden is niet gelukt',
    },
    qrTexto:
      'Open op uw telefoon WhatsApp › Gekoppelde apparaten › Apparaat koppelen en scan deze code. Hij verandert om de paar seconden.',
    qrAlt: 'QR-code om WhatsApp te koppelen',
    otroQr: 'Andere code maken',
    vinculadoOtro: 'Gekoppeld: +{numero}. Stuur er /ayuda naartoe vanuit uw WhatsApp.',
    vinculadoPropio: 'Uw eigen nummer is gekoppeld: stuur /ayuda in de chat met uzelf.',
    listoMeta: 'Stuur /ayuda naar het nummer van uw Meta-account.',
    secreto: 'App Secret van Meta',
    secretoAyuda:
      'In uw Meta-app: Instellingen › Basis › App Secret (geheime sleutel). Hiermee wordt gecontroleerd dat elk bericht van Meta komt. Het wordt versleuteld bewaard.',
    secretoHay: 'App Secret bewaard.',
    webhookTexto:
      'Alleen de eerste keer: open in Meta WhatsApp › Configuratie, plak deze twee waarden, klik op ‘Verifiëren en opslaan’ en zet het veld ‘messages’ aan.',
    url: 'Callback-URL',
    verificacion: 'Verificatietoken',
    webhookBien: 'Meta levert de berichten al af.',
    avisos: 'Ook de meldingen van de app naar deze chat sturen',
    desvincular: 'Ontkoppelen',
    desvincularTitulo: 'WhatsApp ontkoppelen?',
    desvincularTexto:
      'De sessie wordt gesloten en wat van deze chat bewaard was, wordt van deze computer verwijderd.',
  },
  salir: {
    detalle: 'Laat u ze aan, dan blijven uw projecten werken met de app gesloten.',
  },
  aislado: {
    titulo: 'Geïsoleerde omgeving',
    texto:
      'Opent een console in een wegwerpcontainer: die ziet de projectmap alleen-lezen, heeft geen verbinding en wordt bij het afsluiten verwijderd. Plak deze opdracht in de terminal.',
    nota: "Isoleert minder dan een virtuele machine, omdat de systeemkernel wordt gedeeld. Gebruik voor programma's die u niet vertrouwt Hulpmiddelen › Virtuele machines.",
    requiere: 'Vereist Docker of Podman.',
  },
  codigos: {
    'telegram.prueba_requerida':
      'Voor een nieuwe pincode hebt u de herstelcode, de code uit de e-mail of de afgelopen wachttijd van 24 uur nodig.',
    'telegram.recuperacion_incorrecta':
      'De herstelcode klopt niet. Controleer elke letter en elk cijfer.',
    'whatsapp.waha_fallo':
      'WAHA reageerde niet of kon niet worden gekoppeld. Controleer of Docker of Podman draait en klik op ‘Inschakelen’.',
    'whatsapp.waha_puerto':
      'Er is geen vrije poort voor WAHA. Sluit een programma en probeer het opnieuw.',
    'whatsapp.secreto_invalido':
      'Het App Secret is niet geldig: het heeft 32 tekens, cijfers en letters van a tot f.',
    'whatsapp.webhook_rechazado':
      'Meta accepteerde het adres niet. Controleer het App Secret en de rechten van het token en schakel opnieuw in.',
  },
};

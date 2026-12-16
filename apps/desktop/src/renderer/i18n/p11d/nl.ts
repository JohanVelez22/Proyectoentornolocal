import type { TextosP11d } from './es';

/** P11 (nl). Misma forma que `es.ts`. */
export const p11dNl: TextosP11d = {
  git: {
    pestana: 'Nieuws',
    boton: (n: number): string => `Nieuws (${n})`,
    botonAyuda:
      'Nieuwe commits op de remote en, met GitHub verbonden, nieuwe issues, pull requests en reacties.',
    descripcion:
      'Wat er nieuw is op de remote van dit project. Er verandert niets in uw map totdat u op „Wijzigingen ophalen” klikt.',
    commitsTitulo: (rama: string): string => `Nieuwe commits op ${rama}`,
    commitsNinguno: 'Er zijn geen nieuwe commits op de remote.',
    sinRevisar:
      'De remote van dit project is nog niet gecontroleerd. Klik op „Vernieuwen” om nu te kijken.',
    sinRemoto: 'Deze branch volgt geen remote branch: er valt niets op te halen.',
    errorRemoto:
      'De remote kon niet worden gecontroleerd. Controleer de verbinding en of Git toegang heeft tot de repository (probeer „git fetch” in de Terminal) en klik op „Vernieuwen”.',
    yMas: (n: number): string => `…en nog ${n}.`,
    traer: 'Wijzigingen ophalen',
    consultado: (fecha: string): string => `Gecontroleerd: ${fecha}`,
    actualizar: 'Vernieuwen',
    githubTitulo: 'Op GitHub',
    githubNinguna: 'Er zijn geen nieuwe issues, pull requests of reacties.',
    githubSinSesion:
      'Verbind uw GitHub-account om hier nieuwe issues, pull requests en reacties van deze repository te zien.',
    githubError:
      'GitHub kon niet worden gecontroleerd. Controleer de verbinding en of uw account toegang heeft tot deze repository en klik op „Vernieuwen”.',
    githubLimite:
      'GitHub vroeg om te wachten voor een nieuwe controle. De laatst bekende gegevens worden getoond; probeer het later opnieuw.',
    githubNota:
      'Alleen-lezen: „Markeren als gelezen” wordt op deze computer opgeslagen, niet op GitHub.',
    tipoIssue: 'Issue',
    tipoPr: 'Pull request',
    tipoComentario: 'Reactie',
    abrir: 'Openen',
    marcarLeido: 'Markeren als gelezen',
    marcarTodo: 'Alles markeren als gelezen',
    nuevo: 'Nieuw',
    errorAccion: 'De actie kon niet worden voltooid',
    ajustesIndice: 'Geschiedenis, Git en e-mail',
  },
  remoto: {
    canalEtiqueta: 'Kanaal voor afstandsbediening',
    telegramResumen:
      'Gratis. U hebt een Telegram-account nodig en een bot die met @BotFather is gemaakt (ongeveer twee minuten). Hiermee ontvangt u meldingen en geeft u opdrachten vanuit uw chat.',
    whatsappResumen:
      'Alleen meldingen. Gebruikt de officiële API van Meta (WhatsApp Cloud API): u hebt een Meta-ontwikkelaarsaccount nodig en Meta rekent kosten voor elke afgeleverde melding.',
    necesitaTitulo: 'Wat u nodig hebt',
    necesita1:
      'Een Meta-ontwikkelaarsaccount en een app met het product WhatsApp. Het aanmaken is gratis.',
    necesita2:
      'Een zakelijk nummer. Meta geeft een gratis testnummer dat alleen naar door u toegestane nummers schrijft (hooguit vijf). Registreer voor doorlopend gebruik een eigen nummer dat niet in de WhatsApp-app wordt gebruikt.',
    necesita3: 'Een permanent toegangstoken en een door Meta goedgekeurde berichtsjabloon.',
    cuestaTitulo: 'Wat het kost',
    cuesta1:
      'Meta rekent elk afgeleverd bericht af op basis van het land van het ontvangende nummer. Bekijk het actuele tarief voordat u meldingen inschakelt.',
    cuesta2:
      'WolfCore Dev rekent niets en gebruikt geen tussenpersonen: berichten gaan van uw computer naar Meta. Om kosten te beperken worden hooguit tien meldingen per uur verzonden.',
    verTarifas: 'Tarieven van Meta bekijken',
    soloAvisos:
      'Via WhatsApp worden alleen meldingen verzonden. Opdrachten ontvangen zou een server op internet vereisen; gebruik Telegram om opdrachten vanaf uw telefoon te geven. Er worden geen programma’s gebruikt die WhatsApp Web automatiseren: Meta blokkeert nummers die dat doen.',
    asistenteTitulo: 'WhatsApp-meldingen instellen',
    p1Titulo: 'Maak de app bij Meta en kopieer de id’s',
    p1Texto:
      'Maak in Meta for Developers een app en voeg het product WhatsApp toe. Onder „API-configuratie” ziet u de id van het telefoonnummer en de id van het WhatsApp Business-account: kopieer ze hierheen (alleen cijfers; het is niet het telefoonnummer).',
    abrirMeta: 'Meta for Developers openen',
    idNumero: 'Id van het telefoonnummer',
    idCuenta: 'Id van het WhatsApp Business-account',
    p2Titulo: 'Plak het toegangstoken',
    p2Texto:
      'Het tijdelijke token in het dashboard verloopt na enkele uren. Maak voor doorlopende meldingen een systeemgebruiker in de bedrijfsinstellingen en genereer een permanent token met de machtigingen whatsapp_business_messaging en whatsapp_business_management.',
    token: 'Toegangstoken',
    tokenGuardado: (final: string): string =>
      `Token opgeslagen (eindigt op ${final}). Het wordt versleuteld op deze computer bewaard.`,
    guardarComprobar: 'Opslaan en controleren',
    numeroVerificado: (telefono: string, nombre: string): string =>
      `Meta herkent het: ${telefono} · ${nombre}`,
    borrarToken: 'Token verwijderen',
    borrarTokenTexto:
      'Het WhatsApp-token van deze computer verwijderen? WhatsApp-meldingen worden uitgeschakeld.',
    p3Titulo: 'Vul uw WhatsApp-nummer in',
    p3Texto:
      'Dit is het nummer dat de meldingen ontvangt, met landcode (bijvoorbeeld 57 300 123 4567). Gebruikt u het testnummer van Meta, voeg uw nummer dan eerst toe aan de lijst met ontvangers in het API-dashboard.',
    destino: 'Nummer dat de meldingen ontvangt',
    p4Titulo: 'Verstuur een testbericht',
    p4Texto:
      'De sjabloon „hello_world” die Meta bij elk account maakt, wordt verzonden. Komt die aan, dan kloppen het token, de id’s en uw nummer.',
    probar: 'Testbericht versturen',
    probarTitulo: 'Een testbericht versturen?',
    probarTexto: (numero: string): string =>
      `Er wordt een echt WhatsApp-bericht naar ${numero} verzonden. Meta kan hiervoor kosten rekenen volgens het tarief.`,
    enviado: 'Bericht verzonden. Kijk in uw WhatsApp.',
    p5Titulo: 'Maak de sjabloon voor meldingen',
    p5Texto:
      'Meta staat meldingen alleen toe met goedgekeurde sjablonen (vrije berichten werken alleen in de 24 uur nadat u het nummer een bericht stuurde). Maak deze in WhatsApp Manager › Berichtsjablonen met de categorie „Hulpprogramma”. De beoordeling duurt meestal minuten en hooguit een dag.',
    plantillaNombre: 'Naam van de sjabloon',
    plantillaIdioma: 'Taalcode (es, nl, en_US…)',
    plantillaCuerpoTitulo: 'Tekst van de sjabloon (ongewijzigd kopiëren)',
    plantillaCuerpo:
      'Melding van WolfCore Dev: {{1}}. Details: {{2}}. Verzonden vanaf uw computer.',
    plantillaEjemplos:
      'Voorbeeldwaarden voor de variabelen: {{1}} „Service gestopt” en {{2}} „Nginx is gestopt”.',
    comprobarPlantilla: 'Sjabloon opslaan en controleren',
    probarPlantilla: 'Testen met deze sjabloon',
    estadoAprobada: 'Goedgekeurd door Meta.',
    estadoPendiente: 'In beoordeling: controleer over enkele minuten opnieuw.',
    estadoRechazada:
      'Meta heeft de sjabloon afgewezen of gepauzeerd: bekijk de reden in WhatsApp Manager, pas aan en controleer opnieuw.',
    estadoOtroIdioma:
      'De sjabloon bestaat, maar met een andere taalcode: vul hier dezelfde in als bij het aanmaken.',
    estadoNoExiste:
      'In dit account bestaat geen sjabloon met die naam: maak die met exact dezelfde naam en controleer opnieuw.',
    ejemploTitulo: 'Testbericht',
    ejemploCuerpo: 'Als u dit leest, werken de WhatsApp-meldingen',
    p6Titulo: 'Schakel meldingen in en kies welke',
    p6Texto:
      'Elke aangevinkte melding wordt met uw sjabloon verzonden: hooguit één per minuut van dezelfde bron en tien per uur.',
    activar: 'Meldingen via WhatsApp versturen',
    ultimoBien: (fecha: string): string =>
      `Laatste verzending: ${fecha}. Meta heeft die geaccepteerd.`,
    ultimoMal: (fecha: string, motivo: string): string =>
      `Laatste verzending: ${fecha}. Mislukt: ${motivo}`,
    omitidos: (n: number): string =>
      `${n} meldingen zijn niet verzonden vanwege de frequentielimiet.`,
    desvincular: 'WhatsApp verwijderen',
    desvincularTexto:
      'Het token en alle WhatsApp-instellingen van deze computer verwijderen? Bij Meta verandert niets.',
  },
  ia: {
    avisoGratis:
      'Gratis lagen hebben limieten die vaak veranderen, en sommige aanbieders gebruiken wat u verstuurt om hun modellen te verbeteren. Verstuur geen sleutels, persoonsgegevens of privécode via een gratis laag. Gebruik altijd uw eigen sleutel: diensten die sleutels van anderen uitdelen zijn niet te vertrouwen en worden hier niet aangeboden.',
    entrena: 'De gratis laag kan wat u verstuurt gebruiken om de modellen te verbeteren.',
    freeTexto:
      'Opensourceprogramma (FreeLLMAPI) dat u op uw computer installeert en dat de gratis lagen van meerdere aanbieders onder één adres samenbrengt. U voegt uw eigen sleutels toe; het gebruikt geen sleutels van anderen. Plak als sleutel de gecombineerde sleutel die het programma toont.',
    freeAviso:
      'Bedoeld voor persoonlijke tests: elke aanbieder houdt zijn eigen limieten en voorwaarden voor gegevensgebruik. Het moet op uw computer draaien om te antwoorden.',
    freeRepositorio: 'Repository en installatie bekijken',
    enSuEquipo: 'Op uw computer',
  },
  codigos: {
    'whatsapp.argumento_invalido':
      'Ongeldige waarde: {campo}. Controleer deze en probeer het opnieuw.',
    'whatsapp.token_invalido':
      'Die tekst lijkt geen Meta-toegangstoken. Kopieer het volledig uit het app-dashboard, zonder spaties.',
    'whatsapp.token_rechazado':
      'Meta heeft het token geweigerd: het is verlopen of ingetrokken. Genereer een nieuw token (bij voorkeur een permanent token van een systeemgebruiker) en plak het in stap 2.',
    'whatsapp.sin_permiso':
      'Het token heeft geen machtiging voor dit nummer. Geef het de machtigingen whatsapp_business_messaging en whatsapp_business_management en wijs het WhatsApp-account toe aan de systeemgebruiker.',
    'whatsapp.destino_no_permitido':
      'Meta staat geen berichten naar dat nummer toe. Voeg het bij het testnummer eerst toe aan de lijst met ontvangers in het API-dashboard.',
    'whatsapp.plantilla':
      'Meta accepteert de sjabloon niet: die bestaat niet met die naam en taal, is niet goedgekeurd of de variabelen kloppen niet. Bekijk de sjabloon in stap 5.',
    'whatsapp.limite':
      'Meta heeft het verzenden voorlopig beperkt. Wacht enkele minuten voordat u het opnieuw probeert.',
    'whatsapp.no_entregable':
      'Het bericht kon niet worden afgeleverd. Controleer of het nummer WhatsApp heeft en de landcode bevat.',
    'whatsapp.pago':
      'Meta vereist een geldige betaalmethode in het WhatsApp Business-account. Voeg die toe in de bedrijfsinstellingen.',
    'whatsapp.dato_rechazado':
      'Meta heeft een waarde geweigerd. Controleer de id’s uit stap 1 en het bestemmingsnummer.',
    'whatsapp.fallo': 'Meta antwoordde met een fout (code {estado}). Probeer het later opnieuw.',
    'whatsapp.sin_red':
      'Kan geen verbinding maken met Meta. Controleer uw internetverbinding en probeer het opnieuw.',
    'whatsapp.sin_confirmar': 'Bevestig de actie in het dialoogvenster voordat u doorgaat.',
    'whatsapp.incompleto':
      'De configuratie is onvolledig: voltooi de eerdere stappen van de wizard (id, token en bestemmingsnummer).',
  },
};

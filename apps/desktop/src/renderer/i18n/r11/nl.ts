import type { TextosR11 } from './es';

/** Ronda del 11 de diciembre (nl). Misma forma que `es.ts`. */
export const r11Nl: TextosR11 = {
  pdf: {
    pistaEditar: 'Dubbelklik, Enter of één klik als de tekst al is gekozen om de tekst te bewerken',
    editarTexto: 'Tekst bewerken',
    editarTextoAyuda: 'In de gekozen tekst of notitie typen (ook met dubbelklik of Enter)',
    cambiadoTitulo: 'De pdf is buiten de editor gewijzigd',
    cambiadoTexto: (nombre: string) =>
      `Een ander programma heeft ${nombre} gewijzigd, verplaatst of verwijderd sinds u het hier opende. Er is nog niets opgeslagen: als u het nu vervangt, gaat die wijziging verloren.`,
    cambiadoOpciones:
      'Het veiligst is uw werk als kopie op te slaan. «Opnieuw laden» haalt op wat nu op de schijf staat en gooit weg wat u hier hebt bewerkt. «Toch vervangen» bewaart eerst een kopie van wat nu op de schijf staat.',
    cambiadoCopia: 'Opslaan als kopie…',
    cambiadoRecargar: 'Opnieuw laden',
    cambiadoReemplazar: 'Toch vervangen',
  },
  redes: {
    tipos: { wifi: 'Wifi', ethernet: 'Kabel', otro: 'Ander netwerk' },
    recomendada: 'aanbevolen',
    sinSalida: 'geen internettoegang',
    elegir: 'Deze computer zit op meerdere netwerken. Kies het netwerk waarop ook de telefoon zit.',
    consejo:
      'De telefoon moet op hetzelfde wifi-netwerk zitten als deze computer (niet op mobiele data of het gastnetwerk). Adressen van een VPN worden niet aangeboden: de telefoon kan ze niet bereiken.',
  },
  disco: {
    progreso: (hechas: number, total: number) => `${hechas} van ${total} categorieën gecontroleerd`,
    encontrado: (x: string) => `Tot nu toe gevonden: ${x}`,
    detenerYVer: 'Stoppen en het gevondene bekijken',
    incompleto:
      'Zoekopdracht onvolledig: u ziet wat tot nu toe is gevonden. «Meer opschoonopties» controleert alles.',
  },
  sandbox: {
    intro:
      'Windows Sandbox is een wegwerp-Windows binnen uw computer: probeer een installatieprogramma, een script of een verdacht bestand uit en wanneer u het sluit, wordt alles wat erin is gebeurd gewist.',
    comprobar: 'Opnieuw controleren',
    comprobando: 'Windows Sandbox controleren…',
    estados: {
      disponible: 'Klaar voor gebruik',
      'no-activada': 'Niet ingeschakeld',
      'reinicio-pendiente': 'Herstart nodig',
      'virtualizacion-apagada': 'Virtualisatie uit',
      'edicion-home': 'Niet inbegrepen in Windows Home',
      'no-windows': 'Alleen op Windows',
    },
    motivos: {
      'no-windows': 'Windows Sandbox bestaat alleen op Windows.',
      'edicion-home':
        'Windows Sandbox zit alleen in Windows Pro, Enterprise en Education. Uw computer heeft Windows Home, dus het kan hier niet worden ingeschakeld.',
      'no-activada':
        'Windows Sandbox zit in uw Windows, maar de functie is niet ingeschakeld. U kunt de functie inschakelen via Hulpmiddelen › Windows Sandbox.',
      'reinicio-pendiente':
        'Windows Sandbox is al ingeschakeld: de computer moet nog opnieuw worden opgestart om het te kunnen gebruiken.',
      'virtualizacion-apagada':
        'Processorvirtualisatie staat uit in het BIOS/UEFI en Windows Sandbox heeft die nodig.',
    },
    irActivar: 'Inschakelen in Hulpmiddelen',
    homeTitulo: 'Windows Home bevat geen Windows Sandbox',
    homeTexto:
      'Microsoft levert het alleen mee met Windows Pro, Enterprise en Education. Op Home valt niets in te schakelen: om het te gebruiken moet u overstappen op Windows Pro.',
    verHomeAPro: 'Bekijk «Home naar Pro»',
    activarTitulo: 'Windows Sandbox inschakelen',
    activarIntro:
      'Uw Windows bevat het, maar het staat uit. WolfCore Dev schakelt het in met DISM, het officiële Windows-hulpprogramma: Windows vraagt eenmalig om beheerdersrechten en daarna is een herstart nodig.',
    activar: 'Windows Sandbox inschakelen',
    activando: 'De functie wordt ingeschakeld (dit kan enkele minuten duren)…',
    dlgTitulo: 'Windows Sandbox inschakelen?',
    dlgOrden: 'Het volgende wordt uitgevoerd, met beheerdersrechten:',
    dlgEfecto:
      'Dit schakelt alleen de functie «Windows Sandbox» in; er verandert verder niets. Om de functie te gebruiken moet de computer opnieuw worden opgestart, en die herstart gebeurt nooit automatisch.',
    dlgEntiendo: 'Ik begrijp dat Windows om beheerdersrechten zal vragen',
    dlgBoton: 'Inschakelen',
    resActivado:
      'Windows Sandbox is ingeschakeld. Start de computer opnieuw op om het te gaan gebruiken.',
    resCancelado: 'De aanvraag voor beheerdersrechten is geannuleerd. Er is niets gewijzigd.',
    resTiempo:
      'Er kwam niet op tijd een reactie op de aanvraag voor beheerdersrechten. Er is niets gewijzigd.',
    resFallo:
      'Windows kon de functie niet inschakelen. De stappen hieronder laten zien wat er is gebeurd.',
    reinicioTitulo: 'De computer opnieuw opstarten',
    reinicioTexto:
      'Windows rondt de installatie van Windows Sandbox af bij het opnieuw opstarten. Sla eerst uw werk op; kom daarna hier terug: het wordt vanzelf gedetecteerd.',
    reiniciarAhora: 'Nu opnieuw opstarten…',
    masTarde: 'Later opnieuw opstarten',
    recordatorio:
      'Kom na het opnieuw opstarten terug naar dit hulpmiddel: Windows Sandbox is dan klaar.',
    programado: 'De computer wordt over een minuut opnieuw opgestart.',
    horaReinicio: 'Tijdstip van herstart:',
    cancelarReinicio: 'Herstart annuleren',
    reinicioCancelado: 'Herstart geannuleerd.',
    dlgReinicioTitulo: 'De computer nu opnieuw opstarten?',
    dlgReinicioTexto:
      'De computer start over 60 seconden opnieuw op. Sla uw werk op; u kunt de herstart hier annuleren voordat het zover is.',
    dlgReinicioBoton: 'Over 60 seconden opnieuw opstarten',
    virtTexto:
      'Schakel virtualisatie in het BIOS/UEFI van de computer in (meestal Intel VT-x, AMD-V of SVM genoemd) en controleer opnieuw.',
    usarTitulo: 'Wat wilt u openen?',
    vacio: 'Een lege Windows',
    vacioAyuda: 'Zonder een van uw mappen: om vanaf nul iets te downloaden en uit te proberen.',
    conCarpeta: 'Met een van uw mappen',
    conCarpetaAyuda: 'De map is zichtbaar binnen de Sandbox; standaard alleen-lezen.',
    elegirCarpeta: 'Map kiezen…',
    cambiarCarpeta: 'Wijzigen…',
    escritura: 'Toestaan dat de Sandbox de map wijzigt',
    avisoEscritura:
      'Met schrijftoegang kan wat u binnenin uitvoert bestanden in die map op uw computer wijzigen of verwijderen. Laat het op alleen-lezen staan, tenzij u het nodig hebt.',
    dondeEsta:
      'Binnenin verschijnt de map op het bureaublad onder de naam «Carpeta» (de mapnaam binnen de Sandbox).',
    abrir: 'Windows Sandbox openen',
    faltaCarpeta: 'Kies eerst de map.',
    confirmarVacio: 'Er wordt een wegwerp-Windows geopend zonder een van uw mappen.',
    confirmarCarpeta: (carpeta: string) =>
      `Er wordt een wegwerp-Windows geopend met de map «${carpeta}» als alleen-lezen.`,
    confirmarCarpetaEscritura: (carpeta: string) =>
      `Er wordt een wegwerp-Windows geopend met de map «${carpeta}» MET SCHRIJFTOEGANG: wat u binnenin uitvoert kan de map wijzigen.`,
  },
  chat: {
    irAlFinal: 'Naar het einde',
    irAlFinalNuevos: (n: number) =>
      n === 1 ? 'Naar het einde: 1 nieuw bericht' : `Naar het einde: ${n} nieuwe berichten`,
  },
};

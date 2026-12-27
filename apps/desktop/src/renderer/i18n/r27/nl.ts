import type { TextosR27 } from './es';

export const r27Nl: TextosR27 = {
  solucionar: {
    solucionar: 'Oplossen',
    todo: (n: number): string => `Alles oplossen (${n})`,
    env: 'Variabelen openen (.env)',
    encargo: (x: string): string =>
      `Los deze problemen op in de code van project ${x}. Wijzig alleen wat nodig is en zeg wat u hebt gewijzigd:`,
    encargoRecorrido: (x: string): string =>
      `Het traject “${x}” mislukt op de site. Verbeter de projectcode zodat het werkt:`,
    queHara:
      'Opent “Bewerken met AI” met precies die bestanden: u ziet elke wijziging voordat u die opslaat.',
    claveLocal:
      'Dat bestand bevat een sleutel en wordt daarom niet naar internet gestuurd. Kies een model op deze computer en druk op Verzenden.',
    envNota:
      '.env wordt aan .gitignore toegevoegd. Staat .env al in de repository, verwijder het dan met “git rm --cached .env” en wijzig de sleutels.',
    historial: 'Vanaf hier opgelost',
    historialNota: 'Controleer opnieuw of ze niet meer verschijnen.',
    verCambios: 'Wijzigingen bekijken',
    pendiente: (n: number): string => `${n} te beslissen`,
    aplicado: 'Toegepast',
    resuelto: 'Gecontroleerd: verschijnt niet meer',
    sigue: 'Toegepast, maar verschijnt nog',
    sinCambios: 'Geen wijzigingen',
    volver: 'Opnieuw controleren',
    vieneDe: (x: string): string => `Bezig met oplossen: ${x}`,
    enCurso: 'Er loopt al een wijziging in dit project. Druk op Verzenden als die klaar is.',
  },
  permiso: {
    titulo: 'WolfCore Dev heeft uw toestemming nodig',
    motivos: {
      hosts:
        'De domeinen van uw projecten in het hosts-bestand van de computer schrijven, zodat u ze op naam kunt openen.',
      cortafuegos:
        'Firewallregels wijzigen die verbindingen met programma’s van WolfCore Dev toelieten.',
      servicio: 'Een systeemservice stoppen.',
      proceso: 'Een door het systeem beveiligd proces sluiten.',
      memoria: 'Het geheugen legen dat het systeem stand-by houdt.',
      variables: 'De omgevingsvariabelen van de hele computer wijzigen.',
      sistema: 'Een systeemonderdeel installeren of inschakelen.',
      general: 'Een systeemwijziging uitvoeren die u zojuist hebt gevraagd.',
    },
    windows:
      'Als u op “Toestaan” klikt, opent Windows zijn beveiligingsvenster ter bevestiging. Daar ziet u de naam “Windows PowerShell”: dat is het Windows-hulpmiddel waarmee WolfCore Dev de wijziging uitvoert, zonder een console te openen. Klik op “Ja”.',
    unix: 'Als u op “Toestaan” klikt, opent het systeem een eigen venster en vraagt het om uw wachtwoord. WolfCore Dev ziet dat nooit.',
    permitir: 'Toestaan',
  },
  comprobado: {
    resuelto: 'Gecontroleerd: het is opgelost',
    sigue: 'Gecontroleerd: niets veranderd',
  },
  editorIa: {
    ia: 'AI',
    mostrar: 'AI-paneel tonen',
    ocultar: 'AI-paneel verbergen',
    cambios: 'Wijzigingen van de AI',
    abrir: 'Openen in de editor',
    sinGuardar: (x: string): string =>
      `Er zijn niet-opgeslagen wijzigingen in ${x}. De AI leest wat is opgeslagen: sla ze op voordat u er iets over vraagt.`,
    pista:
      'De AI ziet het geopende bestand. Selecteer regels en druk op Ctrl+L om alleen daarover iets te vragen.',
  },
  conexion: {
    mejoraClasica:
      'Vergroot met de klassieke methode (Lanczos): scherp en op uw computer, zonder details te verzinnen.',
    tipo: 'Waarmee maakt u verbinding?',
    ssh: 'Linux of VPS (SSH)',
    rdp: 'Windows (bureaublad)',
    buscar: 'Server zoeken…',
    sinResultados: 'Geen server komt overeen.',
    grupo: 'Groep (optioneel)',
    grupoEjemplo: 'Klanten, Productie…',
    guardarYRecordar: 'Deze server opslaan en het wachtwoord onthouden (versleuteld)',
    pantalla: 'Scherm',
    pantallas: {
      completa: 'Volledig scherm',
      monitores: 'Alle beeldschermen',
      ventana: (x: string): string => `Venster van ${x}`,
    },
    administrar: 'Deelnemen aan de beheersessie van de server',
    rdpAyuda:
      'Extern bureaublad van uw systeem opent in een eigen venster, met gedeeld klembord. Op de server moet Extern bureaublad zijn ingeschakeld.',
    abierto: {
      puesta: 'Extern bureaublad geopend: het meldt zich aan met uw gebruiker en wachtwoord.',
      sistema:
        'Extern bureaublad geopend: Windows gebruikt het wachtwoord dat u al voor deze server had opgeslagen. Open Windows Referentiebeheer om het te wijzigen.',
      pedira: 'Extern bureaublad geopend: typ het wachtwoord in het venster dat verscheen.',
    },
    faltan: 'Voer de server en de gebruiker in.',
    archivos: {
      motivoSinCarpeta: 'Open eerst een map.',
      motivoSinNombre: 'Typ een naam.',
      motivoSinRuta: 'Typ het adres van de share.',
      boton: 'Bestanden',
      titulo: 'Bestanden van de server',
      carpeta: 'Map op de server',
      arriba: 'Bovenliggende map',
      recargar: 'Opnieuw lezen',
      nueva: 'Nieuwe map',
      subir: 'Bestanden uploaden',
      bajar: 'Downloaden',
      renombrar: 'Naam wijzigen',
      nombre: 'Naam',
      vacia: 'Deze map is leeg.',
      leyendo: 'Map lezen…',
      recortada: (x: number): string => `Er zijn meer bestanden: de eerste ${x} worden getoond.`,
      subidos: (x: number): string => `Geüploade bestanden: ${x}`,
      existe: (x: string): string => `‘${x}’ staat al op de server. Vervangen?`,
      reemplazar: 'Vervangen',
      omitir: 'Overslaan',
      borrarTitulo: (x: string): string => `‘${x}’ van de server verwijderen`,
      borrarTexto:
        'Het wordt van de server verwijderd en dat kan niet ongedaan worden gemaakt. Een map wordt alleen verwijderd als die leeg is.',
      dosPaneles: {
        paneles: 'Twee panelen',
        esteEquipo: 'Deze computer',
        servidor: 'Server',
        alServidor: 'Naar de server kopiëren',
        aqui: 'Hierheen kopiëren',
        copiados: 'Gekopieerd',
        elige: 'Kies bestanden om te kopiëren.',
        unidades: 'Stations',
        aPapelera: 'Gaat naar de prullenbak; vandaar te herstellen.',
        recursoRed: 'Netwerkshare',
        quitar: 'Verwijderen',
        conectar: 'Verbinden met Windows',
        smbPista: 'Typ het share-adres; het systeem vraagt om uw aanmelding. Schakel SMB1 niet in.',
      },
    },
  },
  google: {
    agendaVacia: 'Uw agenda heeft nog geen eigen afspraken om te versturen.',
  },
};

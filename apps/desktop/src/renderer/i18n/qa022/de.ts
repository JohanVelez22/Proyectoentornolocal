import { r21De } from '../r21/de';
import type { TextosQa022 } from './es';

/** Ronda de QA 0.2.2 (de). Misma forma que `es.ts`. */
export const qa022De: TextosQa022 = {
  soltar: {
    enHerramienta: 'Loslassen, um es in „{nombre}“ zu verwenden',
    noAdmite:
      '„{nombre}“ nimmt keine abgelegten Dateien an. Wählen Sie die Datei über die Schaltfläche des Werkzeugs.',
  },
  vozATexto: {
    cargando: 'Installiertes Programm und Modelle werden geprüft…',
    falloEstado: 'Es konnte nicht geprüft werden, was installiert ist.',
  },
  listaComas: {
    escaparSinComillas:
      'Gilt nur, wenn das Ergebnis Anführungszeichen hat. Wählen Sie sie in der Liste der Anführungszeichen.',
  },
  palabrasClave: {
    editorPdf:
      'zusammenfuegen zusammenführen verbinden teilen aufteilen drehen rotieren unterschreiben signieren signatur anmerken markieren seiten',
    conversor:
      'konvertieren umwandeln exportieren zusammenfuegen teilen drehen word excel dokument tabelle',
    captura: 'aufnehmen aufzeichnen bildschirm video erfassen bildschirmfoto ausschneiden',
    cripto: 'verschluesseln kodieren dekodieren pruefsumme hash kennung token',
    infoArchivo: 'pruefsumme pruefen groesse typ eigenschaften hash',
    contrasenas: 'erzeugen passwort kennwort sicher staerke zufaellig',
    miRed: 'netzwerk geschwindigkeit geraete computer verbindung router',
    puertos: 'port belegt prozess beenden schliessen abschiessen lauscht',
    imagenes:
      'bild foto skalieren groesse aendern komprimieren verkleinern konvertieren symbol favicon vektorisieren verbessern',
    comprimir: 'komprimieren packen verkleinern optimieren anhaengen',
    descomprimir: 'entpacken extrahieren dekomprimieren oeffnen archiv',
    vozATexto: 'transkribieren abschrift diktieren audio aufnahme untertitel',
    textoAVoz: 'vorlesen sprechen erzaehlen sprachausgabe audio',
    imagenATexto: 'texterkennung erkennen scannen extrahieren lesen foto dokument',
    buscar: 'suchen finden ersetzen text dateien',
    diff: 'vergleichen unterschiede aenderungen versionen',
    qr: 'code erzeugen link scannen handy',
    entorno: 'umgebungsvariablen pfad installierte versionen',
    limpiezaDisco: 'speicher freigeben loeschen temporaer muell cache',
    usoDisco: 'speicherplatz belegt grosse ordner',
    tiempo: 'datum uhrzeit zeitstempel umrechnen zeitzone',
    agenda: 'kalender termine erinnerung besprechung aufgaben',
    terminalRemota: 'server verbinden fernzugriff konsole',
    compartir: 'teilen senden oeffentlicher link uebertragen dateien',
    editor: 'bearbeiten oeffnen datei text code',
    grabadorTerminal: r21De.terminal.claves,
    grabadorVoz: r21De.voz.claves,
  },
  servicios: {
    integrado: 'in WolfCore Dev enthalten',
    nadaEncendido: 'Kein Dienst und kein Tunnel läuft.',
  },
  fortaleza: {
    porQue: 'Warum',
    comoMejorar: 'So wird es stärker',
    tiempo: 'Geschätzte Zeit zum Knacken, falls eine Datenbank damit geleakt wird: {tiempo}.',
    menosDeUnSegundo: 'weniger als eine Sekunde',
    siglos: 'Jahrhunderte',
  },
  analizadorUrl: {
    dominioReal: 'Tatsächliche Domain',
    avisoImitacion:
      'Vorsicht: Die tatsächliche Domain ist {dominio}, sie scheint aber {marca} nachzuahmen.',
    motivos: {
      marcaEnSubdominio: 'Der Markenname steht vorn, als Subdomain einer anderen Domain.',
      cifrasPorLetras: 'Es verwendet Ziffern statt Buchstaben (1 für l, 0 für o …).',
      marcaEnOtroDominio:
        'Die Domain kombiniert die Marke mit anderen Wörtern und ist nicht die offizielle.',
    },
    avisoTld:
      'Die Domain endet auf .{tld}, eine Endung, die oft für betrügerische Links verwendet wird. Prüfen Sie, ob sie echt ist.',
  },
  descomprimir: {
    archivos: {
      one: '{n} Datei',
      few: '{n} Dateien',
      many: '{n} Dateien',
      other: '{n} Dateien',
    },
    carpetas: {
      one: '{n} Ordner',
      few: '{n} Ordner',
      many: '{n} Ordner',
      other: '{n} Ordner',
    },
    resumen: '{archivos} und {carpetas}',
    cancelado: 'Abgebrochen. Bereits Entpacktes liegt in {ruta} ({archivos}, {bytes}).',
    listo: 'Entpackt nach {ruta}: {archivos} ({bytes}).',
  },
  inicio: {
    ningunServicio: 'Kein Dienst installiert · Einen installieren',
  },
  areaJuego: {
    cargarEjemplo: 'Beispiel laden',
    elijaUno: 'Bitte wählen…',
    instaleRuntime:
      'Installieren Sie {lenguaje} unter Dienste › Versionen, um ausführen zu können.',
  },
  websocket: {
    noConecta:
      'Verbindung nicht möglich. Prüfen Sie Adresse, Port und ob der Server läuft (Code {codigo}).',
    perdida:
      'Die Verbindung ging ohne sauberes Schließen verloren. Prüfen Sie, ob der Server noch läuft (Code {codigo}).',
  },
  cripto: {
    ayudaHash:
      'Ein Hash ist ein Fingerabdruck des Textes: immer gleich für denselben Text, und der Text lässt sich daraus nicht zurückgewinnen. Damit prüfen Sie, ob sich eine Datei oder ein Wert geändert hat.',
    ayudaBcrypt:
      'bcrypt ist der Hash zum Speichern von Passwörtern: absichtlich langsam und jedes Mal anders. Die Kosten legen die Dauer fest (üblich sind 10–12).',
    ayudaCodificar:
      'Base64 und URL-Kodierung ändern nur die Schreibweise eines Textes und schützen ihn nicht: Jeder kann sie rückgängig machen.',
    ayudaGenerar:
      'Eindeutige Kennungen (UUID) für Datenbanken und Tests sowie ein schnelles Zufallspasswort.',
    ayudaJwt:
      'Ein JWT ist ein signierter Ausweis, den viele APIs verwenden. Hier wird sein Inhalt gelesen; die Signatur wird nicht geprüft.',
    masContrasenas: 'Stärke messen oder mehr Optionen?',
    abrirContrasenas: 'Passwörter öffnen',
  },
  ocr: {
    sinImagen: 'Wählen Sie zuerst ein Bild aus, fügen Sie es ein oder ziehen Sie es hierher.',
    sinIdiomaElegido: 'Wählen Sie mindestens eine Sprache zum Lesen.',
    masIdiomas: 'Weitere Sprachen…',
  },
  idioma: {
    parcialDetalle: 'Etwa {porcentaje} übersetzt; Fehlendes erscheint auf Englisch.',
  },
  versiones: {
    finProximo: 'Supportende {cuando}',
    noRecomendada:
      'Diese Reihe erhält bald keine Sicherheitsupdates mehr: für neue Projekte nicht empfohlen.',
  },
  agentes: {
    detalles: 'Details',
    programa: 'Programm',
    configuracion: 'Konfigurationsdatei',
  },
  diff: {
    marcadorOriginal: 'Originaltext hier einfügen…',
    marcadorModificado: 'Geänderte Fassung hier einfügen…',
  },
  clienteHttp: {
    escribaUrl: 'Geben Sie eine URL ein, um die Anfrage zu senden.',
  },
};

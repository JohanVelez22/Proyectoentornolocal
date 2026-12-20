import { r21It } from '../r21/it';
import type { TextosQa022 } from './es';

/** Ronda de QA 0.2.2 (it). Misma forma que `es.ts`. */
export const qa022It: TextosQa022 = {
  soltar: {
    enHerramienta: 'Rilascia per usarlo in «{nombre}»',
    noAdmite: '«{nombre}» non accetta file rilasciati. Usa il suo pulsante per scegliere il file.',
  },
  vozATexto: {
    cargando: 'Verifica del programma e dei modelli installati…',
    falloEstado: 'Impossibile verificare cosa è installato.',
  },
  listaComas: {
    escaparSinComillas:
      'Si applica solo quando il risultato ha le virgolette. Sceglile nell’elenco delle virgolette.',
  },
  palabrasClave: {
    editorPdf:
      'unire combinare dividere separare ruotare girare firmare firma annotare evidenziare pagine',
    conversor:
      'convertire trasformare esportare unire dividere ruotare word excel documento foglio',
    captura: 'registrare registrazione schermo video catturare screenshot ritagliare',
    cripto: 'cifrare codificare decodificare impronta hash identificatore token',
    infoArchivo: 'somma verificare controllo dimensione tipo proprieta hash',
    contrasenas: 'generare password sicura robustezza casuale',
    miRed: 'rete velocita dispositivi computer connessione router',
    puertos: 'porta occupata processo terminare chiudere uccidere ascolto',
    imagenes:
      'immagine foto ridimensionare scalare comprimere ridurre convertire icona favicon vettorializzare migliorare',
    comprimir: 'comprimere archiviare ridurre ottimizzare allegare',
    descomprimir: 'estrarre decomprimere scompattare aprire archivio',
    vozATexto: 'trascrivere trascrizione dettare audio registrazione sottotitoli',
    textoAVoz: 'leggere ad alta voce narrare parlare voce fuori campo audio',
    imagenATexto: 'riconoscere testo scansionare estrarre leggere foto documento',
    buscar: 'cercare trovare sostituire testo file',
    diff: 'confrontare differenze modifiche versioni',
    qr: 'codice generare link scansionare cellulare',
    entorno: 'variabili d ambiente percorso versioni installate',
    limpiezaDisco: 'liberare spazio eliminare temporanei spazzatura cache',
    usoDisco: 'spazio occupato cartelle grandi',
    tiempo: 'data ora marca temporale convertire fuso orario',
    agenda: 'calendario eventi promemoria appuntamento riunione attivita',
    terminalRemota: 'server connettere remoto console',
    compartir: 'condividere inviare link pubblico trasferire file',
    editor: 'modificare aprire file testo codice',
    grabadorTerminal: r21It.terminal.claves,
    grabadorVoz: r21It.voz.claves,
  },
  servicios: {
    integrado: 'incluso in WolfCore Dev',
    nadaEncendido: 'Nessun servizio o tunnel è acceso.',
  },
  fortaleza: {
    porQue: 'Perché',
    comoMejorar: 'Come migliorarla',
    tiempo: 'Tempo stimato per decifrarla se trapela un database che la contiene: {tiempo}.',
    menosDeUnSegundo: 'meno di un secondo',
    siglos: 'secoli',
  },
  analizadorUrl: {
    dominioReal: 'Dominio reale',
    avisoImitacion: 'Attenzione: il dominio reale è {dominio}, ma sembra imitare {marca}.',
    motivos: {
      marcaEnSubdominio: 'Il nome del marchio è davanti, come sottodominio di un altro dominio.',
      cifrasPorLetras: 'Usa cifre al posto delle lettere (1 per l, 0 per o…).',
      marcaEnOtroDominio:
        'Il dominio mescola il marchio con altre parole e non è quello ufficiale.',
    },
    avisoTld:
      'Il dominio termina in .{tld}, un’estensione molto usata nei link ingannevoli. Verifichi che sia chi dice di essere.',
  },
  descomprimir: {
    archivos: {
      one: '{n} file',
      few: '{n} file',
      many: '{n} file',
      other: '{n} file',
    },
    carpetas: {
      one: '{n} cartella',
      few: '{n} cartelle',
      many: '{n} cartelle',
      other: '{n} cartelle',
    },
    resumen: '{archivos} e {carpetas}',
    cancelado: 'Annullato. Quanto già estratto resta in {ruta} ({archivos}, {bytes}).',
    listo: 'Estratto in {ruta}: {archivos} ({bytes}).',
  },
  inicio: {
    ningunServicio: 'Nessun servizio installato · Installarne uno',
  },
  areaJuego: {
    cargarEjemplo: 'Carica un esempio',
    elijaUno: 'Scelga uno…',
    instaleRuntime: 'Installi {lenguaje} in Servizi › Versioni per poter eseguire.',
  },
  websocket: {
    noConecta:
      'Impossibile connettersi. Controlli l’indirizzo, la porta e che il server sia acceso (codice {codigo}).',
    perdida:
      'La connessione si è interrotta senza una chiusura regolare. Controlli che il server sia ancora acceso (codice {codigo}).',
  },
  cripto: {
    ayudaHash:
      'Un hash è un’impronta del testo: sempre uguale per lo stesso testo e non permette di recuperarlo. Serve a verificare che un file o un dato non sia cambiato.',
    ayudaBcrypt:
      'bcrypt è l’hash per conservare le password: è lento di proposito ed esce diverso ogni volta. Il costo stabilisce quanto impiega (10–12 è il valore abituale).',
    ayudaCodificar:
      'Base64 e la codifica URL cambiano il modo di scrivere un testo, non lo proteggono: chiunque può annullarle.',
    ayudaGenerar:
      'Identificatori univoci (UUID) per database e test, e una password casuale veloce.',
    ayudaJwt:
      'Un JWT è un pass firmato usato da molte API. Qui se ne legge il contenuto; la firma non viene verificata.',
    masContrasenas: 'Serve misurarne la robustezza o più opzioni?',
    abrirContrasenas: 'Apri Password',
  },
  ocr: {
    sinImagen: 'Scelga, incolli o trascini prima un’immagine.',
    sinIdiomaElegido: 'Selezioni almeno una lingua per leggere.',
    masIdiomas: 'Altre lingue…',
  },
  idioma: {
    parcialDetalle: 'Circa {porcentaje} tradotto; ciò che manca è mostrato in inglese.',
  },
  versiones: {
    finProximo: 'Fine del supporto {cuando}',
    noRecomendada:
      'Questa serie smetterà presto di ricevere patch di sicurezza: sconsigliata per i nuovi progetti.',
  },
  agentes: {
    detalles: 'Dettagli',
    programa: 'Programma',
    configuracion: 'File di configurazione',
  },
  diff: {
    marcadorOriginal: 'Incolli qui il testo originale…',
    marcadorModificado: 'Incolli qui la versione modificata…',
  },
  clienteHttp: {
    escribaUrl: 'Scriva un URL per inviare la richiesta.',
  },
};

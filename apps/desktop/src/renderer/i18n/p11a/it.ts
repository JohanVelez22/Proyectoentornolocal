import type { TextosP11a } from './es';

/** P11a (it). Misma forma que `es.ts`. */
export const p11aIt: TextosP11a = {
  buscar: {
    abrirUbicacion: 'Apri percorso',
    mas: 'Altre azioni',
    copiarRuta: 'Copia percorso',
    rutaCopiada: 'Percorso copiato',
    abrirTerminal: 'Apri terminale qui',
    comprimir: 'Comprimi…',
    descomprimir: 'Estrai…',
    atajos:
      '↑ ↓ per spostarsi; Invio apre il file nell’editor o mostra la cartella in Esplora file; Esc annulla o torna al testo.',
    filtrosActivos:
      'Ci sono filtri attivi (solo file o salta anche): potrebbero escludere ciò che cerca.',
    buscarSinFiltros: 'Cerca senza filtri',
  },
  comprimir: {
    titulo: 'Comprimere file e cartelle',
    ayuda:
      'L’archivio è sempre un file nuovo: non se ne sovrascrive mai uno esistente e i collegamenti non vengono seguiti.',
    pasos: {
      origen: 'Cosa comprimere',
      opciones: 'Opzioni',
      crear: 'Crea',
    },
    zona: 'Rilasci qui file o cartelle',
    faltaOrigen: 'Aggiunga almeno un file o una cartella.',
    formato: 'Formato',
    noDisponible: 'non disponibile su questo computer',
    nivel: 'Livello di compressione',
    niveles: {
      sin: 'Nessuna compressione (solo archiviazione)',
      rapido: 'Veloce',
      normal: 'Normale',
      maximo: 'Massimo (più lento)',
    },
    contrasena: 'Password (facoltativa)',
    repetir: 'Ripeta la password',
    noCoinciden: 'Le password non coincidono.',
    contrasenaAyuda:
      'Crittografia AES-256. La password non viene salvata da nessuna parte: se la dimentica, il contenuto non è recuperabile. I nomi dei file restano visibili.',
    contrasenaSoloZip: 'La password è disponibile solo per ZIP.',
    partes: 'Dividi in parti',
    sinDividir: 'Non dividere',
    personalizado: 'Altra dimensione…',
    tamParte: 'Dimensione di ogni parte (MB)',
    partesAyuda:
      'Vengono creati i file .001, .002… Per aprirli, ne scelga uno qualsiasi in Estrai: vengono uniti automaticamente.',
    excluir: 'Escludi (facoltativo)',
    excluirAyuda: 'Nomi o modelli separati da virgole. Esempio: node_modules, *.log',
    atras: 'Indietro',
    siguiente: 'Avanti',
    crear: 'Comprimi…',
    comprimiendo: 'Compressione…',
    cancelar: 'Annulla',
    resumenElementos: 'Elementi',
    resumenContrasena: 'Password',
    si: 'Sì (AES-256)',
    no: 'No',
    progreso: '{hechos} di {total} file · {bytes} di {totalBytes}',
    dividiendo: 'Divisione in parti…',
    listo: 'Archivio creato: {archivo}',
    listoPartes: 'Creato in {n} parti. La prima è {archivo}',
    excluidos: 'Esclusi dai suoi modelli: {n}.',
    cancelado: 'Annullato. Non è stato creato alcun file.',
    abrirCarpeta: 'Apri cartella',
    otro: 'Comprimi altro',
  },
  ayuda: {
    errorTitulo: 'Operazione non riuscita',
    pedir: 'Chiedi aiuto a Zen-Pas',
    pregunta:
      'Usando «{herramienta}» in WolfCore Dev è comparso questo errore: «{error}». Che cosa significa e come lo risolvo?',
  },
  descomprimir: {
    ayuda:
      'Scelga un archivio o lo rilasci qui. Prima di estrarre può vederne il contenuto, selezionare che cosa estrarre e verificare che non sia danneggiato. Nulla viene scritto fuori dalla cartella di destinazione.',
    formatos:
      'Apre ZIP (anche con password), 7z, RAR, tar, tar.gz, tar.bz2, tar.xz e tar.zst, e gli archivi divisi in parti (.001, .002…). I 7z e i RAR protetti da password non si possono aprire qui.',
    pasos: {
      archivo: 'Archivio',
      contenido: 'Contenuto e opzioni',
      extraer: 'Estrai',
    },
    cifradas: 'Alcune voci sono protette da password: la inserisca per estrarre o verificare.',
    contrasena: 'Password',
    faltaContrasena: 'Inserisca la password dell’archivio.',
    conCandado: 'con password',
    soloMarcado: 'Estrai solo gli elementi selezionati',
    marcados: 'Selezionati: {n}',
    marcarTodo: 'Seleziona tutto',
    desmarcarTodo: 'Deseleziona tutto',
    faltaSeleccion: 'Selezioni almeno un elemento.',
    colMarca: 'Estrai',
    probar: 'Verifica',
    probando: 'Verifica in corso…',
    pruebaOk: 'Nessun errore: {archivos} verificati ({bytes}).',
    pruebaMal: 'L’archivio è danneggiato. Voci con errori: {n}.',
    pruebaCancelada: 'Verifica annullata.',
    conflictos: 'Se un file esiste già',
    politica: {
      preguntar: 'Chiedi prima di sovrascrivere',
      sobrescribir: 'Sovrascrivi',
      renombrar: 'Mantieni entrambi (rinomina il nuovo)',
      omitir: 'Salta quelli già esistenti',
    },
    renombrados: 'Rinominati per non sovrascrivere nulla: {n}.',
    saltados: 'Saltati perché già esistenti: {n}.',
    abrirCarpeta: 'Apri cartella',
    nombresTar:
      'Con 7z, RAR e tar le lettere accentate possono apparire errate in questo elenco; all’estrazione i nomi sono corretti.',
  },
  origen: {
    sinMarca:
      'Questo file era contrassegnato come scaricato da Internet, ma la cartella di destinazione non supporta tale contrassegno (succede con unità FAT, exFAT o di rete): {n} file ne sono rimasti privi e Windows non avviserà all’apertura. Li controlli prima di aprirli o eseguirli.',
  },
  errores: {
    'herramientas.descomprimir_contrasena': 'La password non è corretta.',
    'herramientas.descomprimir_falta_contrasena':
      'L’archivio è protetto da password: la inserisca per continuare.',
    'herramientas.descomprimir_partes': 'Manca una parte dell’archivio: {nombre}.',
    'herramientas.descomprimir_seleccion': 'Non è selezionato nulla da estrarre.',
    'herramientas.comprimir_formato': 'Questo computer non può creare archivi {formato}.',
    'herramientas.comprimir_sin_confirmar': 'La compressione non è stata confermata.',
    'herramientas.comprimir_invalido': 'Un’opzione di compressione non è valida.',
    'herramientas.comprimir_contrasena_formato': 'La password è supportata solo per ZIP.',
    'herramientas.comprimir_partes':
      'Ci sarebbero più di {maximo} parti: scelga una dimensione maggiore per ogni parte.',
    'herramientas.comprimir_fallo': 'Impossibile creare l’archivio: {detalle}',
    'herramientas.comprimir_ocupado': 'È già in corso una compressione.',
  },
};

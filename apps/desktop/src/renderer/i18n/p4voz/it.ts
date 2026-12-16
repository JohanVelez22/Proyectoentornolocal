import type { TextosP4Voz } from './es';

/** P4a (it). Misma forma que `es.ts`. */
export const p4vozIt: TextosP4Voz = {
  lista: {
    titulo: 'Tutte le voci',
    intro:
      'Un unico elenco con le voci di questo computer e, se configura un fornitore, quelle del cloud. Filtri per fornitore, lingua o luogo in cui viene generato l’audio.',
    filtroProveedor: 'Fornitore',
    filtroIdioma: 'Lingua',
    filtroOrigen: 'Dove viene generato',
    todosProveedores: 'Tutti i fornitori',
    todosIdiomas: 'Tutte le lingue',
    origenTodos: 'Questo computer e il cloud',
    origenLocal: 'Solo su questo computer',
    origenNube: 'Solo nel cloud',
    proveedores: {
      local: 'Voci naturali (Kokoro e Piper)',
      windows: 'Voci di Windows',
      azure: 'Azure AI Speech',
      elevenlabs: 'ElevenLabs',
    },
    recomendada: 'Consigliata',
    recomendadaAyuda: 'La voce più naturale disponibile per questa lingua.',
    variosIdiomas: 'Più lingue',
    generos: { f: 'Femminile', m: 'Maschile' },
    enEquipo: 'Su questo computer',
    enNube: 'Cloud',
    enNubeAyuda: 'Il testo letto esce da questo computer verso il fornitore.',
    escuchar: 'Ascolta',
    detener: 'Ferma',
    usar: 'Usa',
    enUso: 'In uso',
    falta: {
      programa: 'Manca il programma vocale',
      descarga: 'Non ancora scaricata',
      configurar: '{proveedor} non è configurato',
    },
    descargar: 'Scarica',
    instalarPrograma: 'Installa il programma',
    configurar: 'Configura',
    vacia: 'Nessuna voce corrisponde a questi filtri.',
    mostrarMas: 'Mostra altre {n}',
    actualizar: 'Aggiorna',
    errorNube: 'Impossibile ottenere le voci di {proveedor}: {motivo}',
    noSuena: 'Impossibile riprodurre l’audio.',
    sinVozLocal: {
      licencia:
        'Non c’è una voce locale per {idioma}: quelle esistenti non hanno una licenza che consenta l’uso commerciale. Usi una voce di Windows o un fornitore di voci.',
      motor:
        'Non c’è una voce locale per {idioma}: il programma vocale non lo pronuncia ancora bene. Usi una voce di Windows o un fornitore di voci.',
      ninguna:
        'Non esiste ancora una voce locale per {idioma} che si possa offrire. Usi una voce di Windows o un fornitore di voci.',
    },
    windowsNota:
      'Le voci di Windows sono già nel computer: non si scarica nulla e nulla ne esce. Le voci naturali dell’Assistente vocale non compaiono perché Windows non le offre alle altre app.',
  },
  proveedores: {
    titulo: 'Fornitori di voci',
    intro:
      'Sono facoltativi. Senza configurarne nessuno, tutto viene letto con le voci di questo computer.',
    azureAyuda:
      'Usi la regione e una chiave della sua risorsa Azure AI Speech (per esempio, la regione eastus).',
    elevenAyuda: 'Usi una chiave API del suo account ElevenLabs.',
    region: 'Regione',
    clave: 'Chiave',
    claveNueva: 'Incolli qui la chiave',
    claveGuardada: 'Salvata e cifrata. Ne scriva un’altra per cambiarla.',
    aviso:
      'Con una voce di {proveedor}, il testo letto viene inviato a {destino}. I percorsi e ciò che sembra una chiave non vengono inviati. Può avere un costo sul suo account.',
    acepto: 'Capisco che il testo esce da questo computer',
    guardar: 'Salva',
    quitar: 'Rimuovi',
    confirmarQuitar: 'Rimuovere {proveedor} ed eliminare la sua chiave da questo computer?',
    guardado: '{proveedor} è stato salvato.',
    quitado: '{proveedor} è stato rimosso insieme alla sua chiave.',
    estado: {
      listo: 'Pronto all’uso',
      sinRegion: 'Manca la regione',
      sinClave: 'Manca la chiave',
      sinAceptar: 'L’avviso non è stato accettato',
      sinConfigurar: 'Non configurato',
    },
    motivo: {
      region: 'Scriva la regione della sua risorsa.',
      regionForma: 'La regione va in minuscolo e senza spazi, come eastus.',
      clave: 'Incolli la chiave.',
      aviso: 'Spunti la casella dell’avviso.',
    },
  },
  grupos: { windows: 'Voci di Windows', azure: 'Azure AI Speech', elevenlabs: 'ElevenLabs' },
};

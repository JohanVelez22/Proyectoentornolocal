import type { TextosP6 } from './es';

/** «Preparare l’IA locale», P6 (it). Stessa forma di `es.ts`. */
export const p6It: TextosP6 = {
  titulo: 'Preparare l’IA locale',
  intro:
    'Zen-Pas e la Chat possono rispondere dal Suo computer, senza inviare nulla a internet. Questa guida installa Ollama, scarica i modelli adatti al Suo computer e li lascia pronti. Non viene scaricato nulla finché non lo chiede Lei.',
  abrir: 'Preparare l’IA locale',
  abrirDetalle:
    'Una guida in sei passaggi: installare Ollama, scegliere i modelli in base al Suo computer e provarli.',
  ahoraNo: 'Non ora',
  ahoraNoDetalle: 'Può tornare a questa guida quando vuole in IA › Modelli locali.',
  terminar: 'Termina',
  cargando: 'Lettura del Suo computer…',
  errorLeer: 'Non è stato possibile leggere il Suo computer. Prema «Controlla di nuovo».',
  completo:
    'L’IA locale è pronta. Zen-Pas e la Chat possono ora rispondere senza uscire dal Suo computer.',
  instalar: {
    titulo: 'Installare Ollama',
    explicacion:
      'Ollama è il programma gratuito che fa funzionare i modelli sul Suo computer. Viene salvato nella cartella di WolfCore Dev e non modifica altro.',
    hecho: (version: string) => `Ollama ${version} installato`,
    hechoSinVersion: 'Ollama installato',
    hechoExterno: 'Viene usato l’Ollama già presente sul Suo computer',
    accion: 'Installa Ollama',
    huella: (version: string) =>
      `Ollama ${version} viene scaricato dalla sua pagina ufficiale e la sua impronta SHA-256 viene verificata prima dell’uso.`,
    sinHuella:
      'Al momento non c’è una versione di Ollama con impronta SHA-256 pubblicata, quindi non viene installata da questa guida. Può verificarlo in Servizi.',
    irServicios: 'Apri Servizi',
    fallo:
      'Non è stato possibile installare Ollama. Controlli la connessione a internet e riprovi.',
  },
  iniciar: {
    titulo: 'Avviare Ollama',
    explicacion:
      'Ollama deve essere acceso per scaricare e usare i modelli. Ascolta solo su questo computer (127.0.0.1).',
    hecho: 'Ollama è acceso',
    hechoExterno: 'Il Suo Ollama è già acceso',
    accion: 'Avvia Ollama',
    fallo: 'Ollama non si è avviato. Apra Servizi per vedere cosa è successo e riprovi.',
  },
  elegir: {
    titulo: 'Scegliere i modelli',
    explicacion:
      'Viene consigliato un livello in base alla memoria del Suo computer. Può cambiare livello o deselezionare ciò che non vuole.',
    hecho: (n: number, tam: string) =>
      n === 1 ? `1 modello da scaricare · ${tam}` : `${n} modelli da scaricare · ${tam}`,
    hechoNada: 'I modelli sono già scaricati',
    niveles: {
      ligero: {
        nombre: 'Leggero',
        porQue: 'Per computer con 8 GB di RAM: risponde rapidamente a domande semplici.',
      },
      equilibrado: {
        nombre: 'Equilibrato',
        porQue:
          'Per 16 GB di RAM o una scheda grafica da 8 GB: buon equilibrio tra qualità e velocità.',
      },
      potente: {
        nombre: 'Potente',
        porQue:
          'Per 32 GB di RAM o una scheda grafica da 16 GB: le risposte migliori, in cambio di più spazio.',
      },
    },
    nivelesGrupo: 'Livello',
    ocupa: (tam: string) => `Occupa ${tam}.`,
    yaTodo: 'Lo ha già scaricato.',
    recomendado: 'Consigliato',
    noCabe: (ram: number, vram: number, tiene: string) =>
      `Richiede ${ram} GB di RAM o una scheda grafica da ${vram} GB; il Suo computer ha ${tiene}.`,
    noCabeSinTarjeta: (ram: number, tiene: string) =>
      `Richiede ${ram} GB di RAM; il Suo computer ha ${tiene}.`,
    ramDe: (ram: string) => `${ram} di RAM`,
    ramYTarjeta: (ram: string, vram: string) => `${ram} di RAM e una scheda grafica da ${vram}`,
    memoriaDesconocida: 'una memoria che non è stato possibile leggere',
    motivo: {
      vram: (nivel: string, vram: string) =>
        `Si consiglia il livello ${nivel} perché la Sua scheda grafica ha ${vram} di memoria.`,
      ram: (nivel: string, ram: string) =>
        `Si consiglia il livello ${nivel} perché il Suo computer ha ${ram} di RAM.`,
      insuficiente:
        'Il Suo computer non ha memoria sufficiente perché un modello locale risponda bene: servono almeno 8 GB di RAM.',
      desconocido:
        'Non è stato possibile leggere la memoria del Suo computer, quindi non viene consigliato alcun livello. Può scegliere i modelli a mano.',
    },
    nube: 'Può usare Zen-Pas e la Chat con un fornitore nel cloud: serve solo una chiave.',
    irNube: 'Apri IA › Cloud',
    modelos: 'Modelli di questo livello',
    usos: { chat: 'Conversare', codigo: 'Programmare', incrustaciones: 'Cercare nei documenti' },
    idiomas: { multilingue: 'Più lingue', ingles: 'Meglio in inglese' },
    alternativa: 'Altra opzione',
    yaDescargado: 'Già scaricato',
    noCabeModelo: (ram: number) => `Richiede ${ram} GB di RAM: sarà lento o non si caricherà`,
    descarga: (tam: string, necesario: string) =>
      `Download: ${tam}. Spazio libero necessario: ${necesario}.`,
    libre: (libre: string) => `Libero sul disco dei modelli: ${libre}.`,
    libreDesconocido: 'Non è stato possibile leggere lo spazio libero del disco dei modelli.',
    sinDisco: 'Non c’è spazio sufficiente. Deselezioni un modello o liberi spazio sul disco.',
    sinChat: 'Selezioni almeno un modello per conversare.',
    sinNivel: 'Scelga prima un livello.',
    confirmar: 'Usa questa selezione',
    cambiar: 'Cambia la selezione',
    aMano: 'Scegli i modelli a mano',
    externo:
      'L’Ollama che risponde non è quello di WolfCore Dev e i suoi modelli sono gestiti da quel programma. Per scaricare da qui, installi e avvii l’Ollama di WolfCore Dev in Servizi.',
  },
  descargar: {
    titulo: 'Scaricare i modelli',
    explicacion:
      'Vengono scaricati uno alla volta dalla libreria ufficiale di Ollama. Nel frattempo può continuare a usare l’applicazione.',
    hecho: (n: number) => (n === 1 ? '1 modello pronto' : `${n} modelli pronti`),
    accion: (tam: string) => `Scarica ${tam}`,
    continuar: 'Continua il download',
    cancelar: 'Annulla il download',
    estados: {
      cola: 'In coda',
      descargando: 'Download in corso',
      listo: 'Scaricato',
      cancelado: 'Annullato',
      error: 'Download non riuscito',
    },
    avance: (hecho: string, total: string) => `${hecho} di ${total}`,
    progresoDe: (modelo: string) => `Download di ${modelo}`,
    fallo:
      'Un download non è terminato. Ciò che è già stato scaricato viene conservato: riprovi per continuare da dove si era fermato.',
  },
  asignar: {
    titulo: 'Assegnare i modelli',
    explicacion:
      'Scelga quale modello usa ogni parte dell’applicazione. Potrà cambiarlo in seguito nel selettore del modello di ciascuna.',
    zenpas: 'Zen-Pas (l’assistente)',
    chat: 'Chat',
    incrustaciones: 'Ricerca nei documenti',
    ninguno: 'Nessuno',
    notaIncrustaciones: 'Resta scelto per la ricerca nei Suoi documenti; non serve per conversare.',
    accion: 'Usa questi modelli',
    sinModelo: 'Scelga un modello per Zen-Pas e un altro per la Chat.',
    hecho: (zenpas: string, chat: string) => `Zen-Pas: ${zenpas} · Chat: ${chat}`,
  },
  probar: {
    titulo: 'Provare',
    explicacion:
      'Una domanda breve per verificare che il modello risponda sul Suo computer. La prima volta richiede più tempo perché il modello viene caricato in memoria.',
    pregunta: 'Risponda in una sola frase: che cos’è un server web?',
    laPregunta: 'Domanda',
    accion: 'Esegui la prova',
    repetir: 'Ripeti la prova',
    pensando: 'Il modello sta rispondendo…',
    respuesta: 'Risposta',
    hecho: (modelo: string, segundos: string) => `${modelo} ha risposto in ${segundos} s`,
    fallo: 'Il modello non ha risposto. Controlli che Ollama sia ancora acceso e riprovi.',
  },
  auto: {
    opcion: 'Preparare l’IA locale',
    detalle: (modelo: string, tam: string) =>
      `Al termine viene installato Ollama e scaricato ${modelo} (${tam}). Zen-Pas e la Chat risponderanno dal Suo computer, senza inviare nulla a internet.`,
    detalleYa: (modelo: string) =>
      `Ha già ${modelo}: al termine viene assegnato a Zen-Pas e alla Chat, senza scaricare nulla.`,
    cambiar: 'Può deselezionarla ora, oppure cambiare modello in seguito in IA › Modelli locali.',
    titulo: 'IA locale',
    fases: {
      instalar: 'Installazione di Ollama…',
      iniciar: 'Avvio di Ollama…',
      descargar: 'Download del modello…',
      asignar: 'Assegnazione del modello…',
    },
    lista: (modelo: string) => `L’IA locale è pronta: Zen-Pas e la Chat usano ${modelo}.`,
    cancelar: 'Annulla',
    cancelada:
      'La preparazione dell’IA locale è stata annullata. Ciò che è già stato scaricato viene conservato.',
    reintentar: 'Riprova',
    despues: 'Può farlo anche in seguito in IA › Modelli locali.',
    sigue:
      'Può chiudere questa finestra: la preparazione continua e l’avanzamento è visibile in IA › Modelli locali.',
  },
};

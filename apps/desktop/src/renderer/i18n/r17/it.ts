import type { TextosR17 } from './es';

export const r17It: TextosR17 = {
  zenpas: {
    ayuda:
      'Sono Zen-Pas, l’assistente di WolfCore Dev. Può parlarmi di tutto e chiedermi delle cose: «ricordami di chiamare Ana domani alle 17», «imposta un timer di 10 minuti», «annota comprare il caffè». Io lo preparo e lei lo conferma con un pulsante.',
    nota: 'Prepara promemoria, sveglie, note e servizi; nulla avviene senza la sua conferma.',
    listo: 'È pronto. Lo controlli e lo confermi:',
    grupo: 'Azione proposta da Zen-Pas',
    tipos: {
      recordatorio: 'Promemoria',
      evento: 'Evento del calendario',
      alarma: 'Sveglia',
      temporizador: 'Timer',
      nota: 'Nota',
      herramienta: 'Apri strumento',
      servicio: 'Servizio',
    },
    hacer: {
      recordatorio: 'Crea promemoria',
      evento: 'Crea evento',
      alarma: 'Crea sveglia',
      temporizador: 'Avvia timer',
      nota: 'Salva nota',
      herramienta: 'Apri',
    },
    operaciones: {
      iniciar: 'Avvia',
      detener: 'Arresta',
      reiniciar: 'Riavvia',
    },
    repite: {
      diaria: 'Ogni giorno',
      semanal: 'Ogni settimana',
      mensual: 'Ogni mese',
    },
    proximaVez: 'Suona una volta, la prossima volta che sarà quell’ora',
    duracion: (minutos: number) => `${minutos} min`,
    haciendo: 'Un momento…',
    hecho: 'Fatto',
    estaEn: 'Si trova in',
    ver: 'Vedi',
    descartar: 'Ignora',
    descartada: 'Ignorato: non è stato fatto nulla.',
    paso: 'Quell’ora è già passata. Me lo chieda di nuovo con un’ora futura.',
    servicioAusente: 'Quel servizio non è installato.',
    instalar: 'Vedi cosa manca da installare',
  },
  sandbox: {
    windowsTexto:
      'Se preferisce attivarla da sé, apra la finestra Funzionalità Windows e selezioni questa opzione:',
    guiaTitulo: 'Cosa selezionare, passo dopo passo',
    guiaMarque:
      'Cerchi «Sandbox di Windows» (in inglese, «Windows Sandbox») e selezioni la casella. Non serve altro.',
    guiaSiGris:
      'Se la casella è grigia, bisogna prima attivare la virtualizzazione nel BIOS o UEFI del computer.',
  },
  ia: {
    configurarPasos: 'Configura passo dopo passo',
    ocultarPasos: 'Nascondi i passaggi',
    pasosOmni: 'Configurare OmniRoute, passo dopo passo',
    segunLmStudio: 'Secondo LM Studio.',
    estimadoNombre: 'Stimato dal nome del modello.',
  },
  motores: {
    titulo: 'Motori di container',
    descripcion: {
      docker: 'Il più usato e con più documentazione. Docker Desktop include già Compose.',
      podman: 'Libero e leggero. Non richiede un account né un servizio sempre attivo.',
    },
    enUso: 'È quello che sta usando',
    usar: (motor: string) => `Usa ${motor}`,
    instalar: (motor: string) => `Installa ${motor} passo dopo passo`,
    ponerEnMarcha: 'Metti in funzione',
  },
  inicio: {
    pasos: {
      servidor: 'Il programma che mostra le sue pagine su questo computer.',
      stack: 'Il linguaggio e il database dei suoi progetti.',
      https: 'Il lucchetto dei browser, anche in locale.',
      sitio: 'Una pagina sua per verificare che tutto funzioni.',
    },
    siguiente: 'Prossimo passaggio',
    pendiente: 'Da fare',
  },
  edicion: {
    titulo: 'Da Windows Home a Windows Pro',
    actual: 'Quella che ha ora',
    paraCasa: 'Per l’uso in casa',
    paraTrabajar: 'Per lavorare e programmare',
    queGana: 'Cosa aggiunge Windows Pro',
    yaTiene: 'Cosa può già usare con Windows Pro',
    ventajas: {
      bitlocker: 'Cifra il disco: se rubano il computer, i suoi file non si leggono.',
      hyperv: 'Macchine virtuali incluse in Windows.',
      sandbox: 'Un Windows usa e getta per provare programmi senza rischi.',
      remoto: 'Accedere a questo computer da un altro.',
    },
    pasoCambiar: 'Cambiare edizione',
    pasoActivar: 'Attivare Windows Pro',
  },
  telegramAgenda: 'Promemoria, note e sveglie: creare, modificare ed eliminare',
};

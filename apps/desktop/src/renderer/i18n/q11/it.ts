import type { TextosQ11 } from './es';

/** Ronda Q11 (it): modo «Hablar», regla del Chat y guardar código. Misma forma que `es.ts`. */
export const q11It: TextosQ11 = {
  hablar: {
    boton: 'Parla',
    abrir: 'Conversare a voce',
    parar: 'Ferma',
    pararAyuda: 'Termina la conversazione a voce (Esc)',
    region: 'Conversazione a voce',
    estados: {
      escuchando: 'In ascolto…',
      transcribiendo: 'Trascrizione…',
      pensando: 'Sto pensando…',
      hablando: 'Sto parlando…',
    },
    pistas: {
      escuchando: 'Parli quando vuole; quando smette di parlare, viene inviato.',
      transcribiendo: 'Conversione della sua voce in testo.',
      pensando: 'Preparo la risposta. Parli per interrompere.',
      hablando: 'Parli per interrompere.',
    },
    manosLibres: 'Mani libere',
    manosLibresAyuda: 'Finita la risposta, torna ad ascoltare da solo.',
    nivel: 'Livello del microfono',
    noEntendido: 'Non ho capito. Può ripetere.',
    detenido: {
      silencio: 'Non ho sentito nulla per un po’ e ho smesso di ascoltare.',
      microfono:
        'Impossibile usare il microfono. Controlli che sia collegato e che Windows ne consenta l’uso.',
      pausa: 'Legga l’avviso sullo schermo e prema di nuovo Parla.',
      error: 'La conversazione a voce si è fermata per un errore.',
    },
    sinTranscripcionTitulo: 'Manca la trascrizione vocale',
    sinTranscripcionTexto:
      'Per parlare con l’assistente bisogna convertire la sua voce in testo. La configuri in IA › Voce; con un modello locale funziona senza internet.',
    configurar: 'Configura la trascrizione vocale',
    vozSistema:
      'Risponde con la voce di sistema. Per una voce più naturale, scelga una voce neurale in IA › Voce.',
    soloTexto:
      'Questo computer non ha una voce per leggere ad alta voce: la risposta sarà solo sullo schermo.',
    cerrar: 'Chiudi',
  },
  chat: {
    fueraDeNormas:
      'Questa domanda è fuori dalle regole della Chat. Per aiuto con WolfCore Dev, chieda a Zen-Pas.',
    abrirZenPas: 'Apri Zen-Pas',
    guardarArchivo: 'Salva come file',
    guardarArchivoAyuda: 'Salva questo codice in un file del suo computer',
    archivoGuardado: 'File salvato.',
    pegarAyuda: 'Incolli catture con Ctrl+V o trascini file nella conversazione.',
  },
};

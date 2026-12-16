import type { TextosQ11 } from './es';

/** Ronda Q11 (en): modo «Hablar», regla del Chat y guardar código. Misma forma que `es.ts`. */
export const q11En: TextosQ11 = {
  hablar: {
    boton: 'Talk',
    abrir: 'Talk by voice',
    parar: 'Stop',
    pararAyuda: 'End the voice conversation (Esc)',
    region: 'Voice conversation',
    estados: {
      escuchando: 'Listening…',
      transcribiendo: 'Transcribing…',
      pensando: 'Thinking…',
      hablando: 'Speaking…',
    },
    pistas: {
      escuchando: 'Speak whenever you like; it is sent when you stop talking.',
      transcribiendo: 'Turning your voice into text.',
      pensando: 'Preparing the answer. Speak to interrupt.',
      hablando: 'Speak to interrupt.',
    },
    manosLibres: 'Hands-free',
    manosLibresAyuda: 'When the answer ends, it listens again on its own.',
    nivel: 'Microphone level',
    noEntendido: "I didn't catch that. Please say it again.",
    detenido: {
      silencio: 'I heard nothing for a while and stopped listening.',
      microfono:
        'The microphone could not be used. Check that it is connected and that Windows allows it.',
      pausa: 'Check the notice on screen and press Talk again.',
      error: 'The voice conversation stopped because of an error.',
    },
    sinTranscripcionTitulo: 'Speech to text is missing',
    sinTranscripcionTexto:
      'To talk with the assistant, your voice has to be turned into text. Set it up in AI › Voice; with a local model it works offline.',
    configurar: 'Set up speech to text',
    vozSistema:
      'It answers with the system voice. For a more natural voice, choose a neural voice in AI › Voice.',
    soloTexto: 'This computer has no voice to read aloud: the answer will only be shown on screen.',
    cerrar: 'Close',
  },
  chat: {
    fueraDeNormas:
      'This question is outside the Chat rules. For help with WolfCore Dev, ask Zen-Pas.',
    abrirZenPas: 'Open Zen-Pas',
    guardarArchivo: 'Save as file',
    guardarArchivoAyuda: 'Save this code to a file on your computer',
    archivoGuardado: 'File saved.',
    pegarAyuda: 'Paste screenshots with Ctrl+V or drag files into the conversation.',
  },
};

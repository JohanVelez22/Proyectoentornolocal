/**
 * Textos de la ronda Q11, en español (forma de referencia): el modo «Hablar» (conversación por
 * voz con Zen-Pas y el Chat), la regla del Chat y «Guardar como archivo» de un bloque de código.
 * Cada idioma tiene su archivo hermano con la misma forma; el diccionario lo incorpora en `q11`.
 */
export const q11Es = {
  hablar: {
    boton: 'Hablar',
    abrir: 'Conversar por voz',
    parar: 'Parar',
    pararAyuda: 'Terminar la conversación por voz (Esc)',
    region: 'Conversación por voz',
    estados: {
      escuchando: 'Escuchando…',
      transcribiendo: 'Transcribiendo…',
      pensando: 'Pensando…',
      hablando: 'Hablando…',
    },
    pistas: {
      escuchando: 'Hable cuando quiera; al callarse, se envía.',
      transcribiendo: 'Convirtiendo su voz en texto.',
      pensando: 'Preparando la respuesta. Hable para interrumpir.',
      hablando: 'Hable para interrumpir.',
    },
    manosLibres: 'Manos libres',
    manosLibresAyuda: 'Al terminar la respuesta, vuelve a escuchar solo.',
    nivel: 'Nivel del micrófono',
    noEntendido: 'No le he entendido. Puede repetirlo.',
    detenido: {
      silencio: 'No oí nada en un rato y dejé de escuchar.',
      microfono:
        'No se pudo usar el micrófono. Revise que esté conectado y que Windows permita usarlo.',
      pausa: 'Revise el aviso en pantalla y vuelva a pulsar Hablar.',
      error: 'La conversación por voz se detuvo por un error.',
    },
    sinTranscripcionTitulo: 'Falta la voz a texto',
    sinTranscripcionTexto:
      'Para hablar con el asistente hay que convertir su voz en texto. Configúrelo en IA › Voz; con un modelo local funciona sin internet.',
    configurar: 'Configurar voz a texto',
    vozSistema:
      'Responde con la voz del sistema. Para una voz más natural, elija una voz neuronal en IA › Voz.',
    soloTexto: 'Este equipo no tiene voz para leer en alto: la respuesta se verá solo en pantalla.',
    cerrar: 'Cerrar',
  },
  chat: {
    fueraDeNormas:
      'Esta pregunta está fuera de las normas del Chat. Para ayuda con WolfCore Dev, pregunte a Zen-Pas.',
    abrirZenPas: 'Abrir Zen-Pas',
    guardarArchivo: 'Guardar como archivo',
    guardarArchivoAyuda: 'Guardar este código en un archivo de su equipo',
    archivoGuardado: 'Archivo guardado.',
    pegarAyuda: 'Pegue capturas con Ctrl+V o arrastre archivos a la conversación.',
  },
};

export type TextosQ11 = typeof q11Es;

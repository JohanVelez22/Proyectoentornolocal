/** Textos de la ronda de avisos, reloj, chat y GitHub (17 de diciembre). */
import type { TextosR19 } from './es';

export const r19En: TextosR19 = {
  avisos: {
    filtrar: 'Filter notifications',
    todos: 'All',
    error: 'Errors',
    aviso: 'Warnings',
    info: 'Information',
    sinLeer: 'Unread',
    nada: 'There are no notifications of this type.',
  },
  tonos: {
    elegir: 'Choose the tone',
    fuerte: 'loud',
    probar: 'Test',
    detener: 'Stop',
  },
  hora: {
    formato: 'Time format',
    formatoAyuda: 'How times read across the program: 5:00 PM or 17:00.',
    automatico: 'Automatic',
    doce: '12 h',
    veinticuatro: '24 h',
    horas: 'Hours',
    minutos: 'Minutes',
  },
  cercanos: {
    titulo: 'Coming up',
    ver: 'View in Agenda',
    tarde: 'Remind me later',
    hora: 'Hide until it’s time',
    insistir: 'Keep reminding me beforehand',
    insistirAyuda:
      'For the two days before, it appears when you open the program and every four hours, daytime only, until you respond or the time comes.',
    evento: 'Remind me about this event',
    eventoAyuda: 'On the two days before and, if it has a time, also 1 hour and 10 minutes before.',
  },
  bot: {
    reservado:
      "That information isn't allowed: I keep it private to respect the integrity of the project. I'll gladly explain how to use any part of WolfCore Dev.",
    esto: 'Here is what you have saved:',
    nada: 'You have nothing saved for now.',
    mas: (n: number): string => `and ${n} more`,
    abrir: 'Open',
    apagada: 'off',
    yaTieneAntes:
      'Before creating it I checked what you already have, and there is something very similar:',
    yaTiene: 'You already have it',
    deTodosModos: 'Create anyway',
    yaEnMarcha: 'It is already running.',
    yaDetenido: 'It is already stopped.',
    alModelo: 'Not what I meant: send it to the model',
  },
  chat: {
    guardarTodos: (n: number): string => `Save all ${n} files`,
    guardarTodosAyuda:
      'Choose a folder: they are all saved with their names and nothing is replaced.',
    guardados: (n: number): string => `${n} files saved`,
    guardarRespuesta: 'Save as…',
    guardado: 'Saved',
    formatos: {
      docx: 'Word document',
      pdf: 'PDF',
      xlsx: 'Excel (the tables)',
      html: 'Web page (HTML)',
      md: 'Markdown',
    },
  },
  githubFicha: {
    nombre: 'GitHub',
    descripcion:
      'Stars, reported issues, comments, changes, branches and downloads of your repositories, without opening the site.',
  },
  github: {
    conectar:
      'Connect your account to see how your repositories are doing. It only reads: nothing is published without your confirmation.',
    buscar: 'Search repositories',
    seguir: 'Follow',
    seguirAyuda: 'Follow any repository: type owner/name or paste its address.',
    dejar: 'Unfollow',
    siguiendo: 'Following',
    perdido: (repo: string): string =>
      `GitHub can no longer find ${repo}: it may have been renamed, made private or deleted.`,
    vacio: 'There are no repositories yet. Publish a project from Projects or follow one.',
    volver: 'All repositories',
    privado: 'Private',
    publico: 'Public',
    abrir: 'Open on GitHub',
    consultado: (cuando: string): string => `Checked: ${cuando}`,
    cifras: {
      estrellas: 'Stars',
      descargas: 'Downloads',
      problemas: 'Open issues',
      propuestas: 'Open pull requests',
      copias: 'Forks',
      observadores: 'Watchers',
      visitas: 'Visits (14 days)',
    },
    visitantes: (n: number): string => `${n} different people`,
    pestanas: {
      conversaciones: 'Issues and pull requests',
      cambios: 'Changes',
      ramas: 'Branches',
      versiones: 'Releases',
      estrellas: 'Latest stars',
    },
    filtro: {
      titulo: 'What to show',
      abiertos: 'Open',
      cerrados: 'Closed',
      todos: 'All',
    },
    tipo: {
      problema: 'Issue',
      propuesta: 'Pull request',
    },
    estado: {
      abierto: 'Open',
      cerrado: 'Closed',
      fusionado: 'Merged',
    },
    sinConversaciones: 'Nothing here: nobody has reported anything like this.',
    sinVersiones: 'This repository has not published any releases.',
    sinEstrellas: 'Nobody has starred it yet, or GitHub does not show who.',
    principal: 'Main',
    previa: 'Pre-release',
    descargas: (n: string): string => `${n} downloads`,
    comentarios: (n: number): string => `${n} comments`,
    anteriores: (n: number): string => `There are ${n} earlier comments: see them on GitHub.`,
    sinTexto: 'No description.',
    responder: 'Your reply',
    publicar: 'Post reply',
    confirmar: (repo: string, usuario: string): string =>
      `It will be posted on ${repo} with your account (${usuario}), and anyone who can see the repository will see it.`,
    publicada: 'Reply posted',
    bloqueada: 'This conversation is locked.',
    verTodo: 'See stars, branches and releases',
    deOtros: 'What other people write on GitHub is shown as is; nothing opens by itself.',
    archivos: 'Files',
  },
  ia: {
    pensar: 'Think harder',
    pensarSi:
      'Think harder is on: the model reasons before answering and takes longer. Click for direct answers.',
    pensarNo:
      'The model answers directly (fastest). Click to make it think harder on difficult questions.',
    masModelos: 'More models',
    claveGratis: 'Use a free key…',
    respaldo: (p: string): string => `This computer’s model answered because ${p} could not.`,
    suscripcion: (donde: string): string =>
      `Already paying for Claude, ChatGPT or Gemini? Those subscriptions work with their official programs, in ${donde}. The chat and the assistant use API keys (some are free) or a model on this computer.`,
    supertonic: (i: string): string =>
      `4 voices that speak ${i}. Less than half the size of Kokoro, and faster.`,
    geminiGratis:
      'Very natural voices, free with a Google AI Studio key, with a daily limit. On the free tier, Google may use the texts to improve its products.',
    lecturaIntro:
      "By default, answers are read aloud on this computer. If you prefer a voice from Google Gemini (free with your key), OpenAI or another compatible provider, choose it here. The Telegram bot keeps answering with this computer's voices.",
    lecturaSinProveedor:
      'There is no provider with voices. Add Google Gemini (free with an AI Studio key), OpenAI or a compatible one that offers /audio/speech.',
    lecturaAgregar:
      'Google Gemini has free voices and OpenAI offers its own (gpt-4o-mini-tts): in “Add provider” choose either one.',
  },
};

import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en inglés. Misma forma que `es.ts`. */
export const telegramPantallaEn: TextosTelegramPantalla = {
  descripcion:
    'Your Telegram bot: connection, conversation, answering model and events. This part only answers questions: it does not run actions from the chat.',
  etiquetaPestanas: 'Telegram sections',
  pestanas: {
    conexion: 'Connection',
    conversacion: 'Conversation',
    modelo: 'Model',
    eventos: 'Events',
  },
  proximamente: 'Coming soon',
  proximos: {
    comandos: 'Commands and permissions',
    comandosAyuda: 'Choose which commands the bot accepts and who can use them.',
    seguridad: 'Security (PIN)',
    seguridadAyuda: 'Ask for a PIN before any action from the chat.',
  },
  tarjetaAjustes: {
    texto: 'Telegram has its own screen: connection, conversation, answering model and events.',
    abrir: 'Open Telegram',
  },
  modelo: {
    titulo: 'Answering model',
    ayuda:
      'Free text in the chat is answered by Zen-Pas with the model you pick here: one on this computer or any provider set up in AI.',
    responde: 'Answers with: {modelo}',
    sinModelo:
      'No model is available right now: the bot will say in the chat that it cannot answer.',
    nube: 'Telegram chat messages will be sent to {proveedor}.',
    nubeAyuda:
      'The bot will tell you in the chat the first time and wait for your “Yes”. The secrets guard stays on: a message with keys is not sent.',
    ultima: 'Last answer: {modelo}, {segundos} s.',
    lentaTitulo: 'The local model is slow to answer',
    lenta:
      'The last answer took {segundos} s. Try a lighter local model or a cloud one (then the chat text will leave your computer).',
    irIa: 'See models in AI',
    escribiendo: 'While the model thinks, the chat shows “typing…”.',
  },
  conversacion: {
    titulo: 'Conversation',
    ayuda:
      'What the linked chat received and sent, without the token or keys. Stored only on this computer.',
    verComoChat: 'View as chat',
    mensajeRecibido: 'Message received at {hora}',
    mensajeEnviado: 'Message sent at {hora}',
    sistema: 'System',
  },
  eventos: {
    titulo: 'Events',
    ayuda:
      'Every message, command and bot reply, with its id, the chat, the result and how long it took. It never includes the token or keys.',
    tope: 'The last {n} events are kept.',
    vacio: 'There are no events yet.',
    columnas: {
      id: 'Id',
      hora: 'Time',
      chat: 'Chat',
      usuario: 'User',
      tipo: 'Type',
      resumen: 'Summary',
      resultado: 'Result',
      duracion: 'Duration',
    },
    tipos: { mensaje: 'Message', comando: 'Command', respuesta: 'Reply' },
    resultados: {
      ok: 'OK',
      error: 'Error',
      ignorado: 'Ignored',
      limitado: 'Limit',
      pendiente: 'In progress',
    },
    exportar: 'Export CSV',
    exportado: 'CSV saved.',
    verEnRegistros: 'View in Logs',
    borrar: 'Clear events',
    borrarTitulo: 'Clear the Telegram events?',
    borrarTexto: 'This clears the event list on this computer. Nothing changes in Telegram.',
    errorExportar: 'Could not export the CSV',
  },
};

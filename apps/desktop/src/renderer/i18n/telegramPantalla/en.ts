import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en inglés. Misma forma que `es.ts`. */
export const telegramPantallaEn: TextosTelegramPantalla = {
  descripcion:
    'Your Telegram bot: connection, conversation, answering model, events, allowed commands and security PIN.',
  etiquetaPestanas: 'Telegram sections',
  pestanas: {
    conexion: 'Connection',
    conversacion: 'Conversation',
    modelo: 'Model',
    eventos: 'Events',
    comandos: 'Commands and permissions',
    seguridad: 'Security (PIN)',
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
    tipos: {
      mensaje: 'Message',
      comando: 'Command',
      respuesta: 'Reply',
      pin: 'PIN',
      seguridad: 'Security',
    },
    resultados: {
      ok: 'OK',
      error: 'Error',
      ignorado: 'Ignored',
      limitado: 'Limit',
      pendiente: 'In progress',
    },
    pin: {
      correcto: 'Correct PIN',
      incorrecto: 'Wrong PIN',
    },
    exportar: 'Export CSV',
    exportado: 'CSV saved.',
    verEnRegistros: 'View in Logs',
    borrar: 'Clear events',
    borrarTitulo: 'Clear the Telegram events?',
    borrarTexto: 'This clears the event list on this computer. Nothing changes in Telegram.',
    errorExportar: 'Could not export the CSV',
  },
  conexionPin: {
    texto:
      'Actions from the chat (turn on, turn off, restart or stop) come turned off and always ask for a PIN that is created here, in the app.',
    comandos: 'Commands and permissions',
    seguridad: 'Security (PIN)',
  },
  indicador: {
    bloqueado: 'Telegram: remote actions locked',
    notificacionTitulo: 'Telegram remote actions locked',
    notificacion:
      'There were 5 wrong PINs. Actions from the chat are locked until {hora}. Telegram was notified too.',
  },
  comandos: {
    titulo: 'Commands and permissions',
    ayuda:
      'The bot only accepts this closed list of commands. It never runs free commands: free text is answered by Zen-Pas, who cannot change anything.',
    consultasTitulo: 'Queries (no PIN)',
    accionesTitulo: 'Actions (ask for the PIN)',
    accionesAyuda:
      'They change something on this computer. They come turned off: turn on only the ones you need. Each one asks for your PIN and only accepts services or processes that exist.',
    sinPin: 'To turn on actions, first create a PIN.',
    irSeguridad: 'Go to Security (PIN)',
    limite: 'At most {n} actions per minute. Each command and its PIN result are kept in Events.',
    errorGuardar: 'Could not save the permissions',
    consultas: {
      estado: 'Status of the services',
      servicios: 'Services and processes with their id',
      disco: 'Free disk space',
      eventos: 'Latest bot events',
      ayuda: 'List of commands',
      recuperar_pin: 'Sends a code to your recovery email (never to the chat)',
    },
    acciones: {
      encender: 'Turn on a service',
      apagar: 'Turn off a service',
      reiniciar: 'Restart a service',
      detener_proceso: 'Stop a project process',
    },
  },
  seguridad: {
    pinTitulo: 'PIN for remote actions',
    pinAyuda:
      'Actions from Telegram ask for this PIN. It is created and changed only here, never from the chat. Only an encrypted fingerprint (scrypt) is kept: nobody can read it.',
    sinPin: 'There is no PIN yet: remote actions cannot be used.',
    conPin: 'PIN created. You have {n} attempts left before the lock.',
    pinNuevo: 'New PIN',
    pinRepetir: 'Repeat the PIN',
    pinActual: 'Current PIN',
    pinFormato: '6 to 12 digits.',
    pinCorto: '8 digits or more are recommended: a short PIN is easier to guess.',
    noCoinciden: 'The PINs do not match.',
    crear: 'Create PIN',
    cambiar: 'Change PIN',
    quitar: 'Remove PIN',
    quitarTitulo: 'Remove the PIN?',
    quitarTexto: 'Remote actions will be turned off. Enter the current PIN to confirm.',
    creado: 'PIN created.',
    cambiado: 'PIN changed.',
    quitado: 'PIN removed. Remote actions were turned off.',
    error: 'The PIN action could not be completed',
    bloqueoTitulo: 'Remote actions locked',
    bloqueo:
      'There were 5 wrong PINs. Actions from the chat are locked until {hora}. The next lock will last longer.',
    comoFunciona:
      'After 5 wrong PINs, actions are locked for {minutos} min (and twice as long each time). The message with the PIN is deleted from the chat as soon as it arrives.',
    olvidoTitulo: 'Forgot the PIN?',
    olvidoAyuda: 'It can only be reset here, on this computer. Telegram will be notified.',
    olvidoConCorreo: 'A code will be sent to {correo}. Enter it here together with the new PIN.',
    olvidoSinCorreo:
      'There is no recovery email: when you confirm, the new PIN replaces the old one.',
    enviarCodigo: 'Send code',
    codigo: 'Code from the email',
    restablecer: 'Reset PIN',
    restablecerTitulo: 'Reset the PIN?',
    restablecerTexto:
      'The old PIN will stop working, the lock will be removed and Telegram will be notified.',
    restablecido: 'PIN reset.',
    codigoEnviado: 'Code sent. Check your email: it is valid for 10 minutes.',
    correoTitulo: 'Recovery email (optional)',
    correoAyuda:
      'If you forget the PIN, the code to reset it arrives here. It is sent with an SMTP provider from Email, over an encrypted connection (TLS); its password stays encrypted on this computer.',
    correoVinculado: 'Linked: {correo} (with {proveedor}).',
    sinProveedores: 'First set up an email provider with its password in Email.',
    irCorreo: 'Open Email',
    direccion: 'Email address',
    proveedor: 'SMTP provider',
    enviarVerificacion: 'Send verification code',
    verificar: 'Verify',
    vincularTitulo: 'Send a code to {correo}?',
    vincularTexto: 'A real email will be sent with {proveedor}. At most 3 codes per hour.',
    vinculado: 'Recovery email linked.',
    cambiarCorreo: 'Change email',
    quitarCorreo: 'Remove email',
    quitarCorreoTitulo: 'Remove the recovery email?',
    quitarCorreoTexto: 'If you forget the PIN, you can reset it here without a code.',
    restantes: 'You can request {n} more codes this hour.',
    autorizarAyuda:
      'To change or remove the email, enter your current PIN or the code that will be sent to {correo}.',
    enviarCodigoActual: 'Send a code to my current email',
    codigoActual: 'Code from the current email',
    cancelar: 'Cancel',
  },
  q9: {
    pasos: {
      titulo: 'Getting started',
      hecho: 'Done',
      pendiente: 'Pending',
      token: 'Paste the bot token',
      tokenSiguiente: 'Ask @BotFather with /newbot and paste it below.',
      encender: 'Turn the bot on',
      encenderSiguiente: 'Switch on “{interruptor}” and wait until the status says “{conectado}”.',
      start: 'Send /start to {bot}',
      startSiguiente: 'Open the bot chat in Telegram and send /start.',
      confirmar: 'Confirm the chat in the app',
      confirmarSiguiente: 'Click “{aprobar}” on the request that appears below.',
      listo: 'All set: the bot only answers your chat.',
      abrirTelegram: 'Open in Telegram',
      copiarStart: 'Copy /start',
      copiado: '/start copied',
      suBot: 'your bot',
    },
    ignorado: 'A message from {usuario} arrived that is not /start: send /start.',
    webhook: {
      titulo: 'This bot has an active webhook',
      texto:
        'Telegram delivers this bot’s messages to another address, so WolfCore Dev cannot read them. If the bot is only for WolfCore Dev, remove the webhook.',
      quitar: 'Remove webhook',
      confirmarTitulo: 'Remove the webhook?',
      confirmarTexto:
        'The program or service that used that webhook will stop receiving this bot’s messages. Pending messages are not deleted.',
      quitado: 'Webhook removed: the bot is listening again.',
    },
    comprobarToken: 'Check token',
    enviarPrueba: 'Send test message',
    pruebaEnviada: 'Test message sent to your chat.',
    pruebaSinChat: 'Link a chat to send a test message.',
    nube: {
      ayuda:
        'For safety, permission for chat messages to go to the cloud is only given here, never from Telegram. The secrets guard stays on.',
      permitir: 'Allow sending',
      retirar: 'Withdraw permission',
      confirmarTitulo: 'Send chat messages to {proveedor}?',
      confirmarTexto:
        'What you type or dictate in Telegram will leave your computer for that provider. You can withdraw permission at any time.',
      pendiente:
        'Until you allow it, the bot replies in the chat that this is accepted in the app.',
    },
    voz: {
      titulo: 'Reply with voice',
      ayuda:
        'Besides the text, the bot can send the answer as a voice note, made on this computer with the natural voice chosen in AI › Voice.',
      modos: {
        nunca: 'Never',
        voz: 'When spoken to with audio',
        siempre: 'Always',
      },
      usa: 'Voice: {voz}',
      sinNeuronal:
        'The reading voice chosen in AI › Voice is not a natural voice: the bot replies with text only.',
      irVoz: 'Choose voice in AI › Voice',
    },
    chat: {
      hoy: 'Today',
      ayer: 'Yesterday',
      entregado: 'Delivered',
      notaVoz: 'Voice note',
      transcripcion: 'Transcript',
      sinAudio: 'Audio is not stored: only its transcript.',
      respuestaVoz: 'Voice reply',
      avatar: 'Zen-Pas',
    },
    eventos: {
      copiarId: 'Copy id',
      idCopiado: 'Id copied',
    },
  },
};

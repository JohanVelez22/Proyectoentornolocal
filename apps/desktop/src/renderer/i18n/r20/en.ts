import type { TextosR20 } from './es';

export const r20En: TextosR20 = {
  pin: {
    recTitulo: 'Recovery code',
    recTexto:
      'Keep it away from this computer: on paper or in your password manager. It is shown only once and lets you create a new PIN if you forget the current one.',
    recGuardado: 'I have saved it',
    recHay: 'You have a saved recovery code.',
    recFalta: "You don't have a recovery code yet.",
    recCrear: 'Create a new code',
    recCrearTexto: 'The previous code stops working. Enter your current PIN.',
    olvidoAyuda:
      'It can only be reset on this computer, with proof that it is you. Your chats will be notified.',
    como: 'How to prove it is you',
    porCodigo: 'Recovery code',
    porCorreo: 'Code by email',
    porEspera: 'Wait 24 hours',
    esperaTexto:
      'If you have neither the code nor the email, request a 24-hour wait. Your chats are notified and can cancel it with /cancelar_espera, in case someone else requested it. When it ends you can create a new PIN; remote actions will be turned off.',
    esperaPedir: 'Start the wait',
    esperaCancelar: 'Cancel the wait',
    esperaHasta: 'You can create a new PIN from {fecha}.',
    esperaLista: 'The wait is over: you can now create a new PIN.',
    correoPin: 'Enter your current PIN to link the email.',
    correoCuales:
      'The code can be sent to any address, including Outlook or Hotmail. To send it, use Gmail with an app password; Microsoft no longer allows sending with a password from Outlook or Hotmail.',
    quitarCorreoTexto:
      'If you forget the PIN, you can only reset it with the recovery code or by waiting 24 hours.',
    sinProveedorGuia:
      'To send you the code, the app needs an account that sends email. The easiest is your Gmail: it takes a minute. The code can arrive at any address, Outlook or Hotmail too.',
    configurarGmail: 'Set up with Gmail',
  },
  gmail: {
    titulo: 'How to send with your Gmail',
    paso1: 'Turn on 2-Step Verification for your Google account, if you haven’t yet.',
    paso2:
      'Create an app password (16 letters). It isn’t your account password and you can delete it anytime.',
    paso3:
      'Type your Gmail address below as the user and paste that app password. The sender fills in by itself.',
    boton: 'Create app password',
  },
  comandos: {
    proyectos: 'Your projects and whether they are running',
    cancelar_espera: 'Stops a 24-hour wait to reset the PIN',
    git: 'Branch, uncommitted changes and latest commits',
    captura: "A picture of this computer's screen",
    tunel: "Open or close a project's public link",
    compartidas: 'These commands, the permissions and the PIN also apply to WhatsApp.',
  },
  wa: {
    resumen:
      "Get notices and talk to your computer from WhatsApp. There are two ways: WAHA, linked with a QR code, and Meta's official one.",
    titulo: 'Chat over WhatsApp',
    texto:
      'Ask for the same things as on Telegram: service status, projects, screenshots, public links, Git changes and questions to Zen-Pas, also with voice notes. It uses the same PIN and permissions.',
    permisos: 'Permissions and PIN',
    via: 'How to connect',
    viaWaha: 'QR code (WAHA)',
    viaMeta: "Meta's official way",
    wahaTexto:
      'Free and without a Meta account. WAHA, which is open source, runs in a Docker or Podman container on this computer and links like WhatsApp Web.',
    wahaRiesgo:
      'WAHA is not an official Meta channel: WhatsApp could suspend the number. With the app\'s safeguards the risk is low: it only answers your number, never writes first or to anyone else, never sends bulk messages and replies at a human pace (marks as read, shows "typing…" and spaces out replies). The safest choice is to link a second number.',
    metaTexto:
      'It does not put your number at risk. It needs steps 1 and 2 of the notices assistant below, and the App Secret. Meta only allows replies within 24 hours of your last message.',
    telefono: 'Your WhatsApp number',
    telefonoAyuda:
      'With the country code (for example, 57 300 123 4567). The app only answers this number.',
    motor: 'Container with',
    tunel: 'Public link with',
    encender: 'Turn on',
    apagar: 'Turn off',
    encenderTitulo: 'Turn on the WhatsApp chat?',
    encenderBaja:
      'WAHA will be downloaded (about {mb} MB, first time only) and started on this computer.',
    encenderWaha: 'WAHA will be started on this computer.',
    encenderMeta: 'A public link will be opened that only accepts messages signed by Meta.',
    fases: {
      apagado: 'Off',
      descargando: 'Downloading WAHA…',
      arrancando: 'Starting…',
      qr: 'Waiting for you to scan the code',
      telefono: 'Confirm the link on your phone',
      conectado: 'Connected',
      tunel: 'Opening the link…',
      registrando: 'Sending the address to Meta…',
      error: 'Could not connect',
    },
    qrTexto:
      'On your phone open WhatsApp › Linked devices › Link a device and scan this code. It changes every few seconds.',
    qrAlt: 'QR code to link WhatsApp',
    otroQr: 'Get another code',
    vinculadoOtro: 'Linked: +{numero}. Send it /ayuda from your WhatsApp.',
    vinculadoPropio: 'Your own number is linked: send /ayuda in the chat with yourself.',
    listoMeta: "Send /ayuda to your Meta account's number.",
    secreto: 'Meta App Secret',
    secretoAyuda:
      'In your Meta app: Settings › Basic › App Secret. It is used to check that each message comes from Meta. It is stored encrypted.',
    secretoHay: 'App Secret saved.',
    webhookTexto:
      'First time only: in Meta open WhatsApp › Configuration, paste these two values, press “Verify and save” and turn on the “messages” field.',
    url: 'Callback URL',
    verificacion: 'Verify token',
    webhookBien: 'Meta is now delivering the messages.',
    avisos: "Also send the app's notices to this chat",
    desvincular: 'Unlink',
    desvincularTitulo: 'Unlink WhatsApp?',
    desvincularTexto:
      'The session is closed and what was saved from this chat is deleted from this computer.',
  },
  salir: {
    detalle: 'If you keep them running, your projects keep working with the app closed.',
  },
  aislado: {
    titulo: 'Isolated environment',
    texto:
      'Opens a console in a disposable container: it sees the project folder as read-only, has no connection and is deleted when you leave. Paste this command in the terminal.',
    nota: "It isolates less than a virtual machine, because it shares the system kernel. For programs you don't trust, use Tools › Virtual machines.",
    requiere: 'It needs Docker or Podman.',
  },
  codigos: {
    'telegram.prueba_requerida':
      'To create a new PIN you need the recovery code, the code sent by email or to finish the 24-hour wait.',
    'telegram.recuperacion_incorrecta':
      'The recovery code is not correct. Check every letter and number.',
    'whatsapp.waha_fallo':
      'WAHA did not respond or could not be linked. Check that Docker or Podman is running and press “Turn on”.',
    'whatsapp.waha_puerto': 'There is no free port for WAHA. Close a program and try again.',
    'whatsapp.secreto_invalido':
      'The App Secret is not valid: it has 32 characters, with numbers and letters from a to f.',
    'whatsapp.webhook_rechazado':
      'Meta did not accept the address. Check the App Secret and the token permissions, and turn it on again.',
  },
};

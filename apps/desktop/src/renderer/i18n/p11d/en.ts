import type { TextosP11d } from './es';

/** P11 (en). Misma forma que `es.ts`. */
export const p11dEn: TextosP11d = {
  git: {
    pestana: 'Activity',
    boton: (n: number): string => `Activity (${n})`,
    botonAyuda:
      'New commits on the remote and, with GitHub connected, new issues, pull requests and comments.',
    descripcion:
      'What is new on this project’s remote. Nothing changes in your folder until you press “Pull changes”.',
    commitsTitulo: (rama: string): string => `New commits on ${rama}`,
    commitsNinguno: 'There are no new commits on the remote.',
    sinRevisar:
      'The remote of this project has not been checked yet. Press “Refresh” to check it now.',
    sinRemoto: 'This branch does not track a remote branch: there is nothing to pull.',
    errorRemoto:
      'The remote could not be checked. Check your connection and that Git can reach the repository (try “git fetch” in the Terminal), then press “Refresh”.',
    yMas: (n: number): string => `…and ${n} more.`,
    traer: 'Pull changes',
    consultado: (fecha: string): string => `Checked: ${fecha}`,
    actualizar: 'Refresh',
    githubTitulo: 'On GitHub',
    githubNinguna: 'There are no new issues, pull requests or comments.',
    githubSinSesion:
      'Connect your GitHub account to see new issues, pull requests and comments of this repository here.',
    githubError:
      'GitHub could not be checked. Check your connection and that your account can access this repository, then press “Refresh”.',
    githubLimite:
      'GitHub asked to wait before checking again. The last known items are shown; try again later.',
    githubNota: 'Read-only: “Mark as read” is stored on this computer, not on GitHub.',
    tipoIssue: 'Issue',
    tipoPr: 'Pull request',
    tipoComentario: 'Comment',
    abrir: 'Open',
    marcarLeido: 'Mark as read',
    marcarTodo: 'Mark all as read',
    nuevo: 'New',
    errorAccion: 'The action could not be completed',
    ajustesIndice: 'History, Git and email',
  },
  remoto: {
    canalEtiqueta: 'Remote control channel',
    telegramResumen:
      'Free. You need a Telegram account and a bot created with @BotFather (about two minutes). It can receive notices and take commands from your chat.',
    whatsappResumen:
      'Notices only. It uses Meta’s official API (WhatsApp Cloud API): you need a Meta developer account and Meta charges for each delivered notice.',
    necesitaTitulo: 'What you need',
    necesita1:
      'A Meta developer account and an app with the WhatsApp product. Creating them is free.',
    necesita2:
      'A business number. Meta gives you a free test number that can only message the numbers you authorize (up to five). For regular use, register your own number that is not in use in the WhatsApp app.',
    necesita3: 'A permanent access token and a message template approved by Meta.',
    cuestaTitulo: 'What it costs',
    cuesta1:
      'Meta charges for each delivered message depending on the country of the number that receives it. Check the current rates before turning notices on.',
    cuesta2:
      'WolfCore Dev charges nothing and uses no intermediaries: messages go from your computer to Meta. To avoid overspending, at most ten notices are sent per hour.',
    verTarifas: 'See Meta’s rates',
    soloAvisos:
      'Only notices are sent through WhatsApp. Receiving commands would require publishing a server on the Internet; to send commands from your phone use Telegram. No tools that automate WhatsApp Web are used: Meta blocks numbers that do so.',
    asistenteTitulo: 'Set up WhatsApp notices',
    p1Titulo: 'Create the app at Meta and copy its identifiers',
    p1Texto:
      'In Meta for Developers create an app and add the WhatsApp product. Under “API Setup” you will see the phone number ID and the WhatsApp Business account ID: copy them here (digits only; they are not the phone number).',
    abrirMeta: 'Open Meta for Developers',
    idNumero: 'Phone number ID',
    idCuenta: 'WhatsApp Business account ID',
    p2Titulo: 'Paste the access token',
    p2Texto:
      'The temporary token in the dashboard expires within hours. For ongoing notices create a system user in the business settings and generate a permanent token with the whatsapp_business_messaging and whatsapp_business_management permissions.',
    token: 'Access token',
    tokenGuardado: (final: string): string =>
      `Token saved (ends in ${final}). It is stored encrypted on this computer.`,
    guardarComprobar: 'Save and check',
    numeroVerificado: (telefono: string, nombre: string): string =>
      `Meta recognizes it: ${telefono} · ${nombre}`,
    borrarToken: 'Delete token',
    borrarTokenTexto:
      'Delete the WhatsApp token from this computer? WhatsApp notices will be turned off.',
    p3Titulo: 'Enter your WhatsApp number',
    p3Texto:
      'This is the number that will receive the notices, with the country code (for example, 57 300 123 4567). If you use Meta’s test number, first add your number to the recipient list in the API dashboard.',
    destino: 'Number that receives the notices',
    p4Titulo: 'Send a test message',
    p4Texto:
      'The “hello_world” template that Meta creates with every account is sent. If it arrives, the token, the identifiers and your number are correct.',
    probar: 'Send test message',
    probarTitulo: 'Send a test message?',
    probarTexto: (numero: string): string =>
      `A real WhatsApp message will be sent to ${numero}. Meta may charge for it according to its rates.`,
    enviado: 'Message sent. Check your WhatsApp.',
    p5Titulo: 'Create the notice template',
    p5Texto:
      'Meta only allows notices through approved templates (free-form messages only work during the 24 hours after you write to the number). Create this one in WhatsApp Manager › Message templates, with the “Utility” category. Review usually takes minutes and at most one day.',
    plantillaNombre: 'Template name',
    plantillaIdioma: 'Language code (es, es_MX, en_US…)',
    plantillaCuerpoTitulo: 'Template body (copy it as is)',
    plantillaCuerpo: 'WolfCore Dev notice: {{1}}. Details: {{2}}. Sent from your computer.',
    plantillaEjemplos:
      'Sample values for the variables: {{1}} “Service stopped” and {{2}} “Nginx stopped”.',
    comprobarPlantilla: 'Save and check template',
    probarPlantilla: 'Test with this template',
    estadoAprobada: 'Approved by Meta.',
    estadoPendiente: 'Under review: check again in a few minutes.',
    estadoRechazada:
      'Meta rejected or paused it: see the reason in WhatsApp Manager, fix it and check again.',
    estadoOtroIdioma:
      'It exists, but with another language code: enter the same one you chose when creating it.',
    estadoNoExiste:
      'There is no template with that name in this account: create it with the exact name and check again.',
    ejemploTitulo: 'Test message',
    ejemploCuerpo: 'If you can read this, WhatsApp notices work',
    p6Titulo: 'Turn notices on and choose which ones',
    p6Texto:
      'Each checked notice is sent with your template: at most one per minute from the same source and ten per hour.',
    activar: 'Send notices through WhatsApp',
    ultimoBien: (fecha: string): string => `Last send: ${fecha}. Meta accepted it.`,
    ultimoMal: (fecha: string, motivo: string): string =>
      `Last send: ${fecha}. It failed: ${motivo}`,
    omitidos: (n: number): string => `${n} notices were not sent because of the rate limit.`,
    desvincular: 'Remove WhatsApp',
    desvincularTexto:
      'Delete the token and all WhatsApp settings from this computer? Nothing changes at Meta.',
  },
  ia: {
    avisoGratis:
      'Free tiers have limits that change often, and some providers use what you send to improve their models. Do not send keys, personal data or private code through a free tier. Always use your own key: services that hand out other people’s keys cannot be trusted and are not offered here.',
    entrena: 'Its free tier may use what you send to improve its models.',
    freeTexto:
      'Open-source program (FreeLLMAPI) that you install on your computer; it gathers the free tiers of several providers under a single address. You add your own keys; it uses nobody else’s. As the key, paste the unified key the program shows you.',
    freeAviso:
      'Meant for personal testing: each provider keeps its own limits and data-use terms. It must be running on your computer to answer.',
    freeRepositorio: 'See the repository and how to install it',
    enSuEquipo: 'On your computer',
  },
  codigos: {
    'whatsapp.argumento_invalido': 'Invalid value: {campo}. Check it and try again.',
    'whatsapp.token_invalido':
      'That text does not look like a Meta access token. Copy it in full from the app dashboard, without spaces.',
    'whatsapp.token_rechazado':
      'Meta rejected the token: it expired or was revoked. Generate a new one (preferably a permanent system-user token) and paste it in step 2.',
    'whatsapp.sin_permiso':
      'The token has no permission for this number. Grant it the whatsapp_business_messaging and whatsapp_business_management permissions and assign the WhatsApp account to the system user.',
    'whatsapp.destino_no_permitido':
      'Meta does not allow messaging that number. With the test number, first add it to the recipient list in the API dashboard.',
    'whatsapp.plantilla':
      'Meta does not accept the template: it does not exist with that name and language, it is not approved, or its variables do not match. Review it in step 5.',
    'whatsapp.limite': 'Meta has limited sending for now. Wait a few minutes before trying again.',
    'whatsapp.no_entregable':
      'The message could not be delivered. Check that the number has WhatsApp and includes the country code.',
    'whatsapp.pago':
      'Meta requires a valid payment method on the WhatsApp Business account. Add it in the business settings.',
    'whatsapp.dato_rechazado':
      'Meta rejected some value. Check the identifiers from step 1 and the destination number.',
    'whatsapp.fallo': 'Meta answered with an error (code {estado}). Try again later.',
    'whatsapp.sin_red': 'Could not connect to Meta. Check your Internet connection and try again.',
    'whatsapp.sin_confirmar': 'Confirm the action in the dialog before continuing.',
    'whatsapp.incompleto':
      'Setup is incomplete: finish the earlier steps of the wizard (identifier, token and destination number).',
  },
};

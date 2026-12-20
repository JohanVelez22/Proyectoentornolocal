import type { IdiomaUi, TextosTelegram } from '@pel/core';

/**
 * Lo que el bot de Telegram escribe en el chat (G3t, P9b), en los 16 idiomas de la interfaz. Las
 * órdenes (/estado, /servicios, /disco, /eventos, /ayuda, /encender, /apagar, /reiniciar,
 * /detener_proceso y /recuperar_pin) no se traducen: son las mismas en todos.
 * Generado a partir de una tabla; para cambiar un texto, edítelo en su idioma.
 */
const TEXTOS: Partial<Record<IdiomaUi, TextosTelegram>> & { en: TextosTelegram } = {
  es: {
    solicitudRecibida:
      'Solicitud recibida. Para vincular este chat, abra WolfCore Dev, vaya a Ajustes › Avisos › Telegram y apruébelo allí.',
    vinculado: 'Chat vinculado. Escriba /ayuda para ver lo que puedo hacer.',
    soloTexto: 'Solo entiendo mensajes de texto.',
    ayuda:
      'Puedo hacer esto:\n/estado: estado de los servicios\n/servicios: servicios y procesos con su id\n/disco: espacio libre del disco\n/eventos: últimos eventos\n/ayuda: esta lista\n\nAcciones (piden su PIN y se activan en la app):\n/encender <servicio>\n/apagar <servicio>\n/reiniciar <servicio>\n/detener_proceso <id>\n\n/recuperar_pin: envía un código a su correo de recuperación\n\nTambién puede escribirme una pregunta sobre WolfCore Dev y la responde Zen-Pas.',
    estadoTitulo: 'Estado de los servicios:',
    estadoVacio: 'Todavía no hay servicios instalados.',
    estados: {
      encendido: 'encendido',
      apagado: 'apagado',
      iniciando: 'iniciando',
      error: 'con error',
      externo: 'encendido fuera de WolfCore Dev',
    },
    faltaServicio:
      'Indique el servicio, por ejemplo: /encender nginx. Use /estado para ver la lista.',
    servicioDesconocido: 'No conozco el servicio «{nombre}». Use /estado para ver la lista.',
    confirmarEncender: '¿Encender {nombre}?',
    confirmarApagar: '¿Apagar {nombre}? Se cortarán sus conexiones.',
    si: 'Sí',
    no: 'No',
    caducada: 'Esta confirmación caducó o ya se usó. Vuelva a pedir la orden.',
    cancelada: 'Cancelado. No se hizo ningún cambio.',
    encendidoOk: '{nombre} está encendido.',
    apagadoOk: '{nombre} está apagado.',
    accionFallo: 'No se pudo completar la acción. Abra WolfCore Dev para ver el detalle.',
    comandoDesconocido: 'No conozco esa orden. Escriba /ayuda para ver las disponibles.',
    nubeEnApp:
      'Zen-Pas usa un modelo en la nube y el texto de sus preguntas saldría de su equipo. Por seguridad eso solo se acepta en WolfCore Dev › Telegram › Modelo, no desde este chat.',
    mensajePrueba:
      '✅ Mensaje de prueba de WolfCore Dev: el bot está conectado y este chat está vinculado.',
    preguntaRechazada: 'Solo puedo ayudar con WolfCore Dev.',
    datosSensibles:
      'Su mensaje parece contener una clave o un secreto, así que no lo envié a ningún modelo. Quítelo y vuelva a escribirlo.',
    errorPregunta: 'No pude responder ahora. Intente de nuevo en un momento.',
    reservado:
      'Esa información no está permitida: la reservo para respetar la integridad del proyecto. Con gusto le explico cómo usar cualquier parte de WolfCore Dev.',
    sinModelo: 'No hay un modelo de IA disponible. En WolfCore Dev, abra IA y configure uno.',
    ocupado: 'Todavía estoy respondiendo la pregunta anterior. Espere un momento.',
    saludo:
      '¡Hola! Soy Zen-Pas, el asistente de WolfCore Dev. Escriba /ayuda para ver lo que puedo hacer.',
    gracias: '¡De nada!',
    despedida: '¡Hasta luego!',
    avisosOmitidos: 'Hubo {n} avisos más que no se enviaron para no saturar el chat.',
    escuchado: '🎤 Entendí: «{texto}»',
    sinDictado:
      'No puedo transcribir notas de voz: configure el dictado en WolfCore Dev › IA › Voz.',
    sinTranscripcionLocal:
      'No puedo transcribir notas de voz: falta whisper.cpp o un modelo. En WolfCore Dev, instálelos en Herramientas › Voz a texto.',
    audioNoCompatible:
      'Solo entiendo notas de voz y audios OGG/Opus. Grabe una nota de voz (mantenga pulsado el micrófono) o escriba su mensaje.',
    notaLarga: 'La nota de voz es demasiado larga: como mucho {segundos} segundos.',
    audioVacio: 'No entendí nada en la nota de voz.',
    sinVision:
      'El modelo elegido para el bot no admite imágenes. Elija uno con visión en WolfCore Dev.',
    fotoInvalida: 'No pude usar esa foto (es demasiado grande o no es una imagen).',
    preguntaFoto: '¿Qué muestra esta imagen y qué significa en WolfCore Dev?',
    confirmarReiniciar: '¿Reiniciar {nombre}? Se cortarán sus conexiones un momento.',
    confirmarDetenerProceso: '¿Detener el proceso {nombre}?',
    reiniciadoOk: '{nombre} se reinició.',
    procesoDetenidoOk: 'Se detuvo el proceso {nombre}.',
    serviciosTitulo: 'Servicios (use el id en las órdenes):',
    procesosTitulo: 'Procesos de proyectos (use el id con /detener_proceso):',
    faltaProceso:
      'Indique el id del proceso, por ejemplo: /detener_proceso proy-misitio-web. Use /servicios para ver los ids.',
    procesoDesconocido: 'No conozco el proceso «{nombre}». Use /servicios para ver los ids.',
    disco: 'Disco de los datos de WolfCore Dev: {libre} libres de {total} ({porcentaje} % libre).',
    discoNoDisponible: 'No pude leer el espacio del disco ahora.',
    eventosTitulo: 'Últimos eventos:',
    eventosVacio: 'Todavía no hay eventos.',
    accionDesactivada:
      'La orden /{orden} está desactivada. Actívela en WolfCore Dev › Telegram › Comandos y permisos.',
    sinPin:
      'Para usar acciones desde el chat, primero cree un PIN en WolfCore Dev › Telegram › Seguridad (PIN).',
    pedirPin:
      '{pregunta}\nResponda con su PIN para confirmar. Borraré su mensaje en cuanto llegue. Caduca en 60 segundos.',
    pinIncorrecto:
      'PIN incorrecto. Le quedan {n} intentos antes del bloqueo. Vuelva a pedir la orden.',
    bloqueado:
      'Las acciones remotas están bloqueadas por PIN incorrectos. Inténtelo de nuevo en {minutos} minutos.',
    bloqueadoAhora:
      'Demasiados PIN incorrectos: las acciones remotas quedan bloqueadas {minutos} minutos. También se avisó en WolfCore Dev.',
    pinNoBorrado: 'No pude borrar el mensaje con su PIN. Bórrelo usted ahora mismo.',
    sinAccionPendiente: 'No hay ninguna acción esperando un PIN. Por seguridad borré su mensaje.',
    demasiadasAcciones: 'Demasiadas acciones seguidas. Espere un minuto.',
    recuperacionEnviada:
      'Se pidió restablecer el PIN: envié un código a su correo de recuperación. Escríbalo en WolfCore Dev, en su equipo. Si no fue usted, ignore el correo.',
    recuperacionSinCorreo:
      'No hay un correo de recuperación vinculado. El PIN solo se puede restablecer desde WolfCore Dev, en su equipo.',
    recuperacionLimite: 'Ya se pidieron demasiados códigos. Espere {minutos} minutos.',
    recuperacionFallo:
      'No se pudo enviar el código por correo. Revise el proveedor de correo en WolfCore Dev.',
    avisoPinCambiado: 'El PIN de las acciones remotas se cambió desde WolfCore Dev.',
    avisoPinRestablecido:
      'El PIN de las acciones remotas se restableció desde WolfCore Dev, en su equipo.',
    avisoRestablecimientoPedido:
      'Se pidió un código para restablecer el PIN desde WolfCore Dev. Se envió a su correo de recuperación.',
    soloPin: 'Envíe solo el PIN, con dígitos. Por seguridad cancelé la acción: vuelva a pedirla.',
    avisoCorreoCambiado: 'El correo de recuperación del PIN se cambió desde WolfCore Dev.',
    avisoCorreoQuitado: 'El correo de recuperación del PIN se quitó desde WolfCore Dev.',
    avisoEsperaPin:
      '⚠️ Alguien pidió en WolfCore Dev crear un PIN nuevo sin saber el actual. Podrá hacerlo dentro de 24 horas. Si no fue usted, cancélelo ahora con /cancelar_espera.',
    esperaCancelada: 'Espera cancelada: el PIN sigue siendo el mismo.',
  },
  en: {
    solicitudRecibida:
      'Request received. To link this chat, open WolfCore Dev, go to Settings › Notifications › Telegram and approve it there.',
    vinculado: 'Chat linked. Type /ayuda to see what I can do.',
    soloTexto: 'I only understand text messages.',
    ayuda:
      'I can do this:\n/estado: status of the services\n/servicios: services and processes with their id\n/disco: free disk space\n/eventos: latest events\n/ayuda: this list\n\nActions (they ask for your PIN and are turned on in the app):\n/encender <service>\n/apagar <service>\n/reiniciar <service>\n/detener_proceso <id>\n\n/recuperar_pin: sends a code to your recovery email\n\nYou can also write me a question about WolfCore Dev and Zen-Pas will answer it.',
    estadoTitulo: 'Status of the services:',
    estadoVacio: 'No services are installed yet.',
    estados: {
      encendido: 'on',
      apagado: 'off',
      iniciando: 'starting',
      error: 'with an error',
      externo: 'running outside WolfCore Dev',
    },
    faltaServicio:
      'Tell me the service, for example: /encender nginx. Use /estado to see the list.',
    servicioDesconocido: 'I do not know the service “{nombre}”. Use /estado to see the list.',
    confirmarEncender: 'Turn on {nombre}?',
    confirmarApagar: 'Turn off {nombre}? Its connections will be cut.',
    si: 'Yes',
    no: 'No',
    caducada: 'This confirmation expired or was already used. Send the command again.',
    cancelada: 'Cancelled. Nothing was changed.',
    encendidoOk: '{nombre} is on.',
    apagadoOk: '{nombre} is off.',
    accionFallo: 'The action could not be completed. Open WolfCore Dev to see the details.',
    comandoDesconocido: 'I do not know that command. Type /ayuda to see the available ones.',
    nubeEnApp:
      'Zen-Pas uses a cloud model, so the text of your questions would leave your computer. For safety this can only be accepted in WolfCore Dev › Telegram › Model, not from this chat.',
    mensajePrueba:
      '✅ Test message from WolfCore Dev: the bot is connected and this chat is linked.',
    preguntaRechazada: 'I can only help with WolfCore Dev.',
    datosSensibles:
      'Your message looks like it contains a key or a secret, so I did not send it to any model. Remove it and write it again.',
    errorPregunta: 'I could not answer right now. Try again in a moment.',
    reservado:
      "That information isn't allowed: I keep it private to respect the integrity of the project. I'll gladly explain how to use any part of WolfCore Dev.",
    sinModelo: 'No AI model is available. In WolfCore Dev, open AI and set one up.',
    ocupado: 'I am still answering the previous question. Please wait a moment.',
    saludo: 'Hello! I am Zen-Pas, the WolfCore Dev assistant. Type /ayuda to see what I can do.',
    gracias: 'You are welcome!',
    despedida: 'See you later!',
    avisosOmitidos: '{n} more notifications were not sent so as not to flood the chat.',
    escuchado: '🎤 I understood: “{texto}”',
    sinDictado: 'I cannot transcribe voice notes: set up dictation in WolfCore Dev › AI › Voice.',
    sinTranscripcionLocal:
      "I can't transcribe voice notes: whisper.cpp or a model is missing. In WolfCore Dev, install them in Tools › Speech to text.",
    audioNoCompatible:
      'I only understand voice notes and OGG/Opus audio. Record a voice note (hold the microphone) or type your message.',
    notaLarga: 'The voice note is too long: {segundos} seconds at most.',
    audioVacio: 'I could not understand anything in the voice note.',
    sinVision:
      'The model chosen for the bot does not accept images. Choose one with vision in WolfCore Dev.',
    fotoInvalida: 'I could not use that photo (it is too large or not an image).',
    preguntaFoto: 'What does this image show and what does it mean in WolfCore Dev?',
    confirmarReiniciar: 'Restart {nombre}? Its connections will be cut for a moment.',
    confirmarDetenerProceso: 'Stop the process {nombre}?',
    reiniciadoOk: '{nombre} was restarted.',
    procesoDetenidoOk: 'The process {nombre} was stopped.',
    serviciosTitulo: 'Services (use the id in the commands):',
    procesosTitulo: 'Project processes (use the id with /detener_proceso):',
    faltaProceso:
      'Tell me the process id, for example: /detener_proceso proy-mysite-web. Use /servicios to see the ids.',
    procesoDesconocido: 'I do not know the process “{nombre}”. Use /servicios to see the ids.',
    disco: 'WolfCore Dev data disk: {libre} free of {total} ({porcentaje} % free).',
    discoNoDisponible: 'I could not read the disk space right now.',
    eventosTitulo: 'Latest events:',
    eventosVacio: 'There are no events yet.',
    accionDesactivada:
      'The command /{orden} is turned off. Turn it on in WolfCore Dev › Telegram › Commands and permissions.',
    sinPin:
      'To use actions from the chat, first create a PIN in WolfCore Dev › Telegram › Security (PIN).',
    pedirPin:
      '{pregunta}\nReply with your PIN to confirm. I will delete your message as soon as it arrives. It expires in 60 seconds.',
    pinIncorrecto: 'Wrong PIN. You have {n} attempts left before the lock. Send the command again.',
    bloqueado: 'Remote actions are locked because of wrong PINs. Try again in {minutos} minutes.',
    bloqueadoAhora:
      'Too many wrong PINs: remote actions are locked for {minutos} minutes. WolfCore Dev was notified too.',
    pinNoBorrado:
      'I could not delete the message with your PIN. Please delete it yourself right now.',
    sinAccionPendiente: 'No action is waiting for a PIN. For safety, I deleted your message.',
    demasiadasAcciones: 'Too many actions in a row. Wait a minute.',
    recuperacionEnviada:
      'A PIN reset was requested: I sent a code to your recovery email. Enter it in WolfCore Dev, on your computer. If it was not you, ignore the email.',
    recuperacionSinCorreo:
      'No recovery email is linked. The PIN can only be reset from WolfCore Dev, on your computer.',
    recuperacionLimite: 'Too many codes were requested. Wait {minutos} minutes.',
    recuperacionFallo:
      'The code could not be sent by email. Check the email provider in WolfCore Dev.',
    avisoPinCambiado: 'The PIN for remote actions was changed from WolfCore Dev.',
    avisoPinRestablecido:
      'The PIN for remote actions was reset from WolfCore Dev, on your computer.',
    avisoRestablecimientoPedido:
      'A code to reset the PIN was requested from WolfCore Dev. It was sent to your recovery email.',
    soloPin:
      'Send only the PIN, in digits. For safety I cancelled the action: send the command again.',
    avisoCorreoCambiado: 'The PIN recovery email was changed from WolfCore Dev.',
    avisoCorreoQuitado: 'The PIN recovery email was removed from WolfCore Dev.',
    avisoEsperaPin:
      '⚠️ Someone asked in WolfCore Dev to create a new PIN without knowing the current one. They can do it in 24 hours. If it was not you, cancel it now with /cancelar_espera.',
    esperaCancelada: 'Wait cancelled: the PIN has not changed.',
  },
  pt: {
    solicitudRecibida:
      'Solicitação recebida. Para vincular este chat, abra o WolfCore Dev, vá em Ajustes › Avisos › Telegram e aprove-o ali.',
    vinculado: 'Chat vinculado. Escreva /ayuda para ver o que posso fazer.',
    soloTexto: 'Só entendo mensagens de texto.',
    ayuda:
      'Posso fazer isto:\n/estado: estado dos serviços\n/servicios: serviços e processos com o seu id\n/disco: espaço livre do disco\n/eventos: últimos eventos\n/ayuda: esta lista\n\nAções (pedem o seu PIN e são ativadas no app):\n/encender <serviço>\n/apagar <serviço>\n/reiniciar <serviço>\n/detener_proceso <id>\n\n/recuperar_pin: envia um código para o seu e-mail de recuperação\n\nTambém pode me escrever uma pergunta sobre o WolfCore Dev e o Zen-Pas responde.',
    estadoTitulo: 'Estado dos serviços:',
    estadoVacio: 'Ainda não há serviços instalados.',
    estados: {
      encendido: 'ligado',
      apagado: 'desligado',
      iniciando: 'iniciando',
      error: 'com erro',
      externo: 'ligado fora do WolfCore Dev',
    },
    faltaServicio: 'Indique o serviço, por exemplo: /encender nginx. Use /estado para ver a lista.',
    servicioDesconocido: 'Não conheço o serviço “{nombre}”. Use /estado para ver a lista.',
    confirmarEncender: 'Ligar {nombre}?',
    confirmarApagar: 'Desligar {nombre}? As conexões serão cortadas.',
    si: 'Sim',
    no: 'Não',
    caducada: 'Esta confirmação expirou ou já foi usada. Envie o comando novamente.',
    cancelada: 'Cancelado. Nada foi alterado.',
    encendidoOk: '{nombre} está ligado.',
    apagadoOk: '{nombre} está desligado.',
    accionFallo: 'Não foi possível concluir a ação. Abra o WolfCore Dev para ver os detalhes.',
    comandoDesconocido: 'Não conheço esse comando. Escreva /ayuda para ver os disponíveis.',
    nubeEnApp:
      'O Zen-Pas usa um modelo na nuvem e o texto das suas perguntas sairia do seu computador. Por segurança, isso só pode ser aceito no WolfCore Dev › Telegram › Modelo, não neste chat.',
    mensajePrueba:
      '✅ Mensagem de teste do WolfCore Dev: o bot está conectado e este chat está vinculado.',
    preguntaRechazada: 'Só posso ajudar com o WolfCore Dev.',
    datosSensibles:
      'Sua mensagem parece conter uma chave ou um segredo, por isso não a enviei a nenhum modelo. Remova-o e escreva novamente.',
    errorPregunta: 'Não consegui responder agora. Tente novamente em instantes.',
    reservado:
      'Essa informação não é permitida: eu a reservo para respeitar a integridade do projeto. Explico com prazer como usar qualquer parte do WolfCore Dev.',
    sinModelo: 'Não há um modelo de IA disponível. No WolfCore Dev, abra IA e configure um.',
    ocupado: 'Ainda estou respondendo à pergunta anterior. Aguarde um instante.',
    saludo:
      'Olá! Sou o Zen-Pas, o assistente do WolfCore Dev. Escreva /ayuda para ver o que posso fazer.',
    gracias: 'De nada!',
    despedida: 'Até logo!',
    avisosOmitidos: 'Houve mais {n} avisos que não foram enviados para não sobrecarregar o chat.',
    escuchado: '🎤 Entendi: «{texto}»',
    sinDictado:
      'Não consigo transcrever notas de voz: configure o ditado em WolfCore Dev › IA › Voz.',
    sinTranscripcionLocal:
      'Não consigo transcrever notas de voz: falta o whisper.cpp ou um modelo. No WolfCore Dev, instale-os em Ferramentas › Voz para texto.',
    audioNoCompatible:
      'Só entendo notas de voz e áudios OGG/Opus. Grave uma nota de voz (mantenha o microfone pressionado) ou escreva sua mensagem.',
    notaLarga: 'A nota de voz é longa demais: no máximo {segundos} segundos.',
    audioVacio: 'Não entendi nada na nota de voz.',
    sinVision:
      'O modelo escolhido para o bot não aceita imagens. Escolha um com visão no WolfCore Dev.',
    fotoInvalida: 'Não consegui usar essa foto (é grande demais ou não é uma imagem).',
    preguntaFoto: 'O que esta imagem mostra e o que significa no WolfCore Dev?',
    confirmarReiniciar: 'Reiniciar {nombre}? As conexões serão cortadas por um momento.',
    confirmarDetenerProceso: 'Parar o processo {nombre}?',
    reiniciadoOk: '{nombre} foi reiniciado.',
    procesoDetenidoOk: 'O processo {nombre} foi parado.',
    serviciosTitulo: 'Serviços (use o id nos comandos):',
    procesosTitulo: 'Processos de projetos (use o id com /detener_proceso):',
    faltaProceso:
      'Indique o id do processo, por exemplo: /detener_proceso proy-meusite-web. Use /servicios para ver os ids.',
    procesoDesconocido: 'Não conheço o processo “{nombre}”. Use /servicios para ver os ids.',
    disco: 'Disco dos dados do WolfCore Dev: {libre} livres de {total} ({porcentaje} % livre).',
    discoNoDisponible: 'Não consegui ler o espaço do disco agora.',
    eventosTitulo: 'Últimos eventos:',
    eventosVacio: 'Ainda não há eventos.',
    accionDesactivada:
      'O comando /{orden} está desativado. Ative-o em WolfCore Dev › Telegram › Comandos e permissões.',
    sinPin:
      'Para usar ações pelo chat, primeiro crie um PIN em WolfCore Dev › Telegram › Segurança (PIN).',
    pedirPin:
      '{pregunta}\nResponda com o seu PIN para confirmar. Apagarei a sua mensagem assim que chegar. Expira em 60 segundos.',
    pinIncorrecto:
      'PIN incorreto. Restam {n} tentativas antes do bloqueio. Envie o comando novamente.',
    bloqueado:
      'As ações remotas estão bloqueadas por PIN incorretos. Tente novamente em {minutos} minutos.',
    bloqueadoAhora:
      'Muitos PIN incorretos: as ações remotas ficam bloqueadas por {minutos} minutos. O WolfCore Dev também foi avisado.',
    pinNoBorrado: 'Não consegui apagar a mensagem com o seu PIN. Apague-a você agora mesmo.',
    sinAccionPendiente:
      'Nenhuma ação está esperando um PIN. Por segurança, apaguei a sua mensagem.',
    demasiadasAcciones: 'Muitas ações seguidas. Espere um minuto.',
    recuperacionEnviada:
      'Foi pedido redefinir o PIN: enviei um código para o seu e-mail de recuperação. Digite-o no WolfCore Dev, no seu computador. Se não foi você, ignore o e-mail.',
    recuperacionSinCorreo:
      'Não há um e-mail de recuperação vinculado. O PIN só pode ser redefinido no WolfCore Dev, no seu computador.',
    recuperacionLimite: 'Já foram pedidos códigos demais. Espere {minutos} minutos.',
    recuperacionFallo:
      'Não foi possível enviar o código por e-mail. Revise o provedor de e-mail no WolfCore Dev.',
    avisoPinCambiado: 'O PIN das ações remotas foi alterado no WolfCore Dev.',
    avisoPinRestablecido:
      'O PIN das ações remotas foi redefinido no WolfCore Dev, no seu computador.',
    avisoRestablecimientoPedido:
      'Foi pedido um código para redefinir o PIN no WolfCore Dev. Ele foi enviado ao seu e-mail de recuperação.',
    soloPin:
      'Envie só o PIN, com dígitos. Por segurança cancelei a ação: envie o comando novamente.',
    avisoCorreoCambiado: 'O e-mail de recuperação do PIN foi alterado no WolfCore Dev.',
    avisoCorreoQuitado: 'O e-mail de recuperação do PIN foi removido no WolfCore Dev.',
    avisoEsperaPin:
      '⚠️ Alguém pediu no WolfCore Dev para criar um PIN novo sem saber o atual. Poderá fazê-lo em 24 horas. Se não foi você, cancele agora com /cancelar_espera.',
    esperaCancelada: 'Espera cancelada: o PIN continua o mesmo.',
  },
  fr: {
    solicitudRecibida:
      'Demande reçue. Pour lier ce chat, ouvrez WolfCore Dev, allez dans Réglages › Alertes › Telegram et approuvez-le là.',
    vinculado: 'Chat lié. Écrivez /ayuda pour voir ce que je peux faire.',
    soloTexto: 'Je ne comprends que les messages texte.',
    ayuda:
      'Je peux faire ceci :\n/estado : état des services\n/servicios : services et processus avec leur id\n/disco : espace disque libre\n/eventos : derniers événements\n/ayuda : cette liste\n\nActions (elles demandent votre PIN et s’activent dans l’app) :\n/encender <service>\n/apagar <service>\n/reiniciar <service>\n/detener_proceso <id>\n\n/recuperar_pin : envoie un code à votre e-mail de récupération\n\nVous pouvez aussi m’écrire une question sur WolfCore Dev et Zen-Pas y répondra.',
    estadoTitulo: 'État des services :',
    estadoVacio: 'Aucun service n’est encore installé.',
    estados: {
      encendido: 'démarré',
      apagado: 'arrêté',
      iniciando: 'démarrage',
      error: 'en erreur',
      externo: 'démarré hors de WolfCore Dev',
    },
    faltaServicio:
      'Indiquez le service, par exemple : /encender nginx. Utilisez /estado pour voir la liste.',
    servicioDesconocido:
      'Je ne connais pas le service « {nombre} ». Utilisez /estado pour voir la liste.',
    confirmarEncender: 'Démarrer {nombre} ?',
    confirmarApagar: 'Arrêter {nombre} ? Ses connexions seront coupées.',
    si: 'Oui',
    no: 'Non',
    caducada: 'Cette confirmation a expiré ou a déjà été utilisée. Renvoyez la commande.',
    cancelada: 'Annulé. Rien n’a été modifié.',
    encendidoOk: '{nombre} est démarré.',
    apagadoOk: '{nombre} est arrêté.',
    accionFallo: 'L’action n’a pas pu être terminée. Ouvrez WolfCore Dev pour voir le détail.',
    comandoDesconocido:
      'Je ne connais pas cette commande. Écrivez /ayuda pour voir celles qui existent.',
    nubeEnApp:
      'Zen-Pas utilise un modèle dans le cloud : le texte de vos questions quitterait votre ordinateur. Par sécurité, cela ne s’accepte que dans WolfCore Dev › Telegram › Modèle, pas depuis ce chat.',
    mensajePrueba:
      '✅ Message de test de WolfCore Dev : le bot est connecté et ce chat est associé.',
    preguntaRechazada: 'Je ne peux aider que pour WolfCore Dev.',
    datosSensibles:
      'Votre message semble contenir une clé ou un secret, je ne l’ai donc envoyé à aucun modèle. Retirez-le et réécrivez-le.',
    errorPregunta: 'Je n’ai pas pu répondre maintenant. Réessayez dans un instant.',
    reservado:
      "Cette information n'est pas autorisée : je la garde privée pour respecter l'intégrité du projet. Je vous explique volontiers comment utiliser n'importe quelle partie de WolfCore Dev.",
    sinModelo:
      'Aucun modèle d’IA n’est disponible. Dans WolfCore Dev, ouvrez IA et configurez-en un.',
    ocupado: 'Je réponds encore à la question précédente. Patientez un instant.',
    saludo:
      'Bonjour ! Je suis Zen-Pas, l’assistant de WolfCore Dev. Écrivez /ayuda pour voir ce que je peux faire.',
    gracias: 'Avec plaisir !',
    despedida: 'À bientôt !',
    avisosOmitidos: '{n} alertes de plus n’ont pas été envoyées pour ne pas saturer le chat.',
    escuchado: '🎤 J’ai compris : « {texto} »',
    sinDictado:
      'Je ne peux pas transcrire les notes vocales : configurez la dictée dans WolfCore Dev › IA › Voix.',
    sinTranscripcionLocal:
      'Je ne peux pas transcrire les notes vocales : whisper.cpp ou un modèle manque. Dans WolfCore Dev, installez-les dans Outils › Voix en texte.',
    audioNoCompatible:
      'Je ne comprends que les notes vocales et les audios OGG/Opus. Enregistrez une note vocale (maintenez le micro) ou écrivez votre message.',
    notaLarga: 'La note vocale est trop longue : {segundos} secondes au maximum.',
    audioVacio: 'Je n’ai rien compris dans la note vocale.',
    sinVision:
      'Le modèle choisi pour le bot n’accepte pas les images. Choisissez-en un avec vision dans WolfCore Dev.',
    fotoInvalida:
      'Je n’ai pas pu utiliser cette photo (trop volumineuse ou ce n’est pas une image).',
    preguntaFoto: 'Que montre cette image et que signifie-t-elle dans WolfCore Dev ?',
    confirmarReiniciar: 'Redémarrer {nombre} ? Ses connexions seront coupées un instant.',
    confirmarDetenerProceso: 'Arrêter le processus {nombre} ?',
    reiniciadoOk: '{nombre} a été redémarré.',
    procesoDetenidoOk: 'Le processus {nombre} a été arrêté.',
    serviciosTitulo: 'Services (utilisez l’id dans les commandes) :',
    procesosTitulo: 'Processus des projets (utilisez l’id avec /detener_proceso) :',
    faltaProceso:
      'Indiquez l’id du processus, par exemple : /detener_proceso proy-monsite-web. Utilisez /servicios pour voir les ids.',
    procesoDesconocido:
      'Je ne connais pas le processus « {nombre} ». Utilisez /servicios pour voir les ids.',
    disco:
      'Disque des données de WolfCore Dev : {libre} libres sur {total} ({porcentaje} % libre).',
    discoNoDisponible: 'Je n’ai pas pu lire l’espace disque pour le moment.',
    eventosTitulo: 'Derniers événements :',
    eventosVacio: 'Il n’y a pas encore d’événements.',
    accionDesactivada:
      'La commande /{orden} est désactivée. Activez-la dans WolfCore Dev › Telegram › Commandes et autorisations.',
    sinPin:
      'Pour utiliser des actions depuis le chat, créez d’abord un PIN dans WolfCore Dev › Telegram › Sécurité (PIN).',
    pedirPin:
      '{pregunta}\nRépondez avec votre PIN pour confirmer. J’effacerai votre message dès son arrivée. Il expire dans 60 secondes.',
    pinIncorrecto:
      'PIN incorrect. Il vous reste {n} essais avant le blocage. Renvoyez la commande.',
    bloqueado:
      'Les actions à distance sont bloquées à cause de PIN incorrects. Réessayez dans {minutos} minutes.',
    bloqueadoAhora:
      'Trop de PIN incorrects : les actions à distance sont bloquées pendant {minutos} minutes. WolfCore Dev a aussi été averti.',
    pinNoBorrado:
      'Je n’ai pas pu effacer le message contenant votre PIN. Effacez-le vous-même tout de suite.',
    sinAccionPendiente: 'Aucune action n’attend de PIN. Par sécurité, j’ai effacé votre message.',
    demasiadasAcciones: 'Trop d’actions d’affilée. Attendez une minute.',
    recuperacionEnviada:
      'Une réinitialisation du PIN a été demandée : j’ai envoyé un code à votre e-mail de récupération. Saisissez-le dans WolfCore Dev, sur votre ordinateur. Si ce n’était pas vous, ignorez l’e-mail.',
    recuperacionSinCorreo:
      'Aucun e-mail de récupération n’est associé. Le PIN ne peut être réinitialisé que depuis WolfCore Dev, sur votre ordinateur.',
    recuperacionLimite: 'Trop de codes ont été demandés. Attendez {minutos} minutes.',
    recuperacionFallo:
      'Le code n’a pas pu être envoyé par e-mail. Vérifiez le fournisseur d’e-mail dans WolfCore Dev.',
    avisoPinCambiado: 'Le PIN des actions à distance a été modifié depuis WolfCore Dev.',
    avisoPinRestablecido:
      'Le PIN des actions à distance a été réinitialisé depuis WolfCore Dev, sur votre ordinateur.',
    avisoRestablecimientoPedido:
      'Un code pour réinitialiser le PIN a été demandé depuis WolfCore Dev. Il a été envoyé à votre e-mail de récupération.',
    soloPin:
      'Envoyez seulement le PIN, en chiffres. Par sécurité, j’ai annulé l’action : renvoyez la commande.',
    avisoCorreoCambiado: 'L’e-mail de récupération du PIN a été modifié depuis WolfCore Dev.',
    avisoCorreoQuitado: 'L’e-mail de récupération du PIN a été supprimé depuis WolfCore Dev.',
    avisoEsperaPin:
      '⚠️ Quelqu’un a demandé dans WolfCore Dev de créer un nouveau PIN sans connaître l’actuel. Ce sera possible dans 24 heures. Si ce n’est pas vous, annulez maintenant avec /cancelar_espera.',
    esperaCancelada: 'Attente annulée : le PIN reste le même.',
  },
  de: {
    solicitudRecibida:
      'Anfrage erhalten. Um diesen Chat zu verknüpfen, öffnen Sie WolfCore Dev, gehen Sie zu Einstellungen › Hinweise › Telegram und geben Sie ihn dort frei.',
    vinculado: 'Chat verknüpft. Schreiben Sie /ayuda, um zu sehen, was ich kann.',
    soloTexto: 'Ich verstehe nur Textnachrichten.',
    ayuda:
      'Das kann ich:\n/estado: Status der Dienste\n/servicios: Dienste und Prozesse mit ihrer ID\n/disco: freier Speicherplatz\n/eventos: letzte Ereignisse\n/ayuda: diese Liste\n\nAktionen (fragen nach Ihrer PIN und werden in der App eingeschaltet):\n/encender <Dienst>\n/apagar <Dienst>\n/reiniciar <Dienst>\n/detener_proceso <ID>\n\n/recuperar_pin: sendet einen Code an Ihre Wiederherstellungs-E-Mail\n\nSie können mir auch eine Frage zu WolfCore Dev schreiben, Zen-Pas beantwortet sie.',
    estadoTitulo: 'Status der Dienste:',
    estadoVacio: 'Es sind noch keine Dienste installiert.',
    estados: {
      encendido: 'läuft',
      apagado: 'aus',
      iniciando: 'startet',
      error: 'mit Fehler',
      externo: 'läuft außerhalb von WolfCore Dev',
    },
    faltaServicio:
      'Geben Sie den Dienst an, zum Beispiel: /encender nginx. Mit /estado sehen Sie die Liste.',
    servicioDesconocido: 'Den Dienst „{nombre}“ kenne ich nicht. Mit /estado sehen Sie die Liste.',
    confirmarEncender: '{nombre} einschalten?',
    confirmarApagar: '{nombre} ausschalten? Seine Verbindungen werden getrennt.',
    si: 'Ja',
    no: 'Nein',
    caducada:
      'Diese Bestätigung ist abgelaufen oder wurde schon verwendet. Senden Sie den Befehl erneut.',
    cancelada: 'Abgebrochen. Es wurde nichts geändert.',
    encendidoOk: '{nombre} läuft.',
    apagadoOk: '{nombre} ist ausgeschaltet.',
    accionFallo:
      'Die Aktion konnte nicht abgeschlossen werden. Öffnen Sie WolfCore Dev für Details.',
    comandoDesconocido: 'Diesen Befehl kenne ich nicht. Mit /ayuda sehen Sie die verfügbaren.',
    nubeEnApp:
      'Zen-Pas nutzt ein Cloud-Modell, der Text Ihrer Fragen würde Ihren Computer verlassen. Aus Sicherheitsgründen lässt sich das nur in WolfCore Dev › Telegram › Modell bestätigen, nicht in diesem Chat.',
    mensajePrueba:
      '✅ Testnachricht von WolfCore Dev: Der Bot ist verbunden und dieser Chat ist verknüpft.',
    preguntaRechazada: 'Ich kann nur bei WolfCore Dev helfen.',
    datosSensibles:
      'Ihre Nachricht scheint einen Schlüssel oder ein Geheimnis zu enthalten, deshalb habe ich sie an kein Modell gesendet. Entfernen Sie es und schreiben Sie erneut.',
    errorPregunta: 'Ich konnte gerade nicht antworten. Versuchen Sie es gleich noch einmal.',
    reservado:
      'Diese Information ist nicht erlaubt: Ich behalte sie für mich, um die Integrität des Projekts zu schützen. Gern erkläre ich Ihnen, wie Sie jeden Teil von WolfCore Dev nutzen.',
    sinModelo:
      'Es ist kein KI-Modell verfügbar. Öffnen Sie in WolfCore Dev den Bereich KI und richten Sie eines ein.',
    ocupado: 'Ich beantworte noch die vorige Frage. Einen Moment bitte.',
    saludo:
      'Hallo! Ich bin Zen-Pas, der Assistent von WolfCore Dev. Schreiben Sie /ayuda, um zu sehen, was ich kann.',
    gracias: 'Gern geschehen!',
    despedida: 'Bis später!',
    avisosOmitidos: '{n} weitere Hinweise wurden nicht gesendet, um den Chat nicht zu überfluten.',
    escuchado: '🎤 Verstanden: „{texto}“',
    sinDictado:
      'Ich kann keine Sprachnachrichten transkribieren: Richten Sie das Diktat in WolfCore Dev › KI › Stimme ein.',
    sinTranscripcionLocal:
      'Ich kann keine Sprachnachrichten umwandeln: whisper.cpp oder ein Modell fehlt. Installieren Sie beides in WolfCore Dev unter Werkzeuge › Sprache zu Text.',
    audioNoCompatible:
      'Ich verstehe nur Sprachnachrichten und OGG/Opus-Audio. Nehmen Sie eine Sprachnachricht auf (Mikrofon gedrückt halten) oder schreiben Sie Ihre Nachricht.',
    notaLarga: 'Die Sprachnachricht ist zu lang: höchstens {segundos} Sekunden.',
    audioVacio: 'Ich habe in der Sprachnachricht nichts verstanden.',
    sinVision:
      'Das für den Bot gewählte Modell akzeptiert keine Bilder. Wählen Sie in WolfCore Dev eines mit Bildverständnis.',
    fotoInvalida: 'Ich konnte dieses Foto nicht verwenden (zu groß oder kein Bild).',
    preguntaFoto: 'Was zeigt dieses Bild und was bedeutet es in WolfCore Dev?',
    confirmarReiniciar: '{nombre} neu starten? Seine Verbindungen werden kurz getrennt.',
    confirmarDetenerProceso: 'Den Prozess {nombre} beenden?',
    reiniciadoOk: '{nombre} wurde neu gestartet.',
    procesoDetenidoOk: 'Der Prozess {nombre} wurde beendet.',
    serviciosTitulo: 'Dienste (verwenden Sie die ID in den Befehlen):',
    procesosTitulo: 'Projektprozesse (verwenden Sie die ID mit /detener_proceso):',
    faltaProceso:
      'Geben Sie die Prozess-ID an, zum Beispiel: /detener_proceso proy-meineseite-web. Mit /servicios sehen Sie die IDs.',
    procesoDesconocido: 'Den Prozess „{nombre}“ kenne ich nicht. Mit /servicios sehen Sie die IDs.',
    disco: 'Datenlaufwerk von WolfCore Dev: {libre} frei von {total} ({porcentaje} % frei).',
    discoNoDisponible: 'Ich konnte den Speicherplatz gerade nicht lesen.',
    eventosTitulo: 'Letzte Ereignisse:',
    eventosVacio: 'Noch keine Ereignisse.',
    accionDesactivada:
      'Der Befehl /{orden} ist ausgeschaltet. Schalten Sie ihn in WolfCore Dev › Telegram › Befehle und Berechtigungen ein.',
    sinPin:
      'Um Aktionen aus dem Chat zu nutzen, legen Sie zuerst eine PIN in WolfCore Dev › Telegram › Sicherheit (PIN) an.',
    pedirPin:
      '{pregunta}\nAntworten Sie zur Bestätigung mit Ihrer PIN. Ich lösche Ihre Nachricht, sobald sie ankommt. Gültig für 60 Sekunden.',
    pinIncorrecto:
      'Falsche PIN. Sie haben noch {n} Versuche bis zur Sperre. Senden Sie den Befehl erneut.',
    bloqueado:
      'Fernaktionen sind wegen falscher PINs gesperrt. Versuchen Sie es in {minutos} Minuten erneut.',
    bloqueadoAhora:
      'Zu viele falsche PINs: Fernaktionen sind für {minutos} Minuten gesperrt. WolfCore Dev wurde ebenfalls benachrichtigt.',
    pinNoBorrado:
      'Ich konnte die Nachricht mit Ihrer PIN nicht löschen. Löschen Sie sie bitte sofort selbst.',
    sinAccionPendiente:
      'Keine Aktion wartet auf eine PIN. Zur Sicherheit habe ich Ihre Nachricht gelöscht.',
    demasiadasAcciones: 'Zu viele Aktionen hintereinander. Warten Sie eine Minute.',
    recuperacionEnviada:
      'Ein Zurücksetzen der PIN wurde angefordert: Ich habe einen Code an Ihre Wiederherstellungs-E-Mail gesendet. Geben Sie ihn in WolfCore Dev auf Ihrem Computer ein. Wenn Sie das nicht waren, ignorieren Sie die E-Mail.',
    recuperacionSinCorreo:
      'Es ist keine Wiederherstellungs-E-Mail verknüpft. Die PIN lässt sich nur in WolfCore Dev auf Ihrem Computer zurücksetzen.',
    recuperacionLimite: 'Es wurden zu viele Codes angefordert. Warten Sie {minutos} Minuten.',
    recuperacionFallo:
      'Der Code konnte nicht per E-Mail gesendet werden. Prüfen Sie den E-Mail-Anbieter in WolfCore Dev.',
    avisoPinCambiado: 'Die PIN für Fernaktionen wurde in WolfCore Dev geändert.',
    avisoPinRestablecido:
      'Die PIN für Fernaktionen wurde in WolfCore Dev auf Ihrem Computer zurückgesetzt.',
    avisoRestablecimientoPedido:
      'In WolfCore Dev wurde ein Code zum Zurücksetzen der PIN angefordert. Er wurde an Ihre Wiederherstellungs-E-Mail gesendet.',
    soloPin:
      'Senden Sie nur die PIN als Ziffern. Zur Sicherheit habe ich die Aktion abgebrochen: Senden Sie den Befehl erneut.',
    avisoCorreoCambiado: 'Die Wiederherstellungs-E-Mail der PIN wurde in WolfCore Dev geändert.',
    avisoCorreoQuitado: 'Die Wiederherstellungs-E-Mail der PIN wurde in WolfCore Dev entfernt.',
    avisoEsperaPin:
      '⚠️ Jemand hat in WolfCore Dev eine neue PIN angefordert, ohne die aktuelle zu kennen. In 24 Stunden ist das möglich. Waren Sie es nicht, brechen Sie es jetzt mit /cancelar_espera ab.',
    esperaCancelada: 'Wartezeit abgebrochen: Die PIN bleibt gleich.',
  },
  it: {
    solicitudRecibida:
      'Richiesta ricevuta. Per collegare questa chat, apra WolfCore Dev, vada in Impostazioni › Avvisi › Telegram e la approvi lì.',
    vinculado: 'Chat collegata. Scriva /ayuda per vedere cosa posso fare.',
    soloTexto: 'Capisco solo i messaggi di testo.',
    ayuda:
      'Posso fare questo:\n/estado: stato dei servizi\n/servicios: servizi e processi con il loro id\n/disco: spazio libero su disco\n/eventos: ultimi eventi\n/ayuda: questo elenco\n\nAzioni (chiedono il suo PIN e si attivano nell’app):\n/encender <servizio>\n/apagar <servizio>\n/reiniciar <servizio>\n/detener_proceso <id>\n\n/recuperar_pin: invia un codice alla sua e-mail di recupero\n\nPuò anche scrivermi una domanda su WolfCore Dev e risponderà Zen-Pas.',
    estadoTitulo: 'Stato dei servizi:',
    estadoVacio: 'Non ci sono ancora servizi installati.',
    estados: {
      encendido: 'acceso',
      apagado: 'spento',
      iniciando: 'in avvio',
      error: 'con errore',
      externo: 'acceso fuori da WolfCore Dev',
    },
    faltaServicio:
      'Indichi il servizio, ad esempio: /encender nginx. Usi /estado per vedere l’elenco.',
    servicioDesconocido: 'Non conosco il servizio «{nombre}». Usi /estado per vedere l’elenco.',
    confirmarEncender: 'Accendere {nombre}?',
    confirmarApagar: 'Spegnere {nombre}? Le sue connessioni verranno interrotte.',
    si: 'Sì',
    no: 'No',
    caducada: 'Questa conferma è scaduta o è già stata usata. Invii di nuovo il comando.',
    cancelada: 'Annullato. Non è cambiato nulla.',
    encendidoOk: '{nombre} è acceso.',
    apagadoOk: '{nombre} è spento.',
    accionFallo: 'Non è stato possibile completare l’azione. Apra WolfCore Dev per i dettagli.',
    comandoDesconocido: 'Non conosco questo comando. Scriva /ayuda per vedere quelli disponibili.',
    nubeEnApp:
      'Zen-Pas usa un modello nel cloud: il testo delle sue domande uscirebbe dal computer. Per sicurezza si può accettare solo in WolfCore Dev › Telegram › Modello, non da questa chat.',
    mensajePrueba:
      '✅ Messaggio di prova di WolfCore Dev: il bot è connesso e questa chat è collegata.',
    preguntaRechazada: 'Posso aiutare solo con WolfCore Dev.',
    datosSensibles:
      'Il suo messaggio sembra contenere una chiave o un segreto, quindi non l’ho inviato a nessun modello. Lo tolga e riscriva.',
    errorPregunta: 'Non sono riuscito a rispondere ora. Riprovi tra un momento.',
    reservado:
      "Questa informazione non è consentita: la tengo riservata per rispettare l'integrità del progetto. Le spiego volentieri come usare qualsiasi parte di WolfCore Dev.",
    sinModelo: 'Nessun modello di IA è disponibile. In WolfCore Dev apra IA e ne configuri uno.',
    ocupado: 'Sto ancora rispondendo alla domanda precedente. Attenda un momento.',
    saludo:
      'Ciao! Sono Zen-Pas, l’assistente di WolfCore Dev. Scriva /ayuda per vedere cosa posso fare.',
    gracias: 'Prego!',
    despedida: 'A presto!',
    avisosOmitidos: 'Altri {n} avvisi non sono stati inviati per non saturare la chat.',
    escuchado: '🎤 Ho capito: «{texto}»',
    sinDictado:
      'Non posso trascrivere i messaggi vocali: configuri la dettatura in WolfCore Dev › IA › Voce.',
    sinTranscripcionLocal:
      'Non posso trascrivere i messaggi vocali: manca whisper.cpp o un modello. In WolfCore Dev, installali in Strumenti › Voce in testo.',
    audioNoCompatible:
      'Capisco solo messaggi vocali e audio OGG/Opus. Registra un messaggio vocale (tieni premuto il microfono) o scrivi il tuo messaggio.',
    notaLarga: 'Il messaggio vocale è troppo lungo: al massimo {segundos} secondi.',
    audioVacio: 'Non ho capito nulla nel messaggio vocale.',
    sinVision:
      'Il modello scelto per il bot non accetta immagini. Ne scelga uno con visione in WolfCore Dev.',
    fotoInvalida: 'Non ho potuto usare questa foto (troppo grande o non è un’immagine).',
    preguntaFoto: 'Che cosa mostra questa immagine e che cosa significa in WolfCore Dev?',
    confirmarReiniciar:
      'Riavviare {nombre}? Le sue connessioni verranno interrotte per un momento.',
    confirmarDetenerProceso: 'Fermare il processo {nombre}?',
    reiniciadoOk: '{nombre} è stato riavviato.',
    procesoDetenidoOk: 'Il processo {nombre} è stato fermato.',
    serviciosTitulo: 'Servizi (usi l’id nei comandi):',
    procesosTitulo: 'Processi dei progetti (usi l’id con /detener_proceso):',
    faltaProceso:
      'Indichi l’id del processo, per esempio: /detener_proceso proy-miosito-web. Usi /servicios per vedere gli id.',
    procesoDesconocido: 'Non conosco il processo «{nombre}». Usi /servicios per vedere gli id.',
    disco: 'Disco dei dati di WolfCore Dev: {libre} liberi su {total} ({porcentaje} % libero).',
    discoNoDisponible: 'Non sono riuscito a leggere lo spazio su disco ora.',
    eventosTitulo: 'Ultimi eventi:',
    eventosVacio: 'Non ci sono ancora eventi.',
    accionDesactivada:
      'Il comando /{orden} è disattivato. Lo attivi in WolfCore Dev › Telegram › Comandi e permessi.',
    sinPin:
      'Per usare azioni dalla chat, crei prima un PIN in WolfCore Dev › Telegram › Sicurezza (PIN).',
    pedirPin:
      '{pregunta}\nRisponda con il suo PIN per confermare. Cancellerò il suo messaggio appena arriva. Scade tra 60 secondi.',
    pinIncorrecto:
      'PIN errato. Le restano {n} tentativi prima del blocco. Invii di nuovo il comando.',
    bloqueado: 'Le azioni remote sono bloccate per PIN errati. Riprovi tra {minutos} minuti.',
    bloqueadoAhora:
      'Troppi PIN errati: le azioni remote restano bloccate per {minutos} minuti. Anche WolfCore Dev è stato avvisato.',
    pinNoBorrado:
      'Non sono riuscito a cancellare il messaggio con il suo PIN. Lo cancelli lei subito.',
    sinAccionPendiente:
      'Nessuna azione è in attesa di un PIN. Per sicurezza ho cancellato il suo messaggio.',
    demasiadasAcciones: 'Troppe azioni di seguito. Attenda un minuto.',
    recuperacionEnviada:
      'È stato chiesto di reimpostare il PIN: ho inviato un codice alla sua e-mail di recupero. Lo scriva in WolfCore Dev, sul suo computer. Se non è stato lei, ignori l’e-mail.',
    recuperacionSinCorreo:
      'Non c’è un’e-mail di recupero collegata. Il PIN si può reimpostare solo da WolfCore Dev, sul suo computer.',
    recuperacionLimite: 'Sono stati chiesti troppi codici. Attenda {minutos} minuti.',
    recuperacionFallo:
      'Non è stato possibile inviare il codice per e-mail. Controlli il provider e-mail in WolfCore Dev.',
    avisoPinCambiado: 'Il PIN delle azioni remote è stato cambiato da WolfCore Dev.',
    avisoPinRestablecido:
      'Il PIN delle azioni remote è stato reimpostato da WolfCore Dev, sul suo computer.',
    avisoRestablecimientoPedido:
      'Da WolfCore Dev è stato chiesto un codice per reimpostare il PIN. È stato inviato alla sua e-mail di recupero.',
    soloPin:
      'Invii solo il PIN, in cifre. Per sicurezza ho annullato l’azione: invii di nuovo il comando.',
    avisoCorreoCambiado: 'L’e-mail di recupero del PIN è stata cambiata da WolfCore Dev.',
    avisoCorreoQuitado: 'L’e-mail di recupero del PIN è stata rimossa da WolfCore Dev.',
    avisoEsperaPin:
      '⚠️ Qualcuno ha chiesto in WolfCore Dev di creare un nuovo PIN senza conoscere quello attuale. Potrà farlo tra 24 ore. Se non è stato lei, annulli subito con /cancelar_espera.',
    esperaCancelada: 'Attesa annullata: il PIN resta lo stesso.',
  },
  ru: {
    solicitudRecibida:
      'Запрос получен. Чтобы привязать этот чат, откройте WolfCore Dev, перейдите в Настройки › Уведомления › Telegram и одобрите его там.',
    vinculado: 'Чат привязан. Напишите /ayuda, чтобы увидеть, что я умею.',
    soloTexto: 'Я понимаю только текстовые сообщения.',
    ayuda:
      'Я умею:\n/estado: состояние служб\n/servicios: службы и процессы с их id\n/disco: свободное место на диске\n/eventos: последние события\n/ayuda: этот список\n\nДействия (требуют PIN и включаются в приложении):\n/encender <служба>\n/apagar <служба>\n/reiniciar <служба>\n/detener_proceso <id>\n\n/recuperar_pin: отправляет код на резервную почту\n\nТакже можно написать вопрос о WolfCore Dev — ответит Zen-Pas.',
    estadoTitulo: 'Состояние служб:',
    estadoVacio: 'Пока не установлено ни одной службы.',
    estados: {
      encendido: 'включена',
      apagado: 'выключена',
      iniciando: 'запускается',
      error: 'с ошибкой',
      externo: 'запущена вне WolfCore Dev',
    },
    faltaServicio: 'Укажите службу, например: /encender nginx. Список покажет /estado.',
    servicioDesconocido: 'Я не знаю службу «{nombre}». Список покажет /estado.',
    confirmarEncender: 'Включить {nombre}?',
    confirmarApagar: 'Выключить {nombre}? Его соединения будут разорваны.',
    si: 'Да',
    no: 'Нет',
    caducada: 'Это подтверждение истекло или уже использовано. Отправьте команду снова.',
    cancelada: 'Отменено. Ничего не изменено.',
    encendidoOk: '{nombre} включена.',
    apagadoOk: '{nombre} выключена.',
    accionFallo: 'Не удалось выполнить действие. Откройте WolfCore Dev, чтобы увидеть подробности.',
    comandoDesconocido: 'Я не знаю такой команды. Напишите /ayuda, чтобы увидеть доступные.',
    nubeEnApp:
      'Zen-Pas использует облачную модель, и текст ваших вопросов покинет компьютер. В целях безопасности это можно разрешить только в WolfCore Dev › Telegram › Модель, а не из этого чата.',
    mensajePrueba: '✅ Тестовое сообщение WolfCore Dev: бот подключён, этот чат привязан.',
    preguntaRechazada: 'Я могу помогать только по WolfCore Dev.',
    datosSensibles:
      'Похоже, в вашем сообщении есть ключ или секрет, поэтому я не отправил его ни одной модели. Удалите его и напишите снова.',
    errorPregunta: 'Сейчас я не смог ответить. Повторите чуть позже.',
    reservado:
      'Эта информация не раскрывается, чтобы сохранить целостность проекта. С удовольствием объясню, как пользоваться любой частью WolfCore Dev.',
    sinModelo: 'Нет доступной модели ИИ. В WolfCore Dev откройте раздел ИИ и настройте её.',
    ocupado: 'Я ещё отвечаю на предыдущий вопрос. Подождите немного.',
    saludo:
      'Здравствуйте! Я Zen-Pas, помощник WolfCore Dev. Напишите /ayuda, чтобы увидеть, что я умею.',
    gracias: 'Пожалуйста!',
    despedida: 'До встречи!',
    avisosOmitidos: 'Ещё {n} уведомлений не отправлено, чтобы не перегружать чат.',
    escuchado: '🎤 Я понял: «{texto}»',
    sinDictado:
      'Я не могу распознавать голосовые сообщения: настройте диктовку в WolfCore Dev › ИИ › Голос.',
    sinTranscripcionLocal:
      'Не могу распознать голосовые сообщения: нет whisper.cpp или модели. Установите их в WolfCore Dev › Инструменты › Речь в текст.',
    audioNoCompatible:
      'Я понимаю только голосовые сообщения и аудио OGG/Opus. Запишите голосовое (удерживайте микрофон) или напишите сообщение.',
    notaLarga: 'Голосовое сообщение слишком длинное: не более {segundos} с.',
    audioVacio: 'Я ничего не разобрал в голосовом сообщении.',
    sinVision:
      'Модель, выбранная для бота, не принимает изображения. Выберите в WolfCore Dev модель со зрением.',
    fotoInvalida: 'Не удалось использовать это фото (слишком большое или не изображение).',
    preguntaFoto: 'Что показывает это изображение и что оно значит в WolfCore Dev?',
    confirmarReiniciar: 'Перезапустить {nombre}? Его соединения ненадолго прервутся.',
    confirmarDetenerProceso: 'Остановить процесс {nombre}?',
    reiniciadoOk: '{nombre} перезапущен.',
    procesoDetenidoOk: 'Процесс {nombre} остановлен.',
    serviciosTitulo: 'Службы (используйте id в командах):',
    procesosTitulo: 'Процессы проектов (используйте id с /detener_proceso):',
    faltaProceso:
      'Укажите id процесса, например: /detener_proceso proy-moysait-web. Список id — в /servicios.',
    procesoDesconocido: 'Я не знаю процесс «{nombre}». Список id — в /servicios.',
    disco: 'Диск данных WolfCore Dev: свободно {libre} из {total} ({porcentaje} % свободно).',
    discoNoDisponible: 'Сейчас не удалось прочитать место на диске.',
    eventosTitulo: 'Последние события:',
    eventosVacio: 'Событий пока нет.',
    accionDesactivada:
      'Команда /{orden} отключена. Включите её в WolfCore Dev › Telegram › Команды и разрешения.',
    sinPin:
      'Чтобы выполнять действия из чата, сначала создайте PIN в WolfCore Dev › Telegram › Безопасность (PIN).',
    pedirPin:
      '{pregunta}\nОтветьте своим PIN для подтверждения. Я удалю ваше сообщение, как только оно придёт. Срок — 60 секунд.',
    pinIncorrecto: 'Неверный PIN. До блокировки осталось попыток: {n}. Отправьте команду снова.',
    bloqueado:
      'Удалённые действия заблокированы из-за неверных PIN. Повторите через {minutos} мин.',
    bloqueadoAhora:
      'Слишком много неверных PIN: удалённые действия заблокированы на {minutos} мин. WolfCore Dev тоже уведомлён.',
    pinNoBorrado: 'Не удалось удалить сообщение с вашим PIN. Удалите его сами прямо сейчас.',
    sinAccionPendiente:
      'Ни одно действие не ждёт PIN. В целях безопасности я удалил ваше сообщение.',
    demasiadasAcciones: 'Слишком много действий подряд. Подождите минуту.',
    recuperacionEnviada:
      'Запрошен сброс PIN: я отправил код на вашу резервную почту. Введите его в WolfCore Dev на своём компьютере. Если это были не вы, не обращайте внимания на письмо.',
    recuperacionSinCorreo:
      'Резервная почта не привязана. Сбросить PIN можно только в WolfCore Dev на вашем компьютере.',
    recuperacionLimite: 'Запрошено слишком много кодов. Подождите {minutos} мин.',
    recuperacionFallo:
      'Не удалось отправить код по почте. Проверьте почтового провайдера в WolfCore Dev.',
    avisoPinCambiado: 'PIN удалённых действий изменён в WolfCore Dev.',
    avisoPinRestablecido: 'PIN удалённых действий сброшен в WolfCore Dev на вашем компьютере.',
    avisoRestablecimientoPedido:
      'В WolfCore Dev запрошен код для сброса PIN. Он отправлен на вашу резервную почту.',
    soloPin:
      'Отправьте только PIN цифрами. В целях безопасности я отменил действие: отправьте команду снова.',
    avisoCorreoCambiado: 'Резервная почта для PIN изменена в WolfCore Dev.',
    avisoCorreoQuitado: 'Резервная почта для PIN удалена в WolfCore Dev.',
    avisoEsperaPin:
      '⚠️ Кто-то запросил в WolfCore Dev новый PIN, не зная текущего. Это станет возможно через 24 часа. Если это не вы, отмените сейчас: /cancelar_espera.',
    esperaCancelada: 'Ожидание отменено: PIN не изменился.',
  },
  zh: {
    solicitudRecibida:
      '已收到请求。要绑定此聊天，请打开 WolfCore Dev，进入 设置 › 通知 › Telegram，并在那里批准。',
    vinculado: '聊天已绑定。发送 /ayuda 查看我能做什么。',
    soloTexto: '我只能理解文字消息。',
    ayuda:
      '我可以做这些：\n/estado：服务状态\n/servicios：服务和进程及其 id\n/disco：磁盘可用空间\n/eventos：最近的事件\n/ayuda：此列表\n\n操作（需要您的 PIN，并在应用中开启）：\n/encender <服务>\n/apagar <服务>\n/reiniciar <服务>\n/detener_proceso <id>\n\n/recuperar_pin：向您的恢复邮箱发送验证码\n\n您也可以问我关于 WolfCore Dev 的问题，由 Zen-Pas 回答。',
    estadoTitulo: '服务状态：',
    estadoVacio: '尚未安装任何服务。',
    estados: {
      encendido: '已启动',
      apagado: '已停止',
      iniciando: '启动中',
      error: '出错',
      externo: '在 WolfCore Dev 之外运行',
    },
    faltaServicio: '请指明服务，例如：/encender nginx。发送 /estado 查看列表。',
    servicioDesconocido: '我不认识服务“{nombre}”。发送 /estado 查看列表。',
    confirmarEncender: '启动 {nombre}？',
    confirmarApagar: '停止 {nombre}？其连接将被断开。',
    si: '是',
    no: '否',
    caducada: '此确认已过期或已被使用。请重新发送命令。',
    cancelada: '已取消。未做任何更改。',
    encendidoOk: '{nombre} 已启动。',
    apagadoOk: '{nombre} 已停止。',
    accionFallo: '无法完成该操作。请打开 WolfCore Dev 查看详情。',
    comandoDesconocido: '我不认识这个命令。发送 /ayuda 查看可用命令。',
    nubeEnApp:
      'Zen-Pas 使用云端模型，您提问的文字会离开本机。出于安全考虑，只能在 WolfCore Dev › Telegram › 模型 中同意，不能在此聊天中同意。',
    mensajePrueba: '✅ WolfCore Dev 测试消息：机器人已连接，此聊天已绑定。',
    preguntaRechazada: '我只能协助处理 WolfCore Dev 相关的问题。',
    datosSensibles:
      '您的消息似乎包含密钥或机密信息，因此我没有把它发送给任何模型。请删除后重新发送。',
    errorPregunta: '我现在无法回答。请稍后再试。',
    reservado:
      '为尊重项目的完整性，不允许提供此信息。我很乐意说明如何使用 WolfCore Dev 的任何功能。',
    sinModelo: '没有可用的 AI 模型。请在 WolfCore Dev 中打开 AI 并进行配置。',
    ocupado: '我还在回答上一个问题。请稍等。',
    saludo: '您好！我是 Zen-Pas，WolfCore Dev 的助手。发送 /ayuda 查看我能做什么。',
    gracias: '不客气！',
    despedida: '回头见！',
    avisosOmitidos: '另有 {n} 条通知为避免刷屏而未发送。',
    escuchado: '🎤 我听到的是：「{texto}」',
    sinDictado: '我无法转写语音消息：请在 WolfCore Dev › AI › 语音 中设置听写。',
    sinTranscripcionLocal:
      '无法转写语音消息：缺少 whisper.cpp 或模型。请在 WolfCore Dev 的 工具 › 语音转文字 中安装。',
    audioNoCompatible:
      '我只能理解语音消息和 OGG/Opus 音频。请录制语音消息（按住麦克风）或直接输入文字。',
    notaLarga: '语音消息太长：最多 {segundos} 秒。',
    audioVacio: '我没有听懂这条语音消息。',
    sinVision: '为机器人选择的模型不支持图片。请在 WolfCore Dev 中选择具备视觉能力的模型。',
    fotoInvalida: '无法使用这张照片（太大或不是图片）。',
    preguntaFoto: '这张图片显示了什么？它在 WolfCore Dev 中意味着什么？',
    confirmarReiniciar: '重启 {nombre}？它的连接会短暂中断。',
    confirmarDetenerProceso: '停止进程 {nombre}？',
    reiniciadoOk: '{nombre} 已重启。',
    procesoDetenidoOk: '进程 {nombre} 已停止。',
    serviciosTitulo: '服务（在命令中使用 id）：',
    procesosTitulo: '项目进程（在 /detener_proceso 中使用 id）：',
    faltaProceso: '请指定进程 id，例如：/detener_proceso proy-mysite-web。用 /servicios 查看 id。',
    procesoDesconocido: '我不认识进程“{nombre}”。用 /servicios 查看 id。',
    disco: 'WolfCore Dev 数据所在磁盘：可用 {libre}，共 {total}（{porcentaje} % 可用）。',
    discoNoDisponible: '现在无法读取磁盘空间。',
    eventosTitulo: '最近的事件：',
    eventosVacio: '还没有事件。',
    accionDesactivada: '命令 /{orden} 已关闭。请在 WolfCore Dev › Telegram › 命令和权限 中开启。',
    sinPin: '要在聊天中使用操作，请先在 WolfCore Dev › Telegram › 安全（PIN）中创建 PIN。',
    pedirPin: '{pregunta}\n请回复您的 PIN 以确认。消息一到我就会删除它。60 秒后失效。',
    pinIncorrecto: 'PIN 错误。锁定前还剩 {n} 次尝试。请重新发送命令。',
    bloqueado: '因 PIN 错误，远程操作已锁定。请在 {minutos} 分钟后重试。',
    bloqueadoAhora: 'PIN 错误次数过多：远程操作锁定 {minutos} 分钟。WolfCore Dev 中也已提醒。',
    pinNoBorrado: '无法删除包含您 PIN 的消息。请立即自行删除。',
    sinAccionPendiente: '没有等待 PIN 的操作。为安全起见，我删除了您的消息。',
    demasiadasAcciones: '连续操作过多。请等待一分钟。',
    recuperacionEnviada:
      '已请求重置 PIN：我已向您的恢复邮箱发送了验证码。请在您电脑上的 WolfCore Dev 中输入。如果不是您本人操作，请忽略该邮件。',
    recuperacionSinCorreo: '没有绑定恢复邮箱。PIN 只能在您电脑上的 WolfCore Dev 中重置。',
    recuperacionLimite: '请求的验证码过多。请等待 {minutos} 分钟。',
    recuperacionFallo: '无法通过邮件发送验证码。请在 WolfCore Dev 中检查邮件服务商。',
    avisoPinCambiado: '远程操作的 PIN 已在 WolfCore Dev 中更改。',
    avisoPinRestablecido: '远程操作的 PIN 已在您电脑上的 WolfCore Dev 中重置。',
    avisoRestablecimientoPedido:
      '已在 WolfCore Dev 中请求重置 PIN 的验证码，已发送到您的恢复邮箱。',
    soloPin: '请只发送数字 PIN。为安全起见，我已取消该操作：请重新发送命令。',
    avisoCorreoCambiado: 'PIN 的恢复邮箱已在 WolfCore Dev 中更换。',
    avisoCorreoQuitado: 'PIN 的恢复邮箱已在 WolfCore Dev 中删除。',
    avisoEsperaPin:
      '⚠️ 有人在 WolfCore Dev 中请求在不知道当前 PIN 的情况下创建新 PIN。24 小时后即可完成。如果不是您本人，请立即用 /cancelar_espera 取消。',
    esperaCancelada: '等待已取消：PIN 保持不变。',
  },
  ja: {
    solicitudRecibida:
      'リクエストを受け取りました。このチャットを連携するには、WolfCore Dev を開き、設定 › 通知 › Telegram で承認してください。',
    vinculado: 'チャットを連携しました。/ayuda と送ると、できることが分かります。',
    soloTexto: 'テキストメッセージのみ理解できます。',
    ayuda:
      'できること:\n/estado: サービスの状態\n/servicios: サービスとプロセスとその id\n/disco: ディスクの空き容量\n/eventos: 最近のイベント\n/ayuda: この一覧\n\n操作（PIN が必要で、アプリでオンにします）:\n/encender <サービス>\n/apagar <サービス>\n/reiniciar <サービス>\n/detener_proceso <id>\n\n/recuperar_pin: 復旧用メールにコードを送信\n\nWolfCore Dev についての質問を書いていただければ、Zen-Pas が答えます。',
    estadoTitulo: 'サービスの状態：',
    estadoVacio: 'まだサービスがインストールされていません。',
    estados: {
      encendido: '起動中',
      apagado: '停止中',
      iniciando: '起動処理中',
      error: 'エラー',
      externo: 'WolfCore Dev の外で起動中',
    },
    faltaServicio:
      'サービス名を指定してください。例：/encender nginx。一覧は /estado で確認できます。',
    servicioDesconocido: 'サービス「{nombre}」は知りません。一覧は /estado で確認できます。',
    confirmarEncender: '{nombre} を起動しますか？',
    confirmarApagar: '{nombre} を停止しますか？接続は切断されます。',
    si: 'はい',
    no: 'いいえ',
    caducada: 'この確認は期限切れか、すでに使用されています。もう一度コマンドを送ってください。',
    cancelada: 'キャンセルしました。何も変更していません。',
    encendidoOk: '{nombre} を起動しました。',
    apagadoOk: '{nombre} を停止しました。',
    accionFallo: '操作を完了できませんでした。詳細は WolfCore Dev を開いて確認してください。',
    comandoDesconocido: 'そのコマンドは分かりません。/ayuda で使えるコマンドを確認してください。',
    nubeEnApp:
      'Zen-Pas はクラウドのモデルを使うため、質問の文章がこのコンピューターの外に送られます。安全のため、承認はこのチャットではなく WolfCore Dev › Telegram › モデル でのみ行えます。',
    mensajePrueba:
      '✅ WolfCore Dev のテストメッセージ：ボットは接続済みで、このチャットはリンクされています。',
    preguntaRechazada: 'WolfCore Dev に関することのみお手伝いできます。',
    datosSensibles:
      'メッセージにキーや秘密情報が含まれているようなので、どのモデルにも送信しませんでした。削除してからもう一度送ってください。',
    errorPregunta: '今は答えられませんでした。しばらくしてからもう一度お試しください。',
    reservado:
      'プロジェクトの保護のため、その情報はお伝えできません。WolfCore Dev の使い方なら喜んでご説明します。',
    sinModelo: '利用できる AI モデルがありません。WolfCore Dev の AI を開いて設定してください。',
    ocupado: '前の質問に回答中です。少しお待ちください。',
    saludo:
      'こんにちは！WolfCore Dev のアシスタント、Zen-Pas です。/ayuda と送ると、できることが分かります。',
    gracias: 'どういたしまして！',
    despedida: 'またね！',
    avisosOmitidos: 'チャットがあふれないよう、さらに {n} 件の通知は送信しませんでした。',
    escuchado: '🎤 聞き取った内容：「{texto}」',
    sinDictado:
      'ボイスメッセージを文字起こしできません。WolfCore Dev › AI › 音声で音声入力を設定してください。',
    sinTranscripcionLocal:
      'ボイスメッセージを文字起こしできません：whisper.cpp かモデルがありません。WolfCore Dev の ツール › 音声からテキスト でインストールしてください。',
    audioNoCompatible:
      '理解できるのはボイスメッセージと OGG/Opus 音声だけです。ボイスメッセージを録音する（マイクを長押し）か、文字で送ってください。',
    notaLarga: 'ボイスメッセージが長すぎます（最大 {segundos} 秒）。',
    audioVacio: 'ボイスメッセージから何も聞き取れませんでした。',
    sinVision:
      'ボット用に選んだモデルは画像を扱えません。WolfCore Dev でビジョン対応のモデルを選んでください。',
    fotoInvalida: 'この写真は使えませんでした（大きすぎるか、画像ではありません）。',
    preguntaFoto: 'この画像には何が写っていて、WolfCore Dev では何を意味しますか？',
    confirmarReiniciar: '{nombre} を再起動しますか？接続が一時的に切断されます。',
    confirmarDetenerProceso: 'プロセス {nombre} を停止しますか？',
    reiniciadoOk: '{nombre} を再起動しました。',
    procesoDetenidoOk: 'プロセス {nombre} を停止しました。',
    serviciosTitulo: 'サービス（コマンドでは id を使用してください）:',
    procesosTitulo: 'プロジェクトのプロセス（/detener_proceso で id を使用）:',
    faltaProceso:
      'プロセスの id を指定してください。例: /detener_proceso proy-mysite-web。id は /servicios で確認できます。',
    procesoDesconocido: 'プロセス「{nombre}」が見つかりません。id は /servicios で確認できます。',
    disco: 'WolfCore Dev のデータ用ディスク: {total} 中 {libre} 空き（{porcentaje} % 空き）。',
    discoNoDisponible: '今はディスク容量を読み取れませんでした。',
    eventosTitulo: '最近のイベント:',
    eventosVacio: 'まだイベントはありません。',
    accionDesactivada:
      'コマンド /{orden} はオフです。WolfCore Dev › Telegram › コマンドと権限 でオンにしてください。',
    sinPin:
      'チャットから操作するには、まず WolfCore Dev › Telegram › セキュリティ（PIN）で PIN を作成してください。',
    pedirPin:
      '{pregunta}\n確認のため PIN を返信してください。届き次第メッセージを削除します。有効期限は 60 秒です。',
    pinIncorrecto: 'PIN が違います。ロックまであと {n} 回です。コマンドをもう一度送ってください。',
    bloqueado:
      'PIN の誤りによりリモート操作がロックされています。{minutos} 分後にもう一度お試しください。',
    bloqueadoAhora:
      'PIN の誤りが多すぎます。リモート操作を {minutos} 分間ロックしました。WolfCore Dev にも通知しました。',
    pinNoBorrado: 'PIN を含むメッセージを削除できませんでした。今すぐご自身で削除してください。',
    sinAccionPendiente: 'PIN を待っている操作はありません。安全のためメッセージを削除しました。',
    demasiadasAcciones: '操作が続きすぎています。1 分お待ちください。',
    recuperacionEnviada:
      'PIN のリセットが要求されました。復旧用メールにコードを送りました。お使いのパソコンの WolfCore Dev に入力してください。心当たりがない場合はメールを無視してください。',
    recuperacionSinCorreo:
      '復旧用メールが登録されていません。PIN はお使いのパソコンの WolfCore Dev からのみリセットできます。',
    recuperacionLimite: 'コードの要求が多すぎます。{minutos} 分お待ちください。',
    recuperacionFallo:
      'コードをメールで送信できませんでした。WolfCore Dev でメールプロバイダーを確認してください。',
    avisoPinCambiado: 'リモート操作の PIN が WolfCore Dev で変更されました。',
    avisoPinRestablecido:
      'リモート操作の PIN がお使いのパソコンの WolfCore Dev でリセットされました。',
    avisoRestablecimientoPedido:
      'WolfCore Dev で PIN リセット用のコードが要求され、復旧用メールに送信されました。',
    soloPin:
      'PIN を数字だけで送ってください。安全のため操作を取り消しました。コマンドをもう一度送ってください。',
    avisoCorreoCambiado: 'PIN の復旧用メールが WolfCore Dev で変更されました。',
    avisoCorreoQuitado: 'PIN の復旧用メールが WolfCore Dev で削除されました。',
    avisoEsperaPin:
      '⚠️ 現在の PIN を知らない人が WolfCore Dev で新しい PIN の作成を求めました。24 時間後に可能になります。ご本人でなければ、今すぐ /cancelar_espera で取り消してください。',
    esperaCancelada: '待機を取り消しました。PIN は変わりません。',
  },
  ko: {
    solicitudRecibida:
      '요청을 받았습니다. 이 채팅을 연결하려면 WolfCore Dev를 열고 설정 › 알림 › Telegram에서 승인하십시오.',
    vinculado: '채팅이 연결되었습니다. /ayuda 를 입력하면 제가 할 수 있는 일을 볼 수 있습니다.',
    soloTexto: '텍스트 메시지만 이해합니다.',
    ayuda:
      '할 수 있는 일:\n/estado: 서비스 상태\n/servicios: 서비스와 프로세스 및 id\n/disco: 디스크 여유 공간\n/eventos: 최근 이벤트\n/ayuda: 이 목록\n\n작업 (PIN이 필요하며 앱에서 켭니다):\n/encender <서비스>\n/apagar <서비스>\n/reiniciar <서비스>\n/detener_proceso <id>\n\n/recuperar_pin: 복구 이메일로 코드 보내기\n\nWolfCore Dev에 대한 질문을 쓰면 Zen-Pas가 답합니다.',
    estadoTitulo: '서비스 상태:',
    estadoVacio: '아직 설치된 서비스가 없습니다.',
    estados: {
      encendido: '켜짐',
      apagado: '꺼짐',
      iniciando: '시작 중',
      error: '오류',
      externo: 'WolfCore Dev 밖에서 실행 중',
    },
    faltaServicio:
      '서비스를 지정하십시오. 예: /encender nginx. 목록은 /estado 로 확인할 수 있습니다.',
    servicioDesconocido: '“{nombre}” 서비스를 알지 못합니다. 목록은 /estado 로 확인하십시오.',
    confirmarEncender: '{nombre}을(를) 켜시겠습니까?',
    confirmarApagar: '{nombre}을(를) 끄시겠습니까? 연결이 끊어집니다.',
    si: '예',
    no: '아니요',
    caducada: '이 확인은 만료되었거나 이미 사용되었습니다. 명령을 다시 보내십시오.',
    cancelada: '취소되었습니다. 변경된 것은 없습니다.',
    encendidoOk: '{nombre}이(가) 켜졌습니다.',
    apagadoOk: '{nombre}이(가) 꺼졌습니다.',
    accionFallo: '작업을 완료할 수 없습니다. 자세한 내용은 WolfCore Dev를 열어 확인하십시오.',
    comandoDesconocido: '알 수 없는 명령입니다. 사용 가능한 명령은 /ayuda 로 확인하십시오.',
    nubeEnApp:
      'Zen-Pas가 클라우드 모델을 사용하므로 질문 텍스트가 컴퓨터 밖으로 전송됩니다. 보안을 위해 이 채팅이 아니라 WolfCore Dev › Telegram › 모델에서만 허용할 수 있습니다.',
    mensajePrueba: '✅ WolfCore Dev 테스트 메시지: 봇이 연결되어 있고 이 채팅이 연결되었습니다.',
    preguntaRechazada: 'WolfCore Dev에 관한 것만 도와드릴 수 있습니다.',
    datosSensibles:
      '메시지에 키나 비밀 정보가 포함된 것 같아 어떤 모델에도 보내지 않았습니다. 삭제한 뒤 다시 보내십시오.',
    errorPregunta: '지금은 답변할 수 없습니다. 잠시 후 다시 시도하십시오.',
    reservado:
      '프로젝트를 보호하기 위해 그 정보는 알려 드릴 수 없습니다. WolfCore Dev의 사용법은 얼마든지 설명해 드리겠습니다.',
    sinModelo: '사용할 수 있는 AI 모델이 없습니다. WolfCore Dev에서 AI를 열어 설정하십시오.',
    ocupado: '이전 질문에 아직 답변 중입니다. 잠시만 기다려 주십시오.',
    saludo:
      '안녕하세요! 저는 WolfCore Dev의 도우미 Zen-Pas입니다. /ayuda 를 입력하면 할 수 있는 일을 볼 수 있습니다.',
    gracias: '천만에요!',
    despedida: '다음에 봬요!',
    avisosOmitidos: '채팅이 넘치지 않도록 알림 {n}건은 보내지 않았습니다.',
    escuchado: '🎤 이렇게 들었습니다: 「{texto}」',
    sinDictado:
      '음성 메시지를 변환할 수 없습니다. WolfCore Dev › AI › 음성에서 받아쓰기를 설정하십시오.',
    sinTranscripcionLocal:
      '음성 메시지를 받아쓸 수 없습니다: whisper.cpp 또는 모델이 없습니다. WolfCore Dev의 도구 › 음성을 텍스트로 에서 설치하세요.',
    audioNoCompatible:
      '음성 메시지와 OGG/Opus 오디오만 이해합니다. 음성 메시지를 녹음하거나(마이크를 길게 누르기) 메시지를 입력하세요.',
    notaLarga: '음성 메시지가 너무 깁니다(최대 {segundos}초).',
    audioVacio: '음성 메시지에서 아무것도 알아듣지 못했습니다.',
    sinVision:
      '봇에 선택한 모델은 이미지를 받지 않습니다. WolfCore Dev에서 비전 모델을 선택하십시오.',
    fotoInvalida: '이 사진은 사용할 수 없습니다(너무 크거나 이미지가 아님).',
    preguntaFoto: '이 이미지는 무엇을 보여 주며 WolfCore Dev에서 무엇을 의미합니까?',
    confirmarReiniciar: '{nombre}을(를) 다시 시작할까요? 연결이 잠시 끊어집니다.',
    confirmarDetenerProceso: '프로세스 {nombre}을(를) 중지할까요?',
    reiniciadoOk: '{nombre}을(를) 다시 시작했습니다.',
    procesoDetenidoOk: '프로세스 {nombre}을(를) 중지했습니다.',
    serviciosTitulo: '서비스 (명령에는 id를 사용하세요):',
    procesosTitulo: '프로젝트 프로세스 (/detener_proceso에 id를 사용하세요):',
    faltaProceso:
      '프로세스 id를 알려 주세요. 예: /detener_proceso proy-mysite-web. id는 /servicios에서 볼 수 있습니다.',
    procesoDesconocido: '프로세스 “{nombre}”을(를) 모릅니다. id는 /servicios에서 볼 수 있습니다.',
    disco: 'WolfCore Dev 데이터 디스크: {total} 중 {libre} 사용 가능 ({porcentaje} % 사용 가능).',
    discoNoDisponible: '지금은 디스크 공간을 읽을 수 없습니다.',
    eventosTitulo: '최근 이벤트:',
    eventosVacio: '아직 이벤트가 없습니다.',
    accionDesactivada:
      '/{orden} 명령이 꺼져 있습니다. WolfCore Dev › Telegram › 명령 및 권한에서 켜세요.',
    sinPin:
      '채팅에서 작업을 사용하려면 먼저 WolfCore Dev › Telegram › 보안(PIN)에서 PIN을 만드세요.',
    pedirPin:
      '{pregunta}\n확인하려면 PIN으로 답장하세요. 도착하는 즉시 메시지를 삭제합니다. 60초 후 만료됩니다.',
    pinIncorrecto: 'PIN이 틀렸습니다. 잠금까지 {n}번 남았습니다. 명령을 다시 보내세요.',
    bloqueado: 'PIN 오류로 원격 작업이 잠겼습니다. {minutos}분 후 다시 시도하세요.',
    bloqueadoAhora:
      'PIN 오류가 너무 많습니다: 원격 작업이 {minutos}분 동안 잠깁니다. WolfCore Dev에도 알렸습니다.',
    pinNoBorrado: 'PIN이 담긴 메시지를 삭제하지 못했습니다. 지금 바로 직접 삭제하세요.',
    sinAccionPendiente: 'PIN을 기다리는 작업이 없습니다. 안전을 위해 메시지를 삭제했습니다.',
    demasiadasAcciones: '연속 작업이 너무 많습니다. 1분 기다리세요.',
    recuperacionEnviada:
      'PIN 재설정이 요청되었습니다: 복구 이메일로 코드를 보냈습니다. 컴퓨터의 WolfCore Dev에 입력하세요. 본인이 아니면 이메일을 무시하세요.',
    recuperacionSinCorreo:
      '연결된 복구 이메일이 없습니다. PIN은 컴퓨터의 WolfCore Dev에서만 재설정할 수 있습니다.',
    recuperacionLimite: '코드를 너무 많이 요청했습니다. {minutos}분 기다리세요.',
    recuperacionFallo:
      '이메일로 코드를 보내지 못했습니다. WolfCore Dev에서 이메일 제공자를 확인하세요.',
    avisoPinCambiado: '원격 작업 PIN이 WolfCore Dev에서 변경되었습니다.',
    avisoPinRestablecido: '원격 작업 PIN이 컴퓨터의 WolfCore Dev에서 재설정되었습니다.',
    avisoRestablecimientoPedido:
      'WolfCore Dev에서 PIN 재설정 코드가 요청되어 복구 이메일로 보냈습니다.',
    soloPin: 'PIN만 숫자로 보내세요. 안전을 위해 작업을 취소했습니다: 명령을 다시 보내세요.',
    avisoCorreoCambiado: 'PIN 복구 이메일이 WolfCore Dev에서 변경되었습니다.',
    avisoCorreoQuitado: 'PIN 복구 이메일이 WolfCore Dev에서 제거되었습니다.',
    avisoEsperaPin:
      '⚠️ 누군가 WolfCore Dev에서 현재 PIN을 모른 채 새 PIN 생성을 요청했습니다. 24시간 후에 가능합니다. 본인이 아니라면 지금 /cancelar_espera 로 취소하세요.',
    esperaCancelada: '대기가 취소되었습니다. PIN은 그대로입니다.',
  },
  hi: {
    solicitudRecibida:
      'अनुरोध मिल गया। इस चैट को जोड़ने के लिए WolfCore Dev खोलें, सेटिंग › सूचनाएँ › Telegram में जाएँ और वहाँ स्वीकृत करें।',
    vinculado: 'चैट जुड़ गई। मैं क्या कर सकता हूँ, यह देखने के लिए /ayuda लिखें।',
    soloTexto: 'मैं केवल टेक्स्ट संदेश समझता हूँ।',
    ayuda:
      'मैं यह कर सकता हूँ:\n/estado: सेवाओं की स्थिति\n/servicios: सेवाएँ और प्रोसेस उनके id के साथ\n/disco: डिस्क में खाली जगह\n/eventos: हाल की घटनाएँ\n/ayuda: यह सूची\n\nकार्रवाइयाँ (आपका PIN माँगती हैं और ऐप में चालू होती हैं):\n/encender <सेवा>\n/apagar <सेवा>\n/reiniciar <सेवा>\n/detener_proceso <id>\n\n/recuperar_pin: आपके रिकवरी ईमेल पर कोड भेजता है\n\nआप WolfCore Dev के बारे में सवाल भी लिख सकते हैं, Zen-Pas जवाब देगा।',
    estadoTitulo: 'सेवाओं की स्थिति:',
    estadoVacio: 'अभी कोई सेवा स्थापित नहीं है।',
    estados: {
      encendido: 'चालू',
      apagado: 'बंद',
      iniciando: 'शुरू हो रहा',
      error: 'त्रुटि के साथ',
      externo: 'WolfCore Dev के बाहर चालू',
    },
    faltaServicio: 'सेवा बताएँ, जैसे: /encender nginx। सूची के लिए /estado का उपयोग करें।',
    servicioDesconocido: 'मैं “{nombre}” सेवा को नहीं जानता। सूची के लिए /estado का उपयोग करें।',
    confirmarEncender: '{nombre} चालू करें?',
    confirmarApagar: '{nombre} बंद करें? इसके कनेक्शन कट जाएँगे।',
    si: 'हाँ',
    no: 'नहीं',
    caducada: 'यह पुष्टि समाप्त हो गई या पहले ही उपयोग हो चुकी है। कमांड फिर से भेजें।',
    cancelada: 'रद्द किया गया। कुछ नहीं बदला।',
    encendidoOk: '{nombre} चालू है।',
    apagadoOk: '{nombre} बंद है।',
    accionFallo: 'कार्रवाई पूरी नहीं हो सकी। विवरण के लिए WolfCore Dev खोलें।',
    comandoDesconocido: 'मैं उस कमांड को नहीं जानता। उपलब्ध कमांड देखने के लिए /ayuda लिखें।',
    nubeEnApp:
      'Zen-Pas क्लाउड मॉडल का उपयोग करता है, इसलिए आपके प्रश्नों का पाठ आपके कंप्यूटर से बाहर जाएगा। सुरक्षा के लिए इसे केवल WolfCore Dev › Telegram › मॉडल में स्वीकार किया जा सकता है, इस चैट से नहीं।',
    mensajePrueba: '✅ WolfCore Dev का परीक्षण संदेश: बॉट जुड़ा है और यह चैट लिंक है।',
    preguntaRechazada: 'मैं केवल WolfCore Dev में मदद कर सकता हूँ।',
    datosSensibles:
      'आपके संदेश में कोई कुंजी या गोपनीय जानकारी लगती है, इसलिए मैंने उसे किसी मॉडल को नहीं भेजा। उसे हटाकर फिर से लिखें।',
    errorPregunta: 'अभी मैं उत्तर नहीं दे सका। थोड़ी देर में फिर प्रयास करें।',
    reservado:
      'परियोजना की सुरक्षा के लिए यह जानकारी देने की अनुमति नहीं है। WolfCore Dev का कोई भी भाग कैसे इस्तेमाल करें, यह मैं खुशी से बताऊँगा।',
    sinModelo: 'कोई AI मॉडल उपलब्ध नहीं है। WolfCore Dev में AI खोलकर एक सेट करें।',
    ocupado: 'मैं अभी पिछले प्रश्न का उत्तर दे रहा हूँ। कृपया थोड़ा रुकें।',
    saludo: 'नमस्ते! मैं Zen-Pas हूँ, WolfCore Dev का सहायक। मैं क्या कर सकता हूँ, यह देखने के लिए /ayuda लिखें।',
    gracias: 'आपका स्वागत है!',
    despedida: 'फिर मिलेंगे!',
    avisosOmitidos: 'चैट को भरने से बचाने के लिए {n} और सूचनाएँ नहीं भेजी गईं।',
    escuchado: '🎤 मैंने समझा: «{texto}»',
    sinDictado: 'मैं वॉइस संदेशों को लिखित रूप नहीं दे सकता: WolfCore Dev › AI › आवाज़ में बोलकर लिखना सेट करें।',
    sinTranscripcionLocal:
      'वॉइस नोट का लिप्यंतरण नहीं कर सकता: whisper.cpp या मॉडल नहीं है। WolfCore Dev में उपकरण › आवाज़ से पाठ में इन्हें इंस्टॉल करें।',
    audioNoCompatible:
      'मैं केवल वॉइस नोट और OGG/Opus ऑडियो समझता हूँ। वॉइस नोट रिकॉर्ड करें (माइक्रोफ़ोन दबाकर रखें) या अपना संदेश लिखें।',
    notaLarga: 'वॉइस संदेश बहुत लंबा है: अधिकतम {segundos} सेकंड।',
    audioVacio: 'वॉइस संदेश में मुझे कुछ समझ नहीं आया।',
    sinVision: 'बॉट के लिए चुना गया मॉडल छवियाँ स्वीकार नहीं करता। WolfCore Dev में दृष्टि वाला मॉडल चुनें।',
    fotoInvalida: 'मैं वह फ़ोटो इस्तेमाल नहीं कर सका (बहुत बड़ी है या छवि नहीं है)।',
    preguntaFoto: 'यह छवि क्या दिखाती है और WolfCore Dev में इसका क्या अर्थ है?',
    confirmarReiniciar: '{nombre} को फिर से शुरू करें? इसके कनेक्शन कुछ पल के लिए कटेंगे।',
    confirmarDetenerProceso: 'प्रोसेस {nombre} रोकें?',
    reiniciadoOk: '{nombre} फिर से शुरू हो गया।',
    procesoDetenidoOk: 'प्रोसेस {nombre} रोक दिया गया।',
    serviciosTitulo: 'सेवाएँ (कमांड में id इस्तेमाल करें):',
    procesosTitulo: 'प्रोजेक्ट प्रोसेस (/detener_proceso के साथ id इस्तेमाल करें):',
    faltaProceso:
      'प्रोसेस का id बताएँ, जैसे: /detener_proceso proy-mysite-web. id देखने के लिए /servicios इस्तेमाल करें।',
    procesoDesconocido: 'मैं प्रोसेस “{nombre}” को नहीं जानता। id देखने के लिए /servicios इस्तेमाल करें।',
    disco: 'WolfCore Dev डेटा डिस्क: {total} में से {libre} खाली ({porcentaje} % खाली)।',
    discoNoDisponible: 'अभी डिस्क की जगह नहीं पढ़ सका।',
    eventosTitulo: 'हाल की घटनाएँ:',
    eventosVacio: 'अभी कोई घटना नहीं है।',
    accionDesactivada: 'कमांड /{orden} बंद है। इसे WolfCore Dev › Telegram › कमांड और अनुमतियाँ में चालू करें।',
    sinPin: 'चैट से कार्रवाइयाँ करने के लिए पहले WolfCore Dev › Telegram › सुरक्षा (PIN) में PIN बनाएँ।',
    pedirPin:
      '{pregunta}\nपुष्टि के लिए अपने PIN से जवाब दें। संदेश आते ही मैं उसे मिटा दूँगा। यह 60 सेकंड में समाप्त होगा।',
    pinIncorrecto: 'गलत PIN। लॉक से पहले {n} प्रयास बचे हैं। कमांड फिर से भेजें।',
    bloqueado: 'गलत PIN के कारण रिमोट कार्रवाइयाँ लॉक हैं। {minutos} मिनट बाद फिर कोशिश करें।',
    bloqueadoAhora:
      'बहुत ज़्यादा गलत PIN: रिमोट कार्रवाइयाँ {minutos} मिनट के लिए लॉक हैं। WolfCore Dev में भी सूचना दी गई।',
    pinNoBorrado: 'आपके PIN वाला संदेश मैं नहीं मिटा सका। कृपया उसे अभी खुद मिटाएँ।',
    sinAccionPendiente: 'कोई कार्रवाई PIN का इंतज़ार नहीं कर रही। सुरक्षा के लिए मैंने आपका संदेश मिटा दिया।',
    demasiadasAcciones: 'लगातार बहुत ज़्यादा कार्रवाइयाँ। एक मिनट रुकें।',
    recuperacionEnviada:
      'PIN रीसेट का अनुरोध हुआ: मैंने आपके रिकवरी ईमेल पर एक कोड भेजा है। उसे अपने कंप्यूटर पर WolfCore Dev में लिखें। अगर यह आप नहीं थे, तो ईमेल को अनदेखा करें।',
    recuperacionSinCorreo:
      'कोई रिकवरी ईमेल जुड़ा नहीं है। PIN केवल आपके कंप्यूटर पर WolfCore Dev से रीसेट हो सकता है।',
    recuperacionLimite: 'बहुत ज़्यादा कोड माँगे गए। {minutos} मिनट रुकें।',
    recuperacionFallo: 'कोड ईमेल से नहीं भेजा जा सका। WolfCore Dev में ईमेल प्रदाता जाँचें।',
    avisoPinCambiado: 'रिमोट कार्रवाइयों का PIN WolfCore Dev से बदला गया।',
    avisoPinRestablecido: 'रिमोट कार्रवाइयों का PIN आपके कंप्यूटर पर WolfCore Dev से रीसेट किया गया।',
    avisoRestablecimientoPedido:
      'WolfCore Dev से PIN रीसेट का कोड माँगा गया। वह आपके रिकवरी ईमेल पर भेजा गया।',
    soloPin: 'केवल PIN अंकों में भेजें। सुरक्षा के लिए मैंने कार्रवाई रद्द कर दी: कमांड फिर से भेजें।',
    avisoCorreoCambiado: 'PIN का रिकवरी ईमेल WolfCore Dev से बदला गया।',
    avisoCorreoQuitado: 'PIN का रिकवरी ईमेल WolfCore Dev से हटाया गया।',
    avisoEsperaPin:
      '⚠️ किसी ने WolfCore Dev में मौजूदा PIN जाने बिना नया PIN बनाने को कहा है। यह 24 घंटे बाद हो सकेगा। अगर यह आप नहीं थे, तो अभी /cancelar_espera से रद्द करें।',
    esperaCancelada: 'इंतज़ार रद्द: PIN वही है।',
  },
  tr: {
    solicitudRecibida:
      'İstek alındı. Bu sohbeti bağlamak için WolfCore Dev’i açın, Ayarlar › Bildirimler › Telegram bölümüne gidin ve orada onaylayın.',
    vinculado: 'Sohbet bağlandı. Neler yapabildiğimi görmek için /ayuda yazın.',
    soloTexto: 'Yalnızca metin iletilerini anlıyorum.',
    ayuda:
      'Şunları yapabilirim:\n/estado: hizmetlerin durumu\n/servicios: id’leriyle hizmetler ve işlemler\n/disco: boş disk alanı\n/eventos: son olaylar\n/ayuda: bu liste\n\nİşlemler (PIN’inizi ister ve uygulamada açılır):\n/encender <hizmet>\n/apagar <hizmet>\n/reiniciar <hizmet>\n/detener_proceso <id>\n\n/recuperar_pin: kurtarma e-postanıza bir kod gönderir\n\nWolfCore Dev hakkında bir soru da yazabilirsiniz, Zen-Pas yanıtlar.',
    estadoTitulo: 'Hizmetlerin durumu:',
    estadoVacio: 'Henüz kurulu bir hizmet yok.',
    estados: {
      encendido: 'açık',
      apagado: 'kapalı',
      iniciando: 'başlıyor',
      error: 'hatalı',
      externo: 'WolfCore Dev dışında çalışıyor',
    },
    faltaServicio:
      'Hizmeti belirtin, örneğin: /encender nginx. Listeyi görmek için /estado kullanın.',
    servicioDesconocido: '“{nombre}” hizmetini tanımıyorum. Listeyi görmek için /estado kullanın.',
    confirmarEncender: '{nombre} açılsın mı?',
    confirmarApagar: '{nombre} kapatılsın mı? Bağlantıları kesilecek.',
    si: 'Evet',
    no: 'Hayır',
    caducada: 'Bu onayın süresi doldu veya zaten kullanıldı. Komutu yeniden gönderin.',
    cancelada: 'İptal edildi. Hiçbir şey değişmedi.',
    encendidoOk: '{nombre} açıldı.',
    apagadoOk: '{nombre} kapatıldı.',
    accionFallo: 'İşlem tamamlanamadı. Ayrıntılar için WolfCore Dev’i açın.',
    comandoDesconocido: 'Bu komutu tanımıyorum. Kullanılabilir olanları görmek için /ayuda yazın.',
    nubeEnApp:
      'Zen-Pas bulut modeli kullanıyor; sorularınızın metni bilgisayarınızdan çıkar. Güvenlik için bu yalnızca WolfCore Dev › Telegram › Model bölümünde kabul edilebilir, bu sohbetten değil.',
    mensajePrueba: '✅ WolfCore Dev test mesajı: bot bağlı ve bu sohbet eşlendi.',
    preguntaRechazada: 'Yalnızca WolfCore Dev konusunda yardımcı olabilirim.',
    datosSensibles:
      'Mesajınız bir anahtar veya gizli bilgi içeriyor gibi görünüyor, bu yüzden hiçbir modele göndermedim. Onu çıkarıp yeniden yazın.',
    errorPregunta: 'Şu anda yanıt veremedim. Biraz sonra tekrar deneyin.',
    reservado:
      "Projenin bütünlüğüne saygı gereği bu bilgiye izin verilmiyor. WolfCore Dev'in herhangi bir bölümünü nasıl kullanacağınızı memnuniyetle açıklarım.",
    sinModelo:
      'Kullanılabilir bir yapay zekâ modeli yok. WolfCore Dev’de Yapay Zekâ bölümünü açıp bir tane ayarlayın.',
    ocupado: 'Önceki soruyu hâlâ yanıtlıyorum. Lütfen biraz bekleyin.',
    saludo:
      'Merhaba! Ben WolfCore Dev’in asistanı Zen-Pas. Neler yapabildiğimi görmek için /ayuda yazın.',
    gracias: 'Rica ederim!',
    despedida: 'Görüşürüz!',
    avisosOmitidos: 'Sohbeti doldurmamak için {n} bildirim daha gönderilmedi.',
    escuchado: '🎤 Anladığım: «{texto}»',
    sinDictado:
      'Sesli mesajları yazıya dökemiyorum: WolfCore Dev › Yapay Zekâ › Ses’te dikteyi ayarlayın.',
    sinTranscripcionLocal:
      "Sesli mesajları yazıya dökemiyorum: whisper.cpp veya bir model eksik. WolfCore Dev'de Araçlar › Sesten metne bölümünden yükleyin.",
    audioNoCompatible:
      'Yalnızca sesli mesajları ve OGG/Opus seslerini anlıyorum. Sesli mesaj kaydedin (mikrofona basılı tutun) veya mesajınızı yazın.',
    notaLarga: 'Sesli mesaj çok uzun: en fazla {segundos} saniye.',
    audioVacio: 'Sesli mesajda hiçbir şey anlayamadım.',
    sinVision:
      'Bot için seçilen model görsel kabul etmiyor. WolfCore Dev’de görme yeteneği olan bir model seçin.',
    fotoInvalida: 'Bu fotoğrafı kullanamadım (çok büyük ya da görsel değil).',
    preguntaFoto: 'Bu görsel neyi gösteriyor ve WolfCore Dev’de ne anlama geliyor?',
    confirmarReiniciar: '{nombre} yeniden başlatılsın mı? Bağlantıları kısa süre kesilecek.',
    confirmarDetenerProceso: '{nombre} işlemi durdurulsun mu?',
    reiniciadoOk: '{nombre} yeniden başlatıldı.',
    procesoDetenidoOk: '{nombre} işlemi durduruldu.',
    serviciosTitulo: 'Hizmetler (komutlarda id kullanın):',
    procesosTitulo: 'Proje işlemleri (/detener_proceso ile id kullanın):',
    faltaProceso:
      'İşlem id’sini belirtin, örneğin: /detener_proceso proy-sitem-web. id’leri görmek için /servicios kullanın.',
    procesoDesconocido: '“{nombre}” işlemini tanımıyorum. id’leri görmek için /servicios kullanın.',
    disco: 'WolfCore Dev veri diski: {total} içinden {libre} boş (% {porcentaje} boş).',
    discoNoDisponible: 'Disk alanını şu anda okuyamadım.',
    eventosTitulo: 'Son olaylar:',
    eventosVacio: 'Henüz olay yok.',
    accionDesactivada:
      '/{orden} komutu kapalı. WolfCore Dev › Telegram › Komutlar ve izinler bölümünden açın.',
    sinPin:
      'Sohbetten işlem yapmak için önce WolfCore Dev › Telegram › Güvenlik (PIN) bölümünde bir PIN oluşturun.',
    pedirPin:
      '{pregunta}\nOnaylamak için PIN’inizle yanıt verin. Mesajınız gelir gelmez sileceğim. 60 saniye içinde geçersiz olur.',
    pinIncorrecto:
      'Yanlış PIN. Kilitlenmeden önce {n} deneme hakkınız kaldı. Komutu yeniden gönderin.',
    bloqueado:
      'Yanlış PIN’ler nedeniyle uzaktan işlemler kilitli. {minutos} dakika sonra yeniden deneyin.',
    bloqueadoAhora:
      'Çok fazla yanlış PIN: uzaktan işlemler {minutos} dakika kilitlendi. WolfCore Dev’e de bildirildi.',
    pinNoBorrado: 'PIN’inizi içeren mesajı silemedim. Lütfen hemen kendiniz silin.',
    sinAccionPendiente: 'PIN bekleyen bir işlem yok. Güvenlik için mesajınızı sildim.',
    demasiadasAcciones: 'Arka arkaya çok fazla işlem. Bir dakika bekleyin.',
    recuperacionEnviada:
      'PIN sıfırlama istendi: kurtarma e-postanıza bir kod gönderdim. Bilgisayarınızdaki WolfCore Dev’e yazın. Siz değilseniz e-postayı yok sayın.',
    recuperacionSinCorreo:
      'Bağlı bir kurtarma e-postası yok. PIN yalnızca bilgisayarınızdaki WolfCore Dev’den sıfırlanabilir.',
    recuperacionLimite: 'Çok fazla kod istendi. {minutos} dakika bekleyin.',
    recuperacionFallo:
      'Kod e-postayla gönderilemedi. WolfCore Dev’de e-posta sağlayıcısını kontrol edin.',
    avisoPinCambiado: 'Uzaktan işlemlerin PIN’i WolfCore Dev’den değiştirildi.',
    avisoPinRestablecido:
      'Uzaktan işlemlerin PIN’i bilgisayarınızdaki WolfCore Dev’den sıfırlandı.',
    avisoRestablecimientoPedido:
      'WolfCore Dev’den PIN sıfırlama kodu istendi. Kurtarma e-postanıza gönderildi.',
    soloPin:
      'Yalnızca PIN’i rakamlarla gönderin. Güvenlik için işlemi iptal ettim: komutu yeniden gönderin.',
    avisoCorreoCambiado: 'PIN kurtarma e-postası WolfCore Dev’den değiştirildi.',
    avisoCorreoQuitado: 'PIN kurtarma e-postası WolfCore Dev’den kaldırıldı.',
    avisoEsperaPin:
      '⚠️ Biri WolfCore Dev’de mevcut PIN’i bilmeden yeni bir PIN oluşturmak istedi. 24 saat sonra yapabilecek. Siz değilseniz şimdi /cancelar_espera ile iptal edin.',
    esperaCancelada: 'Bekleme iptal edildi: PIN aynı kaldı.',
  },
  id: {
    solicitudRecibida:
      'Permintaan diterima. Untuk menautkan obrolan ini, buka WolfCore Dev, masuk ke Pengaturan › Pemberitahuan › Telegram, lalu setujui di sana.',
    vinculado: 'Obrolan tertaut. Ketik /ayuda untuk melihat apa yang bisa saya lakukan.',
    soloTexto: 'Saya hanya mengerti pesan teks.',
    ayuda:
      'Saya bisa melakukan ini:\n/estado: status layanan\n/servicios: layanan dan proses beserta id-nya\n/disco: ruang disk kosong\n/eventos: peristiwa terbaru\n/ayuda: daftar ini\n\nTindakan (meminta PIN Anda dan dinyalakan di aplikasi):\n/encender <layanan>\n/apagar <layanan>\n/reiniciar <layanan>\n/detener_proceso <id>\n\n/recuperar_pin: mengirim kode ke email pemulihan Anda\n\nAnda juga bisa menulis pertanyaan tentang WolfCore Dev dan Zen-Pas akan menjawabnya.',
    estadoTitulo: 'Status layanan:',
    estadoVacio: 'Belum ada layanan yang terpasang.',
    estados: {
      encendido: 'menyala',
      apagado: 'mati',
      iniciando: 'memulai',
      error: 'galat',
      externo: 'menyala di luar WolfCore Dev',
    },
    faltaServicio:
      'Sebutkan layanannya, misalnya: /encender nginx. Gunakan /estado untuk melihat daftar.',
    servicioDesconocido:
      'Saya tidak mengenal layanan “{nombre}”. Gunakan /estado untuk melihat daftar.',
    confirmarEncender: 'Nyalakan {nombre}?',
    confirmarApagar: 'Matikan {nombre}? Koneksinya akan terputus.',
    si: 'Ya',
    no: 'Tidak',
    caducada: 'Konfirmasi ini kedaluwarsa atau sudah digunakan. Kirim perintah lagi.',
    cancelada: 'Dibatalkan. Tidak ada yang diubah.',
    encendidoOk: '{nombre} menyala.',
    apagadoOk: '{nombre} mati.',
    accionFallo: 'Tindakan tidak dapat diselesaikan. Buka WolfCore Dev untuk melihat detailnya.',
    comandoDesconocido:
      'Saya tidak mengenal perintah itu. Ketik /ayuda untuk melihat yang tersedia.',
    nubeEnApp:
      'Zen-Pas memakai model cloud, jadi teks pertanyaan Anda akan keluar dari komputer. Demi keamanan, ini hanya bisa disetujui di WolfCore Dev › Telegram › Model, bukan dari chat ini.',
    mensajePrueba: '✅ Pesan uji dari WolfCore Dev: bot terhubung dan chat ini sudah ditautkan.',
    preguntaRechazada: 'Saya hanya bisa membantu seputar WolfCore Dev.',
    datosSensibles:
      'Pesan Anda tampaknya berisi kunci atau rahasia, jadi tidak saya kirim ke model mana pun. Hapus lalu tulis ulang.',
    errorPregunta: 'Saya tidak bisa menjawab sekarang. Coba lagi sebentar lagi.',
    reservado:
      'Informasi itu tidak diizinkan demi menjaga keutuhan proyek. Dengan senang hati saya jelaskan cara memakai bagian mana pun dari WolfCore Dev.',
    sinModelo: 'Tidak ada model AI yang tersedia. Di WolfCore Dev, buka AI lalu atur satu.',
    ocupado: 'Saya masih menjawab pertanyaan sebelumnya. Mohon tunggu sebentar.',
    saludo:
      'Halo! Saya Zen-Pas, asisten WolfCore Dev. Ketik /ayuda untuk melihat apa yang bisa saya lakukan.',
    gracias: 'Sama-sama!',
    despedida: 'Sampai jumpa!',
    avisosOmitidos: '{n} pemberitahuan lagi tidak dikirim agar obrolan tidak penuh.',
    escuchado: '🎤 Saya menangkap: «{texto}»',
    sinDictado:
      'Saya tidak bisa mentranskripsikan pesan suara: atur dikte di WolfCore Dev › AI › Suara.',
    sinTranscripcionLocal:
      'Tidak bisa mentranskripsi pesan suara: whisper.cpp atau model belum ada. Di WolfCore Dev, pasang di Alat › Suara ke teks.',
    audioNoCompatible:
      'Saya hanya memahami pesan suara dan audio OGG/Opus. Rekam pesan suara (tahan mikrofon) atau ketik pesan Anda.',
    notaLarga: 'Pesan suara terlalu panjang: paling lama {segundos} detik.',
    audioVacio: 'Saya tidak memahami apa pun dari pesan suara.',
    sinVision:
      'Model yang dipilih untuk bot tidak menerima gambar. Pilih model dengan penglihatan di WolfCore Dev.',
    fotoInvalida: 'Saya tidak bisa memakai foto itu (terlalu besar atau bukan gambar).',
    preguntaFoto: 'Apa yang ditunjukkan gambar ini dan apa artinya di WolfCore Dev?',
    confirmarReiniciar: 'Mulai ulang {nombre}? Koneksinya akan terputus sebentar.',
    confirmarDetenerProceso: 'Hentikan proses {nombre}?',
    reiniciadoOk: '{nombre} sudah dimulai ulang.',
    procesoDetenidoOk: 'Proses {nombre} sudah dihentikan.',
    serviciosTitulo: 'Layanan (gunakan id di perintah):',
    procesosTitulo: 'Proses proyek (gunakan id dengan /detener_proceso):',
    faltaProceso:
      'Sebutkan id proses, misalnya: /detener_proceso proy-situsku-web. Gunakan /servicios untuk melihat id.',
    procesoDesconocido:
      'Saya tidak mengenal proses “{nombre}”. Gunakan /servicios untuk melihat id.',
    disco: 'Disk data WolfCore Dev: {libre} kosong dari {total} ({porcentaje} % kosong).',
    discoNoDisponible: 'Saya tidak bisa membaca ruang disk sekarang.',
    eventosTitulo: 'Peristiwa terbaru:',
    eventosVacio: 'Belum ada peristiwa.',
    accionDesactivada:
      'Perintah /{orden} dimatikan. Nyalakan di WolfCore Dev › Telegram › Perintah dan izin.',
    sinPin:
      'Untuk memakai tindakan dari chat, buat dulu PIN di WolfCore Dev › Telegram › Keamanan (PIN).',
    pedirPin:
      '{pregunta}\nBalas dengan PIN Anda untuk mengonfirmasi. Saya akan menghapus pesan Anda begitu tiba. Berlaku 60 detik.',
    pinIncorrecto: 'PIN salah. Tersisa {n} percobaan sebelum dikunci. Kirim perintahnya lagi.',
    bloqueado: 'Tindakan jarak jauh dikunci karena PIN salah. Coba lagi dalam {minutos} menit.',
    bloqueadoAhora:
      'Terlalu banyak PIN salah: tindakan jarak jauh dikunci selama {minutos} menit. WolfCore Dev juga diberi tahu.',
    pinNoBorrado: 'Saya tidak bisa menghapus pesan berisi PIN Anda. Hapus sendiri sekarang juga.',
    sinAccionPendiente:
      'Tidak ada tindakan yang menunggu PIN. Demi keamanan, pesan Anda saya hapus.',
    demasiadasAcciones: 'Terlalu banyak tindakan beruntun. Tunggu satu menit.',
    recuperacionEnviada:
      'Ada permintaan reset PIN: saya mengirim kode ke email pemulihan Anda. Ketikkan di WolfCore Dev, di komputer Anda. Jika bukan Anda, abaikan email itu.',
    recuperacionSinCorreo:
      'Belum ada email pemulihan yang ditautkan. PIN hanya bisa direset dari WolfCore Dev, di komputer Anda.',
    recuperacionLimite: 'Terlalu banyak kode diminta. Tunggu {minutos} menit.',
    recuperacionFallo:
      'Kode tidak bisa dikirim lewat email. Periksa penyedia email di WolfCore Dev.',
    avisoPinCambiado: 'PIN tindakan jarak jauh diubah dari WolfCore Dev.',
    avisoPinRestablecido: 'PIN tindakan jarak jauh direset dari WolfCore Dev, di komputer Anda.',
    avisoRestablecimientoPedido:
      'Kode untuk mereset PIN diminta dari WolfCore Dev. Kode itu dikirim ke email pemulihan Anda.',
    soloPin:
      'Kirim PIN saja, dalam angka. Demi keamanan, tindakan saya batalkan: kirim perintahnya lagi.',
    avisoCorreoCambiado: 'Email pemulihan PIN diubah dari WolfCore Dev.',
    avisoCorreoQuitado: 'Email pemulihan PIN dihapus dari WolfCore Dev.',
    avisoEsperaPin:
      '⚠️ Seseorang meminta membuat PIN baru di WolfCore Dev tanpa mengetahui PIN saat ini. Itu bisa dilakukan 24 jam lagi. Jika bukan Anda, batalkan sekarang dengan /cancelar_espera.',
    esperaCancelada: 'Penantian dibatalkan: PIN tetap sama.',
  },
  pl: {
    solicitudRecibida:
      'Prośba otrzymana. Aby połączyć ten czat, proszę otworzyć WolfCore Dev, przejść do Ustawienia › Powiadomienia › Telegram i zatwierdzić go tam.',
    vinculado: 'Czat połączony. Proszę napisać /ayuda, aby zobaczyć, co potrafię.',
    soloTexto: 'Rozumiem tylko wiadomości tekstowe.',
    ayuda:
      'Potrafię:\n/estado: stan usług\n/servicios: usługi i procesy z ich id\n/disco: wolne miejsce na dysku\n/eventos: ostatnie zdarzenia\n/ayuda: ta lista\n\nAkcje (wymagają PIN-u i włącza się je w aplikacji):\n/encender <usługa>\n/apagar <usługa>\n/reiniciar <usługa>\n/detener_proceso <id>\n\n/recuperar_pin: wysyła kod na Twój e-mail odzyskiwania\n\nMożesz też napisać pytanie o WolfCore Dev, a Zen-Pas odpowie.',
    estadoTitulo: 'Stan usług:',
    estadoVacio: 'Nie zainstalowano jeszcze żadnych usług.',
    estados: {
      encendido: 'włączona',
      apagado: 'wyłączona',
      iniciando: 'uruchamia się',
      error: 'z błędem',
      externo: 'działa poza WolfCore Dev',
    },
    faltaServicio: 'Proszę podać usługę, na przykład: /encender nginx. Listę pokaże /estado.',
    servicioDesconocido: 'Nie znam usługi „{nombre}”. Listę pokaże /estado.',
    confirmarEncender: 'Włączyć {nombre}?',
    confirmarApagar: 'Wyłączyć {nombre}? Jego połączenia zostaną zerwane.',
    si: 'Tak',
    no: 'Nie',
    caducada: 'To potwierdzenie wygasło lub zostało już użyte. Proszę wysłać polecenie ponownie.',
    cancelada: 'Anulowano. Nic nie zostało zmienione.',
    encendidoOk: '{nombre} jest włączona.',
    apagadoOk: '{nombre} jest wyłączona.',
    accionFallo:
      'Nie udało się dokończyć akcji. Proszę otworzyć WolfCore Dev, aby zobaczyć szczegóły.',
    comandoDesconocido: 'Nie znam tego polecenia. Proszę napisać /ayuda, aby zobaczyć dostępne.',
    nubeEnApp:
      'Zen-Pas korzysta z modelu w chmurze, więc tekst pytań opuściłby komputer. Ze względów bezpieczeństwa można to zaakceptować tylko w WolfCore Dev › Telegram › Model, nie z tego czatu.',
    mensajePrueba: '✅ Wiadomość testowa z WolfCore Dev: bot jest połączony, a ten czat powiązany.',
    preguntaRechazada: 'Mogę pomagać tylko w sprawach WolfCore Dev.',
    datosSensibles:
      'Wiadomość wygląda na zawierającą klucz lub sekret, więc nie wysłałem jej do żadnego modelu. Proszę go usunąć i napisać ponownie.',
    errorPregunta: 'Nie mogłem teraz odpowiedzieć. Proszę spróbować za chwilę.',
    reservado:
      'Ta informacja jest zastrzeżona, aby chronić integralność projektu. Chętnie wyjaśnię, jak korzystać z dowolnej części WolfCore Dev.',
    sinModelo:
      'Brak dostępnego modelu AI. W WolfCore Dev proszę otworzyć AI i skonfigurować jeden.',
    ocupado: 'Wciąż odpowiadam na poprzednie pytanie. Proszę chwilę poczekać.',
    saludo:
      'Cześć! Jestem Zen-Pas, asystent WolfCore Dev. Proszę napisać /ayuda, aby zobaczyć, co potrafię.',
    gracias: 'Nie ma za co!',
    despedida: 'Do zobaczenia!',
    avisosOmitidos: 'Nie wysłano jeszcze {n} powiadomień, aby nie zaśmiecać czatu.',
    escuchado: '🎤 Zrozumiałem: „{texto}”',
    sinDictado:
      'Nie mogę przepisywać wiadomości głosowych: skonfiguruj dyktowanie w WolfCore Dev › AI › Głos.',
    sinTranscripcionLocal:
      'Nie mogę transkrybować wiadomości głosowych: brakuje whisper.cpp lub modelu. W WolfCore Dev zainstaluj je w Narzędzia › Mowa na tekst.',
    audioNoCompatible:
      'Rozumiem tylko wiadomości głosowe i dźwięk OGG/Opus. Nagraj wiadomość głosową (przytrzymaj mikrofon) albo napisz wiadomość.',
    notaLarga: 'Wiadomość głosowa jest za długa: maksymalnie {segundos} s.',
    audioVacio: 'Nic nie zrozumiałem w wiadomości głosowej.',
    sinVision:
      'Model wybrany dla bota nie przyjmuje obrazów. Wybierz w WolfCore Dev model z rozpoznawaniem obrazu.',
    fotoInvalida: 'Nie mogłem użyć tego zdjęcia (jest za duże albo nie jest obrazem).',
    preguntaFoto: 'Co przedstawia ten obraz i co oznacza w WolfCore Dev?',
    confirmarReiniciar: 'Uruchomić ponownie {nombre}? Jego połączenia zostaną na chwilę przerwane.',
    confirmarDetenerProceso: 'Zatrzymać proces {nombre}?',
    reiniciadoOk: '{nombre} został uruchomiony ponownie.',
    procesoDetenidoOk: 'Proces {nombre} został zatrzymany.',
    serviciosTitulo: 'Usługi (w poleceniach używaj id):',
    procesosTitulo: 'Procesy projektów (używaj id z /detener_proceso):',
    faltaProceso:
      'Podaj id procesu, na przykład: /detener_proceso proy-mojastrona-web. Id zobaczysz w /servicios.',
    procesoDesconocido: 'Nie znam procesu „{nombre}”. Id zobaczysz w /servicios.',
    disco: 'Dysk danych WolfCore Dev: {libre} wolne z {total} ({porcentaje} % wolne).',
    discoNoDisponible: 'Nie udało się teraz odczytać miejsca na dysku.',
    eventosTitulo: 'Ostatnie zdarzenia:',
    eventosVacio: 'Nie ma jeszcze zdarzeń.',
    accionDesactivada:
      'Polecenie /{orden} jest wyłączone. Włącz je w WolfCore Dev › Telegram › Polecenia i uprawnienia.',
    sinPin:
      'Aby wykonywać akcje z czatu, najpierw utwórz PIN w WolfCore Dev › Telegram › Bezpieczeństwo (PIN).',
    pedirPin:
      '{pregunta}\nOdpowiedz swoim PIN-em, aby potwierdzić. Usunę wiadomość, gdy tylko dotrze. Wygasa po 60 sekundach.',
    pinIncorrecto: 'Błędny PIN. Do blokady zostało prób: {n}. Wyślij polecenie ponownie.',
    bloqueado:
      'Akcje zdalne są zablokowane z powodu błędnych PIN-ów. Spróbuj ponownie za {minutos} min.',
    bloqueadoAhora:
      'Za dużo błędnych PIN-ów: akcje zdalne są zablokowane na {minutos} min. WolfCore Dev też został powiadomiony.',
    pinNoBorrado: 'Nie udało się usunąć wiadomości z Twoim PIN-em. Usuń ją sam od razu.',
    sinAccionPendiente:
      'Żadna akcja nie czeka na PIN. Dla bezpieczeństwa usunąłem Twoją wiadomość.',
    demasiadasAcciones: 'Za dużo akcji pod rząd. Poczekaj minutę.',
    recuperacionEnviada:
      'Poproszono o zresetowanie PIN-u: wysłałem kod na Twój e-mail odzyskiwania. Wpisz go w WolfCore Dev na swoim komputerze. Jeśli to nie Ty, zignoruj e-mail.',
    recuperacionSinCorreo:
      'Nie powiązano e-maila odzyskiwania. PIN można zresetować tylko w WolfCore Dev na Twoim komputerze.',
    recuperacionLimite: 'Poproszono o zbyt wiele kodów. Poczekaj {minutos} min.',
    recuperacionFallo:
      'Nie udało się wysłać kodu e-mailem. Sprawdź dostawcę poczty w WolfCore Dev.',
    avisoPinCambiado: 'PIN akcji zdalnych został zmieniony w WolfCore Dev.',
    avisoPinRestablecido:
      'PIN akcji zdalnych został zresetowany w WolfCore Dev na Twoim komputerze.',
    avisoRestablecimientoPedido:
      'W WolfCore Dev poproszono o kod do zresetowania PIN-u. Wysłano go na Twój e-mail odzyskiwania.',
    soloPin:
      'Wyślij sam PIN, cyframi. Dla bezpieczeństwa anulowałem akcję: wyślij polecenie ponownie.',
    avisoCorreoCambiado: 'E-mail odzyskiwania PIN-u został zmieniony w WolfCore Dev.',
    avisoCorreoQuitado: 'E-mail odzyskiwania PIN-u został usunięty w WolfCore Dev.',
    avisoEsperaPin:
      '⚠️ Ktoś poprosił w WolfCore Dev o utworzenie nowego PIN-u bez znajomości obecnego. Będzie to możliwe za 24 godziny. Jeśli to nie Ty, anuluj teraz przez /cancelar_espera.',
    esperaCancelada: 'Oczekiwanie anulowane: PIN pozostaje taki sam.',
  },
  nl: {
    solicitudRecibida:
      'Verzoek ontvangen. Om deze chat te koppelen, open WolfCore Dev, ga naar Instellingen › Meldingen › Telegram en keur hem daar goed.',
    vinculado: 'Chat gekoppeld. Typ /ayuda om te zien wat ik kan doen.',
    soloTexto: 'Ik begrijp alleen tekstberichten.',
    ayuda:
      'Dit kan ik:\n/estado: status van de diensten\n/servicios: diensten en processen met hun id\n/disco: vrije schijfruimte\n/eventos: laatste gebeurtenissen\n/ayuda: deze lijst\n\nActies (vragen om uw pincode en worden in de app aangezet):\n/encender <dienst>\n/apagar <dienst>\n/reiniciar <dienst>\n/detener_proceso <id>\n\n/recuperar_pin: stuurt een code naar uw herstel-e-mail\n\nU kunt me ook een vraag over WolfCore Dev sturen; Zen-Pas beantwoordt hem.',
    estadoTitulo: 'Status van de services:',
    estadoVacio: 'Er zijn nog geen services geïnstalleerd.',
    estados: {
      encendido: 'aan',
      apagado: 'uit',
      iniciando: 'start op',
      error: 'met fout',
      externo: 'draait buiten WolfCore Dev',
    },
    faltaServicio:
      'Geef de service op, bijvoorbeeld: /encender nginx. Gebruik /estado voor de lijst.',
    servicioDesconocido: 'Ik ken de service “{nombre}” niet. Gebruik /estado voor de lijst.',
    confirmarEncender: '{nombre} aanzetten?',
    confirmarApagar: '{nombre} uitzetten? De verbindingen worden verbroken.',
    si: 'Ja',
    no: 'Nee',
    caducada: 'Deze bevestiging is verlopen of al gebruikt. Stuur de opdracht opnieuw.',
    cancelada: 'Geannuleerd. Er is niets gewijzigd.',
    encendidoOk: '{nombre} staat aan.',
    apagadoOk: '{nombre} staat uit.',
    accionFallo: 'De actie kon niet worden voltooid. Open WolfCore Dev voor de details.',
    comandoDesconocido: 'Die opdracht ken ik niet. Typ /ayuda om de beschikbare te zien.',
    nubeEnApp:
      'Zen-Pas gebruikt een cloudmodel, dus de tekst van je vragen zou je computer verlaten. Voor de veiligheid kan dat alleen in WolfCore Dev › Telegram › Model worden geaccepteerd, niet vanuit deze chat.',
    mensajePrueba:
      '✅ Testbericht van WolfCore Dev: de bot is verbonden en deze chat is gekoppeld.',
    preguntaRechazada: 'Ik kan alleen helpen met WolfCore Dev.',
    datosSensibles:
      'Je bericht lijkt een sleutel of geheim te bevatten, dus ik heb het naar geen enkel model gestuurd. Haal het weg en schrijf opnieuw.',
    errorPregunta: 'Ik kon nu niet antwoorden. Probeer het zo opnieuw.',
    reservado:
      'Die informatie is niet toegestaan: ik houd haar voor me uit respect voor de integriteit van het project. Ik leg u graag uit hoe u elk onderdeel van WolfCore Dev gebruikt.',
    sinModelo: 'Er is geen AI-model beschikbaar. Open in WolfCore Dev AI en stel er een in.',
    ocupado: 'Ik ben nog bezig met de vorige vraag. Een ogenblik geduld.',
    saludo:
      'Hallo! Ik ben Zen-Pas, de assistent van WolfCore Dev. Typ /ayuda om te zien wat ik kan doen.',
    gracias: 'Graag gedaan!',
    despedida: 'Tot later!',
    avisosOmitidos: 'Nog {n} meldingen zijn niet verstuurd om de chat niet te overspoelen.',
    escuchado: '🎤 Ik verstond: „{texto}”',
    sinDictado:
      'Ik kan geen spraakberichten uitschrijven: stel dicteren in via WolfCore Dev › AI › Spraak.',
    sinTranscripcionLocal:
      'Ik kan spraakberichten niet uitschrijven: whisper.cpp of een model ontbreekt. Installeer ze in WolfCore Dev via Hulpmiddelen › Spraak naar tekst.',
    audioNoCompatible:
      'Ik begrijp alleen spraakberichten en OGG/Opus-audio. Neem een spraakbericht op (houd de microfoon ingedrukt) of typ je bericht.',
    notaLarga: 'Het spraakbericht is te lang: hoogstens {segundos} seconden.',
    audioVacio: 'Ik heb niets verstaan in het spraakbericht.',
    sinVision:
      'Het model dat voor de bot is gekozen accepteert geen afbeeldingen. Kies er een met beeldherkenning in WolfCore Dev.',
    fotoInvalida: 'Ik kon die foto niet gebruiken (te groot of geen afbeelding).',
    preguntaFoto: 'Wat toont deze afbeelding en wat betekent het in WolfCore Dev?',
    confirmarReiniciar: '{nombre} opnieuw starten? De verbindingen worden even verbroken.',
    confirmarDetenerProceso: 'Het proces {nombre} stoppen?',
    reiniciadoOk: '{nombre} is opnieuw gestart.',
    procesoDetenidoOk: 'Het proces {nombre} is gestopt.',
    serviciosTitulo: 'Diensten (gebruik de id in de opdrachten):',
    procesosTitulo: 'Projectprocessen (gebruik de id met /detener_proceso):',
    faltaProceso:
      'Geef de id van het proces op, bijvoorbeeld: /detener_proceso proy-mijnsite-web. Gebruik /servicios om de id’s te zien.',
    procesoDesconocido: 'Ik ken het proces ‘{nombre}’ niet. Gebruik /servicios om de id’s te zien.',
    disco: 'Gegevensschijf van WolfCore Dev: {libre} vrij van {total} ({porcentaje} % vrij).',
    discoNoDisponible: 'Ik kon de schijfruimte nu niet lezen.',
    eventosTitulo: 'Laatste gebeurtenissen:',
    eventosVacio: 'Er zijn nog geen gebeurtenissen.',
    accionDesactivada:
      'De opdracht /{orden} staat uit. Zet hem aan in WolfCore Dev › Telegram › Opdrachten en rechten.',
    sinPin:
      'Om acties vanuit de chat te gebruiken, maakt u eerst een pincode in WolfCore Dev › Telegram › Beveiliging (pincode).',
    pedirPin:
      '{pregunta}\nAntwoord met uw pincode om te bevestigen. Ik verwijder uw bericht zodra het binnenkomt. Verloopt na 60 seconden.',
    pinIncorrecto:
      'Onjuiste pincode. Nog {n} pogingen tot de blokkering. Stuur de opdracht opnieuw.',
    bloqueado:
      'Acties op afstand zijn geblokkeerd door onjuiste pincodes. Probeer het over {minutos} minuten opnieuw.',
    bloqueadoAhora:
      'Te veel onjuiste pincodes: acties op afstand zijn {minutos} minuten geblokkeerd. WolfCore Dev is ook gewaarschuwd.',
    pinNoBorrado:
      'Ik kon het bericht met uw pincode niet verwijderen. Verwijder het nu meteen zelf.',
    sinAccionPendiente:
      'Er wacht geen actie op een pincode. Voor de veiligheid heb ik uw bericht verwijderd.',
    demasiadasAcciones: 'Te veel acties achter elkaar. Wacht een minuut.',
    recuperacionEnviada:
      'Er is gevraagd de pincode te herstellen: ik heb een code naar uw herstel-e-mail gestuurd. Typ hem in WolfCore Dev op uw computer. Was u dit niet, negeer de e-mail dan.',
    recuperacionSinCorreo:
      'Er is geen herstel-e-mail gekoppeld. De pincode kan alleen in WolfCore Dev op uw computer worden hersteld.',
    recuperacionLimite: 'Er zijn te veel codes aangevraagd. Wacht {minutos} minuten.',
    recuperacionFallo:
      'De code kon niet per e-mail worden verstuurd. Controleer de e-mailprovider in WolfCore Dev.',
    avisoPinCambiado: 'De pincode voor acties op afstand is gewijzigd in WolfCore Dev.',
    avisoPinRestablecido:
      'De pincode voor acties op afstand is hersteld in WolfCore Dev op uw computer.',
    avisoRestablecimientoPedido:
      'In WolfCore Dev is een code aangevraagd om de pincode te herstellen. Hij is naar uw herstel-e-mail gestuurd.',
    soloPin:
      'Stuur alleen de pincode, in cijfers. Voor de veiligheid heb ik de actie geannuleerd: stuur de opdracht opnieuw.',
    avisoCorreoCambiado: 'De herstel-e-mail van de pincode is gewijzigd in WolfCore Dev.',
    avisoCorreoQuitado: 'De herstel-e-mail van de pincode is verwijderd in WolfCore Dev.',
    avisoEsperaPin:
      '⚠️ Iemand heeft in WolfCore Dev gevraagd om een nieuwe pincode zonder de huidige te kennen. Dat kan over 24 uur. Was u het niet, annuleer het dan nu met /cancelar_espera.',
    esperaCancelada: 'Wachttijd geannuleerd: de pincode blijft hetzelfde.',
  },
  uk: {
    solicitudRecibida:
      'Запит отримано. Щоб прив’язати цей чат, відкрийте WolfCore Dev, перейдіть у Налаштування › Сповіщення › Telegram і схваліть його там.',
    vinculado: 'Чат прив’язано. Напишіть /ayuda, щоб побачити, що я вмію.',
    soloTexto: 'Я розумію лише текстові повідомлення.',
    ayuda:
      'Я вмію:\n/estado: стан служб\n/servicios: служби та процеси з їхніми id\n/disco: вільне місце на диску\n/eventos: останні події\n/ayuda: цей список\n\nДії (потребують PIN і вмикаються в застосунку):\n/encender <служба>\n/apagar <служба>\n/reiniciar <служба>\n/detener_proceso <id>\n\n/recuperar_pin: надсилає код на резервну пошту\n\nТакож можна написати запитання про WolfCore Dev — відповість Zen-Pas.',
    estadoTitulo: 'Стан служб:',
    estadoVacio: 'Поки що не встановлено жодної служби.',
    estados: {
      encendido: 'увімкнена',
      apagado: 'вимкнена',
      iniciando: 'запускається',
      error: 'з помилкою',
      externo: 'працює поза WolfCore Dev',
    },
    faltaServicio: 'Вкажіть службу, наприклад: /encender nginx. Список покаже /estado.',
    servicioDesconocido: 'Я не знаю службу «{nombre}». Список покаже /estado.',
    confirmarEncender: 'Увімкнути {nombre}?',
    confirmarApagar: 'Вимкнути {nombre}? Його з’єднання буде розірвано.',
    si: 'Так',
    no: 'Ні',
    caducada: 'Це підтвердження застаріло або вже використане. Надішліть команду ще раз.',
    cancelada: 'Скасовано. Нічого не змінено.',
    encendidoOk: '{nombre} увімкнена.',
    apagadoOk: '{nombre} вимкнена.',
    accionFallo: 'Не вдалося виконати дію. Відкрийте WolfCore Dev, щоб побачити подробиці.',
    comandoDesconocido: 'Я не знаю такої команди. Напишіть /ayuda, щоб побачити доступні.',
    nubeEnApp:
      'Zen-Pas використовує хмарну модель, і текст ваших запитань залишить комп’ютер. З міркувань безпеки це можна дозволити лише у WolfCore Dev › Telegram › Модель, а не з цього чату.',
    mensajePrueba: '✅ Тестове повідомлення WolfCore Dev: бот під’єднано, цей чат прив’язано.',
    preguntaRechazada: 'Я можу допомагати лише щодо WolfCore Dev.',
    datosSensibles:
      'Схоже, у вашому повідомленні є ключ або секрет, тому я не надіслав його жодній моделі. Приберіть його й напишіть знову.',
    errorPregunta: 'Зараз я не зміг відповісти. Спробуйте трохи пізніше.',
    reservado:
      'Ця інформація не розголошується, щоб зберегти цілісність проєкту. Залюбки поясню, як користуватися будь-якою частиною WolfCore Dev.',
    sinModelo: 'Немає доступної моделі ШІ. У WolfCore Dev відкрийте розділ ШІ та налаштуйте її.',
    ocupado: 'Я ще відповідаю на попереднє запитання. Зачекайте трохи.',
    saludo: 'Вітаю! Я Zen-Pas, помічник WolfCore Dev. Напишіть /ayuda, щоб побачити, що я вмію.',
    gracias: 'Будь ласка!',
    despedida: 'До зустрічі!',
    avisosOmitidos: 'Ще {n} сповіщень не надіслано, щоб не засмічувати чат.',
    escuchado: '🎤 Я зрозумів: «{texto}»',
    sinDictado:
      'Я не можу розпізнавати голосові повідомлення: налаштуйте диктування у WolfCore Dev › ШІ › Голос.',
    sinTranscripcionLocal:
      'Не можу розпізнати голосові повідомлення: немає whisper.cpp або моделі. Установіть їх у WolfCore Dev › Інструменти › Мовлення в текст.',
    audioNoCompatible:
      'Я розумію лише голосові повідомлення та аудіо OGG/Opus. Запишіть голосове (утримуйте мікрофон) або напишіть повідомлення.',
    notaLarga: 'Голосове повідомлення задовге: щонайбільше {segundos} с.',
    audioVacio: 'Я нічого не розібрав у голосовому повідомленні.',
    sinVision:
      'Модель, вибрана для бота, не приймає зображення. Виберіть у WolfCore Dev модель із зором.',
    fotoInvalida: 'Не вдалося використати це фото (завелике або не зображення).',
    preguntaFoto: 'Що показує це зображення і що воно означає у WolfCore Dev?',
    confirmarReiniciar: 'Перезапустити {nombre}? Його з’єднання ненадовго перерветься.',
    confirmarDetenerProceso: 'Зупинити процес {nombre}?',
    reiniciadoOk: '{nombre} перезапущено.',
    procesoDetenidoOk: 'Процес {nombre} зупинено.',
    serviciosTitulo: 'Служби (у командах використовуйте id):',
    procesosTitulo: 'Процеси проєктів (використовуйте id з /detener_proceso):',
    faltaProceso:
      'Вкажіть id процесу, наприклад: /detener_proceso proy-miysait-web. Список id — у /servicios.',
    procesoDesconocido: 'Я не знаю процес «{nombre}». Список id — у /servicios.',
    disco: 'Диск даних WolfCore Dev: вільно {libre} з {total} ({porcentaje} % вільно).',
    discoNoDisponible: 'Зараз не вдалося прочитати місце на диску.',
    eventosTitulo: 'Останні події:',
    eventosVacio: 'Подій ще немає.',
    accionDesactivada:
      'Команду /{orden} вимкнено. Увімкніть її в WolfCore Dev › Telegram › Команди та дозволи.',
    sinPin:
      'Щоб виконувати дії з чату, спершу створіть PIN у WolfCore Dev › Telegram › Безпека (PIN).',
    pedirPin:
      '{pregunta}\nДайте відповідь своїм PIN для підтвердження. Я видалю ваше повідомлення, щойно воно надійде. Діє 60 секунд.',
    pinIncorrecto:
      'Неправильний PIN. До блокування залишилося спроб: {n}. Надішліть команду ще раз.',
    bloqueado: 'Віддалені дії заблоковано через неправильні PIN. Спробуйте за {minutos} хв.',
    bloqueadoAhora:
      'Забагато неправильних PIN: віддалені дії заблоковано на {minutos} хв. WolfCore Dev теж повідомлено.',
    pinNoBorrado: 'Не вдалося видалити повідомлення з вашим PIN. Видаліть його самі просто зараз.',
    sinAccionPendiente:
      'Жодна дія не чекає на PIN. З міркувань безпеки я видалив ваше повідомлення.',
    demasiadasAcciones: 'Забагато дій поспіль. Зачекайте хвилину.',
    recuperacionEnviada:
      'Запитано скидання PIN: я надіслав код на вашу резервну пошту. Введіть його у WolfCore Dev на своєму комп’ютері. Якщо це були не ви, не зважайте на лист.',
    recuperacionSinCorreo:
      'Резервну пошту не прив’язано. Скинути PIN можна лише у WolfCore Dev на вашому комп’ютері.',
    recuperacionLimite: 'Запитано забагато кодів. Зачекайте {minutos} хв.',
    recuperacionFallo:
      'Не вдалося надіслати код поштою. Перевірте поштового провайдера у WolfCore Dev.',
    avisoPinCambiado: 'PIN віддалених дій змінено у WolfCore Dev.',
    avisoPinRestablecido: 'PIN віддалених дій скинуто у WolfCore Dev на вашому комп’ютері.',
    avisoRestablecimientoPedido:
      'У WolfCore Dev запитано код для скидання PIN. Його надіслано на вашу резервну пошту.',
    soloPin:
      'Надішліть лише PIN цифрами. З міркувань безпеки я скасував дію: надішліть команду ще раз.',
    avisoCorreoCambiado: 'Резервну пошту для PIN змінено у WolfCore Dev.',
    avisoCorreoQuitado: 'Резервну пошту для PIN видалено у WolfCore Dev.',
    avisoEsperaPin:
      '⚠️ Хтось запросив у WolfCore Dev новий PIN, не знаючи поточного. Це стане можливо за 24 години. Якщо це не ви, скасуйте зараз: /cancelar_espera.',
    esperaCancelada: 'Очікування скасовано: PIN не змінився.',
  },
};

/** Los textos del bot en el idioma de la interfaz (el inglés si aún no hay idioma elegido). */
export function textosTelegram(idioma: IdiomaUi | null): TextosTelegram {
  return (idioma ? TEXTOS[idioma] : undefined) ?? TEXTOS.en;
}

export const IDIOMAS_TEXTOS_TELEGRAM = Object.keys(TEXTOS) as IdiomaUi[];

/** P9b: el correo con el código de recuperación del PIN (texto plano), en los 16 idiomas. */
export interface TextosCorreoTelegram {
  asunto: string;
  /** `{codigo}`: el código para vincular el correo. */
  vincular: string;
  /** `{codigo}`: el código para restablecer el PIN. */
  restablecer: string;
}

const CORREO: Partial<Record<IdiomaUi, TextosCorreoTelegram>> & { en: TextosCorreoTelegram } = {
  es: {
    asunto: 'Código de seguridad de WolfCore Dev',
    vincular:
      'Su código para vincular este correo a WolfCore Dev es: {codigo}\n\nEscríbalo en WolfCore Dev › Telegram › Seguridad (PIN). Caduca en 10 minutos y vale una sola vez. Si no lo pidió, ignore este mensaje.',
    restablecer:
      'Se pidió restablecer el PIN de las acciones remotas de Telegram. Su código es: {codigo}\n\nEscríbalo en WolfCore Dev, en su equipo (Telegram › Seguridad (PIN)). Caduca en 10 minutos y vale una sola vez. Si no lo pidió, ignore este mensaje: su PIN sigue igual.',
  },
  en: {
    asunto: 'WolfCore Dev security code',
    vincular:
      'Your code to link this email to WolfCore Dev is: {codigo}\n\nEnter it in WolfCore Dev › Telegram › Security (PIN). It expires in 10 minutes and can be used only once. If you did not request it, ignore this message.',
    restablecer:
      'A reset of the PIN for Telegram remote actions was requested. Your code is: {codigo}\n\nEnter it in WolfCore Dev, on your computer (Telegram › Security (PIN)). It expires in 10 minutes and can be used only once. If you did not request it, ignore this message: your PIN stays the same.',
  },
  pt: {
    asunto: 'Código de segurança do WolfCore Dev',
    vincular:
      'O seu código para vincular este e-mail ao WolfCore Dev é: {codigo}\n\nDigite-o em WolfCore Dev › Telegram › Segurança (PIN). Expira em 10 minutos e vale uma única vez. Se não o pediu, ignore esta mensagem.',
    restablecer:
      'Foi pedido redefinir o PIN das ações remotas do Telegram. O seu código é: {codigo}\n\nDigite-o no WolfCore Dev, no seu computador (Telegram › Segurança (PIN)). Expira em 10 minutos e vale uma única vez. Se não o pediu, ignore esta mensagem: o seu PIN continua igual.',
  },
  fr: {
    asunto: 'Code de sécurité de WolfCore Dev',
    vincular:
      'Votre code pour associer cet e-mail à WolfCore Dev est : {codigo}\n\nSaisissez-le dans WolfCore Dev › Telegram › Sécurité (PIN). Il expire dans 10 minutes et ne sert qu’une fois. Si vous ne l’avez pas demandé, ignorez ce message.',
    restablecer:
      'Une réinitialisation du PIN des actions à distance de Telegram a été demandée. Votre code est : {codigo}\n\nSaisissez-le dans WolfCore Dev, sur votre ordinateur (Telegram › Sécurité (PIN)). Il expire dans 10 minutes et ne sert qu’une fois. Si vous ne l’avez pas demandé, ignorez ce message : votre PIN ne change pas.',
  },
  de: {
    asunto: 'Sicherheitscode von WolfCore Dev',
    vincular:
      'Ihr Code, um diese E-Mail mit WolfCore Dev zu verknüpfen, lautet: {codigo}\n\nGeben Sie ihn in WolfCore Dev › Telegram › Sicherheit (PIN) ein. Er ist 10 Minuten und nur einmal gültig. Wenn Sie ihn nicht angefordert haben, ignorieren Sie diese Nachricht.',
    restablecer:
      'Ein Zurücksetzen der PIN für Telegram-Fernaktionen wurde angefordert. Ihr Code lautet: {codigo}\n\nGeben Sie ihn in WolfCore Dev auf Ihrem Computer ein (Telegram › Sicherheit (PIN)). Er ist 10 Minuten und nur einmal gültig. Wenn Sie ihn nicht angefordert haben, ignorieren Sie diese Nachricht: Ihre PIN bleibt gleich.',
  },
  it: {
    asunto: 'Codice di sicurezza di WolfCore Dev',
    vincular:
      'Il suo codice per collegare questa e-mail a WolfCore Dev è: {codigo}\n\nLo scriva in WolfCore Dev › Telegram › Sicurezza (PIN). Scade tra 10 minuti e vale una sola volta. Se non l’ha chiesto, ignori questo messaggio.',
    restablecer:
      'È stato chiesto di reimpostare il PIN delle azioni remote di Telegram. Il suo codice è: {codigo}\n\nLo scriva in WolfCore Dev, sul suo computer (Telegram › Sicurezza (PIN)). Scade tra 10 minuti e vale una sola volta. Se non l’ha chiesto, ignori questo messaggio: il suo PIN resta lo stesso.',
  },
  ru: {
    asunto: 'Код безопасности WolfCore Dev',
    vincular:
      'Ваш код для привязки этой почты к WolfCore Dev: {codigo}\n\nВведите его в WolfCore Dev › Telegram › Безопасность (PIN). Код действует 10 минут и только один раз. Если вы его не запрашивали, не обращайте внимания на это письмо.',
    restablecer:
      'Запрошен сброс PIN удалённых действий Telegram. Ваш код: {codigo}\n\nВведите его в WolfCore Dev на своём компьютере (Telegram › Безопасность (PIN)). Код действует 10 минут и только один раз. Если вы его не запрашивали, не обращайте внимания на письмо: ваш PIN не изменился.',
  },
  zh: {
    asunto: 'WolfCore Dev 安全验证码',
    vincular:
      '将此邮箱绑定到 WolfCore Dev 的验证码是：{codigo}\n\n请在 WolfCore Dev › Telegram › 安全（PIN）中输入。10 分钟内有效，仅能使用一次。如果不是您本人请求，请忽略此邮件。',
    restablecer:
      '有人请求重置 Telegram 远程操作的 PIN。您的验证码是：{codigo}\n\n请在您电脑上的 WolfCore Dev 中输入（Telegram › 安全（PIN））。10 分钟内有效，仅能使用一次。如果不是您本人请求，请忽略此邮件：您的 PIN 不变。',
  },
  ja: {
    asunto: 'WolfCore Dev のセキュリティコード',
    vincular:
      'このメールアドレスを WolfCore Dev に登録するためのコード: {codigo}\n\nWolfCore Dev › Telegram › セキュリティ（PIN）で入力してください。有効期限は 10 分で、1 回だけ使えます。心当たりがない場合はこのメッセージを無視してください。',
    restablecer:
      'Telegram のリモート操作用 PIN のリセットが要求されました。コード: {codigo}\n\nお使いのパソコンの WolfCore Dev（Telegram › セキュリティ（PIN））で入力してください。有効期限は 10 分で、1 回だけ使えます。心当たりがない場合はこのメッセージを無視してください。PIN は変わりません。',
  },
  ko: {
    asunto: 'WolfCore Dev 보안 코드',
    vincular:
      '이 이메일을 WolfCore Dev에 연결하는 코드: {codigo}\n\nWolfCore Dev › Telegram › 보안(PIN)에 입력하세요. 10분 동안 한 번만 사용할 수 있습니다. 요청하지 않았다면 이 메시지를 무시하세요.',
    restablecer:
      'Telegram 원격 작업 PIN 재설정이 요청되었습니다. 코드: {codigo}\n\n컴퓨터의 WolfCore Dev(Telegram › 보안(PIN))에 입력하세요. 10분 동안 한 번만 사용할 수 있습니다. 요청하지 않았다면 이 메시지를 무시하세요. PIN은 그대로입니다.',
  },
  hi: {
    asunto: 'WolfCore Dev सुरक्षा कोड',
    vincular:
      'इस ईमेल को WolfCore Dev से जोड़ने का आपका कोड है: {codigo}\n\nइसे WolfCore Dev › Telegram › सुरक्षा (PIN) में लिखें। यह 10 मिनट तक और केवल एक बार मान्य है। अगर आपने यह नहीं माँगा, तो इस संदेश को अनदेखा करें।',
    restablecer:
      'Telegram रिमोट कार्रवाइयों का PIN रीसेट करने का अनुरोध हुआ। आपका कोड है: {codigo}\n\nइसे अपने कंप्यूटर पर WolfCore Dev (Telegram › सुरक्षा (PIN)) में लिखें। यह 10 मिनट तक और केवल एक बार मान्य है। अगर आपने यह नहीं माँगा, तो इस संदेश को अनदेखा करें: आपका PIN वही रहेगा।',
  },
  tr: {
    asunto: 'WolfCore Dev güvenlik kodu',
    vincular:
      'Bu e-postayı WolfCore Dev’e bağlama kodunuz: {codigo}\n\nWolfCore Dev › Telegram › Güvenlik (PIN) bölümüne yazın. 10 dakika geçerlidir ve yalnızca bir kez kullanılabilir. Siz istemediyseniz bu mesajı yok sayın.',
    restablecer:
      'Telegram uzaktan işlemlerinin PIN’ini sıfırlama istendi. Kodunuz: {codigo}\n\nBilgisayarınızdaki WolfCore Dev’e (Telegram › Güvenlik (PIN)) yazın. 10 dakika geçerlidir ve yalnızca bir kez kullanılabilir. Siz istemediyseniz bu mesajı yok sayın: PIN’iniz değişmedi.',
  },
  id: {
    asunto: 'Kode keamanan WolfCore Dev',
    vincular:
      'Kode Anda untuk menautkan email ini ke WolfCore Dev adalah: {codigo}\n\nKetikkan di WolfCore Dev › Telegram › Keamanan (PIN). Berlaku 10 menit dan hanya sekali pakai. Jika Anda tidak memintanya, abaikan pesan ini.',
    restablecer:
      'Ada permintaan reset PIN tindakan jarak jauh Telegram. Kode Anda: {codigo}\n\nKetikkan di WolfCore Dev, di komputer Anda (Telegram › Keamanan (PIN)). Berlaku 10 menit dan hanya sekali pakai. Jika Anda tidak memintanya, abaikan pesan ini: PIN Anda tetap sama.',
  },
  pl: {
    asunto: 'Kod bezpieczeństwa WolfCore Dev',
    vincular:
      'Twój kod do powiązania tego e-maila z WolfCore Dev to: {codigo}\n\nWpisz go w WolfCore Dev › Telegram › Bezpieczeństwo (PIN). Wygasa po 10 minutach i działa tylko raz. Jeśli o niego nie prosiłeś, zignoruj tę wiadomość.',
    restablecer:
      'Poproszono o zresetowanie PIN-u akcji zdalnych Telegram. Twój kod to: {codigo}\n\nWpisz go w WolfCore Dev na swoim komputerze (Telegram › Bezpieczeństwo (PIN)). Wygasa po 10 minutach i działa tylko raz. Jeśli o niego nie prosiłeś, zignoruj tę wiadomość: Twój PIN się nie zmienił.',
  },
  nl: {
    asunto: 'Beveiligingscode van WolfCore Dev',
    vincular:
      'Uw code om dit e-mailadres aan WolfCore Dev te koppelen is: {codigo}\n\nTyp hem in WolfCore Dev › Telegram › Beveiliging (pincode). Hij verloopt na 10 minuten en werkt maar één keer. Hebt u hem niet aangevraagd, negeer dit bericht dan.',
    restablecer:
      'Er is gevraagd de pincode voor acties op afstand van Telegram te herstellen. Uw code is: {codigo}\n\nTyp hem in WolfCore Dev op uw computer (Telegram › Beveiliging (pincode)). Hij verloopt na 10 minuten en werkt maar één keer. Hebt u hem niet aangevraagd, negeer dit bericht dan: uw pincode blijft hetzelfde.',
  },
  uk: {
    asunto: 'Код безпеки WolfCore Dev',
    vincular:
      'Ваш код для прив’язки цієї пошти до WolfCore Dev: {codigo}\n\nВведіть його у WolfCore Dev › Telegram › Безпека (PIN). Код діє 10 хвилин і лише один раз. Якщо ви його не запитували, не зважайте на цей лист.',
    restablecer:
      'Запитано скидання PIN віддалених дій Telegram. Ваш код: {codigo}\n\nВведіть його у WolfCore Dev на своєму комп’ютері (Telegram › Безпека (PIN)). Код діє 10 хвилин і лише один раз. Якщо ви його не запитували, не зважайте на лист: ваш PIN не змінився.',
  },
};

export function textosCorreoTelegram(idioma: IdiomaUi | null): TextosCorreoTelegram {
  return (idioma ? CORREO[idioma] : undefined) ?? CORREO.en;
}

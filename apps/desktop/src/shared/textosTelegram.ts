import type { IdiomaUi, TextosTelegram } from '@pel/core';

/**
 * Lo que el bot de Telegram escribe en el chat (G3t), en los 16 idiomas de la interfaz. Las
 * órdenes (/estado, /encender, /apagar, /ayuda) no se traducen: son las mismas en todos.
 * Generado a partir de una tabla; para cambiar un texto, edítelo en su idioma.
 */
const TEXTOS: Partial<Record<IdiomaUi, TextosTelegram>> & { en: TextosTelegram } = {
  es: {
    solicitudRecibida:
      'Solicitud recibida. Para vincular este chat, abra WolfCore Dev, vaya a Ajustes › Avisos › Telegram y apruébelo allí.',
    vinculado: 'Chat vinculado. Escriba /ayuda para ver lo que puedo hacer.',
    soloTexto: 'Solo entiendo mensajes de texto.',
    ayuda:
      'Puedo hacer esto:\n/estado: ver el estado de los servicios\n/encender <servicio>: encender un servicio\n/apagar <servicio>: apagar un servicio (siempre le pido confirmación)\n/ayuda: esta lista\n\nTambién puede escribirme una pregunta sobre WolfCore Dev y la responde Zen-Pas.',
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
    avisoNube:
      'Zen-Pas usa un modelo en la nube: el texto de su pregunta saldrá de su equipo hacia ese proveedor. ¿Desea enviarla? Solo le aviso esta vez.',
    preguntaRechazada: 'Solo puedo ayudar con WolfCore Dev.',
    datosSensibles:
      'Su mensaje parece contener una clave o un secreto, así que no lo envié a ningún modelo. Quítelo y vuelva a escribirlo.',
    errorPregunta: 'No pude responder ahora. Intente de nuevo en un momento.',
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
    dictadoSoloNube:
      'El dictado de WolfCore Dev es local y no entiende las notas de voz de Telegram. Para usarlas, elija un proveedor en IA › Voz.',
    notaLarga: 'La nota de voz es demasiado larga: como mucho {segundos} segundos.',
    audioVacio: 'No entendí nada en la nota de voz.',
    sinVision:
      'El modelo elegido para el bot no admite imágenes. Elija uno con visión en WolfCore Dev.',
    fotoInvalida: 'No pude usar esa foto (es demasiado grande o no es una imagen).',
    preguntaFoto: '¿Qué muestra esta imagen y qué significa en WolfCore Dev?',
  },
  en: {
    solicitudRecibida:
      'Request received. To link this chat, open WolfCore Dev, go to Settings › Notifications › Telegram and approve it there.',
    vinculado: 'Chat linked. Type /ayuda to see what I can do.',
    soloTexto: 'I only understand text messages.',
    ayuda:
      'I can do this:\n/estado: see the status of the services\n/encender <service>: turn a service on\n/apagar <service>: turn a service off (I always ask for confirmation)\n/ayuda: this list\n\nYou can also write me a question about WolfCore Dev and Zen-Pas will answer it.',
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
    avisoNube:
      'Zen-Pas uses a cloud model: the text of your question will leave your computer for that provider. Do you want to send it? I will only warn you this once.',
    preguntaRechazada: 'I can only help with WolfCore Dev.',
    datosSensibles:
      'Your message looks like it contains a key or a secret, so I did not send it to any model. Remove it and write it again.',
    errorPregunta: 'I could not answer right now. Try again in a moment.',
    sinModelo: 'No AI model is available. In WolfCore Dev, open AI and set one up.',
    ocupado: 'I am still answering the previous question. Please wait a moment.',
    saludo: 'Hello! I am Zen-Pas, the WolfCore Dev assistant. Type /ayuda to see what I can do.',
    gracias: 'You are welcome!',
    despedida: 'See you later!',
    avisosOmitidos: '{n} more notifications were not sent so as not to flood the chat.',
    escuchado: '🎤 I understood: “{texto}”',
    sinDictado: 'I cannot transcribe voice notes: set up dictation in WolfCore Dev › AI › Voice.',
    dictadoSoloNube:
      'WolfCore Dev’s dictation is local and does not understand Telegram voice notes. To use them, choose a provider in AI › Voice.',
    notaLarga: 'The voice note is too long: {segundos} seconds at most.',
    audioVacio: 'I could not understand anything in the voice note.',
    sinVision:
      'The model chosen for the bot does not accept images. Choose one with vision in WolfCore Dev.',
    fotoInvalida: 'I could not use that photo (it is too large or not an image).',
    preguntaFoto: 'What does this image show and what does it mean in WolfCore Dev?',
  },
  pt: {
    solicitudRecibida:
      'Solicitação recebida. Para vincular este chat, abra o WolfCore Dev, vá em Ajustes › Avisos › Telegram e aprove-o ali.',
    vinculado: 'Chat vinculado. Escreva /ayuda para ver o que posso fazer.',
    soloTexto: 'Só entendo mensagens de texto.',
    ayuda:
      'Posso fazer isto:\n/estado: ver o estado dos serviços\n/encender <serviço>: ligar um serviço\n/apagar <serviço>: desligar um serviço (sempre peço confirmação)\n/ayuda: esta lista\n\nTambém pode me escrever uma pergunta sobre o WolfCore Dev e o Zen-Pas responde.',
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
    avisoNube:
      'O Zen-Pas usa um modelo na nuvem: o texto da sua pergunta sairá do seu computador para esse provedor. Deseja enviá-la? Aviso apenas desta vez.',
    preguntaRechazada: 'Só posso ajudar com o WolfCore Dev.',
    datosSensibles:
      'Sua mensagem parece conter uma chave ou um segredo, por isso não a enviei a nenhum modelo. Remova-o e escreva novamente.',
    errorPregunta: 'Não consegui responder agora. Tente novamente em instantes.',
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
    dictadoSoloNube:
      'O ditado do WolfCore Dev é local e não entende as notas de voz do Telegram. Para usá-las, escolha um provedor em IA › Voz.',
    notaLarga: 'A nota de voz é longa demais: no máximo {segundos} segundos.',
    audioVacio: 'Não entendi nada na nota de voz.',
    sinVision:
      'O modelo escolhido para o bot não aceita imagens. Escolha um com visão no WolfCore Dev.',
    fotoInvalida: 'Não consegui usar essa foto (é grande demais ou não é uma imagem).',
    preguntaFoto: 'O que esta imagem mostra e o que significa no WolfCore Dev?',
  },
  fr: {
    solicitudRecibida:
      'Demande reçue. Pour lier ce chat, ouvrez WolfCore Dev, allez dans Réglages › Alertes › Telegram et approuvez-le là.',
    vinculado: 'Chat lié. Écrivez /ayuda pour voir ce que je peux faire.',
    soloTexto: 'Je ne comprends que les messages texte.',
    ayuda:
      'Je peux faire ceci :\n/estado : voir l’état des services\n/encender <service> : démarrer un service\n/apagar <service> : arrêter un service (je demande toujours confirmation)\n/ayuda : cette liste\n\nVous pouvez aussi m’écrire une question sur WolfCore Dev et Zen-Pas y répond.',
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
    avisoNube:
      'Zen-Pas utilise un modèle dans le cloud : le texte de votre question quittera votre ordinateur vers ce fournisseur. Voulez-vous l’envoyer ? Je ne vous préviens que cette fois.',
    preguntaRechazada: 'Je ne peux aider que pour WolfCore Dev.',
    datosSensibles:
      'Votre message semble contenir une clé ou un secret, je ne l’ai donc envoyé à aucun modèle. Retirez-le et réécrivez-le.',
    errorPregunta: 'Je n’ai pas pu répondre maintenant. Réessayez dans un instant.',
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
    dictadoSoloNube:
      'La dictée de WolfCore Dev est locale et ne comprend pas les notes vocales Telegram. Pour les utiliser, choisissez un fournisseur dans IA › Voix.',
    notaLarga: 'La note vocale est trop longue : {segundos} secondes au maximum.',
    audioVacio: 'Je n’ai rien compris dans la note vocale.',
    sinVision:
      'Le modèle choisi pour le bot n’accepte pas les images. Choisissez-en un avec vision dans WolfCore Dev.',
    fotoInvalida:
      'Je n’ai pas pu utiliser cette photo (trop volumineuse ou ce n’est pas une image).',
    preguntaFoto: 'Que montre cette image et que signifie-t-elle dans WolfCore Dev ?',
  },
  de: {
    solicitudRecibida:
      'Anfrage erhalten. Um diesen Chat zu verknüpfen, öffnen Sie WolfCore Dev, gehen Sie zu Einstellungen › Hinweise › Telegram und geben Sie ihn dort frei.',
    vinculado: 'Chat verknüpft. Schreiben Sie /ayuda, um zu sehen, was ich kann.',
    soloTexto: 'Ich verstehe nur Textnachrichten.',
    ayuda:
      'Das kann ich:\n/estado: Status der Dienste anzeigen\n/encender <Dienst>: einen Dienst einschalten\n/apagar <Dienst>: einen Dienst ausschalten (ich frage immer nach)\n/ayuda: diese Liste\n\nSie können mir auch eine Frage zu WolfCore Dev schreiben; Zen-Pas antwortet.',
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
    avisoNube:
      'Zen-Pas nutzt ein Cloud-Modell: Der Text Ihrer Frage verlässt Ihren Computer in Richtung dieses Anbieters. Möchten Sie ihn senden? Ich weise nur dieses eine Mal darauf hin.',
    preguntaRechazada: 'Ich kann nur bei WolfCore Dev helfen.',
    datosSensibles:
      'Ihre Nachricht scheint einen Schlüssel oder ein Geheimnis zu enthalten, deshalb habe ich sie an kein Modell gesendet. Entfernen Sie es und schreiben Sie erneut.',
    errorPregunta: 'Ich konnte gerade nicht antworten. Versuchen Sie es gleich noch einmal.',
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
    dictadoSoloNube:
      'Das Diktat von WolfCore Dev ist lokal und versteht keine Telegram-Sprachnachrichten. Wählen Sie dafür einen Anbieter in KI › Stimme.',
    notaLarga: 'Die Sprachnachricht ist zu lang: höchstens {segundos} Sekunden.',
    audioVacio: 'Ich habe in der Sprachnachricht nichts verstanden.',
    sinVision:
      'Das für den Bot gewählte Modell akzeptiert keine Bilder. Wählen Sie in WolfCore Dev eines mit Bildverständnis.',
    fotoInvalida: 'Ich konnte dieses Foto nicht verwenden (zu groß oder kein Bild).',
    preguntaFoto: 'Was zeigt dieses Bild und was bedeutet es in WolfCore Dev?',
  },
  it: {
    solicitudRecibida:
      'Richiesta ricevuta. Per collegare questa chat, apra WolfCore Dev, vada in Impostazioni › Avvisi › Telegram e la approvi lì.',
    vinculado: 'Chat collegata. Scriva /ayuda per vedere cosa posso fare.',
    soloTexto: 'Capisco solo i messaggi di testo.',
    ayuda:
      'Posso fare questo:\n/estado: vedere lo stato dei servizi\n/encender <servizio>: accendere un servizio\n/apagar <servizio>: spegnere un servizio (chiedo sempre conferma)\n/ayuda: questo elenco\n\nPuò anche scrivermi una domanda su WolfCore Dev e risponde Zen-Pas.',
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
    avisoNube:
      'Zen-Pas usa un modello nel cloud: il testo della sua domanda uscirà dal suo computer verso quel fornitore. Vuole inviarla? La avviso solo questa volta.',
    preguntaRechazada: 'Posso aiutare solo con WolfCore Dev.',
    datosSensibles:
      'Il suo messaggio sembra contenere una chiave o un segreto, quindi non l’ho inviato a nessun modello. Lo tolga e riscriva.',
    errorPregunta: 'Non sono riuscito a rispondere ora. Riprovi tra un momento.',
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
    dictadoSoloNube:
      'La dettatura di WolfCore Dev è locale e non capisce i messaggi vocali di Telegram. Per usarli, scelga un fornitore in IA › Voce.',
    notaLarga: 'Il messaggio vocale è troppo lungo: al massimo {segundos} secondi.',
    audioVacio: 'Non ho capito nulla nel messaggio vocale.',
    sinVision:
      'Il modello scelto per il bot non accetta immagini. Ne scelga uno con visione in WolfCore Dev.',
    fotoInvalida: 'Non ho potuto usare questa foto (troppo grande o non è un’immagine).',
    preguntaFoto: 'Che cosa mostra questa immagine e che cosa significa in WolfCore Dev?',
  },
  ru: {
    solicitudRecibida:
      'Запрос получен. Чтобы привязать этот чат, откройте WolfCore Dev, перейдите в Настройки › Уведомления › Telegram и одобрите его там.',
    vinculado: 'Чат привязан. Напишите /ayuda, чтобы увидеть, что я умею.',
    soloTexto: 'Я понимаю только текстовые сообщения.',
    ayuda:
      'Я умею следующее:\n/estado: показать состояние служб\n/encender <служба>: включить службу\n/apagar <служба>: выключить службу (я всегда прошу подтверждения)\n/ayuda: этот список\n\nМожно также написать вопрос о WolfCore Dev, и ответит Zen-Pas.',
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
    avisoNube:
      'Zen-Pas использует облачную модель: текст вашего вопроса покинет компьютер и уйдёт этому провайдеру. Отправить? Предупреждаю только один раз.',
    preguntaRechazada: 'Я могу помогать только по WolfCore Dev.',
    datosSensibles:
      'Похоже, в вашем сообщении есть ключ или секрет, поэтому я не отправил его ни одной модели. Удалите его и напишите снова.',
    errorPregunta: 'Сейчас я не смог ответить. Повторите чуть позже.',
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
    dictadoSoloNube:
      'Диктовка WolfCore Dev работает локально и не понимает голосовые сообщения Telegram. Чтобы их использовать, выберите провайдера в ИИ › Голос.',
    notaLarga: 'Голосовое сообщение слишком длинное: не более {segundos} с.',
    audioVacio: 'Я ничего не разобрал в голосовом сообщении.',
    sinVision:
      'Модель, выбранная для бота, не принимает изображения. Выберите в WolfCore Dev модель со зрением.',
    fotoInvalida: 'Не удалось использовать это фото (слишком большое или не изображение).',
    preguntaFoto: 'Что показывает это изображение и что оно значит в WolfCore Dev?',
  },
  zh: {
    solicitudRecibida:
      '已收到请求。要绑定此聊天，请打开 WolfCore Dev，进入 设置 › 通知 › Telegram，并在那里批准。',
    vinculado: '聊天已绑定。发送 /ayuda 查看我能做什么。',
    soloTexto: '我只能理解文字消息。',
    ayuda:
      '我可以做这些：\n/estado：查看服务状态\n/encender <服务>：启动服务\n/apagar <服务>：停止服务（我总会先请您确认）\n/ayuda：显示此列表\n\n您也可以向我提问关于 WolfCore Dev 的问题，由 Zen-Pas 回答。',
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
    avisoNube:
      'Zen-Pas 使用云端模型：您的问题文字将离开您的电脑发送给该提供商。是否发送？我只提醒这一次。',
    preguntaRechazada: '我只能协助处理 WolfCore Dev 相关的问题。',
    datosSensibles:
      '您的消息似乎包含密钥或机密信息，因此我没有把它发送给任何模型。请删除后重新发送。',
    errorPregunta: '我现在无法回答。请稍后再试。',
    sinModelo: '没有可用的 AI 模型。请在 WolfCore Dev 中打开 AI 并进行配置。',
    ocupado: '我还在回答上一个问题。请稍等。',
    saludo: '您好！我是 Zen-Pas，WolfCore Dev 的助手。发送 /ayuda 查看我能做什么。',
    gracias: '不客气！',
    despedida: '回头见！',
    avisosOmitidos: '另有 {n} 条通知为避免刷屏而未发送。',
    escuchado: '🎤 我听到的是：「{texto}」',
    sinDictado: '我无法转写语音消息：请在 WolfCore Dev › AI › 语音 中设置听写。',
    dictadoSoloNube:
      'WolfCore Dev 的听写在本机运行，无法理解 Telegram 语音消息。如需使用，请在 AI › 语音 中选择提供商。',
    notaLarga: '语音消息太长：最多 {segundos} 秒。',
    audioVacio: '我没有听懂这条语音消息。',
    sinVision: '为机器人选择的模型不支持图片。请在 WolfCore Dev 中选择具备视觉能力的模型。',
    fotoInvalida: '无法使用这张照片（太大或不是图片）。',
    preguntaFoto: '这张图片显示了什么？它在 WolfCore Dev 中意味着什么？',
  },
  ja: {
    solicitudRecibida:
      'リクエストを受け取りました。このチャットを連携するには、WolfCore Dev を開き、設定 › 通知 › Telegram で承認してください。',
    vinculado: 'チャットを連携しました。/ayuda と送ると、できることが分かります。',
    soloTexto: 'テキストメッセージのみ理解できます。',
    ayuda:
      '次のことができます：\n/estado：サービスの状態を表示\n/encender <サービス>：サービスを起動\n/apagar <サービス>：サービスを停止（必ず確認します）\n/ayuda：この一覧\n\nWolfCore Dev についての質問を送ると、Zen-Pas が答えます。',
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
    avisoNube:
      'Zen-Pas はクラウドのモデルを使います。質問の文章はお使いのコンピューターからそのプロバイダーへ送信されます。送信しますか？お知らせは今回だけです。',
    preguntaRechazada: 'WolfCore Dev に関することのみお手伝いできます。',
    datosSensibles:
      'メッセージにキーや秘密情報が含まれているようなので、どのモデルにも送信しませんでした。削除してからもう一度送ってください。',
    errorPregunta: '今は答えられませんでした。しばらくしてからもう一度お試しください。',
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
    dictadoSoloNube:
      'WolfCore Dev の音声入力はローカル処理のため、Telegram のボイスメッセージを扱えません。使うには AI › 音声でプロバイダーを選んでください。',
    notaLarga: 'ボイスメッセージが長すぎます（最大 {segundos} 秒）。',
    audioVacio: 'ボイスメッセージから何も聞き取れませんでした。',
    sinVision:
      'ボット用に選んだモデルは画像を扱えません。WolfCore Dev でビジョン対応のモデルを選んでください。',
    fotoInvalida: 'この写真は使えませんでした（大きすぎるか、画像ではありません）。',
    preguntaFoto: 'この画像には何が写っていて、WolfCore Dev では何を意味しますか？',
  },
  ko: {
    solicitudRecibida:
      '요청을 받았습니다. 이 채팅을 연결하려면 WolfCore Dev를 열고 설정 › 알림 › Telegram에서 승인하십시오.',
    vinculado: '채팅이 연결되었습니다. /ayuda 를 입력하면 제가 할 수 있는 일을 볼 수 있습니다.',
    soloTexto: '텍스트 메시지만 이해합니다.',
    ayuda:
      '다음을 할 수 있습니다:\n/estado: 서비스 상태 보기\n/encender <서비스>: 서비스 켜기\n/apagar <서비스>: 서비스 끄기(항상 확인을 요청합니다)\n/ayuda: 이 목록\n\nWolfCore Dev에 대한 질문을 보내면 Zen-Pas가 답합니다.',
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
    avisoNube:
      'Zen-Pas는 클라우드 모델을 사용합니다. 질문 내용이 이 컴퓨터에서 해당 제공업체로 전송됩니다. 보내시겠습니까? 안내는 이번 한 번만 드립니다.',
    preguntaRechazada: 'WolfCore Dev에 관한 것만 도와드릴 수 있습니다.',
    datosSensibles:
      '메시지에 키나 비밀 정보가 포함된 것 같아 어떤 모델에도 보내지 않았습니다. 삭제한 뒤 다시 보내십시오.',
    errorPregunta: '지금은 답변할 수 없습니다. 잠시 후 다시 시도하십시오.',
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
    dictadoSoloNube:
      'WolfCore Dev의 받아쓰기는 로컬에서 동작하여 Telegram 음성 메시지를 이해하지 못합니다. 사용하려면 AI › 음성에서 공급자를 선택하십시오.',
    notaLarga: '음성 메시지가 너무 깁니다(최대 {segundos}초).',
    audioVacio: '음성 메시지에서 아무것도 알아듣지 못했습니다.',
    sinVision:
      '봇에 선택한 모델은 이미지를 받지 않습니다. WolfCore Dev에서 비전 모델을 선택하십시오.',
    fotoInvalida: '이 사진은 사용할 수 없습니다(너무 크거나 이미지가 아님).',
    preguntaFoto: '이 이미지는 무엇을 보여 주며 WolfCore Dev에서 무엇을 의미합니까?',
  },
  hi: {
    solicitudRecibida:
      'अनुरोध मिल गया। इस चैट को जोड़ने के लिए WolfCore Dev खोलें, सेटिंग › सूचनाएँ › Telegram में जाएँ और वहाँ स्वीकृत करें।',
    vinculado: 'चैट जुड़ गई। मैं क्या कर सकता हूँ, यह देखने के लिए /ayuda लिखें।',
    soloTexto: 'मैं केवल टेक्स्ट संदेश समझता हूँ।',
    ayuda:
      'मैं ये कर सकता हूँ:\n/estado: सेवाओं की स्थिति देखें\n/encender <सेवा>: कोई सेवा चालू करें\n/apagar <सेवा>: कोई सेवा बंद करें (मैं हमेशा पुष्टि माँगता हूँ)\n/ayuda: यह सूची\n\nआप WolfCore Dev के बारे में प्रश्न भी लिख सकते हैं, Zen-Pas उत्तर देगा।',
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
    avisoNube:
      'Zen-Pas क्लाउड मॉडल का उपयोग करता है: आपके प्रश्न का पाठ आपके कंप्यूटर से उस प्रदाता को जाएगा। क्या भेजें? मैं केवल इस बार बताऊँगा।',
    preguntaRechazada: 'मैं केवल WolfCore Dev में मदद कर सकता हूँ।',
    datosSensibles:
      'आपके संदेश में कोई कुंजी या गोपनीय जानकारी लगती है, इसलिए मैंने उसे किसी मॉडल को नहीं भेजा। उसे हटाकर फिर से लिखें।',
    errorPregunta: 'अभी मैं उत्तर नहीं दे सका। थोड़ी देर में फिर प्रयास करें।',
    sinModelo: 'कोई AI मॉडल उपलब्ध नहीं है। WolfCore Dev में AI खोलकर एक सेट करें।',
    ocupado: 'मैं अभी पिछले प्रश्न का उत्तर दे रहा हूँ। कृपया थोड़ा रुकें।',
    saludo: 'नमस्ते! मैं Zen-Pas हूँ, WolfCore Dev का सहायक। मैं क्या कर सकता हूँ, यह देखने के लिए /ayuda लिखें।',
    gracias: 'आपका स्वागत है!',
    despedida: 'फिर मिलेंगे!',
    avisosOmitidos: 'चैट को भरने से बचाने के लिए {n} और सूचनाएँ नहीं भेजी गईं।',
    escuchado: '🎤 मैंने समझा: «{texto}»',
    sinDictado: 'मैं वॉइस संदेशों को लिखित रूप नहीं दे सकता: WolfCore Dev › AI › आवाज़ में बोलकर लिखना सेट करें।',
    dictadoSoloNube:
      'WolfCore Dev का बोलकर लिखना स्थानीय है और Telegram के वॉइस संदेश नहीं समझता। उनके लिए AI › आवाज़ में प्रदाता चुनें।',
    notaLarga: 'वॉइस संदेश बहुत लंबा है: अधिकतम {segundos} सेकंड।',
    audioVacio: 'वॉइस संदेश में मुझे कुछ समझ नहीं आया।',
    sinVision: 'बॉट के लिए चुना गया मॉडल छवियाँ स्वीकार नहीं करता। WolfCore Dev में दृष्टि वाला मॉडल चुनें।',
    fotoInvalida: 'मैं वह फ़ोटो इस्तेमाल नहीं कर सका (बहुत बड़ी है या छवि नहीं है)।',
    preguntaFoto: 'यह छवि क्या दिखाती है और WolfCore Dev में इसका क्या अर्थ है?',
  },
  tr: {
    solicitudRecibida:
      'İstek alındı. Bu sohbeti bağlamak için WolfCore Dev’i açın, Ayarlar › Bildirimler › Telegram bölümüne gidin ve orada onaylayın.',
    vinculado: 'Sohbet bağlandı. Neler yapabildiğimi görmek için /ayuda yazın.',
    soloTexto: 'Yalnızca metin iletilerini anlıyorum.',
    ayuda:
      'Şunları yapabilirim:\n/estado: hizmetlerin durumunu gör\n/encender <hizmet>: bir hizmeti aç\n/apagar <hizmet>: bir hizmeti kapat (her zaman onay isterim)\n/ayuda: bu liste\n\nBana WolfCore Dev hakkında bir soru da yazabilirsiniz, Zen-Pas yanıtlar.',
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
    avisoNube:
      'Zen-Pas bulut tabanlı bir model kullanıyor: sorunuzun metni bilgisayarınızdan o sağlayıcıya gönderilecek. Göndermek ister misiniz? Bunu yalnızca bu kez hatırlatıyorum.',
    preguntaRechazada: 'Yalnızca WolfCore Dev konusunda yardımcı olabilirim.',
    datosSensibles:
      'Mesajınız bir anahtar veya gizli bilgi içeriyor gibi görünüyor, bu yüzden hiçbir modele göndermedim. Onu çıkarıp yeniden yazın.',
    errorPregunta: 'Şu anda yanıt veremedim. Biraz sonra tekrar deneyin.',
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
    dictadoSoloNube:
      'WolfCore Dev’in diktesi yereldir ve Telegram sesli mesajlarını anlamaz. Kullanmak için Yapay Zekâ › Ses’te bir sağlayıcı seçin.',
    notaLarga: 'Sesli mesaj çok uzun: en fazla {segundos} saniye.',
    audioVacio: 'Sesli mesajda hiçbir şey anlayamadım.',
    sinVision:
      'Bot için seçilen model görsel kabul etmiyor. WolfCore Dev’de görme yeteneği olan bir model seçin.',
    fotoInvalida: 'Bu fotoğrafı kullanamadım (çok büyük ya da görsel değil).',
    preguntaFoto: 'Bu görsel neyi gösteriyor ve WolfCore Dev’de ne anlama geliyor?',
  },
  id: {
    solicitudRecibida:
      'Permintaan diterima. Untuk menautkan obrolan ini, buka WolfCore Dev, masuk ke Pengaturan › Pemberitahuan › Telegram, lalu setujui di sana.',
    vinculado: 'Obrolan tertaut. Ketik /ayuda untuk melihat apa yang bisa saya lakukan.',
    soloTexto: 'Saya hanya mengerti pesan teks.',
    ayuda:
      'Saya bisa melakukan ini:\n/estado: lihat status layanan\n/encender <layanan>: menyalakan layanan\n/apagar <layanan>: mematikan layanan (saya selalu meminta konfirmasi)\n/ayuda: daftar ini\n\nAnda juga bisa menulis pertanyaan tentang WolfCore Dev dan Zen-Pas akan menjawab.',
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
    avisoNube:
      'Zen-Pas memakai model di cloud: teks pertanyaan Anda akan keluar dari komputer ke penyedia itu. Kirim? Saya hanya memberi tahu sekali ini.',
    preguntaRechazada: 'Saya hanya bisa membantu seputar WolfCore Dev.',
    datosSensibles:
      'Pesan Anda tampaknya berisi kunci atau rahasia, jadi tidak saya kirim ke model mana pun. Hapus lalu tulis ulang.',
    errorPregunta: 'Saya tidak bisa menjawab sekarang. Coba lagi sebentar lagi.',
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
    dictadoSoloNube:
      'Dikte WolfCore Dev bersifat lokal dan tidak memahami pesan suara Telegram. Untuk memakainya, pilih penyedia di AI › Suara.',
    notaLarga: 'Pesan suara terlalu panjang: paling lama {segundos} detik.',
    audioVacio: 'Saya tidak memahami apa pun dari pesan suara.',
    sinVision:
      'Model yang dipilih untuk bot tidak menerima gambar. Pilih model dengan penglihatan di WolfCore Dev.',
    fotoInvalida: 'Saya tidak bisa memakai foto itu (terlalu besar atau bukan gambar).',
    preguntaFoto: 'Apa yang ditunjukkan gambar ini dan apa artinya di WolfCore Dev?',
  },
  pl: {
    solicitudRecibida:
      'Prośba otrzymana. Aby połączyć ten czat, proszę otworzyć WolfCore Dev, przejść do Ustawienia › Powiadomienia › Telegram i zatwierdzić go tam.',
    vinculado: 'Czat połączony. Proszę napisać /ayuda, aby zobaczyć, co potrafię.',
    soloTexto: 'Rozumiem tylko wiadomości tekstowe.',
    ayuda:
      'Potrafię to:\n/estado: pokaż stan usług\n/encender <usługa>: włącz usługę\n/apagar <usługa>: wyłącz usługę (zawsze proszę o potwierdzenie)\n/ayuda: ta lista\n\nMożna też napisać pytanie o WolfCore Dev, a odpowie Zen-Pas.',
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
    avisoNube:
      'Zen-Pas używa modelu w chmurze: tekst pytania opuści komputer i trafi do tego dostawcy. Czy wysłać? Uprzedzam tylko ten jeden raz.',
    preguntaRechazada: 'Mogę pomagać tylko w sprawach WolfCore Dev.',
    datosSensibles:
      'Wiadomość wygląda na zawierającą klucz lub sekret, więc nie wysłałem jej do żadnego modelu. Proszę go usunąć i napisać ponownie.',
    errorPregunta: 'Nie mogłem teraz odpowiedzieć. Proszę spróbować za chwilę.',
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
    dictadoSoloNube:
      'Dyktowanie w WolfCore Dev działa lokalnie i nie rozumie wiadomości głosowych Telegram. Aby ich używać, wybierz dostawcę w AI › Głos.',
    notaLarga: 'Wiadomość głosowa jest za długa: maksymalnie {segundos} s.',
    audioVacio: 'Nic nie zrozumiałem w wiadomości głosowej.',
    sinVision:
      'Model wybrany dla bota nie przyjmuje obrazów. Wybierz w WolfCore Dev model z rozpoznawaniem obrazu.',
    fotoInvalida: 'Nie mogłem użyć tego zdjęcia (jest za duże albo nie jest obrazem).',
    preguntaFoto: 'Co przedstawia ten obraz i co oznacza w WolfCore Dev?',
  },
  nl: {
    solicitudRecibida:
      'Verzoek ontvangen. Om deze chat te koppelen, open WolfCore Dev, ga naar Instellingen › Meldingen › Telegram en keur hem daar goed.',
    vinculado: 'Chat gekoppeld. Typ /ayuda om te zien wat ik kan doen.',
    soloTexto: 'Ik begrijp alleen tekstberichten.',
    ayuda:
      'Dit kan ik:\n/estado: de status van de services bekijken\n/encender <service>: een service aanzetten\n/apagar <service>: een service uitzetten (ik vraag altijd bevestiging)\n/ayuda: deze lijst\n\nJe kunt me ook een vraag over WolfCore Dev schrijven; Zen-Pas beantwoordt die.',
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
    avisoNube:
      'Zen-Pas gebruikt een cloudmodel: de tekst van je vraag verlaat je computer richting die aanbieder. Wil je hem versturen? Ik waarschuw alleen deze ene keer.',
    preguntaRechazada: 'Ik kan alleen helpen met WolfCore Dev.',
    datosSensibles:
      'Je bericht lijkt een sleutel of geheim te bevatten, dus ik heb het naar geen enkel model gestuurd. Haal het weg en schrijf opnieuw.',
    errorPregunta: 'Ik kon nu niet antwoorden. Probeer het zo opnieuw.',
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
    dictadoSoloNube:
      'Dicteren in WolfCore Dev is lokaal en begrijpt geen Telegram-spraakberichten. Kies daarvoor een aanbieder in AI › Spraak.',
    notaLarga: 'Het spraakbericht is te lang: hoogstens {segundos} seconden.',
    audioVacio: 'Ik heb niets verstaan in het spraakbericht.',
    sinVision:
      'Het model dat voor de bot is gekozen accepteert geen afbeeldingen. Kies er een met beeldherkenning in WolfCore Dev.',
    fotoInvalida: 'Ik kon die foto niet gebruiken (te groot of geen afbeelding).',
    preguntaFoto: 'Wat toont deze afbeelding en wat betekent het in WolfCore Dev?',
  },
  uk: {
    solicitudRecibida:
      'Запит отримано. Щоб прив’язати цей чат, відкрийте WolfCore Dev, перейдіть у Налаштування › Сповіщення › Telegram і схваліть його там.',
    vinculado: 'Чат прив’язано. Напишіть /ayuda, щоб побачити, що я вмію.',
    soloTexto: 'Я розумію лише текстові повідомлення.',
    ayuda:
      'Я вмію таке:\n/estado: показати стан служб\n/encender <служба>: увімкнути службу\n/apagar <служба>: вимкнути службу (я завжди прошу підтвердження)\n/ayuda: цей список\n\nМожна також написати запитання про WolfCore Dev, і відповість Zen-Pas.',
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
    avisoNube:
      'Zen-Pas використовує хмарну модель: текст вашого запитання залишить комп’ютер і піде цьому провайдеру. Надіслати? Попереджаю лише цього разу.',
    preguntaRechazada: 'Я можу допомагати лише щодо WolfCore Dev.',
    datosSensibles:
      'Схоже, у вашому повідомленні є ключ або секрет, тому я не надіслав його жодній моделі. Приберіть його й напишіть знову.',
    errorPregunta: 'Зараз я не зміг відповісти. Спробуйте трохи пізніше.',
    sinModelo: 'Немає доступної моделі ШІ. У WolfCore Dev відкрийте розділ ШІ та налаштуйте її.',
    ocupado: 'Я ще відповідаю на попереднє запитання. Зачекайте трохи.',
    saludo: 'Вітаю! Я Zen-Pas, помічник WolfCore Dev. Напишіть /ayuda, щоб побачити, що я вмію.',
    gracias: 'Будь ласка!',
    despedida: 'До зустрічі!',
    avisosOmitidos: 'Ще {n} сповіщень не надіслано, щоб не засмічувати чат.',
    escuchado: '🎤 Я зрозумів: «{texto}»',
    sinDictado:
      'Я не можу розпізнавати голосові повідомлення: налаштуйте диктування у WolfCore Dev › ШІ › Голос.',
    dictadoSoloNube:
      'Диктування WolfCore Dev працює локально й не розуміє голосових повідомлень Telegram. Щоб їх використовувати, виберіть провайдера в ШІ › Голос.',
    notaLarga: 'Голосове повідомлення задовге: щонайбільше {segundos} с.',
    audioVacio: 'Я нічого не розібрав у голосовому повідомленні.',
    sinVision:
      'Модель, вибрана для бота, не приймає зображення. Виберіть у WolfCore Dev модель із зором.',
    fotoInvalida: 'Не вдалося використати це фото (завелике або не зображення).',
    preguntaFoto: 'Що показує це зображення і що воно означає у WolfCore Dev?',
  },
};

/** Los textos del bot en el idioma de la interfaz (el inglés si aún no hay idioma elegido). */
export function textosTelegram(idioma: IdiomaUi | null): TextosTelegram {
  return (idioma ? TEXTOS[idioma] : undefined) ?? TEXTOS.en;
}

export const IDIOMAS_TEXTOS_TELEGRAM = Object.keys(TEXTOS) as IdiomaUi[];

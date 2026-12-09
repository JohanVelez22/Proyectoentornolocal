/**
 * Textos de la pantalla Telegram (P9a), en español (forma de referencia). Cada idioma tiene su
 * archivo hermano con la misma forma; el diccionario principal de cada idioma lo incorpora en
 * `telegramPantalla`. Lo de la conexión (token, chat, avisos) reutiliza `ajustes.telegram`.
 */
export const telegramPantallaEs = {
  descripcion:
    'Su bot de Telegram: conexión, conversación, modelo que responde, eventos, órdenes permitidas y PIN de seguridad.',
  etiquetaPestanas: 'Secciones de Telegram',
  pestanas: {
    conexion: 'Conexión',
    conversacion: 'Conversación',
    modelo: 'Modelo',
    eventos: 'Eventos',
    comandos: 'Comandos y permisos',
    seguridad: 'Seguridad (PIN)',
  },
  tarjetaAjustes: {
    texto:
      'Telegram tiene su propia pantalla: conexión, conversación, modelo que responde y eventos.',
    abrir: 'Abrir Telegram',
  },
  modelo: {
    titulo: 'Modelo que responde',
    ayuda:
      'El texto libre del chat lo responde Zen-Pas con el modelo que elija aquí: uno de este equipo o cualquier proveedor configurado en IA.',
    responde: 'Responde: {modelo}',
    sinModelo:
      'Ahora mismo no hay un modelo disponible: el bot avisará en el chat de que no puede contestar.',
    nube: 'Los mensajes del chat de Telegram se enviarán a {proveedor}.',
    nubeAyuda:
      'El bot se lo avisará en el chat la primera vez y esperará su «Sí». La guardia de secretos sigue activa: un mensaje con claves no sale.',
    ultima: 'Última respuesta: {modelo}, {segundos} s.',
    lentaTitulo: 'El modelo local tarda en responder',
    lenta:
      'La última respuesta tardó {segundos} s. Pruebe un modelo local más liviano o uno en la nube (en ese caso el texto del chat saldrá de su equipo).',
    irIa: 'Ver modelos en IA',
    escribiendo: 'Mientras el modelo piensa, el chat muestra «escribiendo…».',
  },
  conversacion: {
    titulo: 'Conversación',
    ayuda:
      'Lo recibido y enviado del chat vinculado, sin el token ni claves. Se guarda solo en este equipo.',
    verComoChat: 'Ver como chat',
    mensajeRecibido: 'Mensaje recibido a las {hora}',
    mensajeEnviado: 'Mensaje enviado a las {hora}',
    sistema: 'Sistema',
  },
  eventos: {
    titulo: 'Eventos',
    ayuda:
      'Cada mensaje, comando y respuesta del bot, con su id, el chat, el resultado y lo que tardó. Nunca incluye el token ni claves.',
    tope: 'Se guardan los últimos {n} eventos.',
    vacio: 'Todavía no hay eventos.',
    columnas: {
      id: 'Id',
      hora: 'Hora',
      chat: 'Chat',
      usuario: 'Usuario',
      tipo: 'Tipo',
      resumen: 'Resumen',
      resultado: 'Resultado',
      duracion: 'Duración',
    },
    tipos: {
      mensaje: 'Mensaje',
      comando: 'Comando',
      respuesta: 'Respuesta',
      pin: 'PIN',
      seguridad: 'Seguridad',
    },
    resultados: {
      ok: 'Correcto',
      error: 'Error',
      ignorado: 'Ignorado',
      limitado: 'Límite',
      pendiente: 'En curso',
    },
    pin: {
      correcto: 'PIN correcto',
      incorrecto: 'PIN incorrecto',
    },
    exportar: 'Exportar CSV',
    exportado: 'CSV guardado.',
    verEnRegistros: 'Ver en Registros',
    borrar: 'Borrar eventos',
    borrarTitulo: '¿Borrar los eventos de Telegram?',
    borrarTexto: 'Se borra la lista de eventos de este equipo. No cambia nada en Telegram.',
    errorExportar: 'No se pudo exportar el CSV',
  },
  conexionPin: {
    texto:
      'Las acciones desde el chat (encender, apagar, reiniciar o detener) vienen apagadas y siempre piden un PIN que se crea aquí, en la app.',
    comandos: 'Comandos y permisos',
    seguridad: 'Seguridad (PIN)',
  },
  indicador: {
    bloqueado: 'Telegram: acciones remotas bloqueadas',
    notificacionTitulo: 'Acciones remotas de Telegram bloqueadas',
    notificacion:
      'Hubo 5 PIN incorrectos. Las acciones desde el chat quedan bloqueadas hasta las {hora}. Se avisó también en Telegram.',
  },
  comandos: {
    titulo: 'Comandos y permisos',
    ayuda:
      'El bot solo acepta esta lista cerrada de órdenes. Nunca ejecuta comandos libres: el texto libre lo responde Zen-Pas, que no puede cambiar nada.',
    consultasTitulo: 'Consultas (sin PIN)',
    accionesTitulo: 'Acciones (piden el PIN)',
    accionesAyuda:
      'Cambian algo en este equipo. Vienen apagadas: active solo las que necesite. Cada una pide su PIN y solo acepta servicios o procesos que existen.',
    sinPin: 'Para activar acciones, primero cree un PIN.',
    irSeguridad: 'Ir a Seguridad (PIN)',
    limite:
      'Como mucho {n} acciones por minuto. Cada orden y su resultado del PIN quedan en Eventos.',
    errorGuardar: 'No se pudieron guardar los permisos',
    consultas: {
      estado: 'Estado de los servicios',
      servicios: 'Servicios y procesos con su id',
      disco: 'Espacio libre del disco',
      eventos: 'Últimos eventos del bot',
      ayuda: 'Lista de órdenes',
      recuperar_pin: 'Envía un código a su correo de recuperación (nunca al chat)',
    },
    acciones: {
      encender: 'Encender un servicio',
      apagar: 'Apagar un servicio',
      reiniciar: 'Reiniciar un servicio',
      detener_proceso: 'Detener un proceso de proyecto',
    },
  },
  seguridad: {
    pinTitulo: 'PIN de las acciones remotas',
    pinAyuda:
      'Las acciones desde Telegram piden este PIN. Se crea y se cambia solo aquí, nunca desde el chat. Se guarda solo una huella cifrada (scrypt): nadie puede leerlo.',
    sinPin: 'Todavía no hay PIN: las acciones remotas no se pueden usar.',
    conPin: 'PIN creado. Le quedan {n} intentos antes del bloqueo.',
    pinNuevo: 'PIN nuevo',
    pinRepetir: 'Repita el PIN',
    pinActual: 'PIN actual',
    pinFormato: 'De 6 a 12 dígitos.',
    pinCorto: 'Se recomiendan 8 dígitos o más: un PIN corto es más fácil de adivinar.',
    noCoinciden: 'Los PIN no coinciden.',
    crear: 'Crear PIN',
    cambiar: 'Cambiar PIN',
    quitar: 'Quitar PIN',
    quitarTitulo: '¿Quitar el PIN?',
    quitarTexto: 'Las acciones remotas se apagarán. Escriba el PIN actual para confirmar.',
    creado: 'PIN creado.',
    cambiado: 'PIN cambiado.',
    quitado: 'PIN quitado. Las acciones remotas quedaron apagadas.',
    error: 'No se pudo completar la acción con el PIN',
    bloqueoTitulo: 'Acciones remotas bloqueadas',
    bloqueo:
      'Hubo 5 PIN incorrectos. Las acciones desde el chat quedan bloqueadas hasta las {hora}. El próximo bloqueo durará más.',
    comoFunciona:
      'Tras 5 PIN incorrectos las acciones se bloquean {minutos} min (y el doble cada vez). El mensaje con el PIN se borra del chat en cuanto llega.',
    olvidoTitulo: '¿Olvidó el PIN?',
    olvidoAyuda: 'Solo se puede restablecer aquí, en este equipo. Se avisará en Telegram.',
    olvidoConCorreo: 'Se enviará un código a {correo}. Escríbalo aquí junto al PIN nuevo.',
    olvidoSinCorreo:
      'No hay correo de recuperación: al confirmar, el PIN nuevo reemplaza al anterior.',
    enviarCodigo: 'Enviar código',
    codigo: 'Código del correo',
    restablecer: 'Restablecer PIN',
    restablecerTitulo: '¿Restablecer el PIN?',
    restablecerTexto:
      'El PIN anterior dejará de valer, se quitará el bloqueo y se avisará en Telegram.',
    restablecido: 'PIN restablecido.',
    codigoEnviado: 'Código enviado. Revise su correo: vale 10 minutos.',
    correoTitulo: 'Correo de recuperación (opcional)',
    correoAyuda:
      'Si olvida el PIN, aquí llega el código para restablecerlo. Se envía con un proveedor SMTP de Correo, por una conexión cifrada (TLS); su clave sigue cifrada en este equipo.',
    correoVinculado: 'Vinculado: {correo} (con {proveedor}).',
    sinProveedores: 'Primero configure un proveedor de correo con su clave en Correo.',
    irCorreo: 'Abrir Correo',
    direccion: 'Dirección de correo',
    proveedor: 'Proveedor SMTP',
    enviarVerificacion: 'Enviar código de verificación',
    verificar: 'Verificar',
    vincularTitulo: '¿Enviar un código a {correo}?',
    vincularTexto: 'Se enviará un correo real con {proveedor}. Como mucho 3 códigos por hora.',
    vinculado: 'Correo de recuperación vinculado.',
    cambiarCorreo: 'Cambiar correo',
    quitarCorreo: 'Quitar correo',
    quitarCorreoTitulo: '¿Quitar el correo de recuperación?',
    quitarCorreoTexto: 'Si olvida el PIN, podrá restablecerlo aquí sin código.',
    restantes: 'Puede pedir {n} códigos más en esta hora.',
    autorizarAyuda:
      'Para cambiar o quitar el correo, escriba su PIN actual o el código que se enviará a {correo}.',
    enviarCodigoActual: 'Enviar código a mi correo actual',
    codigoActual: 'Código del correo actual',
    cancelar: 'Cancelar',
  },
  q9: {
    pasos: {
      titulo: 'Puesta en marcha',
      hecho: 'Hecho',
      pendiente: 'Pendiente',
      token: 'Pegue el token del bot',
      tokenSiguiente: 'Pídalo a @BotFather con /newbot y péguelo abajo.',
      encender: 'Encienda el bot',
      encenderSiguiente: 'Active «{interruptor}» y espere a que el estado diga «{conectado}».',
      start: 'Escriba /start a {bot}',
      startSiguiente: 'Abra el chat del bot en Telegram y envíe /start.',
      confirmar: 'Confirme el chat en la app',
      confirmarSiguiente: 'Pulse «{aprobar}» en la solicitud que aparece más abajo.',
      listo: 'Todo listo: el bot solo responde a su chat.',
      abrirTelegram: 'Abrir en Telegram',
      copiarStart: 'Copiar /start',
      copiado: '/start copiado',
      suBot: 'su bot',
    },
    ignorado: 'Llegó un mensaje de {usuario} que no es /start: escriba /start.',
    webhook: {
      titulo: 'Este bot tiene un webhook activo',
      texto:
        'Telegram entrega los mensajes de este bot a otra dirección, así que WolfCore Dev no puede leerlos. Si el bot es solo para WolfCore Dev, quite el webhook.',
      quitar: 'Quitar el webhook',
      confirmarTitulo: '¿Quitar el webhook?',
      confirmarTexto:
        'El programa o servicio que usaba ese webhook dejará de recibir los mensajes de este bot. Los mensajes pendientes no se borran.',
      quitado: 'Webhook quitado: el bot vuelve a escuchar.',
    },
    comprobarToken: 'Comprobar token',
    enviarPrueba: 'Enviar mensaje de prueba',
    pruebaEnviada: 'Mensaje de prueba enviado a su chat.',
    pruebaSinChat: 'Vincule un chat para enviar un mensaje de prueba.',
    nube: {
      ayuda:
        'Por seguridad, el permiso para que los mensajes del chat salgan a la nube solo se da aquí, nunca desde Telegram. La guardia de secretos sigue activa.',
      permitir: 'Permitir que salgan',
      retirar: 'Retirar el permiso',
      confirmarTitulo: '¿Enviar los mensajes del chat a {proveedor}?',
      confirmarTexto:
        'Lo que escriba o dicte en Telegram saldrá de su equipo hacia ese proveedor. Puede retirar el permiso cuando quiera.',
      pendiente: 'Hasta que lo permita, el bot contesta en el chat que esto se acepta en la app.',
    },
    voz: {
      titulo: 'Responder con voz',
      ayuda:
        'Además del texto, el bot puede enviar la respuesta como nota de voz, creada en este equipo con la voz natural elegida en IA › Voz.',
      modos: {
        nunca: 'Nunca',
        voz: 'Cuando le hablen con audio',
        siempre: 'Siempre',
      },
      usa: 'Voz: {voz}',
      sinNeuronal:
        'La voz de lectura elegida en IA › Voz no es una voz natural: el bot responde solo con texto.',
      irVoz: 'Elegir voz en IA › Voz',
    },
    chat: {
      hoy: 'Hoy',
      ayer: 'Ayer',
      entregado: 'Entregado',
      notaVoz: 'Nota de voz',
      transcripcion: 'Transcripción',
      sinAudio: 'El audio no se guarda: solo su transcripción.',
      respuestaVoz: 'Respuesta con voz',
      avatar: 'Zen-Pas',
    },
    eventos: {
      copiarId: 'Copiar id',
      idCopiado: 'Id copiado',
    },
  },
};

export type TextosTelegramPantalla = typeof telegramPantallaEs;

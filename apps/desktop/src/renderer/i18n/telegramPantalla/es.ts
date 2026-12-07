/**
 * Textos de la pantalla Telegram (P9a), en español (forma de referencia). Cada idioma tiene su
 * archivo hermano con la misma forma; el diccionario principal de cada idioma lo incorpora en
 * `telegramPantalla`. Lo de la conexión (token, chat, avisos) reutiliza `ajustes.telegram`.
 */
export const telegramPantallaEs = {
  descripcion:
    'Su bot de Telegram: conexión, conversación, modelo que responde y eventos. Esta parte solo contesta preguntas: no ejecuta acciones desde el chat.',
  etiquetaPestanas: 'Secciones de Telegram',
  pestanas: {
    conexion: 'Conexión',
    conversacion: 'Conversación',
    modelo: 'Modelo',
    eventos: 'Eventos',
  },
  proximamente: 'Próximamente',
  proximos: {
    comandos: 'Comandos y permisos',
    comandosAyuda: 'Elegir qué órdenes acepta el bot y quién puede usarlas.',
    seguridad: 'Seguridad (PIN)',
    seguridadAyuda: 'Pedir un PIN antes de cualquier acción desde el chat.',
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
    tipos: { mensaje: 'Mensaje', comando: 'Comando', respuesta: 'Respuesta' },
    resultados: {
      ok: 'Correcto',
      error: 'Error',
      ignorado: 'Ignorado',
      limitado: 'Límite',
      pendiente: 'En curso',
    },
    exportar: 'Exportar CSV',
    exportado: 'CSV guardado.',
    verEnRegistros: 'Ver en Registros',
    borrar: 'Borrar eventos',
    borrarTitulo: '¿Borrar los eventos de Telegram?',
    borrarTexto: 'Se borra la lista de eventos de este equipo. No cambia nada en Telegram.',
    errorExportar: 'No se pudo exportar el CSV',
  },
};

export type TextosTelegramPantalla = typeof telegramPantallaEs;

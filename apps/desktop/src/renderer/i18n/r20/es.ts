/** Textos del 20 de diciembre: WhatsApp en los dos sentidos, recuperar el PIN, salir y entorno aislado. */
export const r20Es = {
  pin: {
    recTitulo: 'Código de recuperación',
    recTexto:
      'Guárdelo fuera de este equipo: en papel o en su gestor de contraseñas. Se muestra una sola vez y sirve para crear un PIN nuevo si olvida el actual.',
    recGuardado: 'Ya lo guardé',
    recHay: 'Tiene un código de recuperación guardado.',
    recFalta: 'Todavía no tiene un código de recuperación.',
    recCrear: 'Crear código nuevo',
    recCrearTexto: 'El código anterior deja de valer. Escriba su PIN actual.',
    olvidoAyuda:
      'Se restablece solo en este equipo y con una prueba de que es usted. Se avisará en sus chats.',
    como: 'Cómo demostrar que es usted',
    porCodigo: 'Código de recuperación',
    porCorreo: 'Código al correo',
    porEspera: 'Esperar 24 horas',
    esperaTexto:
      'Si no tiene el código ni el correo, pida una espera de 24 horas. Se avisa en sus chats y desde ellos se puede cancelar con /cancelar_espera, por si la pidió otra persona. Al terminar podrá crear un PIN nuevo; las acciones remotas quedarán apagadas.',
    esperaPedir: 'Empezar la espera',
    esperaCancelar: 'Cancelar la espera',
    esperaHasta: 'Podrá crear un PIN nuevo a partir del {fecha}.',
    esperaLista: 'La espera terminó: ya puede crear un PIN nuevo.',
    correoPin: 'Escriba su PIN actual para vincular el correo.',
    correoCuales:
      'El código puede llegar a cualquier correo, también de Outlook o Hotmail. Para enviarlo sirve Gmail con una contraseña de aplicación; Microsoft ya no permite enviar con contraseña desde Outlook ni Hotmail.',
    quitarCorreoTexto:
      'Si olvida el PIN, solo podrá restablecerlo con el código de recuperación o esperando 24 horas.',
    sinProveedorGuia:
      'Para enviarle el código, la app necesita una cuenta que envíe correos. Lo más fácil es su Gmail: se configura en un minuto. El código puede llegar a cualquier correo, también de Outlook o Hotmail.',
    configurarGmail: 'Configurar con Gmail',
  },
  gmail: {
    titulo: 'Cómo enviar con su Gmail',
    paso1: 'Active la verificación en dos pasos de su cuenta de Google, si aún no la tiene.',
    paso2:
      'Cree una contraseña de aplicación (16 letras). No es la clave de su cuenta y la puede borrar cuando quiera.',
    paso3:
      'Escriba abajo su dirección de Gmail como usuario y pegue esa contraseña de aplicación. El remitente se rellena solo.',
    boton: 'Crear contraseña de aplicación',
  },
  comandos: {
    proyectos: 'Sus proyectos y si están encendidos',
    cancelar_espera: 'Detiene una espera de 24 horas para restablecer el PIN',
    git: 'Rama, cambios sin guardar y últimos commits',
    captura: 'Una foto de la pantalla de este equipo',
    tunel: 'Abrir o cerrar el enlace público de un proyecto',
    compartidas: 'Estas órdenes, los permisos y el PIN valen también para WhatsApp.',
  },
  wa: {
    resumen:
      'Reciba avisos y converse con su equipo desde WhatsApp. Hay dos vías: WAHA, que se vincula con un código QR, y la oficial de Meta.',
    titulo: 'Conversar por WhatsApp',
    texto:
      'Pida lo mismo que por Telegram: estado de los servicios, proyectos, capturas, enlaces públicos, cambios de Git y preguntas a Zen-Pas, también con notas de voz. Usa el mismo PIN y los mismos permisos.',
    permisos: 'Permisos y PIN',
    via: 'Cómo conectarse',
    viaWaha: 'Código QR (WAHA)',
    viaMeta: 'Oficial de Meta',
    wahaTexto:
      'Gratis y sin cuenta de Meta. WAHA, de código abierto, funciona en un contenedor de Docker o Podman de este equipo y se vincula como WhatsApp Web.',
    wahaRiesgo:
      'WAHA no es una vía oficial de Meta: WhatsApp podría suspender el número. Con las medidas de la app el riesgo es bajo: solo responde a su número, nunca escribe primero ni a otras personas, no envía mensajes masivos y contesta a ritmo de persona (marca como leído, muestra «escribiendo…» y espacia las respuestas). Lo más prudente es vincular un segundo número.',
    metaTexto:
      'No pone en riesgo su número. Necesita los pasos 1 y 2 del asistente de avisos, más abajo, y el App Secret. Meta solo deja responder durante las 24 horas siguientes a su último mensaje.',
    telefono: 'Su número de WhatsApp',
    telefonoAyuda:
      'Con el código del país (por ejemplo, 57 300 123 4567). La app solo atiende a este número.',
    motor: 'Contenedor con',
    tunel: 'Enlace público con',
    encender: 'Encender',
    apagar: 'Apagar',
    encenderTitulo: '¿Encender la conversación por WhatsApp?',
    encenderBaja:
      'Se descargará WAHA (unos {mb} MB, solo la primera vez) y se arrancará en este equipo.',
    encenderWaha: 'WAHA se arrancará en este equipo.',
    encenderMeta: 'Se abrirá un enlace público que solo acepta mensajes firmados por Meta.',
    fases: {
      apagado: 'Apagada',
      descargando: 'Descargando WAHA…',
      arrancando: 'Arrancando…',
      qr: 'Esperando que escanee el código',
      telefono: 'Confirme la vinculación en su teléfono',
      conectado: 'Conectada',
      tunel: 'Abriendo el enlace…',
      registrando: 'Enviando la dirección a Meta…',
      error: 'No se pudo conectar',
    },
    qrTexto:
      'En su teléfono abra WhatsApp › Dispositivos vinculados › Vincular un dispositivo y escanee este código. Cambia cada pocos segundos.',
    qrAlt: 'Código QR para vincular WhatsApp',
    otroQr: 'Generar otro código',
    vinculadoOtro: 'Vinculado: +{numero}. Escríbale /ayuda desde su WhatsApp.',
    vinculadoPropio: 'Vinculado su propio número: escriba /ayuda en el chat con usted mismo.',
    listoMeta: 'Escriba /ayuda al número de su cuenta de Meta.',
    secreto: 'App Secret de Meta',
    secretoAyuda:
      'En su app de Meta: Configuración › Básica › App Secret. Con él se comprueba que cada mensaje viene de Meta. Se guarda cifrado.',
    secretoHay: 'App Secret guardado.',
    webhookTexto:
      'Solo la primera vez: en Meta abra WhatsApp › Configuración, pegue estos dos datos, pulse «Verificar y guardar» y active el campo «messages».',
    url: 'URL de devolución de llamada',
    verificacion: 'Token de verificación',
    webhookBien: 'Meta ya entrega los mensajes.',
    avisos: 'Enviar también los avisos de la app a este chat',
    desvincular: 'Desvincular',
    desvincularTitulo: '¿Desvincular WhatsApp?',
    desvincularTexto:
      'Se cierra la sesión y se borra de este equipo lo guardado de esta conversación.',
  },
  salir: {
    detalle: 'Si los deja encendidos, sus proyectos siguen funcionando con la app cerrada.',
  },
  aislado: {
    titulo: 'Entorno aislado',
    texto:
      'Abre una consola en un contenedor desechable: ve la carpeta del proyecto en solo lectura, no tiene conexión y se borra al salir. Pegue este comando en la terminal.',
    nota: 'Aísla menos que una máquina virtual, porque comparte el núcleo del sistema. Para programas que no le dan confianza, use Herramientas › Máquinas virtuales.',
    requiere: 'Necesita Docker o Podman.',
  },
  codigos: {
    'telegram.prueba_requerida':
      'Para crear un PIN nuevo hace falta el código de recuperación, el código del correo o terminar la espera de 24 horas.',
    'telegram.recuperacion_incorrecta':
      'El código de recuperación no es correcto. Revise cada letra y cada número.',
    'whatsapp.waha_fallo':
      'WAHA no respondió o no pudo vincularse. Compruebe que Docker o Podman esté en marcha y pulse «Encender».',
    'whatsapp.waha_puerto':
      'No hay un puerto libre para WAHA. Cierre algún programa y vuelva a intentarlo.',
    'whatsapp.secreto_invalido':
      'El App Secret no es válido: son 32 caracteres, con números y letras de la a a la f.',
    'whatsapp.webhook_rechazado':
      'Meta no aceptó la dirección. Compruebe el App Secret y los permisos del token, y vuelva a encender.',
  },
};

export type TextosR20 = typeof r20Es;

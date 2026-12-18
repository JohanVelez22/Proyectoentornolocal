/** Textos de la ronda de avisos, reloj, chat y GitHub (17 de diciembre). */
export const r19Es = {
  avisos: {
    filtrar: 'Filtrar las notificaciones',
    todos: 'Todas',
    error: 'Errores',
    aviso: 'Avisos',
    info: 'Información',
    sinLeer: 'Sin leer',
    nada: 'No hay notificaciones de este tipo.',
  },
  tonos: {
    elegir: 'Elegir el tono',
    fuerte: 'fuerte',
    probar: 'Probar',
    detener: 'Detener',
  },
  hora: {
    formato: 'Formato de hora',
    formatoAyuda: 'Cómo se leen las horas en todo el programa: 5:00 p. m. o 17:00.',
    automatico: 'Automático',
    doce: '12 h',
    veinticuatro: '24 h',
    horas: 'Horas',
    minutos: 'Minutos',
  },
  cercanos: {
    titulo: 'Lo que viene',
    ver: 'Ver en la Agenda',
    tarde: 'Recordar más tarde',
    hora: 'No mostrar hasta la hora',
    insistir: 'Recordármelo desde antes',
    insistirAyuda:
      'Los dos días anteriores se lo muestra al abrir el programa y cada cuatro horas, solo de día, hasta que usted responda o llegue la hora.',
    evento: 'Avisarme de este evento',
    eventoAyuda: 'Los dos días anteriores y, si tiene hora, también 1 hora y 10 minutos antes.',
  },
  bot: {
    reservado:
      'Esa información no está permitida: la reservo para respetar la integridad del proyecto. Con gusto le explico cómo usar cualquier parte de WolfCore Dev.',
    esto: 'Esto es lo que tiene apuntado:',
    nada: 'No tiene nada apuntado por ahora.',
    mas: (n: number): string => `y ${n} más`,
    abrir: 'Abrir',
    apagada: 'apagada',
    yaTieneAntes: 'Antes de crearlo miré lo que ya tiene, y hay algo muy parecido:',
    yaTiene: 'Ya lo tiene',
    deTodosModos: 'Crear de todos modos',
    yaEnMarcha: 'Ya está en marcha.',
    yaDetenido: 'Ya está detenido.',
    alModelo: 'No era eso: enviar al modelo',
  },
  chat: {
    guardarTodos: (n: number): string => `Guardar los ${n} archivos`,
    guardarTodosAyuda: 'Elija una carpeta: se guardan todos con su nombre y no se reemplaza nada.',
    guardados: (n: number): string => `Guardados ${n} archivos`,
    guardarRespuesta: 'Guardar como…',
    guardado: 'Guardado',
    formatos: {
      docx: 'Documento de Word',
      pdf: 'PDF',
      xlsx: 'Excel (las tablas)',
      html: 'Página web (HTML)',
      md: 'Markdown',
    },
  },
  githubFicha: {
    nombre: 'GitHub',
    descripcion:
      'Estrellas, problemas reportados, comentarios, cambios, ramas y descargas de sus repositorios, sin abrir la página.',
  },
  github: {
    conectar:
      'Conecte su cuenta para ver cómo van sus repositorios. Solo se consulta: nada se publica sin que usted lo confirme.',
    buscar: 'Buscar entre los repositorios',
    seguir: 'Seguir',
    seguirAyuda: 'Siga cualquier repositorio: escriba dueño/nombre o pegue su dirección.',
    dejar: 'Dejar de seguir',
    siguiendo: 'Siguiendo',
    perdido: (repo: string): string =>
      `GitHub ya no encuentra ${repo}: pudo cambiar de nombre, hacerse privado o borrarse.`,
    vacio: 'Todavía no hay repositorios. Publique un proyecto desde Proyectos o siga uno.',
    volver: 'Todos los repositorios',
    privado: 'Privado',
    publico: 'Público',
    abrir: 'Abrir en GitHub',
    consultado: (cuando: string): string => `Consultado: ${cuando}`,
    cifras: {
      estrellas: 'Estrellas',
      descargas: 'Descargas',
      problemas: 'Problemas abiertos',
      propuestas: 'Propuestas abiertas',
      copias: 'Copias (forks)',
      observadores: 'Observadores',
      visitas: 'Visitas (14 días)',
    },
    visitantes: (n: number): string => `${n} personas distintas`,
    pestanas: {
      conversaciones: 'Problemas y propuestas',
      cambios: 'Cambios',
      ramas: 'Ramas',
      versiones: 'Versiones',
      estrellas: 'Últimas estrellas',
    },
    filtro: {
      titulo: 'Qué mostrar',
      abiertos: 'Abiertos',
      cerrados: 'Cerrados',
      todos: 'Todos',
    },
    tipo: {
      problema: 'Problema',
      propuesta: 'Propuesta',
    },
    estado: {
      abierto: 'Abierto',
      cerrado: 'Cerrado',
      fusionado: 'Incorporado',
    },
    sinConversaciones: 'Nada por aquí: nadie ha reportado algo así.',
    sinVersiones: 'Este repositorio no ha publicado versiones.',
    sinEstrellas: 'Todavía nadie le ha dado una estrella, o GitHub no muestra quién.',
    principal: 'Principal',
    previa: 'De prueba',
    descargas: (n: string): string => `${n} descargas`,
    comentarios: (n: number): string => `${n} comentarios`,
    anteriores: (n: number): string => `Hay ${n} comentarios anteriores: véalos en GitHub.`,
    sinTexto: 'Sin descripción.',
    responder: 'Su respuesta',
    publicar: 'Publicar respuesta',
    confirmar: (repo: string, usuario: string): string =>
      `Se publicará en ${repo} con su cuenta (${usuario}) y podrá verla cualquiera que vea el repositorio.`,
    publicada: 'Respuesta publicada',
    bloqueada: 'Esta conversación está cerrada a comentarios.',
    verTodo: 'Ver estrellas, ramas y versiones',
    deOtros:
      'Lo que escriben otras personas en GitHub se muestra tal cual, sin abrir nada por su cuenta.',
    archivos: 'Archivos',
  },
  ia: {
    pensar: 'Pensar más',
    pensarSi:
      'Pensar más está activado: el modelo razona antes de contestar y tarda más. Pulse para que conteste directo.',
    pensarNo:
      'El modelo contesta directo (lo más rápido). Pulse para que piense más en preguntas difíciles.',
    masModelos: 'Más modelos',
    claveGratis: 'Usar una clave gratis…',
    respaldo: (p: string): string => `Respondió el modelo de este equipo porque ${p} no pudo.`,
    suscripcion: (donde: string): string =>
      `¿Ya paga Claude, ChatGPT o Gemini? Esas suscripciones se usan con sus programas oficiales, en ${donde}. El chat y el asistente usan claves de API (hay gratuitas) o un modelo de este equipo.`,
    supertonic: (i: string): string =>
      `4 voces que hablan ${i}. Pesa menos de la mitad que Kokoro y responde más rápido.`,
    geminiGratis:
      'Voces muy naturales y gratis con una clave de Google AI Studio, con un límite diario. En el nivel gratuito, Google puede usar los textos para mejorar sus productos.',
    lecturaIntro:
      'Por omisión las respuestas se leen en este equipo. Si prefiere una voz de Google Gemini (gratis con su clave), de OpenAI o de otro proveedor compatible, elíjala aquí. El bot de Telegram sigue respondiendo con las voces de este equipo.',
    lecturaSinProveedor:
      'No hay ningún proveedor con voces. Agregue Google Gemini (gratis con una clave de AI Studio), OpenAI o uno compatible que ofrezca /audio/speech.',
    lecturaAgregar:
      'Google Gemini tiene voces gratis y OpenAI ofrece las suyas (gpt-4o-mini-tts): en «Agregar proveedor» elija uno de los dos.',
  },
  raiz: {
    etiqueta: 'Carpeta que se abre en el navegador',
    misma: 'La carpeta del proyecto',
    ayuda: 'Se reconoce sola. Cámbiela solo si la página sale en blanco o da 404.',
    subio: (carpeta: string): string =>
      `Eligió la carpeta pública del proyecto. Se usa la del proyecto completo: ${carpeta}`,
    bajo: (carpeta: string): string =>
      `El proyecto está dentro de la carpeta elegida. Se usa: ${carpeta}`,
  },
  permiso: {
    titulo: 'Permiso para los dominios',
    dado: 'Windows ya no lo pide',
    falta: 'Windows lo pide cada vez',
    dar: 'No volver a pedirlo',
    quitar: 'Volver a pedirlo',
    ayuda:
      'Windows pide permiso al agregar un dominio. Acéptelo una sola vez y los siguientes sitios se crean sin ventanas. Solo vale para dominios locales, como .test.',
    hecho: 'Listo: los próximos sitios se crean sin ventanas de Windows.',
    retirado: 'Windows volverá a pedir permiso al agregar un dominio.',
    fallo: 'No se dio el permiso. No pasa nada: Windows lo pedirá cuando haga falta.',
  },
  abre: {
    menu: 'Comprobar si abre',
    titulo: (sitio: string): string => `¿Abre ${sitio}?`,
    codigo: (codigo: number): string => `El navegador muestra el error ${codigo}.`,
    causas: {
      carpeta:
        'La carpeta elegida no tiene una página de inicio. Elija la carpeta del proyecto o su carpeta pública.',
      sitio_desconocido:
        'El servidor web aún no conoce este sitio. Ábralo con Editar y pulse Guardar para darlo de alta otra vez.',
      host_rechazado:
        'El proyecto no acepta este dominio. Agregue .test a los dominios permitidos de su configuración (en Django, ALLOWED_HOSTS en settings.py).',
      proceso:
        'El servidor del proyecto está apagado o aún arranca. Enciéndalo y vuelva a comprobar.',
      php: 'PHP no responde. Reinícielo en Servicios.',
      dependencias: 'Faltan las dependencias del proyecto. Repita la preparación para instalarlas.',
      clave_app: 'Falta la clave de la aplicación (APP_KEY). Repita la preparación para generarla.',
      base_apagada:
        'La base de datos está apagada o usa otro puerto. Enciéndala en Servicios y revise DB_PORT en el .env.',
      base_falta:
        'La base de datos del .env no existe. Repita la preparación: la crea o restaura su copia de seguridad.',
      base_clave:
        'La base de datos rechaza el usuario o la contraseña. Revise DB_USERNAME y DB_PASSWORD en el .env.',
      base_tablas:
        'A la base de datos le faltan tablas. Repita la preparación: crea las tablas o restaura su copia de seguridad.',
      base_controlador:
        'A PHP le falta la extensión de esta base de datos. Actívela en Servicios, en la configuración de PHP.',
      compilar: 'Faltan los estilos y scripts compilados. Repita la preparación para compilarlos.',
      sin_portada:
        'El proyecto funciona, pero no tiene página en la dirección principal. Pruebe otra dirección suya, como /admin o /api.',
      tarda:
        'El proyecto tarda demasiado en responder. La primera vez puede ser normal: espere un minuto y vuelva a comprobar.',
      error_proyecto:
        'El servidor funciona, pero el código del proyecto falla. El motivo exacto está en los registros.',
    },
    acciones: {
      editar: 'Editar el sitio',
      preparar: 'Repetir la preparación',
      env: 'Abrir el .env',
      registros: 'Ver registros',
      servicios: 'Ir a Servicios',
    },
  },
  doctor: {
    buscarCausa: 'Buscar la causa con Doctor',
  },
  red: {
    sinConexion:
      'No se pudo conectar con el servidor. Compruebe su conexión a Internet y vuelva a intentarlo. Si la conexión va bien, espere un momento: el servicio puede estar caído, o un antivirus, una VPN o un proxy puede estar bloqueándolo.',
  },
};
export type TextosR19 = typeof r19Es;

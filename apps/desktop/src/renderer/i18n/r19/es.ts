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
    seguirAyuda:
      'Busque cualquier repositorio: escriba dueño/nombre, pegue su dirección o unas palabras, y elija cuál seguir.',
    dejar: 'Dejar de seguir',
    siguiendo: 'Siguiendo',
    perdido: (repo: string): string =>
      `GitHub ya no encuentra ${repo}: pudo cambiar de nombre, hacerse privado o borrarse.`,
    vacio: 'Todavía no hay repositorios. Publique un proyecto desde Proyectos o siga uno.',
    volver: 'Todos los repositorios',
    privado: 'Privado',
    publico: 'Público',
    sugerencias: {
      tema: (x: string): string =>
        `«${x}» es una página de temas de GitHub, no un repositorio. Estos son los más populares del tema; elija uno para seguirlo:`,
      cuenta: (x: string): string =>
        `«${x}» es una cuenta de GitHub, no un repositorio. Estos son sus repositorios:`,
      busqueda: (x: string): string =>
        `«${x}» no es un repositorio. Estos coinciden con la búsqueda:`,
      noEncontrado: (x: string): string =>
        `GitHub no encuentra «${x}»: no existe, cambió de nombre o es privado y su cuenta no puede verlo. Quizá buscaba uno de estos:`,
      invalido: 'Eso no es un repositorio de GitHub.',
      ninguno: 'No apareció ningún repositorio.',
      ejemplos:
        'Formas válidas: vuejs/pinia · https://github.com/vuejs/pinia · git@github.com:vuejs/pinia.git',
      cerrar: 'Cerrar',
      titulo: 'No es un repositorio',
    },
    visibilidad: {
      titulo: 'Mostrar',
      todos: 'Todos',
      publicos: 'Públicos',
      privados: 'Privados',
      seguidos: 'Seguidos',
    },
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
    visitantes: (n: number): string => (n === 1 ? '1 persona' : `${n} personas distintas`),
    cifraAyuda: {
      estrellas: 'Ver quién le dio estrella',
      descargas: 'Ver las versiones y sus descargas',
      problemas: 'Ver los problemas abiertos',
      propuestas: 'Ver las propuestas abiertas',
      copias: 'Ver las copias en GitHub',
      observadores: 'Ver quién lo observa en GitHub',
      visitas: 'Ver el tráfico en GitHub',
    },
    tipoFiltro: {
      titulo: 'Tipo',
      todos: 'Todo',
      problemas: 'Problemas',
      propuestas: 'Propuestas',
    },
    buscarRepo: 'Buscar',
    encontrado: {
      titulo: 'Repositorio encontrado',
      texto: 'Este es el repositorio. Pulse «Seguir» para tenerlo en su lista:',
      resultados: 'Resultados',
    },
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
    descargas: (n: string): string => (n === '1' ? '1 descarga' : `${n} descargas`),
    comentarios: (n: number): string => (n === 1 ? '1 comentario' : `${n} comentarios`),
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
    reparar: 'Reparar todo',
    repararAyuda:
      'Instala la versión que falta, enciende lo que el proyecto necesita y vuelve a iniciar sus procesos.',
    errorComprobar: 'No se pudo comprobar el proyecto',
    reparando: 'Reparando…',
    nadaQueReparar: 'No había nada que reparar: el proyecto ya tiene lo que necesita.',
    informe: {
      titulo: 'Informe de la reparación',
      intro: 'Esto es lo que encontró «Reparar todo» y lo que hizo, paso a paso.',
      hecho: {
        instalar: (x: string) => `Faltaba ${x}: se instaló.`,
        configuracion: 'Se rehízo la configuración de Nginx de sus sitios.',
        encender: (x: string) => `${x} estaba apagado: se encendió.`,
        proceso: (x: string) => `${x} estaba detenido: se volvió a iniciar.`,
      },
      fallo: {
        instalar: (x: string) => `Falta ${x} y no se pudo instalar.`,
        configuracion: 'No se pudo rehacer la configuración de Nginx.',
        encender: (x: string) => `${x} está apagado y no se pudo encender.`,
        proceso: (x: string) => `${x} está detenido y no se pudo iniciar.`,
      },
      abre: (x: string) => `Resultado: el proyecto ya abre en ${x}`,
      noAbre: 'Resultado: todavía hay algo que impide abrirlo:',
      puertoAjeno:
        'Reparar no cierra programas ajenos a WolfCore: ciérrelo usted o cambie el puerto en Ajustes.',
      entendido: 'Entendido',
      copiar: 'Copiar informe',
      copiado: 'Informe copiado',
    },
    hecho: 'Esto es lo que se hizo:',
    pasos: {
      instalar: 'Instalado',
      configuracion: 'Configuración regenerada',
      encender: 'Encendido',
      proceso: 'Iniciado',
    },
    porReparar: {
      instalar: 'Instalar',
      encender: 'Encender',
      iniciar: 'Iniciar',
    },
    faltaVersion: (nombre: string, pide: string): string =>
      `El proyecto pide ${nombre} ${pide}, que no está instalado.`,
    faltaPista: 'Pulse «Reparar todo», a la derecha, para instalarla.',
    faltaUsa: (nombre: string, pide: string, usa: string): string =>
      `El proyecto pide ${nombre} ${pide}, que no está instalado; mientras tanto se usa ${usa}.`,
    instalar: 'Instalar',
    instalando: 'Instalando…',
    sinVersion: (nombre: string, pide: string): string =>
      `No hay una versión de ${nombre} ${pide} con huella oficial. Elija otra en Servicios › Versiones.`,
    noInstalado: 'No instalado',
    sinProyecto: (dominio: string): string => `No hay ningún proyecto con el dominio ${dominio}.`,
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
  revision: {
    titulo: (dominio: string): string => `Revisar ${dominio}`,
    menu: 'Revisar proyecto',
    etiqueta: 'Revisión',
    sinHacer: 'Sin revisar todavía',
    intro:
      'WolfCore recorre su proyecto como un visitante, le dice qué falla y cómo arreglarlo. Los fallos conocidos los arregla con su permiso. Al revisar no envía formularios ni borra nada.',
    limite: 'No comprueba cobros, cálculos ni formularios: eso pruébelo usted antes de publicar.',
    paginas: 'Páginas que revisar',
    hasta: (n: number): string => `Hasta ${n}`,
    externos: 'Comprobar también los enlaces a otros sitios',
    externosAyuda: 'Pregunta a esos sitios si la página existe. Necesita Internet.',
    capturas: 'Guardar capturas de evidencia',
    capturasAyuda:
      'Una imagen de la portada y de las páginas con problemas. Se guardan en su equipo.',
    evidenciaTitulo: 'Evidencia',
    borrarCapturas: 'Borrar capturas',
    capturasBorradas: 'Capturas borradas.',
    sesion: 'Iniciar sesión antes de revisar',
    sesionAyuda:
      'Se abre una ventana con su proyecto para que entre con su usuario y se revisen también las páginas privadas. La sesión se olvida al terminar.',
    empezar: 'Revisar ahora',
    otraVez: 'Revisar otra vez',
    detener: 'Detener',
    continuar: 'Ya inicié sesión, continuar',
    ventanaSesion: 'Inicie sesión y cierre esta ventana para empezar la revisión',
    esperandoSesion: 'Inicie sesión en la ventana que se abrió. Al cerrarla empieza la revisión.',
    mirando: (ruta: string): string => `Mirando ${ruta}`,
    comprobando: 'Comprobando enlaces y archivos…',
    bien: 'Todo en orden: no encontré nada que arreglar.',
    nivel: {
      grave: 'Por arreglar',
      aviso: 'Conviene mirar',
      sugerencia: 'Para mejorar',
    },
    vistas: (n: number): string => `Páginas revisadas: ${n}`,
    ultima: (fecha: string): string => `Última revisión: ${fecha}`,
    resueltos: (n: number): string => `Arreglado desde la última vez: ${n}`,
    pendientes: (n: number): string =>
      `Páginas sin visitar por el límite: ${n}. Elija más páginas para verlas.`,
    omitidos: (n: number): string =>
      `Enlaces que no abrí porque podrían borrar, enviar o cerrar la sesión: ${n}`,
    pidenSesion: (n: number): string =>
      `Páginas que piden iniciar sesión: ${n}. Marque «Iniciar sesión antes de revisar» para incluirlas.`,
    cancelada: 'Revisión detenida: esto es solo una parte.',
    verPaginas: 'Ver las páginas revisadas',
    mas: (n: number): string => `y ${n} más`,
    copiar: 'Copiar el informe',
    copiado: 'Informe copiado',
    abrir: 'Abrir la página',
    sinProblemas: 'Sin problemas',
    tipo: {
      no_abre: 'La página no abre',
      error_servidor: 'La página falla por dentro',
      error_visible: 'Se ve un error en la página',
      archivo_expuesto: 'Un archivo privado se ve desde la web',
      enlace_roto: 'Enlace que no lleva a ninguna parte',
      pagina_vacia: 'La página sale en blanco',
      recurso_falta: 'Falta un archivo que la página necesita',
      imagen_rota: 'Imagen que no se ve',
      error_js: 'Error de JavaScript',
      lenta: 'Tarda demasiado en cargar',
      movil_desborda: 'Se sale de la pantalla en el celular',
      movil_sin_ajuste: 'No se adapta al celular',
      contenido_mixto: 'Contenido sin candado en una página segura',
      certificado: 'El navegador desconfía del candado',
      externo_roto: 'Enlace a otro sitio que ya no existe',
      pesada: 'Archivos muy pesados',
      sin_titulo: 'Página sin título',
      imagen_sin_texto: 'Imagen sin descripción',
      sin_nombre: 'Campo o botón sin nombre',
      sin_idioma: 'No dice en qué idioma está',
    },
    ayuda: {
      no_abre:
        'El proyecto no respondió como debía. Compruebe que sus servicios estén encendidos en Servicios, o deje que Doctor busque la causa.',
      error_servidor:
        'El código del proyecto se detuvo con un error y el visitante no ve la página. Mire sus registros: la primera línea dice qué falta. A menudo es la base de datos o un dato del .env.',
      error_visible:
        'La página abre, pero muestra un mensaje de error del código. Dice el archivo y la línea donde está el problema: corríjalo ahí.',
      archivo_expuesto:
        'Cualquiera que abra esa dirección vería datos internos, incluso claves. Haga que el proyecto sirva solo su carpeta pública (en Laravel, public) y no lo publique hasta corregirlo.',
      enlace_roto:
        'Quien lo pulse verá «no encontrado». Corrija la dirección en esa página o cree la que falta.',
      pagina_vacia:
        'Respondió, pero no muestra nada. Suele ser un error de JavaScript o que falta compilar: ejecute npm run build, o encienda su proceso de desarrollo.',
      recurso_falta:
        'Sin él, la página puede verse sin estilos o no funcionar. Compruebe el nombre del archivo; si usa Vite, ejecute npm run build.',
      imagen_rota:
        'Compruebe que el archivo exista y que el nombre coincida, también en mayúsculas. En Laravel, si la subió un usuario, ejecute php artisan storage:link.',
      error_js:
        'No se nota a simple vista, pero algún botón, menú o lista de la página puede no responder. El mensaje dice qué falló.',
      lenta:
        'Tardó más de 3 segundos también al repetir. Suele ser una lista muy larga sin dividir en páginas, muchas consultas a la base o imágenes pesadas.',
      movil_desborda:
        'Hay que deslizar de lado para leerla. El detalle dice qué pieza es: dele un ancho máximo del 100 % o, si es una tabla, póngala en una caja con desplazamiento.',
      movil_sin_ajuste:
        'En un celular se verá diminuta. Añada dentro de <head>: <meta name="viewport" content="width=device-width, initial-scale=1">',
      contenido_mixto:
        'El navegador puede bloquearlo. Cambie http:// por https:// en esa dirección; en Laravel, revise también APP_URL.',
      certificado:
        'Al abrir el proyecto saldrá «no es seguro». Vaya a HTTPS e instale el certificado local de WolfCore.',
      externo_roto:
        'La página de destino respondió que no existe. Actualice la dirección o quite el enlace.',
      pesada:
        'Con una conexión lenta tardará mucho. Si son imágenes, redúzcalas o páselas a WebP en Herramientas › Imágenes.',
      sin_titulo:
        'Es el nombre que sale en la pestaña y en Google. Póngalo en <title>, dentro de <head>.',
      imagen_sin_texto:
        'Las personas ciegas y Google no saben qué muestra. Añada alt="lo que se ve", o alt="" si es solo un adorno.',
      sin_nombre:
        'No se sabe qué pide o qué hace. Póngale un <label> al campo, o aria-label="lo que hace" si el botón solo tiene un icono.',
      sin_idioma:
        'Los navegadores pueden ofrecer traducirla mal. Escriba el idioma al principio: <html lang="es">.',
    },
    reales:
      'Este proyecto usa datos reales. La revisión solo abre páginas, pero haga antes una copia de la base por si alguna cambia datos al abrirse.',
    arreglo: {
      encender_base: 'Encender la base de datos',
      dependencias: 'Instalar lo que falta',
      clave_app: 'Crear la clave del proyecto',
      base: 'Crear la base de datos',
      tablas: 'Crear las tablas que faltan',
      compilar: 'Compilar los estilos',
      imagenes: 'Enlazar las imágenes subidas',
    },
    arreglarTodo: (n: number): string => `Arreglar lo posible (${n})`,
    arreglar: 'Arreglar',
    confirmar: (nombre: string): string => `¿Arreglar ${nombre}?`,
    seHara: 'Esto es lo que se hará en su proyecto. Su código no se cambia.',
    conCopia: 'Antes se guarda una copia de la base. Si la copia falla, no se cambia nada.',
    arreglando: 'Arreglando… Puede tardar unos minutos.',
    hecho: 'Arreglo aplicado. Se revisa otra vez para confirmarlo.',
    sinArreglar: 'No se pudo terminar el arreglo.',
    copiaEn: (ruta: string): string => `Copia de la base: ${ruta}`,
    preguntarTodo: 'Preguntar por todo a Zen-Pas',
    pregunta: (nombre: string): string =>
      `Revisé mi proyecto ${nombre} y salió esto. ¿Qué arreglo primero y cómo, paso a paso?`,
    doctorTitulo: 'Proyectos con algo por arreglar',
    verYArreglar: 'Ver y arreglar',
    aplicado: 'Arreglo aplicado.',
  },
  temas: {
    propios: 'Sus temas',
    crear: 'Crear un tema',
    editar: (nombre: string): string => `Editar «${nombre}»`,
    tituloNuevo: 'Nuevo tema',
    tituloEditar: 'Editar tema',
    ayuda: 'Cambie los colores y vea el resultado al momento. Nada se aplica hasta que guarde.',
    nombre: 'Nombre del tema',
    nombreInicial: 'Mi tema',
    nombreFalta: 'Escriba un nombre para el tema.',
    partir: 'Partir de los colores de',
    fondo: 'Fondo',
    degradado: 'Fondo con degradado',
    fondo2: 'Segundo color del fondo',
    tarjeta: 'Tarjetas y menú',
    acento: 'Color principal',
    texto: 'Texto',
    vista: 'Así se verá',
    modoClaro: 'Tema claro',
    modoOscuro: 'Tema oscuro',
    legible: 'Todo se lee bien con estos colores.',
    ajustado: (colores: string): string =>
      `Para que todo se lea bien, al pintarlo se ajusta un poco: ${colores}.`,
    guardar: 'Guardar y usar',
    borrar: 'Borrar tema',
    borrarAviso: (nombre: string): string =>
      `¿Borrar «${nombre}»? No se puede recuperar. Si lo está usando, vuelve el tema de WolfCore.`,
    lleno: (max: number): string =>
      `Ya tiene ${max} temas de este tipo. Borre uno para guardar otro.`,
    creado: 'Creado por usted',
    acentoAqui: 'Este tema usa su propio color principal: puede cambiarlo al editarlo.',
  },
  avance: {
    corregir: (nombre: string): string =>
      `Corrija en el código de «${nombre}» estos fallos que encontró la revisión, sin cambiar nada más:`,
    restante: (x: string): string => `Faltan unos ${x}`,
    paso: (a: number, b: number): string => `Paso ${a} de ${b}`,
    memoria: {
      medir: 'Midiendo la memoria',
      elegir: 'Eligiendo los programas',
      vaciar: (n: number): string => `Liberando la memoria de ${n} programas`,
      cache: 'Vaciando la caché: acepte el permiso de Windows',
      comprobar: 'Comprobando el resultado',
    },
  },
  revisarFicha: {
    nombre: 'Revisar proyecto',
    descripcion:
      'Prueba su proyecto como un visitante: encuentra páginas rotas, errores y fallos de seguridad, y le dice cómo arreglarlos.',
  },
  revisarHerr: {
    elegir: 'Elija el proyecto que quiere probar.',
    sinProyectos: 'Todavía no tiene proyectos. Agregue uno y vuelva para revisarlo.',
    revisar: 'Revisar',
    irProyectos: 'Ir a Proyectos',
  },
  gitRepo: {
    nota: 'Vea qué cambió, guárdelo con un commit y súbalo desde aquí. Nada se sube sin que usted lo confirme.',
    botonAyuda: 'Cambios, commits, ramas y actividad de este proyecto',
    subir: 'Subir',
    subirTitulo: '¿Subir sus commits?',
    subirTexto: (rama: string): string =>
      `Se enviarán los commits de la rama «${rama}» al repositorio remoto. Lo que ya hay allí no se borra ni se reemplaza.`,
    subido: (n: number, destino: string): string => `Commits subidos a ${destino}: ${n}`,
    alDia: 'Ya estaba todo subido.',
    traerPrimero:
      'No se subió nada: en el repositorio remoto hay commits que usted no tiene. Use «Traer cambios» y vuelva a subir.',
    sinRemoto: 'Este proyecto aún no está en GitHub. Use «Publicar en GitHub» en su tarjeta.',
    sinCommits:
      'No se subió nada: este proyecto todavía no tiene ningún commit. Guarde al menos uno y vuelva a subir.',
    nadaQueSubir: 'No hay nada nuevo que subir.',
    bloqueadoSubir:
      'No se subió nada: estos archivos llevan claves o datos privados y quedarían a la vista.',
    bloqueadoPreparar: 'Se dejaron fuera por seguridad: parecen guardar claves o copias de datos.',
    consejoClaves:
      'Guarde las claves en el archivo .env y añádalo a .gitignore. Si una clave ya se subió alguna vez, cámbiela.',
    incluir: (ruta: string): string => `Incluir ${ruta} en el commit`,
    ejemplo: 'Escriba qué cambió, p. ej.: Corregir el formulario de contacto',
    seGuardan: (n: number): string => `Archivos que se guardarán: ${n}`,
    marque: 'Marque los archivos que quiere guardar.',
    firmaTitulo: '¿Con qué nombre firma sus cambios?',
    firmaTexto:
      'Git pide un nombre y un correo para cada commit. Se guardan solo en este proyecto. Si lo publica, quien vea el repositorio podrá ver el correo.',
    firmaNombre: 'Nombre',
    firmaCorreo: 'Correo',
    actividad: 'Actividad',
    actividadAyuda:
      'Lo que ha pasado en este proyecto, de lo más nuevo a lo más viejo: commits, subidas, GitHub, errores y revisiones.',
    filtroTodo: 'Todo',
    filtroCambios: 'Cambios',
    filtroErrores: 'Errores y revisión',
    subida: (destino: string): string => `Cambios subidos a ${destino}`,
    recibido: (destino: string): string => `Cambios recibidos de ${destino}`,
    veces: (n: number): string => `Visto ${n} veces`,
    revisionBien: 'Revisión del proyecto: todo en orden',
    revisionMal: (n: number): string => `Revisión del proyecto: ${n} por arreglar`,
    sinActividad: 'Todavía no hay nada que mostrar aquí.',
    copiar: 'Copiar informe',
    deshacer: 'Deshacer',
    deshacerArchivo: (r: string): string => `Deshacer los cambios de ${r}`,
    deshacerGrupo: 'Deshacer todos',
    deshacerGrupoAyuda: 'Devuelve estos archivos a como estaban en el último commit',
    deshacerTitulo: '¿Deshacer los cambios?',
    deshacerTexto: (n: number, l: string): string =>
      `Vuelven a como estaban en el último commit; si alguno es nuevo, se quita. Archivos: ${n} (${l}). Antes se guarda una copia que podrá recuperar con «Recuperar lo deshecho».`,
    deshecho: (n: number): string => `Cambios deshechos: ${n}`,
    recuperar: (n: number): string => `Recuperar lo deshecho (${n})`,
    recuperarAyuda: 'Hay cambios deshechos guardados en una copia.',
    recuperado: 'Se recuperó lo deshecho.',
  },
  crearImagenesFicha: {
    nombre: 'Crear imágenes',
    descripcion:
      'Genere imágenes con IA a partir de una descripción, o edite una que suba; con Gemini, OpenAI o un servidor local.',
  },
  editarIaFicha: {
    nombre: 'Editar con IA',
    descripcion:
      'Pida un cambio en su proyecto y véalo en rojo y verde antes de aceptarlo, con la página en vivo al lado.',
  },
  editarIa: {
    proyecto: 'Proyecto',
    quien: 'Quién hace el cambio',
    conModelo: 'Modelo de IA',
    conAsistente: 'Suscripción',
    elegirAsistente: 'Elija un asistente',
    sinInstalar: 'sin instalar',
    sinAsistentes:
      'Para usar su suscripción, instale antes uno de estos asistentes e inicie sesión en él.',
    irAgentes: 'Instalar asistentes',
    notaAsistente:
      'Trabaja sobre una copia del proyecto, sin .env ni claves. Su código sale hacia el proveedor de su suscripción.',
    vacioTitulo: '¿Qué quiere cambiar?',
    vacioTexto:
      'Pídalo con sus palabras. Nada se escribe en el proyecto hasta que usted lo acepte, y siempre puede deshacerlo.',
    ejemplo1: 'Cambie el color del botón principal y redondee sus esquinas',
    ejemplo2: 'Agregue un formulario de contacto con nombre, correo y mensaje',
    ejemplo3: 'Busque errores en el código y corríjalos',
    pedir: 'Escriba el cambio que quiere…',
    seguir: 'Pida otro ajuste…',
    archivos: 'Archivos en los que fijarse (opcional)',
    enviar: 'Proponer cambios',
    detener: 'Detener',
    trabajando: 'Trabajando en su proyecto…',
    fasePensando: 'Pensando…',
    faseEscribiendo: 'Escribiendo la respuesta…',
    faseEditando: (archivo: string): string => `Editando ${archivo}…`,
    faseRevisando: 'Revisando lo hecho…',
    plan: 'Plan',
    sinPropuesta: 'No propuso ningún cambio de archivo.',
    sinPropuestaPista:
      'Los modelos muy pequeños a veces dicen que cambiaron algo sin hacerlo: pruebe con uno más grande o con un asistente de suscripción.',
    editar: 'Editar',
    editarAyuda: 'Retoque a mano lo propuesto (un texto, un emoji…) antes de aceptarlo.',
    guardarEdicion: 'Guardar cambios',
    editado: 'Guardado: revíselo y acéptelo para escribirlo en el proyecto.',
    descartado: 'Cambio rechazado: el archivo queda como estaba.',
    proponiendo: 'Proponiendo…',
    faseLeyendo: 'Leyendo el archivo…',
    nueva: 'Nueva conversación',
    cambios: 'Cambios',
    vista: 'Vista en vivo',
    historial: 'Historial',
    pasos: (n: number): string => `Pasos: ${n}`,
    pasoLeer: 'Leyó',
    pasoBuscar: 'Buscó',
    pasoEditar: 'Propone cambiar',
    pasoCrear: 'Propone crear',
    pasoBorrar: 'Propone borrar',
    pasoCorregir: 'Corrige su propuesta para',
    pasoOmitir: 'No se compartió',
    sinCambios:
      'Aquí verá cada cambio propuesto: en rojo lo que se quita y en verde lo que se pone.',
    aMedias: 'Se detuvo antes de terminar. Puede pedirle que continúe.',
    nada: 'No logró proponer el cambio. Pídalo con más detalle o elija un modelo más capaz.',
    aceptar: 'Aceptar',
    rechazar: 'Rechazar',
    deshacer: 'Deshacer',
    aceptarTodo: 'Aceptar todo',
    rechazarTodo: 'Rechazar todo',
    deshacerTodo: 'Deshacer todo',
    aceptado: 'Aceptado',
    rechazado: 'Rechazado',
    nuevo: 'Nuevo',
    seBorra: 'Se borra',
    quedan: (n: number): string => `Por decidir: ${n}`,
    decidido: 'Todo decidido',
    iguales: (n: number): string => `Líneas sin cambios: ${n}`,
    seQuita: 'Se quita',
    sePone: 'Se pone',
    ajeno: 'Este archivo cambió fuera de aquí. Para no pisar nada, pida el cambio otra vez.',
    fallos: (lista: string): string => `No se escribieron porque cambiaron fuera de aquí: ${lista}`,
    enProyecto: 'Ya está en su proyecto',
    historialVacio:
      'Aquí quedarán sus conversaciones con este proyecto, para retomarlas o deshacer un cambio otro día.',
    resumen: (n: number, a: number, p: number): string =>
      `Archivos: ${n} · Aceptados: ${a} · Por decidir: ${p}`,
    abrir: 'Abrir',
    borrar: 'Borrar',
    borrarTexto:
      'Se borra esta conversación y ya no podrá deshacer sus cambios desde aquí. Los archivos del proyecto no se tocan.',
    movil: 'Teléfono',
    tableta: 'Tableta',
    escritorio: 'Completo',
    ancho: 'Ancho de la página',
    atras: 'Atrás',
    recargar: 'Recargar',
    navegador: 'Abrir en el navegador',
    vistaFallo: 'La página no abrió. Compruebe aquí mismo qué falta:',
    errores: (n: number): string => `Errores en la página: ${n}`,
    sinErrores: 'Sin errores en la página',
    corregir: 'Pedir que lo corrija',
    corregirTexto: (url: string): string =>
      `La página ${url} muestra estos errores. Encuentre la causa y corríjala:`,
    sinProyectos: 'Todavía no tiene proyectos. Agregue uno y vuelva para editarlo con IA.',
    secretos: 'Había algo con forma de clave en su mensaje y se quitó antes de enviarlo.',
    origen: 'Editar con IA',
  },
  versiones: {
    titulo: 'Versiones',
    cambiar: 'Cambiar',
    ocultar: 'Ocultar',
    verResumen: 'PHP, Python, Node…',
    resumenVacio: 'Ninguna versión elegida',
    explicacion:
      'Elija la versión de cada lenguaje para este proyecto. Al aplicar se actualiza la configuración, se reinician sus procesos y se enciende lo que necesite.',
    ninguna: 'Este proyecto no usa lenguajes con versiones para elegir.',
    automatica: 'Automática (la que pide el proyecto)',
    elegir: (n: string): string => `Versión de ${n}`,
    sinInstaladas: (n: string): string => `No hay ninguna versión de ${n} instalada`,
    instalarOtra: 'Instalar otra',
    aplicar: 'Aplicar',
    elijaOtra: 'Elija otra versión en la lista para poder aplicar.',
    aplicado: 'Versiones cambiadas.',
    fallo: 'No se pudo cambiar la versión',
    falta: (n: string, v: string): string => `${n} ${v} (sin instalar)`,
    puertosPhp: 'Internos de PHP (FastCGI), fijos por versión',
  },
};
export type TextosR19 = typeof r19Es;

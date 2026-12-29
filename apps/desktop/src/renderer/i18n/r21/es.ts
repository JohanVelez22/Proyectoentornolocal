/** Textos del 20 de diciembre, segunda parte: Grabar terminal y Grabador de voz. */
export const r21Es = {
  terminal: {
    lista: {
      nombre: 'Grabar terminal',
      descripcion:
        'Grabe lo que hace en una consola de este equipo, guárdelo y compártalo con un enlace de asciinema.',
    },
    claves: 'grabar consola tutorial demostración enlace compartir vídeo',
    pestanas: {
      grabar: 'Grabar',
      mias: 'Mis grabaciones',
      reproductor: 'Reproductor',
      cuenta: 'Cuenta',
    },
    consola: 'Consola',
    titulo: 'Título (opcional)',
    tituloEjemplo: 'Instalar Laravel paso a paso',
    donde: 'Abrir en',
    lugares: { inicio: 'Mi carpeta', proyecto: 'Un proyecto', otra: 'Otra carpeta' },
    elegirCarpeta: 'Elegir carpeta…',
    faltaConsola: 'Elija una consola.',
    faltaProyecto: 'Elija un proyecto.',
    faltaCarpeta: 'Elija una carpeta.',
    faltaNombre: 'Escriba un nombre.',
    aviso:
      'Se graba todo lo que aparezca en la consola, también las claves que se impriman. Queda en este equipo: solo se publica si usted pulsa «Subir a asciinema».',
    empezar: 'Abrir y grabar',
    abriendo: 'Abriendo la consola…',
    grabandoAyuda:
      'Escriba sus órdenes. Al pulsar «Detener y guardar», o al escribir exit, la grabación se guarda sola.',
    detener: 'Detener y guardar',
    guardando: 'Guardando la grabación…',
    guardada: 'Grabación guardada',
    vacia: 'No se guardó nada: la consola no llegó a mostrar texto.',
    reintentar: 'Reintentar',
    otra: 'Grabar otra',
    importar: 'Importar .cast',
    abrirCarpeta: 'Abrir carpeta',
    sinGrabaciones: 'Todavía no hay grabaciones. Las que haga en «Grabar» aparecerán aquí.',
    origenes: { local: 'Este equipo', remota: 'Servidor', importada: 'Importada' },
    exportar: 'Guardar copia',
    renombrar: 'Cambiar nombre',
    borrar: 'Borrar',
    borrarTitulo: '¿Borrar esta grabación?',
    borrarTexto: (n: string): string =>
      `«${n}» se borrará de este equipo. Si la subió a asciinema, allí seguirá publicada.`,
    pegarTexto: (n: number): string =>
      `Va a pegar ${n} líneas. Cada salto de línea puede ejecutar una orden en este equipo.`,
    guardarEnMias: 'Guardar en Mis grabaciones',
    cuentaTexto:
      'Puede grabar y guardar sin cuenta. Vincúlela si quiere publicar enlaces que no caduquen y administrarlos en asciinema.',
    cuentaPasos: [
      'Pulse «Vincular con mi cuenta»: se abre asciinema en su navegador.',
      'Entre con su correo; asciinema le envía un enlace, sin contraseña.',
      'Vuelva aquí: lo que suba desde este equipo quedará en su cuenta.',
    ],
    cuentaNota:
      'WolfCore Dev no ve su correo ni su sesión: solo guarda cifrado el identificador de este equipo. Para desvincularlo, quítelo en los ajustes de su cuenta de asciinema.',
  },
  voz: {
    lista: {
      nombre: 'Grabador de voz',
      descripcion:
        'Grabe su voz o abra un audio, recórtelo, quite el ruido, ecualícelo y guárdelo. Todo en este equipo.',
    },
    claves: 'grabar voz audio micrófono ecualizador recortar ruido nota podcast locución',
    nombreInicial: 'Mi grabación',
    grabar: 'Grabar',
    detener: 'Detener',
    pausar: 'Pausar',
    seguir: 'Seguir',
    abrir: 'Abrir audio',
    microfono: 'Micrófono',
    microfonoSistema: 'El del sistema',
    limpiarAlGrabar: 'Reducir eco y ruido al grabar',
    nivel: 'Nivel del micrófono',
    ayuda: 'Hasta 20 minutos. También puede soltar aquí un archivo de audio.',
    grabandoAyuda: 'Hable con la barra en verde. Si se pone roja, aléjese un poco del micrófono.',
    sinPermiso:
      'El sistema no deja usar el micrófono. Actívelo en los ajustes de privacidad del equipo y vuelva a intentarlo.',
    sinMicrofono: 'No se encontró ningún micrófono. Conecte uno y vuelva a intentarlo.',
    falloMicrofono: 'No se pudo abrir el micrófono. Compruebe que otro programa no lo esté usando.',
    falloAudio: 'Ese archivo no es un audio que se pueda abrir.',
    archivoGrande: 'El archivo pasa de 200 MB.',
    abriendo: 'Abriendo el audio…',
    limpiando: 'Quitando el ruido…',
    sinRuido: 'No se encontró un ruido de fondo que quitar.',
    onda: 'Forma de onda del audio',
    seleccion: 'Parte seleccionada',
    elegido: (a: string, b: string): string => `Seleccionado de ${a} a ${b}`,
    comoElegir: 'Arrastre sobre la onda para seleccionar una parte.',
    sinSeleccion: 'Seleccione antes una parte de la onda.',
    mientrasGraba: 'Detenga antes la grabación.',
    escuchar: 'Escuchar',
    parar: 'Parar',
    recortar: 'Dejar solo esto',
    quitar: 'Quitar esto',
    silenciar: 'Silenciar',
    fundidoEntrada: 'Entrada suave',
    fundidoSalida: 'Salida suave',
    quitarRuido: 'Quitar ruido de fondo',
    normalizar: 'Ajustar volumen',
    deshacer: 'Deshacer',
    rehacer: 'Rehacer',
    nadaQueDeshacer: 'No hay cambios que deshacer.',
    nadaQueRehacer: 'No hay cambios que rehacer.',
    descartar: 'Descartar',
    descartarTitulo: '¿Descartar este audio?',
    descartarTexto: 'Se pierde lo que no haya guardado.',
    ecualizador: 'Ecualizador',
    ecualizadorAyuda: 'Muévalo mientras escucha: lo que oye es lo que se guarda.',
    preajuste: 'Estilo',
    propio: 'A su gusto',
    preajustes: {
      natural: 'Natural',
      clara: 'Voz clara',
      podcast: 'Pódcast',
      radio: 'Radio',
      calida: 'Cálida',
      telefono: 'Teléfono',
    },
    bandas: ['Graves', 'Cuerpo', 'Medios', 'Presencia', 'Brillo', 'Aire'],
    cortarGraves: 'Quitar golpes y zumbidos',
    nivelar: 'Voz pareja',
    volumen: 'Volumen',
    nombre: 'Nombre del archivo',
    formato: 'Formato',
    formatoWav: 'WAV: sin pérdida, sirve para seguir editando. Ocupa unos 6 MB por minuto.',
    formatoOgg: 'OGG (Opus): pesa unas ocho veces menos, bueno para enviar por chat.',
    guardar: 'Guardar…',
    guardado: (ruta: string): string => `Guardado en ${ruta}`,
  },
  acciones: {
    pinTitulo: 'Escriba su PIN',
    pinTexto: 'Para encender una acción remota hace falta su PIN, también desde aquí.',
    pinCampo: 'PIN',
    activar: 'Encender',
  },
  nube: {
    asistente: {
      nubeComo: 'Cómo subir',
      nubeDirecta: 'Directamente',
      nubeDirectaAyuda:
        'WolfCore Dev sube cada copia a su nube con su cuenta, sin instalar nada más.',
      nubeApp: 'Con la aplicación',
      nubeAppAyuda:
        'WolfCore Dev deja cada copia en la carpeta que la aplicación del servicio sincroniza con la nube.',
      nubeAppEncontrada: (s: string): string => `Aplicación de ${s} encontrada`,
      nubeAppFalta: (s: string): string =>
        `No se encontró la aplicación de ${s} en este equipo. Descárguela de su página oficial, inicie sesión y vuelva a buscar, o elija su carpeta.`,
      nubeAppDescargar: (s: string): string => `Descargar ${s}`,
      nubeAppBuscar: 'Volver a buscar',
      nubeAppElegir: 'Elegir su carpeta…',
      nube: 'Subir a la nube',
      nubeOpcionAyuda:
        'Google Drive, OneDrive, Dropbox, MEGA, pCloud o Box: directamente con su cuenta o con su aplicación de escritorio.',
      nubeServicio: 'Servicio',
      nubeCarpeta: 'Carpeta en la nube',
      nubePrograma:
        'Para subir directamente a la nube hace falta rclone, un programa abierto y gratuito (unos 30 MB). Se descarga de su página oficial y se comprueba su huella antes de usarlo.',
      nubeProgramaAlterado:
        'El programa rclone cambió desde que se descargó y no se usa. Vuelva a descargarlo.',
      nubeInstalar: 'Descargar rclone',
      nubeReinstalar: 'Volver a descargar',
      nubeCuentaLista: (s: string): string => `Cuenta de ${s} conectada`,
      nubeDesconectar: 'Desconectar',
      nubeCorreo: 'Correo de la cuenta',
      nubeClave: 'Contraseña',
      nubeAyudaClave:
        'Se comprueba antes de guardarla y queda cifrada por el sistema. Una cuenta de MEGA con verificación en dos pasos no se puede conectar así.',
      nubeAyudaNavegador: (s: string): string =>
        `Se abrirá ${s} en su navegador para iniciar sesión y dar permiso. WolfCore Dev no ve su contraseña; la sesión queda cifrada en este equipo.`,
      nubeConectar: (s: string): string => `Conectar ${s}`,
      nubeCancelar: 'Cancelar',
      nubeEsperando:
        'Termine de iniciar sesión en el navegador; esta ventana sigue sola al acabar.',
      nubeFaltaClave: 'Escriba el correo y la contraseña.',
      nubeConectada: (s: string): string => `${s} conectado.`,
      nubeNota:
        'MediaFire y TeleDrive no se pueden usar: no tienen una conexión que rclone admita.',
      ningunaDetectada:
        'No se encontró OneDrive, Google Drive ni Dropbox en este equipo. Elija «Nube con su cuenta», otra carpeta o un almacenamiento S3.',
    },
    descripcion:
      'Copias de sus proyectos, de las bases de WolfCore Dev y de su configuración en una carpeta sincronizada, directamente en su nube (Google Drive, OneDrive, Dropbox, MEGA, pCloud o Box) o en un almacenamiento compatible con S3. Nunca llevan .env, claves ni node_modules.',
  },
  portapapeles: {
    lista: {
      nombre: 'Portapapeles',
      descripcion:
        'Historial de lo que copia (texto e imágenes) para volver a pegarlo, con un atajo, en Windows, Linux y macOS.',
    },
    nombre: 'Portapapeles',
    cerrar: 'Cerrar',
    contador: (n: number): string => `${n} de 15`,
    inactivo: 'El historial está apagado. Actívelo en Herramientas › Portapapeles.',
    vacio: 'Todavía no hay nada. Copie un texto o una imagen y aparecerá aquí.',
    imagen: (a: number, b: number): string => `Imagen de ${a} × ${b}`,
    eliminar: 'Eliminar',
    arrastrar: 'Arrastre para cambiar el orden (en la ventanita también con Alt+↑ y Alt+↓)',
    pie: (p: string): string => `Elija con las flechas e Intro: se copia y lo pega con ${p}.`,
    activar: 'Guardar lo que copio',
    activarAyuda: (n: number, a: string): string =>
      `Guarda los últimos ${n} textos e imágenes que copie, en cualquier programa. Ábralo con ${a} y elija uno para volver a pegarlo.`,
    atajoOcupado: (a: string): string =>
      `Otro programa ya usa ${a}: abra el historial con el botón de aquí.`,
    noPersistente:
      'El cifrado del sistema no está disponible: el historial se borra al cerrar WolfCore Dev.',
    privacidad:
      'Se guarda cifrado en este equipo y nunca sale de él. Lo que un gestor de contraseñas marca como oculto no se guarda.',
    abrirVentana: 'Abrir la ventanita',
    copiar: 'Copiar',
    copiado: (p: string): string => `Copiado. Péguelo con ${p}.`,
    vaciar: 'Vaciar todo',
    vaciarTitulo: '¿Vaciar el portapapeles?',
    vaciarTexto:
      'Se borra todo el historial guardado. Lo que esté copiado ahora sigue en el portapapeles.',
    caracteres: (n: number): string => `${n} caracteres`,
  },
  certificadosVista: {
    descripcion:
      'El candado de https:// en sus proyectos: qué es, para qué sirve y dónde se confía.',
    queEsTitulo: '¿Qué es?',
    queEs:
      'Al encender HTTPS, WolfCore Dev crea en este equipo una autoridad de certificados propia y con ella firma el certificado de cada proyecto, por ejemplo tienda.test. El navegador solo muestra el candado si confía en esa autoridad.',
    porQueTitulo: '¿Para qué sirve?',
    porQue:
      'Sin esa confianza verá «La conexión no es privada» y dejarán de funcionar cosas que exigen HTTPS: inicio de sesión con Google, cookies seguras, cámara, notificaciones o pagos de prueba.',
    seguroTitulo: '¿Es seguro?',
    seguro:
      'Sí. La autoridad solo existe en este equipo, su clave privada nunca sale de él y solo firma dominios locales. Puede quitarla cuando quiera desde Ajustes.',
    dondeTitulo: '¿Dónde se confía?',
    donde:
      'El sistema (y con él Chrome y Edge) confía al crearla. Firefox, Node.js y Python usan su propia lista: actívelos aquí solo si sus proyectos los usan.',
    falta:
      'El candado aún no funciona: falta que el sistema confíe en la autoridad de WolfCore Dev. Al activarla, el sistema le pedirá una confirmación.',
    activar: 'Activar certificado',
    listo: 'La autoridad está creada y el sistema confía en ella.',
    revisar: 'Revisar con el Doctor',
  },
  letsEncrypt: {
    titulo: 'Certificado para un dominio propio (Let’s Encrypt)',
    descripcion:
      'Si tiene un dominio de internet, obtenga aquí un certificado comodín real *.sudominio de Let’s Encrypt, válido en cualquier navegador, por el camino manual (sin dar las claves de su proveedor de DNS).',
    queEs:
      'La autoridad local de arriba vale para dominios .test en este equipo. Para un dominio real de internet hace falta un certificado de una autoridad pública como Let’s Encrypt.',
    comodinNota:
      'Se pide un comodín *.sudominio (y el propio sudominio), así un mismo certificado sirve para todos sus subdominios.',
    pruebas: 'Entorno de pruebas (recomendado la primera vez)',
    pruebasNota:
      'El entorno de pruebas de Let’s Encrypt no tiene límites, pero los navegadores no reconocen sus certificados. Úselo para ensayar y quítelo para el certificado definitivo.',
    dominio: 'Su dominio',
    pedir: 'Pedir certificado',
    aceptoTerminos: 'Acepto los términos de Let’s Encrypt',
    verTerminos: 'Leer los términos',
    paso1: 'Paso 1: cree este registro en el DNS de su dominio',
    paso1Nota:
      'Entre en el panel donde gestiona su dominio y cree el registro TXT indicado. Puede tardar unos minutos en propagarse.',
    nombre: 'Nombre',
    valor: 'Valor',
    paso2: 'Paso 2: compruebe y emita',
    paso2Nota:
      'Cuando el registro esté creado en su DNS, pulse para que Let’s Encrypt lo compruebe y emita el certificado.',
    emitir: 'Comprobar y emitir',
    emitido: 'Certificado emitido y guardado en este equipo.',
    guardados: 'Certificados guardados',
    sinGuardados: 'Todavía no hay ningún certificado de Let’s Encrypt.',
    caducaEn: (dias: number) => `Caduca en ${dias} ${dias === 1 ? 'día' : 'días'}`,
    caducado: 'Caducado',
    renovarPronto: 'Conviene renovar',
    vencePronto: (dias: number) => `Vence en ${dias} ${dias === 1 ? 'día' : 'días'} — renueve ya`,
    borrarConfirma:
      '¿Borrar la copia guardada de este certificado? No afecta a su dominio ni a Let’s Encrypt; solo quita la copia de este equipo.',
    claveNota: 'La clave privada del certificado se guarda en este equipo y nunca sale de él.',
    guiaTitulo: 'Cómo funciona',
    guia1:
      'Necesita un dominio propio de internet (por ejemplo midominio.com) y acceso al panel donde se gestiona su DNS.',
    guia2:
      'WolfCore Dev pide el certificado a Let’s Encrypt y le muestra un registro TXT «_acme-challenge» que usted crea en su DNS; así Let’s Encrypt comprueba que el dominio es suyo.',
    guia3:
      'Tras comprobarlo, emite un certificado comodín *.sudominio válido en cualquier navegador y le avisa antes de que caduque para renovarlo.',
  },
  doctorAyuda: {
    antivirusAbrir: 'Abrir las exclusiones',
    antivirusNota:
      'WolfCore Dev no trae antivirus propio ni lo necesita: se refiere al de su equipo (en Windows, Microsoft Defender). Excluir la carpeta de WolfCore Dev hace que PHP y las bases de datos arranquen más rápido.',
    antivirusPasos: 'En la ventana que se abre, pulse «Agregar una exclusión» › «Carpeta» y elija:',
    antivirusCarpeta: 'Copiar la carpeta',
    recomprobar: 'Volver a comprobar',
  },
  reglasEditor: {
    suyas: 'Personalizadas por usted',
    titulo: 'Contenido del archivo',
    ayuda:
      'Escriba aquí lo que la IA debe saber de este proyecto. Al guardar verá qué cambia y queda una copia del anterior.',
    ejemplo: 'El archivo aún no existe: pulse «Añadir ficha del proyecto» o escriba sus reglas.',
    avisoSuyas:
      'Cambió las reglas que puso WolfCore Dev. Al guardar pasan a ser suyas y WolfCore Dev ya no las actualizará.',
    ficha: 'Añadir ficha del proyecto',
    descartar: 'Descartar cambios',
    releer: 'Volver a leer',
  },
  habilidades: {
    pestana: 'Habilidades',
    intro:
      'Guías que la IA sigue según lo que le pregunte, para que responda con método y no invente. Las usa el Chat.',
    nueva: 'Nueva habilidad',
    importar: 'Importar SKILL.md',
    descubrir: 'Descubrir en GitHub',
    siempre: 'Usar siempre',
    incluida: 'Incluida',
    nombre: 'Nombre',
    cuando: 'Cuándo usarla',
    instrucciones: 'Instrucciones',
    copiar: 'Copiar y editar',
    borrarTitulo: '¿Borrar esta habilidad?',
    importada: 'Revise el texto antes de guardar: la IA lo seguirá al pie de la letra.',
    contexto: 'Contexto compartido',
    contextoAyuda:
      'Lo que quiere que la IA sepa siempre. Lo leen el Chat y Zen-Pas. Con un modelo en la nube viaja a ese proveedor: no escriba claves.',
    contextoEjemplo: 'Trabajo con Laravel y MySQL. Prefiero respuestas cortas y con ejemplos.',
    guardado: 'Guardado.',
    conectar: 'Herramientas MCP',
    conectarAyuda:
      'Conecte Claude Code, Codex, Cursor y otros con sus proyectos y servicios de WolfCore Dev.',
    conectarBoton: 'Ver conexiones',
    editarTitulo: 'Editar habilidad',
    incluidas: {
      'wc-sin-inventar': { nombre: 'Sin inventar', descripcion: 'En todas las respuestas.' },
      'wc-programar': {
        nombre: 'Programar',
        descripcion: 'Escribir o cambiar código, scripts y páginas web.',
      },
      'wc-depurar': {
        nombre: 'Encontrar errores',
        descripcion: 'Mensajes de error y cosas que no funcionan.',
      },
      'wc-sql': {
        nombre: 'Bases de datos',
        descripcion: 'Consultas SQL, tablas y diseño de datos.',
      },
      'wc-redactar': {
        nombre: 'Redactar y corregir',
        descripcion: 'Correos, cartas, informes y corrección de textos.',
      },
      'wc-explicar': { nombre: 'Explicar fácil', descripcion: 'Entender un tema desde cero.' },
    },
  },
  extensiones: {
    plugins: 'Plugins',
    pluginsAyuda:
      'Reúnen habilidades y hooks en el formato de Claude Code. Antes de instalar verá todo lo que traen.',
    pluginsVacio: 'Todavía no hay plugins.',
    deCarpeta: 'Abrir carpeta',
    deGithub: 'Desde GitHub',
    repoAyuda:
      'Se descarga una copia para mirarla. Nada se instala ni se ejecuta hasta que usted lo decida.',
    elegirUno: 'Este repositorio trae varios plugins. Elija uno.',
    verContenido: 'Ver contenido',
    trae: (h: number, g: number): string => `Habilidades: ${h} · Hooks: ${g}`,
    noSirve: 'No compatible',
    mcp: (x: string): string =>
      `Declara servidores MCP (${x}). Se usan desde Claude Code u otro agente, no desde aquí.`,
    instalado: 'Plugin instalado.',
    instaladoHooks: 'Plugin instalado. Sus hooks esperan su permiso.',
    alterado: 'Archivos alterados: detenido',
    quitarPlugin: '¿Quitar este plugin?',
    quitarHook: '¿Quitar este hook?',
    hooks: 'Hooks',
    hooksAyuda:
      'Programas que corren solos en un momento del Chat o de Editar con IA. Cada uno necesita su permiso y puede hacer en este equipo lo mismo que usted: apruebe solo lo que entienda.',
    hooksVacio: 'Todavía no hay hooks.',
    encender: 'Permitir hooks',
    nuevo: 'Añadir hook',
    archivo: 'Elija un archivo .js, .php o .py',
    cambioNota:
      'Si el hook modifica el archivo, ese cambio ya no se podrá deshacer desde Editar con IA.',
    revisar: 'Revisar y aprobar',
    retirar: 'Quitar permiso',
    aprobar: 'Aprobar',
    aprobarTitulo: 'Esto es lo que se ejecutará',
    aprobarNota:
      'Léalo antes de aprobarlo. Si el archivo cambia después, deja de correr y se le pregunta otra vez.',
    ultimaBien: 'La última vez terminó bien',
    ultimaMal: (s: string): string => `La última vez falló: ${s}`,
    cuando: {
      pregunta: 'Antes de enviar una pregunta en el Chat',
      respuesta: 'Al terminar una respuesta del Chat',
      cambio: 'Al aceptar un cambio de Editar con IA',
    },
    permiso: {
      pendiente: 'Sin permiso',
      aprobado: 'Aprobado',
      cambio: 'Cambió: revíselo',
      falta: 'No se encuentra',
    },
  },
  revisionArreglo: {
    conIa: 'Corregir con IA',
    guia: 'WolfCore Dev arregla con un clic lo que conoce (servicios, dependencias, base de datos). Lo que está en el código lo propone la IA: le enseña cada cambio y usted decide.',
  },
  pruebasProyecto: {
    que: 'Busca las pruebas que trae el proyecto (los archivos y comandos que comprueban que su código funciona) y las ejecuta por usted.',
    archivosTxt: (n: number): string =>
      n === 1 ? '1 archivo de prueba' : `${n} archivos de prueba`,
    vacioTitulo: 'Este proyecto todavía no tiene pruebas',
    vacio:
      'Una prueba es un archivo pequeño que comprueba que algo funciona. Con pruebas, sabrá al instante si un cambio rompió algo.',
    faltaComposer:
      'Faltan las dependencias de PHP (Composer): instálelas para poder ejecutar las pruebas.',
    faltaNode: 'Faltan las dependencias de Node: instálelas para poder ejecutar las pruebas.',
    instalar: 'Instalar dependencias',
    memoria:
      'Sus datos están a salvo: las pruebas usan una base de datos temporal en memoria, nunca la del proyecto.',
    bloqueada:
      'No se pueden ejecutar: usarían la base de datos real y podrían vaciarla. Borre la caché de configuración (php artisan config:clear) o indique otra base en phpunit.xml.',
    crear: 'Crear una prueba de ejemplo',
    creada: (x: string): string => `Prueba creada: ${x}. Ya puede ejecutarla.`,
    crearIa: 'Crear pruebas con IA',
    encargoCrear:
      'Cree pruebas automáticas para lo más importante de este proyecto con la herramienta que ya usa. No cambie el código existente, use datos de prueba y no toque la base de datos real.',
    fallaron: 'Pruebas que fallaron',
    corregirIa: 'Corregir con IA',
    encargoCorregir:
      'Corrija el proyecto para que pasen estas pruebas, sin borrar ni debilitar las pruebas:',
    verMas: (n: number): string => `y ${n} más`,
  },
  buscadorServicios: {
    buscar: 'Buscar un servicio o lenguaje',
    nada: (x: string): string => `Nada coincide con «${x}».`,
  },
  gitTarjeta: {
    guardarSubir: 'Guardar y subir',
    guardarSubirAyuda: 'Vea qué cambió, guárdelo con un commit y envíelo al repositorio',
    alDia: 'Al día con el repositorio',
    comprobado: (x: string): string => `Comprobado: ${x}`,
    traerAyuda: 'Vea qué llegó al repositorio y tráigalo a esta carpeta',
    unir: {
      abrir: 'Unir los dos…',
      titulo: 'Unir sus cambios con los del repositorio',
      mirando: 'Comprobando si se pueden juntar…',
      limpia: (a: number, b: number): string =>
        `Se juntan solos: ${a} de aquí y ${b} del repositorio. No se pierde nada de ninguno de los dos.`,
      sinGuardar:
        'Tiene cambios sin guardar en este equipo. Guárdelos primero con un commit y vuelva a unir.',
      choques: (n: number): string =>
        `Los dos lados cambiaron las mismas líneas en ${n} archivo(s). Elija con cuál se queda en cada uno.`,
      todoMio: 'Todo lo mío',
      todoSuyo: 'Todo lo del repositorio',
      mio: 'Lo mío',
      suyo: 'Lo del repositorio',
      nota: 'Solo se decide donde chocan: el resto de los cambios de ambos se conserva. Si algo falla, todo vuelve a como estaba.',
      faltan: (n: number): string => `Faltan por elegir: ${n}`,
      boton: 'Unir',
      hecho: 'Cambios unidos. Ya puede subirlos al repositorio.',
    },
    ramas: {
      cambiar: 'Cambiar',
      nueva: 'Crear rama',
      ejemplo: 'Nombre de la nueva rama, por ejemplo mejora-pago',
    },
    falsas: {
      boton: 'No son claves de verdad…',
      titulo: '¿Seguro que no son claves?',
      texto: (r: string): string =>
        `Revise estas líneas antes de seguir: ${r}. Si alguna es una clave real, cualquiera que vea el repositorio podrá usarla.`,
      si: 'Las revisé, incluir',
    },
  },
  desechable: {
    nombre: 'Máquina desechable',
    intro:
      'Un Linux completo dentro de una ventana: pruebe un instalador, un script o un archivo dudoso y, al cerrarla, todo lo que pasó dentro se borra.',
    pasos: {
      equipo: {
        titulo: 'Comprobar el equipo',
        explicacion:
          'La máquina usa la virtualización del procesador y necesita al menos 6 GB de memoria.',
        hecho: 'Este equipo cumple.',
      },
      programa: {
        titulo: 'Instalar QEMU',
        explicacion: 'Es el programa libre que hace funcionar la máquina. Se instala una sola vez.',
        hecho: 'QEMU está instalado.',
      },
      imagen: {
        titulo: 'Elegir el sistema',
        explicacion:
          'Se descarga una vez del sitio oficial y se comprueba que nadie la haya alterado.',
      },
      abrir: {
        titulo: 'Abrir',
        explicacion: 'Elija si quiere ver dentro una carpeta suya y si tendrá red.',
      },
    },
    sinKvm:
      'Este sistema no ofrece KVM, la virtualización de Linux. Actualice el núcleo del sistema o actívela en la BIOS/UEFI y vuelva a comprobar.',
    sinPermiso:
      'Su usuario todavía no tiene permiso para usar la virtualización. Pegue esta orden en la terminal, cierre la sesión y vuelva a entrar:',
    sinOrden: 'Instale QEMU desde el gestor de programas de su distribución y vuelva a comprobar.',
    noArm: 'No publica una imagen para el procesador de este equipo.',
    verificar: 'Comprobando que la imagen sea la oficial…',
    seguir: 'Seguir la descarga',
    descargada: 'Descargada',
    borrar: '¿Borrar esta imagen? Recupera el espacio y podrá descargarla de nuevo.',
    vacia: 'Sin ninguna carpeta suya',
    carpetaAyuda:
      'Dentro aparece como una memoria USB de solo lectura: una copia sin node_modules, vendor ni .git, de hasta 450 MB.',
    redAyuda: 'Con la red activada, lo que sirva este equipo se ve dentro en http://10.0.2.2.',
    abierta: 'La máquina está abierta en otra ventana. Ciérrela para borrarla.',
    mostrar: 'Mostrar el archivo',
    otros: 'Otros programas de máquinas virtuales',
    proyecto: 'Abrir en una máquina desechable',
    incorporada: 'Incluida en PHP',
    memoria: (gb: number): string => `Este equipo tiene ${gb} GB de memoria y hacen falta 6 GB.`,
    descargar: (tam: string): string => `Descargar (${tam})`,
    sistemas: {
      fedora: 'Escritorio GNOME, con lo más reciente.',
      ubuntu: 'La más conocida, en su versión de soporte largo.',
      debian: 'Estable y sobria, con escritorio GNOME.',
      arch: 'Solo consola: para quien ya conoce Linux.',
    },
    utm: {
      titulo: 'Usarla con UTM',
      pasos: [
        'Descargue aquí la imagen y pulse «Mostrar el archivo».',
        'En UTM elija «Crear una nueva máquina virtual», «Virtualizar» y «Linux».',
        'En «Imagen ISO de arranque» elija el archivo descargado, con 4 GB de memoria.',
        'Para que no guarde nada, ábrala con «Ejecutar sin guardar cambios».',
      ],
    },
  },
  /** Lo que en Linux y macOS se dice de otra forma (`i18n/sistema.ts`). */
  unix: {
    terminalAbierta:
      'Se abrió una terminal con la orden. Escriba ahí su contraseña y, cuando termine, pulse «{boton}».',
    sinPaquete:
      'Este sistema no tiene un paquete para instalarlo desde aquí. Descárguelo de su página oficial:',
    noDisponibles: 'Sin versión oficial para {sistema}: {nombres}.',
    pgIncluido:
      'Viene incluido con PostgreSQL. Si su versión no lo trae, instale una más nueva en Servicios › Versiones.',
    hosts: 'Abra una terminal, pegue este comando y pulse Entrar. Le pedirá su contraseña.',
    terminalSistema: 'La del sistema',
    terminalAyuda:
      'La que abre «Terminal» en los proyectos, con el PHP y las variables de cada uno.',
    cortafuegos:
      'WolfCore Dev no cambia el cortafuegos. Si el suyo bloquea la conexión, ejecute este comando en una terminal: abre solo este puerto.',
    cli: 'Maneja WolfCore Dev desde la terminal: wolf status, wolf use php@8.4, wolf share, wolf logs. Solo funciona con la app abierta.',
    fuenteTerm:
      'Las terminales no cambian de fuente solas. Aquí se la pone a VS Code cambiando una sola clave de su configuración. En su terminal, elíjala en sus preferencias.',
    descomprimir:
      'Se abren ZIP, 7z, RAR, tar.gz (tgz), tar.bz2 y tar.xz. En Linux, para 7z y RAR hace falta «bsdtar»: es el paquete libarchive-tools en Debian y Ubuntu, bsdtar en Fedora y libarchive en Arch.',
    ruby: 'Ruby se instala en su propia carpeta, sin tocar el PATH. Las gemas con extensiones nativas necesitan las herramientas de compilación de su sistema.',
    podmanSin:
      'Podman ejecuta los contenedores dentro de una máquina virtual ligera. Este equipo todavía no tiene ninguna; por eso Podman no responde.',
    podmanCrear:
      'Se descarga la imagen oficial de la máquina de Podman (alrededor de 1 GB) y se crea una sola vez.',
    gestor:
      'Se instala con el gestor de paquetes de su sistema. Antes de hacerlo verá el comando exacto.',
    hermes:
      'Hermes Agent no tiene una aplicación de escritorio y su instalador es un script sin huella publicada: WolfCore Dev no lo ejecuta. Siga su guía oficial.',
    posh: 'Oh My Posh muestra un prompt con colores y datos de Git en Bash y Zsh. WolfCore Dev lo descarga con su huella verificada y solo escribe un bloque marcado en su archivo de inicio, con vista previa y copia.',
    poshPerfil: 'Archivo de inicio de su consola',
    poshFuente:
      'Si prefiere hacerlo a mano, ejecute este comando en una terminal o descargue una fuente de nerdfonts.com. Después elíjala en las preferencias de su terminal.',
    poshLista: 'Fuente Nerd Font y tema de Oh My Posh para Bash y Zsh.',
  },
  codigos: {
    'desechable.no_cumple':
      'Falta algún paso antes de abrir la máquina. Vuelva a comprobar en Herramientas › Máquina desechable.',
    'desechable.ocupada':
      'Esa máquina está abierta o descargándose. Ciérrela o espere a que termine.',
    'desechable.sin_espacio':
      'No hay espacio para la imagen: hacen falta {necesarios} GB y quedan {libres} GB.',
    'desechable.carpeta_grande':
      'La carpeta pasa de {maximo} MB, lo máximo que admite la máquina. Elija una más pequeña.',
    'desechable.no_abrio': 'No se pudo abrir la máquina. {detalle}',
    'extensiones.no_valido':
      'Esa carpeta no es un plugin que se pueda usar: no trae habilidades, hooks ni servidores MCP.',
    'extensiones.con_enlaces':
      'El plugin contiene un enlace ({ruta}) y podría apuntar fuera de su carpeta. No se abrió.',
    'extensiones.muy_grande':
      'El plugin es demasiado grande (máximo {archivos} archivos y {megas} MB).',
    'extensiones.sin_confirmar': 'Hay que confirmarlo antes de continuar.',
    'extensiones.cambio': 'El contenido cambió. Revíselo otra vez antes de aprobarlo.',
    'extensiones.bloqueado': 'El hook «{nombre}» detuvo la pregunta. {detalle}',
    'git.unir_fallo': 'No se pudo unir. El proyecto quedó como estaba. {detalle}',
    'git.sin_identidad':
      'Falta decir quién firma los commits. Escriba su nombre y correo en Ver repositorio › Cambios.',
    'git.rama_invalida': 'Ese nombre de rama no es válido: use letras, números, guiones o /.',
    'git.rama_existe': 'Ya hay una rama con ese nombre.',
    'git.rama_fallo': 'No se pudo cambiar de rama. {detalle}',
    'pruebas.base_real':
      'Las pruebas usarían la base de datos de verdad y podrían vaciarla: no se ejecutaron.',
    'copias.nube_sin_programa':
      'Falta rclone, el programa para subir a la nube. Descárguelo en Copias › Configurar › Nube con su cuenta.',
    'copias.nube_sin_cuenta': 'Conecte primero su cuenta de la nube en Copias › Configurar.',
    'copias.nube_sesion':
      'La nube no aceptó la sesión (caducó, se quitó el permiso o la contraseña no es correcta). Vuelva a conectar la cuenta.',
    'copias.nube_sin_espacio':
      'Su nube no tiene espacio para la copia. Libere espacio o conserve menos copias.',
    'copias.nube_red':
      'No se pudo conectar con la nube. Revise la conexión a internet y vuelva a intentarlo.',
    'copias.nube_fallo': 'La nube respondió con un error. Vuelva a intentarlo en unos minutos.',
    'copias.nube_sin_respuesta':
      'No se terminó de iniciar sesión en el navegador en 5 minutos. Pulse Conectar otra vez y acepte el permiso en la página que se abre.',
    'ia.bloqueada':
      'El proveedor bloqueó la respuesta por sus filtros de contenido. Escriba la petición de otra forma o use otro modelo.',
    'escritorio.sin_cliente':
      'No hay ningún programa de Escritorio remoto en este equipo. En Linux instale FreeRDP o Remmina; en Mac instale «Windows App» desde la App Store. Después vuelva a pulsar Conectar.',
    'escritorio.no_abrio':
      'El Escritorio remoto se cerró enseguida: revise el usuario y la contraseña, y que ese usuario pueda entrar por Escritorio remoto.',
    'sftp.nombre_invalido': 'Ese nombre no vale en el servidor: no use barras ni lo deje vacío.',
    'sftp.cancelado': 'La transferencia se canceló.',
    'sftp.no_existe': 'Eso ya no está en el servidor: vuelva a leer la carpeta.',
    'sftp.sin_permiso':
      'Su usuario no tiene permiso para eso en el servidor. Pruebe en su carpeta personal o entre con otro usuario.',
    'sftp.disco_lleno': 'No queda espacio en el disco: libere espacio y vuelva a intentarlo.',
    'sftp.fallo':
      'El servidor no pudo completar la operación. Vuelva a leer la carpeta e inténtelo de nuevo.',
    'sftp.solo_archivos':
      'Solo se pueden subir y bajar archivos sueltos. Comprima la carpeta para pasarla entera.',
    'sftp.ya_existe': 'Ya hay algo llamado «{nombre}» en el servidor: elija otro nombre.',
    'sftp.no_reemplazable':
      '«{nombre}» es una carpeta en el servidor y no se puede reemplazar por un archivo.',
    'sftp.carpeta_no_vacia': 'La carpeta no está vacía: borre antes lo que tiene dentro.',
    'sftp.no_disponible':
      'Este servidor no permite ver sus archivos por SSH (SFTP desactivado). La terminal sigue funcionando.',
    'sftp.ocupado': 'Ya hay una transferencia en curso: espere a que termine o cancélela.',
    'proyectos.destino_no_elegido':
      'Clone dentro de su carpeta de proyectos o de una que elija con «Elegir carpeta».',
    'copias.nube_cancelada': 'Se canceló el inicio de sesión.',
    'copias.nube_carpeta':
      'El nombre de la carpeta de la nube no es válido: use letras, números, espacios, puntos, guiones o paréntesis.',
    'cast.no_existe': 'Esa grabación ya no está en la carpeta.',
    'cast.no_guardada':
      'No se pudo guardar la grabación. Revise el espacio libre y los permisos de la carpeta de datos, y pulse «Reintentar».',
    'telegram.cambio_no_guardado':
      'No se pudo guardar el cambio en el disco: todo sigue como estaba. Revise el espacio y los permisos de la carpeta de datos, y vuelva a intentarlo.',
    'telegram.espera_sin_aviso':
      'La espera de 24 h necesita alguien a quien avisar: vincule antes un chat de Telegram o WhatsApp, o use el código de recuperación o el del correo.',
  },
};

export type TextosR21 = typeof r21Es;

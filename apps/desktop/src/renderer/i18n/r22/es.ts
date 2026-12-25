/* Textos de «Auditar seguridad» (R20). Generado; editar con cuidado. */
export const r22Es = {
  auditoria: {
    titulo: 'Auditar seguridad',
    intro:
      'Revisa este proyecto local en busca de fallos de seguridad conocidos. Solo lee: no ejecuta nada ni toca su base de datos, y nunca sale de este equipo.',
    avisoLegal:
      'Solo para proyectos suyos, en este equipo. Es una ayuda, no una garantía: revise cada hallazgo.',
    elegir: 'Elija un proyecto',
    sinProyectos: 'Todavía no hay proyectos.',
    opcionSondas: 'Probar también el sitio en marcha',
    opcionSondasAyuda:
      'Pide páginas al sitio local (solo lectura) para ver archivos sensibles a la vista, cabeceras, cookies y cómo responde a entradas con «<>» o comillas. Hace falta el proyecto encendido.',
    opcionCapturas: 'Guardar una captura de evidencia',
    opcionCapturasAyuda:
      'Guarda una imagen de la portada del sitio para el informe. Se puede borrar después.',
    auditar: 'Auditar',
    auditando: 'Auditando…',
    cancelar: 'Cancelar',
    faseCodigo: 'Revisando el código…',
    faseSondas: 'Probando el sitio…',
    faseCapturas: 'Guardando la captura…',
    sinHallazgos: 'No se encontraron fallos conocidos.',
    sinHallazgosNota: 'Esto no garantiza que sea invulnerable: cubre los fallos más comunes.',
    estadoSinProyecto: 'No se pudo leer el proyecto.',
    estadoNoAbre: 'El sitio no respondió; se revisó solo el código.',
    archivosMirados: 'archivos revisados',
    conSondas: 'Se probó el sitio en marcha.',
    donde: 'Dónde',
    evidencia: 'Qué se vio',
    comoArreglar: 'Cómo arreglarlo',
    casos: 'casos',
    caso: 'caso',
    copiarInforme: 'Copiar informe',
    guardarInforme: 'Guardar informe',
    informeCopiado: 'Informe copiado.',
    evidenciaTitulo: 'Evidencia',
    personalizadosTitulo: 'Auditorías propias del proyecto',
    arregloLabel: 'Cómo arreglarlo',
    borrarCapturas: 'Borrar capturas',
    capturasBorradas: 'Capturas borradas.',
    resumenTitulo: 'Resultado',
    ultima: 'Última auditoría',
    verInforme: 'Ver informe',
    noLocalAviso: 'Solo se audita el sitio si es local (localhost o un dominio .test/.localhost).',
    niveles: {
      critico: 'Crítico',
      alto: 'Alto',
      medio: 'Medio',
      bajo: 'Bajo',
    },
    tipos: {
      inyeccion_sql: {
        titulo: 'Inyección SQL',
        texto:
          'Se arma una consulta pegando datos que vienen de fuera. Alguien podría leer o borrar la base de datos. Use consultas preparadas con parámetros (? o :nombre), nunca pegue texto.',
      },
      inyeccion_comandos: {
        titulo: 'Inyección de comandos',
        texto:
          'Se ejecuta algo en el sistema con datos de fuera. Podrían ejecutar órdenes en su equipo. Evite llamar al sistema con datos del usuario; si no hay más remedio, valide y escape de forma estricta.',
      },
      secreto_en_codigo: {
        titulo: 'Secreto en el código',
        texto:
          'Hay una clave, token o contraseña escrita en el código. Quien vea el código la tiene. Muévala a un .env o al almacén de secretos y cámbiela si ya se filtró.',
      },
      env_versionado: {
        titulo: '.env en el repositorio',
        texto:
          'El .env no está en .gitignore: sus secretos podrían subir al repositorio. Añádalo a .gitignore y cambie cualquier clave que ya se haya subido.',
      },
      depuracion_activa: {
        titulo: 'Depuración activada',
        texto:
          'El modo de depuración muestra errores, rutas y datos internos a cualquiera. Apáguelo en producción (APP_DEBUG=false, DEBUG=False, display_errors=Off).',
      },
      xss_salida: {
        titulo: 'Salida sin escapar (XSS)',
        texto:
          'Se imprime en la página algo que viene de fuera sin escaparlo. Podrían inyectar scripts. Escape siempre la salida (htmlspecialchars, plantillas con autoescape; evite v-html o innerHTML con datos del usuario).',
      },
      clave_insegura: {
        titulo: 'Clave de la aplicación insegura',
        texto:
          'La clave de la aplicación está vacía o es la de ejemplo. Genere una propia y aleatoria (por ejemplo, php artisan key:generate).',
      },
      credencial_debil: {
        titulo: 'Credencial débil',
        texto:
          'Hay una contraseña vacía o muy común (root, admin…). Póngale una contraseña fuerte y distinta.',
      },
      cors_abierto: {
        titulo: 'CORS abierto a todos',
        texto:
          'Se permite el acceso desde cualquier origen (Access-Control-Allow-Origin: *). Limite los orígenes a los que de verdad hacen falta.',
      },
      archivo_expuesto: {
        titulo: 'Archivo sensible a la vista',
        texto:
          'Un archivo privado se puede descargar desde la web (.env, .git, copias .sql…). Bloquéelo en el servidor o sáquelo de la carpeta pública.',
      },
      xss_reflejado: {
        titulo: 'XSS reflejado',
        texto:
          'El sitio devolvió una marca con «<>» sin escaparla: es vulnerable a scripts inyectados desde la dirección. Escape la salida.',
      },
      sql_error: {
        titulo: 'Error de SQL expuesto',
        texto:
          'Al añadir una comilla a un parámetro, el sitio devolvió un error de base de datos: posible inyección SQL. Use consultas preparadas y no muestre los errores.',
      },
      sin_cabeceras: {
        titulo: 'Faltan cabeceras de seguridad',
        texto:
          'El sitio no envía cabeceras que protegen al navegador (X-Content-Type-Options, X-Frame-Options o CSP, Referrer-Policy…). Añádalas en el servidor.',
      },
      cookie_insegura: {
        titulo: 'Cookie insegura',
        texto:
          'Una cookie no lleva HttpOnly, Secure o SameSite, así que es más fácil de robar o usar en ataques. Añada esas marcas.',
      },
      listado_directorios: {
        titulo: 'Listado de carpetas abierto',
        texto:
          'El servidor muestra el contenido de una carpeta (Index of /). Apague el listado de directorios.',
      },
      revela_version: {
        titulo: 'Versión del servidor a la vista',
        texto:
          'El servidor dice su versión exacta (Server, X-Powered-By), lo que ayuda a un atacante a buscar fallos conocidos. Ocúltela.',
      },
    },
  },
};

/** Forma de los textos de «Auditar seguridad»; los demás idiomas la cumplen. */
export type TextosR22 = typeof r22Es;

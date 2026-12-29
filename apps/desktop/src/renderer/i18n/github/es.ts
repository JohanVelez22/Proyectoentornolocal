/**
 * Textos del repositorio de cada proyecto y de GitHub (P5): diagrama de ramas y cambios, vista
 * previa de «Actualizar desde el repositorio», inicio de sesión por dispositivo, «Publicar en
 * GitHub» y avisos de GitHub, en español (forma de referencia). Cada idioma tiene su archivo
 * hermano con la misma forma; el diccionario principal de cada idioma los incorpora en `github`,
 * `errores.codigos` y `ajustes.avisos.tipos`.
 */
const plural = (n: number, uno: string, varios: string): string => `${n} ${n === 1 ? uno : varios}`;

export const githubEs = {
  codigos: {
    'git.destino_invalido':
      'El repositorio remoto cambió desde la revisión: vuelva a revisar antes de traer cambios.',
    'git.sin_seguir_pisados':
      'Hay archivos sin seguir que el avance sobrescribiría: muévalos o bórrelos antes de traer cambios. No se tocó nada.',
    'git.subir_fallo': 'No se pudo subir: {detalle}',
    'agente.ruta': 'Esa ruta no es válida dentro del proyecto: {ruta}',
    'agente.secreto': '«{ruta}» guarda claves: la IA no lo lee ni lo cambia.',
    'agente.grande': '«{ruta}» es demasiado grande para editarlo con IA.',
    'agente.binario': '«{ruta}» no es un archivo de texto en UTF-8 y se deja como está.',
    'agente.no_existe': 'No se encontró «{ruta}» en el proyecto.',
    'agente.no_se_pudo_escribir':
      'No se pudo escribir «{ruta}». Compruebe que no esté abierto en otro programa y que tenga permiso.',
    'agente.sesion_no_existe': 'Esa conversación ya no existe. Empiece una nueva.',
    'agente.cambio_fuera':
      '«{ruta}» cambió fuera de aquí y no se escribió nada encima. Pida el cambio otra vez.',
    'agente.peticion_vacia': 'Escriba qué quiere cambiar.',
    'agente.ocupado':
      'Ya hay un cambio en marcha en este proyecto. Espere a que termine o deténgalo.',
    'agente.proyecto_grande':
      'El proyecto es demasiado grande para copiarlo. Use un modelo de IA en vez de la suscripción.',
    'agente.asistente_cuota':
      '{agente} dice que se agotó el uso de su suscripción. Espere a que se renueve o elija otro.',
    'agente.asistente_sesion':
      '{agente} necesita que inicie sesión. Ábralo una vez en IA › Agentes, entre con su cuenta y vuelva.',
    'agente.asistente_fallo':
      '{agente} no pudo terminar. Compruebe que abre bien en IA › Agentes y vuelva a intentarlo.',
    'git.ruta_sin_cambios': 'Ese archivo ya no tiene cambios: actualice la lista.',
    'git.deshacer_sin_confirmar': 'Confirme antes de deshacer los cambios.',
    'git.deshacer_sin_commits':
      'Todavía no hay ningún commit al que volver: guarde primero un commit.',
    'git.deshacer_fallo': 'No se pudieron deshacer los cambios: {detalle}',
    'git.nada_que_recuperar': 'No hay nada deshecho que recuperar.',
    'git.recuperar_fallo': 'No se pudo recuperar lo deshecho (la copia sigue guardada): {detalle}',
    'github.repo_invalido':
      'Escriba el repositorio como dueño/nombre o pegue su dirección de github.com.',
    'github.limite':
      'GitHub pide esperar un poco antes de seguir consultando. Vuelva a intentarlo en unos minutos.',
    'github.repo_no_encontrado':
      'GitHub no encuentra ese repositorio: revise el nombre o si su cuenta puede verlo.',
    'github.sin_permiso': 'GitHub no permite hacer eso con su cuenta en este repositorio.',
    'github.sin_respuesta':
      'GitHub no respondió. Revise su conexión a internet e inténtelo de nuevo.',
    'github.demasiados_repos':
      'Ya sigue {maximo} repositorios, el máximo: deje de seguir alguno primero.',
    'github.respuesta_invalida':
      'Escriba la respuesta antes de publicarla (hasta 20.000 caracteres).',
    'github.confirmar_respuesta': 'Confirme que quiere publicar la respuesta en GitHub.',
    'github.gh_no_instalado': 'GitHub CLI (gh) no está instalado: instálelo primero.',
    'github.sesion_en_curso': 'Ya hay un inicio de sesión de GitHub en curso.',
    'github.sesion_fallo':
      'No se pudo completar el inicio de sesión en GitHub. Vuelva a intentarlo.',
    'github.sesion_caducada': 'El código venció antes de autorizarlo. Pida uno nuevo.',
    'github.sin_sesion': 'Inicie sesión en GitHub primero.',
    'github.cerrar_sesion_fallo': 'No se pudo cerrar la sesión de GitHub.',
    'github.url_no_permitida': 'Solo se abren direcciones de https://github.com.',
    'github.hilo_invalido': 'La notificación de GitHub no es válida.',
    'github.marcar_fallo': 'No se pudo marcar como leído en GitHub.',
    'github.nombre_invalido':
      'El nombre del repositorio solo puede llevar letras, números, «.», «-» y «_».',
    'github.ya_tiene_remoto':
      'El proyecto ya tiene un repositorio remoto: no hace falta publicarlo.',
    'github.dentro_de_otro_repo':
      'La carpeta está dentro de otro repositorio de git: publíquelo desde la carpeta principal.',
    'github.remoto_no_vacio':
      'Ya existe el repositorio {nombre} y no está vacío: no se subió nada. Elija otro nombre.',
    'github.publicar_bloqueado':
      'Se encontraron {cantidad} archivos o datos sensibles: no se subió nada.',
    'github.demasiados_archivos':
      'Hay más de {maximo} archivos: revise el .gitignore (¿faltan node_modules o vendor?).',
    'github.sin_archivos': 'Elija al menos un archivo para subir.',
    'github.archivo_no_permitido':
      'Uno de los archivos elegidos ya no se puede subir: vuelva a revisar.',
    'github.sin_identidad':
      'Git no sabe quién firma los commits: configure su nombre y su correo en git (user.name y user.email).',
    'github.confirmar_publico':
      'Confirme que cualquiera podrá ver el código antes de publicarlo en abierto.',
    'github.publicar_fallo':
      'No se pudo publicar en GitHub. Revise su conexión y vuelva a intentarlo; no se forzó nada.',
    'github.publicar_en_curso': 'Ya hay una publicación en curso.',
  },
  /** Nombre del tipo de aviso en Ajustes › Avisos. */
  tipoAviso: 'Actividad de GitHub (PR, comentarios, issues y revisiones)',
  ui: {
    conexion: {
      iniciarSesion: 'Iniciar sesión en GitHub',
      cerrarSesion: 'Cerrar sesión',
      conectadoComo: (usuario: string) => `Conectado como @${usuario}`,
      preparando: 'Preparando el inicio de sesión…',
      codigoTitulo: 'Escriba este código en GitHub',
      copiarYAbrir: 'Copiar código y abrir GitHub',
      codigoCopiado: 'Código copiado. Péguelo en la página de GitHub.',
      codigoAyuda:
        'Se abrirá github.com/login/device. Entre como prefiera (contraseña, Google, llave de acceso o verificación en dos pasos) y pegue el código. Esta ventana se actualizará sola.',
      // La hora en español termina en «p. m.»: sin esto la frase acababa en «m..».
      vence: (hora: string) => `El código vence a las ${hora.replace(/\.$/, '')}.`,
      esperando: 'Esperando a que autorice en GitHub…',
      permisos: (lista: string) =>
        `Permisos que pide GitHub CLI: ${lista}. El token queda en el almacén de credenciales del sistema; WolfCore Dev nunca lo ve.`,
      cancelado: 'Inicio de sesión cancelado.',
      conectado: (usuario: string) => `Listo: conectado como @${usuario}.`,
      cerrarTitulo: '¿Cerrar la sesión de GitHub?',
      cerrarTexto:
        'GitHub CLI olvidará su sesión en este equipo. Podrá volver a entrar cuando quiera.',
      sesionCerrada: 'Sesión de GitHub cerrada.',
      alternativaToken:
        'Si prefiere no usar GitHub CLI, puede guardar un token (se guarda cifrado).',
    },
    repositorio: {
      boton: 'Ver repositorio',
      titulo: (nombre: string) => `Repositorio de ${nombre}`,
      pestanaGrafo: 'Ramas e historial',
      pestanaCambios: 'Cambios',
      actualizar: 'Actualizar',
      cargando: 'Leyendo el repositorio…',
      sinCommits: 'Todavía no hay commits en este repositorio.',
      truncado: (n: number) => `Se muestran los últimos ${n} commits.`,
      diagrama: 'Diagrama de ramas',
      leyenda: {
        head: 'HEAD (donde está usted)',
        local: 'Rama local',
        remota: 'Rama remota',
        etiqueta: 'Etiqueta',
        fusion: 'Fusión',
      },
      ramasTitulo: 'Ramas locales',
      sigueA: (upstream: string) => `sigue a ${upstream}`,
      sinUpstream: 'sin rama remota',
      porSubir: (n: number) => plural(n, 'commit por subir', 'commits por subir'),
      porTraer: (n: number) => plural(n, 'commit por traer', 'commits por traer'),
      desaparecida: 'la rama remota ya no existe',
      actual: 'actual',
      ramasRemotasTitulo: 'Ramas solo en el remoto',
      soloRemota: 'solo en el remoto',
      commitDe: (autor: string, fecha: string) => `${autor} · ${fecha}`,
      sinCambios: 'No hay cambios: todo está guardado.',
      zonas: {
        conflicto: 'En conflicto',
        preparado: 'Preparados para el commit',
        sinPreparar: 'Sin preparar',
        sinSeguir: 'Sin seguir (nuevos)',
      },
      estados: {
        A: 'añadido',
        M: 'modificado',
        D: 'borrado',
        R: 'renombrado',
        C: 'copiado',
        T: 'tipo cambiado',
        '?': 'nuevo',
        U: 'en conflicto',
      },
      cambiosTruncados: (n: number) => `Se muestran los primeros ${n} archivos.`,
      elegirArchivo: 'Elija un archivo para ver sus cambios.',
      binario: 'Archivo binario: no se puede mostrar.',
      sensible: 'Archivo con credenciales: su contenido no se muestra por seguridad.',
      diffTruncado: 'El cambio es muy largo: se muestra solo el principio.',
      renombradoDesde: (origen: string) => `antes: ${origen}`,
    },
    actualizar: {
      titulo: 'Actualizar desde el repositorio',
      comprobando: 'Comprobando el repositorio remoto…',
      alDia: (upstream: string) => `Ya está al día: no hay cambios nuevos en ${upstream}.`,
      avance: (n: number, upstream: string) =>
        `Hay ${plural(n, 'commit nuevo', 'commits nuevos')} en ${upstream}. Se traerán con avance rápido, sin tocar sus archivos.`,
      yMas: (n: number) => `y ${n} más`,
      divergida: (adelante: number, atras: number) =>
        `Su rama y la remota tienen commits distintos (${adelante} suyos y ${atras} remotos). No se puede avanzar sin fusionar: resuélvalo con git. No se tocó nada.`,
      cambiosLocales: (n: number) =>
        `Tiene ${plural(n, 'archivo', 'archivos')} con cambios sin guardar. Guárdelos (commit) o descártelos antes de traer cambios. No se tocó nada.`,
      sinUpstream: 'Esta rama no sigue a ninguna rama remota: no hay de dónde traer cambios.',
      sinRama: 'El repositorio está en un commit suelto (sin rama): no hay nada que traer.',
      traer: (n: number) => `Traer ${plural(n, 'commit', 'commits')}`,
      nota: 'Nunca se fuerza nada: solo se avanza si no hay conflictos.',
    },
    publicar: {
      sugerencia: 'Este proyecto aún no está en GitHub.',
      boton: 'Publicar en GitHub',
      titulo: 'Publicar en GitHub',
      intro:
        'Cree un repositorio en GitHub con este proyecto. Antes de subir nada se revisa que no haya contraseñas, claves ni otros datos sensibles.',
      conectarPrimero: 'Para publicar, primero conecte su cuenta de GitHub.',
      nombre: 'Nombre del repositorio',
      nombreAyuda: 'Letras, números, «.», «-» y «_».',
      visibilidad: 'Visibilidad',
      privado: 'Privado (recomendado)',
      privadoAyuda: 'Solo usted y las personas que invite podrán verlo.',
      publico: 'Público',
      publicoAyuda: 'Cualquier persona en internet podrá ver el código.',
      publicoTitulo: '¿Publicar el código en abierto?',
      publicoTexto:
        'Cualquier persona en internet podrá ver, descargar y copiar todo el código que suba. Revise que no haya datos privados. ¿Seguro que lo quiere público?',
      publicoSi: 'Sí, hacerlo público',
      publicoNo: 'Mantener privado',
      revisando: 'Revisando el proyecto…',
      revisar: 'Revisar de nuevo',
      archivosTitulo: 'Archivos que se subirán',
      elegidos: (n: number, total: number) => `${n} de ${total} elegidos`,
      elegirTodo: 'Elegir todo',
      quitarTodo: 'Quitar todo',
      conHistorial:
        'El proyecto ya tiene historial: se subirán sus commits tal como están. Para quitar un archivo del historial, hágalo con git antes de publicar.',
      hallazgosTitulo: 'Se encontraron datos sensibles: no se puede publicar',
      hallazgosTexto:
        'Quite la marca de estos archivos (o bórrelos del proyecto) y vuelva a revisar:',
      hallazgosHistorial:
        'Estos archivos estuvieron en el historial de git: aunque ya no estén, se subirían. Límpielos del historial antes de publicar.',
      omitidosTitulo: 'Se dejaron sin marcar por seguridad',
      omitidosTexto:
        'Estos archivos parecen tener datos sensibles y no se subirán. Revise su contenido antes de marcarlos.',
      motivos: {
        archivo_sensible: 'archivo con credenciales o claves',
        clave_privada: 'clave privada',
        token: 'posible token o clave',
        volcado_sql: 'volcado de base de datos',
        respaldo: 'copia de seguridad',
        historial: 'estuvo en el historial de git',
      },
      detectores: {
        privada: 'clave privada',
        github: 'token de GitHub',
        aws: 'clave de AWS',
        slack: 'token de Slack',
        stripe: 'clave de Stripe',
        anthropic: 'clave de Anthropic',
        openai: 'clave de OpenAI',
        google: 'clave de Google',
        gitlab: 'token de GitLab',
        npm: 'token de npm',
        huggingface: 'token de Hugging Face',
        telegram: 'token de Telegram',
        asignacion: 'valor secreto',
        url: 'usuario y clave en una dirección',
      } as Record<string, string>,
      linea: (n: number) => `línea ${n}`,
      gitignoreTitulo: '.gitignore propuesto',
      gitignoreAyuda:
        'El proyecto no tiene .gitignore. Este es el propuesto y puede editarlo. Los secretos, las claves, las dependencias (node_modules, vendor) y los respaldos siempre quedan excluidos.',
      bloqueos: {
        tiene_remoto: 'Este proyecto ya tiene un repositorio remoto.',
        dentro_de_otro_repo:
          'La carpeta está dentro de otro repositorio de git: publíquelo desde la carpeta principal.',
        cambios_locales: 'Hay cambios sin guardar: haga commit antes de publicar.',
        demasiados: (maximo: number) =>
          `Hay más de ${maximo} archivos: revise el .gitignore (¿faltan node_modules o vendor?).`,
      },
      siguiente: 'Siguiente',
      volver: 'Volver',
      confirmarTitulo: 'Confirmar la publicación',
      resumenRepo: (nombre: string, visibilidad: string) =>
        `Repositorio: ${nombre} (${visibilidad})`,
      resumenArchivos: (n: number) => `Se subirán ${plural(n, 'archivo', 'archivos')}:`,
      resumenPush: (rama: string) =>
        `Se hará un push normal de la rama ${rama}. Nunca se fuerza nada.`,
      visibilidades: { privado: 'privado', publico: 'público' },
      publicarAhora: 'Publicar ahora',
      pasos: {
        revisar: 'Revisando los archivos…',
        preparar: 'Preparando el primer commit…',
        crear: 'Creando el repositorio en GitHub…',
        subir: 'Subiendo los archivos…',
      },
      hecho: 'Publicado en GitHub',
      hechoTexto: (url: string) => `El proyecto ya está en ${url}.`,
      abrir: 'Abrir en GitHub',
    },
    avisos: {
      titulo: 'Avisos de GitHub',
      texto:
        'Muestra en el Centro de avisos las novedades de sus pull requests, comentarios, issues y revisiones. Solo lee: consulta GitHub cada pocos minutos con su sesión de GitHub CLI. Apagado por omisión.',
      activar: 'Recibir avisos de GitHub',
      ultima: (hora: string) => `Última consulta: ${hora}.`,
      cada: (n: number) => `Se consulta cada ${plural(n, 'minuto', 'minutos')}.`,
      sinSesion:
        'Inicie sesión en GitHub (Proyectos › Agregar proyecto › GitHub) para recibir avisos.',
      fallo: 'No se pudo consultar GitHub; se volverá a intentar más tarde.',
      abrir: 'Abrir en GitHub',
      marcarLeido: 'Marcar como leído en GitHub',
      marcado: 'Marcado como leído en GitHub.',
    },
  },
};

/**
 * Exportar e importar UN proyecto en un archivo `.wolfcore`: el diálogo de exportar de la tarjeta
 * del proyecto y el asistente «Importar proyecto WolfCore» de Proyectos. Los nombres de programas
 * y de archivos (`.env`, `vendor`, Composer…) no se traducen.
 */
export const exportarProyectoEs = {
  codigos: {
    'portable.destino_invalido': 'Elija dónde guardar el archivo .wolfcore desde el diálogo.',
    'portable.sin_carpeta': 'La carpeta del proyecto ya no existe.',
    'portable.clave_requerida':
      'Hace falta una contraseña: el .env y la base cifrada solo viajan o se abren con ella.',
    'portable.clave_incorrecta':
      'La contraseña no es la de este archivo. No se cambió nada en este equipo.',
    'portable.no_existe': 'El archivo ya no está donde se eligió.',
    'portable.danado':
      'El archivo no es un proyecto de WolfCore Dev válido o está dañado. No se cambió nada.',
    'portable.version_no_soportada':
      'El archivo se creó con una versión más nueva de WolfCore Dev (formato {version}). Actualice la aplicación para importarlo.',
    'portable.demasiado_grande': 'El proyecto supera el tamaño máximo permitido ({maximo}).',
    'portable.demasiados_archivos': 'El proyecto tiene demasiados archivos (máximo {maximo}).',
    'portable.sin_confirmar': 'Falta confirmar la importación.',
    'portable.dominio_ocupado': 'El dominio {dominio} ya lo usa otro proyecto: elija otro.',
    'portable.origen_invalido': 'Este archivo no permite traer los archivos de esa forma.',
    'portable.carpeta_invalida':
      'Esa carpeta no sirve: elija otra que no sea del sistema y un nombre sin barras ni puntos al final.',
    'portable.carpeta_en_uso': 'Esa carpeta ya es de otro proyecto.',
    'portable.carpeta_no_vacia':
      'La carpeta de destino ya existe y no está vacía: elija otro nombre u otra carpeta.',
    'portable.sin_puerto': 'El proyecto necesita un puerto y el archivo no lo trae.',
    'portable.base_invalida': 'El nombre de la base de datos no es válido.',
    'portable.base_existe':
      'Ya existe una base llamada {nombre}: escriba otro nombre para no pisarla.',
    'portable.en_curso': 'Ya hay una exportación o importación de proyecto en curso.',
  },
  ui: {
    menu: 'Exportar proyecto…',
    exportar: {
      titulo: (nombre: string) => `Exportar «${nombre}»`,
      intro:
        'Se guarda un único archivo .wolfcore para abrir este proyecto en otro equipo con WolfCore Dev.',
      siempre: 'Siempre se incluye',
      siempreTexto:
        'Nombre, dominio y extensión; tipo y framework; versión de PHP y de Node y extensiones de PHP; servidor web, carpeta pública y opciones del sitio (HTTPS, subdominios, Xdebug, php.ini propio); motor y versión de la base de datos.',
      nunca:
        'Nunca se incluyen las claves de WolfCore Dev, sus tokens ni las contraseñas de sus servicios.',
      opcional: 'Elija qué más incluir',
      base: 'Volcado de la base de datos',
      baseDetalle: (nombre: string, tamano: string) => `Base ${nombre} (${tamano}).`,
      baseApagada:
        'La base no está en un servidor encendido de WolfCore Dev: enciéndalo para poder incluirla.',
      sinBase: 'Este proyecto no tiene una base de datos relacionada.',
      archivos: 'Archivos del proyecto',
      archivosDetalle: (total: number, tamano: string, fuera: number) =>
        `${total} archivos (${tamano}). Quedan fuera ${fuera}: vendor, node_modules, cachés, registros y archivos con secretos.`,
      gitConRepositorio: 'No hay un remoto de Git: la carpeta .git viaja con los archivos.',
      gitSinRepositorio: (remoto: string, rama: string) =>
        `La carpeta .git no viaja: se guarda la dirección del remoto (${remoto}) y la rama (${rama}).`,
      env: 'Archivo .env, cifrado con contraseña',
      envAviso:
        'El .env puede contener contraseñas y claves. Solo viaja cifrado con la contraseña que escriba aquí; quien reciba el archivo la necesitará.',
      envSinMarcar: {
        archivo: 'Sin marcar, se exporta la plantilla .env.example.',
        claves: 'Sin marcar, se exportan solo los nombres de las variables, sin sus valores.',
        ninguno: 'Este proyecto no tiene .env.',
      },
      clave: 'Contraseña',
      claveOpcional: 'Contraseña (opcional)',
      claveRepetir: 'Repita la contraseña',
      claveAyuda:
        'Mínimo 10 caracteres. No se guarda en ningún sitio: si la olvida, lo cifrado no se podrá recuperar.',
      claveBase: 'Con contraseña, el volcado de la base también viaja cifrado.',
      claveCorta: 'La contraseña debe tener al menos 10 caracteres.',
      claveDistinta: 'Las dos contraseñas no coinciden.',
      vista: 'Vista previa',
      calculando: 'Calculando…',
      tamano: (tamano: string) => `Tamaño aproximado: ${tamano} sin comprimir.`,
      entra: {
        datos: 'Datos y configuración del proyecto',
        base: 'Volcado de la base de datos',
        baseCifrada: 'Volcado de la base de datos (cifrado)',
        archivos: (total: number) => `${total} archivos del proyecto`,
        repositorio: 'Carpeta .git',
        envCifrado: '.env cifrado',
        envEjemplo: 'Plantilla del .env, sin secretos',
      },
      exportarBoton: 'Exportar…',
      exportando: 'Exportando…',
      fases: {
        archivos: 'Reuniendo los archivos…',
        base: 'Volcando la base de datos…',
        empaquetar: 'Creando el archivo…',
      },
      hecho: (archivo: string, tamano: string) => `Proyecto exportado en ${archivo} (${tamano}).`,
      avisos: {
        base_no_incluida: 'La base de datos no se incluyó: no estaba disponible.',
        base_fallo: 'No se pudo volcar la base de datos; el archivo se creó sin ella.',
        env_no_incluido: 'El .env no se incluyó: el proyecto no tiene uno.',
      },
    },
    importar: {
      boton: 'Importar proyecto WolfCore…',
      titulo: 'Importar un proyecto WolfCore',
      soltar: 'Suelte aquí el archivo .wolfcore para importarlo',
      pasos: {
        archivo: 'Archivo',
        archivos: 'Archivos',
        dominio: 'Dominio',
        requisitos: 'Requisitos',
        opciones: 'Opciones',
        resumen: 'Resumen',
      },
      archivo: {
        texto:
          'Elija el archivo .wolfcore que se exportó en otro equipo. Se revisa entero antes de cambiar nada y nunca se ejecuta nada de lo que trae.',
        elegir: 'Elegir archivo…',
        cambiar: 'Elegir otro archivo',
        ninguno: 'Ningún archivo elegido.',
        leyendo: 'Leyendo y comprobando el archivo…',
        origen: (fecha: string, version: string) =>
          `Exportado el ${fecha} con WolfCore Dev ${version}.`,
        ignoradas: (n: number) =>
          `Se ignorarán ${n} entradas del archivo que no pertenecen a un proyecto.`,
        trae: 'Qué trae',
        proyecto: (nombre: string, tipo: string) => `Proyecto ${nombre} (${tipo})`,
        php: (version: string) => `PHP ${version}`,
        node: (version: string) => `Node.js ${version}`,
        base: (motor: string, nombre: string) => `Base de datos ${nombre} (${motor})`,
        baseSinVolcado: 'sin volcado',
        baseCifrada: 'volcado cifrado',
        baseEnClaro: 'con volcado',
        archivos: (total: number, tamano: string) => `${total} archivos (${tamano})`,
        sinArchivos: 'No trae los archivos del proyecto.',
        remoto: (remoto: string) => `Remoto de Git: ${remoto}`,
        env: {
          cifrado: '.env cifrado con contraseña',
          ejemplo: 'Plantilla del .env, sin secretos',
          ninguno: 'Sin .env',
        },
      },
      archivos: {
        titulo: '¿De dónde salen los archivos del proyecto?',
        origenes: {
          paquete: 'Extraerlos del archivo',
          clonar: 'Clonarlos del remoto de Git guardado',
          carpeta: 'Ya los tengo en una carpeta de este equipo',
        },
        gitClonarDetalle: (remoto: string, rama: string) => `${remoto} (rama ${rama})`,
        carpetaPadre: 'Carpeta donde se creará el proyecto',
        carpetaExistente: 'Carpeta del proyecto',
        elegirCarpeta: 'Elegir carpeta…',
        sinCarpeta: 'Ninguna carpeta elegida.',
        nombre: 'Nombre de la carpeta nueva',
        nombreInvalido:
          'Escriba un nombre de carpeta sin barras, sin dos puntos y sin punto final.',
        destino: (ruta: string) => `Se creará ${ruta}.`,
        noSeToca: 'No se borra ni se sobrescribe ningún archivo que ya exista en esa carpeta.',
      },
      dominio: {
        titulo: 'Dominio en este equipo',
        nombre: 'Nombre',
        ocupado: (original: string) =>
          `${original} ya lo usa otro proyecto de este equipo: se propone otro nombre.`,
        resultado: (dominio: string) => `El proyecto abrirá en ${dominio}.`,
        invalido: 'Escriba un nombre con letras, números o guiones.',
        faltaConfirmar: 'Marque la casilla para confirmar esa extensión.',
      },
      requisitos: {
        texto:
          'Esto es lo que el proyecto necesita en este equipo. Puede instalar ahora lo que falta o seguir e instalarlo después desde Servicios.',
        seguirSin:
          'Falta algo por instalar: el proyecto se creará, pero no abrirá hasta instalarlo.',
      },
      opciones: {
        titulo: 'Qué hacer al importar',
        base: 'Restaurar la base de datos',
        baseNombre: 'Nombre de la base en este equipo',
        baseNoSePisa: 'Nunca se sobrescribe una base que ya exista.',
        baseNombreInvalido: 'Use solo letras, números, guiones y guion bajo (máximo 64).',
        env: 'Usar el .env del archivo',
        envAjuste:
          'El .env se ajusta a este equipo (dirección del sitio y servidor y puerto de la base), con una copia previa si ya existía.',
        envEjemplo:
          'Sin el .env del archivo se usa la plantilla y tendrá que completar sus valores.',
        clave: 'Contraseña del archivo',
        claveAyuda:
          'La que se escribió al exportar. Hace falta para el .env y para la base cifrada.',
        composer: 'Ejecutar composer install',
        npm: 'Ejecutar npm install',
        sinScripts:
          'Por seguridad se instalan sin ejecutar los scripts del proyecto. Revise el código y ejecútelos usted si confía en él.',
        confirmar: 'Entiendo que se creará el proyecto en este equipo con lo que trae el archivo.',
        importarBoton: 'Importar proyecto',
        faltaClave: 'Escriba la contraseña del archivo o desmarque el .env y la base.',
        faltaConfirmar: 'Marque la casilla de confirmación.',
      },
      progreso: {
        titulo: 'Importando el proyecto…',
        noCierre: 'No cierre WolfCore Dev mientras termina.',
        fases: {
          validar: 'Comprobando el archivo…',
          archivos: 'Preparando los archivos…',
          env: 'Preparando el .env…',
          sitio: 'Creando el sitio…',
          base: 'Restaurando la base de datos…',
          dependencias: 'Instalando dependencias…',
        },
      },
      resumen: {
        listo: (dominio: string) => `El proyecto quedó importado en ${dominio}.`,
        parcial: 'La importación terminó con cosas por revisar.',
        sinSitio: 'Los archivos quedaron en su carpeta, pero el sitio no se pudo crear.',
        carpeta: (ruta: string) => `Carpeta: ${ruta}`,
        copiaEnv: (ruta: string) => `Copia del .env anterior: ${ruta}`,
        hecho: 'Qué quedó listo',
        falta: 'Qué falta por hacer',
        nadaPendiente: 'No queda nada pendiente.',
        pasos: {
          archivos: 'Archivos del proyecto',
          env: 'Archivo .env',
          sitio: 'Sitio y dominio',
          base: 'Base de datos',
          composer: 'composer install',
          npm: 'npm install',
        },
        estados: { listo: 'Listo', omitido: 'Sin hacer', fallo: 'Falló' },
        motivos: {
          no_pedido: 'no se pidió',
          no_viene: 'el archivo no lo trae',
          sin_servidor: 'no hay un servidor de ese motor instalado',
          base_existe: 'ya existía una base con ese nombre y no se tocó',
          sin_sitio: 'el sitio no se creó',
          sin_env: 'el proyecto no tiene .env',
          ya_habia_env: 'la carpeta ya tenía un .env y se conservó',
          sin_composer_json: 'no hay composer.json',
          sin_package_json: 'no hay package.json',
          error: 'hubo un error',
        },
        pendientes: {
          confiar:
            'El proyecto llegó de otro equipo y está sin confiar: revise su código y márquelo como de confianza para usar sus comandos y procesos.',
          subdominios: 'Los subdominios no se crearon: añádalos en Editar proyecto.',
          extensiones_php: (lista: string) =>
            `Active estas extensiones de PHP que usaba el proyecto: ${lista}.`,
          php_ini:
            'Algunos ajustes de php.ini del archivo no se aplicaron por seguridad: revíselos en Editar proyecto.',
          xdebug: 'Xdebug llegó apagado: actívelo en Editar proyecto si lo necesita.',
          apache: 'El proyecto usaba Apache, que no está instalado: se creó con Nginx.',
          env_revisar: 'Complete los valores del .env: se creó a partir de la plantilla.',
          wp_config: 'Revise los datos de la base en wp-config.php.',
          dependencias: 'Instale las dependencias del proyecto (Composer o npm).',
          sin_scripts:
            'Las dependencias se instalaron sin ejecutar scripts: ejecútelos usted si confía en el proyecto.',
          usuario_bd:
            'No se pudo crear el usuario propio de la base: el .env conserva el anterior.',
          repositorio_sin_remoto:
            'El repositorio de Git llegó sin remoto ni ganchos: configure el remoto si lo necesita.',
        },
        abrir: 'Abrir el sitio',
      },
      siguiente: 'Siguiente',
      atras: 'Atrás',
    },
  },
};

export type TextosExportarProyecto = typeof exportarProyectoEs;

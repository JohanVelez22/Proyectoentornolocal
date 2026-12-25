/**
 * Textos de las instalaciones con UN botón (P2): winget, PowerShell 7, «instalar lo que falta»,
 * el filtro por sistema de «Personalizar terminal», LM Studio, los agentes con interfaz y
 * OmniRoute. Los nombres de los programas son marcas: no se traducen.
 */
export const instalacionesEs = {
  codigos: {
    'herramientas.instalacion_cancelada':
      'Se canceló el permiso de administrador: no se instaló nada.',
    'ia.lmstudio_sin_cli':
      'No se encontró la herramienta lms de LM Studio: abra LM Studio una vez y vuelva a intentarlo.',
    'ia.catalogo_sin_red':
      'No se pudo leer el catálogo en línea: se sigue usando el que ya tiene la aplicación.',
    'ia.catalogo_invalido':
      'La respuesta del catálogo en línea no es válida o es demasiado grande: se descartó y se sigue usando el que ya tiene la aplicación.',
    'ia.lmstudio_descarga_fallo': 'LM Studio no pudo descargar el modelo (código {codigo}).',
    'ia.explorador_nombre': 'El nombre del modelo no es válido.',
    'ia.servidor_imagen':
      'No se pudo conectar con el servidor local de imágenes. Compruebe que ComfyUI o Stable Diffusion WebUI está en marcha y vuelva a intentarlo.',
    'ia.respuesta_grande':
      'El proveedor devolvió una imagen demasiado grande. Pruebe con un tamaño menor o con otro proveedor.',
    'ia.imagen_no_generada': 'El proveedor no devolvió ninguna imagen.',
    'ia.sin_modelo_imagen':
      'Este proveedor no tiene ningún modelo que genere imágenes: elija otro o instale uno que las admita.',
    'ia.lmstudio_servidor_fallo': 'No se pudo iniciar el servidor de LM Studio (código {codigo}).',
    'ia.lmstudio_sin_app': 'No se encontró LM Studio en este equipo.',
  },
  ui: {
    winget: {
      instalar: 'Instalar',
      actualizar: 'Actualizar',
      seEjecutara: 'WolfCore Dev ejecutará exactamente este comando:',
      confirmar: 'Sí, instalar',
      ejecutando: (s: number) =>
        `Instalando… (${s} s). Puede tardar unos minutos: no cierre WolfCore Dev.`,
      hecho: 'Instalación terminada.',
      yaEstaba: 'Ya estaba instalado y al día.',
      fallo: 'La instalación no terminó bien: revise el aviso con el detalle.',
      verSalida: 'Ver la salida del instalador',
      sinWinget:
        'Este equipo no tiene winget (Instalador de aplicaciones): instálelo desde Microsoft Store.',
      instalado: 'Instalado',
      noInstalado: 'Sin instalar',
      paginaOficial: 'Página oficial',
    },
    progreso: {
      fases: {
        preparando: 'Preparando…',
        descargando: 'Descargando…',
        verificando: 'Verificando la descarga…',
        instalando: 'Instalando…',
      },
      bytes: (hecho: string, total: string) => `${hecho} / ${total}`,
      porcentaje: (n: number) => `${n} %`,
      segundos: (s: number) => `${s} s`,
      etiqueta: 'Progreso de la instalación',
      aviso: 'Puede tardar unos minutos: no cierre WolfCore Dev.',
      desinstalar: {
        fases: {
          deteniendo: 'Deteniendo…',
          quitando: 'Quitando archivos…',
          limpiando: 'Limpiando…',
        },
        etiqueta: 'Progreso de la desinstalación',
        aviso: 'Puede tardar un poco: no cierre WolfCore Dev.',
      },
    },
    pwsh: {
      titulo: 'PowerShell 7',
      intro:
        'La versión moderna de PowerShell. Windows trae Windows PowerShell 5.1; varias piezas de esta página (como CompletionPredictor) necesitan PowerShell 7.',
      instalada: (v: string) => `Instalada: ${v}`,
      instaladaSinVersion: 'Instalada',
      noInstalada: 'No instalada',
      ultima: (v: string) => `Última publicada: ${v}`,
      sinUltima: 'No se pudo consultar la última versión (sin conexión).',
      desactualizada: 'Hay una versión más nueva',
      alDia: 'Al día',
      instalar: 'Instalar PowerShell 7',
      actualizar: 'Actualizar PowerShell 7',
      viaWinget:
        'Se instala con winget, solo para su usuario y sin permiso de administrador. Se ejecutará este comando:',
      viaMsi:
        'Este equipo no tiene winget: se usará el instalador MSI oficial de PowerShell. Estos son los pasos:',
      pasoDescargar: 'Descargar el MSI oficial del release de github.com/PowerShell/PowerShell.',
      pasoHuella:
        'Comprobar su SHA-256 con el archivo hashes.sha256 del mismo release. Sin huella no se instala.',
      pasoMsiexec:
        'Ejecutar msiexec /package <MSI> /quiet /norestart con permiso de administrador (Windows lo pedirá una vez).',
      hecho: 'Listo. Abra una terminal nueva para usar PowerShell 7.',
      hechoMsi: (v: string) =>
        `PowerShell ${v} quedó instalado. Abra una terminal nueva para usarlo.`,
    },
    pasos: {
      titulo: 'Instalar todo lo que falta',
      ayuda:
        'Revise los comandos: al confirmar, WolfCore Dev los ejecuta uno tras otro, sin permiso de administrador, y le muestra cómo va cada uno.',
      boton: (n: number) => `Instalar lo que falta (${n})`,
      nada: 'No falta nada que se pueda instalar desde aquí.',
      confirmar: 'Sí, ejecutar los comandos',
      progreso: (i: number, n: number) => `Paso ${i} de ${n}`,
      estado: {
        pendiente: 'Pendiente',
        enCurso: 'En curso…',
        ok: 'Hecho',
        fallo: 'Falló',
      },
      terminado: (ok: number, n: number) => `Terminado: ${ok} de ${n} instalados.`,
    },
    filtro: {
      otroSistema: (sistema: string) =>
        `Este equipo no es ${sistema}: WolfCore Dev solo instala en el sistema donde está abierto. En su equipo con ${sistema}, use los comandos de la guía de arriba.`,
      linuxSinWsl:
        'Para instalar en Linux desde este equipo hace falta una distribución de WSL: créela con la herramienta WSL.',
    },
    lmStudio: {
      instalarAyuda:
        'LM Studio no está instalado. Se instala con winget (ElementLabs.LMStudio), solo para su usuario:',
      sinCli:
        'LM Studio está instalado, pero todavía no creó su herramienta lms. Ábralo desde aquí y WolfCore Dev lo comprobará solo.',
      iniciar: 'Iniciar servidor',
      iniciarAyuda:
        'Arranca el servidor de LM Studio solo en 127.0.0.1:1234 (no se ve desde otros equipos). Se ejecutará:',
      iniciando: (s: number) => `Iniciando el servidor… (${s} s)`,
      iniciado: 'Servidor de LM Studio iniciado en 127.0.0.1:1234.',
      abrir: 'Abrir LM Studio',
      abriendo: 'Abriendo LM Studio…',
      esperandoCli: (s: number) => `Esperando a que LM Studio termine de prepararse… (${s} s)`,
      noAparecio:
        'LM Studio todavía no creó su herramienta lms. Déjelo terminar de cargar y pulse «Volver a comprobar».',
      abrirFallo: 'No se pudo abrir LM Studio.',
      listo: 'Listo: la herramienta lms ya está disponible.',
    },
    agentes: {
      grupoCli: 'De consola (CLI)',
      grupoCliAyuda:
        'Se usan desde una terminal. Los paquetes de npm se instalan con el Node de WolfCore Dev; Antigravity CLI, con winget.',
      grupoGui: 'Con interfaz (GUI)',
      grupoGuiAyuda:
        'Aplicaciones de escritorio. Se instalan con winget desde su paquete oficial, que trae su huella verificada.',
      sinHermes:
        'Hermes Agent no tiene una aplicación de escritorio en winget y su instalador es un script sin huella publicada: WolfCore Dev no lo ejecuta. Siga su guía oficial.',
    },
    locales: {
      puerto: 'Puerto',
      guardarPuerto: 'Guardar puerto',
      puertoGuardado: (p: number) => `Puerto ${p} guardado: se usa la próxima vez que se inicie.`,
      autoIniciar: 'Encender al iniciar WolfCore Dev',
      ayuda:
        'Siempre solo en 127.0.0.1 (no se ve desde otros equipos). El puerto va de 1024 a 65535 y debe estar libre.',
    },
    omni: {
      instalar: 'Instalar OmniRoute',
      instalarAyuda:
        'Se instala con el Node de WolfCore Dev en su propia carpeta (no toca su npm global). Después se comprueba solo.',
      instalado: 'Comprobado: OmniRoute está instalado. Ya puede iniciarlo.',
    },
  },
};

export type TextosInstalaciones = typeof instalacionesEs;

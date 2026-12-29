/** Textos de «Optimizar Windows» (R29): ajustes reversibles de privacidad, rendimiento y servicios. */
export const r29Es = {
  optimizar: {
    irLimpiezaDisco: 'Liberar espacio en disco',
    titulo: 'Optimizar Windows',
    intro:
      'Ajustes REVERSIBLES para un Windows más ligero y privado, pensados para un equipo de desarrollo. Antes de aplicar nada se guarda el estado anterior y se le muestra una vista previa; «Deshacer» lo restaura.',
    noWindows: 'Esta herramienta es solo para Windows.',

    guiaTitulo: 'Cómo funciona y qué NO toca',
    guia1:
      'Elija los ajustes que quiera y pulse «Aplicar»: WolfCore Dev guarda primero el estado anterior y le pide una confirmación que LISTA todo lo que va a cambiar.',
    guia2:
      'Los ajustes de privacidad y de aspecto no piden permiso de administrador. Los de servicios y energía sí: se aplican todos juntos con UN solo aviso de administrador.',
    guia3:
      '«Deshacer» restaura exactamente el estado que había antes de la última vez que aplicó (valor y tipo originales, o se borra lo que no existía).',
    guia4:
      'Los cambios de aspecto y privacidad se ven del todo al reiniciar el Explorador o cerrar sesión. Puede usar el botón «Reiniciar Explorador» cuando quiera.',
    guia5:
      'NUNCA toca la seguridad: ni Defender, ni el Firewall, ni el Control de cuentas (UAC), ni Windows Update, ni SmartScreen, ni el aislamiento del núcleo, ni BitLocker, ni el archivo «hosts».',

    cargando: 'Leyendo el estado actual…',
    catPrivacidad: 'Privacidad',
    catVisual: 'Rendimiento visual',
    catServicios: 'Servicios prescindibles',
    catEnergia: 'Energía',
    catRendimiento: 'Rendimiento',
    catComodidad: 'Comodidad',

    sinAdmin: 'Sin administrador',
    necesitaAdmin: 'Pide administrador',
    yaAplicado: 'Ya aplicado',
    noDisponible: 'No disponible en este equipo',

    seleccionarTodo: 'Seleccionar todo',
    seleccionarMinimo: 'Solo lo mínimo',
    limpiar: 'Quitar selección',
    aplicar: 'Aplicar seleccionados',
    deshacer: 'Deshacer el último cambio',
    reiniciarExplorador: 'Reiniciar el Explorador',

    reversibleNota:
      'Todo es reversible: se guarda el estado anterior y «Deshacer» lo restaura. Nada se aplica sin su confirmación.',
    reinicioNota:
      'Algunos cambios de aspecto se ven del todo al reiniciar el Explorador o cerrar sesión.',
    nadaSeleccionado: 'Elija al menos un ajuste.',
    aplicadoOk: 'Ajustes aplicados.',
    deshechoOk: 'Se restauró el estado anterior.',
    exploradorOk: 'Explorador reiniciado.',
    cancelado: 'Cancelado; no se cambió nada.',
    denegado: 'No se confirmó, así que no se cambió nada.',
    aislado: 'Bloqueado: es una carpeta de datos de prueba, así que no se cambió nada real.',
    error: 'No se pudo completar la operación.',
    ignorados:
      'Algunas entradas guardadas no eran válidas y se dejaron sin tocar (no se cambió nada fuera de la lista).',
    minimoEtiqueta: 'Incluido en «Solo lo mínimo»',
    deshacerTitulo: 'Deshacer: esto se restaurará',
    deshacerNada: 'Todavía no hay nada que deshacer.',

    // Nombre, detalle y riesgo de cada ajuste (por ID).
    ajPublicidadNombre: 'Identificador de publicidad',
    ajPublicidadDetalle: 'Apaga el identificador que usan las apps para personalizar anuncios.',
    ajPublicidadRiesgo: 'Sin riesgo; los anuncios serán menos personalizados.',
    ajExperienciasNombre: 'Experiencias personalizadas',
    ajExperienciasDetalle:
      'Apaga el uso de datos de diagnóstico para personalizar consejos y anuncios. No afecta a las actualizaciones.',
    ajExperienciasRiesgo: 'Sin riesgo.',
    ajRegistroAppsNombre: 'Registro de apps abiertas',
    ajRegistroAppsDetalle: 'Deja de registrar las apps que abre para proponerlas en Inicio.',
    ajRegistroAppsRiesgo: 'Sin riesgo; el menú Inicio deja de sugerir apps recientes.',
    ajContenidoNombre: 'Contenido y apps sugeridas',
    ajContenidoDetalle:
      'Quita el contenido sugerido y las apps promocionadas del menú Inicio y de Configuración.',
    ajContenidoRiesgo: 'Sin riesgo.',
    ajTransparenciaNombre: 'Transparencias',
    ajTransparenciaDetalle: 'Quita los efectos de transparencia para aligerar la composición.',
    ajTransparenciaRiesgo: 'Solo estético.',
    ajAnimacionesNombre: 'Animaciones',
    ajAnimacionesDetalle:
      'Quita las animaciones al minimizar/maximizar ventanas y las de la barra de tareas.',
    ajAnimacionesRiesgo: 'Solo estético; la interfaz se siente más rápida.',
    ajXboxNombre: 'Servicios de Xbox',
    ajXboxDetalle:
      'Pone en «Manual» los servicios de Xbox, que un entorno de desarrollo no necesita en segundo plano.',
    ajXboxRiesgo: 'Sin riesgo: si usa Xbox o la Game Bar, se inician cuando hacen falta.',
    ajMapasNombre: 'Descarga de mapas',
    ajMapasDetalle: 'Pone en «Manual» el servicio de descarga de mapas sin conexión.',
    ajMapasRiesgo: 'Sin riesgo si no usa mapas sin conexión.',
    ajTelemetriaNombre: 'Telemetría (DiagTrack)',
    ajTelemetriaDetalle:
      'Pone en «Manual» el servicio de telemetría de Windows (Experiencias del usuario conectado).',
    ajTelemetriaRiesgo:
      'Sin riesgo; se mantiene la telemetría mínima que exige Windows, nunca se desactiva del todo.',
    ajFaxNombre: 'Servicio de fax',
    ajFaxDetalle: 'Pone en «Manual» el servicio de fax, que un entorno de desarrollo no usa.',
    ajFaxRiesgo: 'Sin riesgo si no envía faxes desde este equipo.',
    ajSysmainNombre: 'SysMain (Superfetch)',
    ajSysmainDetalle:
      'Pone en «Manual» SysMain. Solo se ofrece si el disco de Windows es SSD, donde su precarga apenas ayuda.',
    ajSysmainRiesgo: 'Sin riesgo en discos SSD; en discos mecánicos ni se ofrece.',
    ajUltimoAccesoNombre: 'Marca de último acceso NTFS',
    ajUltimoAccesoDetalle:
      'Desactiva la marca de «último acceso» en NTFS: Windows deja de escribir la fecha cada vez que se lee un archivo.',
    ajUltimoAccesoRiesgo:
      'Sin riesgo en el uso normal; alguna copia de seguridad que mire esa fecha podría notarlo.',
    ajPolTelemetriaNombre: 'Telemetría de Windows al mínimo',
    ajPolTelemetriaDetalle:
      'Fija la directiva de datos de diagnóstico en «Requerido» (el nivel básico, el mínimo en Windows 11 Pro). No la apaga: el nivel 0 es solo para ediciones Enterprise y afectaría a la entrega de actualizaciones.',
    ajPolTelemetriaRiesgo:
      'Sin riesgo para la seguridad; nunca desactiva las actualizaciones. Al ser una directiva, Configuración mostrará «Algunas opciones las gestiona su organización».',
    ajCopilotNombre: 'Quitar Windows Copilot',
    ajCopilotDetalle:
      'Aplica la directiva que desactiva Windows Copilot (el asistente de IA integrado) en todo el sistema. Efecto limitado en versiones recientes (24H2/25H2): ahí la app Copilot se desinstala aparte.',
    ajCopilotRiesgo:
      'Sin riesgo; solo quita el botón y el panel de Copilot. Reversible con «Deshacer».',
    ajRecallNombre: 'Desactivar el análisis de Recall',
    ajRecallDetalle:
      'Aplica DisableAIDataAnalysis: Windows deja de analizar instantáneas para Recall. No elimina el componente.',
    ajRecallRiesgo:
      'Sin riesgo; una función de IA que registra su actividad deja de recopilar. Reversible.',
    ajBusquedaWebNombre: 'Sin búsqueda web en el menú Inicio',
    ajBusquedaWebDetalle:
      'Aplica la directiva que quita las sugerencias web y de Bing del cuadro de búsqueda del menú Inicio.',
    ajBusquedaWebRiesgo:
      'Sin riesgo; la búsqueda local sigue igual, solo deja de consultar la web. Reversible.',
    ajWidgetsNombre: 'Desactivar Widgets y Noticias',
    ajWidgetsDetalle:
      'Aplica AllowNewsAndInterests=0: oculta el panel de Widgets y «Noticias e intereses» de la barra de tareas.',
    ajWidgetsRiesgo: 'Sin riesgo; solo retira ese panel. Reversible con «Deshacer».',
    ajEdgeTelemetriaNombre: 'Telemetría de Edge al mínimo',
    ajEdgeTelemetriaDetalle:
      'Aplica directivas de Edge: desactiva el envío de métricas, la personalización por diagnóstico y las recomendaciones.',
    ajEdgeTelemetriaRiesgo:
      'Sin riesgo; no toca SmartScreen ni la seguridad del navegador. Reversible.',
    ajArranqueRapidoNombre: 'Desactivar el arranque rápido',
    ajArranqueRapidoDetalle:
      'Pone HiberbootEnabled en 0. Windows se apaga del todo en vez de hibernar el núcleo; arranca algo más lento pero más limpio, sin tocar la hibernación.',
    ajArranqueRapidoRiesgo:
      'Sin riesgo; suele arreglar apagados a medias y fallos tras actualizar. Reversible con «Deshacer».',
    ajHibernacionNombre: 'Desactivar la hibernación',
    ajHibernacionDetalle:
      'Ejecuta «powercfg /hibernate off»: libera el archivo hiberfil.sys (varios GB) y quita la opción Hibernar. Esto también apaga el arranque rápido.',
    ajHibernacionRiesgo:
      'En un portátil, sin hibernación no hay suspensión híbrida: si la batería se agota durante la suspensión, se pierde lo no guardado. Reversible con «Deshacer».',
    ajEnergiaNombre: 'Plan «Alto rendimiento»',
    ajEnergiaDetalle:
      'Activa el plan de energía «Alto rendimiento» para evitar el frenado en compilaciones y servicios.',
    ajEnergiaRiesgo: 'En un portátil gasta más batería; se puede volver al plan anterior.',
    ajAppsFondoNombre: 'Apps en segundo plano',
    ajAppsFondoDetalle:
      'Impide que las apps de la Tienda se ejecuten en segundo plano en su cuenta (efecto limitado en Windows 11, donde se gestiona por app).',
    ajAppsFondoRiesgo: 'Sin riesgo; cada app funciona al abrirla.',
    ajAnunciosBloqueoNombre: 'Anuncios en la pantalla de bloqueo',
    ajAnunciosBloqueoDetalle:
      'Quita los datos curiosos, sugerencias y anuncios de Windows Spotlight en la pantalla de bloqueo.',
    ajAnunciosBloqueoRiesgo: 'Sin riesgo; deja de mostrar promociones.',
    ajGrabacionNombre: 'Grabación en segundo plano (Game Bar)',
    ajGrabacionDetalle:
      'Desactiva la grabación en segundo plano del Game Bar (Xbox DVR), que gasta CPU y disco.',
    ajGrabacionRiesgo: 'Sin riesgo; puede grabar a mano cuando quiera.',
    ajExtensionesNombre: 'Mostrar las extensiones de archivo',
    ajExtensionesDetalle:
      'Muestra la extensión de todos los archivos (.exe, .txt…) en el Explorador.',
    ajExtensionesRiesgo: 'Sin riesgo; ayuda a reconocer archivos y evitar engaños.',
    crearPuntoEtiqueta: 'Crear un punto de restauración antes de aplicar',
    crearPuntoNota:
      'Windows le pedirá permiso dos veces: una para el punto de restauración y otra para aplicar los cambios.',
    bateriaNota:
      '«Alto rendimiento» se ha dejado sin marcar para no gastar batería; márquelo si el equipo está enchufado a la corriente.',
    puntoRecienteTitulo: 'Ya hay un punto de restauración reciente',
    puntoRecienteMsg:
      'Windows ya creó un punto de restauración en las últimas 24 horas y no crea otro tan seguido. Puede aplicar los cambios usando el punto reciente.',
    puntoUsarlo: 'Aplicar usándolo',
    puntoApagadaTitulo: 'La Protección del sistema está apagada',
    puntoApagadaMsg:
      'No se puede crear un punto de restauración porque la Protección del sistema está apagada. Puede activarla usted mismo en Windows, o aplicar los cambios sin punto.',
    puntoFalloTitulo: 'No se pudo crear el punto de restauración',
    puntoFalloMsg:
      'Windows no pudo crear el punto de restauración. Puede volver a intentarlo más tarde o aplicar los cambios sin punto.',
    aplicarSinPunto: 'Aplicar sin punto',
  },
  inicio: {
    titulo: 'Programas de inicio',
    intro:
      'Qué programas arrancan con Windows en su cuenta. Deshabilitar uno no lo desinstala ni borra nada: Windows deja de iniciarlo y «Deshacer» lo devuelve a como estaba.',
    guiaTitulo: 'Cómo funciona y qué NO toca',
    guia1:
      'Verá los programas de inicio de SU cuenta (no los de todo el equipo). Use el interruptor de cada uno para deshabilitarlo o volver a habilitarlo.',
    guia2:
      'No pide permiso de administrador: solo cambia el estado de inicio de su propia cuenta de usuario.',
    guia3:
      'Nunca borra el programa ni su acceso directo: solo marca si Windows debe iniciarlo, igual que el Administrador de tareas.',
    guia4: '«Deshacer» restaura el estado exacto que había antes de su último cambio.',
    guia5:
      'Las entradas de seguridad (antivirus, Seguridad de Windows) no se pueden deshabilitar. Los controladores del equipo (audio, teclas, panel táctil) se muestran con un aviso.',
    cargando: 'Leyendo los programas de inicio…',
    vacio: 'No hay programas de inicio en su cuenta.',
    ubicRun: 'Cuenta (registro)',
    ubicRun32: 'Cuenta (registro, 32 bits)',
    ubicCarpeta: 'Carpeta de inicio',
    estadoHabilitado: 'Habilitado',
    estadoDeshabilitado: 'Deshabilitado',
    etiquetaSeguridad: 'Seguridad',
    etiquetaControlador: 'Controlador',
    avisoSeguridad: 'Entrada de seguridad: no se puede deshabilitar.',
    avisoOem:
      'Es un controlador del equipo; deshabilitarlo puede afectar al audio, las teclas o el panel táctil.',
    necesitaAdmin: 'Pide administrador',
    deshabilitar: 'Deshabilitar',
    habilitar: 'Habilitar',
    deshacer: 'Deshacer',
    recargar: 'Actualizar',
    deshacerTitulo: 'Deshacer el último cambio',
    deshacerMensaje: 'Se restaurará el estado de inicio anterior de estas entradas:',
    deshacerNada: 'No hay ningún cambio que deshacer.',
    hechoOk: 'Cambios aplicados.',
    deshechoOk: 'Se restauró el estado anterior.',
    omitidosNota: 'Se omitieron entradas que ya no existen, ya estaban así o son de seguridad.',
    aislado: 'En el entorno aislado, los programas de inicio son de solo lectura.',
    error: 'No se pudo completar la operación.',
  },
  apps: {
    titulo: 'Aplicaciones de Windows',
    intro:
      'Desinstale de su cuenta las aplicaciones de Microsoft Store que no use, como Copilot. Solo afecta a su usuario y no pide permisos de administrador. No hay «Deshacer»: para recuperarlas, reinstálelas desde Microsoft Store.',
    guiaTitulo: 'Cómo funciona y qué NO toca',
    guia1:
      'Marque las aplicaciones que quiera quitar y pulse «Desinstalar». Todo empieza sin marcar.',
    guia2: 'Solo afecta a SU usuario (no a todo el equipo) y NO pide permiso de administrador.',
    guia3:
      'Solo se ofrecen aplicaciones conocidas de la Microsoft Store. Nunca la propia Tienda, el navegador, los componentes del sistema ni nada que Windows marque como no quitable.',
    guia4:
      'NO hay «Deshacer» automático: para recuperar una aplicación, reinstálela desde Microsoft Store (hay un enlace cuando se conoce).',
    guia5:
      'Solo quita la copia de SU cuenta: no toca otras cuentas, ni el sistema, ni la seguridad.',
    cargando: 'Leyendo las aplicaciones instaladas…',
    vacio: 'No hay aplicaciones de la lista instaladas en su cuenta.',
    desinstalar: 'Desinstalar',
    recargar: 'Actualizar',
    reinstalar: 'Reinstalar desde Microsoft Store',
    buscarTienda: 'Búsquela en Microsoft Store',
    hechoOk: 'Aplicaciones desinstaladas.',
    fallidasNota: 'Algunas no se pudieron desinstalar.',
    aislado: 'En el entorno aislado, las aplicaciones son de solo lectura.',
    error: 'No se pudo completar la operación.',
    ningunaSel: 'Marque al menos una aplicación.',
  },
  servidoresDns: {
    titulo: 'Servidores DNS',
    intro:
      'Cambie el servidor DNS de su equipo a uno conocido (Cloudflare, Google o Quad9) o déjelo en automático. Elija un proveedor y las conexiones de red a las que aplicarlo. Puede volver atrás con «Deshacer».',
    guiaTitulo: 'Cómo funciona y qué NO toca',
    guia1:
      'Elija un proveedor de DNS y marque las conexiones de red donde quiere usarlo; luego pulse «Aplicar».',
    guia2:
      'El DNS es como la «agenda» de internet: traduce nombres (ejemplo.com) a direcciones. Cambiarlo puede hacer la navegación más rápida o más privada.',
    guia3:
      'Solo se ofrecen proveedores conocidos y sus direcciones fijas: usted nunca escribe una dirección a mano. Solo salen conexiones reales y activas; nunca VPN ni adaptadores virtuales.',
    guia4:
      '«Automático (DHCP)» devuelve el DNS que da su router. «Deshacer» restaura justo lo que había antes del último cambio.',
    guia5:
      'El cambio pide permiso de administrador en una ventana de Windows. Antes de tocar nada se guarda el estado previo para poder deshacerlo.',
    cargando: 'Leyendo las conexiones de red…',
    vacio: 'No hay conexiones de red físicas activas.',
    proveedor: 'Proveedor de DNS',
    interfaces: 'Conexiones de red',
    actual: 'Actual:',
    personalizado: 'personalizado',
    aplicar: 'Aplicar',
    deshacer: 'Deshacer',
    recargar: 'Actualizar',
    hechoOk: 'Servidor DNS cambiado.',
    deshechoOk: 'DNS restaurado al estado anterior.',
    aislado: 'En el entorno aislado, los servidores DNS son de solo lectura.',
    fallo: 'No se pudo completar el cambio.',
    sinProveedor: 'Elija un proveedor de DNS.',
    ningunaSel: 'Marque al menos una conexión de red.',
    accesoAConsulta: 'Consultar el DNS de un dominio',
    accesoDesdeConsulta: 'Cambiar los servidores DNS del equipo',
  },
  ficha: {
    nombre: 'Optimizar Windows',
    descripcion: 'Ajustes reversibles de privacidad, rendimiento y servicios, con «Deshacer».',
  },
  fichaInicio: {
    nombre: 'Programas de inicio',
    descripcion: 'Deshabilite lo que arranca con Windows en su cuenta, de forma reversible.',
  },
  fichaApps: {
    nombre: 'Aplicaciones de Windows',
    descripcion: 'Desinstale de su cuenta apps de la Store que no use, como Copilot.',
  },
  fichaServidoresDns: {
    nombre: 'Servidores DNS',
    descripcion: 'Cambie el DNS del equipo a Cloudflare, Google o Quad9, o déjelo automático.',
  },
};

/** Forma de los textos de «Optimizar Windows»; los demás idiomas la cumplen. */
export type TextosR29 = typeof r29Es;

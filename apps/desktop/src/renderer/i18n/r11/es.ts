/**
 * Textos de la ronda del 11 de diciembre (P1, es, forma de referencia): Windows Sandbox paso a
 * paso y desde Herramientas, volver a editar un texto del Editor de PDF, limpiar el disco desde
 * el botón del disco y el botón «Ir al final» de los chats. Cada idioma tiene su archivo hermano
 * con la misma forma; el diccionario lo incorpora en `r11`.
 */
export const r11Es = {
  pdf: {
    pistaEditar: 'Doble clic, Enter o un clic si ya está elegido para editar el texto',
    editarTexto: 'Editar texto',
    editarTextoAyuda: 'Escribir en el texto o la nota elegidos (también con doble clic o Enter)',
    cambiadoTitulo: 'El PDF cambió fuera del editor',
    cambiadoTexto: (nombre: string) =>
      `Otro programa cambió, movió o borró ${nombre} desde que lo abrió aquí. Todavía no se ha guardado nada: si lo reemplaza ahora, se pierde ese cambio.`,
    cambiadoOpciones:
      'Lo más seguro es guardar su trabajo como una copia. «Volver a cargar» trae lo que hay ahora en el disco y descarta lo que editó aquí. «Reemplazar de todos modos» guarda antes una copia de lo que hay ahora en el disco.',
    cambiadoCopia: 'Guardar como copia…',
    cambiadoRecargar: 'Volver a cargar',
    cambiadoReemplazar: 'Reemplazar de todos modos',
  },
  redes: {
    tipos: { wifi: 'Wi-Fi', ethernet: 'Cable', otro: 'Otra red' },
    recomendada: 'recomendada',
    sinSalida: 'sin salida a internet',
    elegir: 'Este equipo está en varias redes. Elija aquella en la que también está el teléfono.',
    consejo:
      'El teléfono debe estar en la misma red Wi-Fi que este equipo (no con datos móviles ni en la red de invitados). Las direcciones de una VPN no se ofrecen: el teléfono no las alcanza.',
  },
  disco: {
    progreso: (hechas: number, total: number) => `${hechas} de ${total} categorías revisadas`,
    encontrado: (x: string) => `Encontrado hasta ahora: ${x}`,
    detenerYVer: 'Detener y ver lo encontrado',
    incompleto:
      'Búsqueda incompleta: se muestra lo encontrado hasta ahora. «Más opciones de limpieza» lo revisa todo.',
  },
  sandbox: {
    intro:
      'Windows Sandbox es un Windows desechable dentro de su equipo: pruebe un instalador, un script o un archivo dudoso y, al cerrarlo, todo lo que pasó dentro se borra.',
    comprobar: 'Volver a comprobar',
    comprobando: 'Comprobando Windows Sandbox…',
    estados: {
      disponible: 'Listo para usar',
      'no-activada': 'Sin activar',
      'reinicio-pendiente': 'Falta reiniciar',
      'virtualizacion-apagada': 'Virtualización apagada',
      'edicion-home': 'No incluido en Windows Home',
      'no-windows': 'Solo en Windows',
    },
    motivos: {
      'no-windows': 'Windows Sandbox solo existe en Windows.',
      'edicion-home':
        'Windows Sandbox solo viene en Windows Pro, Enterprise y Education. Su equipo tiene Windows Home, así que no se puede activar aquí.',
      'no-activada':
        'Windows Sandbox está incluido en su Windows, pero la característica no está activada. Puede activarla desde Herramientas › Windows Sandbox.',
      'reinicio-pendiente':
        'Windows Sandbox ya está activado: falta reiniciar el equipo para poder usarlo.',
      'virtualizacion-apagada':
        'La virtualización del procesador está apagada en la BIOS/UEFI, y Windows Sandbox la necesita.',
    },
    irActivar: 'Activar en Herramientas',
    homeTitulo: 'Windows Home no incluye Windows Sandbox',
    homeTexto:
      'Microsoft solo lo incluye en Windows Pro, Enterprise y Education. No hay nada que activar en Home: para usarlo tendría que pasar a Windows Pro.',
    verHomeAPro: 'Ver «Home a Pro»',
    activarTitulo: 'Activar Windows Sandbox',
    activarIntro:
      'Su Windows lo incluye, pero está apagado. WolfCore Dev lo activa con DISM, la herramienta oficial de Windows: Windows le pedirá permiso de administrador una vez y después habrá que reiniciar.',
    activar: 'Activar Windows Sandbox',
    activando: 'Activando la característica (puede tardar unos minutos)…',
    dlgTitulo: '¿Activar Windows Sandbox?',
    dlgOrden: 'Se ejecutará, con permiso de administrador:',
    dlgEfecto:
      'Solo activa la característica «Espacio aislado de Windows»; no cambia nada más. Para usarla hay que reiniciar el equipo, y el reinicio nunca es automático.',
    dlgEntiendo: 'Entiendo que Windows pedirá permiso de administrador',
    dlgBoton: 'Activar',
    resActivado: 'Windows Sandbox quedó activado. Reinicie el equipo para empezar a usarlo.',
    resCancelado: 'Se canceló el permiso de administrador. No se cambió nada.',
    resTiempo: 'No hubo respuesta a tiempo al permiso de administrador. No se cambió nada.',
    resFallo: 'Windows no pudo activar la característica. Los pasos de abajo dicen qué pasó.',
    reinicioTitulo: 'Reiniciar el equipo',
    reinicioTexto:
      'Windows termina de instalar Windows Sandbox al reiniciar. Guarde su trabajo antes; después, vuelva aquí: se detectará solo.',
    reiniciarAhora: 'Reiniciar ahora',
    masTarde: 'Más tarde',
    recordatorio: 'Cuando reinicie, vuelva a esta herramienta: Windows Sandbox estará listo.',
    programado: 'El equipo se reiniciará en un minuto.',
    horaReinicio: 'Hora del reinicio:',
    cancelarReinicio: 'Cancelar el reinicio',
    reinicioCancelado: 'Reinicio cancelado.',
    dlgReinicioTitulo: '¿Reiniciar el equipo ahora?',
    dlgReinicioTexto:
      'El equipo se reiniciará en 60 segundos. Guarde su trabajo; puede cancelarlo desde aquí antes de que pase.',
    dlgReinicioBoton: 'Reiniciar en 60 s',
    virtTexto:
      'Active la virtualización en la BIOS/UEFI del equipo (suele llamarse Intel VT-x, AMD-V o SVM) y vuelva a comprobar.',
    usarTitulo: '¿Qué quiere abrir?',
    vacio: 'Un Windows vacío',
    vacioAyuda: 'Sin ninguna carpeta suya: para descargar y probar algo desde cero.',
    conCarpeta: 'Con una carpeta suya',
    conCarpetaAyuda: 'La carpeta se ve dentro del Sandbox; por defecto, en solo lectura.',
    elegirCarpeta: 'Elegir carpeta…',
    cambiarCarpeta: 'Cambiar…',
    escritura: 'Permitir que el Sandbox modifique la carpeta',
    avisoEscritura:
      'Con escritura, lo que ejecute dentro puede cambiar o borrar archivos de esa carpeta en su equipo. Déjelo en solo lectura salvo que lo necesite.',
    dondeEsta: 'Dentro, la carpeta aparece en el Escritorio, como «Carpeta».',
    abrir: 'Abrir Windows Sandbox',
    faltaCarpeta: 'Elija primero la carpeta.',
    confirmarVacio: 'Se abrirá un Windows desechable sin ninguna carpeta suya.',
    confirmarCarpeta: (carpeta: string) =>
      `Se abrirá un Windows desechable con la carpeta «${carpeta}» en solo lectura.`,
    confirmarCarpetaEscritura: (carpeta: string) =>
      `Se abrirá un Windows desechable con la carpeta «${carpeta}» CON ESCRITURA: lo que ejecute dentro podrá cambiarla.`,
  },
  chat: {
    irAlFinal: 'Ir al final',
    irAlFinalNuevos: (n: number) =>
      n === 1 ? 'Ir al final: 1 mensaje nuevo' : `Ir al final: ${n} mensajes nuevos`,
  },
};

export type TextosR11 = typeof r11Es;

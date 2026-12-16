/**
 * Textos de P4b (es, forma de referencia): ventana de la alarma, historial del Chat y de
 * Zen-Pas, temas favoritos, motivo y avisos previos de los recordatorios, avisos de cambios
 * remotos y de versión nueva, y la sección de Ajustes (historial, repositorios y correo).
 * Cada idioma tiene su archivo hermano con la misma forma; el diccionario lo incorpora en `p4`.
 */
export const p4Es = {
  alarma: {
    titulo: 'Recordatorio',
    mas: (n: number) => `+${n} más`,
    silenciar: 'Silenciar',
    cerrar: 'Cerrar',
    cerrarAyuda: 'Cerrar la ventana (el aviso sigue pendiente en la Agenda)',
    nuevaHora: 'Nueva hora',
    aplazar: 'Aplazar',
    volver: 'Volver',
    hecho: 'Hecho',
    posponer: (m: number) => `Posponer ${m} min`,
    otraHora: 'Otra hora',
    fallo: 'No se pudo hacer. Inténtelo desde la Agenda.',
    horaInvalida: 'Elija una fecha y hora futuras.',
  },
  historial: {
    titulo: 'Historial de conversaciones',
    buscar: 'Buscar en el historial',
    sinResultados: 'Ninguna conversación coincide.',
    borrarTitulo: 'Borrar la conversación',
    borrarTexto: (titulo: string) => `¿Borrar «${titulo}»? No se puede deshacer.`,
    borrar: 'Borrar',
    cancelar: 'Cancelar',
  },
  temas: {
    marcar: 'Marcar como favorito',
    quitar: 'Quitar de favoritos',
    lleno: 'Ya tiene 6 favoritos: quite uno para marcar otro',
  },
  recordatorio: {
    previoTitulo: 'Recordatorio próximo',
    falta: (min: number): string =>
      min >= 1440 ? 'Falta 1 día' : min >= 60 ? 'Falta 1 hora' : 'Faltan 10 minutos',
    motivo: 'Motivo',
    motivoMarcador: 'Para qué es (opcional)',
    avisosPrevios: 'Avisar antes',
    antes: (min: number): string =>
      min >= 1440 ? '1 día antes' : min >= 60 ? '1 hora antes' : '10 minutos antes',
    tono: 'Tono',
    probarTono: 'Probar',
  },
  avisos: {
    verEnGit: 'Ver en Git',
    verActualizacion: 'Ver la actualización',
  },
  telegram: {
    accionAgenda: 'Crear, cambiar y borrar recordatorios de la Agenda',
  },
  ajustes: {
    titulo: 'Historial, repositorios y correo',
    descripcion:
      'Qué se guarda de sus conversaciones, si se vigilan los cambios remotos de sus repositorios y si los avisos importantes llegan también por correo.',
    historialTitulo: 'Historial de conversaciones',
    historial: 'Guardar el historial del Chat y de Zen-Pas',
    historialAyuda:
      'Se guarda en este equipo, sin claves ni archivos adjuntos. Apagado, las conversaciones nuevas se olvidan al cerrar la aplicación; las ya guardadas siguen hasta que usted las borre.',
    remotosTitulo: 'Cambios remotos en los repositorios',
    remotos: 'Avisar de commits nuevos en el remoto',
    remotosAyuda:
      'Consulta (git fetch) los proyectos que son un repositorio con remoto, con las credenciales que Git ya tiene en este equipo. No cambia sus archivos.',
    cada: 'Comprobar cada',
    comprobar: 'Comprobar ahora',
    nunca: 'Aún no se ha comprobado.',
    ultima: (fecha: string) => `Última comprobación: ${fecha}.`,
    conCambios: (n: number) => `Proyectos con commits nuevos: ${n}.`,
    sinCambios: 'Sin commits nuevos.',
    correoTitulo: 'Avisos por correo',
    correoAyuda:
      'Opcional. Envía por correo la versión nueva de WolfCore Dev, los cambios remotos y los recordatorios, con un proveedor SMTP de la pantalla Correo. La contraseña se queda cifrada en ese proveedor.',
    correo: 'Enviar avisos por correo',
    pausado: 'En pausa tras varios fallos seguidos. Revise el proveedor y envíe una prueba.',
    sinProveedores: 'Aún no hay proveedores SMTP. Añada uno en la pantalla Correo.',
    abrirCorreo: 'Abrir Correo',
    proveedor: 'Proveedor SMTP',
    faltaProveedor: 'Elija un proveedor',
    sinClave: 'El proveedor elegido no tiene contraseña guardada. Guárdela en la pantalla Correo.',
    faltaPara: 'Escriba y guarde el correo que recibirá los avisos.',
    para: 'Enviar a',
    paraMarcador: 'usted@ejemplo.com',
    paraInvalido: 'Escriba una dirección de correo válida.',
    sinCambiosPara: 'No hay cambios que guardar.',
    guardar: 'Guardar',
    guardado: 'Dirección guardada.',
    categorias: {
      alarmas: 'Recordatorios y alarmas',
      version: 'Versión nueva de WolfCore Dev',
      repos: 'Cambios remotos en los repositorios',
    },
    probar: 'Enviar prueba',
    probarTitulo: 'Enviar un correo de prueba',
    probarTexto: (para: string) =>
      `Se enviará un correo de prueba a ${para} con el proveedor elegido.`,
    probarEnviar: 'Enviar',
    probarOk: (para: string) => `Correo de prueba enviado a ${para}.`,
    probarFallo: 'No se pudo enviar la prueba',
    errorGuardar: 'No se pudo guardar',
  },
};

export type TextosP4 = typeof p4Es;

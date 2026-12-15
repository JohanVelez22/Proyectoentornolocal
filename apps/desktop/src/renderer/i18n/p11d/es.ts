/**
 * Textos de P11 (es, forma de referencia): novedades del remoto en el panel del repositorio,
 * «Control remoto» (Telegram y WhatsApp) y la plantilla «Free LLM API» de los proveedores de IA.
 * Cada idioma tiene su archivo hermano con la misma forma; el diccionario lo incorpora en `p11d`.
 */
export const p11dEs = {
  git: {
    pestana: 'Novedades',
    boton: (n: number): string => `Novedades (${n})`,
    botonAyuda:
      'Commits nuevos del remoto y, con GitHub conectado, issues, pull requests y comentarios nuevos.',
    descripcion:
      'Lo que hay de nuevo en el remoto de este proyecto. Nada cambia en su carpeta hasta que usted pulse «Traer cambios».',
    commitsTitulo: (rama: string): string => `Commits nuevos en ${rama}`,
    commitsNinguno: 'No hay commits nuevos en el remoto.',
    sinRevisar:
      'Aún no se ha consultado el remoto de este proyecto. Pulse «Actualizar» para verlo ahora.',
    sinRemoto: 'Esta rama no sigue a ninguna rama remota: no hay nada que traer.',
    errorRemoto:
      'No se pudo consultar el remoto. Compruebe la conexión y que Git tenga acceso al repositorio (pruebe «git fetch» en la Terminal) y pulse «Actualizar».',
    yMas: (n: number): string => `…y ${n} más.`,
    traer: 'Traer cambios',
    consultado: (fecha: string): string => `Consultado: ${fecha}`,
    actualizar: 'Actualizar',
    githubTitulo: 'En GitHub',
    githubNinguna: 'No hay issues, pull requests ni comentarios nuevos.',
    githubSinSesion:
      'Conecte su cuenta de GitHub para ver aquí los issues, los pull requests y los comentarios nuevos de este repositorio.',
    githubError:
      'No se pudo consultar GitHub. Compruebe la conexión y que su cuenta tenga acceso a este repositorio, y pulse «Actualizar».',
    githubLimite:
      'GitHub pidió esperar antes de volver a consultar. Se muestra lo último que se vio; vuelva a intentarlo más tarde.',
    githubNota: 'Solo lectura: «Marcar como leído» se guarda en este equipo, no en GitHub.',
    tipoIssue: 'Issue',
    tipoPr: 'Pull request',
    tipoComentario: 'Comentario',
    abrir: 'Abrir',
    marcarLeido: 'Marcar como leído',
    marcarTodo: 'Marcar todo como leído',
    nuevo: 'Nuevo',
    errorAccion: 'No se pudo completar la acción',
    ajustesIndice: 'Historial, Git y correo',
  },
};

export type TextosP11d = typeof p11dEs;

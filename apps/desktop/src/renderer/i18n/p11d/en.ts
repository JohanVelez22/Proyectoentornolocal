import type { TextosP11d } from './es';

/** P11 (en). Misma forma que `es.ts`. */
export const p11dEn: TextosP11d = {
  git: {
    pestana: 'Activity',
    boton: (n: number): string => `Activity (${n})`,
    botonAyuda:
      'New commits on the remote and, with GitHub connected, new issues, pull requests and comments.',
    descripcion:
      'What is new on this project’s remote. Nothing changes in your folder until you press “Pull changes”.',
    commitsTitulo: (rama: string): string => `New commits on ${rama}`,
    commitsNinguno: 'There are no new commits on the remote.',
    sinRevisar:
      'The remote of this project has not been checked yet. Press “Refresh” to check it now.',
    sinRemoto: 'This branch does not track a remote branch: there is nothing to pull.',
    errorRemoto:
      'The remote could not be checked. Check your connection and that Git can reach the repository (try “git fetch” in the Terminal), then press “Refresh”.',
    yMas: (n: number): string => `…and ${n} more.`,
    traer: 'Pull changes',
    consultado: (fecha: string): string => `Checked: ${fecha}`,
    actualizar: 'Refresh',
    githubTitulo: 'On GitHub',
    githubNinguna: 'There are no new issues, pull requests or comments.',
    githubSinSesion:
      'Connect your GitHub account to see new issues, pull requests and comments of this repository here.',
    githubError:
      'GitHub could not be checked. Check your connection and that your account can access this repository, then press “Refresh”.',
    githubLimite:
      'GitHub asked to wait before checking again. The last known items are shown; try again later.',
    githubNota: 'Read-only: “Mark as read” is stored on this computer, not on GitHub.',
    tipoIssue: 'Issue',
    tipoPr: 'Pull request',
    tipoComentario: 'Comment',
    abrir: 'Open',
    marcarLeido: 'Mark as read',
    marcarTodo: 'Mark all as read',
    nuevo: 'New',
    errorAccion: 'The action could not be completed',
    ajustesIndice: 'History, Git and email',
  },
};

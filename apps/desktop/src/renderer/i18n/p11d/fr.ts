import type { TextosP11d } from './es';

/** P11 (fr). Misma forma que `es.ts`. */
export const p11dFr: TextosP11d = {
  git: {
    pestana: 'Nouveautés',
    boton: (n: number): string => `Nouveautés (${n})`,
    botonAyuda:
      'Nouveaux commits du dépôt distant et, avec GitHub connecté, nouvelles issues, pull requests et commentaires.',
    descripcion:
      'Ce qu’il y a de nouveau sur le dépôt distant de ce projet. Rien ne change dans votre dossier tant que vous n’appuyez pas sur « Récupérer les modifications ».',
    commitsTitulo: (rama: string): string => `Nouveaux commits sur ${rama}`,
    commitsNinguno: 'Aucun nouveau commit sur le dépôt distant.',
    sinRevisar:
      'Le dépôt distant de ce projet n’a pas encore été consulté. Appuyez sur « Actualiser » pour le voir maintenant.',
    sinRemoto: 'Cette branche ne suit aucune branche distante : il n’y a rien à récupérer.',
    errorRemoto:
      'Impossible de consulter le dépôt distant. Vérifiez la connexion et que Git a accès au dépôt (essayez « git fetch » dans le Terminal), puis appuyez sur « Actualiser ».',
    yMas: (n: number): string => `…et ${n} de plus.`,
    traer: 'Récupérer les modifications',
    consultado: (fecha: string): string => `Consulté : ${fecha}`,
    actualizar: 'Actualiser',
    githubTitulo: 'Sur GitHub',
    githubNinguna: 'Aucune nouvelle issue, pull request ni commentaire.',
    githubSinSesion:
      'Connectez votre compte GitHub pour voir ici les nouvelles issues, pull requests et commentaires de ce dépôt.',
    githubError:
      'Impossible de consulter GitHub. Vérifiez la connexion et que votre compte a accès à ce dépôt, puis appuyez sur « Actualiser ».',
    githubLimite:
      'GitHub a demandé d’attendre avant une nouvelle consultation. Les derniers éléments connus sont affichés ; réessayez plus tard.',
    githubNota:
      'Lecture seule : « Marquer comme lu » est enregistré sur cet ordinateur, pas sur GitHub.',
    tipoIssue: 'Issue',
    tipoPr: 'Pull request',
    tipoComentario: 'Commentaire',
    abrir: 'Ouvrir',
    marcarLeido: 'Marquer comme lu',
    marcarTodo: 'Tout marquer comme lu',
    nuevo: 'Nouveau',
    errorAccion: 'L’action n’a pas pu être effectuée',
    ajustesIndice: 'Historique, Git et e-mail',
  },
};

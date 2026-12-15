import type { TextosP11d } from './es';

/** P11 (it). Misma forma que `es.ts`. */
export const p11dIt: TextosP11d = {
  git: {
    pestana: 'Novità',
    boton: (n: number): string => `Novità (${n})`,
    botonAyuda:
      'Nuovi commit del remoto e, con GitHub collegato, nuove issue, pull request e commenti.',
    descripcion:
      'Le novità nel remoto di questo progetto. Nella sua cartella non cambia nulla finché non preme «Scarica modifiche».',
    commitsTitulo: (rama: string): string => `Nuovi commit in ${rama}`,
    commitsNinguno: 'Non ci sono nuovi commit nel remoto.',
    sinRevisar:
      'Il remoto di questo progetto non è ancora stato consultato. Prema «Aggiorna» per vederlo ora.',
    sinRemoto: 'Questo ramo non segue alcun ramo remoto: non c’è nulla da scaricare.',
    errorRemoto:
      'Impossibile consultare il remoto. Controlli la connessione e che Git abbia accesso al repository (provi «git fetch» nel Terminale) e prema «Aggiorna».',
    yMas: (n: number): string => `…e altri ${n}.`,
    traer: 'Scarica modifiche',
    consultado: (fecha: string): string => `Consultato: ${fecha}`,
    actualizar: 'Aggiorna',
    githubTitulo: 'Su GitHub',
    githubNinguna: 'Non ci sono nuove issue, pull request o commenti.',
    githubSinSesion:
      'Colleghi il suo account GitHub per vedere qui le nuove issue, pull request e i commenti di questo repository.',
    githubError:
      'Impossibile consultare GitHub. Controlli la connessione e che il suo account abbia accesso a questo repository, poi prema «Aggiorna».',
    githubLimite:
      'GitHub ha chiesto di attendere prima di una nuova consultazione. Viene mostrato l’ultimo stato noto; riprovi più tardi.',
    githubNota: 'Sola lettura: «Segna come letto» viene salvato su questo computer, non su GitHub.',
    tipoIssue: 'Issue',
    tipoPr: 'Pull request',
    tipoComentario: 'Commento',
    abrir: 'Apri',
    marcarLeido: 'Segna come letto',
    marcarTodo: 'Segna tutto come letto',
    nuevo: 'Nuovo',
    errorAccion: 'Impossibile completare l’azione',
    ajustesIndice: 'Cronologia, Git ed e-mail',
  },
};

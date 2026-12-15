import type { TextosP11d } from './es';

/** P11 (de). Misma forma que `es.ts`. */
export const p11dDe: TextosP11d = {
  git: {
    pestana: 'Neuigkeiten',
    boton: (n: number): string => `Neuigkeiten (${n})`,
    botonAyuda:
      'Neue Commits im Remote und, mit verbundenem GitHub, neue Issues, Pull Requests und Kommentare.',
    descripcion:
      'Was es im Remote dieses Projekts Neues gibt. In Ihrem Ordner ändert sich nichts, bis Sie auf „Änderungen holen“ klicken.',
    commitsTitulo: (rama: string): string => `Neue Commits in ${rama}`,
    commitsNinguno: 'Im Remote gibt es keine neuen Commits.',
    sinRevisar:
      'Das Remote dieses Projekts wurde noch nicht abgefragt. Klicken Sie auf „Aktualisieren“, um es jetzt zu prüfen.',
    sinRemoto: 'Dieser Branch folgt keinem Remote-Branch: Es gibt nichts zu holen.',
    errorRemoto:
      'Das Remote konnte nicht abgefragt werden. Prüfen Sie die Verbindung und ob Git Zugriff auf das Repository hat (testen Sie „git fetch“ im Terminal) und klicken Sie auf „Aktualisieren“.',
    yMas: (n: number): string => `…und ${n} weitere.`,
    traer: 'Änderungen holen',
    consultado: (fecha: string): string => `Abgefragt: ${fecha}`,
    actualizar: 'Aktualisieren',
    githubTitulo: 'Auf GitHub',
    githubNinguna: 'Es gibt keine neuen Issues, Pull Requests oder Kommentare.',
    githubSinSesion:
      'Verbinden Sie Ihr GitHub-Konto, um hier neue Issues, Pull Requests und Kommentare dieses Repositorys zu sehen.',
    githubError:
      'GitHub konnte nicht abgefragt werden. Prüfen Sie die Verbindung und ob Ihr Konto Zugriff auf dieses Repository hat, und klicken Sie auf „Aktualisieren“.',
    githubLimite:
      'GitHub hat darum gebeten, vor der nächsten Abfrage zu warten. Es wird der letzte bekannte Stand gezeigt; versuchen Sie es später erneut.',
    githubNota:
      'Nur Lesen: „Als gelesen markieren“ wird auf diesem Computer gespeichert, nicht auf GitHub.',
    tipoIssue: 'Issue',
    tipoPr: 'Pull Request',
    tipoComentario: 'Kommentar',
    abrir: 'Öffnen',
    marcarLeido: 'Als gelesen markieren',
    marcarTodo: 'Alle als gelesen markieren',
    nuevo: 'Neu',
    errorAccion: 'Die Aktion konnte nicht abgeschlossen werden',
    ajustesIndice: 'Verlauf, Git und E-Mail',
  },
};

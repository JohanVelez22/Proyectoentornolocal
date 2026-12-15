import type { TextosP11d } from './es';

/** P11 (nl). Misma forma que `es.ts`. */
export const p11dNl: TextosP11d = {
  git: {
    pestana: 'Nieuws',
    boton: (n: number): string => `Nieuws (${n})`,
    botonAyuda:
      'Nieuwe commits op de remote en, met GitHub verbonden, nieuwe issues, pull requests en reacties.',
    descripcion:
      'Wat er nieuw is op de remote van dit project. Er verandert niets in uw map totdat u op „Wijzigingen ophalen” klikt.',
    commitsTitulo: (rama: string): string => `Nieuwe commits op ${rama}`,
    commitsNinguno: 'Er zijn geen nieuwe commits op de remote.',
    sinRevisar:
      'De remote van dit project is nog niet gecontroleerd. Klik op „Vernieuwen” om nu te kijken.',
    sinRemoto: 'Deze branch volgt geen remote branch: er valt niets op te halen.',
    errorRemoto:
      'De remote kon niet worden gecontroleerd. Controleer de verbinding en of Git toegang heeft tot de repository (probeer „git fetch” in de Terminal) en klik op „Vernieuwen”.',
    yMas: (n: number): string => `…en nog ${n}.`,
    traer: 'Wijzigingen ophalen',
    consultado: (fecha: string): string => `Gecontroleerd: ${fecha}`,
    actualizar: 'Vernieuwen',
    githubTitulo: 'Op GitHub',
    githubNinguna: 'Er zijn geen nieuwe issues, pull requests of reacties.',
    githubSinSesion:
      'Verbind uw GitHub-account om hier nieuwe issues, pull requests en reacties van deze repository te zien.',
    githubError:
      'GitHub kon niet worden gecontroleerd. Controleer de verbinding en of uw account toegang heeft tot deze repository en klik op „Vernieuwen”.',
    githubLimite:
      'GitHub vroeg om te wachten voor een nieuwe controle. De laatst bekende gegevens worden getoond; probeer het later opnieuw.',
    githubNota:
      'Alleen-lezen: „Markeren als gelezen” wordt op deze computer opgeslagen, niet op GitHub.',
    tipoIssue: 'Issue',
    tipoPr: 'Pull request',
    tipoComentario: 'Reactie',
    abrir: 'Openen',
    marcarLeido: 'Markeren als gelezen',
    marcarTodo: 'Alles markeren als gelezen',
    nuevo: 'Nieuw',
    errorAccion: 'De actie kon niet worden voltooid',
    ajustesIndice: 'Geschiedenis, Git en e-mail',
  },
};

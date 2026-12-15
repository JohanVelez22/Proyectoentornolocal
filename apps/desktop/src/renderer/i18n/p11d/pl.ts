import type { TextosP11d } from './es';

/** P11 (pl). Misma forma que `es.ts`. */
export const p11dPl: TextosP11d = {
  git: {
    pestana: 'Nowości',
    boton: (n: number): string => `Nowości (${n})`,
    botonAyuda:
      'Nowe commity w zdalnym repozytorium oraz, po połączeniu z GitHubem, nowe zgłoszenia, pull requesty i komentarze.',
    descripcion:
      'Co nowego w zdalnym repozytorium tego projektu. W Twoim folderze nic się nie zmieni, dopóki nie klikniesz „Pobierz zmiany”.',
    commitsTitulo: (rama: string): string => `Nowe commity w ${rama}`,
    commitsNinguno: 'W zdalnym repozytorium nie ma nowych commitów.',
    sinRevisar:
      'Zdalne repozytorium tego projektu nie było jeszcze sprawdzane. Kliknij „Odśwież”, aby sprawdzić teraz.',
    sinRemoto: 'Ta gałąź nie śledzi żadnej gałęzi zdalnej: nie ma czego pobierać.',
    errorRemoto:
      'Nie udało się sprawdzić zdalnego repozytorium. Sprawdź połączenie i dostęp Gita do repozytorium (spróbuj „git fetch” w Terminalu), a potem kliknij „Odśwież”.',
    yMas: (n: number): string => `…i jeszcze ${n}.`,
    traer: 'Pobierz zmiany',
    consultado: (fecha: string): string => `Sprawdzono: ${fecha}`,
    actualizar: 'Odśwież',
    githubTitulo: 'Na GitHubie',
    githubNinguna: 'Nie ma nowych zgłoszeń, pull requestów ani komentarzy.',
    githubSinSesion:
      'Połącz konto GitHub, aby widzieć tutaj nowe zgłoszenia, pull requesty i komentarze tego repozytorium.',
    githubError:
      'Nie udało się sprawdzić GitHuba. Sprawdź połączenie i dostęp konta do tego repozytorium, a potem kliknij „Odśwież”.',
    githubLimite:
      'GitHub poprosił o odczekanie przed kolejnym sprawdzeniem. Widać ostatnie znane dane; spróbuj ponownie później.',
    githubNota:
      'Tylko odczyt: „Oznacz jako przeczytane” zapisuje się na tym komputerze, nie na GitHubie.',
    tipoIssue: 'Zgłoszenie',
    tipoPr: 'Pull request',
    tipoComentario: 'Komentarz',
    abrir: 'Otwórz',
    marcarLeido: 'Oznacz jako przeczytane',
    marcarTodo: 'Oznacz wszystko jako przeczytane',
    nuevo: 'Nowe',
    errorAccion: 'Nie udało się wykonać działania',
    ajustesIndice: 'Historia, Git i e-mail',
  },
};

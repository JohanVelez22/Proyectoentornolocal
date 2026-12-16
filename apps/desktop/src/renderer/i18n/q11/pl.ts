import type { TextosQ11 } from './es';

/** Ronda Q11 (pl): modo «Hablar», regla del Chat y guardar código. Misma forma que `es.ts`. */
export const q11Pl: TextosQ11 = {
  hablar: {
    boton: 'Mów',
    abrir: 'Rozmowa głosowa',
    parar: 'Zatrzymaj',
    pararAyuda: 'Zakończ rozmowę głosową (Esc)',
    region: 'Rozmowa głosowa',
    estados: {
      escuchando: 'Słucham…',
      transcribiendo: 'Rozpoznaję…',
      pensando: 'Myślę…',
      hablando: 'Odpowiadam…',
    },
    pistas: {
      escuchando: 'Mów, kiedy chcesz; gdy umilkniesz, pytanie zostanie wysłane.',
      transcribiendo: 'Zamieniam głos na tekst.',
      pensando: 'Przygotowuję odpowiedź. Zacznij mówić, aby przerwać.',
      hablando: 'Zacznij mówić, aby przerwać.',
    },
    manosLibres: 'Bez użycia rąk',
    manosLibresAyuda: 'Po odpowiedzi samo znów słucha.',
    nivel: 'Poziom mikrofonu',
    noEntendido: 'Nie zrozumiałem. Powtórz, proszę.',
    detenido: {
      silencio: 'Przez dłuższą chwilę nic nie było słychać, więc przestałem słuchać.',
      microfono:
        'Nie można użyć mikrofonu. Sprawdź, czy jest podłączony i czy Windows na to pozwala.',
      pausa: 'Przeczytaj komunikat na ekranie i ponownie naciśnij Mów.',
      error: 'Rozmowa głosowa zatrzymała się z powodu błędu.',
    },
    sinTranscripcionTitulo: 'Brak zamiany mowy na tekst',
    sinTranscripcionTexto:
      'Aby rozmawiać z asystentem, głos musi być zamieniany na tekst. Skonfiguruj to w AI › Głos; z modelem lokalnym działa bez internetu.',
    configurar: 'Skonfiguruj zamianę mowy na tekst',
    vozSistema:
      'Odpowiedź czyta głos systemowy. Aby uzyskać bardziej naturalny głos, wybierz głos neuronowy w AI › Głos.',
    soloTexto: 'Ten komputer nie ma głosu do czytania na głos: odpowiedź będzie tylko na ekranie.',
    cerrar: 'Zamknij',
  },
  chat: {
    fueraDeNormas:
      'To pytanie wykracza poza zasady Czatu. Po pomoc z WolfCore Dev zwróć się do Zen-Pas.',
    abrirZenPas: 'Otwórz Zen-Pas',
    guardarArchivo: 'Zapisz jako plik',
    guardarArchivoAyuda: 'Zapisz ten kod w pliku na komputerze',
    archivoGuardado: 'Plik zapisany.',
    pegarAyuda: 'Wklejaj zrzuty ekranu przez Ctrl+V lub przeciągaj pliki do rozmowy.',
  },
};

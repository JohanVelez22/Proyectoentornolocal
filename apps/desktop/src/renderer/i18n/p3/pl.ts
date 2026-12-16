import type { TextosP3 } from './es';

/** Asistentes paso a paso, P3 (pl). Misma forma que `es.ts`. */
export const p3Pl: TextosP3 = {
  asistente: {
    pasoDe: (n: number, total: number) => `Krok ${n} z ${total}`,
    numero: (n: number) => `Krok ${n}: `,
    hechosDe: (n: number, total: number) => `Ukończono ${n} z ${total} kroków`,
    completo: 'Wszystko gotowe',
    comprobar: 'Sprawdź ponownie',
    progreso: 'Postęp przewodnika',
    opcional: 'Opcjonalny',
    estados: {
      pendiente: 'Oczekuje',
      ahora: 'Teraz kolej na ten',
      'en-curso': 'W toku',
      hecho: 'Gotowe',
      error: 'Wystąpił problem',
      reinicio: 'Wymaga ponownego uruchomienia',
    },
    motivoBloqueado: (n: number, titulo: string) => `Najpierw ukończ krok ${n}: ${titulo}.`,
    necesitaReinicio:
      'Uruchom komputer ponownie, aby dokończyć ten krok. Po powrocie przewodnik będzie kontynuowany od miejsca, w którym został przerwany.',
    anuncio: (n: number, titulo: string, estado: string) => `Krok ${n}, ${titulo}: ${estado}.`,
    siguiente: (n: number, titulo: string) => `Teraz kolej na krok ${n}: ${titulo}.`,
  },
  wsl: {
    titulo: 'Przewodnik instalacji WSL',
    activar: {
      titulo: 'Włącz WSL w systemie Windows',
      explicacion:
        'WSL to część systemu Windows, która pozwala korzystać z Linuksa bez wychodzenia z niego. Włącza się ją tylko raz, a system Windows poprosi o uprawnienia administratora.',
      hecho: 'WSL jest włączony w systemie Windows.',
      requisitos: 'Co sprawdzono na tym komputerze',
    },
    reiniciar: {
      titulo: 'Uruchom komputer ponownie',
      explicacion:
        'System Windows kończy włączanie WSL przy ponownym uruchomieniu. Komputer nigdy nie uruchamia się ponownie sam: to Państwo decydują, kiedy.',
      hecho: 'Ponowne uruchomienie nie jest potrzebne: WSL już odpowiada.',
    },
    distro: {
      titulo: 'Zainstaluj dystrybucję Linuksa',
      explicacion:
        'Dystrybucja to Linux, z którego będą Państwo korzystać. W razie wątpliwości najczęściej wybierana jest Ubuntu.',
      hecho: (distro: string) => `Zainstalowano: ${distro}.`,
      accion: 'Zainstaluj dystrybucję…',
      elija: 'Proszę wybrać dystrybucję z listy.',
    },
    usuario: {
      titulo: 'Utwórz użytkownika Linuksa',
      explicacion:
        'Przy pierwszym otwarciu Linux prosi o nową nazwę użytkownika i nowe hasło. Nie muszą być takie same jak w systemie Windows.',
      hecho: (distro: string) => `${distro} ma już swojego użytkownika.`,
      abrir: (distro: string) => `Otwórz ${distro}, aby utworzyć użytkownika`,
      pasos:
        'Otworzy się terminal. Proszę wpisać nazwę użytkownika małymi literami, nacisnąć Enter i dwukrotnie wpisać hasło: nie jest ono widoczne podczas pisania, to normalne. Następnie proszę wrócić tutaj i kliknąć „Sprawdź ponownie”.',
      desconocido:
        'Nie udało się sprawdzić, czy użytkownik już istnieje. Jeśli po otwarciu terminal nie prosi o jego utworzenie, ten krok jest już ukończony.',
    },
    comprobar: {
      titulo: 'Sprawdź, czy działa',
      explicacion:
        'Proszę otworzyć terminal Linuksa, aby potwierdzić, że odpowiada. Stąd można go otworzyć w dowolnej chwili.',
    },
  },
  sandbox: {
    titulo: 'Przewodnik po Windows Sandbox',
    requisitos: {
      titulo: 'Sprawdź komputer',
      explicacion:
        'Windows Sandbox wymaga systemu Windows Pro, Enterprise lub Education oraz włączonej wirtualizacji procesora.',
      hecho: 'Ten komputer może korzystać z Windows Sandbox.',
      hechoProducto: (producto: string) => `${producto} może korzystać z Windows Sandbox.`,
    },
    activar: {
      titulo: 'Włącz funkcję',
      explicacion:
        'Jest zawarta w tym systemie Windows, ale wyłączona. Włącza się ją tylko raz, a system Windows poprosi o uprawnienia administratora.',
      hecho: 'Funkcja jest włączona.',
      noActivable:
        'Nie udało się potwierdzić, że ta edycja systemu Windows zawiera Windows Sandbox, dlatego włączenie stąd nie jest oferowane. Można ją włączyć samodzielnie w oknie „Funkcje systemu Windows”, zaznaczając „Piaskownica systemu Windows”.',
    },
    reiniciar: {
      titulo: 'Uruchom komputer ponownie',
      explicacion:
        'System Windows kończy instalowanie Windows Sandbox przy ponownym uruchomieniu. Komputer nigdy nie uruchamia się ponownie sam: to Państwo decydują, kiedy.',
      hecho: 'Ponowne uruchomienie nie jest potrzebne.',
    },
    abrir: {
      titulo: 'Otwórz Windows Sandbox',
      explicacion:
        'Proszę wybrać pusty system Windows albo z własnym folderem i go otworzyć. Po zamknięciu wszystko, co się w nim wydarzyło, zostaje usunięte.',
      hecho: 'Windows Sandbox jest gotowy do otwarcia.',
    },
  },
  ohMyPosh: {
    titulo: 'Przewodnik dostosowywania terminala',
    politica: {
      titulo: 'Zezwól programowi PowerShell na wczytywanie profilu',
      explicacion:
        'Profil to plik, który PowerShell odczytuje przy otwarciu; to w nim włącza się motyw. System Windows jest ustawiony tak, aby go nie odczytywać: trzeba na to zezwolić raz, tylko dla swojego użytkownika.',
      hecho: 'PowerShell może już wczytywać profil.',
      desconocido:
        'Nie udało się odczytać tego ustawienia. Proszę przejść do pozostałych kroków; jeśli na końcu motyw nie będzie widoczny, proszę tu wrócić.',
    },
    programa: {
      titulo: 'Zainstaluj Oh My Posh',
      explicacion:
        'To program, który rysuje wiersz terminala z kolorami i ikonami. Jest pobierany z oficjalnej strony i sprawdzany przed użyciem.',
    },
    fuente: {
      titulo: 'Zainstaluj czcionkę z ikonami',
      explicacion:
        'Ikony motywu wymagają czcionki typu „Nerd Font”. Bez niej zamiast ikon widać kwadraty.',
    },
    perfil: {
      titulo: 'Wybierz motyw i zastosuj go',
      explicacion:
        'Proszę wybrać motyw i najpierw zobaczyć dokładną zmianę, która zostanie zapisana w profilu. Zapisywana jest kopia na wypadek chęci powrotu.',
      hecho: (tema: string) => `Motyw zastosowany w profilu: ${tema}.`,
    },
    resultado: {
      titulo: 'Zobacz wynik',
      explicacion:
        'Proszę otworzyć nowy terminal, aby zobaczyć motyw. Tutaj można też dostosować kolory i czcionkę.',
      hecho: 'Wszystko zastosowano: proszę otworzyć nowy terminal, aby to zobaczyć.',
    },
  },
  contenedores: {
    titulo: 'Przewodnik: pierwsze kroki z kontenerami',
    abrirGuia: 'Przewodnik instalacji',
    cerrarGuia: 'Ukryj przewodnik',
    motor: {
      titulo: 'Wybierz silnik',
      explicacion: 'Silnik to program, który tworzy kontenery i je uruchamia. Wystarczy jeden.',
      podmanTexto:
        'Bezpłatny i o otwartym kodzie, także w firmach. Jest lekki i nie pozostawia stale działającego programu.',
      dockerTexto:
        'Najbardziej znany, z własnym oknem sterowania. Bezpłatny do użytku osobistego; duże firmy potrzebują płatnej licencji.',
      recomendado: 'Zalecany',
      yaInstalado: 'Już zainstalowany',
      recomendacionPodman: 'Jeśli nie mają Państwo Docker Desktop, zalecamy Podman.',
      recomendacionDocker: 'Docker Desktop jest już zainstalowany: najprościej pozostać przy nim.',
      hecho: (motor: string) => `Wybrany silnik: ${motor}.`,
      elegir: (motor: string) => `Użyj ${motor}`,
    },
    instalar: {
      titulo: (motor: string) => `Zainstaluj ${motor}`,
      tituloSinMotor: 'Zainstaluj silnik',
      explicacion:
        'Instalacja odbywa się za pomocą winget, oficjalnego instalatora systemu Windows, który sprawdza odcisk SHA-256 pobranego pliku przed jego uruchomieniem. System Windows poprosi o uprawnienia administratora.',
      hecho: (motor: string) => `${motor} jest zainstalowany.`,
      hechoVersion: (motor: string, version: string) => `${motor} ${version} jest zainstalowany.`,
      accion: (motor: string) => `Zainstaluj ${motor}`,
      despues:
        'Po zakończeniu proszę kliknąć „Sprawdź ponownie”. Jeśli nadal się nie pojawia, proszę zamknąć WolfCore Dev i otworzyć go ponownie.',
      paginaOficial: 'Otwórz oficjalną stronę',
    },
    maquina: {
      titulo: 'Utwórz pierwszą maszynę',
      tituloDocker: 'Uruchom Docker Desktop',
      explicacion:
        'W systemie Windows kontenery to programy Linuksa. Podman uruchamia je wewnątrz „maszyny”: małego Linuksa, który żyje na komputerze. Tworzy się ją tylko raz i pobiera około 1 GB.',
      explicacionDocker:
        'Proszę otworzyć Docker Desktop z menu Start i poczekać, aż poinformuje, że działa. Za pierwszym razem poprosi o zaakceptowanie warunków. Następnie proszę kliknąć „Sprawdź ponownie”.',
      hecho: 'Maszyna Podman jest włączona.',
      hechoDocker: 'Docker Desktop działa.',
    },
    prueba: {
      titulo: 'Wypróbuj z kontenerem',
      explicacion:
        'Pobierany jest bardzo mały kontener testowy, który wita się i sam się usuwa. Jeśli odpowie, wszystko działa.',
      accion: 'Uruchom kontener testowy',
      repetir: 'Powtórz test',
      confirmarTitulo: 'Uruchomić kontener testowy?',
      confirmar: (imagen: string) =>
        `Oficjalny obraz „${imagen}” zostanie pobrany i uruchomiony jeden raz. Kontener sam się usuwa po zakończeniu; obraz pozostaje na komputerze i zajmuje bardzo mało miejsca.`,
      hecho: 'Kontener testowy odpowiedział: wszystko działa.',
      salida: 'Oto, co powiedział kontener:',
      fallo:
        'Nie udało się uruchomić kontenera testowego. Proszę sprawdzić połączenie z internetem i spróbować ponownie.',
      comando: 'Równoważne polecenie, gdyby woleli Państwo uruchomić je samodzielnie:',
    },
  },
};

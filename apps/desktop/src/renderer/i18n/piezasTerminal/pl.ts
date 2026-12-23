import type { TextosPiezasTerminal } from './es';

export const piezasTerminalPl: TextosPiezasTerminal = {
  lista: {
    nombre: 'Narzędzia terminala',
    descripcion:
      'fzf, zoxide, bat, ripgrep, eza, delta i inne, z integracją z powłoką, a także zabawne efekty do wypróbowania.',
  },
  codigos: {
    'herramientas.pieza_no_disponible':
      'Ten element nie jest dostępny w tym systemie lub z tym menedżerem.',
    'herramientas.pieza_gestor_ausente':
      'Nie znaleziono {gestor} na tym komputerze: należy go zainstalować lub wybrać inny menedżer.',
    'herramientas.pieza_requiere_terminal':
      'To wymaga uprawnień (sudo): należy otworzyć terminal z poleceniem i uruchomić je samodzielnie.',
    'herramientas.pieza_instalacion_fallo':
      'Instalacja nie zakończyła się poprawnie (kod {codigo}).',
    'herramientas.pieza_no_instalada': 'Najpierw należy to zainstalować, aby móc wypróbować.',
    'herramientas.pieza_ocupado': 'Trwa już instalacja: należy poczekać na jej zakończenie.',
  },
  ui: {
    introPersonalizar:
      'Autouzupełnianie, ikony przy listowaniu i historia dla PowerShell, Zsh i Bash. Każdy element jest instalowany za pomocą oficjalnego menedżera i włączany oznaczonym blokiem w jego pliku konfiguracyjnym, z podglądem i kopią zapasową.',
    introUtilidades:
      'Bardzo przydatne narzędzia wiersza poleceń i kilka zabawnych efektów. Są instalowane za pomocą oficjalnych menedżerów, które weryfikują integralność; to, co wymaga uprawnień, uruchamia się samodzielnie w terminalu.',
    titulo: 'Autouzupełnianie, ikony i historia',
    destino: 'Gdzie',
    esteEquipo: 'Ten komputer',
    wslDe: (distro: string) => `WSL: ${distro}`,
    sinWsl:
      'W systemie Windows Zsh, Bash i efekty działają w WSL. Aby ich tu używać, należy zainstalować dystrybucję za pomocą narzędzia WSL.',
    usuarioWsl: (usuario: string) => `Użytkownik dystrybucji: ${usuario}`,
    cargando: 'Sprawdzanie, co jest zainstalowane…',
    seccionInstalar: 'Instalacja',
    seccionConfigurar: 'Włączanie w powłoce',
    seccionUtilidades: 'Narzędzia',
    seccionIntegracion: 'Integracja z powłoką (opcjonalnie)',
    seccionEfectos: 'Zabawne efekty',
    funcionaEn: 'Działa w:',
    soloWslChip: 'Windows (tylko WSL)',
    avisoSoloWsl:
      'W systemie Windows działa tylko w WSL: aby zainstalować, należy wybrać dystrybucję w polu „Gdzie”.',
    noDisponible: 'Niedostępne w tym systemie.',
    instalado: (version: string) => `Zainstalowano (wersja ${version})`,
    instaladoSinVersion: 'Zainstalowano',
    noInstalado: 'Nie zainstalowano',
    instalarCon: (gestor: string) => `Zainstaluj przez ${gestor}`,
    sinGestor:
      'Brak oficjalnego menedżera do instalacji w tym miejscu: szczegóły na stronie projektu.',
    paginaOficial: 'Oficjalna strona',
    asiSeVe: 'Tak to wygląda',
    probar: 'Wypróbuj',
    probarAyuda: 'Otwiera się w osobnym terminalu. Aby wyjść, należy nacisnąć q lub Ctrl+C.',
    probando: 'Otwarto terminal z efektem.',
    comandoApp: 'Zostanie uruchomione dokładnie to polecenie, bez uprawnień administratora:',
    comandoTerminal:
      'Wymaga uprawnień (sudo): otworzy się terminal z tym poleceniem, które należy tam uruchomić samodzielnie.',
    comandoCopiar:
      'Należy je skopiować i uruchomić samodzielnie w terminalu (aplikacja go nie uruchamia).',
    acuerdosWinget: (nombre: string, id: string) =>
      `Zostaną zaakceptowane umowy licencyjne ${nombre} (${id}) oraz źródła winget.`,
    comandoExacto: 'Dokładne polecenie, które zostanie uruchomione:',
    instalarAhora: 'Zainstaluj',
    instalando: 'Instalowanie…',
    abrirTerminal: 'Otwórz terminal z poleceniem',
    terminalAbierta: 'Otwarto terminal z poleceniem. Po zakończeniu należy sprawdzić ponownie.',
    instaladoOk: 'Instalacja zakończona. Aby z tego korzystać, należy otworzyć nowy terminal.',
    comprobar: 'Sprawdź ponownie',
    archivo: 'Plik',
    activo: 'Włączone',
    vistaPrevia: 'Podgląd',
    quitar: 'Usuń',
    aplicarPoner: 'Włącz',
    aplicarQuitar: 'Usuń blok',
    sinCambios: 'Brak zmian: plik już tak wygląda.',
    aplicado: 'Plik zaktualizowany. Aby zobaczyć zmiany, należy otworzyć nowy terminal.',
    copia: (ruta: string) => `Kopia poprzedniego pliku: ${ruta}`,
    modoNoRestaurado:
      'Nie udało się przywrócić uprawnień pliku w WSL: należy je sprawdzić poleceniem ls -l.',
    usa: (nombres: string) => `Wymaga: ${nombres}`,
    nota: 'WolfCore Dev zapisuje tylko blok między znacznikami „# >>> WolfCore Dev”, a reszta pozostaje bez zmian. Usunięcie go przywraca plik do poprzedniego stanu.',
    esteEquipoWindows: 'Windows (ten komputer)',
    destinoAyuda:
      'Wybierz, gdzie ma zostać zainstalowane: w tym systemie Windows lub wewnątrz dystrybucji Linux w WSL.',
    instalarEnWsl: (distro: string) => `Zainstaluj w WSL (${distro})`,
    instalarWslPrimero: 'Najpierw zainstaluj WSL',
    scriptOficial: 'Oficjalny skrypt',
  },
  piezas: {
    psreadline: 'Podpowiedzi z historii podczas pisania, menu pod Tab i wyszukiwanie.',
    terminalIcons: 'Ikony i kolory według typu pliku przy listowaniu folderów w PowerShell.',
    psfzf: 'Łączy fzf z PowerShell: Ctrl+R dla historii i Ctrl+T dla plików.',
    poshGit: 'Stan Git w wierszu poleceń i uzupełnianie Tab poleceń git.',
    completionPredictor:
      'Podpowiedzi z wbudowanego uzupełniania PowerShell, na liście PSReadLine (PowerShell 7.2 lub nowszy).',
    zsh: 'Nowoczesna powłoka z zaawansowanym autouzupełnianiem; podstawa Oh My Zsh.',
    ohmyzsh: 'Framework konfiguracyjny dla Zsh z motywami i wtyczkami.',
    zshAutosuggestions:
      'Podpowiada na szaro polecenie na podstawie historii; akceptuje się je strzałką →.',
    zshSyntaxHighlighting: 'Koloruje polecenia podczas pisania i oznacza błędy.',
    bashCompletion: 'Uzupełnianie klawiszem Tab dla setek programów w Bash.',
    lsd: 'ls z ikonami i kolorami (alternatywa dla eza).',
    fzf: 'Wyszukiwarka rozmyta dla plików, historii i dowolnej listy.',
    zoxide: 'Inteligentne cd: z projekt przechodzi do najczęściej używanego folderu.',
    bat: 'cat z podświetlaniem składni i numerami wierszy.',
    ripgrep: 'Bardzo szybkie wyszukiwanie tekstu w folderach (rg).',
    fd: 'Wyszukiwanie plików po nazwie, prostsze i szybsze niż find.',
    eza: 'Nowoczesne ls z ikonami, kolorami i stanem Git.',
    delta: 'Czytelne różnice Git, z kolorami i podświetlaniem.',
    lazygit: 'Interfejs Git w terminalu, obsługiwany klawiaturą.',
    tealdeer: 'tldr: krótkie, praktyczne przykłady dla każdego polecenia.',
    fastfetch: 'Podsumowanie systemu z logo systemu operacyjnego.',
    btop: 'Monitor CPU, pamięci, dysku, sieci i procesów (btop4win w Windows).',
    atuin: 'Historia z pełnym wyszukiwaniem w SQLite; tutaj tylko lokalnie, bez synchronizacji.',
    pipes: 'Kolorowe rury rosnące na ekranie.',
    cbonsai: 'Bonsai rosnące w terminalu.',
    asciiquarium: 'Animowane akwarium w ASCII.',
    ttyClock: 'Duży zegar cyfrowy w terminalu.',
    cmatrix: 'Zielony deszcz z Matrixa.',
    lavat: 'Animowana lampa lawowa.',
  },
  integraciones: {
    'ps-autocompletado':
      'Podpowiedzi w formie listy podczas pisania i menu pod Tab (PSReadLine 2.2 lub nowszy).',
    'ps-historial':
      'Historia bez duplikatów, zapisywana od razu; strzałki wyszukują według już wpisanego tekstu.',
    'ps-iconos': 'Ładuje Terminal-Icons przy uruchamianiu PowerShell.',
    'ps-git':
      'Ładuje posh-git przy otwieraniu PowerShell (z Oh My Posh decyduje jego wiersz poleceń).',
    'ps-predictor':
      'Ładuje CompletionPredictor i włącza podpowiedzi z wtyczek (tylko PowerShell 7).',
    autocompletado:
      'Zsh: menu uzupełniania i zsh-autosuggestions. Bash: bash-completion i Tab bez rozróżniania wielkości liter.',
    resaltado: 'Ładuje zsh-syntax-highlighting (umieszczane na końcu pliku).',
    historial:
      'Duża historia, wspólna dla terminali i bez duplikatów; strzałki wyszukują według już wpisanego tekstu.',
    'iconos-ls': 'ls, ll i lt z ikonami przy użyciu eza (lub lsd, jeśli brak eza).',
    fzf: 'Ctrl+R przeszukuje historię, a Ctrl+T pliki.',
    zoxide: 'Włącza polecenie z do przechodzenia między folderami.',
    bat: 'cat zaczyna używać bat (w Debianie i Ubuntu nazywa się batcat).',
    delta: 'Git używa delta do pokazywania różnic (w .gitconfig).',
    atuin:
      'Ctrl+R z atuin, tylko lokalnie: nic nie jest synchronizowane, chyba że zostanie utworzone konto.',
  },
};

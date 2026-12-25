import type { TextosInstalaciones } from './es';

export const instalacionesPl: TextosInstalaciones = {
  codigos: {
    'herramientas.instalacion_cancelada':
      'Uprawnienia administratora zostały anulowane: nic nie zainstalowano.',
    'ia.lmstudio_sin_cli':
      'Nie znaleziono narzędzia lms programu LM Studio: otwórz LM Studio raz i spróbuj ponownie.',
    'ia.catalogo_sin_red':
      'Nie udało się odczytać katalogu online: nadal używany jest katalog, który aplikacja już ma.',
    'ia.catalogo_invalido':
      'Odpowiedź katalogu online jest nieprawidłowa lub zbyt duża: została odrzucona i nadal używany jest katalog, który aplikacja już ma.',
    'ia.lmstudio_descarga_fallo': 'LM Studio nie mogło pobrać modelu (kod {codigo}).',
    'ia.explorador_nombre': 'Nazwa modelu jest nieprawidłowa.',
    'ia.servidor_imagen':
      'Nie można połączyć się z lokalnym serwerem obrazów. Upewnij się, że ComfyUI lub Stable Diffusion WebUI działa, i spróbuj ponownie.',
    'ia.respuesta_grande':
      'Dostawca zwrócił zbyt duży obraz. Spróbuj mniejszego rozmiaru lub innego dostawcy.',
    'ia.imagen_no_generada': 'Dostawca nie zwrócił żadnego obrazu.',
    'ia.sin_modelo_imagen':
      'Ten dostawca nie ma modelu generującego obrazy: wybierz innego lub zainstaluj taki, który je obsługuje.',
    'ia.lmstudio_servidor_fallo': 'Nie udało się uruchomić serwera LM Studio (kod {codigo}).',
    'ia.lmstudio_sin_app': 'Nie znaleziono LM Studio na tym komputerze.',
  },
  ui: {
    winget: {
      instalar: 'Zainstaluj',
      actualizar: 'Zaktualizuj',
      seEjecutara: 'WolfCore Dev wykona dokładnie to polecenie:',
      confirmar: 'Tak, zainstaluj',
      ejecutando: (s: number) =>
        `Instalowanie… (${s} s). Może to potrwać kilka minut: nie zamykaj WolfCore Dev.`,
      hecho: 'Instalacja zakończona.',
      yaEstaba: 'Było już zainstalowane i aktualne.',
      fallo: 'Instalacja nie zakończyła się dobrze: sprawdź komunikat ze szczegółami.',
      verSalida: 'Pokaż dane wyjściowe instalatora',
      sinWinget:
        'Ten komputer nie ma winget (Instalator aplikacji): zainstaluj go ze Sklepu Microsoft.',
      instalado: 'Zainstalowane',
      noInstalado: 'Niezainstalowane',
      paginaOficial: 'Strona oficjalna',
    },
    progreso: {
      fases: {
        preparando: 'Przygotowywanie…',
        descargando: 'Pobieranie…',
        verificando: 'Sprawdzanie pobranego pliku…',
        instalando: 'Instalowanie…',
      },
      bytes: (hecho: string, total: string) => `${hecho} / ${total}`,
      porcentaje: (n: number) => `${n} %`,
      segundos: (s: number) => `${s} s`,
      etiqueta: 'Postęp instalacji',
      aviso: 'To może potrwać kilka minut: nie zamykaj WolfCore Dev.',
      desinstalar: {
        fases: {
          deteniendo: 'Zatrzymywanie…',
          quitando: 'Usuwanie plików…',
          limpiando: 'Porządkowanie…',
        },
        etiqueta: 'Postęp odinstalowywania',
        aviso: 'To może chwilę potrwać: nie zamykaj WolfCore Dev.',
      },
    },
    pwsh: {
      titulo: 'PowerShell 7',
      intro:
        'Nowoczesna wersja PowerShell. Windows ma Windows PowerShell 5.1; kilka elementów tej strony (np. CompletionPredictor) wymaga PowerShell 7.',
      instalada: (v: string) => `Zainstalowano: ${v}`,
      instaladaSinVersion: 'Zainstalowano',
      noInstalada: 'Niezainstalowany',
      ultima: (v: string) => `Najnowsze wydanie: ${v}`,
      sinUltima: 'Nie udało się sprawdzić najnowszej wersji (brak połączenia).',
      desactualizada: 'Jest nowsza wersja',
      alDia: 'Aktualny',
      instalar: 'Zainstaluj PowerShell 7',
      actualizar: 'Zaktualizuj PowerShell 7',
      viaWinget:
        'Instalowany przez winget, tylko dla Twojego użytkownika i bez uprawnień administratora. Zostanie wykonane to polecenie:',
      viaMsi:
        'Ten komputer nie ma winget: zostanie użyty oficjalny instalator MSI PowerShell. Oto kroki:',
      pasoDescargar: 'Pobrać oficjalny MSI z wydania github.com/PowerShell/PowerShell.',
      pasoHuella:
        'Sprawdzić jego SHA-256 z plikiem hashes.sha256 z tego samego wydania. Bez sumy kontrolnej nic nie jest instalowane.',
      pasoMsiexec:
        'Uruchomić msiexec /package <MSI> /quiet /norestart z uprawnieniami administratora (Windows zapyta raz).',
      hecho: 'Gotowe. Otwórz nowy terminal, aby używać PowerShell 7.',
      hechoMsi: (v: string) =>
        `PowerShell ${v} został zainstalowany. Otwórz nowy terminal, aby go używać.`,
    },
    pasos: {
      titulo: 'Zainstaluj wszystko, czego brakuje',
      ayuda:
        'Przejrzyj polecenia: po potwierdzeniu WolfCore Dev wykona je po kolei, bez uprawnień administratora, i pokaże postęp każdego z nich.',
      boton: (n: number) => `Zainstaluj brakujące (${n})`,
      nada: 'Niczego brakującego nie da się zainstalować stąd.',
      confirmar: 'Tak, wykonaj polecenia',
      progreso: (i: number, n: number) => `Krok ${i} z ${n}`,
      estado: {
        pendiente: 'Oczekuje',
        enCurso: 'W toku…',
        ok: 'Gotowe',
        fallo: 'Niepowodzenie',
      },
      terminado: (ok: number, n: number) => `Zakończono: zainstalowano ${ok} z ${n}.`,
    },
    filtro: {
      otroSistema: (sistema: string) =>
        `Ten komputer to nie ${sistema}: WolfCore Dev instaluje tylko w systemie, w którym jest otwarty. Na komputerze z ${sistema} użyj poleceń z przewodnika powyżej.`,
      linuxSinWsl:
        'Aby instalować w Linuksie z tego komputera, potrzebna jest dystrybucja WSL: utwórz ją narzędziem WSL.',
    },
    lmStudio: {
      instalarAyuda:
        'LM Studio nie jest zainstalowany. Instaluje się go przez winget (ElementLabs.LMStudio), tylko dla Twojego użytkownika:',
      sinCli:
        'LM Studio jest zainstalowane, ale nie utworzyło jeszcze narzędzia lms. Otwórz je stąd, a WolfCore Dev sprawdzi to samodzielnie.',
      iniciar: 'Uruchom serwer',
      iniciarAyuda:
        'Uruchamia serwer LM Studio tylko na 127.0.0.1:1234 (niewidoczny z innych komputerów). Zostanie wykonane:',
      iniciando: (s: number) => `Uruchamianie serwera… (${s} s)`,
      iniciado: 'Serwer LM Studio uruchomiony na 127.0.0.1:1234.',
      abrir: 'Otwórz LM Studio',
      abriendo: 'Otwieranie LM Studio…',
      esperandoCli: (s: number) => `Czekanie, aż LM Studio skończy się przygotowywać… (${s} s)`,
      noAparecio:
        'LM Studio nie utworzyło jeszcze narzędzia lms. Poczekaj, aż się w pełni wczyta, i naciśnij «Sprawdź ponownie».',
      abrirFallo: 'Nie udało się otworzyć LM Studio.',
      listo: 'Gotowe: narzędzie lms jest już dostępne.',
    },
    agentes: {
      grupoCli: 'Konsolowe (CLI)',
      grupoCliAyuda:
        'Używane w terminalu. Pakiety npm instaluje się Node z WolfCore Dev; Antigravity CLI przez winget.',
      grupoGui: 'Z interfejsem (GUI)',
      grupoGuiAyuda:
        'Aplikacje desktopowe. Instaluje się je przez winget z oficjalnego pakietu, którego suma kontrolna jest weryfikowana.',
      sinHermes:
        'Hermes Agent nie ma aplikacji desktopowej w winget, a jego instalator to skrypt bez opublikowanej sumy kontrolnej: WolfCore Dev go nie uruchamia. Skorzystaj z oficjalnego przewodnika.',
    },
    locales: {
      puerto: 'Port',
      guardarPuerto: 'Zapisz port',
      puertoGuardado: (p: number) =>
        `Zapisano port ${p}: zostanie użyty przy następnym uruchomieniu.`,
      autoIniciar: 'Włącz przy starcie WolfCore Dev',
      ayuda:
        'Zawsze tylko na 127.0.0.1 (niewidoczny z innych komputerów). Port od 1024 do 65535 i musi być wolny.',
    },
    omni: {
      instalar: 'Zainstaluj OmniRoute',
      instalarAyuda:
        'Instalowany przy użyciu Node z WolfCore Dev we własnym folderze (globalny npm pozostaje nietknięty). Potem jest sprawdzany automatycznie.',
      instalado: 'Sprawdzono: OmniRoute jest zainstalowany. Możesz go teraz uruchomić.',
    },
  },
};

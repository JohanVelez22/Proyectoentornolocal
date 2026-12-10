import type { TextosP2 } from './es';

/** Ronda del 11 de diciembre, P2 (pl). Misma forma que `es.ts`. */
export const p2Pl: TextosP2 = {
  motivos: {
    sinCambios: 'Brak zmian do zapisania.',
  },
  agentes: {
    quitarRegistro: 'Usuń rejestrację',
    estados: {
      huerfano:
        'WolfCore Dev nadal jest zarejestrowany w jego konfiguracji z poprzedniej instalacji. Zainstaluj go, aby z niego korzystać, albo usuń rejestrację.',
      instalable: 'Instaluje się przez npm, z Node od WolfCore Dev.',
      winget: 'Instaluje się przez winget, oficjalny instalator Windows.',
      manual: 'Instaluje się ręcznie: przewodnik wyjaśnia jak.',
      sinConectar: 'Połącz go, aby korzystał z narzędzi WolfCore Dev.',
      conectado: 'Połączony: korzysta z narzędzi WolfCore Dev.',
    },
  },
  gestor: {
    compatibles:
      'Bazy SQL otwierają się w Adminerze (MySQL, MariaDB i PostgreSQL). phpMyAdmin w Usługach otwiera tylko MySQL i MariaDB.',
    sinGestor:
      'MongoDB nie otwiera się w menedżerze WWW: Adminer i phpMyAdmin obsługują tylko bazy SQL. Użyj mongosh lub MongoDB Compass.',
    instalarAdminer: 'Zainstaluj Adminer',
    instalarPhp: 'Zainstaluj PHP',
    encenderPhp: 'Uruchom PHP',
    encenderMotor: (m: string) => `Uruchom ${m}`,
    motivos: {
      faltaPhp: 'Adminer działa na PHP: zainstaluj wersję PHP, aby otwierać bazy stąd.',
      noInstalado: 'Aby otwierać bazy stąd, zainstaluj Adminer: to jeden plik, bez konfiguracji.',
      phpApagado: 'Adminer działa na PHP: uruchom go, aby otworzyć bazy.',
    },
  },
  ftp: {
    redLocalSi: 'Włączone: inne urządzenia w sieci mogą się łączyć, gdy serwer FTP działa.',
    redLocalNo: 'Wyłączone: połączyć może się tylko ten komputer (127.0.0.1).',
    porProyecto: 'Każdy projekt włącza swój dostęp w Projektach.',
  },
  carga: {
    cargando: 'Wczytywanie…',
    tarde: 'Trwa to dłużej niż zwykle. Możesz poczekać lub anulować.',
  },
  disco: {
    ocupados: (u: string, p: number) => `${u} zajęte (${p}%)`,
  },
};

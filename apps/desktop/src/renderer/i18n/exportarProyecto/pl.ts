import type { TextosExportarProyecto } from './es';

export const exportarProyectoPl: TextosExportarProyecto = {
  codigos: {
    'portable.destino_invalido': 'Proszę wybrać w oknie dialogowym, gdzie zapisać plik .wolfcore.',
    'portable.sin_carpeta': 'Folder projektu już nie istnieje.',
    'portable.clave_requerida':
      'Potrzebne jest hasło: plik .env i zaszyfrowaną bazę można przenieść lub otworzyć tylko za jego pomocą.',
    'portable.clave_incorrecta':
      'To hasło nie pasuje do tego pliku. Na tym komputerze nic nie zostało zmienione.',
    'portable.no_existe': 'Pliku nie ma już w wybranym miejscu.',
    'portable.danado':
      'Plik nie jest prawidłowym projektem WolfCore Dev lub jest uszkodzony. Nic nie zostało zmienione.',
    'portable.version_no_soportada':
      'Plik utworzono w nowszej wersji WolfCore Dev (format {version}). Proszę zaktualizować aplikację, aby go zaimportować.',
    'portable.demasiado_grande': 'Projekt przekracza maksymalny dozwolony rozmiar ({maximo}).',
    'portable.demasiados_archivos': 'Projekt zawiera zbyt wiele plików (maksymalnie {maximo}).',
    'portable.sin_confirmar': 'Należy potwierdzić import.',
    'portable.dominio_ocupado':
      'Domena {dominio} jest już używana przez inny projekt: proszę wybrać inną.',
    'portable.origen_invalido': 'Ten plik nie pozwala w ten sposób pobrać plików projektu.',
    'portable.carpeta_invalida':
      'Ten folder się nie nadaje: proszę wybrać inny, niesystemowy, oraz nazwę bez ukośników i bez kropki na końcu.',
    'portable.carpeta_en_uso': 'Ten folder należy już do innego projektu.',
    'portable.carpeta_no_vacia':
      'Folder docelowy już istnieje i nie jest pusty: proszę wybrać inną nazwę lub inny folder.',
    'portable.sin_puerto': 'Projekt wymaga portu, a plik go nie zawiera.',
    'portable.base_invalida': 'Nazwa bazy danych jest nieprawidłowa.',
    'portable.base_existe':
      'Baza o nazwie {nombre} już istnieje: proszę wpisać inną nazwę, aby jej nie nadpisać.',
    'portable.en_curso': 'Eksport lub import projektu jest już w toku.',
  },
  ui: {
    menu: 'Eksportuj projekt…',
    exportar: {
      titulo: (nombre: string) => `Eksport „${nombre}”`,
      intro:
        'Zostanie zapisany jeden plik .wolfcore, dzięki któremu można otworzyć ten projekt na innym komputerze z WolfCore Dev.',
      siempre: 'Zawsze dołączane',
      siempreTexto:
        'Nazwa, domena i rozszerzenie; typ i framework; wersje PHP i Node oraz rozszerzenia PHP; serwer WWW, folder publiczny i opcje witryny (HTTPS, subdomeny, Xdebug, własny php.ini); silnik i wersja bazy danych.',
      nunca: 'Klucze WolfCore Dev, jego tokeny ani hasła jego usług nigdy nie są dołączane.',
      opcional: 'Proszę wybrać, co jeszcze dołączyć',
      base: 'Zrzut bazy danych',
      baseDetalle: (nombre: string, tamano: string) => `Baza ${nombre} (${tamano}).`,
      baseApagada:
        'Baza nie znajduje się na włączonym serwerze WolfCore Dev: proszę go włączyć, aby można było ją dołączyć.',
      sinBase: 'Ten projekt nie ma powiązanej bazy danych.',
      archivos: 'Pliki projektu',
      archivosDetalle: (total: number, tamano: string, fuera: number) =>
        `Liczba plików: ${total} (${tamano}). Pominięto ${fuera}: vendor, node_modules, pamięci podręczne, dzienniki i pliki z sekretami.`,
      gitConRepositorio:
        'Nie ma zdalnego repozytorium Git: folder .git jest przenoszony razem z plikami.',
      gitSinRepositorio: (remoto: string, rama: string) =>
        `Folder .git nie jest przenoszony: zapisywany jest adres zdalnego repozytorium (${remoto}) i gałąź (${rama}).`,
      env: 'Plik .env, zaszyfrowany hasłem',
      envAviso:
        'Plik .env może zawierać hasła i klucze. Jest przenoszony wyłącznie zaszyfrowany hasłem wpisanym tutaj; osoba, która otrzyma plik, będzie go potrzebować.',
      envSinMarcar: {
        archivo: 'Jeśli nie zaznaczono, eksportowany jest szablon .env.example.',
        claves: 'Jeśli nie zaznaczono, eksportowane są tylko nazwy zmiennych, bez ich wartości.',
        ninguno: 'Ten projekt nie ma pliku .env.',
      },
      clave: 'Hasło',
      claveOpcional: 'Hasło (opcjonalnie)',
      claveRepetir: 'Powtórz hasło',
      claveAyuda:
        'Co najmniej 10 znaków. Hasło nie jest nigdzie zapisywane: jeśli zostanie zapomniane, zaszyfrowanych danych nie będzie można odzyskać.',
      claveBase:
        'Jeśli ustawiono hasło, zrzut bazy również jest przenoszony w postaci zaszyfrowanej.',
      claveCorta: 'Hasło musi mieć co najmniej 10 znaków.',
      claveDistinta: 'Oba hasła nie są zgodne.',
      vista: 'Podgląd',
      calculando: 'Obliczanie…',
      tamano: (tamano: string) => `Przybliżony rozmiar: ${tamano} bez kompresji.`,
      entra: {
        datos: 'Dane i konfiguracja projektu',
        base: 'Zrzut bazy danych',
        baseCifrada: 'Zrzut bazy danych (zaszyfrowany)',
        archivos: (total: number) => `Plików projektu: ${total}`,
        repositorio: 'Folder .git',
        envCifrado: 'Zaszyfrowany .env',
        envEjemplo: 'Szablon .env bez sekretów',
      },
      exportarBoton: 'Eksportuj…',
      exportando: 'Eksportowanie…',
      fases: {
        archivos: 'Zbieranie plików…',
        base: 'Zrzucanie bazy danych…',
        empaquetar: 'Tworzenie pliku…',
      },
      hecho: (archivo: string, tamano: string) =>
        `Projekt wyeksportowano do ${archivo} (${tamano}).`,
      avisos: {
        base_no_incluida: 'Bazy danych nie dołączono: była niedostępna.',
        base_fallo: 'Nie udało się zrzucić bazy danych; plik utworzono bez niej.',
        env_no_incluido: 'Pliku .env nie dołączono: projekt go nie ma.',
      },
    },
    importar: {
      boton: 'Importuj projekt WolfCore…',
      titulo: 'Import projektu WolfCore',
      soltar: 'Upuść tutaj plik .wolfcore, aby go zaimportować',
      pasos: {
        archivo: 'Plik',
        archivos: 'Pliki',
        dominio: 'Domena',
        requisitos: 'Wymagania',
        opciones: 'Opcje',
        resumen: 'Podsumowanie',
      },
      archivo: {
        texto:
          'Proszę wybrać plik .wolfcore wyeksportowany na innym komputerze. Przed wprowadzeniem jakichkolwiek zmian jest on sprawdzany w całości i nic z jego zawartości nie jest nigdy uruchamiane.',
        elegir: 'Wybierz plik…',
        cambiar: 'Wybierz inny plik',
        ninguno: 'Nie wybrano pliku.',
        leyendo: 'Odczytywanie i sprawdzanie pliku…',
        origen: (fecha: string, version: string) =>
          `Wyeksportowano ${fecha} w WolfCore Dev ${version}.`,
        ignoradas: (n: number) =>
          `Zostanie pominiętych wpisów pliku niezwiązanych z projektem: ${n}.`,
        trae: 'Co zawiera',
        proyecto: (nombre: string, tipo: string) => `Projekt ${nombre} (${tipo})`,
        php: (version: string) => `PHP ${version}`,
        node: (version: string) => `Node.js ${version}`,
        base: (motor: string, nombre: string) => `Baza danych ${nombre} (${motor})`,
        baseSinVolcado: 'bez zrzutu',
        baseCifrada: 'zaszyfrowany zrzut',
        baseEnClaro: 'ze zrzutem',
        archivos: (total: number, tamano: string) => `Liczba plików: ${total} (${tamano})`,
        sinArchivos: 'Nie zawiera plików projektu.',
        remoto: (remoto: string) => `Zdalne repozytorium Git: ${remoto}`,
        env: {
          cifrado: '.env zaszyfrowany hasłem',
          ejemplo: 'Szablon .env bez sekretów',
          ninguno: 'Bez .env',
        },
      },
      archivos: {
        titulo: 'Skąd pobrać pliki projektu?',
        origenes: {
          paquete: 'Wypakować je z pliku',
          clonar: 'Sklonować je z zapisanego zdalnego repozytorium Git',
          carpeta: 'Mam je już w folderze na tym komputerze',
        },
        gitClonarDetalle: (remoto: string, rama: string) => `${remoto} (gałąź ${rama})`,
        carpetaPadre: 'Folder, w którym zostanie utworzony projekt',
        carpetaExistente: 'Folder projektu',
        elegirCarpeta: 'Wybierz folder…',
        sinCarpeta: 'Nie wybrano folderu.',
        nombre: 'Nazwa nowego folderu',
        nombreInvalido:
          'Proszę wpisać nazwę folderu bez ukośników, bez dwukropków i bez kropki na końcu.',
        destino: (ruta: string) => `Zostanie utworzony ${ruta}.`,
        noSeToca: 'Żaden plik już istniejący w tym folderze nie zostanie usunięty ani nadpisany.',
      },
      dominio: {
        titulo: 'Domena na tym komputerze',
        nombre: 'Nazwa',
        ocupado: (original: string) =>
          `${original} jest już używana przez inny projekt na tym komputerze: proponowana jest inna nazwa.`,
        resultado: (dominio: string) => `Projekt będzie otwierany pod adresem ${dominio}.`,
        invalido: 'Proszę wpisać nazwę składającą się z liter, cyfr lub myślników.',
        faltaConfirmar: 'Proszę zaznaczyć pole, aby potwierdzić to rozszerzenie.',
      },
      requisitos: {
        texto:
          'Oto, czego projekt potrzebuje na tym komputerze. Brakujące elementy można zainstalować teraz albo kontynuować i zainstalować je później w sekcji Usługi.',
        seguirSin:
          'Czegoś jeszcze brakuje: projekt zostanie utworzony, ale nie otworzy się, dopóki nie zostanie to zainstalowane.',
      },
      opciones: {
        titulo: 'Co zrobić podczas importu',
        base: 'Przywrócić bazę danych',
        baseNombre: 'Nazwa bazy na tym komputerze',
        baseNoSePisa: 'Istniejąca baza nigdy nie jest nadpisywana.',
        baseNombreInvalido:
          'Proszę używać tylko liter, cyfr, myślników i podkreślenia (maksymalnie 64).',
        env: 'Użyć pliku .env z archiwum',
        envAjuste:
          'Plik .env jest dostosowywany do tego komputera (adres witryny oraz serwer i port bazy danych), z uprzednią kopią, jeśli już istniał.',
        envEjemplo:
          'Bez pliku .env z archiwum używany jest szablon i trzeba będzie uzupełnić jego wartości.',
        clave: 'Hasło pliku',
        claveAyuda:
          'To, które wpisano podczas eksportu. Jest potrzebne dla pliku .env i dla zaszyfrowanej bazy.',
        composer: 'Uruchomić composer install',
        npm: 'Uruchomić npm install',
        sinScripts:
          'Ze względów bezpieczeństwa zależności są instalowane bez uruchamiania skryptów projektu. Proszę przejrzeć kod i uruchomić je samodzielnie, jeśli kod jest godny zaufania.',
        confirmar:
          'Rozumiem, że projekt zostanie utworzony na tym komputerze na podstawie zawartości pliku.',
        importarBoton: 'Importuj projekt',
        faltaClave: 'Proszę wpisać hasło pliku lub odznaczyć .env i bazę.',
        faltaConfirmar: 'Proszę zaznaczyć pole potwierdzenia.',
      },
      progreso: {
        titulo: 'Importowanie projektu…',
        noCierre: 'Proszę nie zamykać WolfCore Dev do zakończenia procesu.',
        fases: {
          validar: 'Sprawdzanie pliku…',
          archivos: 'Przygotowywanie plików…',
          env: 'Przygotowywanie pliku .env…',
          sitio: 'Tworzenie witryny…',
          base: 'Przywracanie bazy danych…',
          dependencias: 'Instalowanie zależności…',
        },
      },
      resumen: {
        listo: (dominio: string) => `Projekt został zaimportowany pod adresem ${dominio}.`,
        parcial: 'Import zakończył się, ale są rzeczy do sprawdzenia.',
        sinSitio: 'Pliki trafiły do swojego folderu, ale nie udało się utworzyć witryny.',
        carpeta: (ruta: string) => `Folder: ${ruta}`,
        copiaEnv: (ruta: string) => `Kopia poprzedniego pliku .env: ${ruta}`,
        hecho: 'Co jest gotowe',
        falta: 'Co zostało do zrobienia',
        nadaPendiente: 'Nic nie zostało do zrobienia.',
        pasos: {
          archivos: 'Pliki projektu',
          env: 'Plik .env',
          sitio: 'Witryna i domena',
          base: 'Baza danych',
          composer: 'composer install',
          npm: 'npm install',
        },
        estados: { listo: 'Gotowe', omitido: 'Nie wykonano', fallo: 'Niepowodzenie' },
        motivos: {
          no_pedido: 'nie zażądano',
          no_viene: 'plik tego nie zawiera',
          sin_servidor: 'nie zainstalowano serwera tego typu',
          base_existe: 'baza o tej nazwie już istniała i nie została zmieniona',
          sin_sitio: 'witryna nie została utworzona',
          sin_env: 'projekt nie ma pliku .env',
          ya_habia_env: 'folder zawierał już plik .env i został zachowany',
          sin_composer_json: 'brak pliku composer.json',
          sin_package_json: 'brak pliku package.json',
          error: 'wystąpił błąd',
        },
        pendientes: {
          confiar:
            'Projekt pochodzi z innego komputera i nie jest zaufany: proszę przejrzeć jego kod i oznaczyć go jako zaufany, aby używać jego poleceń i procesów.',
          subdominios: 'Subdomeny nie zostały utworzone: proszę dodać je w sekcji Edytuj projekt.',
          extensiones_php: (lista: string) =>
            `Proszę włączyć te rozszerzenia PHP, których używał projekt: ${lista}.`,
          php_ini:
            'Niektóre ustawienia php.ini z pliku nie zostały zastosowane ze względów bezpieczeństwa: proszę je przejrzeć w sekcji Edytuj projekt.',
          xdebug:
            'Xdebug został dostarczony wyłączony: w razie potrzeby proszę go włączyć w sekcji Edytuj projekt.',
          apache:
            'Projekt używał serwera Apache, który nie jest zainstalowany: utworzono go z Nginx.',
          env_revisar:
            'Proszę uzupełnić wartości w pliku .env: został utworzony na podstawie szablonu.',
          wp_config: 'Proszę sprawdzić dane bazy danych w pliku wp-config.php.',
          dependencias: 'Proszę zainstalować zależności projektu (Composer lub npm).',
          sin_scripts:
            'Zależności zainstalowano bez uruchamiania skryptów: proszę uruchomić je samodzielnie, jeśli projektowi można ufać.',
          usuario_bd:
            'Nie udało się utworzyć własnego użytkownika bazy danych: plik .env zachował poprzedniego.',
          repositorio_sin_remoto:
            'Repozytorium Git pochodzi bez zdalnego repozytorium i hooków: w razie potrzeby proszę skonfigurować zdalne repozytorium.',
        },
        abrir: 'Otwórz witrynę',
      },
      siguiente: 'Dalej',
      atras: 'Wstecz',
    },
  },
};

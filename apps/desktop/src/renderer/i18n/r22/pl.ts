/* Textos de «Auditar seguridad» (R20). Generado; editar con cuidado. */
import type { TextosR22 } from './es';

export const r22Pl: TextosR22 = {
  auditoria: {
    titulo: 'Audyt bezpieczeństwa',
    intro:
      'Sprawdza ten lokalny projekt pod kątem znanych problemów bezpieczeństwa. Tylko czyta: niczego nie uruchamia, nie dotyka bazy danych i nigdy nie opuszcza tego komputera.',
    avisoLegal:
      'Tylko dla Twoich projektów, na tym komputerze. To pomoc, nie gwarancja: sprawdź każde ustalenie.',
    elegir: 'Wybierz projekt',
    sinProyectos: 'Nie ma jeszcze projektów.',
    opcionSondas: 'Przetestuj też działającą witrynę',
    opcionSondasAyuda:
      'Pobiera strony z lokalnej witryny (tylko odczyt), aby wykryć widoczne wrażliwe pliki, nagłówki, ciasteczka oraz jak odpowiada na dane z «<>» lub cudzysłowami. Projekt musi być uruchomiony.',
    opcionCapturas: 'Zapisz zrzut ekranu jako dowód',
    opcionCapturasAyuda: 'Zapisuje obraz strony głównej do raportu. Można go później usunąć.',
    auditar: 'Audytuj',
    auditando: 'Audytowanie…',
    cancelar: 'Anuluj',
    faseCodigo: 'Sprawdzanie kodu…',
    faseSondas: 'Testowanie witryny…',
    faseCapturas: 'Zapisywanie zrzutu…',
    sinHallazgos: 'Nie znaleziono znanych problemów.',
    sinHallazgosNota: 'To nie gwarancja bezpieczeństwa: obejmuje najczęstsze problemy.',
    estadoSinProyecto: 'Nie udało się odczytać projektu.',
    estadoNoAbre: 'Witryna nie odpowiedziała; sprawdzono tylko kod.',
    archivosMirados: 'sprawdzonych plików',
    conSondas: 'Działająca witryna została przetestowana.',
    donde: 'Gdzie',
    evidencia: 'Co zobaczono',
    comoArreglar: 'Jak naprawić',
    casos: 'przypadków',
    caso: 'przypadek',
    copiarInforme: 'Kopiuj raport',
    guardarInforme: 'Zapisz raport',
    informeCopiado: 'Raport skopiowany.',
    evidenciaTitulo: 'Dowód',
    personalizadosTitulo: 'Własne audyty projektu',
    arregloLabel: 'Jak to naprawić',
    borrarCapturas: 'Usuń zrzuty',
    capturasBorradas: 'Zrzuty usunięte.',
    resumenTitulo: 'Wynik',
    ultima: 'Ostatni audyt',
    verInforme: 'Pokaż raport',
    noLocalAviso:
      'Witryna jest audytowana tylko, gdy jest lokalna (localhost lub domena .test/.localhost).',
    niveles: {
      critico: 'Krytyczny',
      alto: 'Wysoki',
      medio: 'Średni',
      bajo: 'Niski',
    },
    tipos: {
      inyeccion_sql: {
        titulo: 'Wstrzyknięcie SQL',
        texto:
          'Zapytanie jest budowane przez wklejanie danych z zewnątrz. Ktoś mógłby odczytać lub usunąć bazę. Używaj zapytań przygotowanych z parametrami (? lub :nazwa); nigdy nie wklejaj tekstu.',
      },
      inyeccion_comandos: {
        titulo: 'Wstrzyknięcie poleceń',
        texto:
          'Coś jest uruchamiane w systemie z danymi z zewnątrz. Na Twojej maszynie mogą wykonać polecenia. Nie wywołuj systemu z danymi użytkownika; jeśli to konieczne, ściśle waliduj i stosuj escaping.',
      },
      secreto_en_codigo: {
        titulo: 'Sekret w kodzie',
        texto:
          'W kodzie zapisano klucz, token lub hasło. Kto widzi kod, ma je. Przenieś je do .env lub sejfu sekretów i zmień, jeśli już wyciekły.',
      },
      env_versionado: {
        titulo: '.env w repozytorium',
        texto:
          'Plik .env nie jest w .gitignore: jego sekrety mogą trafić do repozytorium. Dodaj go do .gitignore i zmień wszelkie już wysłane klucze.',
      },
      depuracion_activa: {
        titulo: 'Tryb debugowania włączony',
        texto:
          'Tryb debugowania pokazuje każdemu błędy, ścieżki i dane wewnętrzne. Wyłącz go w produkcji (APP_DEBUG=false, DEBUG=False, display_errors=Off).',
      },
      xss_salida: {
        titulo: 'Niezescapowane wyjście (XSS)',
        texto:
          'Dane z zewnątrz są wypisywane na stronie bez escapowania. Można wstrzyknąć skrypty. Zawsze escapuj wyjście (htmlspecialchars, szablony z auto-escapowaniem; unikaj v-html lub innerHTML z danymi użytkownika).',
      },
      clave_insegura: {
        titulo: 'Niebezpieczny klucz aplikacji',
        texto:
          'Klucz aplikacji jest pusty lub przykładowy. Wygeneruj własny losowy klucz (np. php artisan key:generate).',
      },
      credencial_debil: {
        titulo: 'Słabe poświadczenie',
        texto:
          'Jest puste lub bardzo popularne hasło (root, admin…). Ustaw silne i unikalne hasło.',
      },
      cors_abierto: {
        titulo: 'CORS otwarty dla wszystkich',
        texto:
          'Dostęp dozwolony z dowolnego źródła (Access-Control-Allow-Origin: *). Ogranicz go do naprawdę potrzebnych źródeł.',
      },
      archivo_expuesto: {
        titulo: 'Wrażliwy plik na widoku',
        texto:
          'Prywatny plik można pobrać z sieci (.env, .git, kopie .sql…). Zablokuj go na serwerze lub usuń z folderu publicznego.',
      },
      xss_reflejado: {
        titulo: 'Odbite XSS',
        texto:
          'Witryna zwróciła znacznik «<>» bez escapowania: jest podatna na skrypty wstrzyknięte przez adres. Escapuj wyjście.',
      },
      sql_error: {
        titulo: 'Ujawniony błąd SQL',
        texto:
          'Po dodaniu cudzysłowu do parametru witryna zwróciła błąd bazy: możliwe wstrzyknięcie SQL. Używaj zapytań przygotowanych i nie pokazuj błędów.',
      },
      sin_cabeceras: {
        titulo: 'Brak nagłówków bezpieczeństwa',
        texto:
          'Witryna nie wysyła nagłówków chroniących przeglądarkę (X-Content-Type-Options, X-Frame-Options lub CSP, Referrer-Policy…). Dodaj je na serwerze.',
      },
      cookie_insegura: {
        titulo: 'Niebezpieczne ciasteczko',
        texto:
          'Ciasteczko nie ma HttpOnly, Secure ani SameSite, więc łatwiej je ukraść lub nadużyć. Dodaj te atrybuty.',
      },
      listado_directorios: {
        titulo: 'Otwarta lista katalogów',
        texto: 'Serwer pokazuje zawartość folderu (Index of /). Wyłącz listowanie katalogów.',
      },
      revela_version: {
        titulo: 'Widoczna wersja serwera',
        texto:
          'Serwer podaje dokładną wersję (Server, X-Powered-By), co pomaga atakującemu. Ukryj ją.',
      },
    },
  },
};

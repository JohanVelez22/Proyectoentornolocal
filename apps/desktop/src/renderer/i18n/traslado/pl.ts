import type { FormasPlural } from '../../utilidades/plurales';
import type { TextosTraslado } from './es';

/** Cambio de versión de una base de datos (pl). Misma forma que `es.ts`. */
export const trasladoPl: TextosTraslado = {
  tipos: {
    tabla: 'tabela',
    vista: 'widok',
    vista_materializada: 'widok zmaterializowany',
    secuencia: 'sekwencja',
    indice: 'indeks',
    funcion: 'funkcja',
    procedimiento: 'procedura',
    disparador: 'wyzwalacz',
    evento: 'zdarzenie',
    tipo: 'typ',
    restriccion: 'ograniczenie',
    esquema: 'schemat',
    extension: 'rozszerzenie',
  },
  objeto: '{tipo} {nombre}',
  objetoEnTabla: '{tipo} {nombre} w tabeli {tabla}',
  separador: ', ',
  yMas: {
    one: '{lista} i jeszcze {n}',
    few: '{lista} i jeszcze {n}',
    many: '{lista} i jeszcze {n}',
    other: '{lista} i jeszcze {n}',
  } satisfies FormasPlural,
  conBase: '{base}: {texto}',
  avisos: {
    'traslado.recreados': {
      uno: 'Zrzut nie przeniósł poprawnie tego obiektu ({lista}): został utworzony ponownie w {destino} na podstawie {origen}. Nie trzeba nic robić.',
      varios:
        'Zrzut nie przeniósł poprawnie tych obiektów ({lista}): zostały utworzone ponownie w {destino} na podstawie {origen}. Nie trzeba nic robić.',
    },
    'traslado.objeto_no_trasladado':
      'Nie udało się przenieść obiektu ({objeto}): pozostał w {origen}, gdzie nic nie zmieniono. Aby go odzyskać, należy wykonać tam {sql}, a wynik wykonać w tej bazie w {destino}.',
    'traslado.usuario_no_copiado':
      'Nie udało się skopiować użytkownika {usuario} do {destino}. Należy utworzyć go tam z tym samym hasłem i nadać mu uprawnienia: {sql}',
    'traslado.definidores_sin_cuenta': {
      uno: 'Istnieją widoki, procedury, wyzwalacze lub zdarzenia zdefiniowane jako {lista}; takiego konta nie ma w {destino}: przy użyciu zakończą się błędem. Należy utworzyć tam to konto albo utworzyć te obiekty ponownie z innym DEFINER.',
      varios:
        'Istnieją widoki, procedury, wyzwalacze lub zdarzenia zdefiniowane jako {lista}; takich kont nie ma w {destino}: przy użyciu zakończą się błędem. Należy utworzyć tam te konta albo utworzyć te obiekty ponownie z innym DEFINER.',
    },
    'traslado.pg_objetos_no_trasladados': {
      uno: 'Nie przeniesiono obiektu: {lista}. Pozostał w {origen}, gdzie nic nie zmieniono: aby go odzyskać, należy wykonać tam kopię zapasową bazy i przywrócić ją w {destino} albo ręcznie utworzyć to, czego brakuje.',
      varios:
        'Nie przeniesiono obiektów: {lista}. Pozostały w {origen}, gdzie nic nie zmieniono: aby je odzyskać, należy wykonać tam kopię zapasową bazy i przywrócić ją w {destino} albo ręcznie utworzyć to, czego brakuje.',
    },
    'traslado.pg_dueno_no_copiado':
      'Nie udało się skopiować do {destino} użytkownika {usuario}, właściciela bazy: projekt, który z niego korzysta, nie będzie mógł się połączyć. Należy utworzyć go tam z tym samym hasłem i zwrócić mu bazę: {sql} Następnie wewnątrz bazy: {sqlEnBase}',
    'traslado.pg_roles_sin_copiar': {
      uno: 'Z bazy korzystał też użytkownik {lista}, którego nie ma w {destino}: kopiowany jest tylko właściciel każdej bazy. Aby mógł znów się łączyć, należy utworzyć go tam z jego hasłem ({sql}) i ponownie nadać mu uprawnienia poleceniem GRANT.',
      varios:
        'Z bazy korzystali też użytkownicy {lista}, których nie ma w {destino}: kopiowany jest tylko właściciel każdej bazy. Aby mogli znów się łączyć, należy utworzyć ich tam z ich hasłami ({sql}) i ponownie nadać im uprawnienia poleceniem GRANT.',
    },
    'traslado.sin_comprobar':
      'Nie udało się sprawdzić, czy baza dotarła w całości, ani skopiować jej użytkowników do {destino}. W MySQL i MariaDB nie skopiowano też procedur, wyzwalaczy ani zdarzeń: nadal są w {origen}, gdzie nic nie zmieniono. Należy porównać jej tabele, widoki i procedury z tymi w {origen}, gdzie nic nie zmieniono, i utworzyć w {destino} użytkownika, z którego korzysta projekt.',
    'traslado.con_definer':
      'Zawiera widoki, procedury lub wyzwalacze z DEFINER, a użytkownicy nie są kopiowani do {destino}: należy utworzyć ich tam albo zmienić DEFINER.',
    'traslado.proyecto_en_origen':
      'Projekt {proyecto} nadal łączy się z {origen} (port {puertoOrigen}), gdzie nic nie zmieniono. Aby korzystał z {destino}, należy zmienić port jego bazy danych na {puertoDestino} w jego pliku {archivo}: nazwa bazy, użytkownik i hasło pozostają te same.',
  },
  env: {
    titulo: 'Projekty, które nadal korzystają z poprzedniej instancji',
    ayuda:
      'Ich baza została poprawnie skopiowana do {destino}, ale konfiguracja nadal wskazuje na {origen}, gdzie nic nie zmieniono. Można je stąd przełączyć na nową instancję: przed zapisem zostanie pokazane, co się zmieni.',
    detalle: 'Baza {base} · port {puertoOrigen} → {puertoDestino}',
    apuntar: 'Przełącz na {destino}',
    leyendo: 'Odczytywanie pliku .env projektu…',
    escribiendo: 'Zapisywanie pliku .env…',
    archivo: 'Zmieniany plik:',
    linea: 'Wiersz {n}',
    antes: 'Przed',
    despues: 'Po',
    nota: 'Zmieniają się tylko te wiersze; reszta pliku pozostaje dokładnie taka sama. Przed zapisem kopia bieżącego pliku .env jest zapisywana w folderze danych WolfCore Dev.',
    confirmar: 'Zapisz zmianę',
    hecho: {
      one: '{proyecto} wskazuje teraz na {destino}: w jego pliku .env zmieniono {n} wiersz.',
      few: '{proyecto} wskazuje teraz na {destino}: w jego pliku .env zmieniono {n} wiersze.',
      many: '{proyecto} wskazuje teraz na {destino}: w jego pliku .env zmieniono {n} wierszy.',
      other: '{proyecto} wskazuje teraz na {destino}: w jego pliku .env zmieniono {n} wiersza.',
    } satisfies FormasPlural,
    copiaGuardada: 'Zapisano kopię poprzedniego pliku .env.',
    cacheLaravel:
      'Ten projekt ma konfigurację Laravela w pamięci podręcznej (bootstrap/cache/config.php): zmiana nie zadziała, dopóki to polecenie nie zostanie wykonane w folderze projektu. WolfCore Dev nie wykonuje go samodzielnie.',
    falloTitulo: 'Nie udało się zmienić pliku .env',
    falloQueHacer:
      'Plik nie został zmieniony. Można spróbować ponownie albo ręcznie zmienić port w pliku .env projektu.',
    herramienta: 'Zmiana wersji bazy danych',
    manualTitulo: 'To trzeba zmienić ręcznie',
    manualPasos:
      'Aby korzystał z {destino}, należy otworzyć {archivo} i ustawić port bazy danych na {puertoDestino} (na przykład: {ejemplo}). Nazwa bazy, użytkownik i hasło pozostają te same.',
    motivos: {
      no_confiado:
        'Projekt nie jest oznaczony jako zaufany, dlatego WolfCore Dev nie zmienia jego plików. Aby wprowadzić zmianę stąd, należy mu zaufać; można też zrobić to ręcznie.',
      wp_config:
        'Ten projekt przechowuje połączenie w pliku wp-config.php, którego WolfCore Dev nie zmienia.',
      sin_env: 'Ten projekt nie ma pliku .env.',
      env_local:
        'Serwer bazy danych jest zadeklarowany w pliku .env.local, który ma pierwszeństwo przed .env. WolfCore Dev nie zmienia tego pliku.',
      no_normal:
        'Plik .env tego projektu jest dowiązaniem albo znajduje się poza jego folderem, a WolfCore Dev nie zapisuje przez dowiązania.',
      no_legible:
        'Plik .env jest za duży albo ma kodowanie, którego nie da się bezpiecznie edytować.',
      sin_puerto:
        'Plik .env nie określa portu bazy danych (używany jest domyślny port silnika), więc nie ma wiersza do zmiany.',
      valor_distinto:
        'Port podany w pliku .env nie jest portem {origen} ({puertoOrigen}); być może został już zmieniony.',
    },
  },
};

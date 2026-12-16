import type { TextosRetos } from './tipos';

/** Explicaciones y preguntas de los retos en este idioma, traducidas del inglés. */
export const retosPl: TextosRetos = {
  'js-typeof-null': {
    explicacion:
      'typeof null zwraca „object”: to historyczny błąd JavaScriptu, zachowany ze względu na zgodność.',
  },
  'js-suma-texto': {
    explicacion:
      'Jeśli któryś z operandów + jest ciągiem znaków, + łączy je: 1 zamienia się w „1”, a wynikiem jest „12”.',
  },
  'js-length': {
    explicacion: 'length to liczba elementów: 3. Indeksy biegną od 0 do 2.',
  },
  'js-join': {
    explicacion:
      'join łączy elementy w jeden ciąg znaków z podanym separatorem. split robi coś odwrotnego (na ciągu znaków).',
  },
  'js-const': {
    explicacion:
      'Stałej (const) nie można ponownie przypisać: wiersz 2 zgłasza TypeError. Użyj let, jeśli wartość ma się zmieniać.',
  },
  'js-coma-flotante': {
    explicacion:
      'Liczby są binarnymi liczbami zmiennoprzecinkowymi: 0.1 + 0.2 daje 0.30000000000000004, więc nie jest równe 0.3.',
  },
  'js-sort': {
    explicacion:
      'sort() bez funkcji porównuje elementy jako ciągi znaków: „10” jest przed „2”. Dla liczb: sort((a, b) => a - b).',
  },
  'js-bloque': {
    explicacion:
      'let ma zasięg blokowy: x wewnątrz nawiasów klamrowych to inna zmienna. Na zewnątrz nadal ma wartość 5.',
  },
  'js-filter': {
    explicacion:
      'filter zwraca nową tablicę z elementami spełniającymi warunek. map przekształciłby wszystkie; find zwraca tylko pierwszy.',
  },
  'js-undefined-prop': {
    explicacion:
      'usuario.direccion jest undefined, a odczytanie .calle z undefined zgłasza TypeError. usuario.direccion?.calle tego unika.',
  },
  'js-multiplica-texto': {
    explicacion:
      'W odróżnieniu od +, operator * zawsze zamienia wartości na liczby: „5” * „2” to 10.',
  },
  'js-typeof-nan': {
    explicacion:
      'NaN („not a number”, czyli „nie liczba”) jest, co ciekawe, wartością typu number. Aby go wykryć, użyj Number.isNaN().',
  },
  'js-var-timeout': {
    explicacion:
      'var nie tworzy osobnej zmiennej dla każdego obrotu pętli: gdy setTimeout się wykonują, pętla już się skończyła, a i wynosi 3. Z let wypisałoby 0 1 2.',
  },
  'js-microtarea': {
    explicacion:
      'then rozwiązanej obietnicy (promise) wykonuje się jako mikrozadanie (microtask), po zakończeniu bieżącego kodu: najpierw a i c, potem b.',
  },
  'js-spread': {
    explicacion:
      'Składnia rozproszona (...) kopiuje właściwości original; edad zapisane po niej nadpisuje wartość.',
  },
  'js-await': {
    explicacion:
      'Funkcja async zwraca obietnicę (promise): w wierszu 4 brakuje await (const valor = await cargar();). Bez niego wypisze się „[object Promise]1”.',
  },
  'py-len': {
    explicacion: 'len liczy znaki w ciągu znaków: h, o, l, a to 4.',
  },
  'py-division-entera': {
    explicacion:
      '// to dzielenie całkowite (zaokrągla w dół): 7 // 2 to 3. Zwykłe dzielenie 7 / 2 dałoby 3.5.',
  },
  'py-repetir': {
    explicacion: 'Pomnożenie ciągu znaków przez liczbę całkowitą powtarza go: „ab” trzy razy.',
  },
  'py-append': {
    explicacion:
      'append dodaje na koniec listy. Listy w Pythonie nie mają push; add należy do zbiorów, a insert wymaga także pozycji.',
  },
  'py-dos-puntos': {
    explicacion: 'Brakuje dwukropka na końcu if (wiersz 2): if edad >= 18:',
  },
  'py-indice-negativo': {
    explicacion: 'Indeksy ujemne liczą od końca: -1 to ostatni element.',
  },
  'py-bool-vacio': {
    explicacion: 'Pusty ciąg znaków jest w Pythonie „fałszywy” (falsy), tak jak 0, None, [] i {}.',
  },
  'py-potencia': {
    explicacion: '** to potęgowanie. ^ w Pythonie to bitowe XOR, a nie potęga.',
  },
  'py-str-int': {
    explicacion:
      'Nie można dodać ciągu znaków do liczby całkowitej (TypeError w wierszu 4). Użyj f"Total: {total}" lub str(total).',
  },
  'py-flotante': {
    explicacion:
      'Jak w większości języków, 0.1 + 0.2 daje 0.30000000000000004. Do porównywania liczb dziesiętnych użyj math.isclose().',
  },
  'py-comprension-if': {
    explicacion: 'i % 2 wynosi 1 (prawda) dla liczb nieparzystych: od 0 do 4 zostają 1 i 3.',
  },
  'py-sorted': {
    explicacion:
      'sorted() zwraca nową listę i nie zmienia oryginału. numeros.sort() zmieniłoby ją (i zwróciło None).',
  },
  'py-defecto-mutable': {
    explicacion:
      'Domyślna wartość [] jest tworzona tylko raz, przy definiowaniu funkcji, i jest współdzielona między wywołaniami. Użyj lista=None i utwórz ją wewnątrz funkcji.',
  },
  'py-referencia': {
    explicacion:
      'b = a nie kopiuje listy: obie nazwy wskazują tę samą listę. Aby ją skopiować, użyj a.copy() lub list(a).',
  },
  'py-items': {
    explicacion:
      'items() daje pary (klucz, wartość), które są rozpakowywane do nombre i edad. entries nie istnieje w Pythonie.',
  },
  'py-global': {
    explicacion:
      'Przypisanie contador wewnątrz funkcji sprawia, że zmienna jest lokalna, więc wiersz 3 odczytuje ją, zanim ma wartość (UnboundLocalError). Potrzebne jest global contador.',
  },
  'php-strlen': {
    explicacion: 'strlen zwraca długość ciągu znaków: 4.',
  },
  'php-suma-texto': {
    explicacion:
      'W PHP + zawsze oznacza dodawanie: liczbowy ciąg znaków „5” zamienia się w 5. Ciągi znaków łączy się kropką (.).',
  },
  'php-interpolacion': {
    explicacion:
      'W podwójnych cudzysłowach PHP podstawia wartości zmiennych. Z pojedynczymi cudzysłowami wypisałoby „Hola $nombre”.',
  },
  'php-count': {
    explicacion:
      'count() liczy elementy tablicy. strlen służy do ciągów znaków; length i size nie są funkcjami PHP.',
  },
  'php-punto-y-coma': {
    explicacion:
      'Brakuje średnika na końcu wiersza 2. PHP zgłasza wiersz 3 („unexpected token echo”), bo dopiero tam zauważa problem.',
  },
  'php-division': {
    explicacion:
      '/ zwraca liczbę dziesiętną, gdy dzielenie nie jest dokładne: 2.5. Do dzielenia całkowitego użyj intdiv(10, 4).',
  },
  'php-comparacion-8': {
    explicacion:
      'Od PHP 8 porównanie liczby z nienumerycznym ciągiem znaków odbywa się jak porównanie ciągów znaków: „0” to nie „a”. W PHP 7 wynikiem było true.',
  },
  'php-precedencia-punto': {
    explicacion:
      'Od PHP 8 + i - mają wyższy priorytet niż kropka: najpierw liczy się 3 + 2, a potem wynik jest doklejany. W PHP 7 był to błąd typu.',
  },
  'php-array-filter': {
    explicacion:
      '=== porównuje wartość i typ: liczby parzyste dają resztę 0. Pojedyncze = byłoby przypisaniem i tutaj jest błędem składni.',
  },
  'php-argumentos': {
    explicacion:
      'doble() potrzebuje jednego argumentu, a wiersz 5 wywołuje ją bez żadnego: ArgumentCountError.',
  },
  'php-repeat': {
    explicacion:
      'str_repeat powtarza „ab” dwa razy, a strtoupper zamienia „c” na wielką literę; kropka je łączy.',
  },
  'php-referencia-foreach': {
    explicacion:
      'Po pierwszym foreach zmienna $v nadal jest referencją do $a[2]. Drugi foreach zapisuje do $a[2] każdą wartość: 1, potem 2, a na końcu samą siebie (2). Po foreach przez referencję wywołaj unset($v).',
  },
  'php-intdiv': {
    explicacion: 'intdiv(7, 2) to 3, a % ma wyższy priorytet niż kropka: 7 % 3 to 1. Wynik: „3 1”.',
  },
  'php-null-coalescing': {
    explicacion:
      '?? zwraca wartość z lewej strony, jeśli istnieje i nie jest null; w przeciwnym razie wartość z prawej.',
  },
  'php-promocion': {
    explicacion:
      'Promocja właściwości w konstruktorze (PHP 8) deklaruje i przypisuje $x samym zapisaniem widoczności: public int $x.',
  },
  'php-privada': {
    explicacion:
      'Właściwość jest private: poza klasą nie można jej odczytać (wiersz 6, „Cannot access private property”). Dodaj metodę getNombre() albo zmień ją na public.',
  },
  'sql-count': {
    explicacion: 'COUNT(*) liczy wszystkie wiersze, także te z wartościami NULL: 4.',
  },
  'sql-where': {
    explicacion: 'WHERE zostawia tylko wiersze z miastem Cali: Luis.',
  },
  'sql-count-distinct': {
    explicacion: 'DISTINCT usuwa duplikaty: Bogotá, Cali i Medellín to 3.',
  },
  'sql-completa-where': {
    explicacion:
      'WHERE filtruje wiersze. HAVING filtruje grupy (po GROUP BY); IF i WHEN nie pasują w tym miejscu.',
  },
  'sql-order-by': {
    explicacion: 'Brakuje BY: poprawny zapis to ORDER BY nombre (wiersz 4).',
  },
  'sql-count-columna': {
    explicacion: 'COUNT(kolumna) pomija wartości NULL: Juan nie ma wieku, więc wynik to 3.',
  },
  'sql-group-by': {
    explicacion:
      'GROUP BY tworzy jedną grupę na miasto; Bogotá ma 2 klientów i przy sortowaniu malejącym jest pierwsze.',
  },
  'sql-igual-null': {
    explicacion:
      'Nic nie jest równe NULL (nawet NULL): porównanie daje „nieznane” i nie zwraca żadnego wiersza. Poprawny zapis to WHERE edad IS NULL.',
  },
  'sql-avg': {
    explicacion:
      'AVG ignoruje wartości NULL: (30 + 25 + 41) / 3 = 32. Niektóre silniki pokazują to jako 32.0.',
  },
  'sql-having': {
    explicacion: 'Aby filtrować po wyniku funkcji agregującej (COUNT) po GROUP BY, użyj HAVING.',
  },
  'sql-coalesce': {
    explicacion:
      'COALESCE zwraca pierwszą wartość różną od NULL: wiek Juana to NULL, więc wynik to 0.',
  },
  'sql-join-suma': {
    explicacion:
      'JOIN łączy każde zamówienie z jego klientem; Ana ma dwa zamówienia (100 + 50) i największą sumę.',
  },
  'sql-left-join': {
    explicacion:
      'LEFT JOIN zachowuje wszystkich klientów: Ana występuje dwa razy (dwa zamówienia), a Luis, Eva i Juan po jednym razie: 5 wierszy.',
  },
  'sql-in-subconsulta': {
    explicacion:
      'Podzapytanie zwraca kilka wierszy (1, 1, 3): potrzebne jest IN. Z = większość silników zgłosi błąd, bo oczekuje jednej wartości.',
  },
  'sql-agregado-where': {
    explicacion:
      'Funkcji agregujących nie można używać w WHERE (wiersz 3). Użyj podzapytania: WHERE edad > (SELECT AVG(edad) FROM clientes).',
  },
  'sql-group-by-columna': {
    explicacion:
      'nombre nie występuje w GROUP BY ani wewnątrz funkcji agregującej (wiersz 1): PostgreSQL i MySQL (z ONLY_FULL_GROUP_BY, czyli trybem domyślnym) to odrzucają. SQLite na to pozwala, ale wybrane przez niego nombre jest przypadkowe.',
  },
  'git-init': {
    explicacion: 'git init tworzy folder .git z pustym repozytorium.',
    pregunta: 'Które polecenie tworzy nowe repozytorium w bieżącym folderze?',
  },
  'git-status': {
    explicacion:
      'git status podsumowuje stan: zmiany niedodane i dodane do poczekalni oraz nowe pliki.',
    pregunta:
      'Które polecenie pokazuje, które pliki się zmieniły i które są dodane do poczekalni przed commitem?',
  },
  'git-commit-m': {
    explicacion: '-m (lub --message) podaje komunikat bez otwierania edytora.',
    pregunta: 'Zrób commit z komunikatem w tym samym wierszu:',
  },
  'git-push': {
    explicacion:
      'git push wysyła Twoje commity do zdalnego repozytorium. pull i fetch robią coś odwrotnego: pobierają.',
    pregunta: 'Które polecenie wysyła Twoje commity do zdalnej gałęzi?',
  },
  'git-switch-c': {
    explicacion:
      'git switch -c tworzy gałąź i od razu na nią przełącza. Z checkout było to git checkout -b.',
    pregunta: 'Utwórz gałąź i przełącz się na nią w jednym kroku:',
  },
  'git-fetch': {
    explicacion: 'fetch tylko pobiera; pull to fetch + merge (lub rebase).',
    pregunta:
      'Które polecenie pobiera zmiany ze zdalnego repozytorium BEZ scalania ich z Twoją gałęzią?',
  },
  'git-restore': {
    explicacion:
      'git restore plik przywraca plik do wersji z poczekalni lub z ostatniego commita. reset --hard odrzuciłby CAŁĄ pracę.',
    pregunta: 'Odrzuć zmiany w app.js, które NIE są w poczekalni:',
  },
  'git-restore-staged': {
    explicacion: '--staged tylko usuwa plik z poczekalni; zmiany zostają w folderze roboczym.',
    pregunta: 'Usuń app.js z poczekalni bez utraty jego zmian:',
  },
  'git-stash': {
    explicacion: 'git stash odkłada je na bok; git stash pop je przywraca.',
    pregunta: 'Odłóż na bok niedokończone zmiany, aby zmienić gałąź i odzyskać je później:',
  },
  'git-log-oneline': {
    explicacion:
      '--oneline pokazuje krótki identyfikator i tytuł każdego commita. -1 pokazałoby tylko ostatni.',
    pregunta: 'Pokaż historię z jednym wierszem na commit:',
  },
  'git-reset-soft': {
    explicacion:
      '--soft cofa gałąź o jeden commit i zostawia zmiany w poczekalni. --hard by je usunęło; revert utworzyłby kolejny commit.',
    pregunta:
      'Cofnij ostatni (jeszcze nieopublikowany) commit, zachowując jego zmiany w poczekalni:',
  },
  'git-revert': {
    explicacion:
      'revert tworzy nowy commit z odwrotnymi zmianami: współdzielona historia się nie zmienia, więc nikt nie traci pracy.',
    pregunta: 'Cofnij JUŻ opublikowany commit bez przepisywania historii:',
  },
  'git-resuelto': {
    explicacion:
      'git add dodaje do poczekalni rozwiązaną wersję; potem git commit (lub git merge --continue) kończy merge.',
    pregunta: 'Po edycji pliku z konfliktem podczas merge, co oznacza go jako rozwiązany?',
  },
  'git-amend': {
    explicacion:
      '--amend zastępuje ostatni commit; nie używaj go na commitach, które już udostępniłeś.',
    pregunta: 'Zmień komunikat ostatniego (jeszcze nieopublikowanego) commita:',
  },
  'git-cherry-pick': {
    explicacion: 'cherry-pick stosuje zmiany z tego commita jako nowy commit w Twojej gałęzi.',
    pregunta: 'Przenieś jeden commit z innej gałęzi do bieżącej:',
  },
  'git-diff-staged': {
    explicacion:
      'Zwykłe git diff porównuje folder roboczy z poczekalnią; --staged (lub --cached) porównuje poczekalnię z ostatnim commitem.',
    pregunta: 'Zobacz, co się zmieniło między poczekalnią a ostatnim commitem:',
  },
};

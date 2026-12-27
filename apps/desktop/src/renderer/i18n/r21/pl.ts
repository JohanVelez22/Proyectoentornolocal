import type { TextosR21 } from './es';

export const r21Pl: TextosR21 = {
  terminal: {
    lista: {
      nombre: 'Nagrywanie terminala',
      descripcion:
        'Nagraj to, co robisz w konsoli na tym komputerze, zachowaj i udostępnij linkiem asciinema.',
    },
    claves: 'nagraj nagrywać konsola poradnik pokaz link udostępnij wideo',
    pestanas: {
      grabar: 'Nagraj',
      mias: 'Moje nagrania',
      reproductor: 'Odtwarzacz',
      cuenta: 'Konto',
    },
    consola: 'Konsola',
    titulo: 'Tytuł (opcjonalnie)',
    tituloEjemplo: 'Instalacja Laravela krok po kroku',
    donde: 'Otwórz w',
    lugares: { inicio: 'Mój folder', proyecto: 'Projekt', otra: 'Inny folder' },
    elegirCarpeta: 'Wybierz folder…',
    faltaConsola: 'Wybierz konsolę.',
    faltaProyecto: 'Wybierz projekt.',
    faltaCarpeta: 'Wybierz folder.',
    faltaNombre: 'Wpisz nazwę.',
    aviso:
      'Nagrywane jest wszystko, co pojawi się w konsoli, także wyświetlone klucze. Nagranie zostaje na tym komputerze: zostanie opublikowane tylko po kliknięciu „Prześlij do asciinema”.',
    empezar: 'Otwórz i nagrywaj',
    abriendo: 'Otwieranie konsoli…',
    grabandoAyuda:
      'Wpisuj polecenia. Po kliknięciu „Zatrzymaj i zapisz” lub wpisaniu exit nagranie zapisze się samo.',
    detener: 'Zatrzymaj i zapisz',
    guardando: 'Zapisywanie nagrania…',
    guardada: 'Nagranie zapisane',
    vacia: 'Niczego nie zapisano: konsola nie wyświetliła żadnego tekstu.',
    reintentar: 'Spróbuj ponownie',
    otra: 'Nagraj kolejne',
    importar: 'Importuj .cast',
    abrirCarpeta: 'Otwórz folder',
    sinGrabaciones: 'Nie ma jeszcze nagrań. Te utworzone w „Nagraj” pojawią się tutaj.',
    origenes: { local: 'Ten komputer', remota: 'Serwer', importada: 'Zaimportowane' },
    exportar: 'Zapisz kopię',
    renombrar: 'Zmień nazwę',
    borrar: 'Usuń',
    borrarTitulo: 'Usunąć to nagranie?',
    borrarTexto: (n) =>
      `„${n}” zostanie usunięte z tego komputera. Jeśli zostało przesłane do asciinema, nadal będzie tam opublikowane.`,
    pegarTexto: (n) =>
      `Wklejasz wiersze w liczbie: ${n}. Każdy koniec wiersza może uruchomić polecenie na tym komputerze.`,
    guardarEnMias: 'Zapisz w Moich nagraniach',
    cuentaTexto:
      'Możesz nagrywać i zapisywać bez konta. Połącz je, jeśli chcesz publikować linki, które nie wygasają, i zarządzać nimi w asciinema.',
    cuentaPasos: [
      'Kliknij „Połącz z moim kontem”: asciinema otworzy się w przeglądarce.',
      'Zaloguj się adresem e-mail; asciinema wyśle link, bez hasła.',
      'Wróć tutaj: to, co prześlesz z tego komputera, trafi na Twoje konto.',
    ],
    cuentaNota:
      'WolfCore Dev nie widzi Twojego adresu ani sesji: przechowuje tylko zaszyfrowany identyfikator tego komputera. Aby go odłączyć, usuń go w ustawieniach konta asciinema.',
  },
  voz: {
    lista: {
      nombre: 'Dyktafon',
      descripcion:
        'Nagraj głos lub otwórz plik audio, przytnij go, usuń szum, ustaw brzmienie i zapisz. Wszystko na tym komputerze.',
    },
    claves: 'nagraj nagrywać głos audio mikrofon korektor przyciąć szum notatka podcast lektor',
    nombreInicial: 'Moje nagranie',
    grabar: 'Nagraj',
    detener: 'Zatrzymaj',
    pausar: 'Wstrzymaj',
    seguir: 'Wznów',
    abrir: 'Otwórz audio',
    microfono: 'Mikrofon',
    microfonoSistema: 'Domyślny systemu',
    limpiarAlGrabar: 'Zmniejsz echo i szum podczas nagrywania',
    nivel: 'Poziom mikrofonu',
    ayuda: 'Do 20 minut. Możesz też upuścić tu plik audio.',
    grabandoAyuda:
      'Mów tak, aby pasek był zielony. Jeśli zrobi się czerwony, odsuń się trochę od mikrofonu.',
    sinPermiso:
      'System nie pozwala używać mikrofonu. Włącz go w ustawieniach prywatności komputera i spróbuj ponownie.',
    sinMicrofono: 'Nie znaleziono mikrofonu. Podłącz go i spróbuj ponownie.',
    falloMicrofono: 'Nie udało się otworzyć mikrofonu. Sprawdź, czy nie używa go inny program.',
    falloAudio: 'Tego pliku nie da się otworzyć jako dźwięku.',
    archivoGrande: 'Plik przekracza 200 MB.',
    abriendo: 'Otwieranie dźwięku…',
    limpiando: 'Usuwanie szumu…',
    sinRuido: 'Nie znaleziono szumu tła do usunięcia.',
    onda: 'Przebieg fali dźwięku',
    seleccion: 'Zaznaczona część',
    elegido: (a, b) => `Zaznaczono od ${a} do ${b}`,
    comoElegir: 'Przeciągnij po fali, aby zaznaczyć część.',
    sinSeleccion: 'Najpierw zaznacz część fali.',
    mientrasGraba: 'Najpierw zatrzymaj nagrywanie.',
    escuchar: 'Odsłuchaj',
    parar: 'Zatrzymaj',
    recortar: 'Zostaw tylko to',
    quitar: 'Wytnij to',
    silenciar: 'Wycisz',
    fundidoEntrada: 'Łagodny początek',
    fundidoSalida: 'Łagodny koniec',
    quitarRuido: 'Usuń szum tła',
    normalizar: 'Wyrównaj głośność',
    deshacer: 'Cofnij',
    rehacer: 'Ponów',
    nadaQueDeshacer: 'Nie ma zmian do cofnięcia.',
    nadaQueRehacer: 'Nie ma zmian do ponowienia.',
    descartar: 'Odrzuć',
    descartarTitulo: 'Odrzucić ten dźwięk?',
    descartarTexto: 'To, czego nie zapisano, zostanie utracone.',
    ecualizador: 'Korektor',
    ecualizadorAyuda: 'Zmieniaj go podczas odsłuchu: zapisze się to, co słyszysz.',
    preajuste: 'Styl',
    propio: 'Własny',
    preajustes: {
      natural: 'Naturalny',
      clara: 'Wyraźny głos',
      podcast: 'Podcast',
      radio: 'Radio',
      calida: 'Ciepły',
      telefono: 'Telefon',
    },
    bandas: ['Niskie', 'Pełnia', 'Średnie', 'Obecność', 'Jasność', 'Powietrze'],
    cortarGraves: 'Usuń stuki i buczenie',
    nivelar: 'Równy głos',
    volumen: 'Głośność',
    nombre: 'Nazwa pliku',
    formato: 'Format',
    formatoWav: 'WAV: bezstratny, dobry do dalszej edycji. Około 6 MB na minutę.',
    formatoOgg: 'OGG (Opus): około osiem razy mniejszy, dobry do wysłania na czacie.',
    guardar: 'Zapisz…',
    guardado: (ruta) => `Zapisano w ${ruta}`,
  },
  acciones: {
    pinTitulo: 'Wpisz PIN',
    pinTexto: 'Aby włączyć akcję zdalną, potrzebny jest PIN, także tutaj.',
    pinCampo: 'PIN',
    activar: 'Włącz',
  },
  nube: {
    asistente: {
      nubeComo: 'Jak wysyłać',
      nubeDirecta: 'Bezpośrednio',
      nubeDirectaAyuda:
        'WolfCore Dev wysyła każdą kopię do Twojej chmury z Twoim kontem, bez instalowania niczego więcej.',
      nubeApp: 'Przez aplikację',
      nubeAppAyuda:
        'WolfCore Dev zapisuje każdą kopię w folderze, który aplikacja usługi synchronizuje z chmurą.',
      nubeAppEncontrada: (s: string): string => `Znaleziono aplikację ${s}`,
      nubeAppFalta: (s: string): string =>
        `Nie znaleziono aplikacji ${s} na tym komputerze. Pobierz ją z oficjalnej strony, zaloguj się i wyszukaj ponownie albo wybierz jej folder.`,
      nubeAppDescargar: (s: string): string => `Pobierz ${s}`,
      nubeAppBuscar: 'Szukaj ponownie',
      nubeAppElegir: 'Wybierz folder…',
      nube: 'Wyślij do chmury',
      nubeOpcionAyuda:
        'Google Drive, OneDrive, Dropbox, MEGA, pCloud lub Box: bezpośrednio z Twoim kontem albo przez ich aplikację.',
      nubeServicio: 'Usługa',
      nubeCarpeta: 'Folder w chmurze',
      nubePrograma:
        'Do wysyłania prosto do chmury potrzebny jest rclone, darmowy program o otwartym kodzie (ok. 30 MB). Jest pobierany z oficjalnej strony, a jego odcisk sprawdzany przed użyciem.',
      nubeProgramaAlterado:
        'Program rclone zmienił się od pobrania i nie jest używany. Pobierz go ponownie.',
      nubeInstalar: 'Pobierz rclone',
      nubeReinstalar: 'Pobierz ponownie',
      nubeCuentaLista: (s: string): string => `Konto ${s} połączone`,
      nubeDesconectar: 'Rozłącz',
      nubeCorreo: 'E-mail konta',
      nubeClave: 'Hasło',
      nubeAyudaClave:
        'Jest sprawdzane przed zapisaniem i szyfrowane przez system. Konta MEGA z weryfikacją dwuetapową nie da się tak połączyć.',
      nubeAyudaNavegador: (s: string): string =>
        `${s} otworzy się w przeglądarce, abyś się zalogował i nadał uprawnienia. WolfCore Dev nie widzi Twojego hasła; sesja pozostaje zaszyfrowana na tym komputerze.`,
      nubeConectar: (s: string): string => `Połącz ${s}`,
      nubeCancelar: 'Anuluj',
      nubeEsperando: 'Dokończ logowanie w przeglądarce; to okno potem samo przejdzie dalej.',
      nubeFaltaClave: 'Wpisz e-mail i hasło.',
      nubeConectada: (s: string): string => `Połączono ${s}.`,
      nubeNota:
        'MediaFire i TeleDrive nie mogą być użyte: nie mają połączenia obsługiwanego przez rclone.',
      ningunaDetectada:
        'Na tym komputerze nie znaleziono OneDrive, Google Drive ani Dropbox. Wybierz „Chmura z Twoim kontem”, inny folder lub magazyn S3.',
    },
    descripcion:
      'Kopie Twoich projektów, baz WolfCore Dev i ustawień w synchronizowanym folderze, prosto w Twojej chmurze (Google Drive, OneDrive, Dropbox, MEGA, pCloud lub Box) albo w magazynie zgodnym z S3. Nigdy nie zawierają .env, kluczy ani node_modules.',
  },
  portapapeles: {
    lista: {
      nombre: 'Schowek',
      descripcion:
        'Historia tego, co kopiujesz (tekst i obrazy), by wkleić ponownie skrótem — w Windows, Linuksie i macOS.',
    },
    nombre: 'Schowek',
    cerrar: 'Zamknij',
    contador: (n: number): string => `${n} z 15`,
    inactivo: 'Historia jest wyłączona. Włącz ją w Narzędzia › Schowek.',
    vacio: 'Na razie pusto. Skopiuj tekst lub obraz, a pojawi się tutaj.',
    imagen: (a: number, b: number): string => `Obraz ${a} × ${b}`,
    eliminar: 'Usuń',
    arrastrar: 'Przeciągnij, aby zmienić kolejność (w małym oknie także Alt+↑ i Alt+↓)',
    pie: (p: string): string => `Wybierz strzałkami i Enter: zostanie skopiowany, wklej go ${p}.`,
    activar: 'Zachowuj to, co kopiuję',
    activarAyuda: (n: number, a: string): string =>
      `Zachowuje ostatnie ${n} tekstów i obrazów skopiowanych w dowolnym programie. Otwórz ${a} i wybierz jeden, by wkleić go ponownie.`,
    atajoOcupado: (a: string): string =>
      `Skrót ${a} jest już zajęty przez inny program: otwórz historię przyciskiem tutaj.`,
    noPersistente:
      'Szyfrowanie systemowe jest niedostępne: historia znika po zamknięciu WolfCore Dev.',
    privacidad:
      'Jest przechowywana zaszyfrowana na tym komputerze i nigdy go nie opuszcza. To, co menedżer haseł oznacza jako ukryte, nie jest zapisywane.',
    abrirVentana: 'Otwórz małe okno',
    copiar: 'Kopiuj',
    copiado: (p: string): string => `Skopiowano. Wklej ${p}.`,
    vaciar: 'Wyczyść wszystko',
    vaciarTitulo: 'Wyczyścić historię?',
    vaciarTexto:
      'Cała zapisana historia zostanie usunięta. To, co jest teraz skopiowane, zostaje w schowku.',
    caracteres: (n: number): string => `${n} znaków`,
  },
  certificadosVista: {
    descripcion:
      'Kłódka https:// w Twoich projektach: czym jest, do czego służy i gdzie jest zaufana.',
    queEsTitulo: 'Co to jest?',
    queEs:
      'Po włączeniu HTTPS WolfCore Dev tworzy na tym komputerze własny urząd certyfikacji i podpisuje nim certyfikat każdego projektu, np. sklep.test. Przeglądarka pokazuje kłódkę tylko wtedy, gdy mu ufa.',
    porQueTitulo: 'Do czego służy?',
    porQue:
      'Bez zaufania zobaczysz „Połączenie nie jest prywatne”, a to, co wymaga HTTPS, przestanie działać: logowanie Google, bezpieczne ciasteczka, kamera, powiadomienia czy płatności testowe.',
    seguroTitulo: 'Czy to bezpieczne?',
    seguro:
      'Tak. Urząd istnieje tylko na tym komputerze, jego klucz prywatny nigdy go nie opuszcza i podpisuje tylko domeny lokalne. Możesz go usunąć w każdej chwili w Ustawieniach.',
    dondeTitulo: 'Gdzie jest zaufany?',
    donde:
      'System (a z nim Chrome i Edge) ufa mu po utworzeniu. Firefox, Node.js i Python mają własną listę: włącz je tutaj tylko, jeśli używają ich Twoje projekty.',
    falta:
      'Kłódka jeszcze nie działa: system musi zaufać urzędowi WolfCore Dev. Przy włączaniu system poprosi o potwierdzenie.',
    activar: 'Włącz certyfikat',
    listo: 'Urząd jest utworzony, a system mu ufa.',
    revisar: 'Sprawdź z Doktorem',
  },
  letsEncrypt: {
    titulo: 'Certyfikat dla własnej domeny (Let’s Encrypt)',
    descripcion:
      'Jeśli masz domenę internetową, pobierz tutaj prawdziwy certyfikat wieloznaczny *.twojadomena od Let’s Encrypt, ważny w każdej przeglądarce, drogą ręczną (bez podawania kluczy dostawcy DNS).',
    queEs:
      'Lokalny urząd powyżej służy do domen .test na tym komputerze. Prawdziwa domena internetowa wymaga certyfikatu publicznego urzędu, takiego jak Let’s Encrypt.',
    comodinNota:
      'Zamawiany jest certyfikat wieloznaczny *.twojadomena (oraz sama twojadomena), więc jeden certyfikat obejmuje wszystkie poddomeny.',
    pruebas: 'Środowisko testowe (zalecane za pierwszym razem)',
    pruebasNota:
      'Środowisko testowe Let’s Encrypt nie ma limitów, ale przeglądarki nie ufają jego certyfikatom. Użyj go do próby i wyłącz dla ostatecznego certyfikatu.',
    dominio: 'Twoja domena',
    pedir: 'Poproś o certyfikat',
    aceptoTerminos: 'Akceptuję warunki Let’s Encrypt',
    verTerminos: 'Przeczytaj warunki',
    paso1: 'Krok 1: utwórz ten rekord w DNS swojej domeny',
    paso1Nota:
      'Otwórz panel, w którym zarządzasz domeną, i utwórz wskazany rekord TXT. Propagacja może potrwać kilka minut.',
    nombre: 'Nazwa',
    valor: 'Wartość',
    paso2: 'Krok 2: sprawdź i wystaw',
    paso2Nota:
      'Gdy rekord zostanie utworzony w DNS, kliknij, aby Let’s Encrypt go sprawdził i wystawił certyfikat.',
    emitir: 'Sprawdź i wystaw',
    emitido: 'Certyfikat wystawiony i zapisany na tym komputerze.',
    guardados: 'Zapisane certyfikaty',
    sinGuardados: 'Nie ma jeszcze żadnego certyfikatu Let’s Encrypt.',
    caducado: 'Wygasł',
    renovarPronto: 'Wkrótce odnowić',
    vencePronto: (dias: number) => `Wygasa za ${dias} dni — odnów teraz`,
    borrarConfirma:
      'Usunąć zapisaną kopię tego certyfikatu? Nie wpływa to na Twoją domenę ani na Let’s Encrypt; usuwa tylko kopię z tego komputera.',
    claveNota:
      'Klucz prywatny certyfikatu jest przechowywany na tym komputerze i nigdy go nie opuszcza.',
    guiaTitulo: 'Jak to działa',
    guia1:
      'Potrzebujesz własnej domeny internetowej (na przykład mojadomena.com) i dostępu do panelu, w którym zarządza się jej DNS.',
    guia2:
      'WolfCore Dev prosi Let’s Encrypt o certyfikat i pokazuje rekord TXT «_acme-challenge», który tworzysz w swoim DNS; tak Let’s Encrypt sprawdza, że domena należy do Ciebie.',
    guia3:
      'Po sprawdzeniu wystawia certyfikat wieloznaczny *.twojadomena ważny w każdej przeglądarce i ostrzega przed wygaśnięciem, aby go odnowić.',
    caducaEn: (dias: number) => `Wygasa za ${dias} dni`,
  },
  doctorAyuda: {
    antivirusAbrir: 'Otwórz wykluczenia',
    antivirusNota:
      'WolfCore Dev nie ma własnego antywirusa i go nie potrzebuje: chodzi o ten na Twoim komputerze (w Windows Microsoft Defender). Wykluczenie folderu WolfCore Dev przyspiesza start PHP i baz danych.',
    antivirusPasos: 'W otwartym oknie naciśnij „Dodaj wykluczenie” › „Folder” i wybierz:',
    antivirusCarpeta: 'Kopiuj folder',
    recomprobar: 'Sprawdź ponownie',
  },
  reglasEditor: {
    suyas: 'Zmienione przez Ciebie',
    titulo: 'Zawartość pliku',
    ayuda:
      'Napisz tutaj, co SI powinna wiedzieć o tym projekcie. Przy zapisie zobaczysz zmiany, a kopia poprzedniego pliku zostanie zachowana.',
    ejemplo: 'Plik jeszcze nie istnieje: naciśnij „Dodaj kartę projektu” lub napisz swoje reguły.',
    avisoSuyas:
      'Zmieniono reguły WolfCore Dev. Po zapisaniu stają się Twoje i WolfCore Dev nie będzie ich już aktualizować.',
    ficha: 'Dodaj kartę projektu',
    descartar: 'Odrzuć zmiany',
    releer: 'Wczytaj ponownie',
  },
  habilidades: {
    pestana: 'Umiejętności',
    intro:
      'Wskazówki, którymi SI kieruje się zależnie od pytania, aby odpowiadać metodycznie i nie zmyślać. Korzysta z nich Czat.',
    nueva: 'Nowa umiejętność',
    importar: 'Importuj SKILL.md',
    descubrir: 'Odkryj na GitHubie',
    siempre: 'Używaj zawsze',
    incluida: 'Wbudowana',
    nombre: 'Nazwa',
    cuando: 'Kiedy używać',
    instrucciones: 'Instrukcje',
    copiar: 'Kopiuj i edytuj',
    borrarTitulo: 'Usunąć tę umiejętność?',
    importada: 'Sprawdź tekst przed zapisaniem: SI będzie się go ściśle trzymać.',
    contexto: 'Wspólny kontekst',
    contextoAyuda:
      'To, co SI ma zawsze wiedzieć. Czytają go Czat i Zen-Pas. Przy modelu w chmurze trafia do tego dostawcy: nie wpisuj kluczy.',
    contextoEjemplo: 'Pracuję z Laravel i MySQL. Wolę krótkie odpowiedzi z przykładami.',
    guardado: 'Zapisano.',
    conectar: 'Narzędzia MCP',
    conectarAyuda:
      'Połącz Claude Code, Codex, Cursor i inne ze swoimi projektami i usługami w WolfCore Dev.',
    conectarBoton: 'Zobacz połączenia',
    editarTitulo: 'Edytuj umiejętność',
    incluidas: {
      'wc-sin-inventar': { nombre: 'Bez zmyślania', descripcion: 'We wszystkich odpowiedziach.' },
      'wc-programar': {
        nombre: 'Programowanie',
        descripcion: 'Pisanie lub zmiana kodu, skryptów i stron.',
      },
      'wc-depurar': {
        nombre: 'Szukanie błędów',
        descripcion: 'Komunikaty o błędach i rzeczy, które nie działają.',
      },
      'wc-sql': {
        nombre: 'Bazy danych',
        descripcion: 'Zapytania SQL, tabele i projektowanie danych.',
      },
      'wc-redactar': {
        nombre: 'Pisanie i korekta',
        descripcion: 'E-maile, listy, raporty i poprawianie tekstów.',
      },
      'wc-explicar': { nombre: 'Proste wyjaśnienia', descripcion: 'Zrozumienie tematu od zera.' },
    },
  },
  extensiones: {
    plugins: 'Wtyczki',
    pluginsAyuda:
      'Łączą umiejętności i haki w formacie Claude Code. Przed instalacją widać całą zawartość.',
    pluginsVacio: 'Nie ma jeszcze wtyczek.',
    deCarpeta: 'Otwórz folder',
    deGithub: 'Z GitHuba',
    repoAyuda:
      'Pobierana jest kopia do obejrzenia. Nic się nie zainstaluje ani nie uruchomi bez Twojej decyzji.',
    elegirUno: 'To repozytorium zawiera kilka wtyczek. Wybierz jedną.',
    verContenido: 'Zobacz zawartość',
    trae: (h: number, g: number): string => `Umiejętności: ${h} · Haki: ${g}`,
    noSirve: 'Nieobsługiwane',
    mcp: (x: string): string =>
      `Deklaruje serwery MCP (${x}). Używa się ich z Claude Code lub innego agenta, nie stąd.`,
    instalado: 'Wtyczka zainstalowana.',
    instaladoHooks: 'Wtyczka zainstalowana. Jej haki czekają na Twoją zgodę.',
    alterado: 'Pliki zmienione: zatrzymana',
    quitarPlugin: 'Usunąć tę wtyczkę?',
    quitarHook: 'Usunąć ten hak?',
    hooks: 'Haki',
    hooksAyuda:
      'Programy, które same uruchamiają się w pewnym momencie czatu lub edycji z AI. Każdy wymaga Twojej zgody i może na tym komputerze to samo co Ty: zatwierdzaj tylko to, co rozumiesz.',
    hooksVacio: 'Nie ma jeszcze haków.',
    encender: 'Zezwól na haki',
    nuevo: 'Dodaj hak',
    archivo: 'Wybierz plik .js, .php lub .py',
    cambioNota: 'Jeśli hak zmieni plik, tej zmiany nie da się już cofnąć w edycji z AI.',
    revisar: 'Sprawdź i zatwierdź',
    retirar: 'Cofnij zgodę',
    aprobar: 'Zatwierdź',
    aprobarTitulo: 'To zostanie uruchomione',
    aprobarNota:
      'Przeczytaj przed zatwierdzeniem. Jeśli plik później się zmieni, przestanie działać i pojawi się ponowne pytanie.',
    ultimaBien: 'Ostatnio zakończył się poprawnie',
    ultimaMal: (s: string): string => `Ostatnio się nie powiódł: ${s}`,
    cuando: {
      pregunta: 'Przed wysłaniem pytania w czacie',
      respuesta: 'Po zakończeniu odpowiedzi czatu',
      cambio: 'Po przyjęciu zmiany z edycji z AI',
    },
    permiso: {
      pendiente: 'Bez zgody',
      aprobado: 'Zatwierdzony',
      cambio: 'Zmieniony: sprawdź',
      falta: 'Nie znaleziono',
    },
  },
  revisionArreglo: {
    conIa: 'Napraw z SI',
    guia: 'WolfCore Dev jednym kliknięciem naprawia to, co zna (usługi, zależności, bazę danych). Zmiany w kodzie proponuje SI: pokazuje każdą z nich, a Ty decydujesz.',
  },
  pruebasProyecto: {
    que: 'Znajduje testy projektu (pliki i polecenia sprawdzające, czy kod działa) i uruchamia je za Ciebie.',
    archivosTxt: (n: number): string => `Pliki testów: ${n}`,
    vacioTitulo: 'Ten projekt nie ma jeszcze testów',
    vacio:
      'Test to mały plik, który sprawdza, czy coś działa. Dzięki testom od razu wiesz, czy zmiana coś zepsuła.',
    faltaComposer: 'Brakuje zależności PHP (Composer): zainstaluj je, aby uruchomić testy.',
    faltaNode: 'Brakuje zależności Node: zainstaluj je, aby uruchomić testy.',
    instalar: 'Zainstaluj zależności',
    memoria:
      'Twoje dane są bezpieczne: testy używają tymczasowej bazy w pamięci, nigdy bazy projektu.',
    bloqueada:
      'Nie można uruchomić: testy użyłyby prawdziwej bazy i mogłyby ją opróżnić. Wyczyść pamięć podręczną konfiguracji (php artisan config:clear) lub wskaż inną bazę w phpunit.xml.',
    crear: 'Utwórz przykładowy test',
    creada: (x: string): string => `Utworzono test: ${x}. Możesz go uruchomić.`,
    crearIa: 'Utwórz testy z SI',
    encargoCrear:
      'Utwórz automatyczne testy najważniejszych części projektu narzędziem, którego już używa. Nie zmieniaj istniejącego kodu, używaj danych testowych i nie dotykaj prawdziwej bazy.',
    fallaron: 'Nieudane testy',
    corregirIa: 'Napraw z SI',
    encargoCorregir:
      'Napraw projekt, aby te testy przechodziły, bez usuwania ani osłabiania testów:',
    verMas: (n: number): string => `i ${n} więcej`,
  },
  buscadorServicios: {
    buscar: 'Szukaj usługi lub języka',
    nada: (x: string): string => `Nic nie pasuje do „${x}”.`,
  },
  gitTarjeta: {
    guardarSubir: 'Zapisz i wyślij',
    guardarSubirAyuda: 'Zobacz zmiany, zapisz je commitem i wyślij do repozytorium',
    alDia: 'Zgodne z repozytorium',
    comprobado: (x: string): string => `Sprawdzono: ${x}`,
    traerAyuda: 'Zobacz, co pojawiło się w repozytorium, i pobierz do tego folderu',
    unir: {
      abrir: 'Połącz oba…',
      titulo: 'Połącz swoje zmiany z repozytorium',
      mirando: 'Sprawdzanie, czy da się połączyć…',
      limpia: (a: number, b: number): string =>
        `Łączą się same: ${a} stąd i ${b} z repozytorium. Nic nie ginie po żadnej stronie.`,
      sinGuardar:
        'Na tym komputerze są niezapisane zmiany. Najpierw zapisz je commitem, a potem połącz ponownie.',
      choques: (n: number): string =>
        `Obie strony zmieniły te same wiersze. Liczba plików: ${n}. Wybierz, co zachować w każdym.`,
      todoMio: 'Wszystko moje',
      todoSuyo: 'Wszystko z repozytorium',
      mio: 'Moje',
      suyo: 'Z repozytorium',
      nota: 'Decydujesz tylko tam, gdzie jest konflikt: pozostałe zmiany obu stron zostają. Gdy coś się nie uda, wszystko wraca do poprzedniego stanu.',
      faltan: (n: number): string => `Do wybrania: ${n}`,
      boton: 'Połącz',
      hecho: 'Zmiany połączone. Możesz je teraz wysłać do repozytorium.',
    },
    ramas: {
      cambiar: 'Przełącz',
      nueva: 'Utwórz gałąź',
      ejemplo: 'Nazwa nowej gałęzi, na przykład payment-fix',
    },
    falsas: {
      boton: 'To nie są prawdziwe klucze…',
      titulo: 'Na pewno nie są to klucze?',
      texto: (r: string): string =>
        `Sprawdź te pliki przed kontynuacją: ${r}. Prawdziwego klucza będzie mógł użyć każdy, kto widzi repozytorium.`,
      si: 'Sprawdzone, dołącz',
    },
  },
  desechable: {
    nombre: 'Maszyna jednorazowa',
    intro:
      'Pełny Linux w oknie: wypróbuj instalator, skrypt lub podejrzany plik, a po zamknięciu wszystko, co się w nim wydarzyło, zostanie usunięte.',
    pasos: {
      equipo: {
        titulo: 'Sprawdź komputer',
        explicacion:
          'Maszyna korzysta z wirtualizacji procesora i wymaga co najmniej 6 GB pamięci.',
        hecho: 'Ten komputer spełnia wymagania.',
      },
      programa: {
        titulo: 'Zainstaluj QEMU',
        explicacion: 'To wolny program, który uruchamia maszynę. Instaluje się go tylko raz.',
        hecho: 'QEMU jest zainstalowany.',
      },
      imagen: {
        titulo: 'Wybierz system',
        explicacion:
          'Pobierany jest raz z oficjalnej strony i sprawdzany, czy nikt go nie zmienił.',
      },
      abrir: {
        titulo: 'Otwórz',
        explicacion:
          'Wybierz, czy w środku ma być widoczny Twój folder i czy maszyna ma mieć sieć.',
      },
    },
    sinKvm:
      'Ten system nie udostępnia KVM, wirtualizacji Linuksa. Zaktualizuj jądro lub włącz ją w BIOS/UEFI i sprawdź ponownie.',
    sinPermiso:
      'Twój użytkownik nie ma jeszcze uprawnień do wirtualizacji. Wklej to polecenie w terminalu, wyloguj się i zaloguj ponownie:',
    sinOrden: 'Zainstaluj QEMU z menedżera oprogramowania swojej dystrybucji i sprawdź ponownie.',
    noArm: 'Nie udostępnia obrazu dla procesora tego komputera.',
    verificar: 'Sprawdzanie, czy obraz jest oficjalny…',
    seguir: 'Wznów pobieranie',
    descargada: 'Pobrano',
    borrar: 'Usunąć ten obraz? Odzyskasz miejsce i będzie można pobrać go ponownie.',
    vacia: 'Bez żadnego Twojego folderu',
    carpetaAyuda:
      'W środku widać go jako pamięć USB tylko do odczytu: kopia bez node_modules, vendor i .git, do 450 MB.',
    redAyuda:
      'Przy włączonej sieci to, co udostępnia ten komputer, jest widoczne w środku pod adresem http://10.0.2.2.',
    abierta: 'Maszyna jest otwarta w innym oknie. Zamknij ją, aby usunąć jej zawartość.',
    mostrar: 'Pokaż plik',
    otros: 'Inne programy do maszyn wirtualnych',
    proyecto: 'Otwórz w maszynie jednorazowej',
    incorporada: 'Wbudowane w PHP',
    memoria: (gb: number): string => `Ten komputer ma ${gb} GB pamięci, a potrzeba 6 GB.`,
    descargar: (tam: string): string => `Pobierz (${tam})`,
    sistemas: {
      fedora: 'Pulpit GNOME z najnowszym oprogramowaniem.',
      ubuntu: 'Najbardziej znana, w wersji o długim wsparciu.',
      debian: 'Stabilna i prosta, z pulpitem GNOME.',
      arch: 'Tylko konsola: dla osób, które już znają Linuksa.',
    },
    utm: {
      titulo: 'Użyj z UTM',
      pasos: [
        'Pobierz tutaj obraz i kliknij „Pokaż plik”.',
        'W UTM wybierz „Utwórz nową maszynę wirtualną”, „Wirtualizuj” i „Linux”.',
        'W polu „Rozruchowy obraz ISO” wybierz pobrany plik i ustaw 4 GB pamięci.',
        'Aby nic się nie zapisywało, otwórz ją poleceniem „Uruchom bez zapisywania zmian”.',
      ],
    },
  },
  unix: {
    terminalAbierta:
      'Otworzył się terminal z poleceniem. Wpisz tam hasło, a po zakończeniu naciśnij „{boton}”.',
    sinPaquete:
      'Ten system nie ma pakietu, który można stąd zainstalować. Pobierz go z oficjalnej strony:',
    noDisponibles: 'Brak oficjalnej wersji dla {sistema}: {nombres}.',
    pgIncluido:
      'Jest dołączony do PostgreSQL. Jeśli Twoja wersja go nie zawiera, zainstaluj nowszą w Usługi › Wersje.',
    hosts: 'Otwórz terminal, wklej to polecenie i naciśnij Enter. Poprosi o hasło.',
    terminalSistema: 'Systemowy',
    terminalAyuda: 'Ten, który otwiera „Terminal” w projektach, z PHP i zmiennymi każdego z nich.',
    cortafuegos:
      'WolfCore Dev nie zmienia zapory. Jeśli Twoja blokuje połączenie, uruchom to polecenie w terminalu: otwiera tylko ten port.',
    cli: 'Steruj WolfCore Dev z terminala: wolf status, wolf use php@8.4, wolf share, wolf logs. Działa tylko przy otwartej aplikacji.',
    fuenteTerm:
      'Terminale same nie zmieniają czcionki. Tutaj ustawia się ją w VS Code przez zmianę jednego klucza ustawień. W swoim terminalu wybierz ją w preferencjach.',
    descomprimir:
      'Otwiera ZIP, 7z, RAR, tar.gz (tgz), tar.bz2 i tar.xz. W Linuksie do 7z i RAR potrzebny jest „bsdtar”: to pakiet libarchive-tools w Debianie i Ubuntu, bsdtar w Fedorze i libarchive w Archu.',
    ruby: 'Ruby instaluje się we własnym folderze, bez zmiany PATH. Gemy z rozszerzeniami natywnymi wymagają narzędzi kompilacji systemu.',
    podmanSin:
      'Podman uruchamia kontenery w lekkiej maszynie wirtualnej. Ten komputer jeszcze jej nie ma, dlatego Podman nie odpowiada.',
    podmanCrear:
      'Pobierany jest oficjalny obraz maszyny Podman (około 1 GB); tworzy się ją tylko raz.',
    gestor:
      'Instalacja odbywa się przez menedżer pakietów systemu. Najpierw zobaczysz dokładne polecenie.',
    hermes:
      'Hermes Agent nie ma aplikacji na komputer, a jego instalator to skrypt bez opublikowanej sumy kontrolnej: WolfCore Dev go nie uruchamia. Skorzystaj z oficjalnego przewodnika.',
    posh: 'Oh My Posh pokazuje w Bash i Zsh kolorowy znak zachęty z danymi Git. WolfCore Dev pobiera go ze sprawdzoną sumą kontrolną i zapisuje tylko oznaczony blok w pliku startowym, z podglądem i kopią.',
    poshPerfil: 'Plik startowy Twojej powłoki',
    poshFuente:
      'Jeśli wolisz zrobić to ręcznie, uruchom to polecenie w terminalu albo pobierz czcionkę z nerdfonts.com. Potem wybierz ją w preferencjach terminala.',
    poshLista: 'Czcionka Nerd Font i motyw Oh My Posh dla Bash i Zsh.',
  },
  codigos: {
    'desechable.no_cumple':
      'Przed otwarciem maszyny brakuje jednego kroku. Sprawdź ponownie w Narzędzia › Maszyna jednorazowa.',
    'desechable.ocupada':
      'Ta maszyna jest otwarta lub pobierana. Zamknij ją albo poczekaj na zakończenie.',
    'desechable.sin_espacio':
      'Brak miejsca na obraz: potrzeba {necesarios} GB, a zostało {libres} GB.',
    'desechable.carpeta_grande':
      'Folder przekracza {maximo} MB, czyli maksimum dla maszyny. Wybierz mniejszy.',
    'desechable.no_abrio': 'Nie udało się otworzyć maszyny. {detalle}',
    'extensiones.no_valido':
      'Ten folder nie jest wtyczką: nie ma umiejętności, haków ani serwerów MCP.',
    'extensiones.con_enlaces':
      'Wtyczka zawiera łącze ({ruta}), które może prowadzić poza jej folder. Nie została otwarta.',
    'extensiones.muy_grande': 'Wtyczka jest za duża (maksymalnie {archivos} plików i {megas} MB).',
    'extensiones.sin_confirmar': 'Najpierw potwierdź.',
    'extensiones.cambio': 'Zawartość się zmieniła. Sprawdź ją ponownie przed zatwierdzeniem.',
    'extensiones.bloqueado': 'Hak „{nombre}” zatrzymał pytanie. {detalle}',
    'git.unir_fallo': 'Nie udało się połączyć. Projekt pozostał bez zmian. {detalle}',
    'git.sin_identidad':
      'Najpierw podaj, kto podpisuje commity: imię i e-mail w Zobacz repozytorium › Zmiany.',
    'git.rama_invalida': 'Ta nazwa gałęzi jest nieprawidłowa: użyj liter, cyfr, łączników lub /.',
    'git.rama_existe': 'Gałąź o tej nazwie już istnieje.',
    'git.rama_fallo': 'Nie udało się przełączyć gałęzi. {detalle}',
    'pruebas.base_real':
      'Testy użyłyby prawdziwej bazy danych i mogłyby ją opróżnić: nie uruchomiono ich.',
    'copias.nube_sin_programa':
      'Brakuje rclone, programu do wysyłania do chmury. Pobierz go w Kopie › Skonfiguruj › Chmura z Twoim kontem.',
    'copias.nube_sin_cuenta': 'Najpierw połącz konto chmury w Kopie › Skonfiguruj.',
    'copias.nube_sesion':
      'Chmura odrzuciła sesję (wygasła, cofnięto dostęp lub hasło jest błędne). Połącz konto ponownie.',
    'copias.nube_sin_espacio':
      'W chmurze brakuje miejsca na kopię. Zwolnij miejsce lub przechowuj mniej kopii.',
    'copias.nube_red': 'Nie udało się połączyć z chmurą. Sprawdź internet i spróbuj ponownie.',
    'copias.nube_fallo': 'Chmura zwróciła błąd. Spróbuj ponownie za kilka minut.',
    'copias.nube_sin_respuesta':
      'Logowanie w przeglądarce nie zostało ukończone w ciągu 5 minut. Naciśnij ponownie Połącz i zaakceptuj uprawnienie na otwartej stronie.',
    'ia.bloqueada':
      'Dostawca zablokował odpowiedź swoimi filtrami treści. Sformułuj prośbę inaczej lub użyj innego modelu.',
    'escritorio.sin_cliente':
      'Na tym komputerze nie ma programu Pulpitu zdalnego. W Linuksie zainstaluj FreeRDP lub Remminę; na Macu zainstaluj „Windows App” z App Store. Potem ponownie kliknij Połącz.',
    'escritorio.no_abrio':
      'Pulpit zdalny od razu się zamknął: sprawdź użytkownika i hasło oraz czy ten użytkownik może się logować przez Pulpit zdalny.',
    'sftp.nombre_invalido':
      'Ta nazwa jest nieprawidłowa na serwerze: nie używaj ukośników i nie zostawiaj jej pustej.',
    'sftp.cancelado': 'Przesyłanie anulowano.',
    'sftp.no_existe': 'Tego nie ma już na serwerze: odczytaj folder ponownie.',
    'sftp.sin_permiso':
      'Twój użytkownik nie ma do tego uprawnień na serwerze. Spróbuj w swoim folderze domowym lub zaloguj się jako inny użytkownik.',
    'sftp.disco_lleno': 'Brak miejsca na dysku: zwolnij miejsce i spróbuj ponownie.',
    'sftp.fallo':
      'Serwer nie mógł dokończyć operacji. Odczytaj folder ponownie i spróbuj jeszcze raz.',
    'sftp.solo_archivos':
      'Można przesyłać tylko pojedyncze pliki. Skompresuj folder, aby przesłać go w całości.',
    'sftp.ya_existe': 'Na serwerze jest już coś o nazwie „{nombre}”: wybierz inną nazwę.',
    'sftp.no_reemplazable': '„{nombre}” to folder na serwerze i nie można go zastąpić plikiem.',
    'sftp.carpeta_no_vacia': 'Folder nie jest pusty: najpierw usuń jego zawartość.',
    'sftp.no_disponible':
      'Ten serwer nie pozwala przeglądać plików przez SSH (SFTP wyłączone). Terminal nadal działa.',
    'sftp.ocupado': 'Trwa już przesyłanie: poczekaj na koniec albo je anuluj.',
    'proyectos.destino_no_elegido':
      'Sklonuj do folderu projektów lub do folderu wybranego przyciskiem „Wybierz folder”.',
    'copias.nube_cancelada': 'Logowanie anulowano.',
    'copias.nube_carpeta':
      'Nazwa folderu w chmurze jest nieprawidłowa: użyj liter, cyfr, spacji, kropek, łączników lub nawiasów.',
    'cast.no_existe': 'Tego nagrania nie ma już w folderze.',
    'cast.no_guardada':
      'Nie udało się zapisać nagrania. Sprawdź wolne miejsce i uprawnienia folderu danych, a potem kliknij „Spróbuj ponownie”.',
    'telegram.cambio_no_guardado':
      'Nie udało się zapisać zmiany na dysku: wszystko zostaje bez zmian. Sprawdź miejsce i uprawnienia folderu danych i spróbuj ponownie.',
    'telegram.espera_sin_aviso':
      'Oczekiwanie 24 h musi mieć kogo ostrzec: najpierw połącz czat Telegram lub WhatsApp albo użyj kodu odzyskiwania lub kodu z e-maila.',
  },
};

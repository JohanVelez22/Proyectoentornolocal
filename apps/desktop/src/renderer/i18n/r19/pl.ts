/** Textos de la ronda de avisos, reloj, chat y GitHub (17 de diciembre). */
import type { TextosR19 } from './es';

export const r19Pl: TextosR19 = {
  avisos: {
    filtrar: 'Filtruj powiadomienia',
    todos: 'Wszystkie',
    error: 'Błędy',
    aviso: 'Ostrzeżenia',
    info: 'Informacje',
    sinLeer: 'Nieprzeczytane',
    nada: 'Brak powiadomień tego typu.',
  },
  tonos: {
    elegir: 'Wybierz dzwonek',
    fuerte: 'głośny',
    probar: 'Posłuchaj',
    detener: 'Zatrzymaj',
  },
  hora: {
    formato: 'Format godziny',
    formatoAyuda: 'Jak godziny są pokazywane w całym programie: 5:00 PM lub 17:00.',
    automatico: 'Automatycznie',
    doce: '12 h',
    veinticuatro: '24 h',
    horas: 'Godziny',
    minutos: 'Minuty',
  },
  cercanos: {
    titulo: 'Nadchodzi',
    ver: 'Zobacz w Agendzie',
    tarde: 'Przypomnij później',
    hora: 'Ukryj do tej godziny',
    insistir: 'Przypominaj wcześniej',
    insistirAyuda:
      'Przez dwa dni wcześniej pojawia się po otwarciu programu i co cztery godziny, tylko w dzień, aż odpowiesz lub nadejdzie czas.',
    evento: 'Przypomnij o tym wydarzeniu',
    eventoAyuda: 'Przez dwa dni wcześniej, a jeśli ma godzinę, także 1 godzinę i 10 minut przed.',
  },
  bot: {
    reservado:
      'Ta informacja jest zastrzeżona, aby chronić integralność projektu. Chętnie wyjaśnię, jak korzystać z dowolnej części WolfCore Dev.',
    esto: 'Oto, co masz zapisane:',
    nada: 'Na razie nie masz nic zapisanego.',
    mas: (n: number): string => `i jeszcze ${n}`,
    abrir: 'Otwórz',
    apagada: 'wyłączony',
    yaTieneAntes: 'Przed utworzeniem sprawdziłem, co już masz, i jest coś bardzo podobnego:',
    yaTiene: 'Już to masz',
    deTodosModos: 'Utwórz mimo to',
    yaEnMarcha: 'Już działa.',
    yaDetenido: 'Już jest zatrzymane.',
    alModelo: 'Nie o to chodziło: wyślij do modelu',
  },
  chat: {
    guardarTodos: (n: number): string => `Zapisz wszystkie pliki (${n})`,
    guardarTodosAyuda:
      'Wybierz folder: wszystkie zapiszą się pod swoimi nazwami i nic nie zostanie zastąpione.',
    guardados: (n: number): string => `Zapisane pliki: ${n}`,
    guardarRespuesta: 'Zapisz jako…',
    guardado: 'Zapisano',
    formatos: {
      docx: 'Dokument Word',
      pdf: 'PDF',
      xlsx: 'Excel (tabele)',
      html: 'Strona internetowa (HTML)',
      md: 'Markdown',
    },
  },
  githubFicha: {
    nombre: 'GitHub',
    descripcion:
      'Gwiazdki, zgłoszone problemy, komentarze, zmiany, gałęzie i pobrania Twoich repozytoriów bez otwierania strony.',
  },
  github: {
    conectar:
      'Połącz konto, aby zobaczyć, jak radzą sobie Twoje repozytoria. Tylko odczyt: nic nie zostanie opublikowane bez Twojego potwierdzenia.',
    buscar: 'Szukaj repozytorium',
    seguir: 'Obserwuj',
    seguirAyuda:
      'Wyszukaj dowolne repozytorium: wpisz właściciel/nazwa, wklej adres lub kilka słów i wybierz, które obserwować.',
    dejar: 'Przestań obserwować',
    siguiendo: 'Obserwowane',
    perdido: (repo: string): string =>
      `GitHub nie znajduje już ${repo}: mogło zmienić nazwę, stać się prywatne lub zostać usunięte.`,
    vacio:
      'Nie ma jeszcze repozytoriów. Opublikuj projekt z sekcji Projekty lub zacznij obserwować.',
    volver: 'Wszystkie repozytoria',
    privado: 'Prywatne',
    publico: 'Publiczne',
    sugerencias: {
      tema: (x: string): string =>
        `„${x}” to strona tematu w GitHubie, a nie repozytorium. Oto najpopularniejsze z tego tematu; wybierz jedno do obserwowania:`,
      cuenta: (x: string): string =>
        `„${x}” to konto GitHub, a nie repozytorium. Oto jego repozytoria:`,
      busqueda: (x: string): string => `„${x}” to nie repozytorium. Oto pasujące do wyszukiwania:`,
      noEncontrado: (x: string): string =>
        `GitHub nie znajduje „${x}”: nie istnieje, zmieniło nazwę albo jest prywatne i Twoje konto go nie widzi. Może chodziło o jedno z tych:`,
      invalido: 'To nie jest repozytorium GitHub.',
      ninguno: 'Nie znaleziono żadnego repozytorium.',
      ejemplos:
        'Poprawne formy: vuejs/pinia · https://github.com/vuejs/pinia · git@github.com:vuejs/pinia.git',
      cerrar: 'Zamknij',
      titulo: 'To nie repozytorium',
    },
    visibilidad: {
      titulo: 'Pokaż',
      todos: 'Wszystkie',
      publicos: 'Publiczne',
      privados: 'Prywatne',
      seguidos: 'Obserwowane',
    },
    abrir: 'Otwórz w GitHub',
    consultado: (cuando: string): string => `Sprawdzono: ${cuando}`,
    cifras: {
      estrellas: 'Gwiazdki',
      descargas: 'Pobrania',
      problemas: 'Otwarte problemy',
      propuestas: 'Otwarte propozycje',
      copias: 'Kopie (forki)',
      observadores: 'Obserwujący',
      visitas: 'Wizyty (14 dni)',
    },
    visitantes: (n: number): string => `Różne osoby: ${n}`,
    cifraAyuda: {
      estrellas: 'Zobacz, kto dał gwiazdkę',
      descargas: 'Zobacz wersje i ich pobrania',
      problemas: 'Zobacz otwarte zgłoszenia',
      propuestas: 'Zobacz otwarte propozycje',
      copias: 'Zobacz forki na GitHubie',
      observadores: 'Zobacz obserwujących na GitHubie',
      visitas: 'Zobacz ruch na GitHubie',
    },
    tipoFiltro: {
      titulo: 'Rodzaj',
      todos: 'Wszystko',
      problemas: 'Zgłoszenia',
      propuestas: 'Propozycje',
    },
    buscarRepo: 'Szukaj',
    encontrado: {
      titulo: 'Znaleziono repozytorium',
      texto: 'To jest to repozytorium. Kliknij „Obserwuj”, aby dodać je do listy:',
      resultados: 'Wyniki',
    },
    pestanas: {
      conversaciones: 'Problemy i propozycje',
      cambios: 'Zmiany',
      ramas: 'Gałęzie',
      versiones: 'Wydania',
      estrellas: 'Ostatnie gwiazdki',
    },
    filtro: {
      titulo: 'Co pokazać',
      abiertos: 'Otwarte',
      cerrados: 'Zamknięte',
      todos: 'Wszystkie',
    },
    tipo: {
      problema: 'Problem',
      propuesta: 'Propozycja',
    },
    estado: {
      abierto: 'Otwarte',
      cerrado: 'Zamknięte',
      fusionado: 'Włączone',
    },
    sinConversaciones: 'Nic tu nie ma: nikt niczego takiego nie zgłosił.',
    sinVersiones: 'To repozytorium nie opublikowało żadnych wydań.',
    sinEstrellas: 'Nikt nie dał jeszcze gwiazdki albo GitHub nie pokazuje kto.',
    principal: 'Główna',
    previa: 'Testowe',
    descargas: (n: string): string => `Pobrania: ${n}`,
    comentarios: (n: number): string => `Komentarze: ${n}`,
    anteriores: (n: number): string => `Wcześniejsze komentarze: ${n}. Zobacz je w GitHub.`,
    sinTexto: 'Brak opisu.',
    responder: 'Twoja odpowiedź',
    publicar: 'Opublikuj odpowiedź',
    confirmar: (repo: string, usuario: string): string =>
      `Zostanie opublikowana w ${repo} z Twojego konta (${usuario}) i będzie widoczna dla każdego, kto widzi repozytorium.`,
    publicada: 'Odpowiedź opublikowana',
    bloqueada: 'Ta rozmowa jest zamknięta na komentarze.',
    verTodo: 'Zobacz gwiazdki, gałęzie i wydania',
    deOtros: 'Treści innych osób z GitHub są pokazane bez zmian; nic nie otwiera się samo.',
    archivos: 'Pliki',
  },
  ia: {
    pensar: 'Myśl dłużej',
    pensarSi:
      'Tryb „Myśl dłużej” jest włączony: model rozumuje przed odpowiedzią i potrzebuje więcej czasu. Kliknij, aby odpowiadał od razu.',
    pensarNo:
      'Model odpowiada od razu (najszybciej). Kliknij, aby dłużej myślał nad trudnymi pytaniami.',
    masModelos: 'Więcej modeli',
    claveGratis: 'Użyj bezpłatnego klucza…',
    respaldo: (p: string): string =>
      `Odpowiedział model na tym komputerze, ponieważ ${p} nie mógł.`,
    suscripcion: (donde: string): string =>
      `Płacisz już za Claude, ChatGPT lub Gemini? Te subskrypcje działają z ich oficjalnymi programami, w ${donde}. Czat i asystent używają kluczy API (są bezpłatne) lub modelu na tym komputerze.`,
    supertonic: (i: string): string =>
      `4 głosy, języki: ${i}. Ponad dwa razy mniejszy niż Kokoro i szybszy.`,
    geminiGratis:
      'Bardzo naturalne głosy za darmo z kluczem Google AI Studio, z dziennym limitem. W bezpłatnym planie Google może używać tekstów do ulepszania swoich produktów.',
    lecturaIntro:
      'Domyślnie odpowiedzi są czytane na tym komputerze. Jeśli wolisz głos Google Gemini (bezpłatny z Twoim kluczem), OpenAI lub innego zgodnego dostawcy, wybierz go tutaj. Bot Telegram nadal odpowiada głosami tego komputera.',
    lecturaSinProveedor:
      'Brak dostawcy z głosami. Dodaj Google Gemini (bezpłatnie z kluczem AI Studio), OpenAI lub zgodnego dostawcę z /audio/speech.',
    lecturaAgregar:
      'Google Gemini ma darmowe głosy, a OpenAI oferuje własne (gpt-4o-mini-tts): w «Dodaj dostawcę» wybierz jednego z nich.',
  },
  raiz: {
    etiqueta: 'Folder otwierany w przeglądarce',
    misma: 'Folder projektu',
    ayuda: 'Rozpoznawany automatycznie. Zmień go tylko, gdy strona jest pusta lub zwraca 404.',
    subio: (carpeta: string): string =>
      `Wybrano publiczny folder projektu. Używany jest folder całego projektu: ${carpeta}`,
    bajo: (carpeta: string): string =>
      `Projekt jest wewnątrz wybranego folderu. Używany: ${carpeta}`,
  },
  permiso: {
    titulo: 'Uprawnienie do domen',
    dado: 'Windows już nie pyta',
    falta: 'Windows pyta za każdym razem',
    dar: 'Nie pytaj więcej',
    quitar: 'Pytaj ponownie',
    ayuda:
      'Windows prosi o zgodę przy dodawaniu domeny. Zaakceptuj ją raz, a kolejne witryny powstaną bez okien. Dotyczy tylko domen lokalnych, takich jak .test.',
    hecho: 'Gotowe: kolejne witryny powstaną bez okien Windows.',
    retirado: 'Windows znów poprosi o zgodę przy dodawaniu domeny.',
    fallo: 'Nie udzielono zgody. Nic nie szkodzi: Windows zapyta w razie potrzeby.',
  },
  abre: {
    reparar: 'Napraw wszystko',
    repararAyuda:
      'Instaluje brakującą wersję, włącza to, czego potrzebuje projekt, i ponownie uruchamia jego procesy.',
    errorComprobar: 'Nie udało się sprawdzić projektu',
    reparando: 'Naprawianie…',
    nadaQueReparar: 'Nie było nic do naprawienia: projekt ma już to, czego potrzebuje.',
    informe: {
      titulo: 'Raport z naprawy',
      intro: 'Oto co znalazło „Napraw wszystko” i co zrobiło, krok po kroku.',
      hecho: {
        instalar: (x: string) => `Brakowało ${x}: zainstalowano.`,
        configuracion: 'Odtworzono konfigurację Nginx Twoich witryn.',
        encender: (x: string) => `${x} był wyłączony: uruchomiono.`,
        proceso: (x: string) => `${x} był zatrzymany: uruchomiono ponownie.`,
      },
      fallo: {
        instalar: (x: string) => `Brakuje ${x} i nie udało się zainstalować.`,
        configuracion: 'Nie udało się odtworzyć konfiguracji Nginx.',
        encender: (x: string) => `${x} jest wyłączony i nie udało się go uruchomić.`,
        proceso: (x: string) => `${x} jest zatrzymany i nie udało się go uruchomić.`,
      },
      abre: (x: string) => `Wynik: projekt otwiera się teraz pod ${x}`,
      noAbre: 'Wynik: coś nadal blokuje otwarcie:',
      puertoAjeno:
        'Naprawa nie zamyka programów spoza WolfCore: zamknij go sam lub zmień port w Ustawieniach.',
      entendido: 'Rozumiem',
      copiar: 'Kopiuj raport',
      copiado: 'Skopiowano raport',
    },
    hecho: 'Oto co zrobiono:',
    pasos: {
      instalar: 'Zainstalowano',
      configuracion: 'Odtworzono konfigurację',
      encender: 'Uruchomiono',
      proceso: 'Uruchomiono',
    },
    porReparar: {
      instalar: 'Zainstalować',
      encender: 'Włączyć',
      iniciar: 'Uruchomić',
    },
    faltaVersion: (nombre: string, pide: string): string =>
      `Projekt wymaga ${nombre} ${pide}, który nie jest zainstalowany.`,
    faltaPista: 'Kliknij „Napraw wszystko” po prawej, aby ją zainstalować.',
    faltaUsa: (nombre: string, pide: string, usa: string): string =>
      `Projekt wymaga ${nombre} ${pide}, który nie jest zainstalowany; tymczasem używany jest ${usa}.`,
    instalar: 'Zainstaluj',
    instalando: 'Instalowanie…',
    sinVersion: (nombre: string, pide: string): string =>
      `Brak wersji ${nombre} ${pide} z oficjalną sumą kontrolną. Wybierz inną w Usługi › Wersje.`,
    noInstalado: 'Nie zainstalowano',
    sinProyecto: (dominio: string): string => `Nie ma projektu z domeną ${dominio}.`,
    menu: 'Sprawdź, czy się otwiera',
    titulo: (sitio: string): string => `Czy ${sitio} się otwiera?`,
    codigo: (codigo: number): string => `Przeglądarka pokazuje błąd ${codigo}.`,
    causas: {
      carpeta:
        'Wybrany folder nie ma strony głównej. Wybierz folder projektu lub jego folder publiczny.',
      sitio_desconocido:
        'Serwer WWW nie zna jeszcze tej witryny. Otwórz ją przez Edytuj i zapisz, aby zarejestrować ją ponownie.',
      host_rechazado:
        'Projekt nie akceptuje tej domeny. Dodaj .test do dozwolonych hostów w jego ustawieniach (w Django: ALLOWED_HOSTS w settings.py).',
      proceso:
        'Serwer projektu jest wyłączony lub jeszcze się uruchamia. Włącz go i sprawdź ponownie.',
      php: 'PHP nie odpowiada. Uruchom je ponownie w Usługach.',
      dependencias: 'Brakuje zależności projektu. Powtórz przygotowanie, aby je zainstalować.',
      clave_app: 'Brakuje klucza aplikacji (APP_KEY). Powtórz przygotowanie, aby go wygenerować.',
      base_apagada:
        'Baza danych jest wyłączona lub używa innego portu. Włącz ją w Usługach i sprawdź DB_PORT w .env.',
      base_falta:
        'Baza danych z pliku .env nie istnieje. Powtórz przygotowanie: utworzy ją lub przywróci kopię zapasową.',
      base_clave:
        'Baza danych odrzuca użytkownika lub hasło. Sprawdź DB_USERNAME i DB_PASSWORD w .env.',
      base_tablas:
        'W bazie danych brakuje tabel. Powtórz przygotowanie: utworzy tabele lub przywróci kopię zapasową.',
      base_controlador:
        'W PHP brakuje rozszerzenia dla tej bazy danych. Włącz je w Usługach, w ustawieniach PHP.',
      compilar: 'Brakuje skompilowanych stylów i skryptów. Powtórz przygotowanie, aby je zbudować.',
      sin_portada:
        'Projekt działa, ale nie ma strony pod adresem głównym. Wypróbuj inny jego adres, np. /admin lub /api.',
      tarda:
        'Projekt odpowiada zbyt długo. Za pierwszym razem może to być normalne: odczekaj minutę i sprawdź ponownie.',
      error_proyecto:
        'Serwer działa, ale kod projektu zgłasza błąd. Dokładny powód jest w dziennikach.',
    },
    acciones: {
      editar: 'Edytuj witrynę',
      preparar: 'Powtórz przygotowanie',
      env: 'Otwórz .env',
      registros: 'Zobacz dzienniki',
      servicios: 'Przejdź do Usług',
    },
  },
  doctor: {
    buscarCausa: 'Znajdź przyczynę z Doctor',
  },
  red: {
    sinConexion:
      'Nie udało się połączyć z serwerem. Sprawdź połączenie z Internetem i spróbuj ponownie. Jeśli działa, odczekaj chwilę: usługa może być niedostępna albo blokuje ją antywirus, VPN lub proxy.',
  },
  revision: {
    titulo: (dominio: string): string => `Sprawdź ${dominio}`,
    menu: 'Sprawdź projekt',
    etiqueta: 'Kontrola',
    sinHacer: 'Jeszcze nie sprawdzono',
    intro:
      'WolfCore przechodzi przez projekt jak odwiedzający i mówi, co nie działa i jak to naprawić. Znane problemy naprawia za Twoją zgodą. Podczas kontroli nie wysyła formularzy i niczego nie usuwa.',
    limite:
      'Nie sprawdza płatności, obliczeń ani formularzy: przetestuj je samodzielnie przed publikacją.',
    paginas: 'Strony do sprawdzenia',
    hasta: (n: number): string => `Do ${n}`,
    externos: 'Sprawdź też linki do innych witryn',
    externosAyuda: 'Pyta te witryny, czy strona istnieje. Wymaga Internetu.',
    capturas: 'Zapisz zrzuty jako dowód',
    capturasAyuda: 'Obraz strony głównej i stron z problemami. Przechowywane na Twoim urządzeniu.',
    evidenciaTitulo: 'Dowód',
    borrarCapturas: 'Usuń zrzuty',
    capturasBorradas: 'Zrzuty usunięte.',
    sesion: 'Zaloguj się przed sprawdzeniem',
    sesionAyuda:
      'Otworzy się okno projektu, aby się zalogować i sprawdzić też strony prywatne. Po zakończeniu sesja jest zapominana.',
    empezar: 'Sprawdź teraz',
    otraVez: 'Sprawdź ponownie',
    detener: 'Zatrzymaj',
    continuar: 'Zalogowano, kontynuuj',
    ventanaSesion: 'Zaloguj się i zamknij to okno, aby rozpocząć kontrolę',
    esperandoSesion: 'Zaloguj się w otwartym oknie. Kontrola ruszy po jego zamknięciu.',
    mirando: (ruta: string): string => `Sprawdzam ${ruta}`,
    comprobando: 'Sprawdzanie linków i plików…',
    bien: 'Wszystko w porządku: nic do naprawy.',
    nivel: {
      grave: 'Do naprawy',
      aviso: 'Warto sprawdzić',
      sugerencia: 'Do ulepszenia',
    },
    vistas: (n: number): string => `Sprawdzone strony: ${n}`,
    ultima: (fecha: string): string => `Ostatnia kontrola: ${fecha}`,
    resueltos: (n: number): string => `Naprawione od ostatniego razu: ${n}`,
    pendientes: (n: number): string =>
      `Strony pominięte przez limit: ${n}. Wybierz więcej stron, aby je objąć.`,
    omitidos: (n: number): string =>
      `Nieotwarte linki, które mogłyby coś usunąć, wysłać lub wylogować: ${n}`,
    pidenSesion: (n: number): string =>
      `Strony wymagające logowania: ${n}. Zaznacz „Zaloguj się przed sprawdzeniem”, aby je objąć.`,
    cancelada: 'Kontrola zatrzymana: to tylko część.',
    verPaginas: 'Zobacz sprawdzone strony',
    mas: (n: number): string => `i jeszcze ${n}`,
    copiar: 'Skopiuj raport',
    copiado: 'Raport skopiowany',
    abrir: 'Otwórz stronę',
    sinProblemas: 'Bez problemów',
    tipo: {
      no_abre: 'Strona się nie otwiera',
      error_servidor: 'Strona ma błąd wewnętrzny',
      error_visible: 'Na stronie widać błąd',
      archivo_expuesto: 'Prywatny plik widać w sieci',
      enlace_roto: 'Link prowadzący donikąd',
      pagina_vacia: 'Strona jest pusta',
      recurso_falta: 'Brakuje pliku potrzebnego stronie',
      imagen_rota: 'Niewidoczny obraz',
      error_js: 'Błąd JavaScript',
      lenta: 'Ładuje się zbyt długo',
      movil_desborda: 'Wychodzi poza ekran telefonu',
      movil_sin_ajuste: 'Niedostosowana do telefonu',
      contenido_mixto: 'Niezabezpieczona treść na bezpiecznej stronie',
      certificado: 'Przeglądarka nie ufa kłódce',
      externo_roto: 'Link do nieistniejącej już strony',
      pesada: 'Bardzo ciężkie pliki',
      sin_titulo: 'Strona bez tytułu',
      imagen_sin_texto: 'Obraz bez opisu',
      sin_nombre: 'Pole lub przycisk bez nazwy',
      sin_idioma: 'Nie podaje języka',
    },
    ayuda: {
      no_abre:
        'Projekt nie odpowiedział prawidłowo. Sprawdź w Usługach, czy wszystko działa, albo pozwól Doctorowi znaleźć przyczynę.',
      error_servidor:
        'Kod projektu zatrzymał się z błędem i odwiedzający nie widzi strony. Zajrzyj do dzienników: pierwsza linia mówi, czego brakuje, często to baza danych lub wartość w .env.',
      error_visible:
        'Strona się otwiera, ale pokazuje błąd kodu. Podaje plik i linię z problemem: popraw go tam.',
      archivo_expuesto:
        'Każdy, kto otworzy ten adres, zobaczy dane wewnętrzne, nawet klucze. Udostępniaj tylko folder publiczny (w Laravelu public) i nie publikuj przed poprawką.',
      enlace_roto:
        'Kto kliknie, zobaczy „nie znaleziono”. Popraw adres na tej stronie albo utwórz brakującą.',
      pagina_vacia:
        'Odpowiada, ale nic nie pokazuje. Zwykle to błąd JavaScript lub brak kompilacji: uruchom npm run build albo proces deweloperski.',
      recurso_falta:
        'Bez niego strona może być bez stylów lub nie działać. Sprawdź nazwę pliku; przy Vite uruchom npm run build.',
      imagen_rota:
        'Sprawdź, czy plik istnieje i nazwa się zgadza, także wielkość liter. W Laravelu dla obrazów od użytkowników uruchom php artisan storage:link.',
      error_js:
        'Na pierwszy rzut oka nie widać, ale przycisk, menu lub lista mogą nie reagować. Komunikat mówi, co zawiodło.',
      lenta:
        'Ponad 3 sekundy także przy powtórce. Zwykle to długa lista bez stronicowania, wiele zapytań do bazy lub ciężkie obrazy.',
      movil_desborda:
        'Trzeba przewijać w bok. Szczegół wskazuje element: nadaj mu maksymalną szerokość 100% albo tabelę umieść w przewijanym polu.',
      movil_sin_ajuste:
        'Na telefonie będzie maleńka. Dodaj w <head>: <meta name="viewport" content="width=device-width, initial-scale=1">',
      contenido_mixto:
        'Przeglądarka może ją zablokować. Zmień http:// na https://; w Laravelu sprawdź też APP_URL.',
      certificado:
        'Przy otwarciu pojawi się „niezabezpieczona”. Przejdź do HTTPS i zainstaluj lokalny certyfikat WolfCore.',
      externo_roto: 'Strona docelowa nie istnieje. Zaktualizuj adres lub usuń link.',
      pesada:
        'Przy wolnym łączu potrwa to długo. Obrazy zmniejsz lub zamień na WebP w Narzędzia › Obrazy.',
      sin_titulo: 'To nazwa widoczna na karcie i w Google. Wpisz ją w <title> wewnątrz <head>.',
      imagen_sin_texto:
        'Osoby niewidome i Google nie wiedzą, co pokazuje. Dodaj alt="co widać" lub alt="", jeśli to ozdoba.',
      sin_nombre:
        'Nie wiadomo, o co pyta lub co robi. Dodaj polu <label>, a przyciskowi z samą ikoną aria-label="co robi".',
      sin_idioma:
        'Przeglądarki mogą proponować błędne tłumaczenie. Podaj język na początku: <html lang="pl">',
    },
    reales:
      'Ten projekt używa prawdziwych danych. Kontrola tylko otwiera strony, ale najpierw zrób kopię bazy, na wypadek gdyby któraś zmieniała dane przy otwarciu.',
    arreglo: {
      encender_base: 'Uruchom bazę danych',
      dependencias: 'Zainstaluj brakujące',
      clave_app: 'Utwórz klucz projektu',
      base: 'Utwórz bazę danych',
      tablas: 'Utwórz brakujące tabele',
      compilar: 'Skompiluj style',
      imagenes: 'Podłącz przesłane obrazy',
    },
    arreglarTodo: (n: number): string => `Napraw, co się da (${n})`,
    arreglar: 'Napraw',
    confirmar: (nombre: string): string => `Naprawić ${nombre}?`,
    seHara: 'Oto co zostanie zrobione w projekcie. Twój kod się nie zmieni.',
    conCopia: 'Najpierw zapisywana jest kopia bazy. Jeśli się nie uda, nic się nie zmieni.',
    arreglando: 'Naprawianie… Może potrwać kilka minut.',
    hecho: 'Poprawka zastosowana. Ponowna kontrola dla potwierdzenia.',
    sinArreglar: 'Nie udało się dokończyć naprawy.',
    copiaEn: (ruta: string): string => `Kopia bazy: ${ruta}`,
    preguntarTodo: 'Zapytaj Zen-Pas o wszystko',
    pregunta: (nombre: string): string =>
      `Oto wynik kontroli projektu ${nombre}. Co naprawić najpierw i jak, krok po kroku?`,
    doctorTitulo: 'Projekty do naprawy',
    verYArreglar: 'Zobacz i napraw',
    aplicado: 'Poprawka zastosowana.',
  },
  temas: {
    propios: 'Twoje motywy',
    crear: 'Utwórz motyw',
    editar: (nombre: string): string => `Edytuj „${nombre}”`,
    tituloNuevo: 'Nowy motyw',
    tituloEditar: 'Edytuj motyw',
    ayuda:
      'Zmień kolory i od razu zobacz wynik. Nic nie zostanie zastosowane, dopóki nie zapiszesz.',
    nombre: 'Nazwa motywu',
    nombreInicial: 'Mój motyw',
    nombreFalta: 'Wpisz nazwę motywu.',
    partir: 'Zacznij od kolorów motywu',
    fondo: 'Tło',
    degradado: 'Tło z gradientem',
    fondo2: 'Drugi kolor tła',
    tarjeta: 'Karty i menu',
    acento: 'Kolor główny',
    texto: 'Tekst',
    vista: 'Tak to będzie wyglądać',
    modoClaro: 'Motyw jasny',
    modoOscuro: 'Motyw ciemny',
    legible: 'Z tymi kolorami wszystko dobrze się czyta.',
    ajustado: (colores: string): string =>
      `Aby wszystko dobrze się czytało, przy wyświetlaniu lekko dostosowujemy: ${colores}.`,
    guardar: 'Zapisz i użyj',
    borrar: 'Usuń motyw',
    borrarAviso: (nombre: string): string =>
      `Usunąć „${nombre}”? Nie da się go odzyskać. Jeśli go używasz, wróci motyw WolfCore.`,
    lleno: (max: number): string =>
      `Masz już ${max} motywów tego rodzaju. Usuń jeden, aby zapisać kolejny.`,
    creado: 'Utworzony przez Ciebie',
    acentoAqui: 'Ten motyw używa własnego koloru głównego: możesz go zmienić, edytując motyw.',
  },
  avance: {
    corregir: (nombre: string): string =>
      `Napraw w kodzie „${nombre}” te błędy znalezione podczas sprawdzania, nie zmieniając niczego innego:`,
    restante: (x: string): string => `Pozostało około ${x}`,
    paso: (a: number, b: number): string => `Krok ${a} z ${b}`,
    memoria: {
      medir: 'Mierzenie pamięci',
      elegir: 'Wybieranie programów',
      vaciar: (n: number): string => `Zwalnianie pamięci programów: ${n}`,
      cache: 'Opróżnianie pamięci podręcznej: zaakceptuj monit systemu Windows',
      comprobar: 'Sprawdzanie wyniku',
    },
  },
  revisarFicha: {
    nombre: 'Sprawdź projekt',
    descripcion:
      'Testuje projekt jak odwiedzający: znajduje uszkodzone strony, błędy i problemy z bezpieczeństwem oraz mówi, jak je naprawić.',
  },
  revisarHerr: {
    elegir: 'Wybierz projekt, który chcesz przetestować.',
    sinProyectos: 'Nie masz jeszcze projektów. Dodaj projekt i wróć, aby go sprawdzić.',
    revisar: 'Sprawdź',
    irProyectos: 'Przejdź do projektów',
  },
  gitRepo: {
    nota: 'Zobacz, co się zmieniło, zapisz to w commicie i wyślij stąd. Nic nie zostanie wysłane bez potwierdzenia.',
    botonAyuda: 'Zmiany, commity, gałęzie i aktywność tego projektu',
    subir: 'Wyślij',
    subirTitulo: 'Wysłać commity?',
    subirTexto: (rama: string): string =>
      `Commity z gałęzi „${rama}” zostaną wysłane do zdalnego repozytorium. To, co już tam jest, nie zostanie usunięte ani zastąpione.`,
    subido: (n: number, destino: string): string => `Commity wysłane do ${destino}: ${n}`,
    alDia: 'Wszystko było już wysłane.',
    traerPrimero:
      'Nic nie wysłano: w zdalnym repozytorium są commity, których nie masz. Pobierz zmiany i wyślij ponownie.',
    sinRemoto: 'Tego projektu nie ma jeszcze na GitHubie. Opublikuj go z jego karty.',
    sinCommits:
      'Nic nie wysłano: ten projekt nie ma jeszcze żadnego commita. Utwórz przynajmniej jeden i wyślij ponownie.',
    nadaQueSubir: 'Nie ma nic nowego do wysłania.',
    bloqueadoSubir:
      'Nic nie wysłano: te pliki zawierają klucze lub prywatne dane, które stałyby się widoczne.',
    bloqueadoPreparar:
      'Pominięto ze względów bezpieczeństwa: wyglądają na zawierające klucze lub kopie danych.',
    consejoClaves:
      'Trzymaj klucze w pliku .env i dodaj go do .gitignore. Jeśli klucz został już kiedyś wysłany, zmień go.',
    incluir: (ruta: string): string => `Dołącz ${ruta} do commita`,
    ejemplo: 'Napisz, co się zmieniło, np.: Poprawienie formularza kontaktowego',
    seGuardan: (n: number): string => `Pliki do zapisania: ${n}`,
    marque: 'Zaznacz pliki, które chcesz zapisać.',
    firmaTitulo: 'Jakim nazwiskiem podpisujesz zmiany?',
    firmaTexto:
      'Git wymaga imienia i adresu e-mail dla każdego commita. Są zapisywane tylko w tym projekcie. Po opublikowaniu adres zobaczą osoby przeglądające repozytorium.',
    firmaNombre: 'Imię i nazwisko',
    firmaCorreo: 'E-mail',
    actividad: 'Aktywność',
    actividadAyuda:
      'Co działo się w tym projekcie, od najnowszych: commity, wysyłki, GitHub, błędy i kontrole.',
    filtroTodo: 'Wszystko',
    filtroCambios: 'Zmiany',
    filtroErrores: 'Błędy i kontrola',
    subida: (destino: string): string => `Zmiany wysłane do ${destino}`,
    recibido: (destino: string): string => `Zmiany odebrane z ${destino}`,
    veces: (n: number): string => `Wystąpienia: ${n}`,
    revisionBien: 'Kontrola projektu: wszystko w porządku',
    revisionMal: (n: number): string => `Kontrola projektu: do naprawy ${n}`,
    sinActividad: 'Na razie nie ma tu nic do pokazania.',
    copiar: 'Kopiuj raport',
    deshacer: 'Cofnij',
    deshacerArchivo: (r: string): string => `Cofnij zmiany w ${r}`,
    deshacerGrupo: 'Cofnij wszystkie',
    deshacerGrupoAyuda: 'Przywraca te pliki do stanu z ostatniego commita',
    deshacerTitulo: 'Cofnąć zmiany?',
    deshacerTexto: (n: number, l: string): string =>
      `Wrócą do stanu z ostatniego commita; nowy plik zostanie usunięty. Pliki: ${n} (${l}). Najpierw zapisywana jest kopia, którą odzyskasz przyciskiem „Odzyskaj cofnięte”.`,
    deshecho: (n: number): string => `Cofnięte zmiany: ${n}`,
    recuperar: (n: number): string => `Odzyskaj cofnięte (${n})`,
    recuperarAyuda: 'Cofnięte zmiany są zapisane w kopii.',
    recuperado: 'Odzyskano cofnięte zmiany.',
  },
  crearImagenesFicha: {
    nombre: 'Tworzenie obrazów',
    descripcion:
      'Generuj obrazy przez SI na podstawie opisu lub edytuj przesłany; z Gemini, OpenAI lub serwerem lokalnym.',
  },
  editarIaFicha: {
    nombre: 'Edytuj z AI',
    descripcion:
      'Poproś o zmianę w projekcie i zobacz ją na czerwono i zielono, zanim ją przyjmiesz, z żywą stroną obok.',
  },
  editarIa: {
    proyecto: 'Projekt',
    quien: 'Kto wprowadza zmianę',
    conModelo: 'Model AI',
    conAsistente: 'Subskrypcja',
    elegirAsistente: 'Wybierz asystenta',
    sinInstalar: 'niezainstalowany',
    sinAsistentes:
      'Aby użyć subskrypcji, najpierw zainstaluj jednego z tych asystentów i zaloguj się.',
    irAgentes: 'Zainstaluj asystentów',
    notaAsistente:
      'Pracuje na kopii projektu, bez .env i kluczy. Kod trafia do dostawcy subskrypcji.',
    vacioTitulo: 'Co chcesz zmienić?',
    vacioTexto:
      'Napisz własnymi słowami. Nic nie trafia do projektu, dopóki nie przyjmiesz zmiany, i zawsze możesz ją cofnąć.',
    ejemplo1: 'Zmień kolor głównego przycisku i zaokrąglij rogi',
    ejemplo2: 'Dodaj formularz kontaktowy z imieniem, e-mailem i wiadomością',
    ejemplo3: 'Znajdź błędy w kodzie i je popraw',
    pedir: 'Napisz, co zmienić…',
    seguir: 'Poproś o kolejną poprawkę…',
    archivos: 'Pliki do uwzględnienia (opcjonalnie)',
    enviar: 'Zaproponuj zmiany',
    detener: 'Zatrzymaj',
    trabajando: 'Pracuje nad projektem…',
    fasePensando: 'Myśli…',
    faseEscribiendo: 'Pisze odpowiedź…',
    faseEditando: (archivo: string): string => `Edytuje ${archivo}…`,
    faseRevisando: 'Sprawdza wynik…',
    plan: 'Plan',
    sinPropuesta: 'Nie zaproponował żadnej zmiany w plikach.',
    sinPropuestaPista:
      'Bardzo małe modele czasem twierdzą, że coś zmieniły, choć tego nie zrobiły: spróbuj większego modelu lub asystenta z subskrypcją.',
    editar: 'Edytuj',
    editarAyuda: 'Popraw propozycję ręcznie (tekst, emoji…) przed jej zaakceptowaniem.',
    guardarEdicion: 'Zapisz zmiany',
    editado: 'Zapisano: sprawdź i zaakceptuj, aby zapisać w projekcie.',
    descartado: 'Zmiana odrzucona: plik pozostaje bez zmian.',
    proponiendo: 'Proponuje…',
    faseLeyendo: 'Czyta plik…',
    nueva: 'Nowa rozmowa',
    cambios: 'Zmiany',
    vista: 'Podgląd na żywo',
    historial: 'Historia',
    pasos: (n: number): string => `Kroki: ${n}`,
    pasoLeer: 'Przeczytał',
    pasoBuscar: 'Szukał',
    pasoEditar: 'Proponuje zmienić',
    pasoCrear: 'Proponuje utworzyć',
    pasoBorrar: 'Proponuje usunąć',
    pasoCorregir: 'Poprawia propozycję dla',
    pasoOmitir: 'Nie udostępniono',
    sinCambios:
      'Tu zobaczysz każdą proponowaną zmianę: na czerwono to, co znika, na zielono to, co dochodzi.',
    aMedias: 'Zatrzymał się przed końcem. Możesz poprosić o kontynuację.',
    nada: 'Nie udało się zaproponować zmiany. Opisz ją dokładniej albo wybierz lepszy model.',
    aceptar: 'Przyjmij',
    rechazar: 'Odrzuć',
    deshacer: 'Cofnij',
    aceptarTodo: 'Przyjmij wszystko',
    rechazarTodo: 'Odrzuć wszystko',
    deshacerTodo: 'Cofnij wszystko',
    aceptado: 'Przyjęto',
    rechazado: 'Odrzucono',
    nuevo: 'Nowy',
    seBorra: 'Do usunięcia',
    quedan: (n: number): string => `Do decyzji: ${n}`,
    decidido: 'Wszystko zdecydowane',
    iguales: (n: number): string => `Wiersze bez zmian: ${n}`,
    seQuita: 'Znika',
    sePone: 'Dochodzi',
    ajeno:
      'Ten plik zmienił się poza tym ekranem. Aby niczego nie nadpisać, poproś o zmianę ponownie.',
    fallos: (lista: string): string => `Nie zapisano, bo zmieniły się gdzie indziej: ${lista}`,
    enProyecto: 'Jest już w projekcie',
    historialVacio:
      'Tu zostaną rozmowy o tym projekcie, by je wznowić lub cofnąć zmianę innego dnia.',
    resumen: (n: number, a: number, p: number): string =>
      `Pliki: ${n} · Przyjęte: ${a} · Do decyzji: ${p}`,
    abrir: 'Otwórz',
    borrar: 'Usuń',
    borrarTexto:
      'Ta rozmowa zostanie usunięta i nie cofniesz już stąd jej zmian. Pliki projektu pozostają nietknięte.',
    movil: 'Telefon',
    tableta: 'Tablet',
    escritorio: 'Całość',
    ancho: 'Szerokość strony',
    atras: 'Wstecz',
    recargar: 'Odśwież',
    navegador: 'Otwórz w przeglądarce',
    vistaFallo: 'Strona się nie otworzyła. Sprawdź tutaj, czego brakuje:',
    errores: (n: number): string => `Błędy na stronie: ${n}`,
    sinErrores: 'Brak błędów na stronie',
    corregir: 'Poproś o poprawkę',
    corregirTexto: (url: string): string =>
      `Strona ${url} pokazuje te błędy. Znajdź przyczynę i ją napraw:`,
    sinProyectos: 'Nie masz jeszcze projektów. Dodaj jeden i wróć, aby edytować go z AI.',
    secretos: 'Z wiadomości usunięto przed wysłaniem coś, co wyglądało na klucz.',
    origen: 'Edytuj z AI',
  },
  versiones: {
    titulo: 'Wersje',
    cambiar: 'Zmień',
    ocultar: 'Ukryj',
    verResumen: 'PHP, Python, Node…',
    resumenVacio: 'Nie wybrano wersji',
    explicacion:
      'Wybierz wersję każdego języka dla tego projektu. Zastosowanie aktualizuje konfigurację, restartuje jego procesy i uruchamia to, czego potrzebuje.',
    ninguna: 'Ten projekt nie używa języków z wersjami do wyboru.',
    automatica: 'Automatyczna (ta, której wymaga projekt)',
    elegir: (n: string): string => `Wersja ${n}`,
    sinInstaladas: (n: string): string => `Brak zainstalowanej wersji ${n}`,
    instalarOtra: 'Zainstaluj inną',
    aplicar: 'Zastosuj',
    elijaOtra: 'Wybierz inną wersję z listy, aby zastosować.',
    aplicado: 'Wersje zmienione.',
    fallo: 'Nie udało się zmienić wersji',
    falta: (n: string, v: string): string => `${n} ${v} (niezainstalowany)`,
    puertosPhp: 'Wewnętrzne PHP (FastCGI), stałe dla wersji',
  },
};

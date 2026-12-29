/** Textos del repositorio y de GitHub (P5) en polaco; misma forma que es.ts. */
const plural = (n: number, uno: string, pocos: string, muchos: string): string => {
  const d = n % 10;
  const c = n % 100;
  const forma = n === 1 ? uno : d >= 2 && d <= 4 && (c < 10 || c >= 20) ? pocos : muchos;
  return `${n} ${forma}`;
};

export const githubPl = {
  codigos: {
    'git.destino_invalido':
      'Zdalne repozytorium zmieniło się od czasu sprawdzenia: sprawdź ponownie przed pobraniem zmian.',
    'git.sin_seguir_pisados':
      'Są nieśledzone pliki, które aktualizacja by nadpisała: przenieś je lub usuń przed pobraniem zmian. Niczego nie zmieniono.',
    'git.subir_fallo': 'Nie udało się wysłać: {detalle}',
    'agente.ruta': 'Ta ścieżka jest nieprawidłowa w projekcie: {ruta}',
    'agente.secreto': '„{ruta}” zawiera klucze: AI go nie czyta ani nie zmienia.',
    'agente.grande': '„{ruta}” jest za duży, aby edytować go z AI.',
    'agente.binario': '„{ruta}” nie jest plikiem tekstowym UTF-8 i pozostaje bez zmian.',
    'agente.no_existe': 'Nie znaleziono „{ruta}” w projekcie.',
    'agente.no_se_pudo_escribir':
      'Nie udało się zapisać „{ruta}”. Sprawdź, czy nie jest otwarty w innym programie i czy masz uprawnienia.',
    'agente.sesion_no_existe': 'Ta rozmowa już nie istnieje. Zacznij nową.',
    'agente.cambio_fuera':
      '„{ruta}” zmienił się gdzie indziej i nic nie nadpisano. Poproś o zmianę ponownie.',
    'agente.peticion_vacia': 'Napisz, co chcesz zmienić.',
    'agente.ocupado': 'W tym projekcie trwa już zmiana. Poczekaj na koniec lub ją zatrzymaj.',
    'agente.proyecto_grande':
      'Projekt jest za duży do skopiowania. Użyj modelu AI zamiast subskrypcji.',
    'agente.asistente_cuota':
      '{agente} informuje, że limit subskrypcji się wyczerpał. Poczekaj na odnowienie lub wybierz innego.',
    'agente.asistente_sesion':
      '{agente} wymaga logowania. Otwórz go raz w AI › Agenci, zaloguj się i wróć.',
    'agente.asistente_fallo':
      '{agente} nie dokończył. Sprawdź, czy otwiera się poprawnie w AI › Agenci, i spróbuj ponownie.',
    'git.ruta_sin_cambios': 'Ten plik nie ma już zmian: odśwież listę.',
    'git.deshacer_sin_confirmar': 'Potwierdź przed cofnięciem zmian.',
    'git.deshacer_sin_commits':
      'Nie ma jeszcze commita, do którego można wrócić: najpierw zapisz commit.',
    'git.deshacer_fallo': 'Nie udało się cofnąć zmian: {detalle}',
    'git.nada_que_recuperar': 'Nie ma cofniętych zmian do odzyskania.',
    'git.recuperar_fallo':
      'Nie udało się odzyskać cofniętych zmian (kopia nadal jest zapisana): {detalle}',
    'github.repo_invalido':
      'Wpisz repozytorium jako właściciel/nazwa lub wklej jego adres github.com.',
    'github.limite': 'GitHub prosi o chwilę przerwy. Spróbuj ponownie za kilka minut.',
    'github.repo_no_encontrado':
      'GitHub nie znajduje tego repozytorium: sprawdź nazwę i czy Twoje konto ma do niego dostęp.',
    'github.sin_permiso': 'GitHub nie pozwala na to Twojemu kontu w tym repozytorium.',
    'github.sin_respuesta':
      'GitHub nie odpowiedział. Sprawdź połączenie z internetem i spróbuj ponownie.',
    'github.demasiados_repos':
      'Obserwujesz już {maximo} repozytoriów, czyli maksimum: najpierw usuń jedno.',
    'github.respuesta_invalida': 'Napisz odpowiedź przed opublikowaniem (do 20 000 znaków).',
    'github.confirmar_respuesta': 'Potwierdź, że chcesz opublikować odpowiedź w GitHub.',
    'github.gh_no_instalado': 'GitHub CLI (gh) nie jest zainstalowany: zainstaluj go najpierw.',
    'github.sesion_en_curso': 'Logowanie do GitHub już trwa.',
    'github.sesion_fallo': 'Nie udało się dokończyć logowania do GitHub. Spróbuj ponownie.',
    'github.sesion_caducada': 'Kod wygasł, zanim go zatwierdzono. Poproś o nowy.',
    'github.sin_sesion': 'Najpierw zaloguj się do GitHub.',
    'github.cerrar_sesion_fallo': 'Nie udało się wylogować z GitHub.',
    'github.url_no_permitida': 'Otwierane są tylko adresy https://github.com.',
    'github.hilo_invalido': 'Powiadomienie GitHub jest nieprawidłowe.',
    'github.marcar_fallo': 'Nie udało się oznaczyć jako przeczytane w GitHub.',
    'github.nombre_invalido':
      'Nazwa repozytorium może zawierać tylko litery, cyfry, „.”, „-” i „_”.',
    'github.ya_tiene_remoto': 'Projekt ma już zdalne repozytorium: nie trzeba go publikować.',
    'github.dentro_de_otro_repo':
      'Folder znajduje się wewnątrz innego repozytorium git: opublikuj go z folderu głównego.',
    'github.remoto_no_vacio':
      'Repozytorium {nombre} już istnieje i nie jest puste: niczego nie wysłano. Wybierz inną nazwę.',
    'github.publicar_bloqueado':
      'Znaleziono poufne pliki lub dane ({cantidad}): niczego nie wysłano.',
    'github.demasiados_archivos':
      'Jest więcej niż {maximo} plików: sprawdź .gitignore (czy nie brakuje node_modules lub vendor?).',
    'github.sin_archivos': 'Wybierz co najmniej jeden plik do wysłania.',
    'github.archivo_no_permitido':
      'Jednego z wybranych plików nie można już wysłać: sprawdź ponownie.',
    'github.sin_identidad':
      'Git nie wie, kto podpisuje commity: ustaw swoje imię i adres e-mail w git (user.name i user.email).',
    'github.confirmar_publico':
      'Potwierdź, że każdy będzie mógł zobaczyć kod, zanim opublikujesz go jawnie.',
    'github.publicar_fallo':
      'Nie udało się opublikować w GitHub. Sprawdź połączenie i spróbuj ponownie; niczego nie wymuszono.',
    'github.publicar_en_curso': 'Publikacja już trwa.',
  },
  tipoAviso: 'Aktywność GitHub (PR, komentarze, issues i recenzje)',
  ui: {
    conexion: {
      iniciarSesion: 'Zaloguj się do GitHub',
      cerrarSesion: 'Wyloguj się',
      conectadoComo: (usuario: string) => `Zalogowano jako @${usuario}`,
      preparando: 'Przygotowywanie logowania…',
      codigoTitulo: 'Wpisz ten kod w GitHub',
      copiarYAbrir: 'Skopiuj kod i otwórz GitHub',
      codigoCopiado: 'Kod skopiowany. Wklej go na stronie GitHub.',
      codigoAyuda:
        'Zostanie otwarta strona github.com/login/device. Zaloguj się w dowolny sposób (hasło, Google, klucz dostępu lub weryfikacja dwuetapowa) i wklej kod. To okno odświeży się samo.',
      vence: (hora: string) => `Kod wygasa o ${hora}.`,
      esperando: 'Czekam na Twoją autoryzację w GitHub…',
      permisos: (lista: string) =>
        `Uprawnienia żądane przez GitHub CLI: ${lista}. Token pozostaje w systemowym magazynie poświadczeń; WolfCore Dev nigdy go nie widzi.`,
      cancelado: 'Logowanie anulowane.',
      conectado: (usuario: string) => `Gotowe: zalogowano jako @${usuario}.`,
      cerrarTitulo: 'Wylogować się z GitHub?',
      cerrarTexto:
        'GitHub CLI zapomni Twoją sesję na tym komputerze. Możesz zalogować się ponownie w dowolnej chwili.',
      sesionCerrada: 'Sesja GitHub zakończona.',
      alternativaToken:
        'Jeśli wolisz nie używać GitHub CLI, możesz zapisać token (jest przechowywany w postaci zaszyfrowanej).',
    },
    repositorio: {
      boton: 'Pokaż repozytorium',
      titulo: (nombre: string) => `Repozytorium projektu ${nombre}`,
      pestanaGrafo: 'Gałęzie i historia',
      pestanaCambios: 'Zmiany',
      actualizar: 'Odśwież',
      cargando: 'Odczytywanie repozytorium…',
      sinCommits: 'W tym repozytorium nie ma jeszcze commitów.',
      truncado: (n: number) => `Pokazano ostatnie commity: ${n}.`,
      diagrama: 'Diagram gałęzi',
      leyenda: {
        head: 'HEAD (miejsce, w którym jesteś)',
        local: 'Gałąź lokalna',
        remota: 'Gałąź zdalna',
        etiqueta: 'Tag',
        fusion: 'Scalenie',
      },
      ramasTitulo: 'Gałęzie lokalne',
      sigueA: (upstream: string) => `śledzi ${upstream}`,
      sinUpstream: 'brak gałęzi zdalnej',
      porSubir: (n: number) =>
        plural(n, 'commit do wysłania', 'commity do wysłania', 'commitów do wysłania'),
      porTraer: (n: number) =>
        plural(n, 'commit do pobrania', 'commity do pobrania', 'commitów do pobrania'),
      desaparecida: 'gałąź zdalna już nie istnieje',
      actual: 'bieżąca',
      ramasRemotasTitulo: 'Gałęzie tylko w zdalnym',
      soloRemota: 'tylko w zdalnym',
      commitDe: (autor: string, fecha: string) => `${autor} · ${fecha}`,
      sinCambios: 'Brak zmian: wszystko jest zapisane.',
      zonas: {
        conflicto: 'W konflikcie',
        preparado: 'Przygotowane do commita',
        sinPreparar: 'Nieprzygotowane',
        sinSeguir: 'Nieśledzone (nowe)',
      },
      estados: {
        A: 'dodany',
        M: 'zmieniony',
        D: 'usunięty',
        R: 'zmieniono nazwę',
        C: 'skopiowany',
        T: 'zmieniono typ',
        '?': 'nowy',
        U: 'w konflikcie',
      },
      cambiosTruncados: (n: number) => `Pokazano pierwsze pliki: ${n}.`,
      elegirArchivo: 'Wybierz plik, aby zobaczyć jego zmiany.',
      binario: 'Plik binarny: nie można go wyświetlić.',
      sensible:
        'Plik z poświadczeniami: ze względów bezpieczeństwa jego zawartość nie jest wyświetlana.',
      diffTruncado: 'Zmiana jest bardzo długa: pokazano tylko początek.',
      renombradoDesde: (origen: string) => `wcześniej: ${origen}`,
    },
    actualizar: {
      titulo: 'Aktualizuj z repozytorium',
      comprobando: 'Sprawdzanie zdalnego repozytorium…',
      alDia: (upstream: string) => `Jest już aktualnie: w ${upstream} nie ma nowych zmian.`,
      avance: (n: number, upstream: string) =>
        `W ${upstream} są ${plural(n, 'nowy commit', 'nowe commity', 'nowych commitów')}. Zostaną pobrane przez przewinięcie (fast-forward), bez ruszania Twoich plików.`,
      yMas: (n: number) => `i ${n} więcej`,
      divergida: (adelante: number, atras: number) =>
        `Twoja gałąź i gałąź zdalna mają różne commity (${adelante} Twoich i ${atras} zdalnych). Bez scalenia nie można posunąć się naprzód: rozwiąż to w git. Niczego nie zmieniono.`,
      cambiosLocales: (n: number) =>
        `Masz ${plural(n, 'plik', 'pliki', 'plików')} z niezapisanymi zmianami. Zapisz je (commit) lub odrzuć przed pobraniem zmian. Niczego nie zmieniono.`,
      sinUpstream: 'Ta gałąź nie śledzi żadnej gałęzi zdalnej: nie ma skąd pobrać zmian.',
      sinRama: 'Repozytorium jest na luźnym commicie (bez gałęzi): nie ma czego pobierać.',
      traer: (n: number) => `Pobierz ${plural(n, 'commit', 'commity', 'commitów')}`,
      nota: 'Niczego nie wymusza się nigdy: przewinięcie następuje tylko wtedy, gdy nie ma konfliktów.',
    },
    publicar: {
      sugerencia: 'Ten projekt nie jest jeszcze w GitHub.',
      boton: 'Opublikuj w GitHub',
      titulo: 'Opublikuj w GitHub',
      intro:
        'Utwórz repozytorium w GitHub z tego projektu. Przed wysłaniem czegokolwiek sprawdzane jest, czy nie ma haseł, kluczy ani innych poufnych danych.',
      conectarPrimero: 'Aby opublikować, najpierw połącz swoje konto GitHub.',
      nombre: 'Nazwa repozytorium',
      nombreAyuda: 'Litery, cyfry, „.”, „-” i „_”.',
      visibilidad: 'Widoczność',
      privado: 'Prywatne (zalecane)',
      privadoAyuda: 'Zobaczą je tylko Ty i osoby, które zaprosisz.',
      publico: 'Publiczne',
      publicoAyuda: 'Każdy w internecie będzie mógł zobaczyć kod.',
      publicoTitulo: 'Opublikować kod jawnie?',
      publicoTexto:
        'Każdy w internecie będzie mógł zobaczyć, pobrać i skopiować cały wysłany kod. Sprawdź, czy nie ma w nim prywatnych danych. Czy na pewno ma być publiczne?',
      publicoSi: 'Tak, upublicznij',
      publicoNo: 'Zachowaj jako prywatne',
      revisando: 'Sprawdzanie projektu…',
      revisar: 'Sprawdź ponownie',
      archivosTitulo: 'Pliki, które zostaną wysłane',
      elegidos: (n: number, total: number) => `Wybrano ${n} z ${total}`,
      elegirTodo: 'Zaznacz wszystko',
      quitarTodo: 'Odznacz wszystko',
      conHistorial:
        'Projekt ma już historię: jego commity zostaną wysłane w niezmienionej postaci. Aby usunąć plik z historii, zrób to w git przed publikacją.',
      hallazgosTitulo: 'Znaleziono poufne dane: nie można opublikować',
      hallazgosTexto: 'Odznacz te pliki (lub usuń je z projektu) i sprawdź ponownie:',
      hallazgosHistorial:
        'Te pliki były w historii git: nawet jeśli już ich nie ma, zostałyby wysłane. Wyczyść historię przed publikacją.',
      omitidosTitulo: 'Pozostawione niezaznaczone ze względów bezpieczeństwa',
      omitidosTexto:
        'Te pliki wyglądają na zawierające poufne dane i nie zostaną wysłane. Przed zaznaczeniem sprawdź ich zawartość.',
      motivos: {
        archivo_sensible: 'plik z poświadczeniami lub kluczami',
        clave_privada: 'klucz prywatny',
        token: 'możliwy token lub klucz',
        volcado_sql: 'zrzut bazy danych',
        respaldo: 'kopia zapasowa',
        historial: 'był w historii git',
      },
      detectores: {
        privada: 'klucz prywatny',
        github: 'token GitHub',
        aws: 'klucz AWS',
        slack: 'token Slack',
        stripe: 'klucz Stripe',
        anthropic: 'klucz Anthropic',
        openai: 'klucz OpenAI',
        google: 'klucz Google',
        gitlab: 'token GitLab',
        npm: 'token npm',
        huggingface: 'token Hugging Face',
        telegram: 'token Telegram',
        asignacion: 'tajna wartość',
        url: 'użytkownik i hasło w adresie',
      } as Record<string, string>,
      linea: (n: number) => `wiersz ${n}`,
      gitignoreTitulo: 'Proponowany .gitignore',
      gitignoreAyuda:
        'Projekt nie ma pliku .gitignore. To jest propozycja, którą można edytować. Sekrety, klucze, zależności (node_modules, vendor) i kopie zapasowe są zawsze wykluczone.',
      bloqueos: {
        tiene_remoto: 'Ten projekt ma już zdalne repozytorium.',
        dentro_de_otro_repo:
          'Folder znajduje się wewnątrz innego repozytorium git: opublikuj go z folderu głównego.',
        cambios_locales: 'Są niezapisane zmiany: zrób commit przed publikacją.',
        demasiados: (maximo: number) =>
          `Jest więcej niż ${maximo} plików: sprawdź .gitignore (czy nie brakuje node_modules lub vendor?).`,
      },
      siguiente: 'Dalej',
      volver: 'Wstecz',
      confirmarTitulo: 'Potwierdź publikację',
      resumenRepo: (nombre: string, visibilidad: string) =>
        `Repozytorium: ${nombre} (${visibilidad})`,
      resumenArchivos: (n: number) => `Zostaną wysłane pliki (${n}):`,
      resumenPush: (rama: string) =>
        `Zostanie wykonany zwykły push gałęzi ${rama}. Niczego nie wymusza się nigdy.`,
      visibilidades: { privado: 'prywatne', publico: 'publiczne' },
      publicarAhora: 'Opublikuj teraz',
      pasos: {
        revisar: 'Sprawdzanie plików…',
        preparar: 'Przygotowywanie pierwszego commita…',
        crear: 'Tworzenie repozytorium w GitHub…',
        subir: 'Wysyłanie plików…',
      },
      hecho: 'Opublikowano w GitHub',
      hechoTexto: (url: string) => `Projekt jest już dostępny pod adresem ${url}.`,
      abrir: 'Otwórz w GitHub',
    },
    avisos: {
      titulo: 'Powiadomienia GitHub',
      texto:
        'Pokazuje w Centrum powiadomień nowości dotyczące Twoich pull requestów, komentarzy, issues i recenzji. Tylko do odczytu: co kilka minut odpytuje GitHub w ramach Twojej sesji GitHub CLI. Domyślnie wyłączone.',
      activar: 'Otrzymuj powiadomienia GitHub',
      ultima: (hora: string) => `Ostatnie sprawdzenie: ${hora}.`,
      cada: (n: number) => `Sprawdzanie co ${plural(n, 'minutę', 'minuty', 'minut')}.`,
      sinSesion:
        'Zaloguj się do GitHub (Projekty › Dodaj projekt › GitHub), aby otrzymywać powiadomienia.',
      fallo: 'Nie udało się odpytać GitHub; spróbuję ponownie później.',
      abrir: 'Otwórz w GitHub',
      marcarLeido: 'Oznacz jako przeczytane w GitHub',
      marcado: 'Oznaczono jako przeczytane w GitHub.',
    },
  },
};

import { r21Pl } from '../r21/pl';
import type { TextosQa022 } from './es';

/** Ronda de QA 0.2.2 (pl). Misma forma que `es.ts`. */
export const qa022Pl: TextosQa022 = {
  soltar: {
    enHerramienta: 'Upuść, aby użyć w „{nombre}”',
    noAdmite: '„{nombre}” nie przyjmuje upuszczonych plików. Wybierz plik przyciskiem narzędzia.',
  },
  vozATexto: {
    cargando: 'Sprawdzanie zainstalowanego programu i modeli…',
    falloEstado: 'Nie udało się sprawdzić, co jest zainstalowane.',
  },
  listaComas: {
    escaparSinComillas: 'Działa tylko, gdy wynik ma cudzysłowy. Wybierz je na liście cudzysłowów.',
  },
  palabrasClave: {
    editorPdf:
      'polacz połącz scal podziel rozdziel obroc obróć podpisz podpis adnotacja zaznacz strony',
    conversor: 'konwertuj przekształć eksportuj połącz podziel obróć word excel dokument arkusz',
    captura: 'nagraj nagrywanie ekran wideo przechwyc zrzut przytnij',
    cripto: 'szyfruj koduj dekoduj skrot hash identyfikator token',
    infoArchivo: 'suma kontrolna sprawdz rozmiar typ wlasciwosci hash',
    contrasenas: 'generuj haslo bezpieczne sila losowe',
    miRed: 'siec predkosc urzadzenia komputery polaczenie router',
    puertos: 'port zajety proces zakoncz zamknij zabij nasluchuje',
    imagenes:
      'obraz zdjecie zmien rozmiar skaluj kompresuj zmniejsz konwertuj ikona favicon wektoryzuj popraw',
    comprimir: 'kompresuj spakuj zmniejsz optymalizuj',
    descomprimir: 'rozpakuj wypakuj wyodrebnij otworz archiwum',
    vozATexto: 'transkrybuj transkrypcja dyktuj audio nagranie napisy',
    textoAVoz: 'czytaj na glos lektor mow glos audio',
    imagenATexto: 'rozpoznaj tekst skanuj wyodrebnij czytaj zdjecie dokument',
    buscar: 'szukaj znajdz zamien tekst pliki',
    diff: 'porownaj roznice zmiany wersje',
    qr: 'kod generuj link skanuj telefon',
    entorno: 'zmienne srodowiskowe sciezka zainstalowane wersje',
    limpiezaDisco: 'zwolnij miejsce usun tymczasowe smieci cache',
    usoDisco: 'miejsce zajete duze foldery',
    tiempo: 'data godzina znacznik czasu konwertuj strefa czasowa',
    agenda: 'kalendarz wydarzenia przypomnienie spotkanie zadania',
    terminalRemota: 'serwer polacz zdalny konsola',
    compartir: 'udostepnij wyslij publiczny link przeslij pliki',
    editor: 'edytuj otworz plik tekst kod',
    grabadorTerminal: r21Pl.terminal.claves,
    grabadorVoz: r21Pl.voz.claves,
  },
  servicios: {
    integrado: 'wbudowany w WolfCore Dev',
    nadaEncendido: 'Żadna usługa ani tunel nie są uruchomione.',
  },
  fortaleza: {
    porQue: 'Dlaczego',
    comoMejorar: 'Jak je wzmocnić',
    tiempo: 'Szacowany czas złamania, jeśli wycieknie baza danych z tym hasłem: {tiempo}.',
    menosDeUnSegundo: 'mniej niż sekunda',
    siglos: 'stulecia',
  },
  analizadorUrl: {
    dominioReal: 'Prawdziwa domena',
    avisoImitacion:
      'Uwaga: prawdziwa domena to {dominio}, ale wygląda na podszywanie się pod {marca}.',
    motivos: {
      marcaEnSubdominio: 'Nazwa marki jest na początku, jako subdomena innej domeny.',
      cifrasPorLetras: 'Używa cyfr zamiast liter (1 zamiast l, 0 zamiast o…).',
      marcaEnOtroDominio: 'Domena łączy markę z innymi słowami i nie jest oficjalna.',
    },
    avisoTld:
      'Domena kończy się na .{tld} – to końcówka często używana w zwodniczych linkach. Sprawdź, czy to na pewno właściwa strona.',
  },
  descomprimir: {
    archivos: {
      one: '{n} plik',
      few: '{n} pliki',
      many: '{n} plików',
      other: '{n} pliku',
    },
    carpetas: {
      one: '{n} folder',
      few: '{n} foldery',
      many: '{n} folderów',
      other: '{n} folderu',
    },
    resumen: '{archivos} i {carpetas}',
    cancelado: 'Anulowano. To, co już rozpakowano, zostało w {ruta} ({archivos}, {bytes}).',
    listo: 'Rozpakowano do {ruta}: {archivos} ({bytes}).',
  },
  inicio: {
    ningunServicio: 'Brak zainstalowanych usług · Zainstaluj',
  },
  areaJuego: {
    cargarEjemplo: 'Wczytaj przykład',
    elijaUno: 'Wybierz…',
    instaleRuntime: 'Zainstaluj {lenguaje} w Usługi › Wersje, aby móc uruchamiać.',
  },
  websocket: {
    noConecta:
      'Nie udało się połączyć. Sprawdź adres, port i czy serwer jest uruchomiony (kod {codigo}).',
    perdida:
      'Połączenie zostało przerwane bez poprawnego zamknięcia. Sprawdź, czy serwer nadal działa (kod {codigo}).',
  },
  cripto: {
    ayudaHash:
      'Hash to odcisk tekstu: dla tego samego tekstu zawsze taki sam i nie da się z niego odzyskać tekstu. Służy do sprawdzenia, czy plik lub wartość się nie zmieniły.',
    ayudaBcrypt:
      'bcrypt to hash do przechowywania haseł: celowo wolny i za każdym razem inny. Koszt określa, jak długo trwa (zwykle 10–12).',
    ayudaCodificar:
      'Base64 i kodowanie URL zmieniają zapis tekstu, ale go nie chronią: każdy może je odwrócić.',
    ayudaGenerar:
      'Unikalne identyfikatory (UUID) do baz danych i testów oraz szybkie losowe hasło.',
    ayudaJwt:
      'JWT to podpisana przepustka używana przez wiele API. Tutaj odczytuje się jej treść; podpis nie jest sprawdzany.',
    masContrasenas: 'Chcesz zmierzyć siłę hasła lub mieć więcej opcji?',
    abrirContrasenas: 'Otwórz Hasła',
  },
  ocr: {
    sinImagen: 'Najpierw wybierz, wklej lub upuść obraz.',
    sinIdiomaElegido: 'Zaznacz co najmniej jeden język do odczytu.',
    masIdiomas: 'Więcej języków…',
  },
  idioma: {
    parcialDetalle:
      'Przetłumaczono ok. {porcentaje}; brakujące teksty są wyświetlane po angielsku.',
  },
  versiones: {
    finProximo: 'Koniec wsparcia {cuando}',
    noRecomendada:
      'Ta seria wkrótce przestanie otrzymywać poprawki bezpieczeństwa: niezalecana do nowych projektów.',
  },
  agentes: {
    detalles: 'Szczegóły',
    programa: 'Program',
    configuracion: 'Plik konfiguracji',
  },
  diff: {
    marcadorOriginal: 'Wklej tutaj tekst oryginalny…',
    marcadorModificado: 'Wklej tutaj zmienioną wersję…',
  },
  clienteHttp: {
    escribaUrl: 'Wpisz adres URL, aby wysłać żądanie.',
  },
};

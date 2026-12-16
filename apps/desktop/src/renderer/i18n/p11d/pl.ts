import type { TextosP11d } from './es';

/** P11 (pl). Misma forma que `es.ts`. */
export const p11dPl: TextosP11d = {
  git: {
    pestana: 'Nowości',
    boton: (n: number): string => `Nowości (${n})`,
    botonAyuda:
      'Nowe commity w zdalnym repozytorium oraz, po połączeniu z GitHubem, nowe zgłoszenia, pull requesty i komentarze.',
    descripcion:
      'Co nowego w zdalnym repozytorium tego projektu. W Twoim folderze nic się nie zmieni, dopóki nie klikniesz „Pobierz zmiany”.',
    commitsTitulo: (rama: string): string => `Nowe commity w ${rama}`,
    commitsNinguno: 'W zdalnym repozytorium nie ma nowych commitów.',
    sinRevisar:
      'Zdalne repozytorium tego projektu nie było jeszcze sprawdzane. Kliknij „Odśwież”, aby sprawdzić teraz.',
    sinRemoto: 'Ta gałąź nie śledzi żadnej gałęzi zdalnej: nie ma czego pobierać.',
    errorRemoto:
      'Nie udało się sprawdzić zdalnego repozytorium. Sprawdź połączenie i dostęp Gita do repozytorium (spróbuj „git fetch” w Terminalu), a potem kliknij „Odśwież”.',
    yMas: (n: number): string => `…i jeszcze ${n}.`,
    traer: 'Pobierz zmiany',
    consultado: (fecha: string): string => `Sprawdzono: ${fecha}`,
    actualizar: 'Odśwież',
    githubTitulo: 'Na GitHubie',
    githubNinguna: 'Nie ma nowych zgłoszeń, pull requestów ani komentarzy.',
    githubSinSesion:
      'Połącz konto GitHub, aby widzieć tutaj nowe zgłoszenia, pull requesty i komentarze tego repozytorium.',
    githubError:
      'Nie udało się sprawdzić GitHuba. Sprawdź połączenie i dostęp konta do tego repozytorium, a potem kliknij „Odśwież”.',
    githubLimite:
      'GitHub poprosił o odczekanie przed kolejnym sprawdzeniem. Widać ostatnie znane dane; spróbuj ponownie później.',
    githubNota:
      'Tylko odczyt: „Oznacz jako przeczytane” zapisuje się na tym komputerze, nie na GitHubie.',
    tipoIssue: 'Zgłoszenie',
    tipoPr: 'Pull request',
    tipoComentario: 'Komentarz',
    abrir: 'Otwórz',
    marcarLeido: 'Oznacz jako przeczytane',
    marcarTodo: 'Oznacz wszystko jako przeczytane',
    nuevo: 'Nowe',
    errorAccion: 'Nie udało się wykonać działania',
    ajustesIndice: 'Historia, Git i e-mail',
  },
  remoto: {
    canalEtiqueta: 'Kanał zdalnego sterowania',
    telegramResumen:
      'Bezpłatnie. Potrzebne są konto Telegram i bot utworzony przez @BotFather (około dwóch minut). Służy do odbierania powiadomień i wydawania poleceń z czatu.',
    whatsappResumen:
      'Tylko powiadomienia. Używa oficjalnego API Mety (WhatsApp Cloud API): potrzebne jest konto dewelopera Meta, a Meta pobiera opłatę za każde dostarczone powiadomienie.',
    necesitaTitulo: 'Co jest potrzebne',
    necesita1:
      'Konto dewelopera Meta i aplikacja z produktem WhatsApp. Ich utworzenie jest bezpłatne.',
    necesita2:
      'Numer firmowy. Meta udostępnia bezpłatny numer testowy, który pisze tylko na numery przez Ciebie dozwolone (najwyżej pięć). Do stałego użytku zarejestruj własny numer, nieużywany w aplikacji WhatsApp.',
    necesita3: 'Stały token dostępu i szablon wiadomości zatwierdzony przez Metę.',
    cuestaTitulo: 'Ile to kosztuje',
    cuesta1:
      'Meta pobiera opłatę za każdą dostarczoną wiadomość zależnie od kraju numeru odbiorcy. Sprawdź aktualny cennik przed włączeniem powiadomień.',
    cuesta2:
      'WolfCore Dev nic nie pobiera i nie korzysta z pośredników: wiadomości idą z Twojego komputera do Mety. Aby nie wydawać za dużo, wysyłanych jest najwyżej dziesięć powiadomień na godzinę.',
    verTarifas: 'Zobacz cennik Mety',
    soloAvisos:
      'Przez WhatsApp wysyłane są tylko powiadomienia. Odbieranie poleceń wymagałoby wystawienia serwera w Internecie; do wydawania poleceń z telefonu użyj Telegrama. Nie są używane programy automatyzujące WhatsApp Web: Meta blokuje takie numery.',
    asistenteTitulo: 'Konfiguracja powiadomień WhatsApp',
    p1Titulo: 'Utwórz aplikację w Mecie i skopiuj jej identyfikatory',
    p1Texto:
      'W Meta for Developers utwórz aplikację i dodaj produkt WhatsApp. W sekcji „Konfiguracja API” zobaczysz identyfikator numeru telefonu oraz identyfikator konta WhatsApp Business: skopiuj je tutaj (same cyfry; to nie jest numer telefonu).',
    abrirMeta: 'Otwórz Meta for Developers',
    idNumero: 'Identyfikator numeru telefonu',
    idCuenta: 'Identyfikator konta WhatsApp Business',
    p2Titulo: 'Wklej token dostępu',
    p2Texto:
      'Tymczasowy token z panelu wygasa po kilku godzinach. Do stałych powiadomień utwórz użytkownika systemowego w ustawieniach firmy i wygeneruj stały token z uprawnieniami whatsapp_business_messaging i whatsapp_business_management.',
    token: 'Token dostępu',
    tokenGuardado: (final: string): string =>
      `Token zapisany (kończy się na ${final}). Jest przechowywany w postaci zaszyfrowanej na tym komputerze.`,
    guardarComprobar: 'Zapisz i sprawdź',
    numeroVerificado: (telefono: string, nombre: string): string =>
      `Meta go rozpoznaje: ${telefono} · ${nombre}`,
    borrarToken: 'Usuń token',
    borrarTokenTexto:
      'Usunąć token WhatsApp z tego komputera? Powiadomienia WhatsApp zostaną wyłączone.',
    p3Titulo: 'Podaj swój numer WhatsApp',
    p3Texto:
      'To numer, na który będą przychodzić powiadomienia, z kodem kraju (na przykład 57 300 123 4567). Jeśli używasz numeru testowego Mety, najpierw dodaj swój numer do listy odbiorców w panelu API.',
    destino: 'Numer odbierający powiadomienia',
    p4Titulo: 'Wyślij wiadomość testową',
    p4Texto:
      'Wysyłany jest szablon „hello_world”, który Meta tworzy z każdym kontem. Jeśli dotrze, token, identyfikatory i Twój numer są poprawne.',
    probar: 'Wyślij wiadomość testową',
    probarTitulo: 'Wysłać wiadomość testową?',
    probarTexto: (numero: string): string =>
      `Na numer ${numero} zostanie wysłana prawdziwa wiadomość WhatsApp. Meta może pobrać za nią opłatę według cennika.`,
    enviado: 'Wiadomość wysłana. Sprawdź WhatsApp.',
    p5Titulo: 'Utwórz szablon powiadomień',
    p5Texto:
      'Meta pozwala na powiadomienia tylko z zatwierdzonych szablonów (wiadomości swobodne działają tylko przez 24 godziny po Twojej wiadomości na ten numer). Utwórz ten szablon w Menedżerze WhatsApp › Szablony wiadomości, w kategorii „Użytkowe”. Weryfikacja trwa zwykle kilka minut, najwyżej dzień.',
    plantillaNombre: 'Nazwa szablonu',
    plantillaIdioma: 'Kod języka (es, pl, en_US…)',
    plantillaCuerpoTitulo: 'Treść szablonu (skopiuj bez zmian)',
    plantillaCuerpo:
      'Powiadomienie WolfCore Dev: {{1}}. Szczegóły: {{2}}. Wysłano z Twojego komputera.',
    plantillaEjemplos:
      'Przykładowe wartości zmiennych: {{1}} „Usługa zatrzymana” i {{2}} „Nginx się zatrzymał”.',
    comprobarPlantilla: 'Zapisz i sprawdź szablon',
    probarPlantilla: 'Przetestuj z tym szablonem',
    estadoAprobada: 'Zatwierdzony przez Metę.',
    estadoPendiente: 'W trakcie weryfikacji: sprawdź ponownie za kilka minut.',
    estadoRechazada:
      'Meta go odrzuciła lub wstrzymała: sprawdź powód w Menedżerze WhatsApp, popraw i sprawdź ponownie.',
    estadoOtroIdioma:
      'Szablon istnieje, ale z innym kodem języka: wpisz tutaj ten sam, który wybrano przy tworzeniu.',
    estadoNoExiste:
      'Na tym koncie nie ma szablonu o tej nazwie: utwórz go z dokładnie taką nazwą i sprawdź ponownie.',
    ejemploTitulo: 'Wiadomość testowa',
    ejemploCuerpo: 'Jeśli to czytasz, powiadomienia WhatsApp działają',
    p6Titulo: 'Włącz powiadomienia i wybierz, które',
    p6Texto:
      'Każde zaznaczone powiadomienie jest wysyłane Twoim szablonem: najwyżej jedno na minutę z tego samego źródła i dziesięć na godzinę.',
    activar: 'Wysyłaj powiadomienia przez WhatsApp',
    ultimoBien: (fecha: string): string => `Ostatnia wysyłka: ${fecha}. Meta ją przyjęła.`,
    ultimoMal: (fecha: string, motivo: string): string =>
      `Ostatnia wysyłka: ${fecha}. Niepowodzenie: ${motivo}`,
    omitidos: (n: number): string =>
      `Nie wysłano powiadomień z powodu limitu częstotliwości: ${n}.`,
    desvincular: 'Usuń WhatsApp',
    desvincularTexto:
      'Usunąć token i całą konfigurację WhatsApp z tego komputera? W Mecie nic się nie zmieni.',
  },
  ia: {
    avisoGratis:
      'Darmowe plany mają limity, które często się zmieniają, a niektórzy dostawcy wykorzystują przesyłane treści do ulepszania swoich modeli. Nie wysyłaj przez darmowy plan kluczy, danych osobowych ani prywatnego kodu. Zawsze używaj własnego klucza: usługi rozdające cudze klucze nie są godne zaufania i nie są tu oferowane.',
    entrena: 'Darmowy plan może wykorzystywać przesyłane treści do ulepszania modeli.',
    freeTexto:
      'Program o otwartym kodzie (FreeLLMAPI) instalowany na Twoim komputerze; łączy pod jednym adresem darmowe plany kilku dostawców. Dodajesz własne klucze; nie używa cudzych. Jako klucz wklej ujednolicony klucz pokazany przez program.',
    freeAviso:
      'Przeznaczony do prywatnych testów: każdy dostawca zachowuje swoje limity i warunki wykorzystania danych. Aby odpowiadał, musi działać na Twoim komputerze.',
    freeRepositorio: 'Zobacz repozytorium i sposób instalacji',
    enSuEquipo: 'Na Twoim komputerze',
  },
  codigos: {
    'whatsapp.argumento_invalido': 'Nieprawidłowa wartość: {campo}. Sprawdź ją i spróbuj ponownie.',
    'whatsapp.token_invalido':
      'Ten tekst nie wygląda na token dostępu Mety. Skopiuj go w całości z panelu aplikacji, bez spacji.',
    'whatsapp.token_rechazado':
      'Meta odrzuciła token: wygasł lub został unieważniony. Wygeneruj nowy (najlepiej stały, użytkownika systemowego) i wklej go w kroku 2.',
    'whatsapp.sin_permiso':
      'Token nie ma uprawnień do tego numeru. Nadaj mu uprawnienia whatsapp_business_messaging i whatsapp_business_management oraz przypisz konto WhatsApp do użytkownika systemowego.',
    'whatsapp.destino_no_permitido':
      'Meta nie pozwala pisać na ten numer. Przy numerze testowym najpierw dodaj go do listy odbiorców w panelu API.',
    'whatsapp.plantilla':
      'Meta nie przyjmuje szablonu: nie istnieje z tą nazwą i językiem, nie jest zatwierdzony albo zmienne się nie zgadzają. Sprawdź go w kroku 5.',
    'whatsapp.limite':
      'Meta na razie ograniczyła wysyłkę. Odczekaj kilka minut przed ponowną próbą.',
    'whatsapp.no_entregable':
      'Nie udało się dostarczyć wiadomości. Sprawdź, czy numer ma WhatsApp i zawiera kod kraju.',
    'whatsapp.pago':
      'Meta wymaga ważnej metody płatności na koncie WhatsApp Business. Dodaj ją w ustawieniach firmy.',
    'whatsapp.dato_rechazado':
      'Meta odrzuciła jedną z wartości. Sprawdź identyfikatory z kroku 1 i numer docelowy.',
    'whatsapp.fallo': 'Meta odpowiedziała błędem (kod {estado}). Spróbuj ponownie później.',
    'whatsapp.sin_red':
      'Nie udało się połączyć z Metą. Sprawdź połączenie z Internetem i spróbuj ponownie.',
    'whatsapp.sin_confirmar': 'Potwierdź działanie w oknie dialogowym, zanim przejdziesz dalej.',
    'whatsapp.incompleto':
      'Konfiguracja jest niepełna: dokończ wcześniejsze kroki kreatora (identyfikator, token i numer docelowy).',
  },
};

import type { TextosR20 } from './es';

export const r20Pl: TextosR20 = {
  pin: {
    recTitulo: 'Kod odzyskiwania',
    recTexto:
      'Przechowuj go poza tym komputerem: na papierze lub w menedżerze haseł. Jest pokazywany tylko raz i pozwala utworzyć nowy PIN, jeśli zapomnisz obecnego.',
    recGuardado: 'Mam go zapisany',
    recHay: 'Masz zapisany kod odzyskiwania.',
    recFalta: 'Nie masz jeszcze kodu odzyskiwania.',
    recCrear: 'Utwórz nowy kod',
    recCrearTexto: 'Poprzedni kod przestanie działać. Wpisz obecny PIN.',
    olvidoAyuda:
      'Reset jest możliwy tylko na tym komputerze i po potwierdzeniu, że to Ty. Twoje czaty dostaną powiadomienie.',
    como: 'Jak potwierdzić, że to Ty',
    porCodigo: 'Kod odzyskiwania',
    porCorreo: 'Kod e-mailem',
    porEspera: 'Czekanie 24 godziny',
    esperaTexto:
      'Jeśli nie masz ani kodu, ani e-maila, poproś o 24 godziny oczekiwania. Czaty dostaną powiadomienie i można je tam anulować poleceniem /cancelar_espera, gdyby poprosił o nie ktoś inny. Po tym czasie utworzysz nowy PIN; działania zdalne zostaną wyłączone.',
    esperaPedir: 'Rozpocznij oczekiwanie',
    esperaCancelar: 'Anuluj oczekiwanie',
    esperaHasta: 'Nowy PIN będzie można utworzyć od {fecha}.',
    esperaLista: 'Oczekiwanie się skończyło: możesz już utworzyć nowy PIN.',
    correoPin: 'Wpisz obecny PIN, aby powiązać e-mail.',
    correoCuales:
      'Kod może trafić na dowolny adres, także Outlook lub Hotmail. Do wysyłania nadaje się Gmail z hasłem aplikacji; Microsoft nie pozwala już wysyłać z hasłem przez Outlook ani Hotmail.',
    quitarCorreoTexto:
      'Jeśli zapomnisz PIN-u, zresetujesz go tylko kodem odzyskiwania albo po 24 godzinach oczekiwania.',
    sinProveedorGuia:
      'Aby wysłać Ci kod, aplikacja potrzebuje konta, które wysyła e-maile. Najprościej użyć Gmaila: konfiguracja zajmuje minutę. Kod może trafić na dowolny adres, także Outlook lub Hotmail.',
    configurarGmail: 'Skonfiguruj z Gmailem',
  },
  gmail: {
    titulo: 'Jak wysyłać przez Gmaila',
    paso1: 'Włącz weryfikację dwuetapową na koncie Google, jeśli jeszcze jej nie masz.',
    paso2:
      'Utwórz hasło do aplikacji (16 liter). To nie jest hasło do konta i możesz je w każdej chwili usunąć.',
    paso3:
      'Wpisz poniżej swój adres Gmail jako użytkownika i wklej to hasło do aplikacji. Nadawca uzupełni się sam.',
    boton: 'Utwórz hasło do aplikacji',
  },
  comandos: {
    proyectos: 'Twoje projekty i czy są włączone',
    cancelar_espera: 'Przerywa 24-godzinne oczekiwanie na reset PIN-u',
    git: 'Gałąź, niezatwierdzone zmiany i ostatnie commity',
    captura: 'Zdjęcie ekranu tego komputera',
    tunel: 'Otwarcie lub zamknięcie publicznego linku projektu',
    compartidas: 'Te polecenia, uprawnienia i PIN obowiązują też w WhatsApp.',
  },
  wa: {
    resumen:
      'Otrzymuj powiadomienia i rozmawiaj z komputerem przez WhatsApp. Są dwie drogi: WAHA, łączona kodem QR, i oficjalna od Meta.',
    titulo: 'Rozmowa przez WhatsApp',
    texto:
      'Pytaj o to samo co w Telegramie: stan usług, projekty, zrzuty ekranu, publiczne linki, zmiany w Git i pytania do Zen-Pas, także notatkami głosowymi. Obowiązuje ten sam PIN i te same uprawnienia.',
    permisos: 'Uprawnienia i PIN',
    via: 'Sposób połączenia',
    viaWaha: 'Kod QR (WAHA)',
    viaMeta: 'Oficjalny od Meta',
    wahaTexto:
      'Za darmo i bez konta Meta. WAHA ma otwarty kod, działa w kontenerze Docker lub Podman na tym komputerze i łączy się jak WhatsApp Web.',
    wahaRiesgo:
      'WAHA nie jest oficjalnym kanałem Meta: WhatsApp może zablokować numer. Dzięki zabezpieczeniom aplikacji ryzyko jest niskie: odpowiada tylko na Twój numer, nigdy nie pisze pierwsza ani do innych osób, nie wysyła masowych wiadomości i odpowiada w ludzkim tempie (oznacza jako przeczytane, pokazuje „pisze…” i rozkłada odpowiedzi w czasie). Najbezpieczniej jest połączyć drugi numer.',
    metaTexto:
      'Nie naraża Twojego numeru. Wymaga kroków 1 i 2 asystenta powiadomień poniżej oraz App Secret. Meta pozwala odpowiadać tylko przez 24 godziny od Twojej ostatniej wiadomości.',
    telefono: 'Twój numer WhatsApp',
    telefonoAyuda:
      'Z kodem kraju (na przykład 57 300 123 4567). Aplikacja odpowiada tylko na ten numer.',
    motor: 'Kontener przez',
    tunel: 'Publiczny link przez',
    encender: 'Włącz',
    apagar: 'Wyłącz',
    encenderTitulo: 'Włączyć rozmowę przez WhatsApp?',
    encenderBaja:
      'WAHA zostanie pobrany (około {mb} MB, tylko za pierwszym razem) i uruchomiony na tym komputerze.',
    encenderWaha: 'WAHA zostanie uruchomiony na tym komputerze.',
    encenderMeta:
      'Zostanie otwarty publiczny link, który przyjmuje tylko wiadomości podpisane przez Meta.',
    fases: {
      apagado: 'Wyłączona',
      descargando: 'Pobieranie WAHA…',
      arrancando: 'Uruchamianie…',
      qr: 'Oczekiwanie na zeskanowanie kodu',
      telefono: 'Potwierdź połączenie na telefonie',
      conectado: 'Połączona',
      tunel: 'Otwieranie linku…',
      registrando: 'Wysyłanie adresu do Meta…',
      error: 'Nie udało się połączyć',
    },
    qrTexto:
      'W telefonie otwórz WhatsApp › Połączone urządzenia › Połącz urządzenie i zeskanuj ten kod. Zmienia się co kilka sekund.',
    qrAlt: 'Kod QR do połączenia WhatsApp',
    otroQr: 'Wygeneruj inny kod',
    vinculadoOtro: 'Połączono: +{numero}. Napisz do niego /ayuda ze swojego WhatsApp.',
    vinculadoPropio: 'Połączono Twój własny numer: napisz /ayuda w czacie z samym sobą.',
    listoMeta: 'Napisz /ayuda na numer swojego konta Meta.',
    secreto: 'App Secret od Meta',
    secretoAyuda:
      'W aplikacji Meta: Ustawienia › Podstawowe › App Secret (klucz tajny). Służy do sprawdzania, czy każda wiadomość pochodzi od Meta. Jest zapisywany w postaci zaszyfrowanej.',
    secretoHay: 'App Secret zapisany.',
    webhookTexto:
      'Tylko za pierwszym razem: w Meta otwórz WhatsApp › Konfiguracja, wklej te dwie wartości, kliknij „Zweryfikuj i zapisz” i włącz pole „messages”.',
    url: 'Adres URL wywołania zwrotnego',
    verificacion: 'Token weryfikacyjny',
    webhookBien: 'Meta już dostarcza wiadomości.',
    avisos: 'Wysyłaj na ten czat także powiadomienia aplikacji',
    desvincular: 'Odłącz',
    desvincularTitulo: 'Odłączyć WhatsApp?',
    desvincularTexto:
      'Sesja zostanie zamknięta, a zapisane dane tej rozmowy usunięte z tego komputera.',
  },
  salir: {
    detalle: 'Jeśli zostawisz je włączone, projekty będą działać przy zamkniętej aplikacji.',
  },
  aislado: {
    titulo: 'Środowisko izolowane',
    texto:
      'Otwiera konsolę w jednorazowym kontenerze: widzi folder projektu tylko do odczytu, nie ma połączenia i znika po wyjściu. Wklej to polecenie w terminalu.',
    nota: 'Izoluje słabiej niż maszyna wirtualna, bo współdzieli jądro systemu. Do programów, którym nie ufasz, użyj Narzędzia › Maszyny wirtualne.',
    requiere: 'Wymaga Dockera lub Podmana.',
  },
  codigos: {
    'telegram.prueba_requerida':
      'Aby utworzyć nowy PIN, potrzebny jest kod odzyskiwania, kod z e-maila albo koniec 24-godzinnego oczekiwania.',
    'telegram.recuperacion_incorrecta':
      'Kod odzyskiwania jest nieprawidłowy. Sprawdź każdą literę i cyfrę.',
    'whatsapp.waha_fallo':
      'WAHA nie odpowiedział lub nie udało się połączyć. Sprawdź, czy Docker lub Podman działa, i kliknij „Włącz”.',
    'whatsapp.waha_puerto':
      'Brak wolnego portu dla WAHA. Zamknij jakiś program i spróbuj ponownie.',
    'whatsapp.secreto_invalido':
      'App Secret jest nieprawidłowy: to 32 znaki, cyfry i litery od a do f.',
    'whatsapp.webhook_rechazado':
      'Meta nie przyjęła adresu. Sprawdź App Secret i uprawnienia tokenu, a potem włącz ponownie.',
  },
};

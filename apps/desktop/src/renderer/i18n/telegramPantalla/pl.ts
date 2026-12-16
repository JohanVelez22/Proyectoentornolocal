import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en pl. Misma forma que `es.ts`. */
export const telegramPantallaPl: TextosTelegramPantalla = {
  descripcion:
    'Twój bot Telegram: połączenie, rozmowa, model, który odpowiada, zdarzenia, dozwolone polecenia i PIN bezpieczeństwa.',
  etiquetaPestanas: 'Sekcje Telegrama',
  pestanas: {
    conexion: 'Połączenie',
    conversacion: 'Rozmowa',
    modelo: 'Model',
    eventos: 'Zdarzenia',
    comandos: 'Polecenia i uprawnienia',
    seguridad: 'Bezpieczeństwo (PIN)',
  },
  tarjetaAjustes: {
    texto: 'Telegram ma własny ekran: połączenie, rozmowa, model odpowiadający i zdarzenia.',
    abrir: 'Otwórz Telegram',
  },
  modelo: {
    titulo: 'Model odpowiadający',
    ayuda:
      'Na dowolny tekst na czacie odpowiada Zen-Pas wybranym tutaj modelem: lokalnym na tym komputerze lub dowolnym dostawcą skonfigurowanym w AI.',
    responde: 'Odpowiada: {modelo}',
    sinModelo:
      'Obecnie żaden model nie jest dostępny: bot poinformuje na czacie, że nie może odpowiedzieć.',
    nube: 'Wiadomości z czatu Telegram będą wysyłane do {proveedor}.',
    nubeAyuda:
      'Za pierwszym razem bot powiadomi Cię na czacie i poczeka na Twoje «Tak». Ochrona sekretów pozostaje włączona: wiadomość z kluczami nie zostanie wysłana.',
    ultima: 'Ostatnia odpowiedź: {modelo}, {segundos} s.',
    lentaTitulo: 'Model lokalny odpowiada wolno',
    lenta:
      'Ostatnia odpowiedź trwała {segundos} s. Wypróbuj lżejszy model lokalny lub model w chmurze (wtedy tekst czatu opuści Twój komputer).',
    irIa: 'Zobacz modele w AI',
    escribiendo: 'Gdy model myśli, czat pokazuje «pisze…».',
  },
  conversacion: {
    titulo: 'Rozmowa',
    ayuda:
      'To, co połączony czat odebrał i wysłał, bez tokena i kluczy. Zapisywane tylko na tym komputerze.',
    verComoChat: 'Pokaż jako czat',
    mensajeRecibido: 'Wiadomość odebrana o {hora}',
    mensajeEnviado: 'Wiadomość wysłana o {hora}',
    sistema: 'System',
  },
  eventos: {
    titulo: 'Zdarzenia',
    ayuda:
      'Każda wiadomość, polecenie i odpowiedź bota z id, czatem, wynikiem i czasem trwania. Nigdy nie zawiera tokena ani kluczy.',
    tope: 'Zapisywanych jest ostatnich {n} zdarzeń.',
    vacio: 'Nie ma jeszcze zdarzeń.',
    columnas: {
      id: 'Id',
      hora: 'Czas',
      chat: 'Czat',
      usuario: 'Użytkownik',
      tipo: 'Typ',
      resumen: 'Podsumowanie',
      resultado: 'Wynik',
      duracion: 'Czas trwania',
    },
    tipos: {
      mensaje: 'Wiadomość',
      comando: 'Polecenie',
      respuesta: 'Odpowiedź',
      pin: 'PIN',
      seguridad: 'Bezpieczeństwo',
    },
    resultados: {
      ok: 'Poprawnie',
      error: 'Błąd',
      ignorado: 'Zignorowano',
      limitado: 'Limit',
      pendiente: 'W toku',
    },
    pin: {
      correcto: 'PIN poprawny',
      incorrecto: 'PIN błędny',
    },
    exportar: 'Eksportuj CSV',
    exportado: 'Zapisano CSV.',
    verEnRegistros: 'Zobacz w Dziennikach',
    borrar: 'Wyczyść zdarzenia',
    borrarTitulo: 'Wyczyścić zdarzenia Telegrama?',
    borrarTexto: 'Czyści listę zdarzeń na tym komputerze. W Telegramie nic się nie zmienia.',
    errorExportar: 'Nie udało się wyeksportować CSV',
  },
  conexionPin: {
    texto:
      'Akcje z czatu (włączanie, wyłączanie, ponowne uruchamianie lub zatrzymywanie) są domyślnie wyłączone i zawsze wymagają PIN-u utworzonego tutaj, w aplikacji.',
    comandos: 'Polecenia i uprawnienia',
    seguridad: 'Bezpieczeństwo (PIN)',
  },
  indicador: {
    bloqueado: 'Telegram: akcje zdalne zablokowane',
    notificacionTitulo: 'Akcje zdalne Telegram zablokowane',
    notificacion:
      'Podano 5 błędnych PIN-ów. Akcje z czatu są zablokowane do {hora}. Telegram też został powiadomiony.',
  },
  comandos: {
    titulo: 'Polecenia i uprawnienia',
    ayuda:
      'Bot przyjmuje tylko tę zamkniętą listę poleceń. Nigdy nie wykonuje dowolnych poleceń: na wolny tekst odpowiada Zen-Pas, który nie może niczego zmienić.',
    consultasTitulo: 'Zapytania (bez PIN-u)',
    accionesTitulo: 'Akcje (wymagają PIN-u)',
    accionesAyuda:
      'Zmieniają coś na tym komputerze. Są domyślnie wyłączone: włącz tylko potrzebne. Każda wymaga PIN-u i przyjmuje tylko istniejące usługi lub procesy.',
    sinPin: 'Aby włączyć akcje, najpierw utwórz PIN.',
    irSeguridad: 'Przejdź do Bezpieczeństwo (PIN)',
    limite: 'Najwyżej {n} akcji na minutę. Każde polecenie i wynik PIN-u trafiają do Zdarzeń.',
    errorGuardar: 'Nie udało się zapisać uprawnień',
    consultas: {
      estado: 'Stan usług',
      servicios: 'Usługi i procesy z ich id',
      disco: 'Wolne miejsce na dysku',
      eventos: 'Ostatnie zdarzenia bota',
      ayuda: 'Lista poleceń',
      recuperar_pin: 'Wysyła kod na Twój e-mail odzyskiwania (nigdy na czat)',
    },
    acciones: {
      encender: 'Włączyć usługę',
      apagar: 'Wyłączyć usługę',
      reiniciar: 'Uruchomić ponownie usługę',
      detener_proceso: 'Zatrzymać proces projektu',
    },
  },
  seguridad: {
    pinTitulo: 'PIN akcji zdalnych',
    pinAyuda:
      'Akcje z Telegram wymagają tego PIN-u. Tworzy się go i zmienia tylko tutaj, nigdy z czatu. Zapisywany jest tylko zaszyfrowany odcisk (scrypt): nikt nie może go odczytać.',
    sinPin: 'Nie ma jeszcze PIN-u: akcji zdalnych nie można używać.',
    conPin: 'PIN utworzony. Do blokady zostało prób: {n}.',
    pinNuevo: 'Nowy PIN',
    pinRepetir: 'Powtórz PIN',
    pinActual: 'Obecny PIN',
    pinFormato: 'Od 6 do 12 cyfr.',
    pinCorto: 'Zalecane jest 8 cyfr lub więcej: krótki PIN łatwiej odgadnąć.',
    noCoinciden: 'PIN-y nie są takie same.',
    crear: 'Utwórz PIN',
    cambiar: 'Zmień PIN',
    quitar: 'Usuń PIN',
    quitarTitulo: 'Usunąć PIN?',
    quitarTexto: 'Akcje zdalne zostaną wyłączone. Wpisz obecny PIN, aby potwierdzić.',
    creado: 'PIN utworzony.',
    cambiado: 'PIN zmieniony.',
    quitado: 'PIN usunięty. Akcje zdalne zostały wyłączone.',
    error: 'Nie udało się wykonać operacji z PIN-em',
    bloqueoTitulo: 'Akcje zdalne zablokowane',
    bloqueo:
      'Podano 5 błędnych PIN-ów. Akcje z czatu są zablokowane do {hora}. Następna blokada potrwa dłużej.',
    comoFunciona:
      'Po 5 błędnych PIN-ach akcje są blokowane na {minutos} min (za każdym razem dwa razy dłużej). Wiadomość z PIN-em jest usuwana z czatu, gdy tylko dotrze.',
    olvidoTitulo: 'Nie pamiętasz PIN-u?',
    olvidoAyuda:
      'Można go zresetować tylko tutaj, na tym komputerze. Telegram zostanie powiadomiony.',
    olvidoConCorreo: 'Kod zostanie wysłany na {correo}. Wpisz go tutaj razem z nowym PIN-em.',
    olvidoSinCorreo: 'Nie ma e-maila odzyskiwania: po potwierdzeniu nowy PIN zastąpi stary.',
    enviarCodigo: 'Wyślij kod',
    codigo: 'Kod z e-maila',
    restablecer: 'Zresetuj PIN',
    restablecerTitulo: 'Zresetować PIN?',
    restablecerTexto:
      'Stary PIN przestanie działać, blokada zostanie zdjęta, a Telegram powiadomiony.',
    restablecido: 'PIN zresetowany.',
    codigoEnviado: 'Kod wysłany. Sprawdź e-mail: jest ważny 10 minut.',
    correoTitulo: 'E-mail odzyskiwania (opcjonalnie)',
    correoAyuda:
      'Jeśli zapomnisz PIN, tutaj przyjdzie kod do jego zresetowania. Wysyła go dostawca SMTP z sekcji Poczta przez szyfrowane połączenie (TLS); jego hasło pozostaje zaszyfrowane na tym komputerze.',
    correoVinculado: 'Powiązany: {correo} (przez {proveedor}).',
    sinProveedores: 'Najpierw skonfiguruj dostawcę poczty z hasłem w sekcji Poczta.',
    irCorreo: 'Otwórz Pocztę',
    direccion: 'Adres e-mail',
    proveedor: 'Dostawca SMTP',
    enviarVerificacion: 'Wyślij kod weryfikacyjny',
    verificar: 'Zweryfikuj',
    vincularTitulo: 'Wysłać kod na {correo}?',
    vincularTexto:
      'Zostanie wysłany prawdziwy e-mail przez {proveedor}. Najwyżej 3 kody na godzinę.',
    vinculado: 'E-mail odzyskiwania powiązany.',
    cambiarCorreo: 'Zmień e-mail',
    quitarCorreo: 'Usuń e-mail',
    quitarCorreoTitulo: 'Usunąć e-mail odzyskiwania?',
    quitarCorreoTexto: 'Jeśli zapomnisz PIN, zresetujesz go tutaj bez kodu.',
    restantes: 'W tej godzinie możesz poprosić jeszcze o {n} kody.',
    autorizarAyuda:
      'Aby zmienić lub usunąć e-mail, wpisz obecny PIN albo kod, który zostanie wysłany na {correo}.',
    enviarCodigoActual: 'Wyślij kod na mój obecny e-mail',
    codigoActual: 'Kod z obecnego e-maila',
    cancelar: 'Anuluj',
  },
  q9: {
    pasos: {
      titulo: 'Pierwsze kroki',
      hecho: 'Gotowe',
      pendiente: 'Do zrobienia',
      token: 'Wklej token bota',
      tokenSiguiente: 'Poproś o niego @BotFather poleceniem /newbot i wklej poniżej.',
      encender: 'Włącz bota',
      encenderSiguiente: 'Włącz «{interruptor}» i poczekaj, aż stan pokaże «{conectado}».',
      start: 'Wyślij /start do {bot}',
      startSiguiente: 'Otwórz czat bota w Telegramie i wyślij /start.',
      confirmar: 'Potwierdź czat w aplikacji',
      confirmarSiguiente: 'Kliknij «{aprobar}» przy prośbie, która pojawi się poniżej.',
      listo: 'Wszystko gotowe: bot odpowiada tylko na Twój czat.',
      abrirTelegram: 'Otwórz w Telegramie',
      copiarStart: 'Kopiuj /start',
      copiado: 'Skopiowano /start',
      suBot: 'Twojego bota',
    },
    ignorado: 'Przyszła wiadomość od {usuario}, która nie jest /start: wyślij /start.',
    webhook: {
      titulo: 'Ten bot ma aktywny webhook',
      texto:
        'Telegram dostarcza wiadomości tego bota pod inny adres, więc WolfCore Dev nie może ich czytać. Jeśli bot służy tylko WolfCore Dev, usuń webhook.',
      quitar: 'Usuń webhook',
      confirmarTitulo: 'Usunąć webhook?',
      confirmarTexto:
        'Program lub usługa korzystające z tego webhooka przestaną odbierać wiadomości tego bota. Oczekujące wiadomości nie są usuwane.',
      quitado: 'Webhook usunięty: bot znów nasłuchuje.',
    },
    comprobarToken: 'Sprawdź token',
    enviarPrueba: 'Wyślij wiadomość testową',
    pruebaEnviada: 'Wysłano wiadomość testową na Twój czat.',
    pruebaSinChat: 'Powiąż czat, aby wysłać wiadomość testową.',
    nube: {
      ayuda:
        'Ze względów bezpieczeństwa zgodę na wysyłanie wiadomości z czatu do chmury daje się tylko tutaj, nigdy z Telegrama. Ochrona sekretów pozostaje włączona.',
      permitir: 'Zezwól na wysyłanie',
      retirar: 'Cofnij zgodę',
      confirmarTitulo: 'Wysyłać wiadomości z czatu do {proveedor}?',
      confirmarTexto:
        'To, co napiszesz lub podyktujesz w Telegramie, opuści komputer i trafi do tego dostawcy. Zgodę możesz cofnąć w każdej chwili.',
      pendiente:
        'Dopóki nie wyrazisz zgody, bot odpowiada na czacie, że akceptuje się to w aplikacji.',
    },
    voz: {
      titulo: 'Odpowiadaj głosem',
      ayuda:
        'Oprócz tekstu bot może wysłać odpowiedź jako wiadomość głosową, utworzoną na tym komputerze naturalnym głosem wybranym w AI › Głos.',
      modos: {
        nunca: 'Nigdy',
        voz: 'Gdy ktoś mówi do niego nagraniem',
        siempre: 'Zawsze',
      },
      usa: 'Głos: {voz}',
      sinNeuronal:
        'Głos czytania wybrany w AI › Głos nie jest głosem naturalnym: bot odpowiada tylko tekstem.',
      irVoz: 'Wybierz głos w AI › Głos',
    },
    chat: {
      hoy: 'Dzisiaj',
      ayer: 'Wczoraj',
      entregado: 'Dostarczono',
      notaVoz: 'Wiadomość głosowa',
      transcripcion: 'Transkrypcja',
      sinAudio: 'Dźwięk nie jest zapisywany, tylko jego transkrypcja.',
      respuestaVoz: 'Odpowiedź głosowa',
      avatar: 'Zen-Pas',
    },
    eventos: {
      copiarId: 'Kopiuj id',
      idCopiado: 'Skopiowano id',
    },
  },
};

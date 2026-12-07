import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en pl. Misma forma que `es.ts`. */
export const telegramPantallaPl: TextosTelegramPantalla = {
  descripcion:
    'Twój bot Telegram: połączenie, rozmowa, model odpowiadający i zdarzenia. Ta część tylko odpowiada na pytania: nie wykonuje akcji z czatu.',
  etiquetaPestanas: 'Sekcje Telegrama',
  pestanas: {
    conexion: 'Połączenie',
    conversacion: 'Rozmowa',
    modelo: 'Model',
    eventos: 'Zdarzenia',
  },
  proximamente: 'Wkrótce',
  proximos: {
    comandos: 'Polecenia i uprawnienia',
    comandosAyuda: 'Wybierz, jakie polecenia przyjmuje bot i kto może z nich korzystać.',
    seguridad: 'Bezpieczeństwo (PIN)',
    seguridadAyuda: 'Wymagaj PIN-u przed każdą akcją z czatu.',
  },
  tarjetaAjustes: {
    texto:
      'Telegram ma własny ekran: połączenie, rozmowa, model odpowiadający i zdarzenia.',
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
    tipos: { mensaje: 'Wiadomość', comando: 'Polecenie', respuesta: 'Odpowiedź' },
    resultados: {
      ok: 'Poprawnie',
      error: 'Błąd',
      ignorado: 'Zignorowano',
      limitado: 'Limit',
      pendiente: 'W toku',
    },
    exportar: 'Eksportuj CSV',
    exportado: 'Zapisano CSV.',
    verEnRegistros: 'Zobacz w Dziennikach',
    borrar: 'Wyczyść zdarzenia',
    borrarTitulo: 'Wyczyścić zdarzenia Telegrama?',
    borrarTexto: 'Czyści listę zdarzeń na tym komputerze. W Telegramie nic się nie zmienia.',
    errorExportar: 'Nie udało się wyeksportować CSV',
  },
};


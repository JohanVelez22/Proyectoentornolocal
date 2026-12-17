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
    seguirAyuda: 'Obserwuj dowolne repozytorium: wpisz właściciel/nazwa lub wklej adres.',
    dejar: 'Przestań obserwować',
    siguiendo: 'Obserwowane',
    perdido: (repo: string): string =>
      `GitHub nie znajduje już ${repo}: mogło zmienić nazwę, stać się prywatne lub zostać usunięte.`,
    vacio:
      'Nie ma jeszcze repozytoriów. Opublikuj projekt z sekcji Projekty lub zacznij obserwować.',
    volver: 'Wszystkie repozytoria',
    privado: 'Prywatne',
    publico: 'Publiczne',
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
};

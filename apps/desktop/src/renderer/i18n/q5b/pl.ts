import type { TextosQ5b } from './es';

/** Ronda Q5b (pl): Agregar un servicio, phpMyAdmin e IA › Local. Misma forma que `es.ts`. */
export const q5bPl: TextosQ5b = {
  agregar: {
    titulo: 'Dodaj usługę',
    descripcion:
      'Tu jest to, czego jeszcze nie zainstalowano. Wybierz wersję i kliknij Zainstaluj.',
    otraVersion: 'Inna wersja albo zmiana wersji?',
    irVersiones: 'Przejdź do Wersji',
    todoInstalado: 'Wszystkie dostępne usługi są już zainstalowane.',
    paraQue: {
      nginx: 'Pokazuje Twoje strony w przeglądarce. Zalecany serwer WWW.',
      php: 'Uruchamia projekty napisane w PHP, takie jak Laravel czy WordPress.',
      apache: 'Kolejny serwer WWW; przydatny, gdy projekt używa plików .htaccess.',
      mysql: 'Przechowuje dane projektów; najczęściej używana z PHP baza danych.',
      mariadb: 'Wolna alternatywa dla MySQL; pasuje do niemal tych samych projektów.',
      postgresql: 'Zaawansowana baza danych, często używana z Laravel, Django i Node.',
      redis: 'Szybka pamięć na pamięć podręczną, sesje i kolejki zadań.',
      mongodb: 'Dokumentowa baza danych dla projektów przechowujących dane w stylu JSON.',
      mongosh: 'Terminal do odpytywania i zarządzania MongoDB.',
      mailpit: 'Przechwytuje e-maile projektu bez faktycznego ich wysyłania. Zalecane.',
      smtp4dev: 'Testowa skrzynka na e-maile projektu, we własnym oknie.',
      inbucket: 'Testowa skrzynka na e-maile projektu, w przeglądarce.',
      papercut: 'Testowa skrzynka na e-maile projektu, dla Windows.',
      ollama: 'Uruchamia modele AI na Twoim komputerze, bez internetu i konta.',
      meilisearch: 'Szybka wyszukiwarka dla projektu (np. z Laravel Scout).',
      cloudflared: 'Nadaje projektowi tymczasowy adres publiczny, by pokazać go innym.',
      ngrok: 'To samo z Twoim kontem ngrok: publiczny adres do testów lub udostępniania.',
    },
  },
  pma: {
    abrir: 'Otwórz phpMyAdmin',
    encenderMotor: 'Włącz MySQL lub MariaDB, aby otworzyć phpMyAdmin.',
    sinProyectos: 'Żaden projekt nie używa jeszcze bazy MySQL ani MariaDB.',
  },
  iaLocal: {
    cualUso: 'Którego użyć?',
    cualUsoOllama: 'Ollama jest najprostsza: działa w tle i jest zalecana na początek.',
    cualUsoLmStudio: 'LM Studio to aplikacja z własnym oknem i modelami GGUF z Hugging Face.',
    motores: 'Lokalny silnik AI',
    estados: { encendido: 'Włączony', apagado: 'Wyłączony', noInstalado: 'Niezainstalowany' },
    irAOllama: 'Przejdź do AI › Lokalnie › Ollama',
    irALmStudio: 'Przejdź do AI › Lokalnie › LM Studio',
  },
};

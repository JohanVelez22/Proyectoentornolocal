/** Textos del pulido de la 0.3.0 (pl); la forma de referencia es `p12/es.ts`. */
import type { p12Es } from './es';

export const p12Pl: typeof p12Es = {
  codigos: {
    'bd.env_no_confiado':
      'Aby WolfCore Dev mógł zmienić plik .env, najpierw użyj „Zaufaj temu projektowi” na karcie projektu. Możesz też zmienić port ręcznie.',
    'tuneles.sitio_no_confiable':
      '{dominio} nie jest jeszcze zaufany: użyj „Zaufaj temu projektowi” na karcie projektu, zanim go opublikujesz.',
    'proyectos.no_confiado':
      'Użyj „Zaufaj temu projektowi” na karcie projektu, aby uruchomić recepturę.',
    'reverb.no_confiado': 'Użyj „Zaufaj temu projektowi” na karcie projektu, aby włączyć Reverb.',
    'tareas.sitio_no_confiado':
      'Użyj „Zaufaj temu projektowi” na karcie projektu, aby uruchamiać jego zadania.',
    'tareas.receta_cambio':
      'Receptura projektu zmieniła się, odkąd mu zaufano: przejrzyj ją i ponownie użyj „Zaufaj temu projektowi”.',
    'git.config_no_confiable':
      'Repozytorium zawiera własną konfigurację ({clave}), która może uruchamiać programy na tym komputerze. Jeśli mu ufasz, użyj „Zaufaj temu projektowi” na karcie projektu.',
  },
  confianza: {
    tareaNoConfiado:
      'Projekt nie jest oznaczony jako zaufany: użyj „Zaufaj temu projektowi”, aby zadanie się uruchomiło.',
    tunel:
      'Ten projekt nie jest zaufany: użyj „Zaufaj temu projektowi” na jego karcie, aby móc go opublikować.',
    pruebas: 'Ten projekt nie jest zaufany: jego testy nie uruchomią się, dopóki mu nie zaufasz.',
    casilla: 'Zaufaj temu projektowi: uruchom kroki instalacji',
    asistente:
      'Przejrzyj recepturę i zaznacz „Zaufaj temu projektowi” w kreatorze, aby móc ją uruchomić.',
    importados:
      'Żadna zaimportowana witryna nie uruchamia receptur, dopóki nie użyjesz „Zaufaj temu projektowi” na jej karcie.',
  },
  wsl: {
    intro:
      'Zainstaluj Oh My Zsh lub Oh My Bash w dystrybucji WSL i wybierz motyw. Zapisywany jest tylko oznaczony blok w pliku .zshrc lub .bashrc, z podglądem i kopią z datą. Jeśli się nie spodoba, „Wróć do poprzedniego wyglądu” przywróci to, co było.',
    volver: 'Wróć do poprzedniego wyglądu',
    volverTema: 'Wróci motyw „{tema}”, czyli ten sprzed ostatniej zmiany.',
    volverSinTema:
      'Motyw ustawiony przez WolfCore Dev zostanie usunięty, a terminal będzie wyglądał tak jak wcześniej.',
    volverConserva:
      'Zmienia się tylko oznaczony blok WolfCore Dev: to, co później dopisano w pliku, zostaje.',
    volverHecho: 'Gotowe: terminal ma znowu poprzedni wygląd.',
    volverPista: 'Jeśli zmiana się nie podoba, użyj „Wróć do poprzedniego wyglądu”.',
  },
  telnet: {
    ecoLocal:
      'Ten serwer nie odsyła tego, co piszesz, więc WolfCore Dev pokazuje to na ekranie. Uwaga: jeśli poprosi o hasło, ono też będzie widoczne podczas pisania.',
  },
};

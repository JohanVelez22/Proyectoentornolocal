import type { TextosP11c } from './es';
import { p12Pl } from '../p12/pl';

/** Refuerzos de seguridad (pl). Misma forma que `es.ts`. */
export const p11cPl: TextosP11c = {
  codigos: {
    'git.submodulos_no_confiable':
      'Repozytorium zawiera submoduły, które wnoszą własną konfigurację i mogą uruchamiać programy na tym komputerze. Ta operacja nie jest wykonywana w niezaufanym projekcie: jeśli znasz jego pochodzenie, użyj „Zaufaj temu projektowi”.',
    'bd.respaldo_peligroso':
      'Kopia zapasowa zawiera instrukcje, których kopia nie potrzebuje, a które mogą odczytywać lub zapisywać pliki albo uruchamiać programy na tym komputerze ({motivo}). Niczego nie przywrócono.',
    'git.config_no_confiable': p12Pl.codigos['git.config_no_confiable'],
    'sitios.carpeta_no_apta':
      'Folder zawiera znak ({caracter}), którego serwery WWW nie akceptują w ścieżce. Proszę użyć folderu bez $ " ; { }.',
    'proyectos.programa_no_encontrado':
      'Nie znaleziono programu „{nombre}” w zmiennej PATH. Proszę go zainstalować lub podać w poleceniu pełną ścieżkę.',
  },
  ui: {
    portable: {
      avisoHistorial:
        'Eksportowana jest cała historia git: wszystko, co kiedykolwiek zatwierdzono, także to, co później usunięto. Przed udostępnieniem pliku sprawdź, czy w starych commitach nie ma kluczy.',
      avisoPlantillaEnv:
        '{archivos} jest eksportowany bez zmian i bez szyfrowania: upewnij się, że zawiera tylko przykładowe wartości i żadnych prawdziwych kluczy.',
    },
    confianza: {
      gitApagado: 'Projekt niezaufany: hooki i filtry git tego repozytorium są wyłączone.',
      remotoApagado:
        'Projekt niezaufany: WolfCore Dev nie sprawdza samodzielnie jego zdalnego repozytorium, więc nie pojawiają się tu nowości.',
      confiar: 'Zaufaj temu projektowi',
      titulo: 'Zaufać temu projektowi?',
      texto:
        'Po zaufaniu git będzie uruchamiał hooki i filtry zdefiniowane przez to repozytorium, a WolfCore Dev będzie mógł sprawdzać zdalne repozytorium i uruchamiać recepturę. Zrób to tylko wtedy, gdy znasz pochodzenie kodu.',
      hecho: 'Projekt oznaczono jako zaufany.',
    },
    correo: {
      reintentar: 'Ponów',
      reanudado: 'Wznowiono powiadomienia e-mail: następne powiadomienie zostanie wysłane.',
    },
    respaldo: {
      incompleta: 'Niepełna',
      tituloNube: 'Kopia została zapisana, ale jest niepełna',
      tituloCopia: 'Ostatnia kopia jest niepełna',
      intro:
        'Nie wszystko, o co poproszono, zostało uwzględnione. Wcześniejsze pełne kopie nie zostały usunięte.',
      mas: 'I jeszcze {n}.',
      instanciaNoIncluida:
        'Bazy {instancia} nie zostały uwzględnione: instancja jest wyłączona lub nie odpowiada.',
    },
    mcp: {
      sinPreguntar: 'Zezwalaj bez pytania',
      sinPreguntarAyuda:
        'Gdy wyłączone, WolfCore Dev prosi o potwierdzenie za każdym razem, gdy asystent chce zatrzymać usługę, zamknąć tunel, pobrać zmiany z git lub utworzyć wydarzenie w kalendarzu. Jeśli było już włączone, teraz obejmuje także tworzenie wydarzeń. Włącz je tylko, jeśli ufasz podłączonym asystentom. Usuwanie, przywracanie, publikowanie i uruchamianie przepisów zawsze wymaga potwierdzenia.',
      avisoAgenda:
        'Podłączeni asystenci mogą czytać Twój kalendarz, także wydarzenia z Google Calendar. Podłączaj tylko asystentów, którym ufasz.',
      campoServicio: 'Usługa',
      notaModo:
        'Domyślnie każdy asystent łączy się przez „wolf mcp”: jego plik zawiera tylko polecenie uruchamiające, bez tokenu, a połączenie pozostaje ważne po ponownym uruchomieniu WolfCore Dev. Asystent połączony przez HTTP działa tylko wtedy, gdy zostanie otwarty z WolfCore Dev (AI › Agenci).',
      antiguo:
        'Połączony przez HTTP: przestaje działać po każdym ponownym uruchomieniu WolfCore Dev.',
      cambiarPuente: 'Przełącz na wolf mcp',
      conectarHttp: 'Połącz przez HTTP',
      copiarAyudaPuente:
        'Kopiuje polecenie rejestrujące serwer w Claude Code przez „wolf mcp”: nie zawiera tokenu i pozostaje ważne po ponownym uruchomieniu WolfCore Dev. Zawiera alternatywę HTTP: jej polecenie działa w PowerShell i bash; w cmd użyj bloku JSON.',
      tokenCambiaPuente:
        'Token zmienia się przy każdym uruchomieniu serwera. Asystentów połączonych przez „wolf mcp” to nie dotyczy; połączony przez HTTP przestaje się łączyć: przełącz go w sekcji Połącz asystentów.',
      reconectar: 'Połącz asystentów ponownie',
      regenerado: 'Token wygenerowany ponownie. Proszę ponownie otworzyć agentów z WolfCore Dev.',
    },
  },
};

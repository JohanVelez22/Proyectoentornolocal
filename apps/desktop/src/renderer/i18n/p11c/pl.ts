import type { TextosP11c } from './es';

/** Refuerzos de seguridad (pl). Misma forma que `es.ts`. */
export const p11cPl: TextosP11c = {
  codigos: {
    'bd.respaldo_peligroso':
      'Kopia zapasowa zawiera instrukcje, których kopia nie potrzebuje, a które mogą odczytywać lub zapisywać pliki albo uruchamiać programy na tym komputerze ({motivo}). Niczego nie przywrócono.',
    'git.config_no_confiable':
      'Repozytorium zawiera własną konfigurację ({clave}), która może uruchamiać programy na tym komputerze. Jeśli Pan/Pani mu ufa, proszę zaznaczyć w projekcie „Ufam temu repozytorium”.',
    'sitios.carpeta_no_apta':
      'Folder zawiera znak ({caracter}), którego serwery WWW nie akceptują w ścieżce. Proszę użyć folderu bez $ " ; { }.',
    'proyectos.programa_no_encontrado':
      'Nie znaleziono programu „{nombre}” w zmiennej PATH. Proszę go zainstalować lub podać w poleceniu pełną ścieżkę.',
  },
  ui: {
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
      copiarAyuda:
        'Kopiuje polecenie rejestrujące serwer w Claude Code. Nie zawiera tokenu: agent otrzymuje go po otwarciu z WolfCore Dev.',
      tokenCambia:
        'Token zmienia się przy każdym uruchomieniu serwera. Agent otwarty wcześniej przestaje się łączyć: proszę otworzyć go ponownie z WolfCore Dev lub połączyć na nowo.',
      reconectar: 'Połącz asystentów ponownie',
      regenerado: 'Token wygenerowany ponownie. Proszę ponownie otworzyć agentów z WolfCore Dev.',
    },
  },
};

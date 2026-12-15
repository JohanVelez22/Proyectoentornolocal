import type { TextosP11c } from './es';

/** Refuerzos de seguridad (en). Misma forma que `es.ts`. */
export const p11cEn: TextosP11c = {
  codigos: {
    'bd.respaldo_peligroso':
      'The backup contains instructions that a backup does not need and that can read or write files or run programs on this computer ({motivo}). Nothing was restored.',
    'git.config_no_confiable':
      'The repository carries its own configuration ({clave}) that can run programs on this computer. If you trust it, tick “I trust this repository” on the project.',
    'sitios.carpeta_no_apta':
      'The folder has a character ({caracter}) that web servers do not accept in a path. Use a folder without $ " ; { }.',
    'proyectos.programa_no_encontrado':
      'The program "{nombre}" was not found on the PATH. Install it or write its full path in the command.',
  },
  ui: {
    correo: {
      reintentar: 'Retry',
      reanudado: 'Email notices resumed: the next notice will be sent.',
    },
    respaldo: {
      incompleta: 'Incomplete',
      tituloNube: 'The backup was saved, but it is incomplete',
      tituloCopia: 'The latest backup is incomplete',
      intro:
        'Not everything that was requested went in. Earlier complete backups were not deleted.',
      mas: 'And {n} more.',
      instanciaNoIncluida:
        'The databases of {instancia} were not included: the instance is stopped or not responding.',
    },
    mcp: {
      copiarAyuda:
        'Copies the command that registers the server in Claude Code. It does not carry the token: the agent receives it when you open it from WolfCore Dev.',
      tokenCambia:
        'The token changes every time the server starts. An agent opened earlier stops connecting: open it again from WolfCore Dev or reconnect it.',
      reconectar: 'Reconnect assistants',
      regenerado: 'Token regenerated. Open your agents again from WolfCore Dev.',
    },
  },
};

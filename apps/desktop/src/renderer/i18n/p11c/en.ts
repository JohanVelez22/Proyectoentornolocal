import type { TextosP11c } from './es';
import { p12En } from '../p12/en';

/** Refuerzos de seguridad (en). Misma forma que `es.ts`. */
export const p11cEn: TextosP11c = {
  codigos: {
    'git.submodulos_no_confiable':
      'The repository has submodules, which bring their own configuration and can run programs on this computer. This operation does not run in an untrusted project: if you know where it comes from, use “Trust this project”.',
    'bd.respaldo_peligroso':
      'The backup contains instructions that a backup does not need and that can read or write files or run programs on this computer ({motivo}). Nothing was restored.',
    'git.config_no_confiable': p12En.codigos['git.config_no_confiable'],
    'sitios.carpeta_no_apta':
      'The folder has a character ({caracter}) that web servers do not accept in a path. Use a folder without $ " ; { }.',
    'proyectos.programa_no_encontrado':
      'The program "{nombre}" was not found on the PATH. Install it or write its full path in the command.',
  },
  ui: {
    portable: {
      avisoHistorial:
        'The full git history travels: everything that was ever committed, including what was deleted later. Check that old commits hold no keys before sharing the file.',
      avisoPlantillaEnv:
        '{archivos} travels as is, unencrypted: make sure it only holds example values and no real keys.',
    },
    confianza: {
      gitApagado: 'Untrusted project: this repository’s git hooks and filters are turned off.',
      remotoApagado:
        'Untrusted project: WolfCore Dev does not check its remote on its own, so no updates appear here.',
      confiar: 'Trust this project',
      titulo: 'Trust this project?',
      texto:
        'Once trusted, git will run the hooks and filters this repository defines, and WolfCore Dev will be able to check its remote and run its recipe. Do this only if you know where the code comes from.',
      hecho: 'Project marked as trusted.',
    },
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
      sinPreguntar: 'Allow without asking',
      sinPreguntarAyuda:
        'When off, WolfCore Dev asks you to confirm every time an assistant wants to stop a service, close a tunnel, pull git changes or create an event in your calendar. If you already had it on, it now also covers creating events. Turn it on only if you trust the assistants you have connected. Deleting, restoring, publishing and running recipes always ask for confirmation.',
      avisoAgenda:
        'Connected assistants can read your calendar, including the events it brings from Google Calendar. Only connect assistants you trust.',
      campoServicio: 'Service',
      notaModo:
        'By default each assistant connects through “wolf mcp”: its file only holds the command that launches it, with no token, and the connection stays valid when WolfCore Dev restarts. One connected over HTTP only works when opened from WolfCore Dev (AI › Agents).',
      antiguo: 'Connected over HTTP: it stops working every time WolfCore Dev restarts.',
      cambiarPuente: 'Switch to wolf mcp',
      conectarHttp: 'Connect over HTTP',
      copiarAyudaPuente:
        'Copies the command that registers the server in Claude Code through “wolf mcp”: it carries no token and stays valid when WolfCore Dev restarts. It includes the HTTP alternative: its command works in PowerShell and bash; in cmd use the JSON block.',
      tokenCambiaPuente:
        'The token changes every time the server starts. Assistants connected through “wolf mcp” are not affected; one connected over HTTP stops connecting: switch it under Connect assistants.',
      reconectar: 'Reconnect assistants',
      regenerado: 'Token regenerated. Open your agents again from WolfCore Dev.',
    },
  },
};

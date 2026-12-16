/** Textos del pulido de la 0.3.0 (en); la forma de referencia es `p12/es.ts`. */
import type { p12Es } from './es';

export const p12En: typeof p12Es = {
  codigos: {
    'bd.env_no_confiado':
      'So that WolfCore Dev can change the .env, first use “Trust this project” on the project card. If you prefer, change the port by hand.',
    'tuneles.sitio_no_confiable':
      '{dominio} is not trusted yet: use “Trust this project” on the project card before publishing it.',
    'proyectos.no_confiado': 'Use “Trust this project” on the project card to run the recipe.',
    'reverb.no_confiado': 'Use “Trust this project” on the project card to turn Reverb on.',
    'tareas.sitio_no_confiado': 'Use “Trust this project” on the project card to run its tasks.',
    'tareas.receta_cambio':
      'The project recipe changed since you trusted it: review it and use “Trust this project” again.',
    'git.config_no_confiable':
      'The repository carries its own configuration ({clave}) that can run programs on this computer. If you trust it, use “Trust this project” on the project card.',
  },
  confianza: {
    tareaNoConfiado:
      'The project is not marked as trusted: use “Trust this project” for it to run.',
    tunel:
      'This project is not trusted: use “Trust this project” on its card to be able to publish it.',
    pruebas: 'This project is not trusted: its tests do not run until you trust it.',
    casilla: 'Trust this project: run its install steps',
    asistente:
      'Review the recipe and tick “Trust this project” in the wizard to be able to run it.',
    importados: 'No imported site runs recipes until you use “Trust this project” on its card.',
  },
  wsl: {
    intro:
      'Install Oh My Zsh or Oh My Bash inside a WSL distribution and choose its theme. Only a marked block is written to your .zshrc or .bashrc, with a preview and a dated backup. If you do not like it, “Go back to the previous look” leaves it as it was.',
    volver: 'Go back to the previous look',
    volverTema: 'The theme “{tema}” will come back: the one you had before the last change.',
    volverSinTema:
      'The theme set by WolfCore Dev will be removed and the terminal will look as it did before.',
    volverConserva:
      'Only the marked WolfCore Dev block changes: anything you wrote in the file afterwards is kept.',
    volverHecho: 'Done: the terminal is back to its previous look.',
    volverPista: 'If you do not like the change, use “Go back to the previous look”.',
  },
  telnet: {
    ecoLocal:
      'This server does not send back what you type, so WolfCore Dev shows it on screen. Careful: if it asks for a password, it will also be visible while you type it.',
  },
};

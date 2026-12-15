import type { TextosP5 } from './es';

/** P5, perfiles de uso (en). Misma forma que `es.ts`. */
export const p5En: TextosP5 = {
  titulo: 'Usage profile',
  descripcion:
    'Choose how much you want in view. The profile only shows or hides menu modules and tools: nothing is uninstalled and search (Ctrl+K) finds everything.',
  pregunta: 'How much do you want in view?',
  notaAsistente:
    'You can change it at any time in Settings › Usage profile. Nothing is uninstalled and Ctrl+K finds everything.',
  perfiles: {
    novato: {
      nombre: 'Beginner',
      texto: 'I am just starting: only what is needed to create and open my sites.',
    },
    intermedio: {
      nombre: 'Intermediate',
      texto: 'I already build projects: adds tunnels, debugging, logs and more tools.',
    },
    experto: {
      nombre: 'Expert',
      texto: 'I want it all: every module and every tool.',
    },
    personalizado: {
      nombre: 'Custom',
      texto: 'You decide what is shown, box by box.',
    },
  },
  personalizar: 'Choose what is shown',
  resumen: (modulos: number, herramientas: number) =>
    `${modulos} modules and ${herramientas} tools in view`,
  modulos: 'Menu modules',
  herramientas: 'Tools',
  siempreVisible: 'Always visible',
  motivoEsencial: 'Essential for using the app: it cannot be hidden.',
  notaPersonalizar: 'When you tick or untick a box, your profile becomes Custom.',
  restablecer: 'Reset',
  restablecerAyuda: (perfil: string) =>
    `Goes back to the ${perfil} profile and discards your changes.`,
  mostrarOcultar: 'Show or hide tools',
  ocultasEnPerfil: (n: number) =>
    n === 1 ? '1 tool hidden in your profile' : `${n} tools hidden in your profile`,
  ocultoEnPerfil: 'Hidden in your profile',
  mostrarEnMenu: (nombre: string) => `Show “${nombre}” in the menu`,
  mostrarEnHerramientas: (nombre: string) => `Show “${nombre}” in Tools`,
  mostrar: 'Show',
  errorGuardar: 'The profile could not be saved',
};

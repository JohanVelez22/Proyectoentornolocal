import type { TextosP5 } from './es';

/** P5, perfiles de uso (nl). Misma forma que `es.ts`. */
export const p5Nl: TextosP5 = {
  titulo: 'Gebruiksprofiel',
  descripcion:
    'Kies hoeveel u in beeld wilt hebben. Het profiel toont of verbergt alleen menumodules en hulpmiddelen: er wordt niets verwijderd en zoeken (Ctrl+K) vindt alles.',
  pregunta: 'Hoeveel wilt u in beeld hebben?',
  notaAsistente:
    'U kunt dit altijd wijzigen in Instellingen › Gebruiksprofiel. Er wordt niets verwijderd en Ctrl+K vindt alles.',
  perfiles: {
    novato: {
      nombre: 'Beginner',
      texto: 'Ik begin net: alleen wat nodig is om mijn sites te maken en te openen.',
    },
    intermedio: {
      nombre: 'Gevorderd',
      texto: 'Ik maak al projecten: met tunnels, debuggen, logboeken en meer hulpmiddelen.',
    },
    experto: {
      nombre: 'Expert',
      texto: 'Ik wil alles: alle modules en alle hulpmiddelen.',
    },
    personalizado: {
      nombre: 'Aangepast',
      texto: 'U bepaalt wat zichtbaar is, vakje voor vakje.',
    },
  },
  personalizar: 'Kiezen wat zichtbaar is',
  resumen: (modulos: number, herramientas: number) =>
    `${modulos} modules en ${herramientas} hulpmiddelen in beeld`,
  modulos: 'Menumodules',
  herramientas: 'Hulpmiddelen',
  siempreVisible: 'Altijd zichtbaar',
  motivoEsencial: 'Onmisbaar om de app te gebruiken: kan niet worden verborgen.',
  notaPersonalizar: 'Als u een vakje aan- of uitvinkt, wordt uw profiel Aangepast.',
  restablecer: 'Herstellen',
  restablecerAyuda: (perfil: string) =>
    `Gaat terug naar het profiel ${perfil} en verwerpt uw wijzigingen.`,
  mostrarOcultar: 'Hulpmiddelen tonen of verbergen',
  ocultasEnPerfil: (n: number) =>
    n === 1 ? '1 hulpmiddel verborgen in uw profiel' : `${n} hulpmiddelen verborgen in uw profiel`,
  ocultoEnPerfil: 'Verborgen in uw profiel',
  mostrarEnMenu: (nombre: string) => `‘${nombre}’ in het menu tonen`,
  mostrarEnHerramientas: (nombre: string) => `‘${nombre}’ in Hulpmiddelen tonen`,
  mostrar: 'Tonen',
  errorGuardar: 'Het profiel kon niet worden opgeslagen',
};

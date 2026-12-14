import type { TextosP5 } from './es';

/** P5, perfiles de uso (de). Misma forma que `es.ts`. */
export const p5De: TextosP5 = {
  titulo: 'Nutzungsprofil',
  descripcion:
    'Wählen Sie, wie viel Sie im Blick haben möchten. Das Profil blendet nur Menümodule und Werkzeuge ein oder aus: Nichts wird deinstalliert, und die Suche (Strg+K) findet alles.',
  pregunta: 'Wie viel möchten Sie im Blick haben?',
  notaAsistente:
    'Sie können es jederzeit unter Einstellungen › Nutzungsprofil ändern. Nichts wird deinstalliert, und Strg+K findet alles.',
  perfiles: {
    novato: {
      nombre: 'Einsteiger',
      texto: 'Ich fange gerade an: nur das Nötige, um meine Websites zu erstellen und zu öffnen.',
    },
    intermedio: {
      nombre: 'Fortgeschritten',
      texto: 'Ich baue schon Projekte: dazu Tunnel, Debugging, Protokolle und mehr Werkzeuge.',
    },
    experto: {
      nombre: 'Experte',
      texto: 'Ich will alles: alle Module und alle Werkzeuge.',
    },
    personalizado: {
      nombre: 'Benutzerdefiniert',
      texto: 'Sie entscheiden Kästchen für Kästchen, was sichtbar ist.',
    },
  },
  personalizar: 'Auswählen, was sichtbar ist',
  resumen: (modulos: number, herramientas: number) =>
    `${modulos} Module und ${herramientas} Werkzeuge sichtbar`,
  modulos: 'Menümodule',
  herramientas: 'Werkzeuge',
  siempreVisible: 'Immer sichtbar',
  motivoEsencial: 'Für die Nutzung der App unverzichtbar: kann nicht ausgeblendet werden.',
  notaPersonalizar: 'Wenn Sie ein Kästchen ändern, wird Ihr Profil zu Benutzerdefiniert.',
  restablecer: 'Zurücksetzen',
  restablecerAyuda: (perfil: string) =>
    `Kehrt zum Profil ${perfil} zurück und verwirft Ihre Änderungen.`,
  mostrarOcultar: 'Werkzeuge ein- oder ausblenden',
  ocultasEnPerfil: (n: number) =>
    n === 1
      ? '1 Werkzeug in Ihrem Profil ausgeblendet'
      : `${n} Werkzeuge in Ihrem Profil ausgeblendet`,
  ocultoEnPerfil: 'In Ihrem Profil ausgeblendet',
  mostrarEnMenu: (nombre: string) => `„${nombre}“ im Menü anzeigen`,
  mostrarEnHerramientas: (nombre: string) => `„${nombre}“ in Werkzeuge anzeigen`,
  mostrar: 'Anzeigen',
  errorGuardar: 'Das Profil konnte nicht gespeichert werden',
};

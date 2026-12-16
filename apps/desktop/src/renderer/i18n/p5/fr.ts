import type { TextosP5 } from './es';

/** P5, perfiles de uso (fr). Misma forma que `es.ts`. */
export const p5Fr: TextosP5 = {
  titulo: 'Profil d’utilisation',
  descripcion:
    'Choisissez ce que vous voulez avoir sous les yeux. Le profil ne fait qu’afficher ou masquer des modules du menu et des outils : rien n’est désinstallé et la recherche (Ctrl+K) trouve tout.',
  pregunta: 'Que voulez-vous avoir sous les yeux ?',
  notaAsistente:
    'Vous pouvez le changer à tout moment dans Réglages › Profil d’utilisation. Rien n’est désinstallé et Ctrl+K trouve tout.',
  perfiles: {
    novato: {
      nombre: 'Débutant',
      texto: 'Je débute : seulement le nécessaire pour créer et ouvrir mes sites.',
    },
    intermedio: {
      nombre: 'Intermédiaire',
      texto: 'Je fais déjà des projets : ajoute tunnels, débogage, journaux et plus d’outils.',
    },
    experto: {
      nombre: 'Expert',
      texto: 'Je veux tout : tous les modules et tous les outils.',
    },
    personalizado: {
      nombre: 'Personnalisé',
      texto: 'Vous décidez de ce qui s’affiche, case par case.',
    },
  },
  personalizar: 'Choisir ce qui s’affiche',
  resumen: (modulos: number, herramientas: number) =>
    `${modulos} modules et ${herramientas} outils affichés`,
  modulos: 'Modules du menu',
  herramientas: 'Outils',
  siempreVisible: 'Toujours visible',
  motivoEsencial: 'Indispensable pour utiliser l’application : impossible à masquer.',
  notaPersonalizar: 'Si vous cochez ou décochez une case, votre profil devient Personnalisé.',
  restablecer: 'Réinitialiser',
  restablecerAyuda: (perfil: string) => `Revient au profil ${perfil} et annule vos changements.`,
  mostrarOcultar: 'Afficher ou masquer des outils',
  ocultasEnPerfil: (n: number) =>
    n === 1 ? '1 outil masqué dans votre profil' : `${n} outils masqués dans votre profil`,
  ocultoEnPerfil: 'Masqué dans votre profil',
  mostrarEnMenu: (nombre: string) => `Afficher « ${nombre} » dans le menu`,
  mostrarEnHerramientas: (nombre: string) => `Afficher « ${nombre} » dans Outils`,
  mostrar: 'Afficher',
  errorGuardar: 'Impossible d’enregistrer le profil',
};

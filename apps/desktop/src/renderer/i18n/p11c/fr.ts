import type { TextosP11c } from './es';

/** Refuerzos de seguridad (fr). Misma forma que `es.ts`. */
export const p11cFr: TextosP11c = {
  codigos: {
    'bd.respaldo_peligroso':
      'La sauvegarde contient des instructions dont une sauvegarde n’a pas besoin et qui peuvent lire ou écrire des fichiers ou exécuter des programmes sur cet ordinateur ({motivo}). Rien n’a été restauré.',
    'git.config_no_confiable':
      'Le dépôt apporte sa propre configuration ({clave}), qui peut exécuter des programmes sur cet ordinateur. Si vous lui faites confiance, cochez « Je fais confiance à ce dépôt » dans le projet.',
    'sitios.carpeta_no_apta':
      'Le dossier contient un caractère ({caracter}) que les serveurs web n’acceptent pas dans un chemin. Utilisez un dossier sans $ " ; { }.',
    'proyectos.programa_no_encontrado':
      'Le programme « {nombre} » est introuvable dans le PATH. Installez-le ou indiquez son chemin complet dans la commande.',
  },
  ui: {
    mcp: {
      copiarAyuda:
        'Copie la commande qui enregistre le serveur dans Claude Code. Elle ne contient pas le jeton : l’agent le reçoit lorsque vous l’ouvrez depuis WolfCore Dev.',
      tokenCambia:
        'Le jeton change à chaque démarrage du serveur. Un agent ouvert auparavant ne se connecte plus : rouvrez-le depuis WolfCore Dev ou reconnectez-le.',
      reconectar: 'Reconnecter les assistants',
      regenerado: 'Jeton régénéré. Rouvrez vos agents depuis WolfCore Dev.',
    },
  },
};

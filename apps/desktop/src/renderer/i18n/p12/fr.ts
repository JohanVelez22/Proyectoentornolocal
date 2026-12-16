/** Textos del pulido de la 0.3.0 (fr); la forma de referencia es `p12/es.ts`. */
import type { p12Es } from './es';

export const p12Fr: typeof p12Es = {
  codigos: {
    'bd.env_no_confiado':
      'Pour que WolfCore Dev puisse modifier le .env, utilisez d’abord « Approuver ce projet » sur la carte du projet. Si vous préférez, changez le port à la main.',
    'tuneles.sitio_no_confiable':
      '{dominio} n’est pas encore approuvé : utilisez « Approuver ce projet » sur la carte du projet avant de le publier.',
    'proyectos.no_confiado':
      'Utilisez « Approuver ce projet » sur la carte du projet pour exécuter la recette.',
    'reverb.no_confiado':
      'Utilisez « Approuver ce projet » sur la carte du projet pour activer Reverb.',
    'tareas.sitio_no_confiado':
      'Utilisez « Approuver ce projet » sur la carte du projet pour exécuter ses tâches.',
    'tareas.receta_cambio':
      'La recette du projet a changé depuis que vous l’avez approuvé : vérifiez-la et utilisez de nouveau « Approuver ce projet ».',
    'git.config_no_confiable':
      'Le dépôt contient sa propre configuration ({clave}), qui peut exécuter des programmes sur cet ordinateur. Si vous lui faites confiance, utilisez « Approuver ce projet » sur la carte du projet.',
  },
  confianza: {
    tareaNoConfiado:
      'Le projet n’est pas marqué comme approuvé : utilisez « Approuver ce projet » pour que la tâche s’exécute.',
    tunel:
      'Ce projet n’est pas approuvé : utilisez « Approuver ce projet » sur sa carte pour pouvoir le publier.',
    pruebas:
      'Ce projet n’est pas approuvé : ses tests ne s’exécutent pas tant que vous ne l’avez pas approuvé.',
    casilla: 'Approuver ce projet : exécuter ses étapes d’installation',
    asistente:
      'Vérifiez la recette et cochez « Approuver ce projet » dans l’assistant pour pouvoir l’exécuter.',
    importados:
      'Aucun site importé n’exécute de recette tant que vous n’utilisez pas « Approuver ce projet » sur sa carte.',
  },
  wsl: {
    intro:
      'Installez Oh My Zsh ou Oh My Bash dans une distribution WSL et choisissez son thème. Seul un bloc balisé est écrit dans votre .zshrc ou .bashrc, avec aperçu et copie datée. S’il ne vous plaît pas, « Revenir à l’apparence précédente » le remet comme avant.',
    volver: 'Revenir à l’apparence précédente',
    volverTema:
      'Le thème « {tema} » reviendra : celui que vous aviez avant la dernière modification.',
    volverSinTema:
      'Le thème mis par WolfCore Dev sera retiré et le terminal retrouvera l’apparence qu’il avait avant.',
    volverConserva:
      'Seul le bloc balisé de WolfCore Dev change : ce que vous avez écrit ensuite dans le fichier est conservé.',
    volverHecho: 'Terminé : le terminal retrouve son apparence précédente.',
    volverPista:
      'Si la modification ne vous plaît pas, utilisez « Revenir à l’apparence précédente ».',
  },
  telnet: {
    ecoLocal:
      'Ce serveur ne renvoie pas ce que vous tapez, donc WolfCore Dev l’affiche à l’écran. Attention : s’il vous demande un mot de passe, il sera lui aussi visible pendant la saisie.',
  },
};

import type { TextosP11c } from './es';
import { p12Fr } from '../p12/fr';

/** Refuerzos de seguridad (fr). Misma forma que `es.ts`. */
export const p11cFr: TextosP11c = {
  codigos: {
    'git.submodulos_no_confiable':
      'Le dépôt contient des sous-modules, qui apportent leur propre configuration et peuvent exécuter des programmes sur cet ordinateur. Cette opération ne s’exécute pas dans un projet non approuvé : si vous en connaissez l’origine, utilisez « Approuver ce projet ».',
    'bd.respaldo_peligroso':
      'La sauvegarde contient des instructions dont une sauvegarde n’a pas besoin et qui peuvent lire ou écrire des fichiers ou exécuter des programmes sur cet ordinateur ({motivo}). Rien n’a été restauré.',
    'git.config_no_confiable': p12Fr.codigos['git.config_no_confiable'],
    'sitios.carpeta_no_apta':
      'Le dossier contient un caractère ({caracter}) que les serveurs web n’acceptent pas dans un chemin. Utilisez un dossier sans $ " ; { }.',
    'proyectos.programa_no_encontrado':
      'Le programme « {nombre} » est introuvable dans le PATH. Installez-le ou indiquez son chemin complet dans la commande.',
  },
  ui: {
    portable: {
      avisoHistorial:
        'L’historique git complet est inclus : tout ce qui a été validé un jour, y compris ce qui a été supprimé ensuite. Vérifiez qu’aucune clé ne figure dans d’anciens commits avant de partager le fichier.',
      avisoPlantillaEnv:
        '{archivos} est inclus tel quel, sans chiffrement : vérifiez qu’il ne contient que des valeurs d’exemple et aucune clé réelle.',
    },
    confianza: {
      gitApagado: 'Projet non approuvé : les hooks et filtres git de ce dépôt sont désactivés.',
      remotoApagado:
        'Projet non approuvé : WolfCore Dev ne consulte pas son dépôt distant de lui-même, aucune nouveauté n’apparaît donc ici.',
      confiar: 'Approuver ce projet',
      titulo: 'Approuver ce projet ?',
      texto:
        'Une fois approuvé, git exécutera les hooks et filtres définis par ce dépôt, et WolfCore Dev pourra consulter son dépôt distant et exécuter sa recette. Ne le faites que si vous connaissez l’origine du code.',
      hecho: 'Projet marqué comme approuvé.',
    },
    correo: {
      reintentar: 'Réessayer',
      reanudado: 'Avis par e-mail repris : le prochain avis sera envoyé.',
    },
    respaldo: {
      incompleta: 'Incomplète',
      tituloNube: 'La sauvegarde a été enregistrée, mais elle est incomplète',
      tituloCopia: 'La dernière copie est incomplète',
      intro:
        'Tout ce qui était demandé n’a pas été inclus. Les copies complètes précédentes n’ont pas été supprimées.',
      mas: 'Et {n} de plus.',
      instanciaNoIncluida:
        'Les bases de {instancia} n’ont pas été incluses : l’instance est arrêtée ou ne répond pas.',
    },
    mcp: {
      sinPreguntar: 'Autoriser sans demander',
      sinPreguntarAyuda:
        'Désactivé, WolfCore Dev vous demande confirmation chaque fois qu’un assistant veut arrêter un service, fermer un tunnel, récupérer des changements git ou créer un événement dans votre agenda. Si vous l’aviez déjà activé, il couvre désormais aussi la création d’événements. Activez-le seulement si vous faites confiance aux assistants connectés. Supprimer, restaurer, publier et exécuter des recettes demandent toujours confirmation.',
      avisoAgenda:
        'Les assistants connectés peuvent lire votre agenda, y compris les événements importés de Google Calendar. Ne connectez que des assistants de confiance.',
      campoServicio: 'Service',
      notaModo:
        'Par défaut, chaque assistant se connecte via « wolf mcp » : son fichier ne contient que la commande qui le lance, sans jeton, et la connexion reste valable même si WolfCore Dev redémarre. Un assistant connecté en HTTP ne fonctionne que s’il est ouvert depuis WolfCore Dev (IA › Agents).',
      antiguo: 'Connecté en HTTP : cesse de fonctionner à chaque redémarrage de WolfCore Dev.',
      cambiarPuente: 'Passer à wolf mcp',
      conectarHttp: 'Connecter en HTTP',
      copiarAyudaPuente:
        'Copie la commande qui enregistre le serveur dans Claude Code via « wolf mcp » : elle ne contient pas de jeton et reste valable même si WolfCore Dev redémarre. Elle inclut l’alternative HTTP : sa commande fonctionne dans PowerShell et bash ; dans cmd, utilisez le bloc JSON.',
      tokenCambiaPuente:
        'Le jeton change à chaque démarrage du serveur. Les assistants connectés via « wolf mcp » ne sont pas affectés ; un assistant connecté en HTTP cesse de se connecter : changez-le dans Connecter des assistants.',
      reconectar: 'Reconnecter les assistants',
      regenerado: 'Jeton régénéré. Rouvrez vos agents depuis WolfCore Dev.',
    },
  },
};

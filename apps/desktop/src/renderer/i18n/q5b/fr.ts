import type { TextosQ5b } from './es';

/** Ronda Q5b (fr): Agregar un servicio, phpMyAdmin e IA › Local. Misma forma que `es.ts`. */
export const q5bFr: TextosQ5b = {
  agregar: {
    titulo: 'Ajouter un service',
    descripcion:
      'Voici ce que vous n’avez pas encore installé. Choisissez une version et cliquez sur Installer.',
    otraVersion: 'Une autre version ou changer de version ?',
    irVersiones: 'Aller à Versions',
    todoInstalado: 'Tous les services disponibles sont déjà installés.',
    paraQue: {
      nginx: 'Affiche vos sites dans le navigateur. C’est le serveur web recommandé.',
      php: 'Exécute les projets écrits en PHP, comme Laravel ou WordPress.',
      apache: 'Un autre serveur web ; utile si votre projet utilise des fichiers .htaccess.',
      mysql: 'Conserve les données de vos projets ; la base de données la plus utilisée avec PHP.',
      mariadb: 'Alternative libre à MySQL ; convient à presque les mêmes projets.',
      postgresql: 'Base de données avancée, très utilisée avec Laravel, Django et Node.',
      redis: 'Mémoire rapide pour le cache, les sessions et les files de tâches.',
      mongodb:
        'Base de données de documents, pour les projets qui stockent des données de type JSON.',
      mongosh: 'Terminal pour interroger et administrer MongoDB.',
      mailpit: 'Reçoit les e-mails de votre projet sans les envoyer réellement. Recommandé.',
      smtp4dev: 'Boîte de test pour les e-mails de votre projet, avec sa propre fenêtre.',
      inbucket: 'Boîte de test pour les e-mails de votre projet, depuis le navigateur.',
      papercut: 'Boîte de test pour les e-mails de votre projet, pour Windows.',
      ollama: 'Exécute des modèles d’IA sur votre ordinateur, sans internet ni compte.',
      meilisearch: 'Moteur de recherche rapide pour votre projet (par exemple avec Laravel Scout).',
      cloudflared:
        'Donne à un projet une adresse publique temporaire pour le montrer à d’autres personnes.',
      ngrok:
        'La même chose avec votre compte ngrok : une adresse publique pour tester ou partager.',
    },
  },
  pma: {
    abrir: 'Ouvrir phpMyAdmin',
    encenderMotor: 'Démarrez MySQL ou MariaDB pour ouvrir phpMyAdmin.',
    sinProyectos: 'Aucun projet n’utilise encore de base de données MySQL ou MariaDB.',
  },
  iaLocal: {
    cualUso: 'Lequel utiliser ?',
    cualUsoOllama:
      'Ollama est le plus simple : il tourne en arrière-plan et il est recommandé pour commencer.',
    cualUsoLmStudio:
      'LM Studio est une application avec sa propre fenêtre et des modèles GGUF de Hugging Face.',
    motores: 'Moteur d’IA local',
    estados: { encendido: 'Démarré', apagado: 'Arrêté', noInstalado: 'Non installé' },
    irAOllama: 'Aller à IA › Local › Ollama',
    irALmStudio: 'Aller à IA › Local › LM Studio',
  },
};

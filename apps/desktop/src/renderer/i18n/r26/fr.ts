/* Textos de «Recorridos» (R26): pruebas funcionales que se reproducen contra el sitio local. */
import type { TextosR26 } from './es';

export const r26Fr: TextosR26 = {
  recorridos: {
    noMientrasCorre: "Impossible de supprimer pendant l'exécution d'un parcours.",
    paraguas: {
      titulo: 'Vérifier le projet',
      funcionamiento: 'Fonctionnement',
      seguridad: 'Sécurité',
    },
    titulo: 'Parcours',
    intro:
      'Des tests qui parcourent votre site local comme le ferait une personne : chaque étape laisse une capture et, en cas d’échec, nous vous indiquons à quelle étape et comment corriger.',
    aviso:
      'Ils ne s’exécutent que contre le site local du projet. Les identifiants de test sont enregistrés chiffrés à part, jamais dans le fichier du parcours.',
    sinRecorridos: 'Ce projet n’a pas encore de parcours.',
    sinRecorridosNota:
      'Créez-en un ou décrivez-le à l’IA. Ils sont enregistrés sous forme de fichiers .md lisibles dans .wolfcore/recorridos, afin de les versionner avec votre projet.',
    paso: 'étape',
    pasos: 'étapes',
    noSePudoLeer: 'Impossible de lire ce parcours',
    correr: 'Exécuter',
    correrTodos: 'Tout exécuter',
    nuevo: 'Nouveau parcours',
    generarIa: 'Générer avec l’IA',
    probarIa: 'Tester avec l’IA',
    ia: {
      describe: 'Décrivez en langage naturel le parcours que vous voulez tester',
      marcador:
        "Par exemple : aller à /login, saisir l'e-mail et le mot de passe, cliquer «Se connecter» et vérifier que «Tableau de bord» apparaît.",
      generar: 'Générer le parcours',
      generado: 'Parcours généré. Vérifiez-le et testez-le.',
      errorGenerar: 'Impossible de générer un parcours. Essayez de le décrire plus en détail.',
      probar: 'Tester',
      probado: 'Parcours testé et enregistré. Vérifiez-le.',
      errorProbar: "Le test n'a pas pu aboutir. Essayez de le décrire plus en détail.",
      avisoNubePaginas: 'Le contenu de vos pages locales sera envoyé à {proveedor}. Continuer ?',
    },
    informeAgente: 'Fait par « Tester avec l’IA »',
    credenciales: {
      titulo: 'Identifiants de test du projet',
      descripcion:
        'Pour que « Tester avec l’IA » puisse se connecter. Stockés chiffrés sur votre ordinateur ; l’IA ne les référence que par leur nom et ne voit jamais la valeur.',
      campo: 'Nom (p. ex. utilisateur, mot de passe)',
      valor: 'Valeur',
      vacias: 'Aucun identifiant de test pour l’instant.',
    },
    detener: 'Arrêter',
    borrar: 'Supprimer',
    confirmarBorrar:
      'Supprimer le parcours « {nombre} » ? Ses identifiants de test seront également supprimés.',
    corriendo: 'Lecture de « {nombre} »…',
    pasoActual: 'Étape {n}',
    exito: 'Toutes les étapes ont réussi.',
    falloEn: 'Échec à l’étape {n}.',
    rechazado: 'Impossible d’exécuter : {motivo}',
    comoArreglar: 'Comment corriger',
    descripcionPaso: {
      ir: 'Aller à {ruta}',
      pulsar: 'Cliquer sur « {objetivo} »',
      escribir: 'Saisir dans « {campo} »',
      escribirSecreto: 'Saisir un identifiant de test dans « {campo} »',
      verTexto: 'Vérifier que « {texto} » apparaît',
      verEstado: 'Vérifier le code de réponse {codigo}',
      esperar: 'Attendre {ms} ms',
    },
    evidenciaTitulo: 'Captures',
    borrarCapturas: 'Supprimer les captures',
    capturasBorradas: 'Captures supprimées.',
    copiarInforme: 'Copier le rapport',
    informeCopiado: 'Rapport copié.',
    nombreNuevo: 'Nouveau parcours',
    nuevoCreado: 'Parcours créé. Modifiez-le dans .wolfcore/recorridos pour ajouter des étapes.',
    iaProximamente: 'L’aide par IA pour les parcours arrive dans cette même version.',
  },
};

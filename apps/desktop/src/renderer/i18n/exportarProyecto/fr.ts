import type { TextosExportarProyecto } from './es';

export const exportarProyectoFr: TextosExportarProyecto = {
  codigos: {
    'portable.destino_invalido':
      'Choisissez dans la boîte de dialogue où enregistrer le fichier .wolfcore.',
    'portable.sin_carpeta': "Le dossier du projet n'existe plus.",
    'portable.clave_requerida':
      "Un mot de passe est nécessaire : le .env et la base de données chiffrée ne se transportent ou ne s'ouvrent qu'avec lui.",
    'portable.clave_incorrecta':
      "Ce mot de passe n'est pas celui de ce fichier. Rien n'a été modifié sur cet ordinateur.",
    'portable.no_existe': "Le fichier ne se trouve plus à l'emplacement choisi.",
    'portable.danado':
      "Le fichier n'est pas un projet WolfCore Dev valide ou il est endommagé. Rien n'a été modifié.",
    'portable.version_no_soportada':
      "Le fichier a été créé avec une version plus récente de WolfCore Dev (format {version}). Mettez l'application à jour pour l'importer.",
    'portable.demasiado_grande': 'Le projet dépasse la taille maximale autorisée ({maximo}).',
    'portable.demasiados_archivos': 'Le projet contient trop de fichiers (maximum {maximo}).',
    'portable.sin_confirmar': "L'importation doit encore être confirmée.",
    'portable.dominio_ocupado':
      'Le domaine {dominio} est déjà utilisé par un autre projet : choisissez-en un autre.',
    'portable.origen_invalido':
      'Ce fichier ne permet pas de récupérer les fichiers de cette façon.',
    'portable.carpeta_invalida':
      "Ce dossier ne convient pas : choisissez-en un autre qui n'est pas un dossier système, avec un nom sans barre oblique ni point final.",
    'portable.carpeta_en_uso': 'Ce dossier appartient déjà à un autre projet.',
    'portable.carpeta_no_vacia':
      "Le dossier de destination existe déjà et n'est pas vide : choisissez un autre nom ou un autre dossier.",
    'portable.sin_puerto': "Le projet a besoin d'un port et le fichier n'en contient pas.",
    'portable.base_invalida': "Le nom de la base de données n'est pas valide.",
    'portable.base_existe':
      'Une base nommée {nombre} existe déjà : saisissez un autre nom pour ne pas l’écraser.',
    'portable.en_curso': 'Une exportation ou une importation de projet est déjà en cours.',
  },
  ui: {
    menu: 'Exporter le projet…',
    exportar: {
      titulo: (nombre: string) => `Exporter « ${nombre} »`,
      intro:
        "Un seul fichier .wolfcore est enregistré afin d'ouvrir ce projet sur un autre ordinateur avec WolfCore Dev.",
      siempre: 'Toujours inclus',
      siempreTexto:
        'Nom, domaine et extension ; type et framework ; versions de PHP et de Node et extensions PHP ; serveur web, dossier public et options du site (HTTPS, sous-domaines, Xdebug, php.ini personnalisé) ; moteur et version de la base de données.',
      nunca:
        'Les clés de WolfCore Dev, ses jetons et les mots de passe de ses services ne sont jamais inclus.',
      opcional: 'Choisissez ce qu’il faut inclure en plus',
      base: 'Export de la base de données',
      baseDetalle: (nombre: string, tamano: string) => `Base ${nombre} (${tamano}).`,
      baseApagada:
        "La base ne se trouve pas sur un serveur WolfCore Dev démarré : démarrez-le pour pouvoir l'inclure.",
      sinBase: "Ce projet n'a pas de base de données associée.",
      archivos: 'Fichiers du projet',
      archivosDetalle: (total: number, tamano: string, fuera: number) =>
        `${total} fichiers (${tamano}). ${fuera} sont exclus : vendor, node_modules, caches, journaux et fichiers contenant des secrets.`,
      gitConRepositorio:
        "Il n'y a pas de dépôt distant Git : le dossier .git est transporté avec les fichiers.",
      gitSinRepositorio: (remoto: string, rama: string) =>
        `Le dossier .git n'est pas transporté : l'adresse du dépôt distant (${remoto}) et la branche (${rama}) sont enregistrées.`,
      env: 'Fichier .env, chiffré avec un mot de passe',
      envAviso:
        "Le .env peut contenir des mots de passe et des clés. Il n'est transporté que chiffré avec le mot de passe saisi ici ; la personne qui recevra le fichier en aura besoin.",
      envSinMarcar: {
        archivo: 'Si la case est décochée, le modèle .env.example est exporté.',
        claves:
          'Si la case est décochée, seuls les noms des variables sont exportés, sans leurs valeurs.',
        ninguno: "Ce projet n'a pas de .env.",
      },
      clave: 'Mot de passe',
      claveOpcional: 'Mot de passe (facultatif)',
      claveRepetir: 'Répétez le mot de passe',
      claveAyuda:
        "10 caractères minimum. Il n'est enregistré nulle part : si vous l'oubliez, les données chiffrées seront irrécupérables.",
      claveBase:
        "Avec un mot de passe, l'export de la base de données est aussi transporté chiffré.",
      claveCorta: 'Le mot de passe doit comporter au moins 10 caractères.',
      claveDistinta: 'Les deux mots de passe ne correspondent pas.',
      vista: 'Aperçu',
      calculando: 'Calcul en cours…',
      tamano: (tamano: string) => `Taille approximative : ${tamano} avant compression.`,
      entra: {
        datos: 'Données et configuration du projet',
        base: 'Export de la base de données',
        baseCifrada: 'Export de la base de données (chiffré)',
        archivos: (total: number) => `${total} fichiers du projet`,
        repositorio: 'Dossier .git',
        envCifrado: '.env chiffré',
        envEjemplo: 'Modèle du .env, sans secrets',
      },
      exportarBoton: 'Exporter…',
      exportando: 'Exportation en cours…',
      fases: {
        archivos: 'Rassemblement des fichiers…',
        base: 'Export de la base de données…',
        empaquetar: 'Création du fichier…',
      },
      hecho: (archivo: string, tamano: string) => `Projet exporté dans ${archivo} (${tamano}).`,
      avisos: {
        base_no_incluida: "La base de données n'a pas été incluse : elle n'était pas disponible.",
        base_fallo: "Impossible d'exporter la base de données ; le fichier a été créé sans elle.",
        env_no_incluido: "Le .env n'a pas été inclus : le projet n'en possède pas.",
      },
    },
    importar: {
      boton: 'Importer un projet WolfCore…',
      titulo: 'Importer un projet WolfCore',
      soltar: 'Déposez ici le fichier .wolfcore pour l’importer',
      pasos: {
        archivo: 'Fichier',
        archivos: 'Fichiers',
        dominio: 'Domaine',
        requisitos: 'Prérequis',
        opciones: 'Options',
        resumen: 'Récapitulatif',
      },
      archivo: {
        texto:
          "Choisissez le fichier .wolfcore exporté sur un autre ordinateur. Il est entièrement vérifié avant toute modification, et rien de ce qu'il contient n'est jamais exécuté.",
        elegir: 'Choisir un fichier…',
        cambiar: 'Choisir un autre fichier',
        ninguno: 'Aucun fichier choisi.',
        leyendo: 'Lecture et vérification du fichier…',
        origen: (fecha: string, version: string) =>
          `Exporté le ${fecha} avec WolfCore Dev ${version}.`,
        ignoradas: (n: number) =>
          `${n} entrées du fichier qui n'appartiennent pas à un projet seront ignorées.`,
        trae: 'Contenu',
        proyecto: (nombre: string, tipo: string) => `Projet ${nombre} (${tipo})`,
        php: (version: string) => `PHP ${version}`,
        node: (version: string) => `Node.js ${version}`,
        base: (motor: string, nombre: string) => `Base de données ${nombre} (${motor})`,
        baseSinVolcado: 'sans export',
        baseCifrada: 'export chiffré',
        baseEnClaro: 'avec export',
        archivos: (total: number, tamano: string) => `${total} fichiers (${tamano})`,
        sinArchivos: 'Les fichiers du projet ne sont pas inclus.',
        remoto: (remoto: string) => `Dépôt distant Git : ${remoto}`,
        env: {
          cifrado: '.env chiffré avec un mot de passe',
          ejemplo: 'Modèle du .env, sans secrets',
          ninguno: 'Pas de .env',
        },
      },
      archivos: {
        titulo: "D'où proviennent les fichiers du projet ?",
        origenes: {
          paquete: 'Les extraire du fichier',
          clonar: 'Les cloner depuis le dépôt distant Git enregistré',
          carpeta: 'Je les ai déjà dans un dossier de cet ordinateur',
        },
        gitClonarDetalle: (remoto: string, rama: string) => `${remoto} (branche ${rama})`,
        carpetaPadre: 'Dossier dans lequel le projet sera créé',
        carpetaExistente: 'Dossier du projet',
        elegirCarpeta: 'Choisir un dossier…',
        sinCarpeta: 'Aucun dossier choisi.',
        nombre: 'Nom du nouveau dossier',
        nombreInvalido:
          'Saisissez un nom de dossier sans barre oblique, sans deux-points et sans point final.',
        destino: (ruta: string) => `${ruta} sera créé.`,
        noSeToca: "Aucun fichier existant dans ce dossier n'est supprimé ni écrasé.",
      },
      dominio: {
        titulo: 'Domaine sur cet ordinateur',
        nombre: 'Nom',
        ocupado: (original: string) =>
          `${original} est déjà utilisé par un autre projet de cet ordinateur : un autre nom est proposé.`,
        resultado: (dominio: string) => `Le projet s'ouvrira sur ${dominio}.`,
        invalido: 'Saisissez un nom composé de lettres, de chiffres ou de tirets.',
        faltaConfirmar: 'Cochez la case pour confirmer cette extension.',
      },
      requisitos: {
        texto:
          "Voici ce dont le projet a besoin sur cet ordinateur. Vous pouvez installer dès maintenant ce qui manque, ou continuer et l'installer plus tard depuis Services.",
        seguirSin:
          "Il reste quelque chose à installer : le projet sera créé, mais ne s'ouvrira pas tant que ce n'est pas installé.",
      },
      opciones: {
        titulo: "Que faire lors de l'importation",
        base: 'Restaurer la base de données',
        baseNombre: 'Nom de la base sur cet ordinateur',
        baseNoSePisa: "Une base déjà existante n'est jamais écrasée.",
        baseNombreInvalido:
          'Utilisez uniquement des lettres, des chiffres, des tirets et des tirets bas (64 au maximum).',
        env: 'Utiliser le .env du fichier',
        envAjuste:
          "Le .env est adapté à cet ordinateur (adresse du site, serveur et port de la base de données), avec une copie préalable s'il existait déjà.",
        envEjemplo:
          'Sans le .env du fichier, le modèle est utilisé et vous devrez en renseigner les valeurs.',
        clave: 'Mot de passe du fichier',
        claveAyuda:
          "Celui saisi lors de l'exportation. Il est nécessaire pour le .env et pour la base de données chiffrée.",
        composer: 'Exécuter composer install',
        npm: 'Exécuter npm install',
        sinScripts:
          "Par sécurité, l'installation se fait sans exécuter les scripts du projet. Examinez le code et exécutez-les vous-même si vous lui faites confiance.",
        confirmar:
          'Je comprends que le projet sera créé sur cet ordinateur avec le contenu du fichier.',
        importarBoton: 'Importer le projet',
        faltaClave:
          'Saisissez le mot de passe du fichier ou décochez le .env et la base de données.',
        faltaConfirmar: 'Cochez la case de confirmation.',
      },
      progreso: {
        titulo: 'Importation du projet…',
        noCierre: "Ne fermez pas WolfCore Dev tant que l'opération n'est pas terminée.",
        fases: {
          validar: 'Vérification du fichier…',
          archivos: 'Préparation des fichiers…',
          env: 'Préparation du .env…',
          sitio: 'Création du site…',
          base: 'Restauration de la base de données…',
          dependencias: 'Installation des dépendances…',
        },
      },
      resumen: {
        listo: (dominio: string) => `Le projet a été importé sur ${dominio}.`,
        parcial: "L'importation s'est terminée avec des points à vérifier.",
        sinSitio: "Les fichiers sont dans leur dossier, mais le site n'a pas pu être créé.",
        carpeta: (ruta: string) => `Dossier : ${ruta}`,
        copiaEnv: (ruta: string) => `Copie du .env précédent : ${ruta}`,
        hecho: 'Ce qui est prêt',
        falta: 'Ce qu’il reste à faire',
        nadaPendiente: 'Il ne reste rien en attente.',
        pasos: {
          archivos: 'Fichiers du projet',
          env: 'Fichier .env',
          sitio: 'Site et domaine',
          base: 'Base de données',
          composer: 'composer install',
          npm: 'npm install',
        },
        estados: { listo: 'Terminé', omitido: 'Non effectué', fallo: 'Échec' },
        motivos: {
          no_pedido: 'non demandé',
          no_viene: "le fichier ne l'inclut pas",
          sin_servidor: "aucun serveur de ce moteur n'est installé",
          base_existe: "une base portant ce nom existait déjà et n'a pas été modifiée",
          sin_sitio: "le site n'a pas été créé",
          sin_env: "le projet n'a pas de .env",
          ya_habia_env: 'le dossier contenait déjà un .env et il a été conservé',
          sin_composer_json: "il n'y a pas de composer.json",
          sin_package_json: "il n'y a pas de package.json",
          error: 'une erreur est survenue',
        },
        pendientes: {
          confiar:
            "Le projet provient d'un autre ordinateur et n'est pas approuvé : examinez son code et marquez-le comme approuvé pour utiliser ses commandes et ses processus.",
          subdominios:
            "Les sous-domaines n'ont pas été créés : ajoutez-les dans Modifier le projet.",
          extensiones_php: (lista: string) =>
            `Activez ces extensions PHP que le projet utilisait : ${lista}.`,
          php_ini:
            'Certains réglages de php.ini du fichier n’ont pas été appliqués par sécurité : examinez-les dans Modifier le projet.',
          xdebug: 'Xdebug est arrivé désactivé : activez-le dans Modifier le projet si nécessaire.',
          apache: "Le projet utilisait Apache, qui n'est pas installé : il a été créé avec Nginx.",
          env_revisar: 'Renseignez les valeurs du .env : il a été créé à partir du modèle.',
          wp_config: 'Vérifiez les informations de la base de données dans wp-config.php.',
          dependencias: 'Installez les dépendances du projet (Composer ou npm).',
          sin_scripts:
            'Les dépendances ont été installées sans exécuter de scripts : exécutez-les vous-même si vous faites confiance au projet.',
          usuario_bd:
            "Impossible de créer l'utilisateur dédié de la base de données : le .env conserve le précédent.",
          repositorio_sin_remoto:
            'Le dépôt Git est arrivé sans dépôt distant ni hooks : configurez le dépôt distant si nécessaire.',
        },
        abrir: 'Ouvrir le site',
      },
      siguiente: 'Suivant',
      atras: 'Retour',
    },
  },
};

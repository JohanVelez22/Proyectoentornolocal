import type { TextosRetos } from './tipos';

/** Explicaciones y preguntas de los retos en este idioma, traducidas del inglés. */
export const retosFr: TextosRetos = {
  'js-typeof-null': {
    explicacion:
      'typeof null renvoie "object" : c\'est un bug historique de JavaScript conservé pour la compatibilité.',
  },
  'js-suma-texto': {
    explicacion:
      'Si l\'un des opérandes de + est une chaîne, + concatène : 1 devient "1" et le résultat est "12".',
  },
  'js-length': {
    explicacion: "length est le nombre d'éléments : 3. Les indices vont de 0 à 2.",
  },
  'js-join': {
    explicacion:
      "join assemble les éléments en une seule chaîne avec le séparateur indiqué. split fait l'inverse (sur une chaîne).",
  },
  'js-const': {
    explicacion:
      'Une const ne peut pas être réaffectée : la ligne 2 lève une TypeError. Utilisez let si la valeur change.',
  },
  'js-coma-flotante': {
    explicacion:
      "Les nombres sont en virgule flottante binaire : 0.1 + 0.2 donne 0.30000000000000004, donc ce n'est pas égal à 0.3.",
  },
  'js-sort': {
    explicacion:
      'sort() sans fonction compare comme des chaînes : "10" passe avant "2". Pour des nombres : sort((a, b) => a - b).',
  },
  'js-bloque': {
    explicacion:
      "let a une portée de bloc : le x entre les accolades est une autre variable. À l'extérieur, il vaut toujours 5.",
  },
  'js-filter': {
    explicacion:
      'filter renvoie un nouveau tableau avec les éléments qui passent le test. map les transformerait tous ; find ne renvoie que le premier.',
  },
  'js-undefined-prop': {
    explicacion:
      "usuario.direccion vaut undefined et lire .calle sur undefined lève une TypeError. usuario.direccion?.calle l'évite.",
  },
  'js-multiplica-texto': {
    explicacion:
      'Contrairement à +, l\'opérateur * convertit toujours en nombres : "5" * "2" vaut 10.',
  },
  'js-typeof-nan': {
    explicacion:
      'NaN (« not a number ») est, curieusement, une valeur de type number. Utilisez Number.isNaN() pour le détecter.',
  },
  'js-var-timeout': {
    explicacion:
      "var ne crée pas une variable par itération : quand les timeouts s'exécutent, la boucle est terminée et i vaut 3. Avec let, on afficherait 0 1 2.",
  },
  'js-microtarea': {
    explicacion:
      "Le then d'une promesse résolue s'exécute comme une microtâche, une fois le code courant terminé : d'abord a et c, puis b.",
  },
  'js-spread': {
    explicacion:
      'La syntaxe de décomposition (...) copie les propriétés de original ; la edad écrite ensuite la remplace.',
  },
  'js-await': {
    explicacion:
      'Une fonction async renvoie une promesse : à la ligne 4, il manque await (const valor = await cargar();). Sans lui, on affiche « [object Promise]1 ».',
  },
  'py-len': {
    explicacion: 'len compte les caractères : h, o, l, a font 4.',
  },
  'py-division-entera': {
    explicacion:
      '// est la division entière : 7 // 2 vaut 3. La division normale 7 / 2 donnerait 3.5.',
  },
  'py-repetir': {
    explicacion: 'Multiplier une chaîne par un entier la répète : "ab" trois fois.',
  },
  'py-append': {
    explicacion:
      "append ajoute à la fin de la liste. Les listes Python n'ont pas de push ; add appartient aux ensembles et insert demande aussi une position.",
  },
  'py-dos-puntos': {
    explicacion: 'Il manque les deux-points à la fin du if (ligne 2) : if edad >= 18:',
  },
  'py-indice-negativo': {
    explicacion: 'Les indices négatifs comptent depuis la fin : -1 est le dernier élément.',
  },
  'py-bool-vacio': {
    explicacion: 'Une chaîne vide est falsy en Python, comme 0, None, [] et {}.',
  },
  'py-potencia': {
    explicacion:
      "** est l'exponentiation. En Python, ^ est le OU exclusif bit à bit, pas une puissance.",
  },
  'py-str-int': {
    explicacion:
      'On ne peut pas additionner une chaîne et un int (TypeError à la ligne 4). Utilisez f"Total: {total}" ou str(total).',
  },
  'py-flotante': {
    explicacion:
      'Comme dans la plupart des langages, 0.1 + 0.2 donne 0.30000000000000004. Utilisez math.isclose() pour comparer des décimaux.',
  },
  'py-comprension-if': {
    explicacion: 'i % 2 vaut 1 (vrai) pour les nombres impairs : de 0 à 4, il reste 1 et 3.',
  },
  'py-sorted': {
    explicacion:
      "sorted() renvoie une nouvelle liste et laisse l'originale intacte. numeros.sort() la modifierait (et renverrait None).",
  },
  'py-defecto-mutable': {
    explicacion:
      "La valeur par défaut [] est créée une seule fois, à la définition de la fonction, et partagée entre les appels. Utilisez lista=None et créez-la à l'intérieur.",
  },
  'py-referencia': {
    explicacion:
      'b = a ne copie pas la liste : les deux noms pointent vers la même. Utilisez a.copy() ou list(a) pour la copier.',
  },
  'py-items': {
    explicacion:
      "items() fournit des paires (clé, valeur) qui sont dépaquetées dans nombre et edad. entries n'existe pas en Python.",
  },
  'py-global': {
    explicacion:
      "En affectant contador dans la fonction, elle devient locale, donc la ligne 3 la lit avant qu'elle ait une valeur (UnboundLocalError). Il faut global contador.",
  },
  'php-strlen': {
    explicacion: 'strlen renvoie la longueur de la chaîne : 4.',
  },
  'php-suma-texto': {
    explicacion:
      'En PHP, + est toujours une addition : la chaîne numérique "5" devient 5. Les chaînes se concatènent avec le point (.).',
  },
  'php-interpolacion': {
    explicacion:
      'Entre guillemets doubles, PHP remplace les variables. Avec des guillemets simples, on afficherait « Hola $nombre ».',
  },
  'php-count': {
    explicacion:
      "count() compte les éléments d'un tableau. strlen est pour les chaînes ; length et size ne sont pas des fonctions PHP.",
  },
  'php-punto-y-coma': {
    explicacion:
      "Il manque le point-virgule à la fin de la ligne 2. PHP signale la ligne 3 (« unexpected token echo ») parce que c'est là qu'il s'en aperçoit.",
  },
  'php-division': {
    explicacion:
      "/ renvoie un float quand la division n'est pas exacte : 2.5. Utilisez intdiv(10, 4) pour la division entière.",
  },
  'php-comparacion-8': {
    explicacion:
      'Depuis PHP 8, comparer un nombre avec une chaîne non numérique les compare comme des chaînes : "0" n\'est pas "a". En PHP 7, cela donnait true.',
  },
  'php-precedencia-punto': {
    explicacion:
      "Depuis PHP 8, + et - sont prioritaires sur le point : 3 + 2 est calculé d'abord, puis le résultat est concaténé. En PHP 7, c'était une erreur de type.",
  },
  'php-array-filter': {
    explicacion:
      "=== compare la valeur et le type : les nombres pairs ont un reste de 0. Un seul = serait une affectation et c'est ici une erreur de syntaxe.",
  },
  'php-argumentos': {
    explicacion:
      "doble() a besoin d'un argument et la ligne 5 l'appelle sans aucun : ArgumentCountError.",
  },
  'php-repeat': {
    explicacion:
      'str_repeat répète « ab » deux fois et strtoupper met « c » en majuscule ; le point les assemble.',
  },
  'php-referencia-foreach': {
    explicacion:
      'Après le premier foreach, $v reste une référence vers $a[2]. Le second foreach écrit chaque valeur dans $a[2] : 1, puis 2, puis lui-même (2). Faites unset($v) après un foreach par référence.',
  },
  'php-intdiv': {
    explicacion:
      'intdiv(7, 2) vaut 3 et % est prioritaire sur le point : 7 % 3 vaut 1. Résultat « 3 1 ».',
  },
  'php-null-coalescing': {
    explicacion:
      "?? renvoie la valeur de gauche si elle existe et n'est pas null ; sinon, celle de droite.",
  },
  'php-promocion': {
    explicacion:
      'La promotion de propriétés du constructeur (PHP 8) déclare et affecte $x simplement en écrivant sa visibilité : public int $x.',
  },
  'php-privada': {
    explicacion:
      'La propriété est private : on ne peut pas la lire en dehors de la classe (ligne 6, « Cannot access private property »). Ajoutez une méthode getNombre() ou rendez-la public.',
  },
  'sql-count': {
    explicacion:
      'COUNT(*) compte toutes les lignes, y compris celles qui contiennent des NULL : 4.',
  },
  'sql-where': {
    explicacion: 'WHERE ne garde que les lignes de Cali : celle de Luis.',
  },
  'sql-count-distinct': {
    explicacion: 'DISTINCT supprime les doublons : Bogotá, Cali et Medellín font 3.',
  },
  'sql-completa-where': {
    explicacion:
      "WHERE filtre les lignes. HAVING filtre les groupes (après GROUP BY) ; IF et WHEN n'ont pas leur place ici.",
  },
  'sql-order-by': {
    explicacion: 'Il manque BY : on écrit ORDER BY nombre (ligne 4).',
  },
  'sql-count-columna': {
    explicacion: "COUNT(colonne) ignore les NULL : Juan n'a pas d'âge, donc le résultat est 3.",
  },
  'sql-group-by': {
    explicacion:
      'GROUP BY crée un groupe par ville ; Bogotá a 2 clients et arrive en premier dans le tri décroissant.',
  },
  'sql-igual-null': {
    explicacion:
      "Rien n'est égal à NULL (pas même NULL) : la comparaison est inconnue et aucune ligne n'est renvoyée. Écrivez WHERE edad IS NULL.",
  },
  'sql-avg': {
    explicacion:
      "AVG ignore les NULL : (30 + 25 + 41) / 3 = 32. Certains moteurs l'affichent 32.0.",
  },
  'sql-having': {
    explicacion:
      "Pour filtrer sur le résultat d'une fonction d'agrégation (COUNT) après GROUP BY, on utilise HAVING.",
  },
  'sql-coalesce': {
    explicacion:
      "COALESCE renvoie la première valeur qui n'est pas NULL : l'âge de Juan est NULL, donc le résultat est 0.",
  },
  'sql-join-suma': {
    explicacion:
      'JOIN associe chaque commande à son client ; Ana a deux commandes (100 + 50) et la plus grande somme.',
  },
  'sql-left-join': {
    explicacion:
      'LEFT JOIN conserve tous les clients : Ana apparaît deux fois (deux commandes) et Luis, Eva et Juan une fois chacun : 5 lignes.',
  },
  'sql-in-subconsulta': {
    explicacion:
      'La sous-requête renvoie plusieurs lignes (1, 1, 3) : il faut IN. Avec =, la plupart des moteurs échouent car ils attendent une seule valeur.',
  },
  'sql-agregado-where': {
    explicacion:
      "Les fonctions d'agrégation ne peuvent pas être utilisées dans WHERE (ligne 3). Utilisez une sous-requête : WHERE edad > (SELECT AVG(edad) FROM clientes).",
  },
  'sql-group-by-columna': {
    explicacion:
      "nombre n'est ni dans GROUP BY ni dans une fonction d'agrégation (ligne 1) : PostgreSQL et MySQL (avec ONLY_FULL_GROUP_BY, le mode par défaut) le rejettent. SQLite l'autorise, mais le nom qu'il choisit est arbitraire.",
  },
  'git-init': {
    explicacion: 'git init crée le dossier .git avec un dépôt vide.',
    pregunta: 'Quelle commande crée un nouveau dépôt dans le dossier courant ?',
  },
  'git-status': {
    explicacion:
      "git status résume l'état : modifications non indexées et indexées, et nouveaux fichiers.",
    pregunta:
      'Quelle commande montre quels fichiers ont changé et lesquels sont indexés pour le commit ?',
  },
  'git-commit-m': {
    explicacion: "-m (ou --message) donne le message sans ouvrir l'éditeur.",
    pregunta: 'Faire un commit avec son message sur la même ligne :',
  },
  'git-push': {
    explicacion:
      "git push envoie vos commits vers le dépôt distant. pull et fetch font l'inverse : ils téléchargent.",
    pregunta: 'Quelle commande envoie vos commits vers la branche distante ?',
  },
  'git-switch-c': {
    explicacion:
      "git switch -c crée la branche et bascule dessus. Avec checkout, c'était git checkout -b.",
    pregunta: 'Créer une branche et basculer dessus en une seule étape :',
  },
  'git-fetch': {
    explicacion: "fetch ne fait que télécharger ; pull, c'est fetch + merge (ou rebase).",
    pregunta:
      'Quelle commande télécharge les modifications distantes SANS les fusionner dans votre branche ?',
  },
  'git-restore': {
    explicacion:
      'git restore fichier ramène le fichier à la version indexée ou au dernier commit. reset --hard annulerait TOUT le travail.',
    pregunta: 'Annuler les modifications NON indexées de app.js :',
  },
  'git-restore-staged': {
    explicacion:
      "--staged retire seulement le fichier de l'index ; les modifications restent dans le dossier de travail.",
    pregunta: "Retirer app.js de l'index sans perdre ses modifications :",
  },
  'git-stash': {
    explicacion: 'git stash les met de côté ; git stash pop les récupère.',
    pregunta:
      'Mettre de côté des modifications en cours pour changer de branche et les retrouver plus tard :',
  },
  'git-log-oneline': {
    explicacion:
      "--oneline affiche l'identifiant court et le titre de chaque commit. -1 n'afficherait que le dernier.",
    pregunta: "Afficher l'historique avec une ligne par commit :",
  },
  'git-reset-soft': {
    explicacion:
      "--soft fait reculer la branche d'un commit et garde les modifications indexées. --hard les supprimerait ; revert créerait un autre commit.",
    pregunta:
      'Annuler le dernier commit (pas encore publié) en gardant ses modifications indexées :',
  },
  'git-revert': {
    explicacion:
      "revert crée un nouveau commit avec les modifications inverses : l'historique partagé ne change pas, donc personne ne perd de travail.",
    pregunta: "Annuler un commit DÉJÀ publié sans réécrire l'historique :",
  },
  'git-resuelto': {
    explicacion:
      'git add indexe la version résolue ; ensuite git commit (ou git merge --continue) termine la fusion.',
    pregunta:
      "Après avoir modifié un fichier en conflit pendant un merge, qu'est-ce qui le marque comme résolu ?",
  },
  'git-amend': {
    explicacion:
      "--amend remplace le dernier commit ; ne l'utilisez pas sur des commits déjà partagés.",
    pregunta: 'Modifier le message du dernier commit (pas encore publié) :',
  },
  'git-cherry-pick': {
    explicacion:
      'cherry-pick applique les modifications de ce commit sous forme de nouveau commit sur votre branche.',
    pregunta: "Ramener un seul commit d'une autre branche vers la branche courante :",
  },
  'git-diff-staged': {
    explicacion:
      "git diff seul compare le dossier de travail avec l'index ; --staged (ou --cached) compare l'index avec le dernier commit.",
    pregunta: "Voir ce qui a changé entre l'index et le dernier commit :",
  },
};

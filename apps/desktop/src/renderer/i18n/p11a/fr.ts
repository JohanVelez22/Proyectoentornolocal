import type { TextosP11a } from './es';

/** P11a (fr). Misma forma que `es.ts`. */
export const p11aFr: TextosP11a = {
  buscar: {
    abrirUbicacion: 'Ouvrir l’emplacement',
    mas: 'Plus d’actions',
    copiarRuta: 'Copier le chemin',
    rutaCopiada: 'Chemin copié',
    abrirTerminal: 'Ouvrir un terminal ici',
    comprimir: 'Compresser…',
    descomprimir: 'Décompresser…',
    atajos:
      '↑ ↓ pour se déplacer ; Entrée ouvre le fichier dans l’éditeur ou affiche le dossier dans l’explorateur ; Échap annule ou revient au texte.',
    filtrosActivos:
      'Des filtres sont actifs (fichiers seulement ou ignorer aussi) : ils excluent peut-être ce que vous cherchez.',
    buscarSinFiltros: 'Rechercher sans filtres',
  },
  comprimir: {
    titulo: 'Compresser des fichiers et des dossiers',
    ayuda:
      'L’archive est toujours un nouveau fichier : aucune archive existante n’est écrasée et les liens ne sont pas suivis.',
    pasos: {
      origen: 'Éléments à compresser',
      opciones: 'Options',
      crear: 'Créer',
    },
    zona: 'Déposez ici des fichiers ou des dossiers',
    faltaOrigen: 'Ajoutez au moins un fichier ou un dossier.',
    formato: 'Format',
    noDisponible: 'indisponible sur cet ordinateur',
    nivel: 'Niveau de compression',
    niveles: {
      sin: 'Sans compression (stockage seul)',
      rapido: 'Rapide',
      normal: 'Normal',
      maximo: 'Maximum (plus lent)',
    },
    contrasena: 'Mot de passe (facultatif)',
    repetir: 'Répétez le mot de passe',
    noCoinciden: 'Les mots de passe ne correspondent pas.',
    contrasenaAyuda:
      'Chiffrement AES-256. Le mot de passe n’est enregistré nulle part : si vous l’oubliez, le contenu est irrécupérable. Les noms des fichiers restent visibles.',
    contrasenaSoloZip: 'Le mot de passe n’est disponible que pour le format ZIP.',
    partes: 'Diviser en parties',
    sinDividir: 'Ne pas diviser',
    personalizado: 'Autre taille…',
    tamParte: 'Taille de chaque partie (Mo)',
    partesAyuda:
      'Des fichiers .001, .002… sont créés. Pour les ouvrir, choisissez l’un d’eux dans Décompresser : ils sont réunis automatiquement.',
    excluir: 'Exclure (facultatif)',
    excluirAyuda: 'Noms ou motifs séparés par des virgules. Exemple : node_modules, *.log',
    atras: 'Retour',
    siguiente: 'Suivant',
    crear: 'Compresser…',
    comprimiendo: 'Compression…',
    cancelar: 'Annuler',
    resumenElementos: 'Éléments',
    resumenContrasena: 'Mot de passe',
    si: 'Oui (AES-256)',
    no: 'Non',
    progreso: '{hechos} fichiers sur {total} · {bytes} sur {totalBytes}',
    dividiendo: 'Division en parties…',
    listo: 'Archive créée : {archivo}',
    listoPartes: 'Créée en {n} parties. La première est {archivo}',
    excluidos: 'Exclus par vos motifs : {n}.',
    cancelado: 'Annulé. Aucun fichier n’a été créé.',
    abrirCarpeta: 'Ouvrir le dossier',
    otro: 'Compresser autre chose',
  },
  ayuda: {
    errorTitulo: 'Opération impossible',
    pedir: 'Demander de l’aide à Zen-Pas',
    pregunta:
      'En utilisant « {herramienta} » dans WolfCore Dev, j’ai obtenu cette erreur : « {error} ». Que signifie-t-elle et comment la corriger ?',
  },
  descomprimir: {
    ayuda:
      'Choisissez une archive ou déposez-la ici. Avant d’extraire, vous pouvez voir son contenu, cocher ce qu’il faut extraire et vérifier qu’elle n’est pas endommagée. Rien n’est écrit hors du dossier de destination.',
    formatos:
      'Ouvre les ZIP (même avec mot de passe), 7z, RAR, tar, tar.gz, tar.bz2, tar.xz et tar.zst, ainsi que les archives en plusieurs parties (.001, .002…). Les 7z et RAR protégés par mot de passe ne peuvent pas être ouverts ici.',
    pasos: {
      archivo: 'Archive',
      contenido: 'Contenu et options',
      extraer: 'Extraire',
    },
    cifradas:
      'Certaines entrées sont protégées par mot de passe : saisissez-le pour extraire ou tester.',
    contrasena: 'Mot de passe',
    faltaContrasena: 'Saisissez le mot de passe de l’archive.',
    conCandado: 'protégé par mot de passe',
    soloMarcado: 'Extraire uniquement les éléments cochés',
    marcados: 'Cochés : {n}',
    marcarTodo: 'Tout cocher',
    desmarcarTodo: 'Tout décocher',
    faltaSeleccion: 'Cochez au moins un élément.',
    colMarca: 'Extraire',
    probar: 'Tester',
    probando: 'Test en cours…',
    pruebaOk: 'Aucune erreur : {archivos} vérifiés ({bytes}).',
    pruebaMal: 'L’archive est endommagée. Entrées en erreur : {n}.',
    pruebaCancelada: 'Test annulé.',
    conflictos: 'Si un fichier existe déjà',
    politica: {
      preguntar: 'Demander avant d’écraser',
      sobrescribir: 'Écraser',
      renombrar: 'Conserver les deux (renommer le nouveau)',
      omitir: 'Ignorer ceux qui existent déjà',
    },
    renombrados: 'Renommés pour ne rien écraser : {n}.',
    saltados: 'Ignorés car ils existaient déjà : {n}.',
    abrirCarpeta: 'Ouvrir le dossier',
    nombresTar:
      'Pour 7z, RAR et tar, les lettres accentuées peuvent s’afficher mal dans cette liste ; à l’extraction, les noms sont corrects.',
  },
  origen: {
    sinMarca:
      'Ce fichier était marqué comme téléchargé depuis Internet, mais le dossier de destination n’accepte pas cette marque (c’est le cas des lecteurs FAT, exFAT ou réseau) : {n} fichiers sont restés sans elle et Windows n’avertira pas à leur ouverture. Vérifiez-les avant de les ouvrir ou de les exécuter.',
  },
  errores: {
    'herramientas.descomprimir_contrasena': 'Le mot de passe est incorrect.',
    'herramientas.descomprimir_falta_contrasena':
      'L’archive est protégée par mot de passe : saisissez-le pour continuer.',
    'herramientas.descomprimir_partes': 'Il manque une partie de l’archive : {nombre}.',
    'herramientas.descomprimir_seleccion': 'Rien n’est coché pour l’extraction.',
    'herramientas.comprimir_formato': 'Cet ordinateur ne peut pas créer d’archives {formato}.',
    'herramientas.comprimir_sin_confirmar': 'La compression n’a pas été confirmée.',
    'herramientas.comprimir_invalido': 'Une option de compression n’est pas valide.',
    'herramientas.comprimir_contrasena_formato':
      'Le mot de passe n’est pris en charge que pour le format ZIP.',
    'herramientas.comprimir_partes':
      'Il y aurait plus de {maximo} parties : choisissez une taille de partie plus grande.',
    'herramientas.comprimir_fallo': 'Impossible de créer l’archive : {detalle}',
    'herramientas.comprimir_ocupado': 'Une compression est déjà en cours.',
  },
};

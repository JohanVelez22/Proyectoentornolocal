import { r21Fr } from '../r21/fr';
import type { TextosQa022 } from './es';

/** Ronda de QA 0.2.2 (fr). Misma forma que `es.ts`. */
export const qa022Fr: TextosQa022 = {
  soltar: {
    enHerramienta: 'Déposez pour l’utiliser dans « {nombre} »',
    noAdmite:
      '« {nombre} » n’accepte pas les fichiers déposés. Utilisez son bouton pour choisir le fichier.',
  },
  vozATexto: {
    cargando: 'Vérification du programme et des modèles installés…',
    falloEstado: 'Impossible de vérifier ce qui est installé.',
  },
  listaComas: {
    escaparSinComillas:
      'Ne s’applique que si le résultat a des guillemets. Choisissez-les dans la liste des guillemets.',
  },
  palabrasClave: {
    editorPdf:
      'fusionner joindre combiner diviser scinder pivoter tourner signer signature annoter surligner pages',
    conversor:
      'convertir transformer exporter fusionner diviser pivoter word excel document tableur',
    captura: 'enregistrer enregistrement ecran video capturer capture rogner',
    cripto: 'chiffrer encoder decoder empreinte hash identifiant jeton',
    infoArchivo: 'somme verifier controle taille type proprietes hash',
    contrasenas: 'generer mot de passe securise robustesse aleatoire',
    miRed: 'reseau vitesse appareils ordinateurs connexion routeur',
    puertos: 'port occupe processus tuer fermer terminer ecoute',
    imagenes:
      'image photo redimensionner mettre a l echelle compresser reduire convertir icone favicon vectoriser ameliorer',
    comprimir: 'compresser archiver reduire optimiser joindre',
    descomprimir: 'extraire decompresser desarchiver ouvrir archive',
    vozATexto: 'transcrire transcription dicter audio enregistrement sous-titres',
    textoAVoz: 'lire a voix haute narrer parler voix off audio',
    imagenATexto: 'reconnaitre texte numeriser extraire lire photo document',
    buscar: 'rechercher trouver remplacer texte fichiers',
    diff: 'comparer differences changements versions',
    qr: 'code generer lien scanner mobile',
    entorno: 'variables d environnement chemin versions installees',
    limpiezaDisco: 'liberer espace supprimer temporaires dechets cache',
    usoDisco: 'espace occupe gros dossiers',
    tiempo: 'date heure horodatage convertir fuseau horaire',
    agenda: 'calendrier evenements rappel rendez-vous reunion taches',
    terminalRemota: 'serveur connecter distant console',
    compartir: 'partager envoyer lien public transferer fichiers',
    editor: 'modifier editer ouvrir fichier texte code',
    grabadorTerminal: r21Fr.terminal.claves,
    grabadorVoz: r21Fr.voz.claves,
  },
  servicios: {
    integrado: 'intégré à WolfCore Dev',
    nadaEncendido: 'Aucun service ni tunnel n’est démarré.',
  },
  fortaleza: {
    porQue: 'Pourquoi',
    comoMejorar: 'Comment l’améliorer',
    tiempo: 'Temps estimé pour le casser si une base de données le contenant fuite : {tiempo}.',
    menosDeUnSegundo: 'moins d’une seconde',
    siglos: 'des siècles',
  },
  analizadorUrl: {
    dominioReal: 'Domaine réel',
    avisoImitacion: 'Attention : le domaine réel est {dominio}, mais il semble imiter {marca}.',
    motivos: {
      marcaEnSubdominio:
        'Le nom de la marque est placé devant, comme sous-domaine d’un autre domaine.',
      cifrasPorLetras: 'Il utilise des chiffres à la place des lettres (1 pour l, 0 pour o…).',
      marcaEnOtroDominio:
        'Le domaine mélange la marque avec d’autres mots et n’est pas le domaine officiel.',
    },
    avisoTld:
      'Le domaine se termine par .{tld}, une extension très utilisée dans les liens trompeurs. Vérifiez qu’il est bien ce qu’il prétend être.',
  },
  descomprimir: {
    archivos: {
      one: '{n} fichier',
      few: '{n} fichiers',
      many: '{n} fichiers',
      other: '{n} fichiers',
    },
    carpetas: {
      one: '{n} dossier',
      few: '{n} dossiers',
      many: '{n} dossiers',
      other: '{n} dossiers',
    },
    resumen: '{archivos} et {carpetas}',
    cancelado: 'Annulé. Ce qui était déjà extrait reste dans {ruta} ({archivos}, {bytes}).',
    listo: 'Extrait dans {ruta} : {archivos} ({bytes}).',
  },
  inicio: {
    ningunServicio: 'Aucun service installé · En installer un',
  },
  areaJuego: {
    cargarEjemplo: 'Charger un exemple',
    elijaUno: 'Choisissez-en un…',
    instaleRuntime: 'Installez {lenguaje} dans Services › Versions pour pouvoir exécuter.',
  },
  websocket: {
    noConecta:
      'Connexion impossible. Vérifiez l’adresse, le port et que le serveur est démarré (code {codigo}).',
    perdida:
      'La connexion a été perdue sans fermeture propre. Vérifiez que le serveur tourne toujours (code {codigo}).',
  },
  cripto: {
    ayudaHash:
      'Un hash est une empreinte du texte : toujours la même pour le même texte, et il ne permet pas de le retrouver. Il sert à vérifier qu’un fichier ou une donnée n’a pas changé.',
    ayudaBcrypt:
      'bcrypt est le hash pour stocker des mots de passe : lent à dessein et différent à chaque fois. Le coût fixe sa durée (10–12 est l’usage).',
    ayudaCodificar:
      'Base64 et l’encodage d’URL changent la façon d’écrire un texte, ils ne le protègent pas : n’importe qui peut les défaire.',
    ayudaGenerar:
      'Identifiants uniques (UUID) pour les bases de données et les tests, et un mot de passe aléatoire rapide.',
    ayudaJwt:
      'Un JWT est un laissez-passer signé utilisé par de nombreuses API. Ici, on lit son contenu ; la signature n’est pas vérifiée.',
    masContrasenas: 'Besoin de mesurer la robustesse ou de plus d’options ?',
    abrirContrasenas: 'Ouvrir Mots de passe',
  },
  ocr: {
    sinImagen: 'Choisissez, collez ou déposez d’abord une image.',
    sinIdiomaElegido: 'Cochez au moins une langue pour lire.',
    masIdiomas: 'Plus de langues…',
  },
  idioma: {
    parcialDetalle: 'Environ {porcentaje} traduit ; ce qui manque s’affiche en anglais.',
  },
  versiones: {
    finProximo: 'Fin du support {cuando}',
    noRecomendada:
      'Cette série ne recevra bientôt plus de correctifs de sécurité : déconseillée pour les nouveaux projets.',
  },
  agentes: {
    detalles: 'Détails',
    programa: 'Programme',
    configuracion: 'Fichier de configuration',
  },
  diff: {
    marcadorOriginal: 'Collez ici le texte d’origine…',
    marcadorModificado: 'Collez ici la version modifiée…',
  },
  clienteHttp: {
    escribaUrl: 'Saisissez une URL pour envoyer la requête.',
  },
};

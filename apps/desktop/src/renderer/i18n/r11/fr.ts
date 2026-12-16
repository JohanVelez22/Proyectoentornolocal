import type { TextosR11 } from './es';

/** Ronda del 11 de diciembre (fr). Misma forma que `es.ts`. */
export const r11Fr: TextosR11 = {
  pdf: {
    pistaEditar: 'Double-clic, Entrée ou un clic s’il est déjà sélectionné pour modifier le texte',
    editarTexto: 'Modifier le texte',
    editarTextoAyuda:
      'Écrire dans le texte ou la note sélectionnés (aussi par double-clic ou Entrée)',
    cambiadoTitulo: "Le PDF a changé en dehors de l'éditeur",
    cambiadoTexto: (nombre: string) =>
      `Un autre programme a modifié, déplacé ou supprimé ${nombre} depuis que vous l'avez ouvert ici. Rien n'a encore été enregistré : si vous le remplacez maintenant, cette modification sera perdue.`,
    cambiadoOpciones:
      "Le plus sûr est d'enregistrer votre travail comme copie. « Recharger » reprend ce qui se trouve maintenant sur le disque et abandonne ce que vous avez modifié ici. « Remplacer quand même » enregistre d'abord une copie de ce qui se trouve maintenant sur le disque.",
    cambiadoCopia: 'Enregistrer comme copie…',
    cambiadoRecargar: 'Recharger',
    cambiadoReemplazar: 'Remplacer quand même',
  },
  redes: {
    tipos: { wifi: 'Wi-Fi', ethernet: 'Câble', otro: 'Autre réseau' },
    recomendada: 'recommandé',
    sinSalida: 'sans accès à Internet',
    elegir:
      'Cet ordinateur est connecté à plusieurs réseaux. Choisissez celui où se trouve aussi le téléphone.',
    consejo:
      "Le téléphone doit être sur le même réseau Wi-Fi que cet ordinateur (pas en données mobiles ni sur le réseau invité). Les adresses d'un VPN ne sont pas proposées : le téléphone ne peut pas les atteindre.",
  },
  disco: {
    progreso: (hechas: number, total: number) => `${hechas} catégories sur ${total} analysées`,
    encontrado: (x: string) => `Trouvé jusqu’à présent : ${x}`,
    detenerYVer: 'Arrêter et voir ce qui a été trouvé',
    incompleto:
      "Recherche incomplète : ce qui a été trouvé jusqu’à présent s’affiche. « Plus d'options de nettoyage » analyse tout.",
  },
  sandbox: {
    intro:
      'Windows Sandbox est un Windows jetable à l’intérieur de votre ordinateur : essayez un programme d’installation, un script ou un fichier douteux et, à la fermeture, tout ce qui s’est passé à l’intérieur est effacé.',
    comprobar: 'Vérifier à nouveau',
    comprobando: 'Vérification de Windows Sandbox…',
    estados: {
      disponible: 'Prêt à l’emploi',
      'no-activada': 'Non activé',
      'reinicio-pendiente': 'Redémarrage nécessaire',
      'virtualizacion-apagada': 'Virtualisation désactivée',
      'edicion-home': 'Non inclus dans Windows Home',
      'no-windows': 'Uniquement sous Windows',
    },
    motivos: {
      'no-windows': 'Windows Sandbox n’existe que sous Windows.',
      'edicion-home':
        'Windows Sandbox n’est fourni qu’avec Windows Pro, Enterprise et Education. Votre ordinateur utilise Windows Home ; il ne peut donc pas être activé ici.',
      'no-activada':
        'Windows Sandbox est inclus dans votre Windows, mais la fonctionnalité n’est pas activée. Vous pouvez l’activer depuis Outils › Windows Sandbox.',
      'reinicio-pendiente':
        'Windows Sandbox est déjà activé : il faut redémarrer l’ordinateur pour pouvoir l’utiliser.',
      'virtualizacion-apagada':
        'La virtualisation du processeur est désactivée dans le BIOS/UEFI, et Windows Sandbox en a besoin.',
    },
    irActivar: 'Activer dans Outils',
    homeTitulo: 'Windows Home n’inclut pas Windows Sandbox',
    homeTexto:
      'Microsoft ne l’inclut que dans Windows Pro, Enterprise et Education. Il n’y a rien à activer sous Home : pour l’utiliser, vous devriez passer à Windows Pro.',
    verHomeAPro: 'Voir « Home vers Pro »',
    activarTitulo: 'Activer Windows Sandbox',
    activarIntro:
      'Votre Windows l’inclut, mais il est désactivé. WolfCore Dev l’active avec DISM, l’outil officiel de Windows : Windows vous demandera une fois l’autorisation d’administrateur, puis il faudra redémarrer.',
    activar: 'Activer Windows Sandbox',
    activando: 'Activation de la fonctionnalité (cela peut prendre quelques minutes)…',
    dlgTitulo: 'Activer Windows Sandbox ?',
    dlgOrden: 'La commande suivante sera exécutée avec l’autorisation d’administrateur :',
    dlgEfecto:
      'Elle active uniquement la fonctionnalité « Bac à sable Windows » ; rien d’autre ne change. Pour l’utiliser, il faut redémarrer l’ordinateur, et le redémarrage n’est jamais automatique.',
    dlgEntiendo: 'Je comprends que Windows demandera l’autorisation d’administrateur',
    dlgBoton: 'Activer',
    resActivado: 'Windows Sandbox est activé. Redémarrez l’ordinateur pour commencer à l’utiliser.',
    resCancelado: 'L’autorisation d’administrateur a été annulée. Rien n’a été modifié.',
    resTiempo:
      'L’autorisation d’administrateur n’a pas reçu de réponse à temps. Rien n’a été modifié.',
    resFallo:
      'Windows n’a pas pu activer la fonctionnalité. Les étapes ci-dessous indiquent ce qui s’est passé.',
    reinicioTitulo: 'Redémarrer l’ordinateur',
    reinicioTexto:
      'Windows termine l’installation de Windows Sandbox au redémarrage. Enregistrez votre travail avant ; revenez ensuite ici : il sera détecté automatiquement.',
    reiniciarAhora: 'Redémarrer maintenant',
    masTarde: 'Plus tard',
    recordatorio: 'Après le redémarrage, revenez à cet outil : Windows Sandbox sera prêt.',
    programado: 'L’ordinateur redémarrera dans une minute.',
    horaReinicio: 'Heure du redémarrage :',
    cancelarReinicio: 'Annuler le redémarrage',
    reinicioCancelado: 'Redémarrage annulé.',
    dlgReinicioTitulo: 'Redémarrer l’ordinateur maintenant ?',
    dlgReinicioTexto:
      'L’ordinateur redémarrera dans 60 secondes. Enregistrez votre travail ; vous pouvez annuler depuis ici avant que cela n’arrive.',
    dlgReinicioBoton: 'Redémarrer dans 60 s',
    virtTexto:
      'Activez la virtualisation dans le BIOS/UEFI de l’ordinateur (elle s’appelle généralement Intel VT-x, AMD-V ou SVM), puis vérifiez à nouveau.',
    usarTitulo: 'Que voulez-vous ouvrir ?',
    vacio: 'Un Windows vide',
    vacioAyuda:
      'Sans aucun de vos dossiers : pour télécharger et essayer quelque chose à partir de zéro.',
    conCarpeta: 'Avec un de vos dossiers',
    conCarpetaAyuda: 'Le dossier est visible dans le Sandbox ; en lecture seule par défaut.',
    elegirCarpeta: 'Choisir un dossier…',
    cambiarCarpeta: 'Changer…',
    escritura: 'Autoriser le Sandbox à modifier le dossier',
    avisoEscritura:
      'Avec l’écriture, ce que vous exécutez à l’intérieur peut modifier ou supprimer des fichiers de ce dossier sur votre ordinateur. Laissez-le en lecture seule, sauf si vous en avez besoin.',
    dondeEsta: 'À l’intérieur, le dossier apparaît sur le Bureau sous le nom « Carpeta ».',
    abrir: 'Ouvrir Windows Sandbox',
    faltaCarpeta: 'Choisissez d’abord le dossier.',
    confirmarVacio: 'Un Windows jetable s’ouvrira sans aucun de vos dossiers.',
    confirmarCarpeta: (carpeta: string) =>
      `Un Windows jetable s’ouvrira avec le dossier « ${carpeta} » en lecture seule.`,
    confirmarCarpetaEscritura: (carpeta: string) =>
      `Un Windows jetable s’ouvrira avec le dossier « ${carpeta} » EN ÉCRITURE : ce que vous exécutez à l’intérieur pourra le modifier.`,
  },
  chat: {
    irAlFinal: 'Aller à la fin',
    irAlFinalNuevos: (n: number) =>
      n === 1 ? 'Aller à la fin : 1 nouveau message' : `Aller à la fin : ${n} nouveaux messages`,
  },
};

import type { TextosP4 } from './es';

/** P4b (fr). Misma forma que `es.ts`. */
export const p4Fr: TextosP4 = {
  alarma: {
    titulo: 'Rappel',
    mas: (n: number) => `+${n} de plus`,
    silenciar: 'Couper le son',
    cerrar: 'Fermer',
    cerrarAyuda: 'Fermer la fenêtre (le rappel reste en attente dans l’Agenda)',
    nuevaHora: 'Nouvelle heure',
    aplazar: 'Reporter',
    volver: 'Retour',
    hecho: 'Terminé',
    posponer: (m: number) => `Reporter de ${m} min`,
    otraHora: 'Autre heure',
    fallo: 'Action impossible. Essayez depuis l’Agenda.',
    horaInvalida: 'Choisissez une date et une heure futures.',
  },
  historial: {
    titulo: 'Historique des conversations',
    buscar: 'Rechercher dans l’historique',
    sinResultados: 'Aucune conversation ne correspond.',
    borrarTitulo: 'Supprimer la conversation',
    borrarTexto: (titulo: string) => `Supprimer « ${titulo} » ? Cette action est irréversible.`,
    borrar: 'Supprimer',
    cancelar: 'Annuler',
  },
  temas: {
    marcar: 'Marquer comme favori',
    quitar: 'Retirer des favoris',
    lleno: 'Vous avez déjà 5 favoris : retirez-en un pour en marquer un autre',
  },
  recordatorio: {
    previoTitulo: 'Rappel à venir',
    falta: (min: number): string =>
      min >= 1440 ? 'Dans 1 jour' : min >= 60 ? 'Dans 1 heure' : 'Dans 10 minutes',
    motivo: 'Motif',
    motivoMarcador: 'À quoi il sert (facultatif)',
    avisosPrevios: 'Prévenir avant',
    antes: (min: number): string =>
      min >= 1440 ? '1 jour avant' : min >= 60 ? '1 heure avant' : '10 minutes avant',
    tono: 'Sonnerie',
    probarTono: 'Tester',
  },
  avisos: {
    verEnGit: 'Voir dans Git',
    verActualizacion: 'Voir la mise à jour',
  },
  telegram: {
    accionAgenda: 'Créer, modifier et supprimer des rappels de l’Agenda',
  },
  ajustes: {
    titulo: 'Historique, dépôts et e-mail',
    descripcion:
      'Ce qui est conservé de vos conversations, si les changements distants de vos dépôts sont surveillés et si les avis importants arrivent aussi par e-mail.',
    historialTitulo: 'Historique des conversations',
    historial: 'Enregistrer l’historique du Chat et de Zen-Pas',
    historialAyuda:
      'Il est enregistré sur cet ordinateur, sans clés ni pièces jointes. Désactivé, les nouvelles conversations sont oubliées à la fermeture de l’application ; celles déjà enregistrées restent jusqu’à ce que vous les supprimiez.',
    remotosTitulo: 'Changements distants dans les dépôts',
    remotos: 'Prévenir des nouveaux commits sur le dépôt distant',
    remotosAyuda:
      'Interroge (git fetch) les projets qui sont un dépôt avec un distant, avec les identifiants que Git possède déjà sur cet ordinateur. Vos fichiers ne sont pas modifiés.',
    cada: 'Vérifier toutes les',
    comprobar: 'Vérifier maintenant',
    nunca: 'Pas encore vérifié.',
    ultima: (fecha: string) => `Dernière vérification : ${fecha}.`,
    conCambios: (n: number) => `Projets avec de nouveaux commits : ${n}.`,
    sinCambios: 'Aucun nouveau commit.',
    correoTitulo: 'Avis par e-mail',
    correoAyuda:
      'Facultatif. Envoie par e-mail la nouvelle version de WolfCore Dev, les changements distants et les rappels, avec un fournisseur SMTP de l’écran Courrier. Le mot de passe reste chiffré dans ce fournisseur.',
    correo: 'Envoyer les avis par e-mail',
    pausado:
      'En pause après plusieurs échecs consécutifs. Vérifiez le fournisseur et envoyez un test.',
    sinProveedores: 'Aucun fournisseur SMTP pour l’instant. Ajoutez-en un dans l’écran Courrier.',
    abrirCorreo: 'Ouvrir Courrier',
    proveedor: 'Fournisseur SMTP',
    faltaProveedor: 'Choisissez un fournisseur',
    sinClave:
      'Le fournisseur choisi n’a pas de mot de passe enregistré. Enregistrez-le dans l’écran Courrier.',
    faltaPara: 'Saisissez et enregistrez l’adresse qui recevra les avis.',
    para: 'Envoyer à',
    paraMarcador: 'vous@exemple.com',
    paraInvalido: 'Saisissez une adresse e-mail valide.',
    sinCambiosPara: 'Aucun changement à enregistrer.',
    guardar: 'Enregistrer',
    guardado: 'Adresse enregistrée.',
    categorias: {
      alarmas: 'Rappels et alarmes',
      version: 'Nouvelle version de WolfCore Dev',
      repos: 'Changements distants dans les dépôts',
    },
    probar: 'Envoyer un test',
    probarTitulo: 'Envoyer un e-mail de test',
    probarTexto: (para: string) =>
      `Un e-mail de test sera envoyé à ${para} avec le fournisseur choisi.`,
    probarEnviar: 'Envoyer',
    probarOk: (para: string) => `E-mail de test envoyé à ${para}.`,
    probarFallo: 'Le test n’a pas pu être envoyé',
    errorGuardar: 'Enregistrement impossible',
  },
};

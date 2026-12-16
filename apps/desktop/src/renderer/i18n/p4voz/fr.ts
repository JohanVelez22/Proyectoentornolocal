import type { TextosP4Voz } from './es';

/** P4a (fr). Misma forma que `es.ts`. */
export const p4vozFr: TextosP4Voz = {
  lista: {
    titulo: 'Toutes les voix',
    intro:
      'Une seule liste avec les voix de cet ordinateur et, si vous configurez un fournisseur, celles du cloud. Filtrez par fournisseur, par langue ou par lieu de génération du son.',
    filtroProveedor: 'Fournisseur',
    filtroIdioma: 'Langue',
    filtroOrigen: 'Lieu de génération',
    todosProveedores: 'Tous les fournisseurs',
    todosIdiomas: 'Toutes les langues',
    origenTodos: 'Cet ordinateur et le cloud',
    origenLocal: 'Uniquement sur cet ordinateur',
    origenNube: 'Uniquement dans le cloud',
    proveedores: {
      local: 'Voix naturelles (Kokoro et Piper)',
      windows: 'Voix de Windows',
      azure: 'Azure AI Speech',
      elevenlabs: 'ElevenLabs',
    },
    recomendada: 'Recommandée',
    recomendadaAyuda: 'La voix la plus naturelle disponible pour cette langue.',
    variosIdiomas: 'Plusieurs langues',
    generos: { f: 'Féminine', m: 'Masculine' },
    enEquipo: 'Sur cet ordinateur',
    enNube: 'Cloud',
    enNubeAyuda: 'Le texte lu quitte cet ordinateur pour aller chez le fournisseur.',
    escuchar: 'Écouter',
    detener: 'Arrêter',
    usar: 'Utiliser',
    enUso: 'Utilisée',
    falta: {
      programa: 'Il manque le programme de voix',
      descarga: 'Pas encore téléchargée',
      configurar: '{proveedor} n’est pas configuré',
    },
    descargar: 'Télécharger',
    instalarPrograma: 'Installer le programme',
    configurar: 'Configurer',
    vacia: 'Aucune voix ne correspond à ces filtres.',
    mostrarMas: 'Afficher {n} de plus',
    actualizar: 'Actualiser',
    errorNube: 'Impossible d’obtenir les voix de {proveedor} : {motivo}',
    noSuena: 'Impossible de lire le son.',
    sinVozLocal: {
      licencia:
        'Il n’y a pas de voix locale pour {idioma} : celles qui existent n’ont pas de licence autorisant l’usage commercial. Utilisez une voix de Windows ou un fournisseur de voix.',
      motor:
        'Il n’y a pas de voix locale pour {idioma} : le programme de voix ne le prononce pas encore bien. Utilisez une voix de Windows ou un fournisseur de voix.',
      ninguna:
        'Il n’existe pas encore de voix locale pour {idioma} qui puisse être proposée. Utilisez une voix de Windows ou un fournisseur de voix.',
    },
    windowsNota:
      'Les voix de Windows sont déjà sur l’ordinateur : rien n’est téléchargé et rien n’en sort. Les voix naturelles du Narrateur n’apparaissent pas, car Windows ne les propose pas aux autres applications.',
  },
  proveedores: {
    titulo: 'Fournisseurs de voix',
    intro:
      'Ils sont facultatifs. Sans aucun fournisseur configuré, tout est lu avec les voix de cet ordinateur.',
    azureAyuda:
      'Utilisez la région et une clé de votre ressource Azure AI Speech (par exemple, la région eastus).',
    elevenAyuda: 'Utilisez une clé d’API de votre compte ElevenLabs.',
    region: 'Région',
    clave: 'Clé',
    claveNueva: 'Collez la clé ici',
    claveGuardada: 'Enregistrée et chiffrée. Saisissez-en une autre pour la changer.',
    aviso:
      'Avec une voix de {proveedor}, le texte lu est envoyé à {destino}. Les chemins et ce qui ressemble à une clé ne sont pas envoyés. Cela peut avoir un coût sur votre compte.',
    acepto: 'Je comprends que le texte quitte cet ordinateur',
    guardar: 'Enregistrer',
    quitar: 'Retirer',
    confirmarQuitar: 'Retirer {proveedor} et effacer sa clé de cet ordinateur ?',
    guardado: '{proveedor} a été enregistré.',
    quitado: '{proveedor} a été retiré avec sa clé.',
    estado: {
      listo: 'Prêt à l’emploi',
      sinRegion: 'Il manque la région',
      sinClave: 'Il manque la clé',
      sinAceptar: 'L’avis n’est pas accepté',
      sinConfigurar: 'Non configuré',
    },
    motivo: {
      region: 'Saisissez la région de votre ressource.',
      regionForma: 'La région s’écrit en minuscules et sans espaces, comme eastus.',
      clave: 'Collez la clé.',
      aviso: 'Cochez la case de l’avis.',
    },
  },
  grupos: { windows: 'Voix de Windows', azure: 'Azure AI Speech', elevenlabs: 'ElevenLabs' },
};

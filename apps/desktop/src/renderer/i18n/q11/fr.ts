import type { TextosQ11 } from './es';

/** Ronda Q11 (fr): modo «Hablar», regla del Chat y guardar código. Misma forma que `es.ts`. */
export const q11Fr: TextosQ11 = {
  hablar: {
    boton: 'Parler',
    abrir: 'Converser à la voix',
    parar: 'Arrêter',
    pararAyuda: 'Terminer la conversation vocale (Échap)',
    region: 'Conversation vocale',
    estados: {
      escuchando: 'À l’écoute…',
      transcribiendo: 'Transcription…',
      pensando: 'Réflexion…',
      hablando: 'Réponse à voix haute…',
    },
    pistas: {
      escuchando: 'Parlez quand vous voulez ; l’envoi se fait quand vous vous taisez.',
      transcribiendo: 'Conversion de votre voix en texte.',
      pensando: 'Préparation de la réponse. Parlez pour interrompre.',
      hablando: 'Parlez pour interrompre.',
    },
    manosLibres: 'Mains libres',
    manosLibresAyuda: 'À la fin de la réponse, l’écoute reprend toute seule.',
    nivel: 'Niveau du micro',
    noEntendido: 'Je n’ai pas compris. Vous pouvez répéter.',
    detenido: {
      silencio: 'Je n’ai rien entendu depuis un moment et j’ai arrêté d’écouter.',
      microfono:
        'Impossible d’utiliser le micro. Vérifiez qu’il est branché et que Windows l’autorise.',
      pausa: 'Lisez l’avis à l’écran puis appuyez de nouveau sur Parler.',
      error: 'La conversation vocale s’est arrêtée à cause d’une erreur.',
    },
    sinTranscripcionTitulo: 'La reconnaissance vocale manque',
    sinTranscripcionTexto:
      'Pour parler à l’assistant, il faut convertir votre voix en texte. Configurez-la dans IA › Voix ; avec un modèle local, elle fonctionne sans internet.',
    configurar: 'Configurer la reconnaissance vocale',
    vozSistema:
      'La réponse utilise la voix du système. Pour une voix plus naturelle, choisissez une voix neuronale dans IA › Voix.',
    soloTexto:
      'Cet ordinateur n’a pas de voix pour lire à voix haute : la réponse s’affichera seulement à l’écran.',
    cerrar: 'Fermer',
  },
  chat: {
    fueraDeNormas:
      'Cette question sort des règles du Chat. Pour de l’aide sur WolfCore Dev, demandez à Zen-Pas.',
    abrirZenPas: 'Ouvrir Zen-Pas',
    guardarArchivo: 'Enregistrer dans un fichier',
    guardarArchivoAyuda: 'Enregistrer ce code dans un fichier de votre ordinateur',
    archivoGuardado: 'Fichier enregistré.',
    pegarAyuda: 'Collez des captures avec Ctrl+V ou glissez des fichiers dans la conversation.',
  },
};

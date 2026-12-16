/** Textos de «Reportar un problema» (fr); la forma de referencia es `reporte/es.ts`. */
import type { reporteEs } from './es';

export const reporteFr: typeof reporteEs = {
  boton: 'Signaler un problème',
  esteError: 'Signaler ce problème',
  titulo: 'Signaler un problème',
  intro:
    'Racontez-nous ce qui s’est passé avec vos mots. Rien n’est envoyé d’ici : vous copiez le texte et le collez sur la page des signalements de GitHub.',
  publico:
    'Les signalements sont publics : tout le monde peut les lire. N’écrivez ni mots de passe, ni clés, ni données de vos clients.',
  cuenta: 'Pour publier le signalement, il faut un compte GitHub (gratuit).',
  hacia: 'Que faisiez-vous ?',
  haciaEjemplo: 'Par exemple : je démarrais MySQL depuis Services.',
  esperaba: 'Que deviez-vous obtenir ?',
  esperabaEjemplo: 'Par exemple : que MySQL reste allumé.',
  paso: 'Que s’est-il passé en réalité ?',
  pasoEjemplo: 'Par exemple : un message d’erreur est apparu et il est resté éteint.',
  incluir: 'Inclure le résumé technique (recommandé)',
  incluirAyuda:
    'Il contient la version de WolfCore Dev, celle de votre système, vos services et les dernières erreurs. Il ne contient ni votre nom d’utilisateur, ni chemins, projets, domaines, adresses IP ou e-mails.',
  vista: 'Voici tout ce qui sera copié',
  vistaAyuda:
    'Lisez-le avant de copier. Ce qui semblait privé a déjà été remplacé par des marques comme [ruta] ou [correo].',
  preparando: 'Préparation du résumé technique…',
  sinResumen:
    'Le résumé technique n’a pas pu être préparé. Vous pouvez copier le signalement sans lui.',
  copiarAbrir: 'Copier et ouvrir GitHub',
  soloCopiar: 'Copier seulement',
  copiado: 'Texte copié',
  copiadoPegar: 'Collez-le sur la page qui s’est ouverte (Ctrl+V) et publiez-le là-bas.',
  faltaTexto: 'Écrivez au moins ce qui s’est passé.',
  encabezados: {
    hacia: 'Ce que je faisais',
    esperaba: 'Ce que j’attendais',
    paso: 'Ce qui s’est passé',
    sinRespuesta: '(sans réponse)',
  },
  resumen: {
    titulo: 'Résumé technique',
    sistema: 'Système',
    servicios: 'Services',
    sinVersion: 'sans version',
    encendido: 'allumé',
    apagado: 'éteint',
    iniciando: 'démarrage',
    error: 'en erreur',
    externo: 'externe',
    errores: 'Dernières erreurs de cette session',
    sinErrores: 'aucune',
    sinCodigo: 'sans code',
  },
  errorEn: 'Dans {herramienta} : {error}',
  guia: {
    boton: 'Guide du débutant',
    inicio: 'Vous préférez le lire pas à pas ?',
    inicioEnlace: 'Ouvrir le guide du débutant',
  },
};

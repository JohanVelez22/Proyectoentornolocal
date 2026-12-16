/** Textos de «Reportar un problema» (en); la forma de referencia es `reporte/es.ts`. */
import type { reporteEs } from './es';

export const reporteEn: typeof reporteEs = {
  boton: 'Report a problem',
  esteError: 'Report this problem',
  titulo: 'Report a problem',
  intro:
    'Tell us what happened in your own words. Nothing is sent from here: you copy the text and paste it on the GitHub reports page.',
  publico:
    'Reports are public: anyone can read them. Do not write passwords, keys or your clients’ data.',
  cuenta: 'You need a GitHub account to publish the report (it is free).',
  hacia: 'What were you doing?',
  haciaEjemplo: 'For example: I was starting MySQL from Services.',
  esperaba: 'What did you expect to happen?',
  esperabaEjemplo: 'For example: MySQL should stay on.',
  paso: 'What actually happened?',
  pasoEjemplo: 'For example: an error notice appeared and it stayed off.',
  incluir: 'Include the technical summary (recommended)',
  incluirAyuda:
    'It has the version of WolfCore Dev, of your system, your services and the latest errors. It does not have your user name, paths, projects, domains, IP addresses or emails.',
  vista: 'This is everything that will be copied',
  vistaAyuda:
    'Read it before copying. Anything that looked private was already replaced by marks such as [ruta] or [correo].',
  preparando: 'Preparing the technical summary…',
  sinResumen: 'The technical summary could not be prepared. You can copy the report without it.',
  copiarAbrir: 'Copy and open GitHub',
  soloCopiar: 'Copy only',
  copiado: 'Text copied',
  copiadoPegar: 'Paste it on the page that opened (Ctrl+V) and publish it there.',
  faltaTexto: 'Write at least what happened.',
  encabezados: {
    hacia: 'What I was doing',
    esperaba: 'What I expected',
    paso: 'What happened',
    sinRespuesta: '(no answer)',
  },
  resumen: {
    titulo: 'Technical summary',
    sistema: 'System',
    servicios: 'Services',
    sinVersion: 'no version',
    encendido: 'on',
    apagado: 'off',
    iniciando: 'starting',
    error: 'with an error',
    externo: 'external',
    errores: 'Latest errors in this session',
    sinErrores: 'none',
    sinCodigo: 'no code',
  },
  errorEn: 'In {herramienta}: {error}',
  guia: {
    boton: 'Beginner’s guide',
    inicio: 'Prefer to read it step by step?',
    inicioEnlace: 'Open the beginner’s guide',
  },
};

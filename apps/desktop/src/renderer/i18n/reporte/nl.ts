/** Textos de «Reportar un problema» (nl); la forma de referencia es `reporte/es.ts`. */
import type { reporteEs } from './es';

export const reporteNl: typeof reporteEs = {
  boton: 'Een probleem melden',
  esteError: 'Dit probleem melden',
  titulo: 'Een probleem melden',
  intro:
    'Vertel in uw eigen woorden wat er gebeurde. Vanaf hier wordt niets verzonden: u kopieert de tekst en plakt die op de meldingenpagina van GitHub.',
  publico:
    'Meldingen zijn openbaar: iedereen kan ze lezen. Schrijf geen wachtwoorden, sleutels of gegevens van uw klanten.',
  cuenta: 'Om de melding te publiceren hebt u een GitHub-account nodig (gratis).',
  hacia: 'Wat was u aan het doen?',
  haciaEjemplo: 'Bijvoorbeeld: ik startte MySQL vanuit Diensten.',
  esperaba: 'Wat had u verwacht?',
  esperabaEjemplo: 'Bijvoorbeeld: dat MySQL aan zou blijven.',
  paso: 'Wat gebeurde er werkelijk?',
  pasoEjemplo: 'Bijvoorbeeld: er verscheen een foutmelding en het bleef uit.',
  incluir: 'Technische samenvatting toevoegen (aanbevolen)',
  incluirAyuda:
    'Bevat de versie van WolfCore Dev, die van uw systeem, uw diensten en de laatste fouten. Bevat niet uw gebruikersnaam, paden, projecten, domeinen, IP-adressen of e-mailadressen.',
  vista: 'Dit is alles wat wordt gekopieerd',
  vistaAyuda:
    'Lees het voordat u kopieert. Wat privé leek, is al vervangen door markeringen zoals [ruta] of [correo].',
  preparando: 'Technische samenvatting voorbereiden…',
  sinResumen:
    'De technische samenvatting kon niet worden voorbereid. U kunt de melding zonder samenvatting kopiëren.',
  copiarAbrir: 'Kopiëren en GitHub openen',
  soloCopiar: 'Alleen kopiëren',
  copiado: 'Tekst gekopieerd',
  copiadoPegar: 'Plak de tekst op de geopende pagina (Ctrl+V) en publiceer hem daar.',
  faltaTexto: 'Schrijf ten minste wat er gebeurde.',
  encabezados: {
    hacia: 'Wat ik aan het doen was',
    esperaba: 'Wat ik verwachtte',
    paso: 'Wat er gebeurde',
    sinRespuesta: '(geen antwoord)',
  },
  resumen: {
    titulo: 'Technische samenvatting',
    sistema: 'Systeem',
    servicios: 'Diensten',
    sinVersion: 'geen versie',
    encendido: 'aan',
    apagado: 'uit',
    iniciando: 'start op',
    error: 'met fout',
    externo: 'extern',
    errores: 'Laatste fouten van deze sessie',
    sinErrores: 'geen',
    sinCodigo: 'zonder code',
  },
  errorEn: 'In {herramienta}: {error}',
  guia: {
    boton: 'Gids voor beginners',
    inicio: 'Leest u het liever stap voor stap?',
    inicioEnlace: 'Gids voor beginners openen',
  },
};

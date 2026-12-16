/** Textos de «Reportar un problema» (it); la forma de referencia es `reporte/es.ts`. */
import type { reporteEs } from './es';

export const reporteIt: typeof reporteEs = {
  boton: 'Segnala un problema',
  esteError: 'Segnala questo problema',
  titulo: 'Segnala un problema',
  intro:
    'Ci racconti con parole sue che cosa è successo. Da qui non viene inviato nulla: lei copia il testo e lo incolla nella pagina delle segnalazioni di GitHub.',
  publico:
    'Le segnalazioni sono pubbliche: chiunque può leggerle. Non scriva password, chiavi né dati dei suoi clienti.',
  cuenta: 'Per pubblicare la segnalazione serve un account GitHub (è gratuito).',
  hacia: 'Che cosa stava facendo?',
  haciaEjemplo: 'Per esempio: avviavo MySQL da Servizi.',
  esperaba: 'Che cosa si aspettava?',
  esperabaEjemplo: 'Per esempio: che MySQL restasse acceso.',
  paso: 'Che cosa è successo davvero?',
  pasoEjemplo: 'Per esempio: è comparso un avviso di errore ed è rimasto spento.',
  incluir: 'Includi il riepilogo tecnico (consigliato)',
  incluirAyuda:
    'Contiene la versione di WolfCore Dev, quella del suo sistema, i suoi servizi e gli ultimi errori. Non contiene il suo nome utente, percorsi, progetti, domini, indirizzi IP né e-mail.',
  vista: 'Questo è tutto ciò che verrà copiato',
  vistaAyuda:
    'Lo legga prima di copiare. Ciò che sembrava privato è già stato sostituito da segni come [ruta] o [correo].',
  preparando: 'Preparazione del riepilogo tecnico…',
  sinResumen:
    'Non è stato possibile preparare il riepilogo tecnico. Può copiare la segnalazione senza.',
  copiarAbrir: 'Copia e apri GitHub',
  soloCopiar: 'Copia soltanto',
  copiado: 'Testo copiato',
  copiadoPegar: 'Lo incolli nella pagina che si è aperta (Ctrl+V) e lo pubblichi lì.',
  faltaTexto: 'Scriva almeno che cosa è successo.',
  encabezados: {
    hacia: 'Che cosa stavo facendo',
    esperaba: 'Che cosa mi aspettavo',
    paso: 'Che cosa è successo',
    sinRespuesta: '(nessuna risposta)',
  },
  resumen: {
    titulo: 'Riepilogo tecnico',
    sistema: 'Sistema',
    servicios: 'Servizi',
    sinVersion: 'senza versione',
    encendido: 'acceso',
    apagado: 'spento',
    iniciando: 'in avvio',
    error: 'con errore',
    externo: 'esterno',
    errores: 'Ultimi errori di questa sessione',
    sinErrores: 'nessuno',
    sinCodigo: 'senza codice',
  },
  errorEn: 'In {herramienta}: {error}',
  guia: {
    boton: 'Guida per principianti',
    inicio: 'Preferisce leggerla passo per passo?',
    inicioEnlace: 'Apri la guida per principianti',
  },
};

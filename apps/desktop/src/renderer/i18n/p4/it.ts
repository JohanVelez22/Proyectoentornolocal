import type { TextosP4 } from './es';

/** P4b (it). Misma forma que `es.ts`. */
export const p4It: TextosP4 = {
  alarma: {
    titulo: 'Promemoria',
    mas: (n: number) => `+${n} altri`,
    silenciar: 'Silenzia',
    cerrar: 'Chiudi',
    cerrarAyuda: 'Chiudi la finestra (il promemoria resta in sospeso nell’Agenda)',
    nuevaHora: 'Nuova ora',
    aplazar: 'Rimanda',
    volver: 'Indietro',
    hecho: 'Fatto',
    posponer: (m: number) => `Posticipa ${m} min`,
    otraHora: 'Altra ora',
    fallo: 'Operazione non riuscita. Riprovi dall’Agenda.',
    horaInvalida: 'Scelga una data e un’ora future.',
  },
  historial: {
    titulo: 'Cronologia delle conversazioni',
    buscar: 'Cerca nella cronologia',
    sinResultados: 'Nessuna conversazione corrisponde.',
    borrarTitulo: 'Elimina la conversazione',
    borrarTexto: (titulo: string) => `Eliminare «${titulo}»? Non si può annullare.`,
    borrar: 'Elimina',
    cancelar: 'Annulla',
  },
  temas: {
    marcar: 'Segna come preferito',
    quitar: 'Rimuovi dai preferiti',
    lleno: 'Ha già 6 preferiti: ne rimuova uno per segnarne un altro',
  },
  recordatorio: {
    previoTitulo: 'Promemoria in arrivo',
    falta: (min: number): string =>
      min >= 1440 ? 'Manca 1 giorno' : min >= 60 ? 'Manca 1 ora' : 'Mancano 10 minuti',
    motivo: 'Motivo',
    motivoMarcador: 'A cosa serve (facoltativo)',
    avisosPrevios: 'Avvisa prima',
    antes: (min: number): string =>
      min >= 1440 ? '1 giorno prima' : min >= 60 ? '1 ora prima' : '10 minuti prima',
    tono: 'Suono',
    probarTono: 'Prova',
  },
  avisos: {
    verEnGit: 'Vedi in Git',
    verActualizacion: 'Vedi l’aggiornamento',
  },
  telegram: {
    accionAgenda: 'Creare, modificare ed eliminare promemoria dell’Agenda',
  },
  ajustes: {
    titulo: 'Cronologia, repository ed e-mail',
    descripcion:
      'Che cosa si conserva delle sue conversazioni, se si controllano le modifiche remote dei suoi repository e se gli avvisi importanti arrivano anche via e-mail.',
    historialTitulo: 'Cronologia delle conversazioni',
    historial: 'Salva la cronologia della Chat e di Zen-Pas',
    historialAyuda:
      'Viene salvata su questo computer, senza chiavi né allegati. Disattivata, le nuove conversazioni si dimenticano alla chiusura dell’app; quelle già salvate restano finché non le elimina.',
    remotosTitulo: 'Modifiche remote nei repository',
    remotos: 'Avvisa dei nuovi commit nel remoto',
    remotosAyuda:
      'Interroga (git fetch) i progetti che sono un repository con remoto, con le credenziali che Git ha già su questo computer. Non modifica i suoi file.',
    cada: 'Controlla ogni',
    comprobar: 'Controlla ora',
    nunca: 'Non ancora controllato.',
    ultima: (fecha: string) => `Ultimo controllo: ${fecha}.`,
    conCambios: (n: number) => `Progetti con nuovi commit: ${n}.`,
    sinCambios: 'Nessun nuovo commit.',
    correoTitulo: 'Avvisi via e-mail',
    correoAyuda:
      'Facoltativo. Invia via e-mail la nuova versione di WolfCore Dev, le modifiche remote e i promemoria, con un provider SMTP della schermata Posta. La password resta cifrata in quel provider.',
    correo: 'Invia gli avvisi via e-mail',
    pausado: 'In pausa dopo diversi errori consecutivi. Controlli il provider e invii una prova.',
    sinProveedores: 'Non ci sono ancora provider SMTP. Ne aggiunga uno nella schermata Posta.',
    abrirCorreo: 'Apri Posta',
    proveedor: 'Provider SMTP',
    faltaProveedor: 'Scelga un provider',
    sinClave: 'Il provider scelto non ha una password salvata. La salvi nella schermata Posta.',
    faltaPara: 'Scriva e salvi l’indirizzo che riceverà gli avvisi.',
    para: 'Invia a',
    paraMarcador: 'lei@esempio.it',
    paraInvalido: 'Scriva un indirizzo e-mail valido.',
    sinCambiosPara: 'Non ci sono modifiche da salvare.',
    guardar: 'Salva',
    guardado: 'Indirizzo salvato.',
    categorias: {
      alarmas: 'Promemoria e sveglie',
      version: 'Nuova versione di WolfCore Dev',
      repos: 'Modifiche remote nei repository',
    },
    probar: 'Invia prova',
    probarTitulo: 'Invia un’e-mail di prova',
    probarTexto: (para: string) =>
      `Verrà inviata un’e-mail di prova a ${para} con il provider scelto.`,
    probarEnviar: 'Invia',
    probarOk: (para: string) => `E-mail di prova inviata a ${para}.`,
    probarFallo: 'Impossibile inviare la prova',
    errorGuardar: 'Impossibile salvare',
  },
};

import type { TextosP11c } from './es';

/** Refuerzos de seguridad (it). Misma forma que `es.ts`. */
export const p11cIt: TextosP11c = {
  codigos: {
    'bd.respaldo_peligroso':
      'Il backup contiene istruzioni di cui un backup non ha bisogno e che possono leggere o scrivere file o eseguire programmi su questo computer ({motivo}). Non è stato ripristinato nulla.',
    'git.config_no_confiable':
      'Il repository porta una configurazione propria ({clave}) che può eseguire programmi su questo computer. Se si fida, selezioni «Mi fido di questo repository» nel progetto.',
    'sitios.carpeta_no_apta':
      'La cartella contiene un carattere ({caracter}) che i server web non accettano in un percorso. Usi una cartella senza $ " ; { }.',
    'proyectos.programa_no_encontrado':
      'Il programma «{nombre}» non è stato trovato nel PATH. Lo installi o scriva il percorso completo nel comando.',
  },
  ui: {
    correo: {
      reintentar: 'Riprova',
      reanudado: 'Avvisi via e-mail ripresi: il prossimo avviso verrà inviato.',
    },
    respaldo: {
      incompleta: 'Incompleta',
      tituloNube: 'Il backup è stato salvato, ma è incompleto',
      tituloCopia: 'L’ultima copia è incompleta',
      intro:
        'Non è entrato tutto ciò che era stato richiesto. Le copie complete precedenti non sono state eliminate.',
      mas: 'E altri {n}.',
      instanciaNoIncluida:
        'I database di {instancia} non sono stati inclusi: l’istanza è spenta o non risponde.',
    },
    mcp: {
      copiarAyuda:
        'Copia il comando che registra il server in Claude Code. Non contiene il token: l’agente lo riceve quando lo apre da WolfCore Dev.',
      tokenCambia:
        'Il token cambia a ogni avvio del server. Un agente aperto in precedenza non si connette più: lo riapra da WolfCore Dev o lo ricolleghi.',
      reconectar: 'Ricollega assistenti',
      regenerado: 'Token rigenerato. Riapra i suoi agenti da WolfCore Dev.',
    },
  },
};

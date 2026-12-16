/** Textos del pulido de la 0.3.0 (it); la forma de referencia es `p12/es.ts`. */
import type { p12Es } from './es';

export const p12It: typeof p12Es = {
  codigos: {
    'bd.env_no_confiado':
      'Perché WolfCore Dev possa modificare il file .env, usi prima «Considera attendibile questo progetto» nella scheda del progetto. Se preferisce, cambi la porta a mano.',
    'tuneles.sitio_no_confiable':
      '{dominio} non è ancora attendibile: usi «Considera attendibile questo progetto» nella scheda del progetto prima di pubblicarlo.',
    'proyectos.no_confiado':
      'Usi «Considera attendibile questo progetto» nella scheda del progetto per eseguire la ricetta.',
    'reverb.no_confiado':
      'Usi «Considera attendibile questo progetto» nella scheda del progetto per accendere Reverb.',
    'tareas.sitio_no_confiado':
      'Usi «Considera attendibile questo progetto» nella scheda del progetto per eseguire le sue attività.',
    'tareas.receta_cambio':
      'La ricetta del progetto è cambiata da quando lo ha considerato attendibile: la riveda e usi di nuovo «Considera attendibile questo progetto».',
    'git.config_no_confiable':
      'Il repository contiene una configurazione propria ({clave}) che può eseguire programmi su questo computer. Se si fida, usi «Considera attendibile questo progetto» nella scheda del progetto.',
  },
  confianza: {
    tareaNoConfiado:
      'Il progetto non è contrassegnato come attendibile: usi «Considera attendibile questo progetto» perché venga eseguita.',
    tunel:
      'Questo progetto non è attendibile: usi «Considera attendibile questo progetto» nella sua scheda per poterlo pubblicare.',
    pruebas:
      'Questo progetto non è attendibile: i suoi test non vengono eseguiti finché non lo considera attendibile.',
    casilla: 'Considera attendibile questo progetto: esegui i suoi passaggi di installazione',
    asistente:
      'Riveda la ricetta e selezioni «Considera attendibile questo progetto» nella procedura guidata per poterla eseguire.',
    importados:
      'Nessun sito importato esegue ricette finché non usa «Considera attendibile questo progetto» nella sua scheda.',
  },
  wsl: {
    intro:
      'Installi Oh My Zsh o Oh My Bash in una distribuzione WSL e scelga il tema. Viene scritto solo un blocco contrassegnato nel suo .zshrc o .bashrc, con anteprima e copia con data. Se non le piace, «Torna all’aspetto precedente» lo riporta com’era.',
    volver: 'Torna all’aspetto precedente',
    volverTema: 'Tornerà il tema «{tema}», quello che aveva prima dell’ultima modifica.',
    volverSinTema:
      'Il tema impostato da WolfCore Dev verrà rimosso e il terminale tornerà all’aspetto che aveva prima.',
    volverConserva:
      'Cambia solo il blocco contrassegnato di WolfCore Dev: ciò che ha scritto dopo nel file viene conservato.',
    volverHecho: 'Fatto: il terminale torna all’aspetto precedente.',
    volverPista: 'Se la modifica non le piace, usi «Torna all’aspetto precedente».',
  },
  telnet: {
    ecoLocal:
      'Questo server non rimanda ciò che scrive, quindi WolfCore Dev lo mostra sullo schermo. Attenzione: se chiede una password, anche questa sarà visibile mentre la scrive.',
  },
};

import type { TextosP7 } from './es';

/** P7 (it). Misma forma que `es.ts`. */
export const p7It: TextosP7 = {
  codigos: {
    'herramientas.juego_solucion_bloqueada':
      'La soluzione viene mostrata dopo {intentos} tentativi. Prima può chiedere un suggerimento.',
    'herramientas.juego_sin_confirmar':
      'Confermi prima di cancellare i progressi: l’operazione non si può annullare.',
  },
  ui: {
    modos: {
      editor: 'Editor libero',
      guiados: 'Sfide guidate',
      repaso: 'Ripasso rapido',
    },
    editor: {
      sqlAyuda:
        'L’SQL viene eseguito su un database SQLite temporaneo in memoria, mai sui suoi database reali. Se le servono tabelle, le crei in «Input standard».',
      goAyuda: 'Go viene compilato prima dell’esecuzione: la prima volta può richiedere più tempo.',
      compilacion: 'Il programma non è stato compilato. Ecco cosa ha detto il compilatore:',
      instalar: 'Installa',
      faltaSql: 'L’SQL usa l’SQLite incluso in Python. Installi Python per usarlo.',
      faltaBash:
        'Bash non si installa da WolfCore Dev: è incluso in Git per Windows (git-scm.com). Lo installi e riapra questo strumento.',
    },
    intro:
      'Scriva un programma che legga l’input e scriva la risposta. Viene eseguito su questo computer con ogni test della sfida e il suo output viene confrontato con quello atteso.',
    marcador: {
      aria: 'I suoi progressi',
      puntos: 'Punti',
      racha: 'Serie di giorni',
      mejor: 'Migliore: {n}',
      retos: 'Sfide superate',
      de: '{a} di {b}',
      insignias: 'Distintivi',
      faltan: 'Mancano {n} punti a {rango}',
      rangoMaximo: 'Grado massimo raggiunto',
    },
    rangos: ['Apprendista', 'Praticante', 'Competente', 'Avanzato', 'Maestro'],
    sonido: 'Suono al superamento di una sfida',
    reiniciar: {
      boton: 'Cancella progressi',
      titulo: 'Cancellare tutti i progressi?',
      texto:
        'Vengono cancellati i punti, le serie, i distintivi e le sfide superate. L’operazione non si può annullare.',
      confirmar: 'Cancella progressi',
      cancelar: 'Annulla',
      hecho: 'Progressi cancellati.',
      motivo: 'Non ci sono ancora progressi da cancellare.',
    },
    mapa: {
      lenguajes: 'Linguaggio',
      aria: 'Sfide di {lenguaje}',
      niveles: {
        n1: 'Base',
        n2: 'Intermedio',
        n3: 'Avanzato',
      },
      estados: {
        superado: 'Superata',
        abierto: 'Disponibile',
        bloqueado: 'Bloccata',
      },
      nodo: 'Sfida {n}: {titulo}. {estado}',
      sinInstalar: 'Non installato',
    },
    reto: {
      cabecera: 'Sfida {n} · {nivel}',
      puntos: '{n} punti',
      enIngles: 'Questo testo non è ancora tradotto nella sua lingua: viene mostrato in inglese.',
      ejemplos: 'Esempi',
      datos: 'Dati di esempio',
      entrada: 'Input',
      esperado: 'Output atteso',
      obtenido: 'Il suo output',
      sinSalida: '(niente)',
      editorAria: 'Codice della sfida',
      comprobar: 'Verifica',
      comprobando: 'Verifica in corso…',
      detener: 'Ferma',
      restablecer: 'Ripristina codice',
      pista: 'Chiedi un suggerimento ({n} di {total})',
      sinPistas: 'Ha già visto tutti i suggerimenti di questa sfida.',
      pistaTitulo: 'Suggerimento {n}',
      pistaCoste: 'Ogni suggerimento toglie il 20 % dei punti della sfida.',
      verSolucion: 'Mostra soluzione',
      solucion: 'Soluzione',
      solucionMotivo: 'Disponibile dopo {n} tentativi.',
      solucionCoste:
        'Se guarda la soluzione prima di superarla, la sfida darà solo il 10 % dei suoi punti.',
      usarSolucion: 'Copia nell’editor',
      vacio: 'Scriva il suo codice prima di verificare.',
      instaleMotivo: 'Installi {lenguaje} per verificare questa sfida.',
      atajo: 'Ctrl+Invio verifica',
      siguiente: 'Sfida successiva',
      bloqueado: 'Superi una delle sfide precedenti per aprire questa.',
    },
    resultado: {
      resumen: '{a} test superati su {b}',
      superado: 'Sfida superata',
      ganados: '+{n} punti',
      yaSuperado: 'Aveva già superato questa sfida: non dà altri punti.',
      compilacion: 'Il programma non è stato compilato',
      detenido: 'Verifica fermata. Non conta come tentativo.',
      prueba: 'Test {n}',
      oculta: 'nascosto',
      estados: {
        pasa: 'Corretto',
        falla: 'Output diverso',
        error: 'Terminato con errore',
        plazo: 'Tempo scaduto',
        detenido: 'Fermato',
        sin_ejecutar: 'Non eseguito',
      },
      error: 'Errore',
      ocultaAyuda: 'I test nascosti non mostrano i loro dati: riveda i casi limite del testo.',
      nuevaInsignia: 'Nuovo distintivo: {nombre}',
      subeRango: 'Nuovo grado: {nombre}',
    },
    insignias: {
      titulo: 'Distintivi',
      obtenida: 'Ottenuto',
      pendiente: 'Da ottenere',
      lista: {
        primerReto: {
          nombre: 'Primo passo',
          como: 'Superi la sua prima sfida.',
        },
        sinPistas: {
          nombre: 'Senza aiuto',
          como: 'Superi 5 sfide senza chiedere suggerimenti.',
        },
        alPrimero: {
          nombre: 'Al primo colpo',
          como: 'Superi 3 sfide al primo tentativo.',
        },
        dificil: {
          nombre: 'Sfida maggiore',
          como: 'Superi una sfida di livello avanzato senza guardare la soluzione.',
        },
        poliglota: {
          nombre: 'Poliglotta',
          como: 'Superi sfide in 3 linguaggi diversi.',
        },
        lenguajeCompleto: {
          nombre: 'Mappa completa',
          como: 'Superi tutte le sfide di un linguaggio.',
        },
        racha3: {
          nombre: 'Costanza',
          como: 'Superi sfide per 3 giorni di seguito.',
        },
        racha7: {
          nombre: 'Settimana completa',
          como: 'Superi sfide per 7 giorni di seguito.',
        },
        puntos100: {
          nombre: '100 punti',
          como: 'Raggiunga 100 punti.',
        },
        puntos300: {
          nombre: '300 punti',
          como: 'Raggiunga 300 punti.',
        },
      },
    },
    cargando: 'Caricamento delle sfide…',
  },
};

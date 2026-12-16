import type { TextosP7 } from './es';

/** P7 (en). Misma forma que `es.ts`. */
export const p7En: TextosP7 = {
  codigos: {
    'herramientas.juego_solucion_bloqueada':
      'The solution is shown after {intentos} attempts. You can ask for a hint first.',
    'herramientas.juego_sin_confirmar':
      'Confirm before deleting your progress: it cannot be undone.',
  },
  ui: {
    modos: {
      editor: 'Free editor',
      guiados: 'Guided challenges',
      repaso: 'Quick review',
    },
    editor: {
      sqlAyuda:
        'SQL runs on a temporary in-memory SQLite database, never on your real databases. If you need tables, create them under “Standard input”.',
      goAyuda: 'Go is compiled before it runs: the first time may take longer.',
      compilacion: 'The program did not compile. This is what the compiler said:',
      instalar: 'Install',
      faltaSql: 'SQL uses the SQLite that ships with Python. Install Python to use it.',
      faltaBash:
        'Bash is not installed from WolfCore Dev: it comes with Git for Windows (git-scm.com). Install it and open this tool again.',
    },
    intro:
      'Write a program that reads the input and prints the answer. It runs on this computer with each test of the challenge, and its output is compared with the expected one.',
    marcador: {
      aria: 'Your progress',
      puntos: 'Points',
      racha: 'Day streak',
      mejor: 'Best: {n}',
      retos: 'Challenges solved',
      de: '{a} of {b}',
      insignias: 'Badges',
      faltan: '{n} points to reach {rango}',
      rangoMaximo: 'Highest rank reached',
    },
    rangos: ['Apprentice', 'Practitioner', 'Competent', 'Advanced', 'Master'],
    sonido: 'Sound when a challenge is solved',
    reiniciar: {
      boton: 'Delete progress',
      titulo: 'Delete all progress?',
      texto: 'Points, streaks, badges and solved challenges are deleted. This cannot be undone.',
      confirmar: 'Delete progress',
      cancelar: 'Cancel',
      hecho: 'Progress deleted.',
      motivo: 'There is no progress to delete yet.',
    },
    mapa: {
      lenguajes: 'Language',
      aria: '{lenguaje} challenges',
      niveles: {
        n1: 'Basic',
        n2: 'Intermediate',
        n3: 'Advanced',
      },
      estados: {
        superado: 'Solved',
        abierto: 'Available',
        bloqueado: 'Locked',
      },
      nodo: 'Challenge {n}: {titulo}. {estado}',
      sinInstalar: 'Not installed',
    },
    reto: {
      cabecera: 'Challenge {n} · {nivel}',
      puntos: '{n} points',
      enIngles:
        'This statement has not been translated into your language yet: it is shown in English.',
      ejemplos: 'Examples',
      datos: 'Sample data',
      entrada: 'Input',
      esperado: 'Expected output',
      obtenido: 'Your output',
      sinSalida: '(nothing)',
      editorAria: 'Challenge code',
      comprobar: 'Check',
      comprobando: 'Checking…',
      detener: 'Stop',
      restablecer: 'Reset code',
      pista: 'Ask for a hint ({n} of {total})',
      sinPistas: 'You have seen every hint for this challenge.',
      pistaTitulo: 'Hint {n}',
      pistaCoste: 'Each hint takes 20% off the points of the challenge.',
      verSolucion: 'Show solution',
      solucion: 'Solution',
      solucionMotivo: 'Available after {n} attempts.',
      solucionCoste:
        'If you look at the solution before solving it, the challenge will give only 10% of its points.',
      usarSolucion: 'Copy to the editor',
      vacio: 'Write your code before checking.',
      instaleMotivo: 'Install {lenguaje} to check this challenge.',
      atajo: 'Ctrl+Enter checks',
      siguiente: 'Next challenge',
      bloqueado: 'Solve one of the previous challenges to open this one.',
    },
    resultado: {
      resumen: '{a} of {b} tests passed',
      superado: 'Challenge solved',
      ganados: '+{n} points',
      yaSuperado: 'You had already solved this challenge: it does not add points again.',
      compilacion: 'The program did not compile',
      detenido: 'Check stopped. It does not count as an attempt.',
      prueba: 'Test {n}',
      oculta: 'hidden',
      estados: {
        pasa: 'Correct',
        falla: 'Different output',
        error: 'Ended with an error',
        plazo: 'Ran out of time',
        detenido: 'Stopped',
        sin_ejecutar: 'Not run',
      },
      error: 'Error',
      ocultaAyuda: 'Hidden tests do not show their data: review the edge cases in the statement.',
      nuevaInsignia: 'New badge: {nombre}',
      subeRango: 'New rank: {nombre}',
    },
    insignias: {
      titulo: 'Badges',
      obtenida: 'Earned',
      pendiente: 'Pending',
      lista: {
        primerReto: {
          nombre: 'First step',
          como: 'Solve your first challenge.',
        },
        sinPistas: {
          nombre: 'No help',
          como: 'Solve 5 challenges without asking for hints.',
        },
        alPrimero: {
          nombre: 'First try',
          como: 'Solve 3 challenges on the first attempt.',
        },
        dificil: {
          nombre: 'Big one',
          como: 'Solve an advanced challenge without looking at the solution.',
        },
        poliglota: {
          nombre: 'Polyglot',
          como: 'Solve challenges in 3 different languages.',
        },
        lenguajeCompleto: {
          nombre: 'Full map',
          como: 'Solve every challenge of one language.',
        },
        racha3: {
          nombre: 'Consistency',
          como: 'Solve challenges 3 days in a row.',
        },
        racha7: {
          nombre: 'Full week',
          como: 'Solve challenges 7 days in a row.',
        },
        puntos100: {
          nombre: '100 points',
          como: 'Reach 100 points.',
        },
        puntos300: {
          nombre: '300 points',
          como: 'Reach 300 points.',
        },
      },
    },
    cargando: 'Loading the challenges…',
  },
};

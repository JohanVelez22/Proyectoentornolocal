/* Textos de «Recorridos» (R26): pruebas funcionales que se reproducen contra el sitio local. */
import type { TextosR26 } from './es';

export const r26En: TextosR26 = {
  recorridos: {
    noMientrasCorre: "You can't delete while a walkthrough is running.",
    paraguas: {
      titulo: 'Review project',
      funcionamiento: 'Functionality',
      seguridad: 'Security',
    },
    titulo: 'Journeys',
    intro:
      'Tests that walk through your local site the way a person would: each step leaves a screenshot and, if something fails, we tell you which step and how to fix it.',
    aviso:
      'They only run against the project’s local site. Test credentials are stored encrypted separately, never inside the journey file.',
    sinRecorridos: 'This project has no journeys yet.',
    sinRecorridosNota:
      'Create one or describe it to the AI. They are saved as readable .md files inside .wolfcore/recorridos, so you can version them with your project.',
    paso: 'step',
    pasos: 'steps',
    noSePudoLeer: 'This journey could not be read',
    correr: 'Run',
    correrTodos: 'Run all',
    nuevo: 'New journey',
    generarIa: 'Generate with AI',
    probarIa: 'Test with AI',
    ia: {
      describe: 'Describe in plain language the walkthrough you want to test',
      marcador:
        'For example: go to /login, type the email and password, click "Sign in" and check that "Dashboard" appears.',
      generar: 'Generate walkthrough',
      generado: 'Walkthrough generated. Review it and try it.',
      errorGenerar: 'Could not generate a walkthrough. Try describing it in more detail.',
      probar: 'Test now',
      probado: 'Walkthrough tested and saved. Review it.',
      errorProbar: "The test couldn't finish. Try describing it in more detail.",
      avisoNubePaginas: "Your local pages' content will be sent to {proveedor}. Continue?",
    },
    informeAgente: 'Made by "Test with AI"',
    credenciales: {
      titulo: 'Project test credentials',
      descripcion:
        'So "Test with AI" can sign in. Stored encrypted on your computer; the AI only references them by name and never sees the value.',
      campo: 'Name (e.g. username, password)',
      valor: 'Value',
      vacias: 'No test credentials yet.',
    },
    detener: 'Stop',
    borrar: 'Delete',
    confirmarBorrar: 'Delete the journey “{nombre}”? Its test credentials will be deleted too.',
    corriendo: 'Replaying “{nombre}”…',
    pasoActual: 'Step {n}',
    exito: 'All steps passed.',
    falloEn: 'Failed at step {n}.',
    rechazado: 'Could not run: {motivo}',
    comoArreglar: 'How to fix it',
    descripcionPaso: {
      ir: 'Go to {ruta}',
      pulsar: 'Click “{objetivo}”',
      escribir: 'Type into “{campo}”',
      escribirSecreto: 'Type a test credential into “{campo}”',
      verTexto: 'Check that “{texto}” appears',
      verEstado: 'Check the response code {codigo}',
      esperar: 'Wait {ms} ms',
    },
    evidenciaTitulo: 'Screenshots',
    borrarCapturas: 'Delete screenshots',
    capturasBorradas: 'Screenshots deleted.',
    copiarInforme: 'Copy report',
    informeCopiado: 'Report copied.',
    nombreNuevo: 'New journey',
    nuevoCreado: 'Journey created. Edit it in .wolfcore/recorridos to add steps.',
    iaProximamente: 'AI help for journeys is coming in this very version.',
  },
};

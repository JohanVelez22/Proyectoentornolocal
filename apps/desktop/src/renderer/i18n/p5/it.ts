import type { TextosP5 } from './es';

/** P5, perfiles de uso (it). Misma forma que `es.ts`. */
export const p5It: TextosP5 = {
  titulo: 'Profilo d’uso',
  descripcion:
    'Scelga quanto vuole avere in vista. Il profilo mostra o nasconde soltanto moduli del menu e strumenti: nulla viene disinstallato e la ricerca (Ctrl+K) trova tutto.',
  pregunta: 'Quanto vuole avere in vista?',
  notaAsistente:
    'Può cambiarlo quando vuole in Impostazioni › Profilo d’uso. Nulla viene disinstallato e Ctrl+K trova tutto.',
  perfiles: {
    novato: {
      nombre: 'Principiante',
      texto: 'Sto iniziando: solo il necessario per creare e aprire i miei siti.',
    },
    intermedio: {
      nombre: 'Intermedio',
      texto: 'Faccio già progetti: aggiunge tunnel, debug, registri e altri strumenti.',
    },
    experto: {
      nombre: 'Esperto',
      texto: 'Voglio tutto: tutti i moduli e tutti gli strumenti.',
    },
    personalizado: {
      nombre: 'Personalizzato',
      texto: 'Decide Lei che cosa si vede, casella per casella.',
    },
  },
  personalizar: 'Scegliere che cosa si vede',
  resumen: (modulos: number, herramientas: number) =>
    `${modulos} moduli e ${herramientas} strumenti in vista`,
  modulos: 'Moduli del menu',
  herramientas: 'Strumenti',
  siempreVisible: 'Sempre visibile',
  motivoEsencial: 'È essenziale per usare l’applicazione: non si può nascondere.',
  notaPersonalizar: 'Selezionando o deselezionando una casella, il profilo diventa Personalizzato.',
  restablecer: 'Ripristina',
  restablecerAyuda: (perfil: string) => `Torna al profilo ${perfil} e scarta le modifiche.`,
  mostrarOcultar: 'Mostra o nascondi strumenti',
  ocultasEnPerfil: (n: number) =>
    n === 1 ? '1 strumento nascosto nel suo profilo' : `${n} strumenti nascosti nel suo profilo`,
  ocultoEnPerfil: 'Nascosto nel suo profilo',
  mostrarEnMenu: (nombre: string) => `Mostra «${nombre}» nel menu`,
  mostrarEnHerramientas: (nombre: string) => `Mostra «${nombre}» in Strumenti`,
  mostrar: 'Mostra',
  errorGuardar: 'Impossibile salvare il profilo',
};

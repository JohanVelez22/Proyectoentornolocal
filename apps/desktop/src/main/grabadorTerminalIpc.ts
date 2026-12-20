/**
 * IPC del grabador de terminal: consolas de ESTE equipo y «Mis grabaciones». Abrir una consola exige
 * `confirmado === true`; la ventana elige la consola de una lista cerrada y la carpeta es la personal,
 * la de un proyecto o una elegida en el diálogo. De las grabaciones solo llega su nombre de archivo.
 */
import { LIMITES_TERMINAL, type Nucleo } from '@pel/core';
import {
  confirmado,
  entero,
  idSesion,
  objeto,
  texto,
  textoOpcional,
  type ContextoTerminalRemota,
} from './terminalRemotaIpc';

export interface ContextoGrabadorTerminal extends ContextoTerminalRemota {
  elegirCarpeta(): Promise<string | null>;
  abrirCarpeta(ruta: string): Promise<unknown>;
}
type Manejador = (n: Nucleo, s: ContextoGrabadorTerminal, ...args: unknown[]) => unknown;

/** Nombre de archivo de una grabación (el núcleo lo vuelve a validar). */
const archivo = (v: unknown): string => texto(v, 200, 'grabación');

/** Una ruta de «Mis grabaciones» vale para reproducirla y subirla. */
function conRuta<T extends { ruta: string }>(s: ContextoGrabadorTerminal, g: T): T {
  s.elegidas.registrar(g.ruta, 'cast');
  return g;
}

export const MANEJADORES_GRABADOR_TERMINAL = {
  'grabadorTerminal.consolas': (n) => n.terminalRemota.consolas(),
  'grabadorTerminal.elegirCarpeta': async (_n, s) => s.elegidas.registrar(await s.elegirCarpeta()),
  'grabadorTerminal.abrir': async (n, s, o, conf) => {
    confirmado(conf);
    const op = objeto(o, 'opciones');
    const sitioId = textoOpcional(op['sitioId'], 100, 'proyecto');
    const carpeta = textoOpcional(op['carpeta'], 1024, 'carpeta');
    const { columnas, filas } = LIMITES_TERMINAL;
    return n.abrirConsolaLocal(
      {
        consola: texto(op['consola'], 40, 'consola'),
        sitioId,
        carpeta: carpeta && !sitioId ? s.elegidas.exigir(carpeta, 'carpeta') : null,
        columnas: entero(op['columnas'], columnas.min, columnas.max, 'columnas'),
        filas: entero(op['filas'], filas.min, filas.max, 'filas'),
        titulo: textoOpcional(op['titulo'], 120, 'título'),
        grabar: op['grabar'] === true,
        entrada: op['entrada'] === true,
      },
      true,
    );
  },
  'grabadorTerminal.grabaciones': async (n, s) =>
    (await n.terminalRemota.grabaciones.lista()).map((g) => conRuta(s, g)),
  /** Guarda en «Mis grabaciones» lo grabado en una sesión (también SSH o Telnet). */
  'grabadorTerminal.guardar': async (n, s, id) =>
    conRuta(s, await n.terminalRemota.guardarEnGrabaciones(idSesion(id))),
  'grabadorTerminal.renombrar': async (n, s, a, titulo) =>
    conRuta(
      s,
      await n.terminalRemota.grabaciones.renombrar(archivo(a), texto(titulo, 200, 'título')),
    ),
  'grabadorTerminal.borrar': (n, _s, a, conf) =>
    n.terminalRemota.grabaciones.borrar(archivo(a), confirmado(conf)),
  'grabadorTerminal.importar': async (n, s) => {
    const ruta = await s.elegirArchivo(['cast']);
    return ruta ? conRuta(s, await n.terminalRemota.grabaciones.importar(ruta)) : null;
  },
  'grabadorTerminal.exportar': async (n, s, a) => {
    const nombre = archivo(a);
    const origen = n.terminalRemota.grabaciones.ruta(nombre);
    const destino = await s.guardarArchivo(nombre, ['cast']);
    if (!destino || !origen) return null;
    await n.terminalRemota.grabaciones.exportar(nombre, destino);
    return { ruta: destino };
  },
  'grabadorTerminal.abrirCarpeta': async (n, s) => {
    await n.terminalRemota.grabaciones.asegurarCarpeta();
    await s.abrirCarpeta(n.terminalRemota.grabaciones.carpeta);
  },
} satisfies Record<string, Manejador>;

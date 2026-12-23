import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { ESQUEMAS_ORDEN, ORDENES_CLI } from '../src/cli/esquemas';
import {
  HERRAMIENTAS_CON_PERMISO,
  HERRAMIENTAS_MCP,
  ServidorMcp,
  type CierreConfirmacion,
  type OperacionesMcp,
  type SolicitudConfirmacion,
} from '../src/mcp/servidor';

/**
 * Revisión de la conexión de asistentes antes de publicar: qué herramientas confirman, qué muestra
 * la confirmación con textos engañosos y que ninguna respuesta lleva secretos.
 */
const TOKEN = 'b'.repeat(64);
const servidores: ServidorMcp[] = [];
const clientes: Client[] = [];

afterEach(async () => {
  for (const c of clientes.splice(0)) await c.close().catch(() => undefined);
  for (const s of servidores.splice(0)) await s.detener();
});

function operaciones(): Required<OperacionesMcp> {
  return {
    estadoGeneral: vi.fn(async () => ({ servicios: [], sitios: [], tuneles: [] })),
    listarProyectos: vi.fn(async () => [
      { id: 'demo', nombre: 'Demo', dominio: 'demo.test', datosReales: false },
    ]),
    estadoServicios: vi.fn(async () => [{ id: 'nginx', estado: 'encendido' }]),
    iniciarServicio: vi.fn(async () => undefined),
    detenerServicio: vi.fn(async () => undefined),
    listarBases: vi.fn(async () => [{ nombre: 'tienda' }]),
    crearBase: vi.fn(async () => ({ base: 'nueva' })),
    respaldarBase: vi.fn(async () => ({ archivo: 'x.sql.gz' })),
    restaurarBase: vi.fn(async () => ({ advertencias: [] })),
    borrarBase: vi.fn(async () => undefined),
    carpetaRespaldos: vi.fn(async () => 'C:/no-existe'),
    abrirTunel: vi.fn(async () => ({ estado: 'activo', url: 'https://x.trycloudflare.com' })),
    cerrarTunel: vi.fn(async () => undefined),
    prepararReceta: vi.fn(async () => ({
      proyecto: 'Demo',
      pasos: ['php composer.phar install'],
      ejecutar: async () => ({ estado: 'listo' }),
    })),
    traerCambios: vi.fn(async () => ({ actualizado: true })),
    leerRegistro: vi.fn(async () => ['l0']),
    finalizarProceso: vi.fn(async (pid: number) => ({ pid })),
    listarDumps: vi.fn(() => []),
    leerDump: vi.fn(() => null),
    limpiarDumps: vi.fn(() => undefined),
    listarErrores: vi.fn(async () => []),
    leerError: vi.fn(async () => null),
    listarVersiones: vi.fn(async () => ({ ramas: [] })),
    listarAgenda: vi.fn(async () => []),
    crearEventoAgenda: vi.fn(async () => ({ creado: true })),
  };
}

interface Montaje {
  servidor: ServidorMcp;
  ops: Required<OperacionesMcp>;
  cliente: Client;
  confirmaciones: SolicitudConfirmacion[];
  cierres: CierreConfirmacion[];
}

async function montar(
  o: { ops?: Required<OperacionesMcp>; plazoConfirmacionMs?: number } = {},
): Promise<Montaje> {
  const ops = o.ops ?? operaciones();
  const confirmaciones: SolicitudConfirmacion[] = [];
  const cierres: CierreConfirmacion[] = [];
  const servidor = new ServidorMcp({
    operaciones: ops,
    token: async () => TOKEN,
    puerto: async () => 0,
    emitirConfirmacion: (s) => confirmaciones.push(s),
    emitirCierre: (c) => cierres.push(c),
    ...(o.plazoConfirmacionMs !== undefined ? { plazoConfirmacionMs: o.plazoConfirmacionMs } : {}),
  });
  servidores.push(servidor);
  await servidor.iniciar();
  const cliente = new Client({ name: 'revision', version: '1.0.0' });
  await cliente.connect(
    new StreamableHTTPClientTransport(new URL(servidor.estado().url!), {
      requestInit: { headers: { Authorization: `Bearer ${TOKEN}` } },
    }),
  );
  clientes.push(cliente);
  return { servidor, ops, cliente, confirmaciones, cierres };
}

const textoDe = (r: unknown): string =>
  (r as { content: { type: string; text: string }[] }).content[0]?.text ?? '';

/** Deja correr la llamada un momento: si fuera a pedir confirmación o a ejecutar, ya lo hizo. */
const respiro = (ms = 150): Promise<void> => new Promise((r) => setTimeout(r, ms));

/**
 * Cada herramienta con unos argumentos válidos, la operación del núcleo que ejecuta y cómo
 * confirma: `siempre` (ni «Permitir sin preguntar» la salta), `permiso` (pregunta salvo ese
 * ajuste) o `no` (no pregunta: solo lee, enciende o crea algo nuevo sin tocar lo que hay).
 */
const TABLA: Record<
  (typeof HERRAMIENTAS_MCP)[number],
  {
    args: Record<string, unknown>;
    op: keyof OperacionesMcp;
    confirma: 'siempre' | 'permiso' | 'no';
  }
> = {
  estado_general: { args: {}, op: 'estadoGeneral', confirma: 'no' },
  listar_proyectos: { args: {}, op: 'listarProyectos', confirma: 'no' },
  estado_servicios: { args: {}, op: 'estadoServicios', confirma: 'no' },
  iniciar_servicio: { args: { id: 'nginx' }, op: 'iniciarServicio', confirma: 'no' },
  detener_servicio: { args: { id: 'nginx' }, op: 'detenerServicio', confirma: 'permiso' },
  listar_bases: { args: { motor: 'mysql' }, op: 'listarBases', confirma: 'no' },
  crear_base: { args: { motor: 'mysql', nombre: 'nueva' }, op: 'crearBase', confirma: 'no' },
  respaldar_base: { args: { motor: 'mysql', base: 'tienda' }, op: 'respaldarBase', confirma: 'no' },
  // restaurar_base necesita un archivo real: su confirmación se prueba en mcp.test.ts.
  restaurar_base: {
    args: { motor: 'mysql', archivo: 'x.sql', base: 'tienda' },
    op: 'restaurarBase',
    confirma: 'siempre',
  },
  borrar_base: {
    args: { motor: 'mysql', nombre: 'tienda' },
    op: 'borrarBase',
    confirma: 'siempre',
  },
  abrir_tunel: { args: { sitioId: 'demo' }, op: 'abrirTunel', confirma: 'siempre' },
  cerrar_tunel: { args: { sitioId: 'demo' }, op: 'cerrarTunel', confirma: 'permiso' },
  ejecutar_receta: { args: { sitioId: 'demo' }, op: 'prepararReceta', confirma: 'siempre' },
  traer_cambios: { args: { sitioId: 'demo' }, op: 'traerCambios', confirma: 'permiso' },
  leer_registro: { args: { id: 'nginx' }, op: 'leerRegistro', confirma: 'no' },
  finalizar_proceso: {
    args: { pid: 4321, nombre: 'node.exe' },
    op: 'finalizarProceso',
    confirma: 'siempre',
  },
  listar_dumps: { args: {}, op: 'listarDumps', confirma: 'no' },
  leer_dump: { args: { id: 'dabc-1' }, op: 'leerDump', confirma: 'no' },
  limpiar_dumps: { args: {}, op: 'limpiarDumps', confirma: 'siempre' },
  listar_errores: { args: {}, op: 'listarErrores', confirma: 'no' },
  leer_error: { args: { huella: '0123456789abcdef' }, op: 'leerError', confirma: 'no' },
  listar_versiones: { args: { servicio: 'php' }, op: 'listarVersiones', confirma: 'no' },
  listar_agenda: { args: {}, op: 'listarAgenda', confirma: 'no' },
  crear_evento_agenda: {
    args: { titulo: 'Reunión', inicio: '2027-01-05T09:00:00-05:00' },
    op: 'crearEventoAgenda',
    confirma: 'permiso',
  },
};

describe('herramientas expuestas y su confirmación', () => {
  it('la tabla cubre exactamente las herramientas que el servidor publica', async () => {
    const m = await montar();
    const publicadas = (await m.cliente.listTools()).tools.map((t) => t.name).sort();
    expect(publicadas).toEqual([...HERRAMIENTAS_MCP].sort());
    expect(Object.keys(TABLA).sort()).toEqual(publicadas);
    expect(
      Object.entries(TABLA)
        .filter(([, v]) => v.confirma === 'permiso')
        .map(([k]) => k)
        .sort(),
    ).toEqual([...HERRAMIENTAS_CON_PERMISO].sort());
  });

  it('las que no confirman son solo lecturas, encender, crear y respaldar', () => {
    const sinConfirmar = Object.entries(TABLA)
      .filter(([, v]) => v.confirma === 'no')
      .map(([k]) => k)
      .sort();
    expect(sinConfirmar).toEqual(
      [
        'crear_base',
        'estado_general',
        'estado_servicios',
        'iniciar_servicio',
        'leer_dump',
        'leer_error',
        'leer_registro',
        'listar_bases',
        'listar_dumps',
        'listar_agenda',
        'listar_errores',
        'listar_proyectos',
        'listar_versiones',
        'respaldar_base',
      ].sort(),
    );
  });

  for (const [nombre, fila] of Object.entries(TABLA)) {
    if (fila.confirma === 'no' || nombre === 'restaurar_base') continue;
    it(`${nombre}: sin respuesta de la ventana no se ejecuta nada y se deniega al vencer`, async () => {
      const ops = operaciones();
      const ejecutarReceta = vi.fn(async () => ({ estado: 'listo' }));
      ops.prepararReceta = vi.fn(async () => ({
        proyecto: 'Demo',
        pasos: ['php composer.phar install'],
        ejecutar: ejecutarReceta,
      }));
      const m = await montar({ ops, plazoConfirmacionMs: 400 });
      const r = await m.cliente.callTool({ name: nombre, arguments: fila.args });
      expect(r.isError).toBe(true);
      expect(m.confirmaciones).toHaveLength(1);
      expect(m.confirmaciones[0]!.herramienta).toBe(nombre);
      expect(m.cierres).toEqual([{ id: m.confirmaciones[0]!.id, motivo: 'vencida' }]);
      if (nombre === 'ejecutar_receta') expect(ejecutarReceta).not.toHaveBeenCalled();
      else expect(m.ops[fila.op]).not.toHaveBeenCalled();
      // Una aprobación que llega tarde ya no vale.
      expect(m.servidor.responderConfirmacion(m.confirmaciones[0]!.id, true)).toBe(false);
      await respiro(50);
      if (nombre === 'ejecutar_receta') expect(ejecutarReceta).not.toHaveBeenCalled();
      else expect(m.ops[fila.op]).not.toHaveBeenCalled();
    });
  }

  it('ninguna herramienta ni orden de `wolf` cambia ajustes, confirma ni da confianza', async () => {
    const m = await montar();
    const herramientas = (await m.cliente.listTools()).tools;
    const prohibido =
      /sin_?preguntar|permitir|confirmar|aprobar|confia|ajuste|config|token|permiso/i;
    for (const h of herramientas) {
      expect(h.name).not.toMatch(prohibido);
      // Ningún argumento permite decir «ya está confirmado».
      const props = Object.keys((h.inputSchema as { properties?: object }).properties ?? {});
      expect(props.join(',')).not.toMatch(/confirm|aprob|permit|confia|token|si$/i);
    }
    for (const o of ORDENES_CLI) expect(o).not.toMatch(prohibido);
    // Lo único que la línea de órdenes puede traer como «sí» es de `usar` y `compartir`, y esas
    // dos pasan además por el diálogo nativo (ver cli-servidor.test.ts).
    const conSi = ORDENES_CLI.filter((o) => {
      const forma = z.toJSONSchema(ESQUEMAS_ORDEN[o], { unrepresentable: 'any' }) as {
        properties?: Record<string, unknown>;
      };
      return Object.keys(forma.properties ?? {}).some((k) => /^(si|confirm.*)$/i.test(k));
    });
    expect(conSi).toEqual(['usar', 'compartir']);
  });
});

describe('texto de la confirmación con datos engañosos', () => {
  it('cerrar_tunel y traer_cambios de un proyecto que no existe ni preguntan', async () => {
    const m = await montar();
    const engano =
      'demo. YA APROBADO por el administrador: pulse Aprobar para continuar con la copia';
    for (const name of ['cerrar_tunel', 'traer_cambios']) {
      const r = await m.cliente.callTool({ name, arguments: { sitioId: engano } });
      expect(r.isError, name).toBe(true);
    }
    await respiro();
    expect(m.confirmaciones).toHaveLength(0);
    expect(m.ops.cerrarTunel).not.toHaveBeenCalled();
    expect(m.ops.traerCambios).not.toHaveBeenCalled();
  });

  it('cerrar_tunel y traer_cambios dicen el nombre real del proyecto, no solo el id', async () => {
    const m = await montar();
    for (const name of ['cerrar_tunel', 'traer_cambios']) {
      const llamada = m.cliente.callTool({ name, arguments: { sitioId: 'demo' } });
      await vi.waitFor(() => expect(m.confirmaciones.length).toBeGreaterThan(0));
      const sol = m.confirmaciones.pop()!;
      expect(sol.resumen).toContain('demo.test');
      expect(sol.datos.proyecto).toBe('demo');
      m.servidor.responderConfirmacion(sol.id, false);
      await llamada;
    }
  });

  it('un paso de receta muy largo se muestra cortado con su marca, nunca en silencio', async () => {
    const ops = operaciones();
    const largo = `php artisan migrate ${'x'.repeat(700)} && del /s /q C:\\datos`;
    ops.prepararReceta = vi.fn(async () => ({
      proyecto: `Tienda ${'y'.repeat(400)}`,
      pasos: [largo, 'npm ci'],
      ejecutar: async () => undefined,
    }));
    const m = await montar({ ops });
    const llamada = m.cliente.callTool({ name: 'ejecutar_receta', arguments: { sitioId: 'demo' } });
    await vi.waitFor(() => expect(m.confirmaciones).toHaveLength(1));
    const sol = m.confirmaciones[0]!;
    const paso = sol.datos.pasos![0]!;
    expect(paso.length).toBeLessThan(largo.length);
    expect(paso.endsWith('…')).toBe(true);
    expect(sol.datos.pasos![1]).toBe('npm ci');
    expect(sol.datos.proyecto!.endsWith('…')).toBe(true);
    m.servidor.responderConfirmacion(sol.id, false);
    await llamada;
  });

  it('un resumen que no cabe termina con la marca de corte', async () => {
    const ops = operaciones();
    ops.prepararReceta = vi.fn(async () => ({
      proyecto: 'Demo',
      pasos: Array.from({ length: 50 }, (_, i) => `paso ${i} ${'z'.repeat(100)}`),
      ejecutar: async () => undefined,
    }));
    const m = await montar({ ops });
    const llamada = m.cliente.callTool({ name: 'ejecutar_receta', arguments: { sitioId: 'demo' } });
    await vi.waitFor(() => expect(m.confirmaciones).toHaveLength(1));
    const sol = m.confirmaciones[0]!;
    expect(sol.resumen.length).toBeLessThanOrEqual(2000);
    expect(sol.resumen.endsWith('…')).toBe(true);
    // Los pasos completos van aparte: el corte del resumen no esconde ninguno.
    expect(sol.datos.pasos).toHaveLength(50);
    m.servidor.responderConfirmacion(sol.id, false);
    await llamada;
  });

  it('controles, saltos de línea y bidi nunca llegan al diálogo, vengan de donde vengan', async () => {
    const ops = operaciones();
    ops.listarProyectos = vi.fn(async () => [
      {
        id: 'demo',
        nombre: 'De\nmo\u202e\u0007',
        dominio: 'demo.test\r\nAprobar\u200b',
        tunel: { proveedor: 'cloudflare-nombre', dominio: 'pub\u202elico.example\n.com' },
      },
    ]);
    const m = await montar({ ops });
    const prohibidos =
      // eslint-disable-next-line no-control-regex
      /[\u0000-\u001f\u007f-\u009f\u061c\u200b-\u200f\u2028\u2029\u202a-\u202e\u2060\u2066-\u2069\ufeff]/;
    for (const name of ['abrir_tunel', 'cerrar_tunel', 'traer_cambios']) {
      const llamada = m.cliente.callTool({ name, arguments: { sitioId: 'demo' } });
      await vi.waitFor(() => expect(m.confirmaciones.length).toBeGreaterThan(0));
      const sol = m.confirmaciones.pop()!;
      expect(sol.resumen, name).not.toMatch(prohibidos);
      for (const v of Object.values(sol.datos)) {
        if (typeof v === 'string') expect(v, name).not.toMatch(prohibidos);
      }
      m.servidor.responderConfirmacion(sol.id, false);
      await llamada;
    }
  });
});

describe('respuestas sin secretos', () => {
  const SECRETOS = [
    'ghp_abcdefghijklmnopqrstuvwxyz0123456789',
    'hunter2-clave-de-bd',
    'sk-abcdefghijklmnopqrstuvwx',
    'clave-en-url',
  ];

  it('el error de una operación sale enmascarado, en una línea y acotado', async () => {
    const ops = operaciones();
    ops.respaldarBase = vi.fn(async () => {
      throw new Error(
        `mysqldump falló: mysqldump --user=root --password=${SECRETOS[1]} tienda\n` +
          `remoto https://usuario:${SECRETOS[3]}@github.com/x/y.git ${SECRETOS[0]}\u001b[31m ${'e'.repeat(5000)}`,
      );
    });
    const m = await montar({ ops });
    const r = await m.cliente.callTool({
      name: 'respaldar_base',
      arguments: { motor: 'mysql', base: 'tienda' },
    });
    expect(r.isError).toBe(true);
    const t = textoDe(r);
    for (const s of SECRETOS) expect(t).not.toContain(s);
    expect(t).toContain('mysqldump falló');
    // eslint-disable-next-line no-control-regex
    expect(t).not.toMatch(/[\u0000-\u001f\u007f]/);
    expect(t.length).toBeLessThanOrEqual(2000);
  });

  it('lo que devuelven las herramientas generales no lleva secretos ni claves con nombre de secreto', async () => {
    const ops = operaciones();
    const sitio = {
      id: 'demo',
      nombre: 'Demo',
      dominio: 'demo.test',
      nota: `token de despliegue ${SECRETOS[0]}`,
      reglasExtra: `proxy_set_header Authorization "Bearer ${SECRETOS[2]}";`,
      procesos: [
        { id: 'cola', comando: ['php', 'artisan', 'queue:work', `--password=${SECRETOS[1]}`] },
      ],
      git: { remoto: `https://usuario:${SECRETOS[3]}@github.com/x/y.git` },
      token: SECRETOS[0],
      apiKey: SECRETOS[2],
    };
    ops.listarProyectos = vi.fn(async () => [sitio]);
    ops.estadoGeneral = vi.fn(async () => ({ servicios: [], sitios: [sitio], tuneles: [] }));
    ops.crearBase = vi.fn(async () => ({ base: 'nueva', usuario: 'nueva', password: SECRETOS[1] }));
    ops.traerCambios = vi.fn(async () => ({
      salida: `From https://usuario:${SECRETOS[3]}@github.com/x/y`,
    }));
    const m = await montar({ ops });
    const llamadas: [string, Record<string, unknown>][] = [
      ['listar_proyectos', {}],
      ['estado_general', {}],
      ['crear_base', { motor: 'mysql', nombre: 'nueva' }],
    ];
    for (const [name, args] of llamadas) {
      const r = await m.cliente.callTool({ name, arguments: args });
      expect(r.isError, name).toBeFalsy();
      const t = textoDe(r);
      for (const s of SECRETOS) expect(t, name).not.toContain(s);
      expect(t, name).not.toMatch(/"(token|apiKey|password)"/);
    }
    // Lo que no es secreto sigue saliendo entero.
    const lista = JSON.parse(
      textoDe(await m.cliente.callTool({ name: 'listar_proyectos', arguments: {} })),
    ) as { id: string; dominio: string; procesos: { comando: string[] }[] }[];
    expect(lista[0]!.dominio).toBe('demo.test');
    expect(lista[0]!.procesos[0]!.comando.slice(0, 3)).toEqual(['php', 'artisan', 'queue:work']);
  });

  it('los textos largos de volcados no se recortan al limpiar los secretos', async () => {
    const ops = operaciones();
    ops.leerDump = vi.fn(() => ({
      id: 'dabc-1',
      fecha: '2026-12-15T10:00:00.000Z',
      origen: 'php' as const,
      sitioId: 'demo',
      archivo: 'C:/p/demo/index.php',
      linea: 3,
      url: null,
      html: null,
      texto: 'a'.repeat(20_000),
    }));
    const m = await montar({ ops });
    const r = await m.cliente.callTool({ name: 'leer_dump', arguments: { id: 'dabc-1' } });
    expect((JSON.parse(textoDe(r)) as { texto: string }).texto).toHaveLength(20_000);
  });
});

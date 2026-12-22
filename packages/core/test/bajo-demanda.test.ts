import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { Nucleo } from '../src/nucleo';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import {
  accesoMedible,
  ArranqueBajoDemanda,
  validarBajoDemanda,
  type DepsBajoDemanda,
} from '../src/servicios/bajoDemanda';
import { ConfigSchema, SitioSchema, type PendienteArranque, type Sitio } from '../src/tipos';
import { carpetaTemporal } from './temporales';

let nucleo: Nucleo | null = null;
afterEach(async () => {
  await nucleo?.cerrar({ detenerServicios: false }).catch(() => undefined);
  nucleo = null;
});

describe('Nucleo: opción de arranque bajo demanda del proyecto', () => {
  it('se guarda con su método, guardar el sitio no la cambia y sin nada instalado abrir no enciende nada', async () => {
    const dir = await carpetaTemporal('pel-bajo-demanda-');
    const base = path.join(dir, 'datos');
    const carpeta = path.join(dir, 'tienda');
    await mkdir(base, { recursive: true });
    await mkdir(carpeta, { recursive: true });
    const cfg = ConfigSchema.parse({
      sitios: [
        SitioSchema.parse({
          id: 'tienda',
          nombre: 'T',
          dominio: 'tienda.test',
          carpeta,
          tipo: 'estatico',
        }),
      ],
    });
    await writeFile(path.join(base, 'config.json'), JSON.stringify(cfg, null, 2));
    nucleo = await Nucleo.crear({
      barrerHuerfanos: false,
      base,
      plataforma: new PlataformaFalsa({ carpetaDatos: dir, carpetaInicio: dir }),
      sonda: async () => false,
      fetch: (async () => new Response('{}')) as typeof fetch,
      retrasoNovedadesMs: 60_000,
    });
    const n = nucleo;
    await expect(
      n.bajoDemandaSitio('tienda', { alAbrir: true, apagarTrasMin: 1 }),
    ).rejects.toMatchObject({
      codigo: 'sitios.bajo_demanda_invalido',
    });
    const s = await n.bajoDemandaSitio('tienda', { alAbrir: true, apagarTrasMin: 30 });
    expect(s.bajoDemanda).toEqual({ alAbrir: true, apagarTrasMin: 30 });
    const { id: _id, ...resto } = s;
    void _id;
    await n.guardarSitio(
      { ...resto, bajoDemanda: { alAbrir: false, apagarTrasMin: null } },
      'tienda',
    );
    expect((await n.config.leer()).sitios[0]!.bajoDemanda).toEqual({
      alAbrir: true,
      apagarTrasMin: 30,
    });
    // Sin Nginx ni PHP instalados no hay nada que encender (y nunca un servicio externo).
    expect(await n.alAbrirProyecto('tienda')).toEqual({ encendidos: [], fallos: [] });
    await n.bajoDemandaSitio('tienda', { alAbrir: false, apagarTrasMin: null });
    expect((await n.config.leer()).sitios[0]!.bajoDemanda).toBeUndefined();
    // M2: cualquier inicio o parada explícitos (interfaz, workspace, MCP, CLI pasan por aquí)
    // sueltan lo reclamado; los del propio arranque bajo demanda, no.
    const reclamos = (n.bajoDemanda as unknown as { reclamos: Map<string, unknown> }).reclamos;
    const reclamar = (id: string) =>
      reclamos.set(id, { id, nombre: id, tipo: 'datos', sitios: new Set(['tienda']), pid: 1 });
    reclamar('mysql@8.4');
    await n.servicios.iniciar('mysql', { bajoDemanda: true }).catch(() => undefined);
    expect(n.bajoDemanda.reclamados()).toEqual(['mysql@8.4']);
    await n.servicios.iniciar('mysql').catch(() => undefined);
    expect(n.bajoDemanda.reclamados()).toEqual([]);
    reclamar('nginx');
    await n.servicios.detener('nginx').catch(() => undefined);
    expect(n.bajoDemanda.reclamados()).toEqual([]);
  });
});

const sitio = (id: string, extra: Partial<Sitio> = {}): Sitio =>
  SitioSchema.parse({
    id,
    nombre: id,
    dominio: `${id}.test`,
    carpeta: `C:/p/${id}`,
    tipo: 'laravel',
    php: '8.4',
    ...extra,
  });

const PARADOS: PendienteArranque[] = [
  { id: 'mysql', nombre: 'MySQL', tipo: 'datos', puerto: 3306 },
  { id: 'php-8.4', nombre: 'PHP 8.4', tipo: 'php' },
  { id: 'nginx', nombre: 'Nginx', tipo: 'nginx' },
];

/** Dobles: servicios en memoria, registro de acceso por sitio y un reloj que se mueve a mano. */
function montar(
  sitios: Sitio[],
  o: {
    parados?: PendienteArranque[];
    falla?: string;
    /** Lo enciende «otro» justo después de consultar lo parado (carrera). */
    encendidoPorOtro?: string;
    porDefecto?: string | null;
  } = {},
) {
  let ahora = 1_000_000;
  let siguientePid = 100;
  const encendidos = new Set<string>();
  const pids = new Map<string, number>();
  const conexiones = new Set<number>();
  const estado = { netstatFalla: false };
  const llamadas: string[] = [];
  const accesos = new Map<string, number>();
  const d: DepsBajoDemanda = {
    leerSitios: async () => sitios,
    parados: async () => {
      const lista = (o.parados ?? PARADOS).filter((p) => !encendidos.has(p.id));
      if (o.encendidoPorOtro) {
        encendidos.add(o.encendidoPorOtro);
        pids.set(o.encendidoPorOtro, 1);
      }
      return lista;
    },
    iniciar: async (id) => {
      if (id === o.falla) throw new Error('puerto ocupado');
      llamadas.push(`iniciar ${id}`);
      encendidos.add(id);
      pids.set(id, siguientePid++);
    },
    detener: async (id) => {
      llamadas.push(`detener ${id}`);
      encendidos.delete(id);
      pids.delete(id);
    },
    encendido: async (id) => encendidos.has(id),
    pid: async (id) => pids.get(id) ?? null,
    puertosConConexiones: async () => {
      if (estado.netstatFalla) throw new Error('netstat');
      return new Set(conexiones);
    },
    ramaPorDefecto: async () => o.porDefecto ?? null,
    huellaAcceso: async (id) => String(accesos.get(id) ?? 0),
    ahora: () => ahora,
  };
  const b = new ArranqueBajoDemanda(d);
  return {
    b,
    encendidos,
    pids,
    conexiones,
    estado,
    llamadas,
    pasar: (min: number) => (ahora += min * 60_000),
    peticion: (id: string) => accesos.set(id, (accesos.get(id) ?? 0) + 1),
  };
}

describe('arranque bajo demanda', () => {
  it('sin la opción, abrir no enciende nada', async () => {
    const m = montar([sitio('tienda')]);
    expect(await m.b.alAbrir('tienda')).toEqual({ encendidos: [], fallos: [] });
    expect(m.llamadas).toEqual([]);
  });

  it('con `encender` (Abrir o iniciar su proceso) enciende lo parado sin la opción, pero no lo reclama', async () => {
    const m = montar([sitio('tienda')]);
    const r = await m.b.alAbrir('tienda', { encender: true });
    expect(r.encendidos).toEqual(['MySQL', 'PHP 8.4', 'Nginx']);
    expect(m.b.reclamados()).toEqual([]);
    m.b.cerrar();
  });

  it('al abrir enciende lo parado en orden (bases, PHP, Nginx) y solo eso queda reclamado', async () => {
    const m = montar([sitio('tienda', { bajoDemanda: { alAbrir: true, apagarTrasMin: 10 } })]);
    m.encendidos.add('nginx'); // encendido a mano antes de abrir
    const r = await m.b.alAbrir('tienda');
    expect(r.encendidos).toEqual(['MySQL', 'PHP 8.4']);
    expect(m.llamadas).toEqual(['iniciar mysql', 'iniciar php-8.4']);
    expect(m.b.reclamados().sort()).toEqual(['mysql', 'php-8.4']);
    m.b.cerrar();
  });

  it('apaga lo reclamado tras N minutos sin peticiones; nunca lo que el usuario encendió', async () => {
    const m = montar([sitio('tienda', { bajoDemanda: { alAbrir: true, apagarTrasMin: 10 } })]);
    m.encendidos.add('nginx');
    await m.b.alAbrir('tienda');
    await m.b.revisar(); // fija la huella del registro de acceso
    m.pasar(6);
    m.peticion('tienda');
    expect(await m.b.revisar()).toEqual([]); // hubo uso: sigue
    m.pasar(9);
    expect(await m.b.revisar()).toEqual([]);
    m.pasar(2);
    expect((await m.b.revisar()).sort()).toEqual(['MySQL', 'PHP 8.4']);
    expect(m.encendidos.has('nginx')).toBe(true);
    expect(m.b.reclamados()).toEqual([]);
  });

  it('el uso de otro sitio de la misma rama mantiene vivo su PHP', async () => {
    const m = montar(
      [sitio('tienda', { bajoDemanda: { alAbrir: true, apagarTrasMin: 5 } }), sitio('blog')],
      { parados: [{ id: 'php-8.4', nombre: 'PHP 8.4', tipo: 'php' }] },
    );
    await m.b.alAbrir('tienda');
    await m.b.revisar();
    m.pasar(4);
    m.peticion('blog');
    await m.b.revisar();
    m.pasar(4);
    expect(await m.b.revisar()).toEqual([]);
    m.pasar(2);
    expect(await m.b.revisar()).toEqual(['PHP 8.4']);
  });

  it('sin minutos (null) lo encendido no se apaga solo', async () => {
    const m = montar([sitio('tienda', { bajoDemanda: { alAbrir: true, apagarTrasMin: null } })]);
    await m.b.alAbrir('tienda');
    m.pasar(10_000);
    expect(await m.b.revisar()).toEqual([]);
    expect(m.b.reclamados()).toHaveLength(3);
    m.b.cerrar();
  });

  it('lo que el usuario detiene o libera (Iniciar/Detener todo) deja de vigilarse', async () => {
    const m = montar([sitio('tienda', { bajoDemanda: { alAbrir: true, apagarTrasMin: 5 } })]);
    await m.b.alAbrir('tienda');
    m.encendidos.delete('mysql'); // lo detuvo a mano
    m.b.liberar('nginx'); // lo volvió a encender a mano
    m.pasar(60);
    expect(await m.b.revisar()).toEqual(['PHP 8.4']);
    expect(m.llamadas).not.toContain('detener nginx');
    expect(m.llamadas).not.toContain('detener mysql');
  });

  it('un fallo al encender se informa y no se reclama', async () => {
    const m = montar([sitio('tienda', { bajoDemanda: { alAbrir: true, apagarTrasMin: 5 } })], {
      falla: 'mysql',
    });
    const r = await m.b.alAbrir('tienda');
    expect(r.fallos).toEqual([{ nombre: 'MySQL', mensaje: 'puerto ocupado' }]);
    expect(m.b.reclamados()).not.toContain('mysql');
    m.b.cerrar();
  });

  const conMin = (min: number, extra: Partial<Sitio> = {}) =>
    sitio('tienda', { bajoDemanda: { alAbrir: true, apagarTrasMin: min }, ...extra });

  it('M2: liberar por servicio suelta también sus instancias y al revés', async () => {
    const m = montar([conMin(5)], {
      parados: [
        { id: 'mysql@8.4', nombre: 'MySQL 8.4', tipo: 'datos', puerto: 3306 },
        { id: 'postgresql', nombre: 'PostgreSQL', tipo: 'datos', puerto: 5432 },
      ],
    });
    await m.b.alAbrir('tienda');
    m.b.liberar('mysql'); // el evento del servicio llega con el id sin clave
    expect(m.b.reclamados()).toEqual(['postgresql']);
    m.b.liberar('postgresql@17');
    expect(m.b.reclamados()).toEqual([]);
  });

  it('M2: si otro lo encendió entre la consulta y el inicio, no se reclama', async () => {
    const m = montar([conMin(5)], { encendidoPorOtro: 'php-8.4' });
    await m.b.alAbrir('tienda');
    expect(m.llamadas).not.toContain('iniciar php-8.4');
    expect(m.b.reclamados()).not.toContain('php-8.4');
    m.b.cerrar();
  });

  it('M2: si el PID ya no es el encendido aquí (reinicio, otro proceso), se suelta sin apagarlo', async () => {
    const m = montar([conMin(5)], { parados: [{ id: 'php-8.4', nombre: 'PHP 8.4', tipo: 'php' }] });
    await m.b.alAbrir('tienda');
    m.pids.set('php-8.4', 999); // reiniciado por otro entre medias
    m.pasar(10);
    expect(await m.b.revisar()).toEqual([]);
    expect(m.llamadas).not.toContain('detener php-8.4');
    expect(m.b.reclamados()).toEqual([]);
  });

  it('M3a: una base con conexiones abiertas (o sin poder leerlas) no se apaga', async () => {
    const m = montar([conMin(5)], { parados: [PARADOS[0]!] });
    await m.b.alAbrir('tienda');
    m.conexiones.add(3306);
    m.pasar(10);
    expect(await m.b.revisar()).toEqual([]);
    m.conexiones.clear();
    m.estado.netstatFalla = true;
    expect(await m.b.revisar()).toEqual([]);
    m.estado.netstatFalla = false;
    expect(await m.b.revisar()).toEqual(['MySQL']);
  });

  it('M3b: con vhost manual o access_log off, Nginx y PHP se encienden pero no se reclaman', async () => {
    for (const extra of [
      { vhostManual: 'server { listen 127.0.0.1:80; }' },
      { reglasExtra: 'access_log off;' },
    ]) {
      const m = montar([conMin(5, extra)]);
      const r = await m.b.alAbrir('tienda');
      expect(r.encendidos).toEqual(['MySQL', 'PHP 8.4', 'Nginx']);
      expect(m.b.reclamados()).toEqual(['mysql']);
      m.b.cerrar();
    }
    expect(accesoMedible({ vhostManual: 'x', vhostDesactivado: 'manual', reglasExtra: '' })).toBe(
      true,
    );
    expect(accesoMedible({ reglasExtra: 'access_log off;', vhostDesactivado: 'reglas' })).toBe(
      true,
    );
  });

  it('M3c: un sitio sin PHP propio usa la rama por defecto y mantiene vivo su PHP', async () => {
    const m = montar([conMin(5), sitio('blog', { php: null })], {
      parados: [{ id: 'php-8.4', nombre: 'PHP 8.4', tipo: 'php' }],
      porDefecto: '8.4',
    });
    await m.b.alAbrir('tienda');
    await m.b.revisar();
    m.pasar(4);
    m.peticion('blog');
    await m.b.revisar();
    m.pasar(4);
    expect(await m.b.revisar()).toEqual([]);
    m.pasar(2);
    expect(await m.b.revisar()).toEqual(['PHP 8.4']);
  });

  it('valida lo que llega de la interfaz', () => {
    expect(validarBajoDemanda({ alAbrir: true, apagarTrasMin: 30 })).toEqual({
      alAbrir: true,
      apagarTrasMin: 30,
    });
    expect(validarBajoDemanda({ alAbrir: false, apagarTrasMin: null }).apagarTrasMin).toBeNull();
    for (const malo of [
      null,
      { alAbrir: 'si', apagarTrasMin: null },
      { alAbrir: true, apagarTrasMin: 2 },
      { alAbrir: true, apagarTrasMin: 30.5 },
      { alAbrir: true, apagarTrasMin: 5000 },
      { alAbrir: true },
    ]) {
      expect(() => validarBajoDemanda(malo)).toThrowError(
        expect.objectContaining({ codigo: 'sitios.bajo_demanda_invalido' }),
      );
    }
  });
});

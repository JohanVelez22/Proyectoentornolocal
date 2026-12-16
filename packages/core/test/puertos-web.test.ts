import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Instalador } from '../src/catalogo/instalador';
import { ErrorWolf } from '../src/errores';
import { Nucleo } from '../src/nucleo';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import { ConfigSchema, type Sitio } from '../src/tipos';
import {
  comprobarPuertoWeb,
  lanzarSiInvalido,
  type DepsPuertosWeb,
} from '../src/servicios/puertosWeb';
import { Servicios } from '../src/servicios/servicios';

/**
 * P4: puertos de Nginx y Apache, «Encender al iniciar» de todos los servicios y el resumen de
 * Ajustes › Arranque. Todo con una plataforma falsa: nunca se toca el Nginx, el hosts, los
 * certificados ni la carpeta de datos reales del equipo.
 */

const cfgBase = () => ConfigSchema.parse({ version: 1 });

const deps = (
  ocupados: Record<number, { pid: number; nombre: string }> = {},
  opciones: { minimo?: number; propios?: number[] } = {},
): DepsPuertosWeb => ({
  plataforma: {
    quienUsaPuerto: async (p) => ocupados[p] ?? null,
    puertoMinimoSinPrivilegios: () => opciones.minimo ?? 1,
  },
  pidsPropios: () => opciones.propios ?? [],
});

describe('comprobarPuertoWeb (puro)', () => {
  it('un puerto libre es válido y no avisa de nada', async () => {
    const c = await comprobarPuertoWeb(deps(), cfgBase(), 'nginx-http', 8080, 443);
    expect(c).toMatchObject({ valido: true, problema: null, ocupante: null, otro: null });
    expect(() => lanzarSiInvalido(c)).not.toThrow();
  });

  it('acepta 80 y 443 y de 1024 a 65535; rechaza el resto', async () => {
    for (const p of [80, 443, 1024, 65535]) {
      const campo = p === 443 ? 'nginx-https' : 'nginx-http';
      const otro = p === 443 ? 8080 : 8443;
      expect((await comprobarPuertoWeb(deps(), cfgBase(), campo, p, otro)).valido, `${p}`).toBe(
        true,
      );
    }
    for (const p of [0, 22, 1023, 65536, 80.5, Number.NaN]) {
      const c = await comprobarPuertoWeb(deps(), cfgBase(), 'nginx-http', p, 443);
      expect(c.problema, `${p}`).toBe('rango');
    }
  });

  it('en Linux y macOS un puerto bajo avisa y propone 8080 u 8443, sin pedir nada', async () => {
    const http = await comprobarPuertoWeb(
      deps({}, { minimo: 1024 }),
      cfgBase(),
      'nginx-http',
      80,
      443,
    );
    expect(http).toMatchObject({ valido: false, problema: 'privilegios', propuesta: 8080 });
    const https = await comprobarPuertoWeb(
      deps({}, { minimo: 1024 }),
      cfgBase(),
      'nginx-https',
      443,
      8080,
    );
    expect(https).toMatchObject({ valido: false, problema: 'privilegios', propuesta: 8443 });
    expect(() => lanzarSiInvalido(http)).toThrow(/permisos de administrador.*8080/);
    // Un puerto alto sí vale.
    expect(
      (await comprobarPuertoWeb(deps({}, { minimo: 1024 }), cfgBase(), 'nginx-http', 8080, 443))
        .valido,
    ).toBe(true);
  });

  it('un puerto ocupado nombra al proceso real (PID y nombre) y propone otro libre', async () => {
    const c = await comprobarPuertoWeb(
      deps({ 8080: { pid: 4321, nombre: 'httpd.exe' } }),
      cfgBase(),
      'nginx-http',
      8080,
      443,
    );
    expect(c).toMatchObject({
      valido: false,
      problema: 'ocupado',
      ocupante: { pid: 4321, nombre: 'httpd.exe' },
      propuesta: 8081,
    });
    let error: unknown;
    try {
      lanzarSiInvalido(c);
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(ErrorWolf);
    expect((error as ErrorWolf).codigo).toBe('servicios.puerto_ocupado');
    expect((error as ErrorWolf).datos).toMatchObject({
      pid: 4321,
      nombre: 'httpd.exe',
      puerto: 8080,
    });
    expect((error as ErrorWolf).message).toContain('httpd.exe');
  });

  it('el proceso propio del servicio (su PID) no cuenta como ocupante', async () => {
    const c = await comprobarPuertoWeb(
      deps({ 8080: { pid: 77, nombre: 'nginx.exe' } }, { propios: [77] }),
      cfgBase(),
      'nginx-http',
      8080,
      443,
    );
    expect(c.valido).toBe(true);
  });

  it('un puerto de otro servicio de WolfCore Dev se rechaza por su nombre', async () => {
    const c = await comprobarPuertoWeb(deps(), cfgBase(), 'nginx-http', 3306, 443);
    expect(c.problema).toBe('asignado');
    expect(c.otro).toBe('MySQL');
    // El de Apache y los puertos de PHP tampoco.
    expect((await comprobarPuertoWeb(deps(), cfgBase(), 'nginx-http', 8581, 443)).otro).toBe(
      'Apache',
    );
    expect((await comprobarPuertoWeb(deps(), cfgBase(), 'nginx-http', 9000, 443)).problema).toBe(
      'asignado',
    );
    // HTTP y HTTPS de Nginx no pueden coincidir.
    expect((await comprobarPuertoWeb(deps(), cfgBase(), 'nginx-http', 8443, 8443)).problema).toBe(
      'misma_que_otra',
    );
  });

  it('un puerto reservado por el sistema se rechaza', async () => {
    const d = deps();
    d.plataforma.rangosReservados = async () => [{ desde: 8000, hasta: 8100 }];
    const c = await comprobarPuertoWeb(d, cfgBase(), 'nginx-http', 8080, 443);
    expect(c.problema).toBe('reservado');
  });
});

/* ───────────── Con el núcleo y una plataforma falsa ───────────── */

let base: string;
let carpeta: string;
let hostsArchivo: string;
let plataforma: PlataformaFalsa;
let nucleos: Nucleo[];
let escrituraAdmin: number;

const crear = async (): Promise<Nucleo> => {
  const n = await Nucleo.crear({
    barrerHuerfanos: false,
    base,
    plataforma,
    sonda: async () => false,
    fetch: (async () => new Response('{}')) as typeof fetch,
  });
  nucleos.push(n);
  return n;
};

const datos = (extra: Partial<Omit<Sitio, 'id'>> = {}): Omit<Sitio, 'id'> => ({
  nombre: 'Demo',
  dominio: 'demo.test',
  alias: [],
  carpeta,
  tipo: 'estatico',
  php: null,
  puertoProxy: null,
  reglasExtra: '',
  urlBaseVar: null,
  datosReales: false,
  https: false,
  redirigirHttps: false,
  confiado: false,
  git: null,
  procesos: [],
  runtimes: {},
  nota: '',
  ...extra,
});

beforeEach(() => {
  base = mkdtempSync(path.join(os.tmpdir(), 'pel-puertos-web-'));
  carpeta = path.join(base, 'proyecto');
  mkdirSync(carpeta);
  hostsArchivo = path.join(base, 'hosts');
  writeFileSync(hostsArchivo, '127.0.0.1 localhost\r\n');
  escrituraAdmin = 0;
  plataforma = new PlataformaFalsa({ rutaHosts: hostsArchivo });
  plataforma.escribirComoAdmin = async (destino, contenido) => {
    escrituraAdmin++;
    writeFileSync(destino, contenido);
    return { ok: true as const };
  };
  nucleos = [];
});

afterEach(async () => {
  vi.restoreAllMocks();
  for (const n of nucleos) await n.cerrar({ detenerServicios: false });
  rmSync(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

describe('cambiarPuertosWeb de Nginx', () => {
  it('el sitio .test y su certificado HTTPS siguen funcionando tras cambiar los dos puertos', async () => {
    const n = await crear();
    const { sitio, aplicar } = await n.guardarSitio(datos({ https: true }));
    expect(aplicar.httpsPendiente).toEqual([]);
    const antes = readFileSync(n.rutas.vhost('demo'), 'utf8');
    expect(antes).toContain('listen 127.0.0.1:80;');
    expect(antes).toContain('listen 127.0.0.1:443 ssl;');
    const crt = /ssl_certificate "([^"]+)";/.exec(antes)![1]!;
    const hostsAntes = readFileSync(hostsArchivo, 'utf8');
    expect(hostsAntes).toContain('demo.test');
    expect(existsSync(crt)).toBe(true);
    const contenidoCrt = readFileSync(crt, 'utf8');

    const r = await n.cambiarPuertosWeb('nginx', { http: 8080, https: 8443 });
    expect(r.errores).toEqual([]);

    const cfg = await n.config.leer();
    expect(cfg.servicios.nginx.puerto).toBe(8080);
    expect(cfg.https.puerto).toBe(8443);
    const despues = readFileSync(n.rutas.vhost('demo'), 'utf8');
    // El vhost toma los dos puertos nuevos, siempre en 127.0.0.1…
    expect(despues).toContain('listen 127.0.0.1:8080;');
    expect(despues).toContain('listen 127.0.0.1:8443 ssl;');
    expect(despues).not.toContain('listen 127.0.0.1:80;');
    expect(despues).not.toMatch(/listen (0\.0\.0\.0|\*|\[::\])/);
    // …con el mismo certificado (no cambia con el puerto) y el .test sigue en hosts.
    expect(/ssl_certificate "([^"]+)";/.exec(despues)![1]).toBe(crt);
    expect(existsSync(crt)).toBe(true);
    expect(readFileSync(crt, 'utf8')).toBe(contenidoCrt);
    expect(readFileSync(hostsArchivo, 'utf8')).toContain('demo.test');
    // La dirección del sitio sale del puerto configurado.
    expect((await n.sitios.listar()).find((x) => x.id === sitio.id)?.dominio).toBe('demo.test');
    expect(cfg.sitios[0]?.https).toBe(true);
  });

  it('con solo el HTTPS cambia únicamente ese puerto', async () => {
    const n = await crear();
    await n.guardarSitio(datos({ https: true }));
    await n.cambiarPuertosWeb('nginx', { https: 8443 });
    const cfg = await n.config.leer();
    expect(cfg.servicios.nginx.puerto).toBe(80);
    expect(cfg.https.puerto).toBe(8443);
    const v = readFileSync(n.rutas.vhost('demo'), 'utf8');
    expect(v).toContain('listen 127.0.0.1:80;');
    expect(v).toContain('listen 127.0.0.1:8443 ssl;');
  });

  it('un puerto ocupado por un programa ajeno se rechaza nombrándolo y no cambia nada', async () => {
    const n = await crear();
    await n.guardarSitio(datos());
    plataforma.puertos.set(8080, { pid: 4321, nombre: 'httpd.exe' });
    const detener = vi.spyOn(n.servicios, 'detener');
    let error: unknown;
    try {
      await n.cambiarPuertosWeb('nginx', { http: 8080 });
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(ErrorWolf);
    expect((error as ErrorWolf).message).toContain('httpd.exe');
    expect((error as ErrorWolf).message).toContain('4321');
    expect((await n.config.leer()).servicios.nginx.puerto).toBe(80);
    // No se detuvo nada: el Nginx del equipo (si lo hay) no se toca.
    expect(detener).not.toHaveBeenCalled();
  });

  it('comprobarPuertoWeb no avisa de un puerto libre y nombra al ocupante de uno ocupado', async () => {
    const n = await crear();
    expect(await n.comprobarPuertoWeb('nginx-http', 8080)).toMatchObject({
      valido: true,
      problema: null,
      ocupante: null,
    });
    plataforma.puertos.set(8080, { pid: 99, nombre: 'node.exe' });
    expect(await n.comprobarPuertoWeb('nginx-http', 8080)).toMatchObject({
      valido: false,
      problema: 'ocupado',
      ocupante: { pid: 99, nombre: 'node.exe' },
    });
  });

  it('en Linux/macOS rechaza 80 y 443 con la propuesta 8080/8443 y nunca pide permisos', async () => {
    plataforma.minimoSinPrivilegios = 1024;
    const n = await crear();
    await n.cambiarPuertosWeb('nginx', { http: 8080, https: 8443 });
    const antes = escrituraAdmin;
    await expect(n.cambiarPuertosWeb('nginx', { http: 80 })).rejects.toMatchObject({
      codigo: 'servicios.puerto_privilegiado',
      datos: { alternativo: 8080 },
    });
    await expect(n.cambiarPuertosWeb('nginx', { https: 443 })).rejects.toMatchObject({
      codigo: 'servicios.puerto_privilegiado',
      datos: { alternativo: 8443 },
    });
    expect((await n.comprobarPuertoWeb('nginx-http', 80)).propuesta).toBe(8080);
    expect(escrituraAdmin).toBe(antes);
    const cfg = await n.config.leer();
    expect([cfg.servicios.nginx.puerto, cfg.https.puerto]).toEqual([8080, 8443]);
  });

  it('con Nginx encendido y puerto nuevo lo reinicia; si no estaba encendido no lo toca', async () => {
    const n = await crear();
    const sup = (n as unknown as { supervisor: { estado: (id: string) => string } }).supervisor;
    const orden: string[] = [];
    vi.spyOn(n.servicios, 'detener').mockImplementation(async (id) => {
      orden.push(`detener ${id}`);
    });
    vi.spyOn(n.servicios, 'iniciar').mockImplementation(async (id) => {
      orden.push(`iniciar ${id}`);
    });
    await n.cambiarPuertosWeb('nginx', { http: 8080 });
    expect(orden).toEqual([]);
    vi.spyOn(sup, 'estado').mockImplementation((id) => (id === 'nginx' ? 'encendido' : 'apagado'));
    const r = await n.cambiarPuertosWeb('nginx', { http: 8081 });
    expect(orden).toEqual(['detener nginx', 'iniciar nginx']);
    expect(r.reiniciados).toEqual(['Nginx']);
  });
});

describe('cambiarPuertosWeb de Apache', () => {
  it('guarda el puerto (80 y 443 permitidos), aplica los vhosts y rechaza el de otro servicio', async () => {
    const n = await crear();
    await n.cambiarPuertosWeb('apache', { http: 8600 });
    expect((await n.config.leer()).servicios.apache.puerto).toBe(8600);
    await expect(n.cambiarPuertosWeb('apache', { http: 3306 })).rejects.toMatchObject({
      codigo: 'servicios.puerto_asignado',
    });
    // El puerto 80 es de Nginx: choca; 443 también (HTTPS).
    await expect(n.cambiarPuertosWeb('apache', { http: 80 })).rejects.toMatchObject({
      codigo: 'servicios.puerto_asignado',
    });
    // Con Nginx en otro puerto, 80 es válido para Apache.
    await n.cambiarPuertosWeb('nginx', { http: 8080 });
    await n.cambiarPuertosWeb('apache', { http: 80 });
    expect((await n.config.leer()).servicios.apache.puerto).toBe(80);
  });
});

describe('«Encender al iniciar» de Nginx, Apache y PHP', () => {
  it('se guarda por servicio sin encender ni apagar nada', async () => {
    const n = await crear();
    const iniciar = vi.spyOn(n.servicios, 'iniciar');
    await n.autoIniciarServicio('nginx', true);
    await n.autoIniciarServicio('apache', true);
    await n.autoIniciarServicio('php-8.4', true);
    await n.autoIniciarServicio('php-8.3', true);
    await n.autoIniciarServicio('php-8.3', false);
    const c = (await n.config.leer()).servicios;
    expect(c.nginx.autoIniciar).toBe(true);
    expect(c.apache.autoIniciar).toBe(true);
    expect(c.php.autoIniciar).toEqual(['8.4']);
    expect(iniciar).not.toHaveBeenCalled();
    await expect(n.autoIniciarServicio('ftp', true)).rejects.toMatchObject({
      codigo: 'arranque.servicio_invalido',
    });
  });

  it('al abrir la app se encienden en orden: bases de datos, PHP, Apache, Nginx, y al final el grupo', async () => {
    writeFileSync(
      path.join(base, 'config.json'),
      JSON.stringify({
        version: 1,
        servicios: {
          datos: { mailpit: { autoIniciar: true } },
          nginx: { autoIniciar: true },
          apache: { autoIniciar: true },
          php: { autoIniciar: ['8.4', '7.4'] },
        },
        arranque: { grupo: 'trabajo' },
        workspaces: [{ id: 'trabajo', nombre: 'Trabajo', elementos: [] }],
      }),
    );
    const instalados = Instalador.prototype.instalados;
    vi.spyOn(Instalador.prototype, 'instalados').mockImplementation(async function (
      this: Instalador,
      servicio: string,
    ) {
      if (servicio === 'php') return ['8.4'];
      if (['mailpit', 'nginx', 'apache'].includes(servicio)) return ['1.0.0'];
      return instalados.call(this, servicio);
    });
    const orden: string[] = [];
    vi.spyOn(Servicios.prototype, 'iniciar').mockImplementation(async (id) => {
      orden.push(String(id));
    });
    const { Workspaces } = await import('../src/workspaces/workspaces');
    vi.spyOn(Workspaces.prototype, 'iniciar').mockImplementation(async (id) => {
      orden.push(`grupo:${id}`);
      return [];
    });
    const n = await crear();
    expect(n).toBeDefined();
    await vi.waitFor(() => expect(orden).toContain('grupo:trabajo'));
    // PHP 7.4 no está instalado: se salta sin ruido.
    expect(orden).toEqual(['mailpit', 'php-8.4', 'apache', 'nginx', 'grupo:trabajo']);
  });
});

describe('Ajustes › Arranque: resumen y cambios', () => {
  it('reúne servicios y procesos en el orden de arranque y deja cambiar cada opción', async () => {
    const instalados = Instalador.prototype.instalados;
    vi.spyOn(Instalador.prototype, 'instalados').mockImplementation(async function (
      this: Instalador,
      servicio: string,
    ) {
      if (servicio === 'php') return ['8.4', '8.3'];
      if (['mailpit', 'nginx', 'apache'].includes(servicio)) return ['1.0.0'];
      return instalados.call(this, servicio);
    });
    const n = await crear();
    await n.guardarSitio(
      datos({
        procesos: [
          {
            id: 'dev',
            nombre: 'Servidor de desarrollo',
            comando: ['npm', 'run', 'dev'],
            cwd: 'raiz',
            autoIniciar: false,
            reiniciar: false,
            puerto: null,
            proxy: false,
          },
        ],
      }),
    );
    await n.autoIniciarServicio('nginx', true);
    await n.autoIniciarServicio('mailpit', true);
    let r = await n.arranque.resumen();
    expect(r.servicios.map((s) => s.id)).toEqual([
      'mailpit',
      'php-8.4',
      'php-8.3',
      'apache',
      'nginx',
    ]);
    expect(r.servicios.map((s) => s.autoIniciar)).toEqual([true, false, false, false, true]);
    expect(r.procesos).toEqual([
      expect.objectContaining({
        id: 'demo/dev',
        sitio: 'Demo',
        nombre: 'Servidor de desarrollo',
        autoIniciar: false,
      }),
    ]);
    expect(r.abrirEnBandeja).toBe(false);
    expect(r.grupo).toBeNull();

    const sitioId = r.procesos[0]!.sitioId;
    await n.arranque.autoIniciarProceso(sitioId, 'dev', true);
    await n.arranque.fijarAbrirEnBandeja(true);
    await n.workspaces.guardar({ id: 'trabajo', nombre: 'Trabajo', elementos: [] });
    await n.arranque.fijarGrupo('trabajo');
    r = await n.arranque.resumen();
    expect(r.procesos[0]!.autoIniciar).toBe(true);
    expect(r.abrirEnBandeja).toBe(true);
    expect(r.grupo).toBe('trabajo');
    expect(r.grupos).toEqual([{ id: 'trabajo', nombre: 'Trabajo' }]);
    await expect(n.arranque.fijarGrupo('no-existe')).rejects.toMatchObject({
      codigo: 'arranque.grupo_no_existe',
    });
    await expect(n.arranque.autoIniciarProceso(sitioId, 'otro', true)).rejects.toMatchObject({
      codigo: 'arranque.proceso_no_existe',
    });
    await n.arranque.fijarGrupo(null);
    expect((await n.arranque.resumen()).grupo).toBeNull();
  });
});

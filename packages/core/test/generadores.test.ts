import { mkdir, readdir, readFile, rm, stat, symlink, writeFile } from 'node:fs/promises';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { carpetaTemporal } from './temporales';
import { ErrorWolf } from '../src/errores';
import { Nucleo } from '../src/nucleo';
import type { Plataforma } from '../src/plataforma/tipos';
import {
  crearProyecto as crearProyectoReal,
  validarCarpetaNueva,
  validarNombreProyecto,
  type DepsCrearProyecto,
} from '../src/proyectos/crear';
import {
  generador,
  TIPOS_GENERADOR,
  type PedidoProyecto,
  type TipoGenerador,
} from '../src/proyectos/generadores';
import type { PasoReceta } from '../src/proyectos/config';
import type { ResultadoReceta } from '../src/proyectos/recetas';
import type { Sitio } from '../src/tipos';

/** Clave de prueba (obviamente falsa) del usuario propio de la base: la pasa el proceso principal. */
const CLAVE_BD = 'clave-bd-prueba-falsa-0000';
const crearProyecto = (
  d: DepsCrearProyecto,
  p: PedidoProyecto,
  o: Parameters<typeof crearProyectoReal>[2] = { secretos: { claveBd: CLAVE_BD } },
): ReturnType<typeof crearProyectoReal> => crearProyectoReal(d, p, o);

vi.setConfig({ testTimeout: 30_000, hookTimeout: 30_000 });

const pedido = (tipo: TipoGenerador, extra: Partial<PedidoProyecto> = {}): PedidoProyecto => ({
  tipo,
  nombre: 'mi-tienda',
  carpeta: 'C:\\Proyectos\\mi-tienda',
  php: '8.4',
  base: { instancia: null, nombre: 'mi_tienda' },
  opciones: {},
  ...extra,
});

const tipos = (p: PasoReceta[]): string[] => p.map((x) => x.tipo);
const paso = (p: PasoReceta[], tipo: string): PasoReceta => p.find((x) => x.tipo === tipo)!;

describe('generadores: lista de pasos', () => {
  it('hay un generador por cada tipo y el dominio es <nombre>.test', () => {
    for (const t of TIPOS_GENERADOR)
      expect(generador(t).dominio('mi-tienda')).toBe('mi-tienda.test');
  });

  it('Laravel: composer, .env, clave, base, migraciones y sitio, en ese orden', () => {
    const p = generador('laravel').pasos(pedido('laravel'));
    // La base va antes que el .env: el .env nunca apunta a una base que no se pudo crear.
    expect(tipos(p)).toEqual([
      'crear-desde-composer',
      'bd-crear',
      'env-crear',
      'key-generate',
      'migrar',
      'sitio-crear',
    ]);
    expect(paso(p, 'crear-desde-composer').args).toEqual({ paquete: 'laravel/laravel' });
    expect(paso(p, 'bd-crear').args).toMatchObject({ motor: 'mysql', base: 'mi_tienda' });
    expect(paso(p, 'sitio-crear').args).toMatchObject({
      tipo: 'laravel',
      dominio: 'mi-tienda.test',
      php: '8.4',
      https: true,
    });
    expect(new Set(p.map((x) => x.id)).size).toBe(p.length);
  });

  it('Laravel con un starter kit cambia el paquete y compila los recursos', () => {
    const p = generador('laravel').pasos(pedido('laravel', { opciones: { starterKit: 'vue' } }));
    expect(paso(p, 'crear-desde-composer').args).toEqual({ paquete: 'laravel/vue-starter-kit' });
    expect(tipos(p)).toEqual([
      'crear-desde-composer',
      'bd-crear',
      'env-crear',
      'key-generate',
      'migrar',
      'npm-ci',
      'npm-build',
      'sitio-crear',
    ]);
    const ninguno = generador('laravel').pasos(
      pedido('laravel', { opciones: { starterKit: 'ninguno' } }),
    );
    expect(paso(ninguno, 'crear-desde-composer').args).toEqual({ paquete: 'laravel/laravel' });
  });

  it('con una instancia, los pasos de base apuntan a ella y no al motor', () => {
    const p = generador('laravel').pasos(
      pedido('laravel', { base: { instancia: 'mariadb@11.4', nombre: 'tienda' } }),
    );
    expect(paso(p, 'bd-crear').args).toEqual({
      instancia: 'mariadb@11.4',
      base: 'tienda',
      usuario: 'wolf_u_tienda',
      nueva: true,
    });
    expect(paso(p, 'env-crear').args).toEqual({
      instancia: 'mariadb@11.4',
      base: 'tienda',
      usuario: 'wolf_u_tienda',
    });
  });

  it('sin base no hay pasos de base ni migraciones', () => {
    const p = generador('laravel').pasos(pedido('laravel', { base: null }));
    expect(tipos(p)).toEqual(['crear-desde-composer', 'env-crear', 'key-generate', 'sitio-crear']);
    // Sin base: sesión y caché en archivos (el .env.example las pone en `database`).
    expect(paso(p, 'env-crear').args).toEqual({
      valores: { SESSION_DRIVER: 'file', CACHE_STORE: 'file', QUEUE_CONNECTION: 'sync' },
    });
  });

  it('CodeIgniter 4 usa appstarter y su .env; CodeIgniter 3 escribe database.php', () => {
    const ci4 = generador('codeigniter4').pasos(pedido('codeigniter4'));
    expect(paso(ci4, 'crear-desde-composer').args).toEqual({ paquete: 'codeigniter4/appstarter' });
    expect(tipos(ci4)).toEqual(['crear-desde-composer', 'bd-crear', 'env-crear', 'sitio-crear']);
    const ci3 = generador('codeigniter3').pasos(pedido('codeigniter3'));
    expect(paso(ci3, 'crear-desde-composer').args).toEqual({ paquete: 'codeigniter/framework' });
    expect(tipos(ci3)).toEqual([
      'crear-desde-composer',
      'bd-crear',
      'config-bd-crear',
      'sitio-crear',
    ]);
    expect(paso(ci3, 'config-bd-crear').args).toMatchObject({ marco: 'codeigniter3' });
    expect(paso(ci3, 'sitio-crear').args).toMatchObject({ tipo: 'codeigniter3' });
    // Sin base el paso corre igual (base_url y entorno), sin tocar database.php.
    const sin = generador('codeigniter3').pasos(pedido('codeigniter3', { base: null }));
    expect(tipos(sin)).toEqual(['crear-desde-composer', 'config-bd-crear', 'sitio-crear']);
    expect(paso(sin, 'config-bd-crear').args).toEqual({ marco: 'codeigniter3', sinBd: true });
  });

  it('Symfony: la conexión va en .env.local y el webapp se pide aparte', () => {
    const p = generador('symfony').pasos(pedido('symfony', { opciones: { symfonyWebapp: true } }));
    // Con los scripts: Flex aplica las recetas (public/index.php, config/, bin/console).
    expect(paso(p, 'crear-desde-composer').args).toEqual({
      paquete: 'symfony/skeleton',
      scripts: true,
    });
    // `require` es un paso propio: si falla se reintenta sin repetir la creación.
    expect(tipos(p)).toEqual([
      'crear-desde-composer',
      'composer-requerir',
      'bd-crear',
      'env-crear',
      'sitio-crear',
    ]);
    expect(paso(p, 'composer-requerir').args).toEqual({ paquetes: ['symfony/webapp-pack'] });
    expect(paso(p, 'env-crear').args).toMatchObject({ destino: '.env.local' });
    // Vhost de raíz public/ y solo index.php: el de tipo laravel.
    expect(paso(p, 'sitio-crear').args).toMatchObject({ tipo: 'laravel' });
    const sin = generador('symfony').pasos(pedido('symfony'));
    expect(paso(sin, 'crear-desde-composer').args).toEqual({
      paquete: 'symfony/skeleton',
      scripts: true,
    });
  });

  it('FastAPI: plantilla, venv, pip, base y proceso uvicorn; pgvector agrega su paso', () => {
    const p = generador('fastapi').pasos(
      pedido('fastapi', {
        php: undefined,
        python: '3.12',
        opciones: { pgvector: true },
      }),
    );
    expect(tipos(p)).toEqual([
      'copiar-plantilla-interna',
      'python-venv',
      'pip-install',
      'bd-crear',
      'env-crear',
      'pgvector-activar',
      'sitio-crear',
    ]);
    expect(paso(p, 'bd-crear').args).toMatchObject({ motor: 'postgresql' });
    const procesos = paso(p, 'sitio-crear').args!.procesos as {
      comando: string[];
      proxy: boolean;
    }[];
    expect(procesos[0]!.comando).toContain('main:app');
    expect(procesos[0]!.proxy).toBe(true);
    const sinVector = generador('fastapi').pasos(pedido('fastapi', { php: undefined }));
    expect(tipos(sinVector)).not.toContain('pgvector-activar');
  });

  it('WordPress: descarga con la confirmación del pedido y crea wp-config', () => {
    const p = generador('wordpress').pasos(
      pedido('wordpress', { opciones: { confirmarHuellaDebil: true } }),
    );
    expect(tipos(p)).toEqual(['descargar-plantilla', 'bd-crear', 'config-bd-crear', 'sitio-crear']);
    expect(paso(p, 'descargar-plantilla').args).toMatchObject({
      servicio: 'wordpress',
      confirmarHuellaDebil: true,
    });
    const sin = generador('wordpress').pasos(pedido('wordpress'));
    expect(paso(sin, 'descargar-plantilla').args).not.toHaveProperty('confirmarHuellaDebil');
  });

  it('el sitio estático no crea base', () => {
    const p = generador('estatico').pasos(pedido('estatico', { php: undefined, base: null }));
    expect(tipos(p)).toEqual(['copiar-plantilla-interna', 'sitio-crear']);
  });
});

describe('validación del nombre', () => {
  it.each(['mi-tienda', 'a', 'demo2', 'a'.repeat(40)])('acepta %s', (n) => {
    expect(validarNombreProyecto(n)).toBe(n);
  });

  it.each([
    '',
    'Mi-Tienda',
    '-x',
    'x-',
    'a--b',
    '../x',
    'a/b',
    'a\\b',
    'a b',
    'con',
    'nul',
    'com1',
    'a.b',
    'a'.repeat(41),
    'ñandú',
  ])('rechaza "%s"', (n) => {
    expect(() => validarNombreProyecto(n)).toThrow(
      expect.objectContaining({ codigo: 'proyectos.nombre_invalido' }),
    );
  });

  it('rechaza lo que no es texto', () => {
    expect(() => validarNombreProyecto(undefined)).toThrow(ErrorWolf);
    expect(() => validarNombreProyecto({ toString: () => 'ok' })).toThrow(ErrorWolf);
  });
});

describe('validación de la carpeta', () => {
  let base: string;
  let datos: string;
  beforeEach(async () => {
    base = await carpetaTemporal('pel-gen-');
    datos = await carpetaTemporal('pel-gen-datos-');
  });

  it('una carpeta que no existe se crea; una vacía se usa tal cual', async () => {
    expect(await validarCarpetaNueva(path.join(base, 'p'), 'p', datos)).toEqual({ crear: true });
    await mkdir(path.join(base, 'vacia'));
    expect(await validarCarpetaNueva(path.join(base, 'vacia'), 'vacia', datos)).toEqual({
      crear: false,
    });
  });

  it('una carpeta con cualquier archivo da proyectos.carpeta_no_vacia', async () => {
    await mkdir(path.join(base, 'p'));
    await writeFile(path.join(base, 'p', '.gitkeep'), '');
    await expect(validarCarpetaNueva(path.join(base, 'p'), 'p', datos)).rejects.toMatchObject({
      codigo: 'proyectos.carpeta_no_vacia',
    });
  });

  it('rechaza rutas relativas, con .., de red, sin padre, un archivo o distinto nombre', async () => {
    const malo = { codigo: 'proyectos.carpeta_invalida' };
    await expect(validarCarpetaNueva('p', 'p', datos)).rejects.toMatchObject(malo);
    await expect(
      validarCarpetaNueva(`${base}${path.sep}..${path.sep}p`, 'p', datos),
    ).rejects.toMatchObject(malo);
    await expect(validarCarpetaNueva('\\\\servidor\\recurso\\p', 'p', datos)).rejects.toMatchObject(
      malo,
    );
    await expect(validarCarpetaNueva('//servidor/recurso/p', 'p', datos)).rejects.toMatchObject(
      malo,
    );
    await expect(
      validarCarpetaNueva(path.join(base, 'no', 'hay', 'p'), 'p', datos),
    ).rejects.toMatchObject(malo);
    await expect(validarCarpetaNueva(path.join(base, 'p'), 'otro', datos)).rejects.toMatchObject(
      malo,
    );
    await expect(validarCarpetaNueva(undefined, 'p', datos)).rejects.toMatchObject(malo);
    await expect(validarCarpetaNueva('', 'p', datos)).rejects.toMatchObject(malo);
    await writeFile(path.join(base, 'archivo'), 'x');
    await expect(
      validarCarpetaNueva(path.join(base, 'archivo'), 'archivo', datos),
    ).rejects.toMatchObject(malo);
  });

  it('nunca dentro de la carpeta de datos de WolfCore Dev', async () => {
    await expect(validarCarpetaNueva(path.join(datos, 'p'), 'p', datos)).rejects.toMatchObject({
      codigo: 'proyectos.carpeta_invalida',
    });
  });

  it('un enlace no sirve como carpeta del proyecto', async () => {
    const real = path.join(base, 'real');
    await mkdir(real);
    try {
      await symlink(real, path.join(base, 'enlace'), 'junction');
    } catch {
      return; // sin permiso para crear enlaces en este equipo
    }
    await expect(
      validarCarpetaNueva(path.join(base, 'enlace'), 'enlace', datos),
    ).rejects.toMatchObject({
      codigo: 'proyectos.carpeta_invalida',
    });
  });
});

describe('crearProyecto (sobre fakes: sin red, sin Composer, sin bases reales)', () => {
  let base: string;
  let datos: string;
  let creados: { datos: Omit<Sitio, 'id'>; receta: PasoReceta[] }[];
  let ejecutadas: { id: string; receta: PasoReceta[] }[];
  let pasosListos: string[];
  let baseMarcada: boolean;
  let iniciados: string[];
  let resultado: ResultadoReceta;
  let bases: string[];
  let php: string[];
  let confiadas: string[];

  const deps = (extra: Partial<DepsCrearProyecto> = {}): DepsCrearProyecto => ({
    rutas: { base: datos },
    crearSitio: async (d, receta) => {
      creados.push({ datos: d, receta: [...receta] });
      return { sitio: { ...d, id: 'mi-tienda' } as Sitio };
    },
    ejecutarReceta: async (id, receta) => {
      ejecutadas.push({ id, receta });
      return resultado;
    },
    estadoReceta: () => ({
      pasos: pasosListos.map((tipo) => ({
        tipo,
        estado: 'listo',
        marcas: tipo === 'bd-crear' && baseMarcada ? ['base-creada'] : [],
      })),
    }),
    sitios: async () => [],
    basesDe: async () => bases,
    phpInstaladas: async () => php,
    pythonInstaladas: async () => ['3.12.10', '3.13.1'],
    iniciarProcesos: async (id) => void iniciados.push(id),
    confiar: async (id) => void confiadas.push(id),
    ...extra,
  });

  const nuevo = (extra: Partial<PedidoProyecto> = {}): PedidoProyecto =>
    pedido('laravel', { carpeta: path.join(base, 'mi-tienda'), ...extra });

  beforeEach(async () => {
    base = await carpetaTemporal('pel-gen-');
    datos = await carpetaTemporal('pel-gen-datos-');
    creados = [];
    ejecutadas = [];
    pasosListos = ['crear-desde-composer', 'env-crear', 'key-generate', 'bd-crear'];
    baseMarcada = true;
    iniciados = [];
    resultado = { estado: 'lista' };
    bases = [];
    php = ['8.3', '8.4'];
    confiadas = [];
  });

  describe('usuario propio de la base (la clave la pasa el proceso principal)', () => {
    it('sin clave no se crea nada: ni carpeta, ni sitio, ni receta (proyectos.clave_bd_falta)', async () => {
      await expect(crearProyecto(deps(), nuevo(), {})).rejects.toMatchObject({
        codigo: 'proyectos.clave_bd_falta',
      });
      await expect(stat(path.join(base, 'mi-tienda'))).rejects.toThrow();
      expect(creados).toEqual([]);
      expect(ejecutadas).toEqual([]);
    });

    it('la receta lleva solo el nombre del usuario; la clave va por la corrida y no en los argumentos', async () => {
      const guardadas: string[] = [];
      const claves: (string | undefined)[] = [];
      await crearProyecto(
        deps({
          ejecutarReceta: async (id, receta, secretos) => {
            ejecutadas.push({ id, receta });
            claves.push(secretos?.claveBd);
            return resultado;
          },
        }),
        nuevo(),
        {
          secretos: { claveBd: CLAVE_BD },
          alCrearSitio: async (id) => void guardadas.push(id),
        },
      );
      expect(guardadas).toEqual(['mi-tienda']);
      expect(claves).toEqual([CLAVE_BD]);
      const pasos = ejecutadas[0]!.receta;
      for (const tipo of ['bd-crear', 'env-crear']) {
        expect(paso(pasos, tipo).args).toMatchObject({ usuario: 'wolf_u_mi_tienda' });
      }
      expect(JSON.stringify(pasos)).not.toContain(CLAVE_BD);
      expect(JSON.stringify(creados)).not.toContain(CLAVE_BD);
    });

    it('si la clave no se puede guardar, la receta no corre (no se crea el usuario de la base)', async () => {
      const r = await crearProyecto(deps(), nuevo(), {
        secretos: { claveBd: CLAVE_BD },
        alCrearSitio: async () => {
          throw new Error('Sin cifrado del sistema');
        },
      });
      expect(r.receta.estado).toBe('error');
      expect(ejecutadas).toEqual([]);
      expect(JSON.stringify(r)).not.toContain(CLAVE_BD);
    });

    it('sin base no se pide clave ni se llama a alCrearSitio', async () => {
      let llamado = false;
      const r = await crearProyecto(deps(), nuevo({ base: null }), {
        alCrearSitio: async () => void (llamado = true),
      });
      expect(r.receta.estado).toBe('lista');
      expect(llamado).toBe(false);
    });

    it('MongoDB no usa usuario: no se pide clave', async () => {
      const p = nuevo({ base: { instancia: 'mongodb@7.0', nombre: 'mi_tienda' } });
      const r = await crearProyecto(deps(), p, {});
      expect(r.receta.estado).toBe('lista');
      expect(JSON.stringify(ejecutadas[0]!.receta)).not.toContain('wolf_u_');
    });

    it('I3: sin cifrado (sinUsuarioPropio) se crea con la conexión del administrador y se avisa', async () => {
      let llamado = false;
      const r = await crearProyecto(deps(), nuevo(), {
        sinUsuarioPropio: true,
        alCrearSitio: async () => void (llamado = true),
      });
      expect(r.receta.estado).toBe('lista');
      expect(r.sinUsuarioPropio).toBe(true);
      expect(llamado).toBe(false);
      expect(JSON.stringify(ejecutadas[0]!.receta)).not.toContain('wolf_u_');
      expect(JSON.stringify(creados[0]!.receta)).not.toContain('wolf_u_');
    });
  });

  it('crea la carpeta y el sitio confiado con HTTPS y corre la receta del generador', async () => {
    const r = await crearProyecto(deps(), nuevo());
    expect((await stat(path.join(base, 'mi-tienda'))).isDirectory()).toBe(true);
    expect(creados).toHaveLength(1);
    expect(creados[0]!.datos).toMatchObject({
      dominio: 'mi-tienda.test',
      tipo: 'laravel',
      php: '8.4',
      https: true,
      confiado: true,
      carpeta: path.join(base, 'mi-tienda'),
    });
    expect(ejecutadas[0]!.id).toBe('mi-tienda');
    expect(tipos(ejecutadas[0]!.receta)).toContain('crear-desde-composer');
    expect(r.receta.estado).toBe('lista');
    expect(r.creado).toEqual({ carpeta: true, base: 'mi_tienda', sitio: 'mi-tienda' });
    expect(confiadas).toEqual(['mi-tienda']);
  });

  it('sin PHP en el pedido usa la rama 8.x más nueva instalada', async () => {
    php = ['8.2', '8.4', '7.4'];
    await crearProyecto(deps(), nuevo({ php: undefined }));
    expect(creados[0]!.datos.php).toBe('8.4');
  });

  it('un PHP que no está instalado se rechaza antes de crear nada', async () => {
    await expect(crearProyecto(deps(), nuevo({ php: '8.1' }))).rejects.toThrow(
      /PHP 8\.1 no está instalado/,
    );
    await expect(readdir(base)).resolves.toEqual([]);
    expect(creados).toHaveLength(0);
  });

  it('una carpeta con archivos no se toca y no se crea nada', async () => {
    const carpeta = path.join(base, 'mi-tienda');
    await mkdir(carpeta);
    await writeFile(path.join(carpeta, 'importante.txt'), 'no me pises');
    await expect(crearProyecto(deps(), nuevo())).rejects.toMatchObject({
      codigo: 'proyectos.carpeta_no_vacia',
    });
    expect(await readFile(path.join(carpeta, 'importante.txt'), 'utf8')).toBe('no me pises');
    expect(await readdir(carpeta)).toEqual(['importante.txt']);
    expect(creados).toHaveLength(0);
    expect(ejecutadas).toHaveLength(0);
  });

  it('una carpeta vacía existente se usa y no se borra si algo falla', async () => {
    const carpeta = path.join(base, 'mi-tienda');
    await mkdir(carpeta);
    await expect(
      crearProyecto(
        deps({
          crearSitio: async () => {
            throw new Error('Nginx no responde');
          },
        }),
        nuevo(),
      ),
    ).rejects.toThrow('Nginx no responde');
    expect((await stat(carpeta)).isDirectory()).toBe(true);
  });

  it('si el sitio no se puede crear, quita la carpeta que creó (solo si sigue vacía)', async () => {
    await expect(
      crearProyecto(
        deps({
          crearSitio: async () => {
            throw new Error('El dominio debe terminar en .test');
          },
        }),
        nuevo(),
      ),
    ).rejects.toThrow('terminar en .test');
    await expect(stat(path.join(base, 'mi-tienda'))).rejects.toMatchObject({ code: 'ENOENT' });
    expect(ejecutadas).toHaveLength(0);
  });

  it('un paso que falla a mitad no borra la carpeta ni la base y el resultado lo dice', async () => {
    resultado = { estado: 'error', pasoId: 'migrar', mensaje: 'migración rota' };
    pasosListos = ['crear-desde-composer', 'env-crear', 'bd-crear'];
    const r = await crearProyecto(
      deps({
        ejecutarReceta: async (id, receta) => {
          // El paso de composer dejó archivos en la carpeta antes de fallar el siguiente.
          await writeFile(path.join(base, 'mi-tienda', 'composer.json'), '{}');
          ejecutadas.push({ id, receta });
          return resultado;
        },
      }),
      nuevo(),
    );
    expect(r.receta).toMatchObject({ estado: 'error', pasoId: 'migrar' });
    expect(r.creado).toEqual({ carpeta: true, base: 'mi_tienda', sitio: 'mi-tienda' });
    expect(await readdir(path.join(base, 'mi-tienda'))).toEqual(['composer.json']);
    // Con la receta fallida no se vuelve a tomar la huella.
    expect(confiadas).toEqual([]);
  });

  it('si el fallo fue antes de crear la base, creado.base es null', async () => {
    resultado = { estado: 'error', pasoId: 'crear-desde-composer', mensaje: 'sin red' };
    pasosListos = [];
    const r = await crearProyecto(deps(), nuevo());
    expect(r.creado.base).toBeNull();
  });

  it('si la receta lanza (no solo falla un paso) se informa como error', async () => {
    const r = await crearProyecto(
      deps({
        ejecutarReceta: async () => {
          throw new Error('Ya hay una receta en curso para este proyecto');
        },
      }),
      nuevo(),
    );
    expect(r.receta).toMatchObject({
      estado: 'error',
      mensaje: expect.stringContaining('en curso'),
    });
    expect(r.creado.sitio).toBe('mi-tienda');
  });

  it('una base que ya existe se rechaza antes de crear nada (nunca se reutiliza)', async () => {
    bases = ['mi_tienda'];
    await expect(crearProyecto(deps(), nuevo())).rejects.toMatchObject({
      codigo: 'proyectos.base_existe',
    });
    await expect(readdir(base)).resolves.toEqual([]);
  });

  it('con el motor apagado falla antes de crear nada', async () => {
    await expect(
      crearProyecto(
        deps({
          basesDe: async () => {
            throw new ErrorWolf('bd.encender_servicio', 'Encienda MySQL', { nombre: 'MySQL' });
          },
        }),
        nuevo(),
      ),
    ).rejects.toMatchObject({ codigo: 'bd.encender_servicio' });
    await expect(readdir(base)).resolves.toEqual([]);
  });

  it('un dominio que ya existe se rechaza antes de crear nada', async () => {
    await expect(
      crearProyecto(
        deps({
          sitios: async () => [
            {
              dominio: 'mi-tienda.test',
              alias: [],
              carpeta: path.join(base, 'otro'),
            } as unknown as Sitio,
          ],
        }),
        nuevo(),
      ),
    ).rejects.toMatchObject({ codigo: 'proyectos.dominio_existe' });
    await expect(readdir(base)).resolves.toEqual([]);
  });

  it.each([
    ['nombre con ..', { nombre: '../x' }],
    ['nombre con mayúsculas', { nombre: 'Mi-Tienda' }],
    ['tipo inventado', { tipo: 'django' as TipoGenerador }],
    ['nombre de base con comillas', { base: { instancia: null, nombre: "x'; DROP" } }],
    ['nombre de base con guion', { base: { instancia: null, nombre: 'mi-tienda' } }],
    ['instancia inventada', { base: { instancia: 'redis@7' as never, nombre: 'x' } }],
    ['pgvector sin PostgreSQL', { opciones: { pgvector: true } }],
    ['PHP con texto', { php: '8.4; calc' }],
  ] as [string, Partial<PedidoProyecto>][])('rechaza %s sin crear nada', async (_c, extra) => {
    await expect(crearProyecto(deps(), nuevo(extra))).rejects.toThrow();
    await expect(readdir(base)).resolves.toEqual([]);
    expect(creados).toHaveLength(0);
  });

  it('WordPress solo con MySQL o MariaDB', async () => {
    await expect(
      crearProyecto(
        deps(),
        pedido('wordpress', {
          carpeta: path.join(base, 'mi-tienda'),
          base: { instancia: 'postgresql@17', nombre: 'wp' },
          opciones: { confirmarHuellaDebil: true },
        }),
      ),
    ).rejects.toThrow(/MySQL o MariaDB/);
    await expect(readdir(base)).resolves.toEqual([]);
  });

  it('FastAPI con pgvector exige PostgreSQL y guarda Python en el sitio', async () => {
    await crearProyecto(
      deps(),
      pedido('fastapi', {
        carpeta: path.join(base, 'mi-tienda'),
        php: undefined,
        python: '3.12',
        opciones: { pgvector: true },
      }),
    );
    expect(creados[0]!.datos.runtimes).toEqual({ python: '3.12' });
    expect(creados[0]!.datos.php).toBeNull();
    expect(paso(ejecutadas[0]!.receta, 'bd-crear').args).toMatchObject({ motor: 'postgresql' });
  });

  it('MiApp frente a una base miapp existente en MySQL se rechaza (sin distinguir mayúsculas)', async () => {
    bases = ['MiApp'];
    await expect(
      crearProyecto(deps(), nuevo({ base: { instancia: null, nombre: 'miapp' } })),
    ).rejects.toMatchObject({ codigo: 'proyectos.base_existe' });
    await expect(readdir(base)).resolves.toEqual([]);
    // En PostgreSQL los nombres sí distinguen mayúsculas.
    bases = ['MiApp'];
    const r = await crearProyecto(
      deps(),
      pedido('fastapi', {
        carpeta: path.join(base, 'mi-tienda'),
        php: undefined,
        base: { instancia: null, nombre: 'miapp' },
      }),
    );
    expect(r.sitio.id).toBe('mi-tienda');
  });

  it('creado.base solo se informa si el paso creó la base de verdad (marca)', async () => {
    baseMarcada = false;
    const r = await crearProyecto(deps(), nuevo());
    expect(r.creado.base).toBeNull();
  });

  it('WordPress sin confirmar la huella débil falla con catalogo.huella_debil antes de crear nada', async () => {
    const basesDe = vi.fn(async () => []);
    await expect(
      crearProyecto(
        deps({ basesDe }),
        pedido('wordpress', { carpeta: path.join(base, 'mi-tienda') }),
      ),
    ).rejects.toMatchObject({ codigo: 'catalogo.huella_debil' });
    await expect(readdir(base)).resolves.toEqual([]);
    expect(basesDe).not.toHaveBeenCalled();
    expect(creados).toHaveLength(0);
  });

  it('Python con texto o que no está instalado se rechaza; en otros tipos se descarta', async () => {
    const fastapi = (python: string): PedidoProyecto =>
      pedido('fastapi', { carpeta: path.join(base, 'mi-tienda'), php: undefined, python });
    await expect(crearProyecto(deps(), fastapi('3.12 && x'))).rejects.toMatchObject({
      codigo: 'proyectos.argumento_invalido',
    });
    await expect(crearProyecto(deps(), fastapi('3.9'))).rejects.toMatchObject({
      codigo: 'proyectos.python_no_instalado',
    });
    await expect(readdir(base)).resolves.toEqual([]);
    await crearProyecto(deps(), nuevo({ python: '9.9' }));
    expect(creados[0]!.datos.runtimes).toEqual({});
  });

  it('FastAPI sin versión de Python pedida exige al menos un Python instalado', async () => {
    const sinPython = deps({ pythonInstaladas: async () => [] });
    await expect(
      crearProyecto(
        sinPython,
        pedido('fastapi', { carpeta: path.join(base, 'mi-tienda'), php: undefined }),
      ),
    ).rejects.toMatchObject({ codigo: 'proyectos.sin_python' });
    await expect(readdir(base)).resolves.toEqual([]);
  });

  describe('equipo limpio: lo que la receta necesita se comprueba antes de crear nada', () => {
    const instaladas = (lista: string[]): Partial<DepsCrearProyecto> => ({
      herramientaInstalada: async (h) => lista.includes(h),
    });

    it('Laravel sin Composer: proyectos.sin_composer, sin carpeta ni sitio', async () => {
      await expect(crearProyecto(deps(instaladas(['php'])), nuevo())).rejects.toMatchObject({
        codigo: 'proyectos.sin_composer',
      });
      expect(creados).toEqual([]);
      expect(ejecutadas).toEqual([]);
      await expect(readdir(base)).resolves.toEqual([]);
    });

    it('con Composer instalado Laravel se crea', async () => {
      await crearProyecto(deps(instaladas(['php', 'composer'])), nuevo());
      expect(creados).toHaveLength(1);
    });

    it('Laravel con starter kit también necesita Node (npm ci)', async () => {
      await expect(
        crearProyecto(
          deps(instaladas(['php', 'composer'])),
          nuevo({ opciones: { starterKit: 'react' } }),
        ),
      ).rejects.toMatchObject({ codigo: 'runtimes.falta_runtime', datos: { nombre: 'Node' } });
      await expect(readdir(base)).resolves.toEqual([]);
    });

    it('React sin Node y Django sin Python fallan antes de crear la carpeta', async () => {
      const sinNada = deps({ ...instaladas([]), pythonInstaladas: async () => [] });
      await expect(
        crearProyecto(
          sinNada,
          pedido('react', { carpeta: path.join(base, 'mi-tienda'), base: null }),
        ),
      ).rejects.toMatchObject({ codigo: 'runtimes.falta_runtime', datos: { nombre: 'Node' } });
      await expect(
        crearProyecto(
          sinNada,
          pedido('django', { carpeta: path.join(base, 'mi-tienda'), base: null }),
        ),
      ).rejects.toMatchObject({ codigo: 'proyectos.sin_python' });
      await expect(readdir(base)).resolves.toEqual([]);
    });

    it('WordPress y la página PHP no piden Composer', async () => {
      await crearProyecto(
        deps(instaladas(['php'])),
        pedido('php', { carpeta: path.join(base, 'mi-tienda'), base: null }),
      );
      expect(creados).toHaveLength(1);
    });
  });

  it('un PHP sin instalar da proyectos.php_no_instalado con código', async () => {
    await expect(crearProyecto(deps(), nuevo({ php: '8.1' }))).rejects.toMatchObject({
      codigo: 'proyectos.php_no_instalado',
    });
    php = [];
    await expect(crearProyecto(deps(), nuevo({ php: undefined }))).rejects.toMatchObject({
      codigo: 'proyectos.sin_php',
    });
  });

  it.each([
    ['starter kit inventado', { starterKit: 'angular' }],
    ['starter kit en otro tipo', { starterKit: 'vue', tipo: 'symfony' }],
    ['versión de WordPress con ruta', { versionWordpress: '../../x' }],
    ['symfonyWebapp con texto', { symfonyWebapp: 'si' }],
    ['opción desconocida', { cualquierCosa: true }],
    ['confirmación que no es true', { confirmarHuellaDebil: 'si' }],
  ])('rechaza la opción %s sin crear nada', async (_c, opciones) => {
    const { tipo, ...resto } = opciones as Record<string, unknown>;
    await expect(
      crearProyecto(
        deps(),
        nuevo({
          tipo: (tipo as TipoGenerador | undefined) ?? 'laravel',
          opciones: resto as PedidoProyecto['opciones'],
        }),
      ),
    ).rejects.toMatchObject({ codigo: 'proyectos.argumento_invalido' });
    await expect(readdir(base)).resolves.toEqual([]);
  });

  it('una carpeta dentro de la carpeta de un sitio existente se rechaza', async () => {
    const existente = path.join(base, 'otro');
    await mkdir(existente);
    await expect(
      crearProyecto(
        deps({
          sitios: async () => [
            { dominio: 'x.test', alias: [], carpeta: existente } as unknown as Sitio,
          ],
        }),
        nuevo({ carpeta: path.join(existente, 'mi-tienda') }),
      ),
    ).rejects.toMatchObject({
      codigo: 'proyectos.carpeta_de_otro_sitio',
      datos: { dominio: 'x.test' },
    });
    expect(await readdir(existente)).toEqual([]);
  });

  it('un padre que es un enlace hacia la carpeta de datos no esconde la ruta real', async () => {
    const enlace = path.join(base, 'enlace');
    try {
      await symlink(datos, enlace, 'junction');
    } catch {
      return; // sin permiso para crear enlaces en este equipo
    }
    await expect(
      crearProyecto(deps(), nuevo({ carpeta: path.join(enlace, 'mi-tienda') })),
    ).rejects.toMatchObject({ codigo: 'proyectos.carpeta_invalida' });
    expect(await readdir(datos)).toEqual([]);
  });

  it('FastAPI arranca uvicorn al final; si no arranca lo avisa sin fallar', async () => {
    const p = pedido('fastapi', { carpeta: path.join(base, 'mi-tienda'), php: undefined });
    const r = await crearProyecto(deps(), p);
    expect(iniciados).toEqual(['mi-tienda']);
    expect(r.avisos).toEqual([]);
    await rm(path.join(base, 'mi-tienda'), { recursive: true });
    const mal = await crearProyecto(
      deps({
        iniciarProcesos: async () => {
          throw new Error('puerto ocupado');
        },
      }),
      p,
    );
    expect(mal.avisos).toEqual(['puerto ocupado']);
    expect(mal.receta.estado).toBe('lista');
  });

  it('si la receta falla no se arrancan los procesos', async () => {
    resultado = { estado: 'error', pasoId: 'pip-install', mensaje: 'x' };
    await crearProyecto(
      deps(),
      pedido('fastapi', { carpeta: path.join(base, 'mi-tienda'), php: undefined }),
    );
    expect(iniciados).toEqual([]);
  });

  it('el estático no crea base ni consulta el motor', async () => {
    const basesDe = vi.fn(async () => []);
    const r = await crearProyecto(
      deps({ basesDe }),
      pedido('estatico', { carpeta: path.join(base, 'mi-tienda'), php: undefined, base: null }),
    );
    expect(basesDe).not.toHaveBeenCalled();
    expect(r.creado.base).toBeNull();
    expect(tipos(ejecutadas[0]!.receta)).toEqual(['copiar-plantilla-interna', 'sitio-crear']);
  });
});

/* ───────────── Con el Nucleo de verdad (carpetas temporales, plataforma falsa) ───────────── */

describe('Nucleo.crearProyecto (estático, de punta a punta)', () => {
  let base: string;
  let proyectos: string;
  let hosts: string;
  let nucleos: Nucleo[];

  const plataforma = (): Plataforma => ({
    rutaHosts: () => hosts,
    escribirComoAdmin: async (destino, contenido) => {
      writeFileSync(destino, contenido);
      return { ok: true };
    },
    quienUsaPuerto: async () => null,
    duenosDePuertos: async () => new Map(),
    instalarCertificadoUsuario: async () => ({ ok: true as const }),
    quitarCertificadoUsuario: async () => ({ ok: true as const }),
    certificadoInstalado: async () => false,
    procesoVivo: async () => ({ vivo: false }),
    matarArbol: async () => undefined,
    abrirUrl: async () => undefined,
    ejecutable: (n) => `${n}.exe`,
    carpetaDocumentos: async () => hosts,
  });

  beforeEach(async () => {
    base = await carpetaTemporal('pel-gen-nucleo-');
    proyectos = await carpetaTemporal('pel-gen-proy-');
    hosts = path.join(base, 'hosts');
    writeFileSync(hosts, '127.0.0.1 localhost\r\n');
    nucleos = [];
  });
  afterEach(async () => {
    for (const n of nucleos) await n.cerrar({ detenerServicios: false });
  });

  const crear = async (): Promise<Nucleo> => {
    const n = await Nucleo.crear({
      barrerHuerfanos: false,
      base: path.join(base, 'datos'),
      plataforma: plataforma(),
      sonda: async () => false,
      fetch: (async () => new Response('{}')) as typeof fetch,
      lanzar: async () => {
        throw new Error('el estático no lanza procesos');
      },
    });
    nucleos.push(n);
    return n;
  };

  it('equipo limpio: Laravel no crea nada sin PHP ni Composer, y los requisitos dicen qué falta', async () => {
    const n = await crear();
    const req = await n.requisitosProyecto({ tipo: 'laravel' });
    expect(req.map((r) => r.servicio)).toEqual(['nginx', 'php', 'composer']);
    expect(req.some((r) => r.estado === 'listo')).toBe(false);
    const nodeReq = await n.requisitosProyecto({ tipo: 'laravel', starterKit: 'react' });
    expect(nodeReq.map((r) => r.servicio)).toEqual(['nginx', 'php', 'composer', 'node']);
    expect((await n.requisitosProyecto({ tipo: 'estatico' })).map((r) => r.servicio)).toEqual([
      'nginx',
    ]);
    await expect(n.requisitosProyecto({ tipo: '../x' })).rejects.toMatchObject({
      codigo: 'proyectos.argumento_invalido',
    });
    const carpeta = path.join(proyectos, 'tienda');
    await expect(
      n.crearProyecto({ tipo: 'laravel', nombre: 'tienda', carpeta, base: null, opciones: {} }),
    ).rejects.toMatchObject({ codigo: 'proyectos.sin_php' });
    await expect(readdir(proyectos)).resolves.toEqual([]);
  });

  it('con PHP pero sin Composer, Laravel falla con proyectos.sin_composer sin crear nada', async () => {
    const n = await crear();
    // PHP «instalado» en la carpeta de datos de prueba (solo la carpeta: no se ejecuta nada).
    await mkdir(n.rutas.bin('php', '8.4'), { recursive: true });
    writeFileSync(path.join(n.rutas.bin('php', '8.4'), 'php-cgi.exe'), '');
    expect(await n.instalador.instalados('php')).toEqual(['8.4']);
    const carpeta = path.join(proyectos, 'tienda');
    await expect(
      n.crearProyecto({ tipo: 'laravel', nombre: 'tienda', carpeta, base: null, opciones: {} }),
    ).rejects.toMatchObject({ codigo: 'proyectos.sin_composer' });
    await expect(readdir(proyectos)).resolves.toEqual([]);
    expect((await n.config.leer()).sitios).toEqual([]);
  });

  it('crea la carpeta con sus archivos, el sitio confiado y su dominio en hosts', async () => {
    const n = await crear();
    const carpeta = path.join(proyectos, 'mi-sitio');
    const r = await n.crearProyecto({
      tipo: 'estatico',
      nombre: 'mi-sitio',
      carpeta,
      base: null,
      opciones: {},
    });
    expect(r.receta.estado).toBe('lista');
    expect(r.creado).toEqual({ carpeta: true, base: null, sitio: r.sitio.id });
    expect(r.sitio).toMatchObject({ dominio: 'mi-sitio.test', tipo: 'estatico', confiado: true });
    expect(await readFile(path.join(carpeta, 'index.html'), 'utf8')).toContain('<h1>mi-sitio</h1>');
    expect(await readFile(hosts, 'utf8')).toContain('mi-sitio.test');
    expect((await n.config.leer()).sitios.map((s) => s.dominio)).toEqual(['mi-sitio.test']);
  });

  describe('usarUsuarioPropio (acción manual del gestor de .env)', () => {
    const conEnv = async (n: Nucleo, env: string): Promise<string> => {
      const carpeta = path.join(proyectos, 'mi-sitio');
      const r = await n.crearProyecto({
        tipo: 'estatico',
        nombre: 'mi-sitio',
        carpeta,
        base: null,
        opciones: {},
      });
      await writeFile(path.join(carpeta, '.env'), env);
      return r.sitio.id;
    };
    const opciones = (guardada: string[]) => ({
      claveBd: 'centinela-secreta-d',
      guardarClave: async () => void guardada.push('guardada'),
    });

    it('exige la confirmación', async () => {
      const n = await crear();
      const id = await conEnv(n, 'DB_DATABASE=x\nDB_USERNAME=root\nDB_PASSWORD=\n');
      await expect(
        n.usarUsuarioPropio(id, opciones([]), false as unknown as true),
      ).rejects.toMatchObject({ codigo: 'env.sin_confirmar' });
    });

    /* ───── Revisión de D16 ───── */

    /** Un proyecto estático `nombre` con este `.env`. */
    const otroConEnv = async (n: Nucleo, nombre: string, env: string): Promise<string> => {
      const carpeta = path.join(proyectos, nombre);
      const r = await n.crearProyecto({
        tipo: 'estatico',
        nombre,
        carpeta,
        base: null,
        opciones: {},
      });
      await writeFile(path.join(carpeta, '.env'), env);
      return r.sitio.id;
    };
    /** Sustituye la creación real de la base (el motor está apagado en estas pruebas). */
    const espiarCrear = (n: Nucleo) => {
      const pedidos: { base: string; opts: Record<string, unknown> }[] = [];
      (n.bd as unknown as { crear: unknown }).crear = async (
        _o: unknown,
        base: string,
        opts: Record<string, unknown>,
      ) => {
        pedidos.push({ base, opts });
        return { usuarioActualizado: false };
      };
      return pedidos;
    };

    it('I2: si otro proyecto ya usa wolf_u_<base>, se reutiliza su clave y nunca se cambia', async () => {
      const n = await crear();
      const a = await otroConEnv(
        n,
        'sitio-a',
        'DB_CONNECTION=mysql\nDB_DATABASE=tienda\nDB_USERNAME=wolf_u_tienda\nDB_PASSWORD=clave-de-a-prueba\n',
      );
      const b = await otroConEnv(
        n,
        'sitio-b',
        'DB_CONNECTION=mysql\nDB_DATABASE=tienda\nDB_USERNAME=root\nDB_PASSWORD=\n',
      );
      n.fijarProveedorClaveBd(async (id) => (id === a ? 'clave-de-a-prueba' : null));
      const pedidos = espiarCrear(n);
      const guardadas: string[] = [];
      const o = {
        claveBd: 'centinela-secreta-d',
        guardarClave: async (c: string) => void guardadas.push(c),
      };
      // Sin confirmar que se comparte: error que nombra al otro proyecto y la base; nada cambia.
      const envB = await readFile(path.join(proyectos, 'sitio-b', '.env'), 'utf8');
      await expect(n.usarUsuarioPropio(b, o, true)).rejects.toMatchObject({
        codigo: 'env.usuario_compartido',
        datos: { base: 'tienda', proyecto: 'sitio-a' },
      });
      expect(guardadas).toEqual([]);
      expect(pedidos).toEqual([]);
      expect(await readFile(path.join(proyectos, 'sitio-b', '.env'), 'utf8')).toBe(envB);
      const r = await n.usarUsuarioPropio(b, { ...o, compartirUsuario: true }, true);
      expect(r.usuario).toBe('wolf_u_tienda');
      expect(guardadas).toEqual(['clave-de-a-prueba']);
      expect(pedidos).toEqual([
        { base: 'tienda', opts: { usuario: 'wolf_u_tienda', clave: 'clave-de-a-prueba' } },
      ]);
      expect(await readFile(path.join(proyectos, 'sitio-b', '.env'), 'utf8')).toContain(
        'DB_PASSWORD=clave-de-a-prueba',
      );
    });

    it('I2: si otro proyecto lo usa y no hay clave guardada que reutilizar, bd.usuario_en_uso sin tocar nada', async () => {
      const n = await crear();
      await otroConEnv(
        n,
        'sitio-a',
        'DB_CONNECTION=mysql\nDB_DATABASE=tienda\nDB_USERNAME=wolf_u_tienda\nDB_PASSWORD=x\n',
      );
      const envB = 'DB_CONNECTION=mysql\nDB_DATABASE=tienda\nDB_USERNAME=root\nDB_PASSWORD=\n';
      const b = await otroConEnv(n, 'sitio-b', envB);
      const pedidos = espiarCrear(n);
      const guardadas: string[] = [];
      await expect(
        n.usarUsuarioPropio(
          b,
          { claveBd: 'centinela-secreta-d', guardarClave: async (c) => void guardadas.push(c) },
          true,
        ),
      ).rejects.toMatchObject({ codigo: 'bd.usuario_en_uso' });
      expect(pedidos).toEqual([]);
      expect(guardadas).toEqual([]);
      expect(await readFile(path.join(proyectos, 'sitio-b', '.env'), 'utf8')).toBe(envB);
    });

    it('I3: el .env ya usa wolf_u_ pero falta su clave guardada: se regenera', async () => {
      const n = await crear();
      const id = await otroConEnv(
        n,
        'sitio-a',
        'DB_CONNECTION=mysql\nDB_DATABASE=tienda\nDB_USERNAME=wolf_u_tienda\nDB_PASSWORD=perdida\n',
      );
      const pedidos = espiarCrear(n);
      const guardadas: string[] = [];
      await n.usarUsuarioPropio(
        id,
        { claveBd: 'clave-nueva-prueba-0000', guardarClave: async (c) => void guardadas.push(c) },
        true,
      );
      expect(guardadas).toEqual(['clave-nueva-prueba-0000']);
      expect(pedidos[0]!.opts).toMatchObject({ usuario: 'wolf_u_tienda', cambiarClave: true });
      expect(await readFile(path.join(proyectos, 'sitio-a', '.env'), 'utf8')).toContain(
        'DB_PASSWORD=clave-nueva-prueba-0000',
      );
    });

    it('I5: borrar un sitio borra sus copias del .env (y no las de otro)', async () => {
      const n = await crear();
      const id = await otroConEnv(n, 'sitio-a', 'A=1\n');
      const carpeta = n.rutas.respaldosEnv();
      await mkdir(carpeta, { recursive: true });
      const suya = `env-${id}-20260101-000000-000-abcdef.respaldo`;
      const ajena = 'env-otro-sitio-20260101-000000-000-abcdef.respaldo';
      await writeFile(path.join(carpeta, suya), 'DB_PASSWORD=centinela-secreta-d\n');
      await writeFile(path.join(carpeta, ajena), 'B=2\n');
      await n.borrarSitio(id);
      const quedan = await readdir(carpeta);
      expect(quedan).toContain(ajena);
      expect(quedan).not.toContain(suya);
    });

    it('sin base en el .env, con un servidor ajeno o con PostgreSQL: error con código y nada se guarda', async () => {
      const n = await crear();
      const guardada: string[] = [];
      const casos: [string, string][] = [
        ['APP_NAME=x\n', 'env.sin_base'],
        [
          'DB_CONNECTION=mysql\nDB_HOST=10.0.0.5\nDB_DATABASE=x\nDB_USERNAME=root\nDB_PASSWORD=p\n',
          'env.base_no_resuelta',
        ],
        [
          'DB_CONNECTION=pgsql\nDB_DATABASE=x\nDB_USERNAME=postgres\nDB_PASSWORD=p\n',
          'env.motor_no_soportado',
        ],
        [
          'DB_CONNECTION=mysql\nDB_DATABASE=x\nDB_USERNAME=wolf_u_x\nDB_PASSWORD=p\n',
          'env.ya_usa_usuario_propio',
        ],
      ];
      // El que ya usa wolf_u_ tiene su clave guardada: no hay nada que regenerar.
      n.fijarProveedorClaveBd(async () => 'clave-ya-guardada');
      for (const [env, codigo] of casos) {
        const id = await conEnv(n, env);
        await expect(n.usarUsuarioPropio(id, opciones(guardada), true)).rejects.toMatchObject({
          codigo,
        });
        await rm(path.join(proyectos, 'mi-sitio'), {
          recursive: true,
          force: true,
          maxRetries: 10,
          retryDelay: 100,
        });
        await n.borrarSitio(id).catch(() => undefined);
      }
      expect(guardada).toEqual([]);
    });

    it('con el motor apagado guarda la clave y falla al crear el usuario, sin tocar el .env', async () => {
      const n = await crear();
      const env = 'DB_CONNECTION=mysql\nDB_DATABASE=x\nDB_USERNAME=root\nDB_PASSWORD=vieja\n';
      const id = await conEnv(n, env);
      const guardada: string[] = [];
      const e = await n
        .usarUsuarioPropio(id, opciones(guardada), true)
        .then(() => null)
        .catch((x: unknown) => x as Error);
      expect(e).toMatchObject({ codigo: 'bd.encender_servicio' });
      expect(JSON.stringify(e)).not.toContain('centinela-secreta-d');
      expect(guardada).toEqual(['guardada']);
      expect(await readFile(path.join(proyectos, 'mi-sitio', '.env'), 'utf8')).toBe(env);
    });
  });

  it('una segunda vez sobre la misma carpeta no pisa nada', async () => {
    const n = await crear();
    const carpeta = path.join(proyectos, 'mi-sitio');
    const pedirlo = (): ReturnType<Nucleo['crearProyecto']> =>
      n.crearProyecto({ tipo: 'estatico', nombre: 'mi-sitio', carpeta, base: null, opciones: {} });
    await pedirlo();
    await writeFile(path.join(carpeta, 'index.html'), 'MI TRABAJO');
    // La carpeta ya es la de un sitio registrado: ni siquiera se mira su contenido.
    await expect(pedirlo()).rejects.toMatchObject({ codigo: 'proyectos.carpeta_de_otro_sitio' });
    expect(await readFile(path.join(carpeta, 'index.html'), 'utf8')).toBe('MI TRABAJO');
  });

  it('rechaza una carpeta dentro de la carpeta de datos de la aplicación', async () => {
    const n = await crear();
    await expect(
      n.crearProyecto({
        tipo: 'estatico',
        nombre: 'dentro',
        carpeta: path.join(n.rutas.base, 'dentro'),
        base: null,
        opciones: {},
      }),
    ).rejects.toMatchObject({ codigo: 'proyectos.carpeta_invalida' });
  });
});

import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { GestorEnv } from '../src/proyectos/env/gestor';
import { CLAVE_REDIS_URL, propuestaRedis, urlRedis } from '../src/proyectos/env/redis';
import type { Sitio } from '../src/tipos';
import { carpetaTemporal } from './temporales';

/** Una clave de prueba en una REDIS_URL ajena: nunca debe salir de la propuesta ni del diff. */
const CENTINELA = 'centinela-redis-clave';

describe('propuestaRedis (puro)', () => {
  it('la URL apunta solo a 127.0.0.1 y sin clave', () => {
    expect(urlRedis(6379)).toBe('redis://127.0.0.1:6379');
    expect(() => urlRedis(0)).toThrow();
    expect(() => urlRedis(70000)).toThrow();
    expect(() => urlRedis(6379.5)).toThrow();
  });

  it('sin .env o sin REDIS_URL propone agregarla', () => {
    expect(propuestaRedis(null, 6380)).toEqual({
      estado: 'nueva',
      puerto: 6380,
      url: 'redis://127.0.0.1:6380',
      variables: { REDIS_URL: 'redis://127.0.0.1:6380' },
    });
    expect(propuestaRedis('APP_NAME=x\n', 6379).estado).toBe('nueva');
  });

  it('si ya apunta al Redis de WolfCore Dev no propone nada', () => {
    const r = propuestaRedis('A=1\nREDIS_URL=redis://127.0.0.1:6379\n', 6379);
    expect(r).toEqual({
      estado: 'igual',
      puerto: 6379,
      url: 'redis://127.0.0.1:6379',
      variables: {},
    });
  });

  it('con otro valor la marca como distinta y nunca devuelve el valor actual', () => {
    const r = propuestaRedis(`REDIS_URL=redis://:${CENTINELA}@otro:6379\n`, 6379);
    expect(r.estado).toBe('distinta');
    expect(r.variables).toEqual({ REDIS_URL: 'redis://127.0.0.1:6379' });
    expect(JSON.stringify(r)).not.toContain(CENTINELA);
    // Vale la última definición (la que cambia el gestor).
    expect(
      propuestaRedis('REDIS_URL=redis://x:1\nREDIS_URL=redis://127.0.0.1:6379\n', 6379).estado,
    ).toBe('igual');
  });
});

describe('Conectar a Redis con el gestor de .env', () => {
  let proyecto: string;
  let respaldos: string;
  let sitio: Sitio;
  let redis: { puerto: number } | null;
  let gestor: GestorEnv;
  const env = (): string => path.join(proyecto, '.env');

  beforeEach(async () => {
    proyecto = await carpetaTemporal('pel-redis-proy-');
    respaldos = await carpetaTemporal('pel-redis-resp-');
    redis = { puerto: 6380 };
    sitio = {
      id: 'api-test',
      nombre: 'Api',
      dominio: 'api.test',
      alias: [],
      carpeta: proyecto,
      tipo: 'node',
      php: null,
      confiado: true,
      procesos: [],
      runtimes: {},
    } as unknown as Sitio;
    gestor = new GestorEnv({
      sitio: async (id) => (id === sitio.id ? sitio : undefined),
      carpetaRespaldos: () => respaldos,
      versionado: async () => false,
      puertos: async () => ({ correo: 1025, redis: 6380 }),
      redis: async () => redis,
    });
  });

  /** El flujo de la tarjeta: propuesta → vista previa → guardar con la huella de la vista. */
  async function conectar() {
    const p = await gestor.propuestaRedis(sitio.id);
    const previa = await gestor.vistaPrevia(sitio.id, { cambios: p.variables });
    const r = await gestor.guardar(sitio.id, { cambios: p.variables }, true, {
      huella: previa.huella,
    });
    return { p, previa, r };
  }

  it('sin Redis instalado da env.redis_no_disponible y no toca el .env', async () => {
    redis = null;
    await writeFile(env(), 'A=1\n');
    await expect(gestor.propuestaRedis(sitio.id)).rejects.toMatchObject({
      codigo: 'env.redis_no_disponible',
    });
    expect(await readFile(env(), 'utf8')).toBe('A=1\n');
    // Un gestor sin la dependencia (versiones anteriores) tampoco inventa un puerto.
    const sinDep = new GestorEnv({
      sitio: async () => sitio,
      carpetaRespaldos: () => respaldos,
      versionado: async () => false,
      puertos: async () => ({ correo: null, redis: null }),
    });
    await expect(sinDep.propuestaRedis(sitio.id)).rejects.toMatchObject({
      codigo: 'env.redis_no_disponible',
    });
  });

  it('la vista previa enseña el cambio y no escribe nada', async () => {
    const original = '# App\nAPP_NAME=Api\n';
    await writeFile(env(), original);
    const p = await gestor.propuestaRedis(sitio.id);
    expect(p.estado).toBe('nueva');
    const previa = await gestor.vistaPrevia(sitio.id, { cambios: p.variables });
    expect(previa.diff).toContain('+REDIS_URL=redis://127.0.0.1:6380');
    expect(await readFile(env(), 'utf8')).toBe(original);
    expect(await readdir(respaldos)).toEqual([]);
  });

  it('guardar respeta el .env (orden, comentarios y comillas), agrega la línea y deja una copia', async () => {
    const original = '# App\nAPP_NAME="Mi Api"\n\n# Base\nDB_HOST=127.0.0.1 # local\n';
    await writeFile(env(), original);
    const { r } = await conectar();
    const despues = await readFile(env(), 'utf8');
    expect(despues.startsWith(original)).toBe(true);
    expect(despues.slice(original.length)).toBe('REDIS_URL=redis://127.0.0.1:6380\n');
    // Copia con fecha fuera del proyecto, con el contenido anterior.
    expect(r.copia).toMatch(/^env-api-test-\d{8}-\d{6}-\d{3}-[0-9a-f]{6}\.respaldo$/);
    expect(await readFile(path.join(respaldos, r.copia!), 'utf8')).toBe(original);
    // Escritura atómica: no quedan temporales en la carpeta del proyecto.
    expect((await readdir(proyecto)).sort()).toEqual(['.env']);
  });

  it('sin .env lo crea con la variable (y no hay copia que hacer)', async () => {
    const { r } = await conectar();
    expect(await readFile(env(), 'utf8')).toBe('REDIS_URL=redis://127.0.0.1:6380\n');
    expect(r.copia).toBeNull();
  });

  it('nunca duplica la clave: si ya apunta aquí no hay cambios; si es otra, se cambia en su línea', async () => {
    await writeFile(env(), 'A=1\nREDIS_URL=redis://127.0.0.1:6380\nB=2\n');
    const igual = await gestor.propuestaRedis(sitio.id);
    expect(igual.estado).toBe('igual');
    expect((await gestor.vistaPrevia(sitio.id, { cambios: igual.variables })).diff).toBe('');

    await writeFile(env(), `A=1\nREDIS_URL=redis://:${CENTINELA}@10.0.0.5:6379\nB=2\n`);
    const p = await gestor.propuestaRedis(sitio.id);
    expect(p.estado).toBe('distinta');
    expect(JSON.stringify(p)).not.toContain(CENTINELA);
    const previa = await gestor.vistaPrevia(sitio.id, { cambios: p.variables });
    // El valor anterior lleva una clave: la vista previa lo enmascara.
    expect(previa.diff).not.toContain(CENTINELA);
    await gestor.guardar(sitio.id, { cambios: p.variables }, true, { huella: previa.huella });
    const t = await readFile(env(), 'utf8');
    expect(t).toBe('A=1\nREDIS_URL=redis://127.0.0.1:6380\nB=2\n');
    expect(t.match(new RegExp(`^${CLAVE_REDIS_URL}=`, 'gm'))).toHaveLength(1);
  });

  it('si el .env cambió por fuera tras la vista previa, no se escribe', async () => {
    await writeFile(env(), 'A=1\n');
    const p = await gestor.propuestaRedis(sitio.id);
    const previa = await gestor.vistaPrevia(sitio.id, { cambios: p.variables });
    await writeFile(env(), 'A=2\n');
    await expect(
      gestor.guardar(sitio.id, { cambios: p.variables }, true, { huella: previa.huella }),
    ).rejects.toMatchObject({ codigo: 'env.cambio_externo' });
    expect(await readFile(env(), 'utf8')).toBe('A=2\n');
  });

  it('guardar sin confirmar no escribe', async () => {
    await writeFile(env(), 'A=1\n');
    const p = await gestor.propuestaRedis(sitio.id);
    await expect(
      gestor.guardar(sitio.id, { cambios: p.variables }, false as unknown as true),
    ).rejects.toMatchObject({ codigo: 'env.sin_confirmar' });
    expect(await readFile(env(), 'utf8')).toBe('A=1\n');
  });

  it('un proyecto que no existe da proyectos.no_existe', async () => {
    await expect(gestor.propuestaRedis('otro')).rejects.toMatchObject({
      codigo: 'proyectos.no_existe',
    });
  });
});

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { AuditoriaSeguridad, crearSonda } from '../src/auditoria/servicio';
import { Rutas } from '../src/rutas';
import type { Sitio } from '../src/tipos';

/**
 * El servicio de auditoría sobre una carpeta temporal de verdad (recorrido + lectura reales) con un
 * `fetch` falso para las sondas: nunca sale a la red.
 */
describe('AuditoriaSeguridad: servicio', () => {
  let proyecto: string;
  let base: string;

  beforeEach(async () => {
    proyecto = await mkdtemp(path.join(os.tmpdir(), 'wolf-aud-proy-'));
    base = await mkdtemp(path.join(os.tmpdir(), 'wolf-aud-base-'));
    await writeFile(
      path.join(proyecto, 'index.php'),
      'echo $_GET["n"]; system("ping ".$_GET["h"]);',
    );
    await writeFile(path.join(proyecto, '.env'), 'APP_KEY=\nAPP_DEBUG=true\nDB_PASSWORD=');
    await writeFile(path.join(proyecto, '.gitignore'), 'node_modules\n');
    await mkdir(path.join(proyecto, 'node_modules', 'basura'), { recursive: true });
    await writeFile(path.join(proyecto, 'node_modules', 'basura', 'x.php'), 'system($_GET["z"]);');
    await mkdir(path.join(proyecto, '.git'), { recursive: true });
    await writeFile(path.join(proyecto, '.git', 'HEAD'), 'ref: refs/heads/main');
  });
  afterEach(async () => {
    await rm(proyecto, { recursive: true, force: true });
    await rm(base, { recursive: true, force: true });
  });

  const sitio = (): Sitio => ({ id: 'proy1', carpeta: proyecto }) as unknown as Sitio;

  const buscarFalso: typeof fetch = (async (u: URL | string) => {
    const url = new URL(u);
    const ruta = url.pathname;
    if (ruta === '/.env')
      return new Response('APP_KEY=base64:x\nDB_PASSWORD=secreto', { status: 200 });
    if (ruta === '/')
      return new Response('<html><title>App</title></html>', {
        status: 200,
        headers: { server: 'nginx/1.25.3' },
      });
    return new Response('no', { status: 404 });
  }) as unknown as typeof fetch;

  const servicio = (buscar?: typeof fetch): AuditoriaSeguridad =>
    new AuditoriaSeguridad({
      rutas: new Rutas(base),
      leerSitios: async () => [sitio()],
      urlDe: async () => 'http://miapp.test/',
      secretos: async () => ['secreto'],
      buscar,
    });

  it('solo estática: encuentra fallos del código y respeta el .gitignore / carpetas ignoradas', async () => {
    const r = await servicio().iniciar('proy1', { sondas: false, capturas: false });
    expect(r.estado).toBe('lista');
    const tt = r.hallazgos.map((h) => h.tipo);
    expect(tt).toContain('inyeccion_comandos');
    expect(tt).toContain('xss_salida');
    expect(tt).toContain('depuracion_activa');
    expect(tt).toContain('clave_insegura');
    expect(tt).toContain('credencial_debil');
    // node_modules NO se mira.
    const comandos = r.hallazgos.find((h) => h.tipo === 'inyeccion_comandos')!;
    expect(comandos.casos.every((c) => !c.donde.includes('node_modules'))).toBe(true);
    // .env en .gitignore (solo node_modules) → igual se marca como versionable.
    expect(tt).toContain('env_versionado');
    expect(r.conSondas).toBe(false);
  });

  it('con sondas: usa el fetch falso y detecta archivo expuesto y versión', async () => {
    const r = await servicio(buscarFalso).iniciar('proy1', { sondas: true, capturas: false });
    expect(r.conSondas).toBe(true);
    expect(r.url).toBe('http://miapp.test/');
    const tt = r.hallazgos.map((h) => h.tipo);
    expect(tt).toContain('archivo_expuesto');
    expect(tt).toContain('revela_version');
  });

  it('no sondea si el sitio no es local', async () => {
    const s = new AuditoriaSeguridad({
      rutas: new Rutas(base),
      leerSitios: async () => [sitio()],
      urlDe: async () => 'https://ejemplo.com/',
      secretos: async () => [],
      buscar: buscarFalso,
    });
    const r = await s.iniciar('proy1', { sondas: true, capturas: false });
    expect(r.conSondas).toBe(false);
  });

  it('no filtra secretos del proyecto en el resultado', async () => {
    const r = await servicio(buscarFalso).iniciar('proy1', { sondas: true, capturas: false });
    expect(JSON.stringify(r)).not.toContain('secreto');
  });

  it('guarda el resultado y lo devuelve en estado(); una a la vez', async () => {
    const s = servicio();
    await s.iniciar('proy1', { sondas: false, capturas: false });
    const e = await s.estado('proy1');
    expect(e.ultimo).not.toBeNull();
    expect(existsSync(new Rutas(base).resultadoAuditoria('proy1'))).toBe(true);
  });

  it('un proyecto desconocido falla con claridad', async () => {
    await expect(servicio().iniciar('otro', { sondas: false, capturas: false })).rejects.toThrow();
  });
});

describe('crearSonda: nunca sale del propio sitio (anti-SSRF)', () => {
  const senal = new AbortController().signal;
  // `fetch` falso que responde 200 a cualquier URL (solo comprobamos la decisión de salir o no).
  const buscar = (async () =>
    new Response('ok', { status: 200, headers: { 'content-type': 'text/plain' } })) as typeof fetch;

  it('una ruta del propio sitio sí se pide', async () => {
    const sonda = crearSonda('http://tienda.test:8080', buscar)!;
    const r = await sonda('/admin', { senal });
    expect(r.fallo).toBeNull();
    expect(r.codigo).toBe(200);
  });

  it('rechaza una ruta con «\\» que apuntaría a otro puerto local', async () => {
    const sonda = crearSonda('http://tienda.test:8080', buscar)!;
    expect((await sonda('/\\127.0.0.1:9/', { senal })).fallo).toBe('no_local');
    // La variante que de verdad escapa el origen («\\\\» o «\\/») también se bloquea.
    expect((await sonda('/\\\\127.0.0.1:9/', { senal })).fallo).toBe('no_local');
    expect((await sonda('/\\/otro.test/', { senal })).fallo).toBe('no_local');
  });

  it('rechaza una ruta absoluta a otro puerto local (chequeo de origen)', async () => {
    const sonda = crearSonda('http://127.0.0.1:8080', buscar)!;
    // Una URL absoluta sin «\» (otro puerto, el de pgAdmin/MySQL): la frena el chequeo de origen.
    expect((await sonda('http://127.0.0.1:5050/', { senal })).fallo).toBe('no_local');
    expect((await sonda('http://127.0.0.1:3306/', { senal })).fallo).toBe('no_local');
  });
});

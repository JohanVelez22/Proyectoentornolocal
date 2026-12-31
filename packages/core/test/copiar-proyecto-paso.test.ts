import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { pasoCopiarProyecto } from '../src/proyectos/pasos/copiarProyecto';
import type { ContextoPaso } from '../src/proyectos/pasos';
import type { DepsPasos } from '../src/proyectos/pasos/comun';
import type { PasoReceta } from '../src/proyectos/config';
import type { Sitio } from '../src/tipos';

const deps = undefined as unknown as DepsPasos;

async function escribir(base: string, rel: string, texto: string): Promise<void> {
  const ruta = path.join(base, rel);
  await mkdir(path.dirname(ruta), { recursive: true });
  await writeFile(ruta, texto, 'utf8');
}

function contexto(
  origen: string,
  destino: string,
  marcas: string[] = [],
): { ctx: ContextoPaso; lineas: string[]; marcasPuestas: string[] } {
  const lineas: string[] = [];
  const marcasPuestas: string[] = [];
  const paso: PasoReceta = {
    id: 'copiar-proyecto',
    tipo: 'copiar-proyecto',
    titulo: 'Copiar',
    args: { origen },
  };
  const ctx: ContextoPaso = {
    sitio: { carpeta: destino } as Sitio,
    paso,
    carpeta: destino,
    linea: (t) => lineas.push(t),
    marcar: (m) => marcasPuestas.push(m),
    marcas,
    senal: new AbortController().signal,
  };
  return { ctx, lineas, marcasPuestas };
}

describe('paso copiar-proyecto', () => {
  let raiz: string;
  let origen: string;
  let destino: string;

  beforeEach(async () => {
    raiz = await mkdtemp(path.join(os.tmpdir(), 'copiar-proyecto-'));
    origen = path.join(raiz, 'origen');
    destino = path.join(raiz, 'destino');
    await mkdir(destino);
    // Código que SÍ debe viajar.
    await escribir(origen, 'composer.json', '{}');
    await escribir(origen, 'app/Http/Controllers/Home.php', '<?php');
    await escribir(origen, '.env.example', 'APP_KEY=\nDB_DATABASE=app');
    await escribir(origen, 'public/index.php', '<?php');
    // Esqueleto que se conserva (solo el marcador).
    await escribir(origen, 'storage/logs/.gitignore', '*');
    await escribir(origen, 'storage/app/.gitignore', '*');
    // Secretos y datos que NUNCA deben viajar.
    await escribir(origen, '.env', 'APP_KEY=base64:secreto\nDB_PASSWORD=real');
    await escribir(origen, 'storage/logs/laravel.log', 'datos de registro reales');
    await escribir(origen, 'storage/app/cliente.pdf', 'documento real del cliente');
    await escribir(origen, 'public/uploads/foto.jpg', 'subida real');
    await escribir(origen, 'database/database.sqlite', 'datos reales');
    await escribir(origen, 'respaldo.sql', 'INSERT INTO ...');
    // Dependencias reinstalables.
    await escribir(origen, 'vendor/autoload.php', '<?php');
    await escribir(origen, 'node_modules/x/index.js', '//');
  });

  afterEach(async () => {
    await rm(raiz, { recursive: true, force: true, maxRetries: 3 });
  });

  it('copia el código y descarta secretos, datos y dependencias', async () => {
    const { ctx, marcasPuestas } = contexto(origen, destino);
    await pasoCopiarProyecto(deps)(ctx);

    // Código copiado.
    expect(existsSync(path.join(destino, 'composer.json'))).toBe(true);
    expect(existsSync(path.join(destino, 'app/Http/Controllers/Home.php'))).toBe(true);
    expect(existsSync(path.join(destino, '.env.example'))).toBe(true);
    expect(existsSync(path.join(destino, 'public/index.php'))).toBe(true);
    // Esqueleto conservado (el marcador, no los datos).
    expect(existsSync(path.join(destino, 'storage/logs/.gitignore'))).toBe(true);
    expect(existsSync(path.join(destino, 'storage/app/.gitignore'))).toBe(true);

    // Secretos y datos NO copiados.
    expect(existsSync(path.join(destino, '.env'))).toBe(false);
    expect(existsSync(path.join(destino, 'storage/logs/laravel.log'))).toBe(false);
    expect(existsSync(path.join(destino, 'storage/app/cliente.pdf'))).toBe(false);
    expect(existsSync(path.join(destino, 'public/uploads/foto.jpg'))).toBe(false);
    expect(existsSync(path.join(destino, 'database/database.sqlite'))).toBe(false);
    expect(existsSync(path.join(destino, 'respaldo.sql'))).toBe(false);
    // Dependencias NO copiadas.
    expect(existsSync(path.join(destino, 'vendor'))).toBe(false);
    expect(existsSync(path.join(destino, 'node_modules'))).toBe(false);

    expect(marcasPuestas).toContain('archivos-copiados');
  });

  it('no hace nada si ya se había copiado', async () => {
    const { ctx, lineas, marcasPuestas } = contexto(origen, destino, ['archivos-copiados']);
    await pasoCopiarProyecto(deps)(ctx);
    expect(await readdir(destino)).toHaveLength(0);
    expect(marcasPuestas).toHaveLength(0);
    expect(lineas.join(' ')).toContain('ya se habían copiado');
  });

  it('rechaza un origen que se solapa con el destino', async () => {
    const dentro = path.join(destino, 'sub');
    await mkdir(dentro);
    const { ctx } = contexto(destino, dentro);
    await expect(pasoCopiarProyecto(deps)(ctx)).rejects.toThrow(/solapa|origen/i);
  });

  it('rechaza un origen que no existe', async () => {
    const { ctx } = contexto(path.join(raiz, 'no-existe'), destino);
    await expect(pasoCopiarProyecto(deps)(ctx)).rejects.toThrow(/no existe|no es válida/i);
  });
});

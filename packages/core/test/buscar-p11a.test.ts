import { mkdir, mkdtemp, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  Busquedas,
  CADUCIDAD_RESULTADOS_MS,
  type FinBusqueda,
  type ResultadoBusqueda,
} from '../src/herramientas/buscar';

/**
 * P11a: una CARPETA encontrada también tiene acciones (abrir su ubicación, copiar la ruta, abrir
 * una terminal). Antes el núcleo solo entregaba la ruta de los archivos (`rutaDeResultado` rechaza
 * las carpetas, porque es la vía del editor) y no había otra vía: la carpeta se quedaba sin nada.
 */
let raiz: string;

beforeEach(async () => {
  raiz = await realpath(await mkdtemp(path.join(tmpdir(), 'wolf-buscar-p11a-')));
});
afterEach(async () => {
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

const escribir = async (rel: string, contenido: string): Promise<void> => {
  const destino = path.join(raiz, rel);
  await mkdir(path.dirname(destino), { recursive: true });
  await writeFile(destino, contenido);
};

async function buscarYEsperar(reloj?: () => number) {
  const lotes: ResultadoBusqueda[] = [];
  const fines: FinBusqueda[] = [];
  const b = new Busquedas(
    { resultado: (l) => lotes.push(...l.resultados), fin: (f) => fines.push(f) },
    reloj ? { ahora: reloj } : {},
  );
  const id = b.iniciar({
    raiz,
    consulta: 'aguja',
    modo: 'ambos',
    regex: false,
    mayusculas: false,
    incluir: [],
    excluir: [],
  });
  await new Promise<void>((resolve) => {
    const t = setInterval(() => {
      if (fines.length >= 1) {
        clearInterval(t);
        resolve();
      }
    }, 5);
  });
  return { b, id, lotes };
}

describe('Busquedas.elementoDeResultado (P11a)', () => {
  it('entrega la ruta de una CARPETA encontrada, marcada como carpeta', async () => {
    await escribir('carpeta-aguja/x.txt', 'vacío');
    const { b, id, lotes } = await buscarYEsperar();
    const carpeta = lotes.find((r) => r.esCarpeta)!;
    expect(await b.elementoDeResultado(id, carpeta.id)).toEqual({
      ruta: path.join(raiz, 'carpeta-aguja'),
      esCarpeta: true,
    });
    // El editor sigue sin aceptar carpetas.
    await expect(b.rutaDeResultado(id, carpeta.id)).rejects.toMatchObject({
      codigo: 'buscar.resultado_invalido',
    });
  });

  it('entrega también los archivos, y nada que no sea de la búsqueda', async () => {
    await escribir('src/a.txt', 'aguja');
    const { b, id, lotes } = await buscarYEsperar();
    const archivo = lotes.find((r) => r.tipo === 'contenido')!;
    expect(await b.elementoDeResultado(id, archivo.id)).toEqual({
      ruta: archivo.archivo,
      esCarpeta: false,
    });
    await expect(b.elementoDeResultado(id, 999)).rejects.toMatchObject({
      codigo: 'buscar.resultado_invalido',
    });
    await expect(b.elementoDeResultado('b-inventada', archivo.id)).rejects.toMatchObject({
      codigo: 'buscar.resultado_caducado',
    });
    await expect(
      b.elementoDeResultado(id, archivo.archivo as unknown as number),
    ).rejects.toMatchObject({ codigo: 'buscar.resultado_invalido' });
  });

  it('caduca a los 15 minutos, si la carpeta desaparece o si pasó a ser otra cosa', async () => {
    await escribir('aguja-uno/x.txt', 'vacío');
    await escribir('aguja-dos/x.txt', 'vacío');
    await escribir('aguja-tres/x.txt', 'vacío');
    let ahora = 1_000_000;
    const { b, id, lotes } = await buscarYEsperar(() => ahora);
    const de = (n: string) => lotes.find((r) => r.esCarpeta && r.archivo.endsWith(n))!;
    await rm(de('aguja-dos').archivo, { recursive: true });
    await expect(b.elementoDeResultado(id, de('aguja-dos').id)).rejects.toMatchObject({
      codigo: 'buscar.resultado_caducado',
    });
    // Donde había una carpeta ahora hay un archivo: ya no es el resultado que se encontró.
    await rm(de('aguja-tres').archivo, { recursive: true });
    await writeFile(de('aguja-tres').archivo, 'x');
    await expect(b.elementoDeResultado(id, de('aguja-tres').id)).rejects.toMatchObject({
      codigo: 'buscar.resultado_caducado',
    });
    expect((await b.elementoDeResultado(id, de('aguja-uno').id)).esCarpeta).toBe(true);
    ahora += CADUCIDAD_RESULTADOS_MS + 1;
    await expect(b.elementoDeResultado(id, de('aguja-uno').id)).rejects.toMatchObject({
      codigo: 'buscar.resultado_caducado',
    });
  });
});

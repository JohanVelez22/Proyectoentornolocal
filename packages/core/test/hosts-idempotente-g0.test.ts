import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { carpetaTemporal } from './temporales';
import { Eventos, type EventosNucleo } from '../src/eventos';
import { GestorHosts } from '../src/hosts/hosts';
import { aplicarBloque } from '../src/hosts/bloque';
import type { Plataforma } from '../src/plataforma/tipos';

// G0: guardar algo que no cambia los dominios (un proceso de proyecto) no debe escribir hosts, y
// por tanto no debe pedir permiso de administrador.
const BOM = String.fromCharCode(0xfeff);
const DOMINIOS = ['app.test', 'api.test', 'otro.localhost'];

async function contar(inicial: string | Buffer, dominios: string[]): Promise<number> {
  const ruta = join(await carpetaTemporal('pel-hosts-g0-'), 'hosts');
  await writeFile(ruta, inicial);
  let escrituras = 0;
  const p = {
    rutaHosts: () => ruta,
    escribirComoAdmin: async () => {
      escrituras++;
      return { ok: true as const };
    },
  } as unknown as Plataforma;
  const g = new GestorHosts(p, new Eventos<EventosNucleo>());
  const r = await g.sincronizar(dominios);
  expect(r.ok).toBe(true);
  return escrituras;
}

describe('hosts: sin cambios no se escribe ni se pide administrador (G0)', () => {
  const base = '127.0.0.1  localhost\r\n::1  localhost\r\n';
  const casos: [string, string | Buffer][] = [
    ['CRLF', aplicarBloque(base, DOMINIOS)],
    ['LF', aplicarBloque('127.0.0.1  localhost\n', DOMINIOS)],
    ['sin salto final', aplicarBloque('127.0.0.1  localhost', DOMINIOS)],
    ['con BOM', `${BOM}${aplicarBloque(base, DOMINIOS)}`],
    ['BOM en bytes UTF-8', Buffer.from(`${BOM}${aplicarBloque(base, DOMINIOS)}`, 'utf8')],
    ['bloque en medio del archivo', aplicarBloque(base, DOMINIOS) + '10.0.0.1  nas\r\n'],
  ];
  it.each(casos)('mismo conjunto de dominios (%s): cero escrituras', async (_n, contenido) => {
    expect(await contar(contenido, DOMINIOS)).toBe(0);
  });

  it('el mismo conjunto en otro orden, con mayúsculas y repetidos: cero escrituras', async () => {
    const inicial = aplicarBloque(base, DOMINIOS);
    expect(await contar(inicial, ['OTRO.localhost', 'app.test', 'api.test', 'app.test'])).toBe(0);
  });

  it('un hosts en UTF-16 se convierte una vez (cambia el archivo); no es el caso normal', async () => {
    expect(
      await contar(Buffer.from(`${BOM}${aplicarBloque(base, DOMINIOS)}`, 'utf16le'), DOMINIOS),
    ).toBe(1);
  });

  it('un dominio nuevo sí escribe (una sola vez)', async () => {
    expect(await contar(aplicarBloque(base, DOMINIOS), [...DOMINIOS, 'nuevo.test'])).toBe(1);
  });
});

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { AVISO_DATOS_NO_APTA, Nucleo } from '../src/nucleo';
import type { Plataforma } from '../src/plataforma/tipos';
import { carpetaTemporal } from './temporales';

/**
 * El aviso de «carpeta de datos no apta» sale con un código que la interfaz traduce (16 idiomas),
 * no como un texto fijo en español en el aviso de inicio.
 */
async function crearNucleo(base: string): Promise<Nucleo> {
  await mkdir(base, { recursive: true });
  const hosts = path.join(base, 'hosts');
  await writeFile(hosts, '');
  const plataforma: Plataforma = {
    rutaHosts: () => hosts,
    escribirComoAdmin: async () => ({ ok: true }),
    quienUsaPuerto: async () => null,
    duenosDePuertos: async () => new Map(),
    instalarCertificadoUsuario: async () => ({ ok: true as const }),
    quitarCertificadoUsuario: async () => ({ ok: true as const }),
    certificadoInstalado: async () => false,
    procesoVivo: async () => ({ vivo: false }),
    matarArbol: async () => undefined,
    abrirUrl: async () => undefined,
    ejecutable: (n) => `${n}.exe`,
    carpetaDocumentos: async () => base,
  };
  return Nucleo.crear({
    barrerHuerfanos: false,
    base,
    plataforma,
    sonda: async () => false,
    fetch: (async () => new Response('{}')) as typeof fetch,
  });
}

describe('aviso de carpeta de datos no apta', () => {
  it('se publica con código y el carácter, y el aviso de inicio no lleva un texto fijo', async () => {
    const raiz = await carpetaTemporal('pel-datos-apta-');
    const n = await crearNucleo(path.join(raiz, 'da{tos'));
    try {
      const avisos = n.avisos.lista().filter((a) => a.codigo === AVISO_DATOS_NO_APTA);
      expect(avisos).toHaveLength(1);
      expect(avisos[0]).toMatchObject({ nivel: 'aviso', datos: { caracter: '{' } });
      // Ni la ruta ni un texto en español viajan en el aviso.
      expect(JSON.stringify(avisos[0])).not.toContain('da{tos');
      expect(n.tomarAvisoInicio() ?? '').not.toMatch(/carpeta de datos tiene un carácter/);
    } finally {
      await n.cerrar({ detenerServicios: false });
    }
    // Sin leer, el siguiente arranque no lo repite.
    const otra = await crearNucleo(path.join(raiz, 'da{tos'));
    try {
      expect(otra.avisos.lista().filter((a) => a.codigo === AVISO_DATOS_NO_APTA)).toHaveLength(1);
    } finally {
      await otra.cerrar({ detenerServicios: false });
    }
  });

  it('una carpeta de datos normal no avisa', async () => {
    const raiz = await carpetaTemporal('pel-datos-apta-');
    const n = await crearNucleo(path.join(raiz, 'datos'));
    try {
      expect(n.avisos.lista().some((a) => a.codigo === AVISO_DATOS_NO_APTA)).toBe(false);
    } finally {
      await n.cerrar({ detenerServicios: false });
    }
  });
});

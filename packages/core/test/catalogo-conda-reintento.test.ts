import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorWolf } from '../src/errores';
import {
  BASE_CONDA,
  esFalloCondaSinResolver,
  instalarCondaConReintento,
  instalarConda,
  opcionesSinConfirmacion,
  versionAnteriorConda,
  type EjecutarMicromamba,
} from '../src/catalogo/conda';
import type { VersionDisponible } from '../src/catalogo/catalogo';

/**
 * Cuando una versión se acaba de publicar en conda-forge, su paquete ya existe pero el repodata que
 * usa micromamba aún no la lista: el solve falla con «Could not solve» / «unsupported request». No
 * es un fallo del usuario ni del paquete, así que la instalación reintenta UNA vez con la versión
 * anterior que exista para la plataforma y avisa de cuál quedó. Cualquier otro fallo se propaga.
 */
describe('reintento de conda cuando el repodata va con retraso', () => {
  const v = (version: string, servicio = 'mailpit'): VersionDisponible =>
    ({
      servicio,
      version,
      url: `${BASE_CONDA}linux-64/${servicio}-${version}-h_0.conda`,
      sha256: 'a'.repeat(64),
      formato: 'conda',
    }) as VersionDisponible;

  describe('versionAnteriorConda', () => {
    const lista = [v('1.35.2'), v('1.35.1'), v('1.34.0')];

    it('devuelve la inmediatamente anterior a la que falló', () => {
      expect(versionAnteriorConda(lista, '1.35.2')).toBe('1.35.1');
    });

    it('si la que falló es la más antigua, no hay anterior', () => {
      expect(versionAnteriorConda(lista, '1.34.0')).toBeNull();
    });

    it('elige la mayor que sea estrictamente menor, aunque la fallida no esté en la lista', () => {
      expect(versionAnteriorConda(lista, '1.35.5')).toBe('1.35.2');
    });
  });

  describe('esFalloCondaSinResolver', () => {
    it('reconoce solve sin resolver, petición no admitida y paquete no encontrado', () => {
      const solve = new ErrorWolf(
        'catalogo.extraccion_fallo',
        'x: Could not solve for environment',
      );
      const req = new ErrorWolf('catalogo.extraccion_fallo', 'x: unsupported request');
      const noHay = new ErrorWolf(
        'catalogo.extraccion_fallo',
        'x: nothing provides requested mailpit 1.35.2',
      );
      expect(esFalloCondaSinResolver(solve)).toBe(true);
      expect(esFalloCondaSinResolver(req)).toBe(true);
      expect(esFalloCondaSinResolver(noHay)).toBe(true);
    });

    it('una suma o firma de la nueva que no cuadra NO cuenta como índice sin resolver', () => {
      // Llegan con otro código; nunca deben disparar el respaldo a la versión anterior.
      expect(
        esFalloCondaSinResolver(new ErrorWolf('catalogo.huella_no_coincide', 'sha no coincide')),
      ).toBe(false);
      expect(
        esFalloCondaSinResolver(new ErrorWolf('catalogo.firma_invalida', 'firma inválida')),
      ).toBe(false);
      // Aunque un error de extracción mencione un checksum, no es «sin resolver».
      expect(
        esFalloCondaSinResolver(
          new ErrorWolf('catalogo.extraccion_fallo', 'x: SHA256 mismatch for package'),
        ),
      ).toBe(false);
      expect(esFalloCondaSinResolver(new Error('Could not solve'))).toBe(false);
    });
  });

  describe('instalarConda clasifica el fallo del solve', () => {
    let base: string;
    beforeEach(() => {
      base = mkdtempSync(path.join(tmpdir(), 'conda-reintento-'));
    });
    afterEach(() => rmSync(base, { recursive: true, force: true }));

    const opciones = (ejecutar: EjecutarMicromamba) => ({
      v: v('1.35.2'),
      micromamba: '/m',
      stage: path.join(base, 'stage'),
      destino: '/datos/bin/mailpit/1.35.2',
      cache: path.join(base, 'cache'),
      entorno: {},
      alAvanzar: () => undefined,
      ejecutar,
    });

    it('un solve sin resolver se reconoce como tal', async () => {
      const ejecutar: EjecutarMicromamba = async () => ({
        codigo: 1,
        stdout: '',
        stderr: 'error    libmamba Could not solve for environment specs',
      });
      const e = await instalarConda(opciones(ejecutar)).catch((x: unknown) => x);
      expect(esFalloCondaSinResolver(e)).toBe(true);
    });

    it('otro fallo del solve sigue siendo un error de extracción normal', async () => {
      const ejecutar: EjecutarMicromamba = async () => ({
        codigo: 1,
        stdout: '',
        stderr: 'error: no space left on device',
      });
      const e = await instalarConda(opciones(ejecutar)).catch((x: unknown) => x);
      expect(e).toMatchObject({ codigo: 'catalogo.extraccion_fallo' });
      expect(esFalloCondaSinResolver(e)).toBe(false);
    });
  });

  describe('instalarCondaConReintento', () => {
    it('reintenta con la anterior y devuelve la que quedó instalada', async () => {
      const instalados: [string, boolean][] = [];
      const cat = {
        buscar: vi.fn(async (_s: string, version: string) => v(version)),
        listar: vi.fn(async () => [v('1.35.2'), v('1.35.1'), v('1.34.0')] as const),
        instalar: vi.fn(async (x: VersionDisponible, reintento: boolean) => {
          if (x.version === '1.35.2') {
            throw new ErrorWolf('catalogo.extraccion_fallo', 'Could not solve for environment');
          }
          instalados.push([x.version, reintento]);
        }),
      };
      const quedo = await instalarCondaConReintento(cat, v('1.35.2'));
      expect(quedo.version).toBe('1.35.1');
      // La anterior se instala marcada como reintento (para no arrastrar confirmaciones).
      expect(instalados).toEqual([['1.35.1', true]]);
      expect(cat.buscar).toHaveBeenCalledWith('mailpit', '1.35.1');
      // La nueva se intentó sin marca de reintento.
      expect(cat.instalar).toHaveBeenNthCalledWith(
        1,
        expect.objectContaining({ version: '1.35.2' }),
        false,
      );
      // Un solo reintento: instalar se llamó dos veces (la nueva y la anterior).
      expect(cat.instalar).toHaveBeenCalledTimes(2);
    });

    it('no baja de versión si la entrada no es de conda-forge, aunque el error lo parezca', async () => {
      // Una descarga de GitHub (no conda) que falla con un mensaje parecido no debe disparar el
      // respaldo: el respaldo es solo para paquetes de conda-forge.
      const noConda = {
        servicio: 'ngrok',
        version: '1.28.0',
        url: 'https://github.com/ngrok/ngrok/releases/download/v1.28.0/ngrok-linux.zip',
        sha256: 'a'.repeat(64),
        formato: 'zip',
      } as VersionDisponible;
      const cat = {
        buscar: vi.fn(),
        listar: vi.fn(),
        instalar: vi.fn(async () => {
          throw new ErrorWolf('catalogo.extraccion_fallo', 'nothing provides requested ngrok');
        }),
      };
      await expect(instalarCondaConReintento(cat, noConda)).rejects.toMatchObject({
        codigo: 'catalogo.extraccion_fallo',
      });
      expect(cat.listar).not.toHaveBeenCalled();
      expect(cat.buscar).not.toHaveBeenCalled();
    });

    it('si instala bien a la primera, no lista ni reintenta', async () => {
      const cat = {
        buscar: vi.fn(),
        listar: vi.fn(),
        instalar: vi.fn(async () => undefined),
      };
      const quedo = await instalarCondaConReintento(cat, v('1.35.2'));
      expect(quedo.version).toBe('1.35.2');
      expect(cat.listar).not.toHaveBeenCalled();
    });

    it('el paquete no encontrado también dispara el respaldo', async () => {
      const cat = {
        buscar: vi.fn(async (_s: string, version: string) => v(version)),
        listar: vi.fn(async () => [v('1.35.2'), v('1.35.1')] as const),
        instalar: vi.fn(async (x: VersionDisponible) => {
          if (x.version === '1.35.2') {
            throw new ErrorWolf('catalogo.extraccion_fallo', 'nothing provides requested mailpit');
          }
        }),
      };
      const quedo = await instalarCondaConReintento(cat, v('1.35.2'));
      expect(quedo.version).toBe('1.35.1');
    });

    it('si falla la SUMA de la nueva, se detiene con error y NO baja de versión', async () => {
      const cat = {
        buscar: vi.fn(),
        listar: vi.fn(),
        instalar: vi.fn(async () => {
          throw new ErrorWolf('catalogo.huella_no_coincide', 'no coincide');
        }),
      };
      await expect(instalarCondaConReintento(cat, v('1.35.2'))).rejects.toMatchObject({
        codigo: 'catalogo.huella_no_coincide',
      });
      expect(cat.listar).not.toHaveBeenCalled();
      expect(cat.buscar).not.toHaveBeenCalled();
    });

    it('si la ANTERIOR no tiene suma, se propaga el error y no se instala nada alterado', async () => {
      const intentos: string[] = [];
      const cat = {
        buscar: vi.fn(async (_s: string, version: string) => v(version)),
        listar: vi.fn(async () => [v('1.35.2'), v('1.35.1')] as const),
        instalar: vi.fn(async (x: VersionDisponible) => {
          intentos.push(x.version);
          if (x.version === '1.35.2') {
            throw new ErrorWolf('catalogo.extraccion_fallo', 'Could not solve for environment');
          }
          // La anterior existe pero no trae huella: su instalación falla cerrado.
          throw new ErrorWolf('catalogo.sin_huella', 'No hay huella publicada');
        }),
      };
      await expect(instalarCondaConReintento(cat, v('1.35.2'))).rejects.toMatchObject({
        codigo: 'catalogo.sin_huella',
      });
      // Un solo paso atrás: se intentó la nueva y la anterior, nada más.
      expect(intentos).toEqual(['1.35.2', '1.35.1']);
    });

    it('si no hay versión anterior, se propaga el fallo original del solve', async () => {
      const cat = {
        buscar: vi.fn(async (_s: string, version: string) => v(version)),
        listar: vi.fn(async () => [v('1.34.0')] as const),
        instalar: vi.fn(async () => {
          throw new ErrorWolf('catalogo.extraccion_fallo', 'Could not solve for environment');
        }),
      };
      await expect(instalarCondaConReintento(cat, v('1.34.0'))).rejects.toMatchObject({
        codigo: 'catalogo.extraccion_fallo',
      });
      expect(cat.buscar).not.toHaveBeenCalled();
    });
  });

  describe('opcionesSinConfirmacion', () => {
    it('quita confirmarSinHuella y conserva el resto', () => {
      const senal = new AbortController().signal;
      expect(opcionesSinConfirmacion({ confirmarSinHuella: true, senal })).toEqual({ senal });
    });

    it('no cambia nada si no había confirmación', () => {
      const o = { reinstalar: true };
      expect(opcionesSinConfirmacion(o)).toEqual({ reinstalar: true });
      expect(opcionesSinConfirmacion({})).toEqual({});
    });
  });
});

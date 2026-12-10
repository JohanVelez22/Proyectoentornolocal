import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { CLAVE_PUBLICA_RELEASES, claveConfigurada, verificarFirma } from '../src/main/claveFirma';
import {
  MIN_FRASE,
  firmar,
  generarPar,
  publicaDe,
  restringirAlUsuario,
  rutaIcacls,
} from '../../../scripts/lib/clavePublicacion.mjs';

const FRASE = 'una frase larga de prueba 123';
const DATOS = Buffer.from('version: 0.2.0\nfiles:\n  - sha512: AAAA\n', 'utf8');

describe('verificación de la firma de las releases (Ed25519)', () => {
  const par = generarPar(FRASE);
  const otro = generarPar(FRASE);

  it('la app trae la clave pública de publicación (Ed25519) y el actualizador queda activo', () => {
    expect(CLAVE_PUBLICA_RELEASES).toBe('KMcfD/95xAjGDI/Wb2vi6lxeeumYZ7ghclAzu1Kxec4=');
    expect(claveConfigurada()).toBe(true);
    expect(claveConfigurada(par.publicaBase64)).toBe(true);
    for (const mala of ['', 'abc', 'x'.repeat(44), `${par.publicaBase64}A`]) {
      expect(claveConfigurada(mala), mala).toBe(false);
    }
  });

  it('una firma válida de la clave correcta pasa', () => {
    const firma = firmar(DATOS, par.privadaPem, FRASE);
    expect(verificarFirma(DATOS, firma, par.publicaBase64)).toBe(true);
  });

  it('la firma de otra clave no pasa', () => {
    const firma = firmar(DATOS, otro.privadaPem, FRASE);
    expect(verificarFirma(DATOS, firma, par.publicaBase64)).toBe(false);
  });

  it('un archivo alterado, aunque sea en un byte, no pasa', () => {
    const firma = firmar(DATOS, par.privadaPem, FRASE);
    const alterado = Buffer.from(DATOS);
    alterado.writeUInt8(alterado.readUInt8(alterado.length - 2) ^ 1, alterado.length - 2);
    expect(verificarFirma(alterado, firma, par.publicaBase64)).toBe(false);
  });

  it('firma ausente o malformada no pasa y nunca lanza', () => {
    for (const f of ['', '   ', 'no-es-base64!!', 'AAAA', 'A'.repeat(200)]) {
      expect(verificarFirma(DATOS, f, par.publicaBase64), f).toBe(false);
    }
    expect(verificarFirma(DATOS, firmar(DATOS, par.privadaPem, FRASE), '')).toBe(false);
  });

  it('la clave privada sale cifrada con la frase y no se descifra con otra', () => {
    expect(par.privadaPem).toContain('BEGIN ENCRYPTED PRIVATE KEY');
    expect(publicaDe(par.privadaPem, FRASE)).toBe(par.publicaBase64);
    expect(() => firmar(DATOS, par.privadaPem, 'otra frase incorrecta 000')).toThrow();
  });

  it('exige una frase de al menos 20 caracteres', () => {
    expect(MIN_FRASE).toBe(20);
    expect(() => generarPar('corta')).toThrow();
    expect(() => generarPar('a'.repeat(19))).toThrow();
    expect(() => generarPar('a'.repeat(20))).not.toThrow();
  });

  describe('permisos de la clave privada en Windows (N2)', () => {
    const BS = String.fromCharCode(92);
    const ICACLS = path.win32.join('C:/Windows', 'System32', 'icacls.exe');
    const env = { SystemRoot: 'C:' + BS + 'Windows', USERDOMAIN: 'PC', USERNAME: 'ana' };

    it('icacls se llama con ruta absoluta de la raíz del sistema; valores hostiles vuelven a la raíz por omisión', () => {
      expect(rutaIcacls(env)).toBe(ICACLS);
      expect(rutaIcacls({ SystemRoot: 'D:' + BS + 'WinX' })).toBe(
        path.win32.join('D:/WinX', 'System32', 'icacls.exe'),
      );
      for (const mala of [
        BS + BS + 'servidor' + BS + 'share',
        'C:' + BS + '..' + BS + 'x',
        'relativa',
        '',
      ]) {
        expect(rutaIcacls({ SystemRoot: mala }), mala).toBe(ICACLS);
      }
      expect(rutaIcacls({})).toBe(ICACLS);
    });

    it('quita la herencia y concede control total solo al usuario actual', async () => {
      const llamadas: [string, string[]][] = [];
      const r = await restringirAlUsuario('C:/claves/k.pem', {
        ejecutar: async (c: string, a: string[]) => void llamadas.push([c, a]),
        env,
        plataforma: 'win32',
      });
      expect(r.ok).toBe(true);
      expect(llamadas).toEqual([
        [ICACLS, ['C:/claves/k.pem', '/inheritance:r', '/grant:r', 'PC' + BS + 'ana:F']],
      ]);
    });

    it('si icacls falla o el usuario no es usable, avisa (ok false) sin lanzar', async () => {
      const falla = async () => {
        throw new Error('denegado');
      };
      expect(
        (await restringirAlUsuario('k.pem', { ejecutar: falla, env, plataforma: 'win32' })).ok,
      ).toBe(false);
      for (const USERNAME of ['', 'a:b', 'a,b', 'a|b']) {
        const ejecutar = async () => {
          throw new Error('no debería llamarse');
        };
        const r = await restringirAlUsuario('k.pem', {
          ejecutar,
          env: { ...env, USERNAME },
          plataforma: 'win32',
        });
        expect(r.ok, USERNAME).toBe(false);
      }
    });

    it('fuera de Windows no hace nada (el modo 0600 ya basta)', async () => {
      const ejecutar = vi.fn();
      expect((await restringirAlUsuario('k.pem', { ejecutar, env, plataforma: 'linux' })).ok).toBe(
        true,
      );
      expect(ejecutar).not.toHaveBeenCalled();
    });

    it('el script de generación aplica los permisos y avisa si no pudo', () => {
      const t = readFileSync(
        path.join(__dirname, '..', '..', '..', 'scripts', 'generar-clave-publicacion.mjs'),
        'utf8',
      );
      expect(t).toContain('restringirAlUsuario');
      expect(t).toContain('AVISO');
    });
  });

  it('los scripts piden la frase por consola, nunca por argumento, y no imprimen la privada', () => {
    const raiz = path.join(__dirname, '..', '..', '..', 'scripts');
    for (const s of ['generar-clave-publicacion.mjs', 'firmar-release.mjs']) {
      const t = readFileSync(path.join(raiz, s), 'utf8');
      expect(t, s).toContain('pedirFrase');
      expect(t, s).not.toMatch(/process\.argv[^;]*(frase|passphrase)/i);
      expect(t, s).not.toMatch(/console\.(log|error)\([^)]*privadaPem/);
    }
    const firmador = readFileSync(path.join(raiz, 'firmar-release.mjs'), 'utf8');
    expect(firmador).toContain('WOLF_CLAVE_PRIVADA');
  });
});

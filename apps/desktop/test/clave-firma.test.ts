import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CLAVE_PUBLICA_RELEASES, claveConfigurada, verificarFirma } from '../src/main/claveFirma';
import { firmar, generarPar, publicaDe } from '../../../scripts/lib/clavePublicacion.mjs';

const FRASE = 'una frase larga de prueba 123';
const DATOS = Buffer.from('version: 0.2.0\nfiles:\n  - sha512: AAAA\n', 'utf8');

describe('verificación de la firma de las releases (Ed25519)', () => {
  const par = generarPar(FRASE);
  const otro = generarPar(FRASE);

  it('el repositorio no trae ninguna clave todavía: el actualizador queda desactivado', () => {
    expect(CLAVE_PUBLICA_RELEASES).toBe('');
    expect(claveConfigurada()).toBe(false);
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

  it('exige una frase de al menos 12 caracteres', () => {
    expect(() => generarPar('corta')).toThrow();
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

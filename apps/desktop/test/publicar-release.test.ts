import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { firmar, generarPar } from '../../../scripts/lib/clavePublicacion.mjs';
import {
  argumentosGh,
  armarNotas,
  clavePublicaEmbebida,
  confirmacionEsperada,
  firmaCoincide,
  listaArchivos,
  repoDePublish,
  repoValido,
  versionValida,
} from '../../../scripts/lib/publicarRelease.mjs';
import { REPO_PUBLICO_RELEASES } from '../src/main/repoPublico';

const raiz = path.join(__dirname, '..', '..', '..');

describe('publicar-release: lógica pura', () => {
  it('solo acepta versiones X.Y.Z', () => {
    for (const v of ['0.1.0', '1.20.300', '12.0.1']) expect(versionValida(v), v).toBe(true);
    for (const v of [
      '',
      '1',
      '1.2',
      'v1.2.3',
      '1.2.3-beta',
      '1.2.3+x',
      '1.2.3 ',
      '1.2.x',
      7,
      null,
    ]) {
      expect(versionValida(v), String(v)).toBe(false);
    }
  });

  it('valida el repositorio dueño/nombre', () => {
    expect(repoValido('JohanVelez22/wolfcore-dev')).toBe(true);
    for (const r of ['', 'solo', 'a/b/c', '/b', 'a/', 'a b/c', 'a/b c', 'a/..', '-a/b', 'a/b;x']) {
      expect(repoValido(r), r).toBe(false);
    }
  });

  it('lee el repositorio del publish de electron-builder.yml, el mismo de la constante de la app', () => {
    const yml = readFileSync(path.join(raiz, 'apps', 'desktop', 'electron-builder.yml'), 'utf8');
    expect(repoDePublish(yml)).toBe(`${REPO_PUBLICO_RELEASES.owner}/${REPO_PUBLICO_RELEASES.repo}`);
    expect(repoDePublish('win:\n  target: nsis\n')).toBeNull();
    expect(repoDePublish('publish:\n  provider: s3\n  owner: a\n  repo: b\n')).toBeNull();
    expect(repoDePublish('publish:\r\n  provider: github\r\n  owner: a\r\n  repo: b\r\n')).toBe(
      'a/b',
    );
  });

  it('reconoce la clave pública embebida solo si es una Ed25519 en base64', () => {
    const par = generarPar('una frase larga de prueba 123');
    expect(clavePublicaEmbebida("export const CLAVE_PUBLICA_RELEASES = '';")).toBeNull();
    expect(clavePublicaEmbebida("export const CLAVE_PUBLICA_RELEASES = 'abc';")).toBeNull();
    expect(
      clavePublicaEmbebida(`export const CLAVE_PUBLICA_RELEASES = '${par.publicaBase64}';`),
    ).toBe(par.publicaBase64);
    // El archivo real existe y tiene el formato que el script espera leer.
    const ts = readFileSync(
      path.join(raiz, 'apps', 'desktop', 'src', 'main', 'claveFirma.ts'),
      'utf8',
    );
    expect(ts).toMatch(/export const CLAVE_PUBLICA_RELEASES\s*=\s*'[^']*';/);
  });

  it('comprueba la firma con la pública embebida', () => {
    const frase = 'una frase larga de prueba 123';
    const par = generarPar(frase);
    const otra = generarPar(frase);
    const datos = Buffer.from('version: 0.1.0\n');
    const firma = firmar(datos, par.privadaPem, frase);
    expect(firmaCoincide(datos, firma, par.publicaBase64)).toBe(true);
    expect(firmaCoincide(datos, `${firma}\n`, par.publicaBase64)).toBe(true);
    expect(firmaCoincide(Buffer.from('otro'), firma, par.publicaBase64)).toBe(false);
    expect(firmaCoincide(datos, firma, otra.publicaBase64)).toBe(false);
    expect(firmaCoincide(datos, 'no es base64 ###', par.publicaBase64)).toBe(false);
    expect(firmaCoincide(datos, firma, 'corta')).toBe(false);
  });

  it('la lista de archivos sube el instalador con el nombre de latest.yml, su blockmap, latest.yml y la firma', () => {
    const l = listaArchivos({
      version: '0.1.0',
      nombreRemoto: 'WolfCore-Dev-Setup-0.1.0.exe',
      productName: 'WolfCore Dev',
    });
    expect(l.map((a) => a.remoto)).toEqual([
      'WolfCore-Dev-Setup-0.1.0.exe',
      'WolfCore-Dev-Setup-0.1.0.exe.blockmap',
      'latest.yml',
      'latest.yml.sig',
    ]);
    // En disco electron-builder usa espacios: se admite ese nombre como origen.
    expect(l[0]!.locales).toContain('WolfCore Dev Setup 0.1.0.exe');
    expect(l[1]!.locales).toContain('WolfCore Dev Setup 0.1.0.exe.blockmap');
    for (const a of l) expect(a.remoto).not.toMatch(/[\\/ ]/);
  });

  it('rechaza nombres de instalador con carpetas, espacios o que no son .exe', () => {
    for (const n of ['../x.exe', 'a/b.exe', 'a b.exe', 'x.msi', '', '..\\x.exe']) {
      expect(
        () => listaArchivos({ version: '0.1.0', nombreRemoto: n, productName: 'X' }),
        n,
      ).toThrow();
    }
    expect(() =>
      listaArchivos({ version: 'x', nombreRemoto: 'a.exe', productName: 'X' }),
    ).toThrow();
  });

  it('arma los argumentos de gh release create con la etiqueta v<versión>', () => {
    const args = argumentosGh({
      repo: 'a/b',
      version: '1.2.3',
      archivoNotas: 'C:\\t\\notas.md',
      archivos: ['C:\\t\\a.exe', 'C:\\t\\latest.yml'],
    });
    expect(args).toEqual([
      'release',
      'create',
      'v1.2.3',
      '--repo',
      'a/b',
      '--title',
      'WolfCore Dev 1.2.3',
      '--notes-file',
      'C:\\t\\notas.md',
      'C:\\t\\a.exe',
      'C:\\t\\latest.yml',
    ]);
    expect(() =>
      argumentosGh({ repo: 'a', version: '1.2.3', archivoNotas: 'n', archivos: ['x'] }),
    ).toThrow();
    expect(() =>
      argumentosGh({ repo: 'a/b', version: '1.2', archivoNotas: 'n', archivos: ['x'] }),
    ).toThrow();
    expect(() =>
      argumentosGh({ repo: 'a/b', version: '1.2.3', archivoNotas: 'n', archivos: [] }),
    ).toThrow();
  });

  it('las notas llevan la huella y no datos personales', () => {
    const sha = 'a'.repeat(64);
    const n = armarNotas({
      version: '0.1.0',
      nombreInstalador: 'WolfCore-Dev-Setup-0.1.0.exe',
      sha256: sha,
    });
    expect(n).toContain(sha);
    expect(n).toContain('SmartScreen');
    expect(n).not.toMatch(/[A-Za-z]:\\Users/);
    expect(() =>
      armarNotas({ version: '0.1.0', nombreInstalador: 'x.exe', sha256: 'corta' }),
    ).toThrow();
  });

  it('la confirmación nombra la etiqueta y el repositorio', () => {
    expect(confirmacionEsperada('0.1.0', 'a/b')).toBe('publicar v0.1.0 en a/b');
  });

  it('el script nunca imprime la frase ni sube sin confirmar y respeta --simular', () => {
    const s = readFileSync(path.join(raiz, 'scripts', 'publicar-release.mjs'), 'utf8');
    expect(s).toContain('--simular');
    expect(s).toContain('auth');
    expect(s).toContain('confirmacionEsperada');
    expect(s).not.toMatch(/GH_TOKEN|GITHUB_TOKEN/);
    expect(s).not.toContain('pedirFrase');
  });
});

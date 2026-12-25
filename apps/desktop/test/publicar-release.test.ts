import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { firmar, generarPar } from '../../../scripts/lib/clavePublicacion.mjs';
import {
  argumentosGh,
  argumentosReemplazo,
  armarNotas,
  clavePublicaEmbebida,
  confirmacionEsperada,
  entornoDeGh,
  entornoSinClave,
  entradasDeYml,
  firmaCoincide,
  huellaCoincide,
  instaladoresABorrar,
  esInstaladorUnix,
  listaArchivos,
  unirIndices,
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
    expect(repoValido('lacuevadezenpas/WolfCore-Dev')).toBe(true);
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

  it('reemplazar sube con --clobber y luego edita las notas de la misma etiqueta', () => {
    const r = argumentosReemplazo({
      repo: 'a/b',
      version: '1.0.0',
      archivoNotas: 'n.md',
      archivos: ['x.exe', 'latest.yml'],
    });
    expect(r.subir).toEqual([
      'release',
      'upload',
      'v1.0.0',
      '--repo',
      'a/b',
      '--clobber',
      'x.exe',
      'latest.yml',
    ]);
    expect(r.notas.slice(0, 5)).toEqual(['release', 'edit', 'v1.0.0', '--repo', 'a/b']);
    expect(r.notas).toContain('--notes-file');
    expect(() =>
      argumentosReemplazo({ repo: 'a/b', version: '1.0.0', archivoNotas: 'n', archivos: [] }),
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

  it('une los dos índices de macOS y conserva cada huella', () => {
    const indice = (arq: string, sha: string): string =>
      `version: 0.4.0\nfiles:\n  - url: WolfCore-Dev-0.4.0-mac-${arq}.dmg\n    sha512: ${sha}\n    size: 7\npath: WolfCore-Dev-0.4.0-mac-${arq}.dmg\nsha512: ${sha}\n`;
    const unido = unirIndices(indice('arm64', 'aa=='), indice('x64', 'bb=='));
    expect(entradasDeYml(unido)).toEqual([
      { url: 'WolfCore-Dev-0.4.0-mac-arm64.dmg', sha512: 'aa==', size: 7 },
      { url: 'WolfCore-Dev-0.4.0-mac-x64.dmg', sha512: 'bb==', size: 7 },
    ]);
    expect(() =>
      unirIndices(indice('arm64', 'a'), indice('x64', 'b').replace('0.4.0', '0.3.0')),
    ).toThrow();
  });

  it('las notas dicen qué archivo es el de cada sistema, con su huella', () => {
    const n = armarNotas({
      version: '0.4.0',
      nombreInstalador: 'W.exe',
      sha256: 'a'.repeat(64),
      cambios: '',
      otros: [{ sistema: 'Linux (x64)', nombre: 'W.deb', sha256: 'b'.repeat(64) }],
    });
    expect(n).toContain('| Linux (x64) | `W.deb` |');
    expect(n).toContain(`${'b'.repeat(64)}  W.deb`);
    expect(n).toContain('Privacidad y seguridad');
  });

  it('solo admite instaladores de Linux y macOS de esta versión', () => {
    for (const x of [
      'x86_64.AppImage',
      'amd64.deb',
      'x86_64.rpm',
      'aarch64.rpm',
      'mac-arm64.dmg',
    ]) {
      expect(esInstaladorUnix(`WolfCore-Dev-0.4.0-${x}`, '0.4.0'), x).toBe(true);
    }
    expect(esInstaladorUnix('WolfCore-Dev-0.3.4-amd64.deb', '0.4.0')).toBe(false);
    expect(esInstaladorUnix('otro.deb', '0.4.0')).toBe(false);
  });

  it('la confirmación nombra la etiqueta y el repositorio', () => {
    expect(confirmacionEsperada('0.1.0', 'a/b')).toBe('publicar v0.1.0 en a/b');
    expect(confirmacionEsperada('1.0.0', 'a/b', true)).toBe('reemplazar v1.0.0 en a/b');
  });

  it('el script nunca imprime la frase ni sube sin confirmar y respeta --simular', () => {
    const s = readFileSync(path.join(raiz, 'scripts', 'publicar-release.mjs'), 'utf8');
    expect(s).toContain('--simular');
    expect(s).toContain('auth');
    expect(s).toContain('confirmacionEsperada');
    expect(s).not.toMatch(/GH_TOKEN|GITHUB_TOKEN/);
    expect(s).not.toContain('pedirFrase');
  });

  it('lee sha512 y tamaño de cada entrada de files de latest.yml (con LF o CRLF)', () => {
    const lineas = [
      'version: 0.1.0',
      'files:',
      '  - url: WolfCore-Dev-Setup-0.1.0.exe',
      '    sha512: AbC+/=',
      '    size: 123',
      '  - url: otro.exe',
      '    sha512: Zz',
      '    size: 9',
      'path: WolfCore-Dev-Setup-0.1.0.exe',
      'sha512: AbC+/=',
      '',
    ];
    const esperado = [
      { url: 'WolfCore-Dev-Setup-0.1.0.exe', sha512: 'AbC+/=', size: 123 },
      { url: 'otro.exe', sha512: 'Zz', size: 9 },
    ];
    expect(entradasDeYml(lineas.join('\n'))).toEqual(esperado);
    expect(entradasDeYml(lineas.join('\r\n'))).toEqual(esperado);
    expect(entradasDeYml('version: 1.0.0\n')).toEqual([]);
  });

  it('huellaCoincide exige el mismo sha512 y el mismo tamaño', () => {
    const e = { url: 'a.exe', sha512: 'AAA', size: 10 };
    expect(huellaCoincide(e, { sha512: 'AAA', size: 10 })).toBe(true);
    expect(huellaCoincide(e, { sha512: 'AAB', size: 10 })).toBe(false);
    expect(huellaCoincide(e, { sha512: 'AAA', size: 11 })).toBe(false);
    expect(huellaCoincide(undefined, { sha512: 'AAA', size: 10 })).toBe(false);
  });

  it('antes de compilar se borran solo los instaladores y blockmaps de esa versión', () => {
    const nombres = [
      'WolfCore Dev Setup 0.1.0.exe',
      'WolfCore Dev Setup 0.1.0.exe.blockmap',
      'WolfCore-Dev-Setup-0.1.0.exe',
      'WolfCore Dev Setup 0.0.9.exe',
      'latest.yml',
      'win-unpacked',
    ];
    expect(
      instaladoresABorrar(nombres, {
        version: '0.1.0',
        nombreRemoto: 'WolfCore-Dev-Setup-0.1.0.exe',
        productName: 'WolfCore Dev',
      }).sort(),
    ).toEqual([
      'WolfCore Dev Setup 0.1.0.exe',
      'WolfCore Dev Setup 0.1.0.exe.blockmap',
      'WolfCore-Dev-Setup-0.1.0.exe',
    ]);
  });

  it('la clave privada solo la recibe firmar-release.mjs: ni npm ni gh', () => {
    const env = { PATH: '/bin', WOLF_CLAVE_PRIVADA: 'C:\\k.pem', OTRA: 'x' };
    expect(entornoSinClave(env)).toEqual({ PATH: '/bin', OTRA: 'x' });
    expect(env.WOLF_CLAVE_PRIVADA).toBeDefined();
    const s = readFileSync(path.join(raiz, 'scripts', 'publicar-release.mjs'), 'utf8');
    // npm run dist:win y gh se lanzan con el entorno sin la clave.
    expect(s).toContain('entornoSinClave');
    const usos = s.match(/WOLF_CLAVE_PRIVADA/g) ?? [];
    expect(usos.length).toBeGreaterThan(0);
    // correr() (gh y git), el npm de la compilación y el entorno de firmar-release.
    expect(s.match(/entornoSinClave\(process\.env\)/g)?.length).toBeGreaterThanOrEqual(3);
  });

  it('gh resuelve los nombres con Go, sin pisar lo que ya haya en GODEBUG', () => {
    expect(entornoDeGh({ PATH: '/bin' })).toEqual({ PATH: '/bin', GODEBUG: 'netdns=go' });
    expect(entornoDeGh({ GODEBUG: 'http2debug=1' }).GODEBUG).toBe('http2debug=1,netdns=go');
    expect(entornoDeGh({ GODEBUG: 'netdns=cgo' }).GODEBUG).toBe('netdns=cgo');
    const s = readFileSync(path.join(raiz, 'scripts', 'publicar-release.mjs'), 'utf8');
    expect(s).toContain("programa === 'gh' ? entornoDeGh(entorno) : entorno");
    expect(s).toContain('bajada.salida');
  });

  it('la simulación avisa de la carpeta temporal y ofrece --limpiar', () => {
    const s = readFileSync(path.join(raiz, 'scripts', 'publicar-release.mjs'), 'utf8');
    expect(s).toContain('--limpiar');
    expect(s).toMatch(/puede borrar/);
  });

  it('la URL de avisos de seguridad de la plantilla sale del repositorio público', () => {
    const t = readFileSync(
      path.join(raiz, 'publico', '.github', 'ISSUE_TEMPLATE', 'config.yml'),
      'utf8',
    );
    expect(t).toContain(
      `https://github.com/${REPO_PUBLICO_RELEASES.owner}/${REPO_PUBLICO_RELEASES.repo}/security/advisories/new`,
    );
  });
});

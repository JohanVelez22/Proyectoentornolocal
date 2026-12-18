/** Permiso único de los dominios: qué acepta la tarea y cuándo se usa. Nunca toca el hosts real. */
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { aplicarBloque } from '../src/hosts/bloque';
import { cabeEnLineaElevada, codificarComando, literal } from '../src/plataforma/hostsAdmin';
import {
  admiteSinPermiso,
  esDominioLocal,
  nombreTareaHosts,
  scriptInstalarPermiso,
  scriptQuitarPermiso,
  scriptTareaHosts,
} from '../src/plataforma/permisoHosts';

const SID = 'S-1-5-21-1111111111-2222222222-3333333333-1001';
const PETICION = 'C:\\Users\\Ana María\\AppData\\Local\\Temp\\wolfcore-dominios.txt';

describe('permiso único: reglas', () => {
  it('solo las extensiones locales', () => {
    for (const d of ['a.test', 'b.a.local', 'x.localhost', 'n.home.arpa'])
      expect(esDominioLocal(d), d).toBe(true);
    for (const d of ['a.com', 'test.com', 'atest', 'x.arpa', 'a.test.dev'])
      expect(esDominioLocal(d), d).toBe(false);
  });

  it('un dominio público solo pasa si ya estaba', () => {
    const base = '127.0.0.1 localhost\r\n';
    expect(admiteSinPermiso(base, aplicarBloque(base, ['a.test']))).toBe(true);
    expect(admiteSinPermiso(base, aplicarBloque(base, ['a.test', 'banco.com']))).toBe(false);
    const con = aplicarBloque(base, ['banco.com']);
    expect(admiteSinPermiso(con, aplicarBloque(con, ['a.test', 'banco.com']))).toBe(true);
  });

  it('el nombre de la tarea cambia con el usuario y con lo que ejecuta', () => {
    const n = nombreTareaHosts(SID, PETICION);
    expect(n).toMatch(/^Dominios-[0-9A-F]{8}-[0-9A-F]{12}$/);
    expect(nombreTareaHosts(SID, PETICION + 'x')).not.toBe(n);
    expect(nombreTareaHosts(SID.replace('1001', '1002'), PETICION)).not.toBe(n);
    expect(() => nombreTareaHosts("S-1-5-21'; calc", PETICION)).toThrow();
    expect(() => scriptQuitarPermiso('x')).toThrow();
  });

  it('instalar: SYSTEM, sin ventana, el usuario no puede cambiarla y cabe en un solo permiso', () => {
    const s = scriptInstalarPermiso(SID, PETICION);
    expect(s).toContain(`(A;;GRGXSD;;;${SID})`);
    expect(s).toContain("'S-1-5-18'");
    expect(s).not.toMatch(/Add-Type|%TEMP%|\$env:/i);
    expect(cabeEnLineaElevada(s)).toBe(true);
  });
});

describe.skipIf(process.platform !== 'win32')(
  'permiso único: la tarea de verdad, sobre una copia',
  () => {
    let dir = '';
    beforeEach(async () => {
      dir = await mkdtemp(path.join(tmpdir(), 'pel-perm-'));
    });
    afterEach(() => rm(dir, { recursive: true, force: true }));

    /** Corre el script de la tarea (sin elevar) sobre un hosts de mentira. */
    async function correr(
      antes: string | Buffer,
      peticion: string | Buffer | null,
    ): Promise<{ codigo: number; hosts: Buffer }> {
      const hosts = path.join(dir, 'hosts');
      const pet = path.join(dir, "pe'ticion.txt");
      await writeFile(hosts, antes);
      if (peticion !== null) await writeFile(pet, peticion);
      const real = scriptTareaHosts(pet);
      const script = real
        .replace(/^\$d = .*$/m, () => `$d = ${literal(hosts)}`)
        .replace(/^\$null = & .*flushdns$/m, '');
      expect(script).not.toContain("'etc', 'hosts'");
      expect(script).not.toContain('flushdns');
      const ps = path.join(
        process.env.SystemRoot ?? 'C:\\Windows',
        'System32/WindowsPowerShell/v1.0/powershell.exe',
      );
      const codigo = await promisify(execFile)(
        ps,
        ['-NoProfile', '-NonInteractive', '-EncodedCommand', codificarComando(script)],
        { windowsHide: true },
      ).then(
        () => 0,
        (e: { code?: number }) => e.code ?? -1,
      );
      return { codigo, hosts: await readFile(hosts) };
    }
    const BASE = '\uFEFF# de Windows ñ\r\n127.0.0.1 localhost\r\n10.0.0.5 servidor\r\n';

    it('agrega, cambia y quita el bloque', async () => {
      const uno = aplicarBloque(BASE, ['a.test', 'b.local']);
      let r = await correr(BASE, uno);
      expect(r.codigo).toBe(0);
      expect(r.hosts.toString('utf8')).toBe(uno);
      r = await correr(uno, aplicarBloque(uno, ['c.test']));
      expect(r.codigo).toBe(0);
      r = await correr(uno, aplicarBloque(uno, []));
      expect(r.codigo).toBe(0);
      expect(r.hosts.toString('utf8')).toBe(BASE);
    }, 60_000);

    it('rechaza todo lo demás sin tocar nada', async () => {
      const con = aplicarBloque(BASE, ['a.test']);
      const malas: [string, string | null][] = [
        ['sin petición', null],
        ['un dominio público', aplicarBloque(BASE, ['banco.com'])],
        ['otra IP', con.replace('127.0.0.1  a.test', '6.6.6.6  a.test')],
        [
          'dos nombres en una línea',
          con.replace('127.0.0.1  a.test', '127.0.0.1  banco.com a.test'),
        ],
        ['una línea fuera', con + '127.0.0.1 banco.com\r\n'],
        ['quitar una línea ajena', con.replace('10.0.0.5 servidor\r\n', '')],
        ['bloque sin cerrar', con.replace(/# <<<.*\r\n/, '')],
        [
          'una línea escondida tras un salto raro',
          con.replace(/(# >>> [^\r\n]*)/, '$1\r6.6.6.6 banco.com'),
        ],
        ['un NUL en la marca', con.replace(/(# <<< [^\r\n]*)/, '$1\0x')],
        [
          'mayúsculas raras en la marca',
          con.replace('# <<<', '# <<< x\r\n1.1.1.1 b.test\r\n# <<<'),
        ],
      ];
      const r = await Promise.all(
        malas.map(async ([que, p], i) => {
          // Cada caso en su carpeta: corren a la vez.
          const raiz = dir;
          const propia = await mkdtemp(path.join(raiz, `${i}-`));
          const previo = dir;
          dir = propia;
          const promesa = correr(BASE, p);
          dir = previo;
          return [que, await promesa] as const;
        }),
      );
      for (const [que, x] of r) {
        expect(x.codigo, que).not.toBe(0);
        expect(x.hosts.toString('utf8'), que).toBe(BASE);
      }
    }, 90_000);
  },
);

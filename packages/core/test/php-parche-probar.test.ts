import { describe, expect, it, vi } from 'vitest';
import { crearProbarPhp, procesosPhpDeCarpeta } from '../src/php/actualizarParche';
import type { ProcesoUsuario } from '../src/plataforma/tipos';

// Ejecutor falso: nunca se lanza un PHP real.
const respuesta = (codigo: number, stdout: string, stderr = ''): Promise<never> =>
  Promise.resolve({ codigo, stdout, stderr }) as never;

describe('crearProbarPhp', () => {
  it('ejecuta php -v con la ruta absoluta del ejecutable y devuelve la versión', async () => {
    const exec = vi.fn(() => respuesta(0, 'PHP 8.3.20 (cgi-fcgi) (built: Nov 2026)\n'));
    const probar = crearProbarPhp(exec, 'php-cgi.exe');
    expect(await probar('C:\\datos\\bin\\php\\8.3', null)).toBe('8.3.20');
    const [cmd, args, opts] = exec.mock.calls[0] as unknown as [string, string[], { cwd: string }];
    expect(cmd.replaceAll('\\', '/')).toMatch(/\/php-cgi\.exe$/);
    expect(args).toEqual(['-v']);
    expect(opts.cwd).toBe('C:\\datos\\bin\\php\\8.3');
  });

  it('con ini añade -c y los ajustes de prueba (avisos de arranque por stderr)', async () => {
    const exec = vi.fn(() => respuesta(0, 'PHP 8.3.20 (cgi-fcgi)\n'));
    await crearProbarPhp(exec, 'php-cgi.exe')('C:\\x', 'C:\\etc\\php.ini');
    const args = (exec.mock.calls[0] as unknown as [string, string[]])[1];
    expect(args.slice(0, 2)).toEqual(['-c', 'C:\\etc\\php.ini']);
    expect(args).toContain('display_errors=stderr');
    expect(args.at(-1)).toBe('-v');
  });

  it('lanza si el ini da un aviso de arranque (una DLL que no carga) aunque el código sea 0', async () => {
    const exec = vi.fn(() =>
      respuesta(
        0,
        'PHP 8.3.20 (cgi-fcgi)\n',
        'PHP Warning:  PHP Startup: Unable to load dynamic library xdebug',
      ),
    );
    await expect(crearProbarPhp(exec, 'php-cgi.exe')('C:\\x', 'C:\\i.ini')).rejects.toThrow(
      /Unable to load/,
    );
  });

  it('lanza con código distinto de 0 o sin versión en la salida', async () => {
    await expect(
      crearProbarPhp(
        vi.fn(() => respuesta(3221225781, '', '')),
        'php-cgi.exe',
      )('C:\\x', null),
    ).rejects.toThrow();
    await expect(
      crearProbarPhp(
        vi.fn(() => respuesta(0, 'otra cosa')),
        'php-cgi.exe',
      )('C:\\x', null),
    ).rejects.toThrow();
  });
});

describe('procesosPhpDeCarpeta', () => {
  const p = (pid: number, nombre: string, ruta: string | null): ProcesoUsuario =>
    ({ pid, nombre, ruta }) as ProcesoUsuario;

  it('cuenta php.exe y php-cgi.exe de esa carpeta, también los de proyectos, y nada más', async () => {
    const lista = [
      p(1, 'php-cgi.exe', 'C:\\Datos\\bin\\php\\8.3\\php-cgi.exe'),
      p(2, 'php.exe', 'c:\\datos\\BIN\\php\\8.3\\php.exe'),
      p(3, 'php.exe', 'C:\\Datos\\bin\\php\\8.4\\php.exe'),
      p(4, 'php.exe', 'C:\\otro\\bin\\php\\8.3\\php.exe'),
      p(5, 'node.exe', 'C:\\Datos\\bin\\php\\8.3\\node.exe'),
      p(6, 'php.exe', 'C:\\Datos\\bin\\php\\8.30\\php.exe'),
    ];
    expect(await procesosPhpDeCarpeta(lista, 'C:\\Datos\\bin\\php\\8.3')).toEqual([1, 2]);
  });

  it('un php sin ruta legible cuenta: no se sabe de dónde es', async () => {
    expect(await procesosPhpDeCarpeta([p(7, 'php.exe', null)], 'C:\\Datos\\bin\\php\\8.3')).toEqual(
      [7],
    );
  });
});

describe('B3: la prueba usa el ext/ del parche', () => {
  it('añade extension_dir=<carpeta>/ext después de -c, aunque el php.ini lo tenga absoluto', async () => {
    const exec = vi.fn(() => respuesta(0, 'PHP 8.3.20 (cgi-fcgi)\n'));
    await crearProbarPhp(exec, 'php-cgi.exe')(
      'C:\\datos\\bin\\php-parches\\8.3\\8.3.20',
      'C:\\i.ini',
    );
    const args = (exec.mock.calls[0] as unknown as [string, string[]])[1];
    const i = args.indexOf('-c');
    const d = args.findIndex((a) => a.startsWith('extension_dir='));
    expect(d).toBeGreaterThan(i);
    expect(args[d - 1]).toBe('-d');
    expect(args[d]!.replaceAll('\\', '/')).toBe(
      'extension_dir=C:/datos/bin/php-parches/8.3/8.3.20/ext',
    );
    expect(args.at(-1)).toBe('-v');
  });
});

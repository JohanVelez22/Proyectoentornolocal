import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { argumentosCsc, fuenteLanzador } from '../src/crearScripts/ejecutable';

/**
 * El lanzador .exe de «Crear scripts», compilado de verdad con el csc.exe de Windows. Solo corre
 * donde hay csc. Comprueba que un argumento no puede colar órdenes en cmd.exe (la familia de
 * BatBadBut, CVE-2024-24576): cmd no sigue las reglas de comillas de CommandLineToArgvW, así que
 * con .bat/.cmd se rechaza cualquier argumento con metacaracteres de cmd.
 */
const CSC = path.join(
  process.env['SystemRoot'] ?? 'C:\\Windows',
  'Microsoft.NET',
  'Framework64',
  'v4.0.30319',
  'csc.exe',
);
const hayCsc = process.platform === 'win32' && existsSync(CSC);

const dir = hayCsc ? mkdtempSync(path.join(os.tmpdir(), 'wolf-lanzador-')) : '';
afterAll(() => {
  if (dir) rmSync(dir, { recursive: true, force: true });
});

/** Compila un lanzador cuyo script escribe en `dir`, no en %LOCALAPPDATA%. */
function compilar(tipo: 'bat' | 'ps1', script: string, carpeta = `local-${tipo}`): string {
  const local = path.join(dir, carpeta);
  const fuente = fuenteLanzador({ tipo, nombre: `prueba-${tipo}`, consola: true }).replace(
    'Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData)',
    `@"${local}"`,
  );
  const f = path.join(dir, `${tipo}.cs`);
  const s = path.join(dir, `${tipo}.script`);
  const exe = path.join(dir, `${tipo}-${carpeta.replace(/[^A-Za-z0-9-]/g, '_')}.exe`);
  writeFileSync(f, fuente);
  writeFileSync(s, script);
  const r = spawnSync(CSC, argumentosCsc({ fuente: f, script: s, salida: exe, consola: true }), {
    cwd: dir,
    encoding: 'utf8',
  });
  expect(r.status, r.stdout).toBe(0);
  return exe;
}

describe.skipIf(!hayCsc)('lanzador .exe real (csc.exe)', () => {
  it('.bat: un argumento con & no ejecuta otra orden y el lanzador lo rechaza', () => {
    const exe = compilar('bat', '@echo off\r\necho ARG=[%~1]\r\nexit /b 0\r\n');
    const trabajo = mkdtempSync(path.join(dir, 'cwd-'));
    for (const malo of [
      'x&echo.>marca.txt',
      'a|echo.>marca.txt',
      'x"&echo.>marca.txt&"',
      'x&echo PWN>marca.txt',
    ]) {
      const r = spawnSync(exe, [malo], { cwd: trabajo, encoding: 'utf8', windowsHide: true });
      expect(readdirSync(trabajo)).not.toContain('marca.txt');
      expect(r.status).not.toBe(0);
    }
    const r = spawnSync(exe, ['%PATH%'], { cwd: trabajo, encoding: 'utf8', windowsHide: true });
    expect(r.status).not.toBe(0);
    expect(r.stdout).not.toContain(';');
  });

  it('.bat: un argumento normal con espacios sigue llegando entero', () => {
    const exe = compilar('bat', '@echo off\r\necho ARG=[%~1]\r\nexit /b 7\r\n');
    const r = spawnSync(exe, ['hola mundo'], { encoding: 'utf8', windowsHide: true });
    expect(r.status).toBe(7);
    expect(r.stdout).toContain('ARG=[hola mundo]');
  });

  it('.ps1: los argumentos van como argv y & llega como texto', () => {
    const exe = compilar('ps1', 'Write-Output ("ARG=[" + $args[0] + "]")\r\nexit 5\r\n');
    const trabajo = mkdtempSync(path.join(dir, 'cwd-ps-'));
    const r = spawnSync(exe, ['x&echo PWN>marca.txt'], {
      cwd: trabajo,
      encoding: 'utf8',
      windowsHide: true,
    });
    expect(r.status).toBe(5);
    expect(r.stdout).toContain('ARG=[x&echo PWN>marca.txt]');
    expect(readdirSync(trabajo)).not.toContain('marca.txt');
  });

  // La carpeta del script cuelga de %LOCALAPPDATA%: una cuenta «Juan (casa)» u otra con & ! %
  // en el nombre debe funcionar igual, sin abrir la puerta a colar órdenes.
  it.each(['Juan (casa) !', 'Ana & Co', 'Pepe^2 (x)'])(
    '.bat en una carpeta de usuario «%s»',
    (carpeta) => {
      const exe = compilar('bat', '@echo off\r\necho ARG=[%~1]\r\nexit /b 7\r\n', carpeta);
      const r = spawnSync(exe, ['hola mundo'], { encoding: 'utf8', windowsHide: true });
      expect(r.stderr).toBe('');
      expect(r.status).toBe(7);
      expect(r.stdout).toContain('ARG=[hola mundo]');
    },
  );

  it('.bat en una carpeta con %: usa la ruta corta o se niega, nunca expande', () => {
    const exe = compilar('bat', '@echo off\r\necho ARG=[%~1]\r\nexit /b 7\r\n', 'por%PATH%cien');
    const r = spawnSync(exe, ['hola'], { encoding: 'utf8', windowsHide: true });
    expect([7, 87]).toContain(r.status);
    if (r.status === 7) expect(r.stdout).toContain('ARG=[hola]');
  });
});

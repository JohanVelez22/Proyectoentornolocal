import { describe, expect, it } from 'vitest';
import { PlataformaWindows } from '../src/plataforma/win';

// G1 (i): un programa recién instalado (Claude Code, npm, winget) añade su carpeta al PATH del
// USUARIO en el registro; el proceso conserva el PATH con el que arrancó. Todo con dobles.
describe('buscarEjecutable: PATH del usuario en el registro', () => {
  it('encuentra un programa cuya carpeta solo está en el PATH del registro', async () => {
    const valor = 'C:\\Users\\Ana\\.local\\bin;%APPDATA%\\npm';
    const salida = `OK ExpandString ${Buffer.from(valor, 'utf16le').toString('base64')}`;
    const p = new PlataformaWindows(
      async () => ({ codigo: 0, stdout: salida, stderr: '' }),
      () => true,
      {
        entorno: { Path: 'C:\\Windows', APPDATA: 'C:\\Users\\Ana\\AppData\\Roaming' },
        gitRegistro: true,
        existeRuta: (r: string) => r === 'C:\\Users\\Ana\\AppData\\Roaming\\npm\\claude.exe',
      },
    );
    expect(await p.buscarEjecutable('claude')).toBe(
      'C:\\Users\\Ana\\AppData\\Roaming\\npm\\claude.exe',
    );
  });

  it('sin gitRegistro (pruebas) no lee el registro', async () => {
    let llamadas = 0;
    const p = new PlataformaWindows(
      async () => {
        llamadas++;
        return { codigo: 0, stdout: '', stderr: '' };
      },
      () => true,
      {
        entorno: { Path: 'C:\\Windows' },
        existeRuta: () => false,
      },
    );
    expect(await p.buscarEjecutable('claude')).toBeNull();
    expect(llamadas).toBe(0);
  });

  it('si la lectura del registro falla, no inventa nada', async () => {
    const p = new PlataformaWindows(
      async () => ({ codigo: 1, stdout: '', stderr: 'x' }),
      () => true,
      {
        entorno: { Path: 'C:\\Windows' },
        gitRegistro: true,
        existeRuta: () => false,
      },
    );
    expect(await p.buscarEjecutable('claude')).toBeNull();
  });
});

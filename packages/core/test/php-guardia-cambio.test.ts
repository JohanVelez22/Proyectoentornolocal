import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { GuardiaCambioPhp } from '../src/php/guardiaCambio';
import { IniPhp } from '../src/php/ini';
import { Rutas } from '../src/rutas';
import { montar, type Montaje } from './php-parche-util';
import { carpetaTemporal } from './temporales';
import { rm } from 'node:fs/promises';

const fuente = (...p: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', ...p), 'utf8');

describe('GuardiaCambioPhp', () => {
  it('durante marca la versión, deja pasar lo suyo y se libera siempre', async () => {
    const g = new GuardiaCambioPhp();
    expect(() => g.exigir('8.3')).not.toThrow();
    let dentro = false;
    let fuera = '';
    await g.durante('8.3', async () => {
      dentro = g.estaEnCambio('8.3');
      g.exigir('8.3'); // lo que hace el propio actualizador pasa
      await Promise.resolve();
      // Una operación ajena que arrancó por su cuenta (otro contexto) no pasaría: se comprueba fuera.
      fuera = 'ok';
    });
    expect(dentro).toBe(true);
    expect(fuera).toBe('ok');
    expect(g.estaEnCambio('8.3')).toBe(false);
    await expect(
      g.durante('8.3', async () => {
        throw new Error('x');
      }),
    ).rejects.toThrow('x');
    expect(g.estaEnCambio('8.3')).toBe(false);
  });

  it('desde fuera del cambio se falla rápido con el error del catálogo; otra versión no se ve afectada', async () => {
    const g = new GuardiaCambioPhp();
    let soltar: () => void = () => undefined;
    const puerta = new Promise<void>((r) => (soltar = r));
    const en = g.durante('8.3', () => puerta);
    expect(() => g.exigir('8.3')).toThrowError(
      expect.objectContaining({ codigo: 'php.parche_rama_en_cambio', datos: { rama: '8.3' } }),
    );
    expect(() => g.exigir('8.4')).not.toThrow();
    soltar();
    await en;
    expect(() => g.exigir('8.3')).not.toThrow();
  });
});

const montajes: Montaje[] = [];
afterEach(async () => {
  for (const m of montajes.splice(0))
    await rm(m.base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

describe('el actualizador marca la versión mientras cambia', () => {
  it('encender, apagar o escribir esa versión desde fuera falla durante el cambio; lo suyo pasa', async () => {
    const guardia = new GuardiaCambioPhp();
    let soltar: () => void = () => undefined;
    const puerta = new Promise<void>((r) => (soltar = r));
    const dentro: boolean[] = [];
    const m = await montar({
      extra: {
        guardia,
        detenerRama: async () => {
          // El propio actualizador detiene la versión: pasa la guardia.
          guardia.exigir('8.3');
          dentro.push(true);
          await puerta;
        },
      },
    });
    montajes.push(m);
    m.estado.enUso = true;
    await m.actual.preparar('8.3');
    const c = m.actual.cambiar('8.3', { confirmado: true });
    await new Promise((r) => setTimeout(r, 30));
    expect(() => guardia.exigir('8.3')).toThrowError(
      expect.objectContaining({ codigo: 'php.parche_rama_en_cambio' }),
    );
    soltar();
    await c;
    expect(dentro).toEqual([true]);
    expect(() => guardia.exigir('8.3')).not.toThrow();
  });
});

describe('quién respeta la marca', () => {
  it('IniPhp.guardar y restaurar fallan antes de tocar nada', async () => {
    const rutas = new Rutas(await carpetaTemporal('pel-guardia-'));
    const ini = rutas.phpIni('8.4');
    mkdirSync(path.dirname(ini), { recursive: true });
    writeFileSync(ini, 'memory_limit=128M');
    const g = new GuardiaCambioPhp();
    let soltar: () => void = () => undefined;
    const en = g.durante('8.4', () => new Promise<void>((r) => (soltar = r)));
    let probado = false;
    const p = new IniPhp({
      rutas,
      exec: async () => {
        probado = true;
        return { codigo: 0, stdout: 'PHP 8.4.1', stderr: '' };
      },
      phpCli: () => 'php',
      ramasInstaladas: async () => ['8.4'],
      asegurarIni: async (r) => rutas.phpIni(r),
      encendida: () => false,
      reiniciar: async () => undefined,
      sano: async () => true,
      guardia: g,
    });
    await expect(p.guardar('8.4', 'memory_limit=1G')).rejects.toMatchObject({
      codigo: 'php.parche_rama_en_cambio',
    });
    await expect(p.restaurar('8.4', 'php.ini-x.txt')).rejects.toMatchObject({
      codigo: 'php.parche_rama_en_cambio',
    });
    expect(probado).toBe(false);
    expect(readFileSync(ini, 'utf8')).toBe('memory_limit=128M');
    soltar();
    await en;
  });

  it('Servicios (encender y apagar una versión), ExtensionesPhp (activar e instalar) y el núcleo usan la guardia', () => {
    const servicios = fuente('servicios', 'servicios.ts');
    expect(servicios).toMatch(
      /private async iniciarRama\(rama: string\)[^{]*\{\s*this\.d\.guardiaPhp\?\.exigir\(rama\)/,
    );
    expect(servicios).toMatch(
      /private async detenerRama\(rama: string\)[^{]*\{\s*this\.d\.guardiaPhp\?\.exigir\(rama\)/,
    );
    // Apagar todo (cierre de la app, bandeja) no se queda atascado por una versión en cambio.
    expect(servicios).toContain('guardiaPhp?.estaEnCambio(v)');
    const ext = fuente('php', 'extensiones.ts');
    for (const metodo of ['activar', 'instalar', 'instalarArchivo']) {
      const i = ext.indexOf(`async ${metodo}(`);
      expect(i, metodo).toBeGreaterThan(-1);
      expect(ext.slice(i, i + 400), metodo).toContain('this.d.guardia?.exigir(rama)');
    }
    const nucleo = fuente('nucleo.ts');
    expect(nucleo).toContain('const guardiaPhp = new GuardiaCambioPhp()');
    expect(nucleo).toMatch(/guardiaPhp,/);
  });
});

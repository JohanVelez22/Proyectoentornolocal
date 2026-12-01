import { existsSync } from 'node:fs';
import { readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  API,
  fotoDe,
  INI,
  montar,
  rutaSonda,
  versionCatalogo,
  type Montaje,
} from './php-parche-util';

const montajes: Montaje[] = [];
afterEach(async () => {
  for (const m of montajes.splice(0))
    await rm(m.base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});
async function nuevo(o: Parameters<typeof montar>[0] = {}): Promise<Montaje> {
  const m = await montar(o);
  montajes.push(m);
  return m;
}
/** Montaje con el parche ya preparado al lado. */
async function preparado(o: Parameters<typeof montar>[0] = {}): Promise<Montaje> {
  const m = await nuevo(o);
  await m.actual.preparar('8.3');
  m.llamadas.length = 0;
  m.instalar.mockClear();
  m.probarPhp.mockClear();
  return m;
}
const bin = (m: Montaje): string => m.rutas.bin('php', '8.3');
const estadoJson = (m: Montaje): string =>
  path.join(path.dirname(m.rutas.phpIni('8.3')), 'parche.json');
const m0: { m: Montaje } = { m: undefined as unknown as Montaje };
const errno = (code: string): Error => Object.assign(new Error(code), { code });

describe('ActualizadorPhp.cambiar', () => {
  it('sin confirmado === true no toca nada ni detiene procesos', async () => {
    const m = await preparado();
    m.estado.enUso = true;
    const antesBin = await fotoDe(bin(m));
    const antesParches = await fotoDe(m.rutas.parchesPhp('8.3'));
    for (const confirmado of [false, undefined, 'true', 1, null, {}]) {
      await expect(
        m.actual.cambiar('8.3', { confirmado: confirmado as unknown as boolean }),
      ).rejects.toMatchObject({ codigo: 'php.parche_sin_confirmar' });
      await expect(
        m.actual.volver('8.3', { confirmado: confirmado as unknown as boolean }),
      ).rejects.toMatchObject({ codigo: 'php.parche_sin_confirmar' });
    }
    await expect(
      m.actual.cambiar('8.3', undefined as unknown as { confirmado: boolean }),
    ).rejects.toMatchObject({ codigo: 'php.parche_sin_confirmar' });
    expect(m.llamadas).toEqual([]);
    expect(await fotoDe(bin(m))).toEqual(antesBin);
    expect(await fotoDe(m.rutas.parchesPhp('8.3'))).toEqual(antesParches);
  });

  it('intercambia las carpetas y deja la anterior para volver', async () => {
    const m = await preparado();
    const iniAntes = await readFile(m.rutas.phpIni('8.3'));
    const marcasAntes = await fotoDe(path.dirname(m.rutas.phpIni('8.3')));
    const r = await m.actual.cambiar('8.3', { confirmado: true });
    expect(r).toMatchObject({
      rama: '8.3',
      anterior: '8.3.14',
      nueva: '8.3.20',
      reiniciado: false,
      borrada: null,
    });
    expect(await readFile(path.join(bin(m), '.pel-version'), 'utf8')).toBe('8.3.20');
    expect(await readFile(path.join(bin(m), 'php-cgi.exe'), 'utf8')).toBe('NUEVO-8.3.20');
    expect(await readFile(path.join(bin(m), 'ext', 'php_xdebug.dll'), 'utf8')).toBe(`xdebug${API}`);
    const guardada = m.rutas.parchePhp('8.3', '8.3.14');
    expect(await readFile(path.join(guardada, 'php-cgi.exe'), 'utf8')).toBe('ACTUAL');
    expect(JSON.parse(await readFile(estadoJson(m), 'utf8'))).toMatchObject({
      anterior: '8.3.14',
      nueva: '8.3.20',
    });
    expect(Buffer.compare(await readFile(m.rutas.phpIni('8.3')), INI)).toBe(0);
    expect(Buffer.compare(await readFile(m.rutas.phpIni('8.3')), iniAntes)).toBe(0);
    const despues = await fotoDe(path.dirname(m.rutas.phpIni('8.3')));
    for (const [k, v] of Object.entries(marcasAntes)) expect(despues[k]).toBe(v);
    expect(existsSync(m.rutas.parchePhp('8.3', '8.3.20'))).toBe(false);
    const p = await m.actual.plan('8.3');
    expect(p).toMatchObject({ actual: '8.3.20', anteriorGuardado: '8.3.14' });
  });

  it('sin parche preparado lanza php.parche_no_preparado', async () => {
    const m = await nuevo();
    await expect(m.actual.cambiar('8.3', { confirmado: true })).rejects.toMatchObject({
      codigo: 'php.parche_no_preparado',
    });
    expect(m.detenerRama).not.toHaveBeenCalled();
  });

  it('con PHP en uso: instantánea, detiene, cambia, comprueba y vuelve a arrancar', async () => {
    const m = await preparado();
    m.estado.enUso = true;
    const r = await m.actual.cambiar('8.3', { confirmado: true });
    expect(m.llamadas).toEqual(['instantanea', 'detenerRama', 'probarPhp', 'arrancarRama']);
    expect(r.reiniciado).toBe(true);
  });

  it('un php vivo (de un proyecto, no del servicio) aborta con php.parche_en_uso sin tocar nada', async () => {
    const m = await preparado();
    m.estado.vivos = [4242];
    const antesBin = await fotoDe(bin(m));
    const antesParches = await fotoDe(m.rutas.parchesPhp('8.3'));
    await expect(m.actual.cambiar('8.3', { confirmado: true })).rejects.toMatchObject({
      codigo: 'php.parche_en_uso',
    });
    expect(m.probarPhp).not.toHaveBeenCalled();
    expect(m.arrancarRama).not.toHaveBeenCalled();
    expect(await fotoDe(bin(m))).toEqual(antesBin);
    expect(await fotoDe(m.rutas.parchesPhp('8.3'))).toEqual(antesParches);
    expect(existsSync(estadoJson(m))).toBe(false);
  });

  it('si el servicio estaba encendido y queda un php vivo, se vuelve a encender lo que se detuvo', async () => {
    const m = await preparado();
    m.estado.enUso = true;
    m.estado.vivos = [4242];
    await expect(m.actual.cambiar('8.3', { confirmado: true })).rejects.toMatchObject({
      codigo: 'php.parche_en_uso',
    });
    expect(m.llamadas).toEqual(['instantanea', 'detenerRama', 'arrancarRama']);
  });

  describe('rollback con un fallo inyectado en cada paso del intercambio', () => {
    interface Caso {
      nombre: string;
      codigo: string;
    }
    const casos: Caso[] = [
      {
        nombre: 'detener la rama falla',
        codigo: 'php.parche_revertido',
      },
      {
        nombre: 'el primer renombrado falla (archivo bloqueado)',
        codigo: 'php.parche_revertido',
      },
      {
        nombre: 'el segundo renombrado falla (antivirus)',
        codigo: 'php.parche_revertido',
      },
      { nombre: 'PHP nuevo no arranca', codigo: 'php.parche_no_arranca' },
      {
        nombre: 'PHP nuevo informa otra versión',
        codigo: 'php.parche_no_arranca',
      },
      {
        nombre: 'volver a encender la rama falla',
        codigo: 'php.parche_revertido',
      },
      {
        nombre: 'escribir el estado falla (sin espacio)',
        codigo: 'php.parche_revertido',
      },
    ];
    for (const [i, caso] of casos.entries()) {
      it(caso.nombre, async () => {
        let llamadasRename = 0;
        const m = await preparado({
          extra: {
            renombrar: async (de, a) => {
              llamadasRename += 1;
              const n = llamadasRename;
              // Las llamadas 1 y 2 son la prueba en seco (bin → sonda → bin).
              if (i === 1 && n === 3) throw errno('EIO');
              if (i === 2 && n === 4) throw errno('ENOSPC');
              await rename(de, a);
            },
            escribirEstado: async () => {
              if (i === 6) throw errno('ENOSPC');
            },
          },
        });
        m.estado.enUso = true;
        if (i === 0) m.detenerRama.mockRejectedValueOnce(new Error('no responde'));
        if (i === 3) m.probarPhp.mockRejectedValueOnce(new Error('Unable to load dynamic library'));
        if (i === 4) m.probarPhp.mockResolvedValueOnce('8.3.14');
        if (i === 5) m.arrancarRama.mockRejectedValueOnce(new Error('no arranca'));
        const antesBin = await fotoDe(bin(m));
        const antesParches = await fotoDe(m.rutas.parchesPhp('8.3'));
        await expect(m.actual.cambiar('8.3', { confirmado: true })).rejects.toMatchObject({
          codigo: caso.codigo,
        });
        // La rama original queda exactamente como estaba y el parche sigue preparado.
        expect(await fotoDe(bin(m))).toEqual(antesBin);
        expect(await fotoDe(m.rutas.parchesPhp('8.3'))).toEqual(antesParches);
        expect(existsSync(estadoJson(m))).toBe(false);
        expect(Buffer.compare(await readFile(m.rutas.phpIni('8.3')), INI)).toBe(0);
        // Lo que estaba encendido se vuelve a encender.
        expect(m.llamadas.at(-1)).toBe('arrancarRama');
      });
    }
  });

  it('un bloqueo pasajero (antivirus) en el segundo renombrado se reintenta y el cambio termina', async () => {
    let fallos = 0;
    const m = await preparado({
      extra: {
        renombrar: async (de, a) => {
          if (de.includes('8.3.20') && fallos < 3) {
            fallos += 1;
            throw errno('EBUSY');
          }
          await rename(de, a);
        },
      },
    });
    const r = await m.actual.cambiar('8.3', { confirmado: true });
    expect(fallos).toBe(3);
    expect(r.nueva).toBe('8.3.20');
    expect(await readFile(path.join(bin(m), '.pel-version'), 'utf8')).toBe('8.3.20');
  });

  it('si el renombrado sigue bloqueado: restaura y lo dice con el catálogo', async () => {
    const m = await preparado({
      extra: {
        renombrar: async (de, a) => {
          // Solo la carpeta nueva se resiste; la restauración de la anterior pasa.
          if (de.includes('8.3.20')) throw errno('EBUSY');
          await rename(de, a);
        },
      },
    });
    m.estado.enUso = true;
    const antesBin = await fotoDe(bin(m));
    await expect(m.actual.cambiar('8.3', { confirmado: true })).rejects.toMatchObject({
      codigo: 'php.parche_revertido',
    });
    expect(await fotoDe(bin(m))).toEqual(antesBin);
    expect(m.llamadas.at(-1)).toBe('arrancarRama');
  });

  it('si ni la restauración se puede completar: php.parche_no_revertido', async () => {
    const m = await preparado({
      extra: {
        renombrar: async (de, a) => {
          // El segundo renombrado falla y la restauración de la anterior también.
          if (de.includes('8.3.20') || de.includes('8.3.14')) throw errno('EIO');
          await rename(de, a);
        },
      },
    });
    m.llamadas.length = 0;
    await expect(m.actual.cambiar('8.3', { confirmado: true })).rejects.toMatchObject({
      codigo: 'php.parche_no_revertido',
    });
  });

  it('dos cambiar a la vez: el cerrojo los serializa', async () => {
    const m = await preparado();
    const res = await Promise.allSettled([
      m.actual.cambiar('8.3', { confirmado: true }),
      m.actual.cambiar('8.3', { confirmado: true }),
    ]);
    expect(res.map((r) => r.status).sort()).toEqual(['fulfilled', 'rejected']);
    const rechazo = res.find((r) => r.status === 'rejected') as PromiseRejectedResult;
    expect(rechazo.reason).toMatchObject({ codigo: 'php.parche_no_preparado' });
    expect(await readFile(path.join(bin(m), '.pel-version'), 'utf8')).toBe('8.3.20');
  });
});

describe('ActualizadorPhp.volver', () => {
  it('intercambia otra vez y exige confirmado === true', async () => {
    const m = await preparado();
    await m.actual.cambiar('8.3', { confirmado: true });
    const r = await m.actual.volver('8.3', { confirmado: true });
    expect(r).toMatchObject({ anterior: '8.3.20', nueva: '8.3.14' });
    expect(await readFile(path.join(bin(m), '.pel-version'), 'utf8')).toBe('8.3.14');
    expect(await readFile(path.join(bin(m), 'php-cgi.exe'), 'utf8')).toBe('ACTUAL');
    // La 8.3.20 queda guardada, lista para volver a cambiar sin descargar.
    expect(
      await readFile(path.join(m.rutas.parchePhp('8.3', '8.3.20'), '.pel-version'), 'utf8'),
    ).toBe('8.3.20');
    const p = await m.actual.plan('8.3');
    expect(p).toMatchObject({ actual: '8.3.14', nueva: '8.3.20', preparado: true });
    expect(p.anteriorGuardado).toBeNull();
    const otra = await m.actual.cambiar('8.3', { confirmado: true });
    expect(otra.nueva).toBe('8.3.20');
  });

  it('volver sin anterior guardado lanza php.parche_sin_anterior', async () => {
    const m = await preparado();
    await expect(m.actual.volver('8.3', { confirmado: true })).rejects.toMatchObject({
      codigo: 'php.parche_sin_anterior',
    });
    expect(m.detenerRama).not.toHaveBeenCalled();
  });

  it('volver con un fallo en medio también deshace todo', async () => {
    const m = await preparado();
    await m.actual.cambiar('8.3', { confirmado: true });
    m.estado.enUso = true;
    m.probarPhp.mockRejectedValueOnce(new Error('no arranca'));
    const antesBin = await fotoDe(bin(m));
    const antesParches = await fotoDe(m.rutas.parchesPhp('8.3'));
    await expect(m.actual.volver('8.3', { confirmado: true })).rejects.toMatchObject({
      codigo: 'php.parche_no_arranca',
    });
    expect(await fotoDe(bin(m))).toEqual(antesBin);
    expect(await fotoDe(m.rutas.parchesPhp('8.3'))).toEqual(antesParches);
  });
});

describe('una sola versión anterior por rama', () => {
  it('al cambiar otra vez se borra la más antigua y el plan lo avisa antes', async () => {
    const m = await preparado();
    await m.actual.cambiar('8.3', { confirmado: true }); // 8.3.14 guardada
    m.estado.versiones = [versionCatalogo('8.3.25')];
    await m.actual.preparar('8.3');
    const p = await m.actual.plan('8.3');
    expect(p).toMatchObject({
      actual: '8.3.20',
      nueva: '8.3.25',
      preparado: true,
      anteriorGuardado: '8.3.14',
      anteriorSeBorrara: '8.3.14',
    });
    const r = await m.actual.cambiar('8.3', { confirmado: true });
    expect(r.borrada).toBe('8.3.14');
    expect((await readdir(m.rutas.parchesPhp('8.3'))).sort()).toEqual(['8.3.20']);
    expect(JSON.parse(await readFile(estadoJson(m), 'utf8')).anterior).toBe('8.3.20');
  });

  it('si el cambio falla no se borra nada', async () => {
    const m = await preparado();
    await m.actual.cambiar('8.3', { confirmado: true });
    m.estado.versiones = [versionCatalogo('8.3.25')];
    await m.actual.preparar('8.3');
    m.probarPhp.mockRejectedValueOnce(new Error('x'));
    await expect(m.actual.cambiar('8.3', { confirmado: true })).rejects.toBeTruthy();
    expect((await readdir(m.rutas.parchesPhp('8.3'))).sort()).toEqual(['8.3.14', '8.3.25']);
  });
});

describe('M3 y M4: bloqueos que impiden cambiar', () => {
  it('la prueba en seco (bin → sonda → bin) detecta un bloqueo y aborta con php.parche_en_uso sin tocar nada', async () => {
    const llamadas: string[] = [];
    const m = await preparado({
      extra: {
        renombrar: async (de, a) => {
          llamadas.push(`${path.basename(de)}→${path.basename(a)}`);
          if (a.includes('.probe-')) throw errno('EPERM'); // un proceso (elevado, de otro usuario) la tiene abierta
          await rename(de, a);
        },
      },
    });
    m.estado.enUso = true;
    const antesBin = await fotoDe(bin(m));
    const antesParches = await fotoDe(m.rutas.parchesPhp('8.3'));
    await expect(m.actual.cambiar('8.3', { confirmado: true })).rejects.toMatchObject({
      codigo: 'php.parche_en_uso',
    });
    expect(llamadas).toEqual(['8.3→.probe-8.3']);
    expect(await fotoDe(bin(m))).toEqual(antesBin);
    expect(await fotoDe(m.rutas.parchesPhp('8.3'))).toEqual(antesParches);
    expect(existsSync(rutaSonda(m.rutas, '8.3'))).toBe(false);
    expect(m.llamadas.at(-1)).toBe('arrancarRama');
    expect(existsSync(estadoJson(m))).toBe(false);
  });

  it('si la prueba en seco no puede devolver la carpeta, lo dice (php.parche_no_revertido) y deja el diario', async () => {
    const m = await preparado({
      extra: {
        renombrar: async (de, a) => {
          if (de.includes('.probe-')) throw errno('EIO');
          await rename(de, a);
        },
      },
    });
    await expect(m.actual.cambiar('8.3', { confirmado: true })).rejects.toMatchObject({
      codigo: 'php.parche_no_revertido',
    });
    expect(existsSync(rutaSonda(m.rutas, '8.3'))).toBe(true);
    const e = JSON.parse(await readFile(estadoJson(m), 'utf8'));
    expect(e.enCurso.paso).toBe('preparado');
  });

  it('un EPERM/EBUSY persistente en el primer renombrado → php.parche_en_uso, con pocos reintentos', async () => {
    let intentos = 0;
    const m = await preparado({
      extra: {
        intentosRenombrar: 150,
        renombrar: async (de, a) => {
          if (a.includes('.probe-') || de.includes('.probe-')) return rename(de, a);
          if (de === bin(m0.m)) {
            intentos += 1;
            throw errno('EBUSY');
          }
          await rename(de, a);
        },
      },
    });
    m0.m = m;
    await expect(m.actual.cambiar('8.3', { confirmado: true })).rejects.toMatchObject({
      codigo: 'php.parche_en_uso',
    });
    expect(intentos).toBeLessThanOrEqual(6);
    expect(intentos).toBeGreaterThan(1);
    expect(await readFile(path.join(bin(m), 'php-cgi.exe'), 'utf8')).toBe('ACTUAL');
  });
});

describe('B1: errores propios del catálogo', () => {
  it('no poder leer los procesos → php.parche_procesos_ilegibles y se rearranca lo detenido', async () => {
    const m = await preparado();
    m.estado.enUso = true;
    m.procesosVivos.mockRejectedValueOnce(new Error('memoria.no_disponible'));
    await expect(m.actual.cambiar('8.3', { confirmado: true })).rejects.toMatchObject({
      codigo: 'php.parche_procesos_ilegibles',
    });
    expect(m.llamadas.at(-1)).toBe('arrancarRama');
    expect(await readFile(path.join(bin(m), 'php-cgi.exe'), 'utf8')).toBe('ACTUAL');
  });

  it('una marca de versión que no es una versión → php.parche_destino_invalido (no un Error plano)', async () => {
    const m = await preparado();
    await writeFile(path.join(bin(m), '.pel-version'), '8.3/../x');
    await expect(m.actual.cambiar('8.3', { confirmado: true })).rejects.toMatchObject({
      codigo: 'php.parche_destino_invalido',
    });
  });
});

describe('B5: el parche preparado se reverifica antes de renombrar', () => {
  it('si el ejecutable cambió después de prepararlo, no se cambia y hay que prepararlo otra vez', async () => {
    const m = await preparado();
    const nuevo = m.rutas.parchePhp('8.3', '8.3.20');
    await writeFile(path.join(nuevo, 'php-cgi.exe'), 'ALTERADO');
    await expect(m.actual.cambiar('8.3', { confirmado: true })).rejects.toMatchObject({
      codigo: 'php.parche_no_preparado',
    });
    expect(await readFile(path.join(bin(m), 'php-cgi.exe'), 'utf8')).toBe('ACTUAL');
    expect(m.detenerRama).not.toHaveBeenCalled();
    expect(existsSync(nuevo)).toBe(false);
  });

  it('un parche sin su huella guardada tampoco se usa', async () => {
    const m = await preparado();
    await rm(path.join(m.rutas.parchePhp('8.3', '8.3.20'), '.pel-exe-sha256'));
    await expect(m.actual.cambiar('8.3', { confirmado: true })).rejects.toMatchObject({
      codigo: 'php.parche_no_preparado',
    });
  });
});

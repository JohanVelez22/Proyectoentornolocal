import { ErrorWolf } from '@pel/core';
import { describe, expect, it } from 'vitest';
import {
  ServicioActualizador,
  esVersionNueva,
  type ConfigActualizaciones,
  type EstadoActualizador,
  type MotorActualizacion,
} from '../src/main/actualizador';

interface Rastro {
  llamadas: string[];
  guardado: ConfigActualizaciones;
  estados: EstadoActualizador[];
}

function armar(
  o: {
    actual?: string;
    publicada?: { version: string; notas: string | null } | null;
    empaquetada?: boolean;
    omitida?: string | null;
    respaldoFalla?: boolean;
    motorFalla?: Error;
    descargaFalla?: Error;
    sinClave?: boolean;
    rechazaInstalar?: boolean;
  } = {},
) {
  const r: Rastro = {
    llamadas: [],
    guardado: {
      buscarAlAbrir: true,
      omitida: o.omitida ?? null,
      ultimaComprobacion: null,
    },
    estados: [],
  };
  let consultas = 0;
  const motor: MotorActualizacion = {
    comprobar: async () => {
      consultas++;
      r.llamadas.push('comprobar');
      await Promise.resolve();
      if (o.motorFalla) throw o.motorFalla;
      return o.publicada === undefined ? { version: '0.2.0', notas: 'Novedades' } : o.publicada;
    },
    descargar: async (progreso) => {
      r.llamadas.push('descargar');
      progreso(40);
      if (o.descargaFalla) throw o.descargaFalla;
      progreso(100);
    },
    instalar: () => {
      r.llamadas.push('instalar');
    },
  };
  const servicio = new ServicioActualizador({
    motor,
    versionActual: () => o.actual ?? '0.1.0',
    empaquetada: o.empaquetada ?? true,
    claveConfigurada: !o.sinClave,
    confirmarInstalacion: async (version) => {
      r.llamadas.push(`confirmar:${version}`);
      return !o.rechazaInstalar;
    },
    leer: async () => ({ ...r.guardado }),
    guardar: async (c) => {
      r.guardado = { ...r.guardado, ...c };
    },
    respaldoPrevio: async () => {
      r.llamadas.push('respaldo');
      if (o.respaldoFalla) throw new Error('disco lleno');
      return 'respaldos/actualizacion/x.wolfperfil';
    },
    emitir: (e) => r.estados.push(e),
    ahora: () => new Date('2026-11-29T10:00:00Z'),
  });
  return { servicio, r, consultas: () => consultas };
}

describe('esVersionNueva', () => {
  it('solo versiones x.y.z estrictamente mayores', () => {
    expect(esVersionNueva('0.1.0', '0.2.0')).toBe(true);
    expect(esVersionNueva('0.1.0', '0.1.1')).toBe(true);
    expect(esVersionNueva('0.9.0', '0.10.0')).toBe(true);
    expect(esVersionNueva('0.1.0', '0.1.0')).toBe(false);
    expect(esVersionNueva('0.2.0', '0.1.9')).toBe(false);
  });
  it('rechaza prerelease, metadatos y textos que no son versión', () => {
    for (const v of [
      '0.2.0-beta.1',
      '0.2.0+x',
      'v0.2.0',
      '',
      '0.2',
      'latest',
      '1.0.0.0',
      '9'.repeat(30),
    ]) {
      expect(esVersionNueva('0.1.0', v), v).toBe(false);
    }
  });
});

describe('ServicioActualizador: comprobar', () => {
  it('sin empaquetar (desarrollo) no consulta nada', async () => {
    const { servicio, consultas } = armar({ empaquetada: false });
    const e = await servicio.comprobar({ manual: true });
    expect(e.fase).toBe('inactivo');
    expect(consultas()).toBe(0);
  });

  it('hay una versión nueva: pasa a disponible con sus notas y guarda la fecha', async () => {
    const { servicio, r } = armar();
    const e = await servicio.comprobar();
    expect(e).toMatchObject({
      fase: 'disponible',
      actual: '0.1.0',
      nueva: '0.2.0',
      notas: 'Novedades',
    });
    expect(r.guardado.ultimaComprobacion).toBe('2026-11-29T10:00:00.000Z');
  });

  it('igual, menor o no semver: no se ofrece', async () => {
    for (const v of ['0.1.0', '0.0.9', '0.2.0-rc.1', 'otra cosa']) {
      const { servicio } = armar({ publicada: { version: v, notas: null } });
      expect((await servicio.comprobar({ manual: true })).fase, v).toBe('inactivo');
    }
    const { servicio } = armar({ publicada: null });
    expect((await servicio.comprobar()).fase).toBe('inactivo');
  });

  it('la versión omitida no se ofrece sola, pero sí en una comprobación manual', async () => {
    const auto = armar({ omitida: '0.2.0' });
    expect((await auto.servicio.comprobar()).fase).toBe('inactivo');
    const manual = armar({ omitida: '0.2.0' });
    expect((await manual.servicio.comprobar({ manual: true })).fase).toBe('disponible');
  });

  it('omitir guarda solo esa versión: una más nueva vuelve a avisar', async () => {
    const a = armar();
    await a.servicio.comprobar();
    const e = await a.servicio.omitir('0.2.0');
    expect(e.fase).toBe('inactivo');
    expect(a.r.guardado.omitida).toBe('0.2.0');
    const b = armar({ omitida: '0.2.0', publicada: { version: '0.3.0', notas: null } });
    expect((await b.servicio.comprobar()).fase).toBe('disponible');
  });

  it('omitir con algo que no es una versión falla', async () => {
    const { servicio } = armar();
    await expect(servicio.omitir('x; rm')).rejects.toMatchObject({
      codigo: 'actualizador.version_invalida',
    });
  });

  it('dos comprobaciones seguidas comparten una sola consulta', async () => {
    const { servicio, consultas } = armar();
    await Promise.all([servicio.comprobar(), servicio.comprobar()]);
    expect(consultas()).toBe(1);
  });

  it('un fallo del motor queda como error con código del catálogo y sin secretos', async () => {
    const { servicio } = armar({
      motorFalla: new Error('401 ghp_abcdefghijklmnopqrstuvwxyz0123456789'),
    });
    const e = await servicio.comprobar({ manual: true });
    expect(e.fase).toBe('error');
    expect(e.error).toBe('actualizador.fallo');
    expect(JSON.stringify(e)).not.toContain('ghp_');
  });
});

describe('ServicioActualizador: descargar e instalar', () => {
  it('descargar sin una versión disponible falla y no llama al motor', async () => {
    const { servicio, r } = armar();
    await expect(servicio.descargar()).rejects.toMatchObject({
      codigo: 'actualizador.sin_actualizacion',
    });
    expect(r.llamadas).toEqual([]);
  });

  it('descargar informa el progreso y deja la actualización lista, sin instalar', async () => {
    const { servicio, r } = armar();
    await servicio.comprobar();
    const e = await servicio.descargar();
    expect(e.fase).toBe('lista');
    expect(r.estados.some((s) => s.fase === 'descargando' && s.progreso === 40)).toBe(true);
    expect(r.llamadas).not.toContain('instalar');
  });

  it('instalar exige confirmado === true y no toca nada sin él', async () => {
    const { servicio, r } = armar();
    await servicio.comprobar();
    await servicio.descargar();
    await expect(servicio.instalar(false as never)).rejects.toMatchObject({
      codigo: 'agentes.sin_confirmar',
    });
    expect(r.llamadas).not.toContain('respaldo');
    expect(r.llamadas).not.toContain('instalar');
  });

  it('instalar sin haber descargado falla', async () => {
    const { servicio, r } = armar();
    await servicio.comprobar();
    await expect(servicio.instalar(true)).rejects.toMatchObject({
      codigo: 'actualizador.sin_actualizacion',
    });
    expect(r.llamadas).not.toContain('instalar');
  });

  it('la confirmación nativa y el respaldo previo van antes de instalar, en ese orden', async () => {
    const { servicio, r } = armar();
    await servicio.comprobar();
    await servicio.descargar();
    await servicio.instalar(true);
    expect(r.llamadas.slice(-3)).toEqual(['confirmar:0.2.0', 'respaldo', 'instalar']);
  });

  it('si en el diálogo nativo se cancela, no se hace el respaldo ni se instala y sigue lista', async () => {
    const { servicio, r } = armar({ rechazaInstalar: true });
    await servicio.comprobar();
    await servicio.descargar();
    await servicio.instalar(true);
    expect(r.llamadas).not.toContain('respaldo');
    expect(r.llamadas).not.toContain('instalar');
    expect(servicio.estado().fase).toBe('lista');
  });

  it('si el respaldo falla no se instala y queda el error de respaldo', async () => {
    const { servicio, r } = armar({ respaldoFalla: true });
    await servicio.comprobar();
    await servicio.descargar();
    await expect(servicio.instalar(true)).rejects.toMatchObject({
      codigo: 'actualizador.respaldo',
    });
    expect(r.llamadas).not.toContain('instalar');
    expect(servicio.estado()).toMatchObject({ fase: 'error', error: 'actualizador.respaldo' });
  });

  it('un error de integridad en la descarga sale como actualizador.integridad', async () => {
    const { servicio } = armar({ descargaFalla: new Error('sha512 checksum mismatch') });
    await servicio.comprobar();
    await expect(servicio.descargar()).rejects.toMatchObject({ codigo: 'actualizador.integridad' });
    expect(servicio.estado()).toMatchObject({ fase: 'error', error: 'actualizador.integridad' });
  });
});

describe('ServicioActualizador: ajustes', () => {
  it('configurar guarda buscarAlAbrir y lo refleja en el estado', async () => {
    const { servicio, r } = armar();
    const e = await servicio.configurar({ buscarAlAbrir: false });
    expect(r.guardado.buscarAlAbrir).toBe(false);
    expect(e.buscarAlAbrir).toBe(false);
  });

  it('olvidarOmitida borra la versión omitida', async () => {
    const { servicio, r } = armar({ omitida: '0.2.0' });
    await servicio.olvidarOmitida();
    expect(r.guardado.omitida).toBeNull();
  });
});

describe('ServicioActualizador: sin clave de publicación', () => {
  it('queda desactivado: ni consulta ni descarga, ni siquiera en una comprobación manual', async () => {
    const { servicio, consultas } = armar({ sinClave: true });
    for (const manual of [false, true]) {
      const e = await servicio.comprobar({ manual });
      expect(e.fase).toBe('sin_clave');
    }
    expect(consultas()).toBe(0);
    expect(servicio.estado().fase).toBe('sin_clave');
  });

  it('el estado inicial ya es sin_clave y descargar e instalar fallan con su código', async () => {
    const { servicio, r } = armar({ sinClave: true });
    expect((await servicio.iniciar()).fase).toBe('sin_clave');
    await expect(servicio.descargar()).rejects.toMatchObject({ codigo: 'actualizador.sin_clave' });
    await expect(servicio.instalar(true)).rejects.toMatchObject({
      codigo: 'actualizador.sin_clave',
    });
    expect(r.llamadas).toEqual([]);
  });

  it('un fallo de firma en la descarga sale con su código y no deja la actualización lista', async () => {
    const { servicio } = armar({
      descargaFalla: new ErrorWolf('actualizador.firma_invalida', 'x'),
    });
    await servicio.comprobar();
    await expect(servicio.descargar()).rejects.toMatchObject({
      codigo: 'actualizador.firma_invalida',
    });
    expect(servicio.estado()).toMatchObject({
      fase: 'error',
      error: 'actualizador.firma_invalida',
    });
  });
});

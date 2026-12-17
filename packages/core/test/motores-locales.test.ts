import { beforeEach, describe, expect, it } from 'vitest';
import type { VersionDisponible } from '../src/catalogo/catalogo';
import { fuenteOcrDatos } from '../src/catalogo/fuentes/ocr';
import { fuenteSherpa, fuenteVocesSherpa } from '../src/catalogo/fuentes/sherpa';
import { fuenteWhisperCpp, fuenteWhisperModelos } from '../src/catalogo/fuentes/whisper';
import type { ServicioInstalable } from '../src/catalogo/catalogo';
import { MotoresLocales, type DependenciasMotores } from '../src/herramientas/motoresLocales';
import { Rutas } from '../src/rutas';
import { fetchFalso } from './catalogo-falso';
import { carpetaTemporal } from './temporales';

/** Motores locales (G2d): instalar y quitar con confirmación; nada se descarga solo. */
const ctx = {
  f: (() => Promise.reject(new Error('sin red'))) as typeof fetch,
  idCatalogo: 'win-x64' as const,
};
const FUENTES = {
  ocrdatos: fuenteOcrDatos,
  whispercpp: fuenteWhisperCpp,
  whispermodelos: fuenteWhisperModelos,
  sherpatts: fuenteSherpa,
  vocessherpa: fuenteVocesSherpa,
} as const;

describe('MotoresLocales', () => {
  let rutas: Rutas;
  let instaladas: Map<string, Set<string>>;
  let llamadas: { servicio: string; clave: string; opciones: Record<string, unknown> }[];
  let quitadas: string[];

  beforeEach(async () => {
    rutas = new Rutas(await carpetaTemporal('pel-motores-loc-'));
    await rutas.asegurar();
    instaladas = new Map();
    llamadas = [];
    quitadas = [];
  });

  const crear = (extra: Partial<DependenciasMotores> = {}): MotoresLocales =>
    new MotoresLocales({
      rutas,
      fetch: fetchFalso({}).f,
      catalogo: {
        listar: async (servicio: ServicioInstalable) => ({
          versiones: await FUENTES[servicio as keyof typeof FUENTES].listar(ctx),
          origen: 'fija' as const,
          fecha: null,
        }),
      },
      instalador: {
        instalar: async (v: VersionDisponible, o?: unknown) => {
          llamadas.push({
            servicio: v.servicio,
            clave: v.version,
            opciones: { ...(o as Record<string, unknown>) },
          });
          if (v.huella == null)
            throw Object.assign(new Error('sin huella'), { codigo: 'catalogo.sin_huella' });
          const set = instaladas.get(v.servicio) ?? new Set<string>();
          set.add(v.version);
          instaladas.set(v.servicio, set);
        },
        desinstalar: async (servicio: string, clave: string) => {
          quitadas.push(`${servicio}/${clave}`);
          instaladas.get(servicio)?.delete(clave);
        },
        instalados: async (servicio: string) => [...(instaladas.get(servicio) ?? [])],
        integridadEjecutable: async () => 'ok' as const,
      } as unknown as DependenciasMotores['instalador'],
      ...extra,
    });

  it('instalar exige confirmado === true y nunca pasa confirmarSinHuella', async () => {
    const m = crear();
    for (const malo of [false, undefined, 'true', 1, null]) {
      await expect(m.ocrInstalarIdioma('spa', malo), String(malo)).rejects.toMatchObject({
        codigo: 'herramientas.motor_sin_confirmar',
      });
      await expect(m.transcripcionInstalarModelo('tiny', malo)).rejects.toMatchObject({
        codigo: 'herramientas.motor_sin_confirmar',
      });
      await expect(m.transcripcionInstalarMotor(malo)).rejects.toMatchObject({
        codigo: 'herramientas.motor_sin_confirmar',
      });
      await expect(m.vozInstalarVoz('es_ES-davefx-medium', malo)).rejects.toMatchObject({
        codigo: 'herramientas.motor_sin_confirmar',
      });
    }
    expect(llamadas).toEqual([]);
    await m.ocrInstalarIdioma('spa', true);
    await m.transcripcionInstalarMotor(true);
    await m.transcripcionInstalarModelo('base', true);
    expect(llamadas.map((l) => `${l.servicio}/${l.clave}`)).toEqual([
      'ocrdatos/1.0.0-spa',
      'whispercpp/1.9.2',
      'whispermodelos/1.0.0-base',
    ]);
    for (const l of llamadas) {
      expect(Object.keys(l.opciones)).toEqual(['senal']);
      expect(l.opciones).not.toHaveProperty('confirmarSinHuella');
    }
    const e = await m.ocrEstado();
    expect(e.idiomas.find((i) => i.id === 'spa')).toMatchObject({ instalado: true });
    expect(e.idiomas.find((i) => i.id === 'eng')).toMatchObject({ instalado: false });
    expect(e.idiomas.every((i) => (i.bytes ?? 0) > 1_000_000)).toBe(true);
    const t = await m.transcripcionEstado();
    expect(t.motor).toMatchObject({ instalado: true, version: '1.9.2', bloqueado: false });
    expect(t.modelos.map((x) => [x.id, x.instalado])).toEqual([
      ['tiny', false],
      ['base', true],
      ['small', false],
      ['medium-q5_0', false],
      ['large-v3-turbo-q5_0', false],
      ['large-v3-turbo', false],
    ]);
    // Sin dato de RAM se recomienda el equilibrado; cada modelo trae su nivel y su RAM.
    expect(t.recomendado).toBe('base');
    expect(t.modelos.map((x) => x.nivel)).toEqual([
      'rapido',
      'equilibrado',
      'preciso',
      'preciso',
      'muyPreciso',
      'muyPreciso',
    ]);
    expect(t.formatos).toEqual(['wav', 'mp3', 'ogg', 'flac']);
  });

  it('vozSintetizarWav sin el programa de voz instalado falla con un error claro y no toca nada', async () => {
    const m = crear();
    await expect(m.vozSintetizarWav('Hola', 'es_ES-davefx-medium')).rejects.toMatchObject({
      codigo: 'herramientas.voz_sin_motor',
    });
  });

  it('ids que no están en el catálogo se rechazan antes de tocar nada', async () => {
    const m = crear();
    for (const id of ['xxx', '../spa', 'spa; x', '', 42, null, undefined]) {
      await expect(m.ocrInstalarIdioma(id, true), String(id)).rejects.toMatchObject({
        codigo: 'herramientas.motor_desconocido',
      });
      await expect(m.ocrQuitarIdioma(id, true)).rejects.toMatchObject({
        codigo: 'herramientas.motor_desconocido',
      });
    }
    await expect(m.transcripcionInstalarModelo('large', true)).rejects.toMatchObject({
      codigo: 'herramientas.motor_desconocido',
    });
    await expect(m.vozInstalarVoz('es_ES-otra-medium', true)).rejects.toMatchObject({
      codigo: 'herramientas.motor_desconocido',
    });
    expect(llamadas).toEqual([]);
  });

  it('quitar exige confirmado === true y que esté instalado', async () => {
    const m = crear();
    await m.ocrInstalarIdioma('eng', true);
    await expect(m.ocrQuitarIdioma('eng', false)).rejects.toMatchObject({
      codigo: 'herramientas.motor_sin_confirmar',
    });
    await expect(m.ocrQuitarIdioma('spa', true)).rejects.toMatchObject({
      codigo: 'herramientas.motor_desconocido',
    });
    expect(quitadas).toEqual([]);
    await m.ocrQuitarIdioma('eng', true);
    expect(quitadas).toEqual(['ocrdatos/1.0.0-eng']);
    await expect(m.transcripcionQuitarMotor(true)).rejects.toMatchObject({
      codigo: 'herramientas.motor_desconocido',
    });
  });

  it('el programa de voz (sherpa-onnx) y sus voces se instalan con huella oficial y confirmación', async () => {
    const m = crear();
    const e = await m.vozEstado();
    expect(e.motor).toMatchObject({ instalado: false, bloqueado: false, version: null });
    expect(e.motor.bytes).toBe(24_805_859);
    expect(e.voces.length).toBeGreaterThanOrEqual(10);
    expect(e.voces.every((v) => !v.instalado && (v.bytes ?? 0) > 1_000_000)).toBe(true);
    await expect(m.vozInstalarMotor(false)).rejects.toMatchObject({
      codigo: 'herramientas.motor_sin_confirmar',
    });
    await expect(m.vozInstalarVoz('es_ES-davefx-medium', 'true')).rejects.toMatchObject({
      codigo: 'herramientas.motor_sin_confirmar',
    });
    expect(llamadas).toEqual([]);
    await m.vozInstalarMotor(true);
    await m.vozInstalarVoz('es_ES-davefx-medium', true);
    expect(llamadas.map((l) => `${l.servicio}/${l.clave}`)).toEqual([
      'sherpatts/1.13.8',
      'vocessherpa/1.0.0-es_ES-davefx-medium',
    ]);
    for (const l of llamadas) expect(Object.keys(l.opciones)).toEqual(['senal']);
    const despues = await m.vozEstado();
    expect(despues.motor).toMatchObject({ instalado: true, version: '1.13.8' });
    expect(despues.voces.find((v) => v.id === 'es_ES-davefx-medium')).toMatchObject({
      instalado: true,
    });
    // Un id que no es del catálogo se rechaza antes de tocar nada.
    for (const id of ['es_ES-otra-medium', '../x', '', 7]) {
      await expect(m.vozInstalarVoz(id, true), String(id)).rejects.toMatchObject({
        codigo: 'herramientas.motor_desconocido',
      });
    }
    expect(llamadas).toHaveLength(2);
    // Las retiradas (no comerciales y AGPL) no aparecen si no están instaladas ni se instalan.
    expect(
      despues.voces.some((v) => v.id === 'en_US-ryan-high' || v.id === 'fr_FR-tom-medium'),
    ).toBe(false);
    await expect(m.vozInstalarVoz('fr_FR-tom-medium', true)).rejects.toMatchObject({
      codigo: 'herramientas.motor_desconocido',
    });
    expect(llamadas).toHaveLength(2);
    // Una retirada que YA estaba instalada sigue en la lista (marcada) y se puede quitar.
    instaladas.get('vocessherpa')!.add('1.0.0-fr_FR-tom-medium');
    expect((await m.vozEstado()).voces.find((v) => v.id === 'fr_FR-tom-medium')).toMatchObject({
      instalado: true,
      retirada: true,
    });
    await m.vozQuitarVoz('fr_FR-tom-medium', true);
    expect(quitadas).toEqual(['vocessherpa/1.0.0-fr_FR-tom-medium']);
    quitadas.length = 0;
    // Quitar exige confirmación y deja el resto.
    await expect(m.vozQuitarVoz('es_ES-davefx-medium', false)).rejects.toMatchObject({
      codigo: 'herramientas.motor_sin_confirmar',
    });
    await m.vozQuitarVoz('es_ES-davefx-medium', true);
    await m.vozQuitarMotor(true);
    expect(quitadas).toEqual(['vocessherpa/1.0.0-es_ES-davefx-medium', 'sherpatts/1.13.8']);
  });

  it('Kokoro: una voz instala su paquete entero y todas sus voces quedan listas', async () => {
    const m = crear();
    const e = await m.vozEstado();
    expect(e.kokoro).toEqual([
      expect.objectContaining({
        id: 'kokoro-multi-lang-v1_0',
        instalado: false,
        bytes: 349_886_476,
        voces: 22,
      }),
      expect.objectContaining({
        id: 'supertonic-3-int8',
        motor: 'supertonic',
        instalado: false,
        bytes: 128_774_318,
        voces: 60,
      }),
    ]);
    expect(e.kokoro[0]!.idiomas).toEqual(
      expect.arrayContaining(['es_ES', 'en_US', 'pt_BR', 'hi_IN', 'zh_CN']),
    );
    // P4a: la recomendada de cada idioma y los idiomas sin voz local, para la lista única.
    expect(
      e.voces.filter((v) => v.recomendada && v.idioma.startsWith('es')).map((v) => v.id),
    ).toEqual(['kokoro-es-dora']);
    expect(e.sinVozLocal).toEqual({});
    // Kokoro va primero en la lista y cuenta como calidad alta.
    expect(e.voces[0]).toMatchObject({
      tipo: 'kokoro',
      calidad: 'high',
      paquete: 'kokoro-multi-lang-v1_0',
    });
    await m.vozInstalarVoz('kokoro-es-dora', true);
    expect(llamadas.map((l) => `${l.servicio}/${l.clave}`)).toEqual([
      'vocessherpa/1.0.0-kokoro-multi-lang-v1_0',
    ]);
    const despues = await m.vozEstado();
    expect(despues.voces.filter((v) => v.tipo === 'kokoro').every((v) => v.instalado)).toBe(true);
    expect(despues.voces.filter((v) => v.tipo === 'piper').some((v) => v.instalado)).toBe(false);
    expect(despues.kokoro[0]!.instalado).toBe(true);
    // Quitar cualquiera de sus voces (o el paquete) quita el paquete.
    await m.vozQuitarVoz('kokoro-en-heart', true);
    expect(quitadas).toEqual(['vocessherpa/1.0.0-kokoro-multi-lang-v1_0']);
    await expect(m.vozInstalarVoz('kokoro-xx-nadie', true)).rejects.toMatchObject({
      codigo: 'herramientas.motor_desconocido',
    });
  });

  it('una instalación a la vez y se puede cancelar', async () => {
    let senalVista!: AbortSignal;
    const lenta = crear({
      instalador: {
        instalar: (_v: VersionDisponible, o: { senal: AbortSignal }) =>
          new Promise<void>((_resolver, rechazar) => {
            senalVista = o.senal;
            o.senal.addEventListener('abort', () => rechazar(new Error('cancelada')), {
              once: true,
            });
          }),
        instalados: async () => [],
        desinstalar: async () => undefined,
        integridadEjecutable: async () => 'ok',
      } as unknown as DependenciasMotores['instalador'],
    });
    const primera = lenta.ocrInstalarIdioma('spa', true).then(
      () => null,
      (e: unknown) => e,
    );
    await new Promise((r) => setTimeout(r, 20));
    await expect(lenta.ocrInstalarIdioma('eng', true)).rejects.toMatchObject({
      codigo: 'herramientas.motor_ocupado',
    });
    lenta.cancelarInstalacion();
    expect(senalVista.aborted).toBe(true);
    expect(await primera).toBeInstanceOf(Error);
    // Terminada la cancelación, se puede volver a instalar (y a cancelar).
    const tercera = lenta.ocrInstalarIdioma('eng', true).then(
      () => null,
      (e: unknown) => e,
    );
    await new Promise((r) => setTimeout(r, 20));
    lenta.cancelarInstalacion();
    expect(await tercera).toBeInstanceOf(Error);
  });

  it('sin proceso aparte la imagen a texto no está disponible', async () => {
    expect((await crear().ocrEstado()).disponible).toBe(false);
    const con = crear({ ejecutorOcr: async () => ({ ok: true, texto: '', confianza: 0 }) });
    expect((await con.ocrEstado()).disponible).toBe(true);
    await expect(con.ocrReconocer(new Uint8Array([1, 2, 3]), ['spa'])).rejects.toMatchObject({
      codigo: 'herramientas.imagen_tipo',
    });
  });
});

import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import type { VersionDisponible } from '../src/catalogo/catalogo';
import { fuenteOcrDatos } from '../src/catalogo/fuentes/ocr';
import { fuentePiper, fuenteVocesPiper } from '../src/catalogo/fuentes/piper';
import { fuenteWhisperCpp, fuenteWhisperModelos } from '../src/catalogo/fuentes/whisper';
import type { ServicioInstalable } from '../src/catalogo/catalogo';
import { sha1GitBlob } from '../src/herramientas/configVozPiper';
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
  piper: fuentePiper,
  vocespiper: fuenteVocesPiper,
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
    ]);
    expect(t.formatos).toEqual(['wav', 'mp3', 'ogg', 'flac']);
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

  it('el programa de Piper aparece bloqueado y su instalación falla sin huella', async () => {
    const m = crear();
    const e = await m.vozEstado();
    expect(e.motor).toMatchObject({ instalado: false, bloqueado: true });
    expect(e.motor.motivo).toMatch(/huella/);
    expect(e.voces.length).toBeGreaterThanOrEqual(10);
    expect(e.voces.every((v) => !v.instalado && (v.bytes ?? 0) > 1_000_000)).toBe(true);
    await expect(m.vozInstalarMotor(true)).rejects.toMatchObject({ codigo: 'catalogo.sin_huella' });
    expect(llamadas[0]!.opciones).not.toHaveProperty('confirmarSinHuella');
    expect(instaladas.get('piper')).toBeUndefined();
  });

  it('una voz baja primero su configuración verificada y quitarla la borra', async () => {
    const voces = await fuenteVocesPiper.listar(ctx);
    const v = voces.find((x) => x.version === '1.0.0-es_ES-davefx-medium')!;
    // La configuración oficial no se puede fabricar: sin red falsa que la sirva, la voz no se instala.
    const m = crear();
    await expect(m.vozInstalarVoz('es_ES-davefx-medium', true)).rejects.toBeDefined();
    expect(llamadas).toEqual([]);
    expect(instaladas.get('vocespiper')).toBeUndefined();
    expect(v.espejos).toBe(true);
    // Si la configuración ya existe de una instalación anterior, quitar la voz la borra con ella.
    instaladas.set('vocespiper', new Set(['1.0.0-es_ES-davefx-medium']));
    const config = rutas.herramientas('vocespiper', 'es_ES-davefx-medium.onnx.json');
    await mkdir(path.dirname(config), { recursive: true });
    await writeFile(config, '{}');
    await m.vozQuitarVoz('es_ES-davefx-medium', true);
    expect(existsSync(config)).toBe(false);
    expect(quitadas).toEqual(['vocespiper/1.0.0-es_ES-davefx-medium']);
    // sha1 de Git del blob: la huella que se compara viene del catálogo.
    expect(sha1GitBlob(new Uint8Array())).toHaveLength(40);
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

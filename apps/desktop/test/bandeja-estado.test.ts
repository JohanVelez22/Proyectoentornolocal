import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { IDIOMAS_UI } from '@pel/core';
import { describe, expect, it } from 'vitest';
import {
  archivoIconoBandeja,
  resumirBandeja,
  tooltipBandeja,
  type EstadoBandeja,
} from '../src/main/bandejaEstado';
import { textosMain } from '../src/main/textos';

const RECURSOS = join(__dirname, '..', 'resources');
const ESTADOS: EstadoBandeja[] = ['apagado', 'encendido', 'error'];

describe('Icono de la bandeja por estado (P4)', () => {
  it('todo detenido → apagado; algo encendido → encendido; algún error → error (manda sobre todo)', () => {
    expect(resumirBandeja([]).estado).toBe('apagado');
    expect(resumirBandeja(['apagado', 'iniciando', 'externo']).estado).toBe('apagado');
    expect(resumirBandeja(['apagado', 'encendido', 'encendido'])).toEqual({
      estado: 'encendido',
      encendidos: 2,
      errores: 0,
    });
    expect(resumirBandeja(['encendido', 'error', 'apagado'])).toEqual({
      estado: 'error',
      encendidos: 1,
      errores: 1,
    });
  });

  it('el texto dice «N servicios encendidos» en el idioma activo', () => {
    const es = textosMain('es');
    expect(tooltipBandeja(resumirBandeja([]), es)).toBe('WolfCore Dev — Ningún servicio encendido');
    expect(tooltipBandeja(resumirBandeja(['encendido']), es)).toBe(
      'WolfCore Dev — 1 servicio encendido',
    );
    expect(tooltipBandeja(resumirBandeja(['encendido', 'encendido', 'encendido']), es)).toBe(
      'WolfCore Dev — 3 servicios encendidos',
    );
    expect(tooltipBandeja(resumirBandeja(['encendido', 'error']), es)).toBe(
      'WolfCore Dev — 1 servicio encendido · 1 con error',
    );
    expect(tooltipBandeja(resumirBandeja(['encendido', 'encendido']), textosMain('en'))).toBe(
      'WolfCore Dev — 2 services running',
    );
  });

  it('los 16 idiomas de la interfaz traen los cuatro textos propios (no el inglés) con {n}', () => {
    const base = [
      'es',
      'en',
      'pt',
      'fr',
      'de',
      'it',
      'ru',
      'zh',
      'ja',
      'ko',
      'hi',
      'tr',
      'id',
      'pl',
      'nl',
      'uk',
    ];
    for (const id of base) {
      expect(IDIOMAS_UI).toContain(id);
      const t = textosMain(id as never);
      expect(t.bandejaVarios, id).toContain('{n}');
      expect(t.bandejaConError, id).toContain('{n}');
      expect(t.bandejaNinguno.length, id).toBeGreaterThan(3);
      expect(tooltipBandeja({ estado: 'encendido', encendidos: 7, errores: 0 }, t), id).toContain(
        '7',
      );
    }
    expect(textosMain('de').bandejaVarios).not.toBe(textosMain('en').bandejaVarios);
  });

  it('cada estado tiene su .ico (16 a 64 px) y su .png válidos, y van en el instalador', () => {
    const yml = readFileSync(join(__dirname, '..', 'electron-builder.yml'), 'utf8');
    for (const e of ESTADOS) {
      const ico = readFileSync(join(RECURSOS, archivoIconoBandeja(e, 'win32')));
      expect([ico.readUInt16LE(0), ico.readUInt16LE(2), ico.readUInt16LE(4)]).toEqual([0, 1, 6]);
      const png = readFileSync(join(RECURSOS, archivoIconoBandeja(e, 'linux')));
      expect(png.subarray(1, 4).toString()).toBe('PNG');
      expect(png.readUInt32BE(16)).toBe(32);
      for (const x of ['ico', 'png']) expect(yml).toContain(`resources/bandeja-${e}.${x}`);
    }
    // Los tres son distintos entre sí.
    const huellas = new Set(
      ESTADOS.map((e) =>
        readFileSync(join(RECURSOS, archivoIconoBandeja(e, 'win32'))).toString('base64'),
      ),
    );
    expect(huellas.size).toBe(3);
  });
});

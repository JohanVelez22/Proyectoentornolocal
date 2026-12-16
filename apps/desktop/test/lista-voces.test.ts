import type { EstadoProveedorVoz, EstadoVoz, VozNube } from '@pel/core';
import { describe, expect, it } from 'vitest';
import {
  idVozWindows,
  vozDelSistema,
  vozDeProveedor,
  vozSaleDelEquipo,
} from '../src/renderer/utilidades/colaLecturaNeuronal';
import {
  construirListaVoces,
  filtrarVoces,
  idiomasDeVoces,
  ordenarVoces,
  vozListaParaUsar,
} from '../src/renderer/utilidades/listaVoces';

/** La lista única de voces (P4a): solo lógica pura, con datos de mentira. */
const voz = (id: string, idioma: string, instalado: boolean, recomendada = false): unknown => ({
  id,
  idioma,
  nombre: id,
  tipo: id.startsWith('kokoro') ? 'kokoro' : 'piper',
  genero: 'f',
  instalado,
  recomendada,
});
const local = (motor: boolean): EstadoVoz =>
  ({
    motor: { instalado: motor },
    voces: [
      voz('kokoro-es-dora', 'es_ES', true, true),
      voz('es_MX-claude-high', 'es_MX', false),
      voz('en_US-amy-medium', 'en_US', true),
    ],
  }) as unknown as EstadoVoz;
const nube = (id: string, idioma: string, recomendada = false): VozNube => ({
  id,
  nombre: id,
  idioma,
  genero: 'm',
  recomendada,
});
const proveedor = (
  id: 'azure' | 'elevenlabs',
  listo: boolean,
  destacadas: VozNube[],
): EstadoProveedorVoz => ({
  id,
  nombre: id,
  region: null,
  host: null,
  conClave: listo,
  aceptado: listo,
  listo,
  motivo: listo ? null : 'sinClave',
  destacadas,
});

describe('lista única de voces (P4a)', () => {
  const datos = {
    local: local(true),
    windows: [
      {
        id: 'sapi:Microsoft Sabina Desktop',
        origen: 'sapi' as const,
        nombre: 'Microsoft Sabina Desktop',
        idioma: 'es-MX',
        genero: 'f' as const,
      },
    ],
    proveedores: [
      proveedor('azure', false, [
        nube('es-CO-GonzaloNeural', 'es-CO'),
        nube('tr-TR-EmelNeural', 'tr-TR', true),
      ]),
      proveedor('elevenlabs', true, []),
    ],
    vocesNube: { elevenlabs: [nube('abc123', '*')] },
  };

  it('cada voz dice qué le falta: el programa, la descarga o configurar el proveedor', () => {
    const filas = construirListaVoces(datos);
    const de = (clave: string) => filas.find((f) => f.clave === clave)!;
    expect(de('neuronal:kokoro-es-dora')).toMatchObject({
      falta: null,
      recomendada: true,
      nube: false,
    });
    expect(de('neuronal:es_MX-claude-high').falta).toBe('descarga');
    expect(de('windows:sapi:Microsoft Sabina Desktop')).toMatchObject({
      falta: null,
      motor: 'SAPI',
    });
    expect(de('azure:es-CO-GonzaloNeural')).toMatchObject({ falta: 'configurar', nube: true });
    expect(de('eleven:abc123')).toMatchObject({ falta: null, base: '*', nube: true });
    // Sin el programa de voz, ninguna voz natural suena aunque esté descargada.
    const sinMotor = construirListaVoces({ ...datos, local: local(false) });
    expect(
      sinMotor.filter((f) => f.proveedor === 'local').every((f) => f.falta === 'programa'),
    ).toBe(true);
    expect(vozListaParaUsar(filas, 'neuronal:kokoro-es-dora')).toBe(true);
    expect(vozListaParaUsar(filas, 'azure:es-CO-GonzaloNeural')).toBe(false);
    expect(vozListaParaUsar(filas, 'azure:no-existe')).toBe(false);
  });

  it('un proveedor listo enseña las voces del servicio en lugar de las destacadas', () => {
    const filas = construirListaVoces({
      ...datos,
      proveedores: [proveedor('azure', true, [nube('es-CO-GonzaloNeural', 'es-CO')])],
      vocesNube: { azure: [nube('ja-JP-NanamiNeural', 'ja-JP', true)] },
    });
    const azure = filas.filter((f) => f.proveedor === 'azure');
    expect(azure.map((f) => f.id)).toEqual(['ja-JP-NanamiNeural']);
    expect(azure[0]!.falta).toBeNull();
  });

  it('filtra por proveedor, idioma y lugar; las de varios idiomas pasan cualquier idioma', () => {
    const filas = construirListaVoces(datos);
    const ids = (f: Parameters<typeof filtrarVoces>[1]) => filtrarVoces(filas, f).map((v) => v.id);
    expect(ids({ proveedor: 'windows', idioma: '*', origen: '*' })).toEqual([
      'sapi:Microsoft Sabina Desktop',
    ]);
    expect(ids({ proveedor: '*', idioma: 'tr', origen: '*' })).toEqual([
      'tr-TR-EmelNeural',
      'abc123',
    ]);
    expect(ids({ proveedor: '*', idioma: 'es', origen: 'local' })).toEqual([
      'kokoro-es-dora',
      'es_MX-claude-high',
      'sapi:Microsoft Sabina Desktop',
    ]);
    expect(ids({ proveedor: '*', idioma: '*', origen: 'nube' })).toHaveLength(3);
    expect(idiomasDeVoces(filas)).toEqual(['en', 'es', 'tr']);
  });

  it('ordena: recomendadas, luego las que ya suenan, y lo local antes que la nube', () => {
    const orden = ordenarVoces(construirListaVoces(datos)).map((v) => v.clave);
    expect(orden.slice(0, 2)).toEqual(['neuronal:kokoro-es-dora', 'azure:tr-TR-EmelNeural']);
    expect(orden.indexOf('windows:sapi:Microsoft Sabina Desktop')).toBeLessThan(
      orden.indexOf('eleven:abc123'),
    );
    expect(orden.at(-1)).toBe('azure:es-CO-GonzaloNeural');
  });
});

describe('valor guardado de la voz de lectura (P4a)', () => {
  it('distingue Windows, proveedor de voz y voz del sistema', () => {
    expect(idVozWindows('windows:sapi:Microsoft Sabina Desktop')).toBe(
      'sapi:Microsoft Sabina Desktop',
    );
    expect(idVozWindows('windows:')).toBeNull();
    expect(vozDeProveedor('azure:es-CO-GonzaloNeural')).toEqual({
      proveedor: 'azure',
      voz: 'es-CO-GonzaloNeural',
    });
    expect(vozDeProveedor('eleven:abc')).toEqual({ proveedor: 'elevenlabs', voz: 'abc' });
    expect(vozDeProveedor('Microsoft Sabina')).toBeNull();
    for (const v of ['windows:sapi:x', 'azure:x', 'eleven:x', 'neuronal:x', 'nube:']) {
      expect(vozDelSistema(v), v).toBeNull();
    }
    expect(vozDelSistema('Microsoft Sabina')).toBe('Microsoft Sabina');
    expect(vozSaleDelEquipo('azure:x')).toBe(true);
    expect(vozSaleDelEquipo('nube:')).toBe(true);
    expect(vozSaleDelEquipo('windows:sapi:x')).toBe(false);
  });
});

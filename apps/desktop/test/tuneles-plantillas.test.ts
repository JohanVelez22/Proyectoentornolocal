import { describe, expect, it } from 'vitest';
import { IDS_PROVEEDOR_TUNEL } from '@pel/core';
import {
  COMANDOS_PLANTILLA,
  COMANDO_CLOUDFLARE_CLIENTE,
  MATRIZ,
  PROTOCOLOS_TUNEL,
  PROVEEDORES_MATRIZ,
} from '../src/renderer/utilidades/tunelesPlantillas';
import { diccionarios } from '../src/renderer/i18n';
import { IDIOMAS_UI } from '@pel/core';

describe('Plantillas y matriz de túneles (G1b)', () => {
  it('la matriz cubre exactamente los proveedores que tiene el núcleo', () => {
    expect([...PROVEEDORES_MATRIZ].sort()).toEqual([...IDS_PROVEEDOR_TUNEL].sort());
    for (const p of PROVEEDORES_MATRIZ) {
      expect(Object.keys(MATRIZ[p]).sort(), p).toEqual([...PROTOCOLOS_TUNEL].sort());
    }
  });

  it('dice la verdad: Cloudflare rápido solo es HTTP y todos admiten HTTP', () => {
    expect(MATRIZ['cloudflare-rapido']).toEqual({
      http: 'si',
      tcp: 'no',
      ftp: 'no',
      bd: 'no',
      ssh: 'no',
    });
    for (const p of PROVEEDORES_MATRIZ) expect(MATRIZ[p].http).toBe('si');
  });

  it('ngrok no promete TCP sin condiciones (cuenta verificada)', () => {
    expect(MATRIZ.ngrok.tcp).toBe('cond');
    expect(MATRIZ.ngrok.ssh).toBe('cond');
  });

  it('los comandos son de ngrok con el puerto de cada servicio y no llevan secretos', () => {
    expect(COMANDOS_PLANTILLA).toEqual({
      tcp: 'ngrok tcp 8080',
      ftp: 'ngrok tcp 21',
      bd: 'ngrok tcp 3306',
      ssh: 'ngrok tcp 22',
    });
    for (const c of [...Object.values(COMANDOS_PLANTILLA), COMANDO_CLOUDFLARE_CLIENTE]) {
      expect(c).not.toMatch(/token|authtoken|password|clave/i);
    }
  });

  it('los textos existen en los 16 idiomas con las mismas claves', () => {
    const claves = (o: object): string[] => Object.keys(o).sort();
    const ref = diccionarios.es.guias.plantillasTuneles;
    for (const id of IDIOMAS_UI) {
      const t = diccionarios[id].guias.plantillasTuneles;
      expect(claves(t), id).toEqual(claves(ref));
      expect(claves(t.proveedores), id).toEqual(claves(ref.proveedores));
      expect(claves(t.plantillas), id).toEqual(claves(ref.plantillas));
      expect(claves(t.valores), id).toEqual(claves(ref.valores));
      for (const p of PROVEEDORES_MATRIZ) {
        const clave = p.replace(/-([a-z])/g, (_m, c: string) => c.toUpperCase());
        expect(
          (t.proveedores as Record<string, string>)[clave]?.length ?? 0,
          `${id} ${clave}`,
        ).toBeGreaterThan(10);
      }
    }
  });

  it('la guía dice que WolfCore Dev solo abre túneles HTTP de sus sitios', () => {
    expect(diccionarios.es.guias.plantillasTuneles.ahora).toContain('HTTP');
    expect(diccionarios.en.guias.plantillasTuneles.ahora).toContain('HTTP');
  });
});

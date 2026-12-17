import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';

const fuente = (...p: string[]): string =>
  readFileSync(join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');

describe('F09: IA en la nube tiene un solo «Agregar proveedor»', () => {
  it('el de la cabecera solo existe con proveedores; sin ellos queda el del estado vacío', () => {
    const ia = fuente('vistas/Ia.vue');
    const cabecera = ia.slice(
      Math.max(0, ia.indexOf('data-agregar-cabecera') - 250),
      ia.indexOf('data-agregar-cabecera'),
    );
    expect(cabecera).toContain('ia.proveedores !== null && ia.proveedores.length > 0');
    // Un único botón «Agregar» más: el del estado vacío.
    expect(ia.match(/nuevoProveedor"/g)?.length).toBe(2);
  });
});

describe('F08: tarjeta de agente', () => {
  it('el botón «Conectar» no lleva comillas anidadas en ningún idioma', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const v = (d as { agentes?: { conectarEn?: string } }).agentes?.conectarEn;
      if (!v) continue;
      expect(v, id).not.toMatch(/[«»“”"]/);
    }
  });

  it('«Ver versión» tiene forma de botón y origen y ruta comparten fila', () => {
    const t = fuente('componentes/TarjetaAgente.vue');
    expect(t).toMatch(/size="small"\s+type="info"\s+ghost\s+:loading="ocupadoVersion"/);
    expect(t).not.toContain('<dt>&nbsp;</dt>');
  });
});

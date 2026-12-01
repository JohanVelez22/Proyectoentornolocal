import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { RUTAS_LOBO } from '@pel/core';
import { diccionarios } from '../src/renderer/i18n';
import { SECCIONES_NAV } from '../src/renderer/navegacion';

// G2i: lo que Zen-Pas (su prompt y el manual que lee) llama «sección» existe de verdad en la barra
// lateral. Antes un ejemplo decía «abra Sitios», que la app no tiene (es «Proyectos»).
const MANUAL = path.join(__dirname, '..', '..', '..', 'docs', 'manual');
const nav = diccionarios.es.nav as Record<string, string>;
const NOMBRES = new Set(Object.values(nav));

/** Secciones que el manual manda abrir: «Abra **X** en la barra lateral» o el primer tramo de «Abra **X → Y**». */
function seccionesCitadas(): { archivo: string; nombre: string }[] {
  const salida: { archivo: string; nombre: string }[] = [];
  for (const f of readdirSync(MANUAL).filter((x) => /^\d\d-.*\.md$/.test(x))) {
    const texto = readFileSync(path.join(MANUAL, f), 'utf8');
    const re =
      /\b(?:abra|vaya a|entre en)\s+(?:la sección\s+)?\*\*([^*]+)\*\*(\s+en la barra lateral)?/gi;
    for (const m of texto.matchAll(re)) {
      const [primero] = m[1]!.split('→');
      const nombre = primero!.trim();
      if (m[2] || m[1]!.includes('→')) salida.push({ archivo: f, nombre });
    }
  }
  return salida;
}

describe('los nombres de sección que cita Zen-Pas existen en la barra lateral', () => {
  it('cada ruta que el prompt permite sugerir es una pantalla real con nombre', () => {
    for (const r of RUTAS_LOBO) {
      expect(SECCIONES_NAV, r).toContain(r);
      expect(nav[r], r).toBeTruthy();
    }
  });

  it('el manual encuentra algo que comprobar', () => {
    expect(seccionesCitadas().length).toBeGreaterThan(10);
  });

  it('cada sección que el manual manda abrir se llama como en la barra lateral', () => {
    const malas = seccionesCitadas().filter((c) => !NOMBRES.has(c.nombre));
    // «Ajustes», «Servicios», «Proyectos»… sí; «Sitios» (que ya no existe) no.
    expect(malas).toEqual([]);
  });

  it('«Sitios» no es una sección de la barra lateral', () => {
    expect(NOMBRES.has('Sitios')).toBe(false);
    expect(NOMBRES.has('Proyectos')).toBe(true);
  });
});

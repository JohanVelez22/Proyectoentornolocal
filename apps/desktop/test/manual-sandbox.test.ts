import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buscarEnManual } from '../src/renderer/utilidades/manual';

// QA final (I4): el capítulo 10 decía que Windows Sandbox «aún no tiene función en la app» y era
// el único resultado de «sandbox» en Ctrl+K. Ahora remite a la tarjeta del proyecto (capítulo 04).
describe('Windows Sandbox en el manual y en la paleta', () => {
  it('el capítulo 10 ya no dice que no existe y enlaza al 04', () => {
    const md = readFileSync(
      path.join(__dirname, '..', '..', '..', 'docs', 'manual', '10-herramientas.md'),
      'utf8',
    );
    expect(md).not.toMatch(/sin función en la app|todavía no abre Windows Sandbox/);
    expect(md).toContain('](04-proyectos-y-sitios.md)');
  });

  it('buscar «sandbox» encuentra el capítulo 04 (tarjeta del proyecto)', () => {
    const r = buscarEnManual('sandbox', 4);
    expect(r.map((x) => x.capituloId)).toContain('04-proyectos-y-sitios');
    expect(r.every((x) => !/sin función/.test(x.titulo))).toBe(true);
  });
});

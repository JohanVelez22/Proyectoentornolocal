import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  colorContraste,
  dibujarAnotacion,
  texto,
  type Contexto2D,
} from '../src/renderer/captura/herramientasDibujo';

// G1 (h): el texto de la captura no lleva fondo negro; contorno o sombra son opcionales.
function ctxFalso(): { ctx: Contexto2D; llamadas: string[] } {
  const llamadas: string[] = [];
  const ctx = {
    save: () => llamadas.push('save'),
    restore: () => llamadas.push('restore'),
    fillRect: () => llamadas.push('fillRect'),
    fillText: () => llamadas.push('fillText'),
    strokeText: () => llamadas.push('strokeText'),
  } as unknown as Contexto2D;
  return { ctx, llamadas };
}

describe('texto de la captura', () => {
  it('por omisión no pinta ningún rectángulo de fondo ni contorno: solo el texto', () => {
    const { ctx, llamadas } = ctxFalso();
    dibujarAnotacion(ctx, texto({ x: 1, y: 2 }, 'hola', '#ffffff', 18));
    expect(llamadas).toEqual(['save', 'fillText', 'restore']);
  });

  it('con contorno dibuja primero el trazo de contraste y luego el relleno', () => {
    const { ctx, llamadas } = ctxFalso();
    const a = texto({ x: 1, y: 2 }, 'hola', '#ffffff', 18, 'contorno');
    dibujarAnotacion(ctx, a);
    expect(llamadas).toEqual(['save', 'strokeText', 'fillText', 'restore']);
    expect((ctx as unknown as { strokeStyle: string }).strokeStyle).toBe('#000000');
  });

  it('con sombra solo hay relleno, con la sombra puesta en el contexto', () => {
    const { ctx, llamadas } = ctxFalso();
    dibujarAnotacion(ctx, texto({ x: 0, y: 0 }, 'x', '#111827', 24, 'sombra'));
    expect(llamadas).toEqual(['save', 'fillText', 'restore']);
    expect((ctx as unknown as { shadowBlur: number }).shadowBlur).toBeGreaterThan(0);
  });

  it('el contraste es negro sobre claro y blanco sobre oscuro', () => {
    expect(colorContraste('#ffffff')).toBe('#000000');
    expect(colorContraste('#facc15')).toBe('#000000');
    expect(colorContraste('#111827')).toBe('#ffffff');
    expect(colorContraste('#3b82f6')).toBe('#ffffff');
  });

  it('el campo flotante de escribir el texto no tiene fondo negro', () => {
    const vue = readFileSync(
      join(__dirname, '..', 'src', 'renderer', 'captura', 'Captura.vue'),
      'utf8',
    );
    const css = /\.campo-texto \{[^}]*\}/.exec(vue)?.[0] ?? '';
    expect(css).not.toMatch(/background:\s*rgba\(0,\s*0,\s*0/);
    expect(css).toMatch(/background:\s*transparent/);
  });
});

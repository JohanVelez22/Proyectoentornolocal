import { IDS_AGENTE } from '@pel/core';
import { describe, expect, it } from 'vitest';
import { APPS_AGENTES_GUI } from '../../../packages/core/src/plataforma/appsWingetWin';
import { contraste } from '../src/renderer/tema';
import { LOGOS_EXTRA } from '../src/renderer/utilidades/logosExtra';
import {
  CONTRASTE_MINIMO_LOGO,
  FONDOS_LOGO,
  logoDe,
  logoDeClave,
} from '../src/renderer/utilidades/logosTecnologia';
import { SUPERFICIES } from '../src/shared/superficies';

/** IA › Agentes: cada agente (CLI) y cada programa con interfaz lleva su logo de marca, no el genérico. */
describe('Logos de IA › Agentes', () => {
  it.each([...IDS_AGENTE, ...APPS_AGENTES_GUI])('«%s» tiene logo de marca', (id) => {
    const l = logoDe(id);
    expect(l, id).not.toBeNull();
    expect(l?.tipo, id).toBe('marca');
    if (l?.tipo === 'marca') {
      expect(l.datos.d.length, id).toBeGreaterThan(20);
      expect(l.caja, id).toBe('0 0 24 24');
    }
  });

  it('Codex usa el símbolo de OpenAI y Hermes Agent su retrato como insignia', () => {
    expect(logoDe('codex')).toMatchObject({ tipo: 'marca', clave: 'openai' });
    expect(logoDe('hermes')).toMatchObject({ tipo: 'marca', clave: 'hermes', insignia: true });
  });

  it.each(Object.keys(LOGOS_EXTRA))('«%s»: trazo válido y dentro de la caja de 24×24', (clave) => {
    const d = LOGOS_EXTRA[clave as keyof typeof LOGOS_EXTRA].d;
    expect(d).toMatch(/^[MmLlHhVvCcSsQqTtAaZz0-9.,\-\s]+$/);
    const nums = (d.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    expect(nums.length).toBeGreaterThan(20);
    expect(Math.max(...nums)).toBeLessThanOrEqual(24);
  });

  it.each(Object.keys(LOGOS_EXTRA))('«%s» llega a 4.5:1 en claro y oscuro', (clave) => {
    const l = logoDeClave(clave as keyof typeof LOGOS_EXTRA);
    if (l.tipo !== 'marca') throw new Error('se esperaba un logo de marca');
    for (const tema of ['claro', 'oscuro'] as const) {
      const color = l[tema] ?? SUPERFICIES[tema].texto;
      for (const f of FONDOS_LOGO[tema]) {
        expect(contraste(color, f), `${clave} ${tema} ${f}`).toBeGreaterThanOrEqual(
          CONTRASTE_MINIMO_LOGO,
        );
      }
    }
  });
});

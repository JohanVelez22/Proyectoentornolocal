import { describe, expect, it } from 'vitest';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import { aislarPlataforma, BLOQUEOS_AISLADO } from '../src/plataforma/aislada';

describe('plataforma aislada: Características de Windows', () => {
  it('está bloqueada y devuelve false sin abrir nada', async () => {
    expect(BLOQUEOS_AISLADO).toContain('abrirCaracteristicasWindows');
    const f = new PlataformaFalsa();
    const avisos: string[] = [];
    const p = aislarPlataforma(f, (q) => avisos.push(q));
    expect(await p.abrirCaracteristicasWindows()).toBe(false);
    expect(f.caracteristicasAbiertas).toBe(0);
    expect(avisos).toEqual(['abrirCaracteristicasWindows']);
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const lookupService = vi.hoisted(() => vi.fn());
vi.mock('node:dns/promises', () => ({ lookupService }));

import { nombreInversoDelSistema } from '../src/miRed/servicio';

describe('DNS inverso del sistema: plazo y cancelación (G3s)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    lookupService.mockReset();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('al contestar a tiempo no deja el temporizador del plazo pendiente', async () => {
    lookupService.mockResolvedValue({ hostname: 'router.lan', service: '' });
    await expect(nombreInversoDelSistema('192.168.1.1')).resolves.toBe('router.lan');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('si la consulta falla, devuelve null y tampoco deja temporizador', async () => {
    lookupService.mockRejectedValue(new Error('sin DNS'));
    await expect(nombreInversoDelSistema('192.168.1.1')).resolves.toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('si no contesta, da null al vencer el plazo corto', async () => {
    lookupService.mockReturnValue(new Promise(() => {}));
    const p = nombreInversoDelSistema('192.168.1.1');
    await vi.advanceTimersByTimeAsync(1500);
    await expect(p).resolves.toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('al cancelar, termina enseguida con null y sin temporizador', async () => {
    lookupService.mockReturnValue(new Promise(() => {}));
    const ctl = new AbortController();
    const p = nombreInversoDelSistema('192.168.1.1', ctl.signal);
    ctl.abort();
    await expect(p).resolves.toBeNull();
    expect(vi.getTimerCount()).toBe(0);
    // Y si ya venía cancelada, ni se consulta.
    lookupService.mockClear();
    await expect(nombreInversoDelSistema('192.168.1.1', ctl.signal)).resolves.toBeNull();
    expect(lookupService).not.toHaveBeenCalled();
  });
});

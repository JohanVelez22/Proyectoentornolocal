import { describe, expect, it } from 'vitest';
import { SERVICIOS_VERSIONES } from '@pel/core';
import { servicioInstalable, servicioVersiones } from '../src/main/validacion';

describe('instalar desde Servicios > Versiones (G0)', () => {
  it('todo servicio con pestana Versiones se puede instalar por IPC', () => {
    for (const s of SERVICIOS_VERSIONES) {
      expect(() => servicioVersiones(s), s).not.toThrow();
      expect(() => servicioInstalable(s), `instalar ${s}`).not.toThrow();
    }
  });
});

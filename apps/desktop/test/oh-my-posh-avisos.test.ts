import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';

// G1 (revisión): aviso explícito al rebajar la política y la fuente se descarga de GitHub.
describe('Oh My Posh: avisos', () => {
  it('la confirmación muestra el aviso de rebaja solo cuando el estado lo pide', () => {
    const v = readFileSync(
      path.join(__dirname, '..', 'src', 'renderer', 'componentes', 'herramientas', 'OhMyPosh.vue'),
      'utf8',
    );
    expect(v).toMatch(/v-if="estado\?\.politica\?\.rebaja"/);
    expect(v).toContain('t.politicaRebaja');
  });
  it('en todos los idiomas existe el aviso y el de la fuente dice GitHub', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const t = (
        d as { herramientas: { ohMyPosh: { politicaRebaja?: string; fuenteAviso: string } } }
      ).herramientas.ohMyPosh;
      expect(t.politicaRebaja, id).toBeTruthy();
      expect(t.fuenteAviso, id).toContain('GitHub');
    }
  });
});

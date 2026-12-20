import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';

/**
 * Eco local de Telnet (RFC 857) en la pestaña: mientras el servidor no asume el eco, la terminal
 * muestra lo que se escribe y la pantalla lo dice (una contraseña se vería). El eco en sí lo decide
 * el núcleo (`packages/core/test/telnet-eco.test.ts`, contra un servidor en 127.0.0.1).
 */
const fuente = (...r: string[]): string =>
  readFileSync(join(__dirname, '..', 'src', 'renderer', ...r), 'utf8');

describe('terminal remota: aviso de eco local', () => {
  it('la sesión guarda el estado que manda el núcleo y lo olvida al reconectar', () => {
    const s = fuente('componentes', 'herramientas', 'terminalRemota', 'sesiones.ts');
    expect(s).toContain('s.ecoLocal = e.ecoLocal === true;');
    // Al nacer (remota y local) y al reconectar.
    expect(s.match(/ecoLocal = false|ecoLocal: false/g)?.length).toBe(3);
  });

  it('el aviso va dentro del de Telnet y solo con la sesión conectada y eco local', () => {
    const v = fuente('componentes', 'herramientas', 'terminalRemota', 'VistaSesion.vue');
    const aviso = v.slice(
      v.indexOf('data-testid="tr-aviso-telnet-sesion"'),
      v.indexOf('v-if="huellaCambiada"'),
    );
    expect(aviso).toMatch(
      /v-if="sesion\.fase === 'conectado' && sesion\.ecoLocal"[^>]*data-testid="tr-eco-local"/s,
    );
    expect(aviso).toContain('textos.p12.telnet.ecoLocal');
  });

  it('el texto está en los 16 idiomas (traducido, no el inglés de relleno)', () => {
    const idiomas = [
      ...['es', 'fr', 'pt', 'de', 'hi', 'id', 'it', 'ja'],
      ...['ko', 'nl', 'pl', 'ru', 'tr', 'uk', 'zh'],
    ] as const;
    const en = diccionarios.en.p12.telnet.ecoLocal;
    expect(en).toContain('password');
    for (const i of idiomas) {
      const t = diccionarios[i].p12.telnet.ecoLocal;
      expect(t.length, i).toBeGreaterThan(40);
      expect(t, i).not.toBe(en);
      expect(t, i).toContain('WolfCore Dev');
    }
  });
});

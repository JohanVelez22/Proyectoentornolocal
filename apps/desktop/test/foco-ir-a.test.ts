import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { destinoInstalar, focoInstalar } from '../src/renderer/utilidades/foco';

const fuente = (...r: string[]): string =>
  readFileSync(join(__dirname, '..', 'src', 'renderer', ...r), 'utf8');

describe('«Ir a…» con foco: cada botón cae sobre su elemento', () => {
  it('destinoInstalar lleva a Servicios › Sin instalar con el foco de la fila «Instalar» del servicio', () => {
    expect(focoInstalar('ollama')).toBe('instalar:ollama');
    expect(destinoInstalar('ollama')).toEqual({
      name: 'servicios.sinInstalar',
      query: { foco: 'instalar:ollama' },
    });
  });

  it('cada fila de «Instalar» lleva su data-foco', () => {
    expect(fuente('componentes', 'FilaInstalar.vue')).toContain(
      ':data-foco="focoInstalar(servicio)"',
    );
  });

  it('IA › Local con Ollama sin instalar va a su fila de instalación', () => {
    const ia = fuente('vistas', 'Ia.vue');
    expect(ia).toMatch(/sinInstalar\.value \? destinoInstalar\('ollama'\)/);
    expect(ia).toContain("destinoServicio('ollama')");
  });

  it('Certificados: el aviso de la CA lleva a la fila de la autoridad (conservando «Volver»)', () => {
    const vista = fuente('vistas', 'Certificados.vue');
    expect(vista).toMatch(/irDesde\(router, rutaConFoco\('ajustes', 'https:ca'\)/);
    expect(fuente('vistas', 'Ajustes.vue')).toContain('data-foco="https:ca"');
  });

  it('PHP, Apache y los captadores sin instalar caen en su fila de instalación', () => {
    expect(fuente('componentes', 'FormSitio.vue')).toContain("destinoInstalar('php')");
    expect(fuente('componentes', 'SeccionServidorWebSitio.vue')).toContain(
      "destinoInstalar('apache')",
    );
    expect(fuente('vistas', 'Correo.vue')).toContain('destinoInstalar(id)');
  });

  it('el aviso de certificado por vencer apunta a la sección HTTPS', () => {
    const avisos = readFileSync(
      join(__dirname, '..', '..', '..', 'packages', 'core', 'src', 'avisos', 'avisos.ts'),
      'utf8',
    );
    expect(avisos).toContain("accion: { ruta: 'ajustes', foco: 'https' }");
  });

  it('respeta prefers-reduced-motion (useFoco)', () => {
    expect(fuente('composables', 'useFoco.ts')).toContain('prefers-reduced-motion');
  });
});

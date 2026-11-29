import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const fuente = (...r: string[]): string =>
  readFileSync(join(__dirname, '..', 'src', 'renderer', ...r), 'utf8');

describe('diseño y uso (G1a)', () => {
  it('T3: el marcador por defecto de Naive se anula y los campos llevan un ejemplo propio', () => {
    const app = fuente('App.vue');
    expect(app).toMatch(/Input:\s*\{\s*\.\.\.base\.Input,\s*placeholder:\s*''/);
    expect(app).toMatch(/InputNumber:\s*\{\s*\.\.\.base\.InputNumber,\s*placeholder:\s*''/);
    expect(app).toMatch(
      /Select:\s*\{\s*\.\.\.base\.Select,\s*placeholder:\s*textos\.acciones\.elegirOpcion/,
    );
    for (const f of [
      ['componentes', 'DialogoProveedorSmtp.vue'],
      ['componentes', 'DialogoProveedorIa.vue'],
      ['componentes', 'DialogoCombo.vue'],
    ]) {
      expect(fuente(...f), f.join('/')).toContain('conEj(');
    }
  });

  it('P1: «Liberar memoria» solo con el icono de RAM y tooltip también con Tab; «Liberar disco» al lado', () => {
    const memoria = fuente('componentes', 'BotonMemoria.vue');
    expect(memoria).toContain('<NTooltip trigger="manual"');
    expect(memoria).toContain('@focus="foco = true"');
    expect(memoria).toContain('@blur="foco = false"');
    expect(memoria).toContain('textos.barra.memoriaAyuda');
    // Esc cierra el menú esté donde esté el foco y el foco vuelve al botón.
    expect(memoria).toContain("document.addEventListener('keydown', alTeclaEscape)");
    expect(memoria).toContain('t.subtitulos[n]');
    const disco = fuente('componentes', 'BotonDisco.vue');
    expect(disco).toContain('BotonIcono');
    expect(disco).toContain('IconoDisco');
    expect(disco).toContain("solicitudes.herramienta = 'limpiezaDisco'");
    const marco = fuente('componentes', 'Marco.vue');
    expect(marco.indexOf('<BotonMemoria />')).toBeLessThan(marco.indexOf('<BotonDisco />'));
    expect(marco.indexOf('<BotonDisco />')).toBeLessThan(marco.indexOf('<CampanaAvisos'));
    for (const f of ['IconoRam.vue', 'IconoDisco.vue']) {
      const svg = fuente('componentes', 'iconos', f);
      expect(svg, f).toContain('stroke="currentColor"');
      expect(svg, f).toContain('aria-hidden="true"');
    }
  });

  it('P2: atrás y adelante junto al título, con Alt+←/→ y los botones del ratón, sobre el historial del router', () => {
    const marco = fuente('componentes', 'Marco.vue');
    expect(marco).toContain('textos.barra.atras');
    expect(marco).toContain('textos.barra.adelante');
    expect(marco).toContain('router.back()');
    expect(marco).toContain('router.forward()');
    expect(marco).toContain("window.addEventListener('mouseup', alBotonRaton)");
    expect(marco).toContain('estadoHistorial(window.history.state)');
    expect(marco.indexOf('navegacion-historial')).toBeLessThan(marco.indexOf('<h1>'));
    // Cambiar de pantalla cierra los diálogos abiertos (QA G9).
    expect(marco).toContain('dialog.destroyAll()');
  });
});

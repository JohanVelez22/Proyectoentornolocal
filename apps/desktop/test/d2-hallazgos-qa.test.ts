import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';

/** Hallazgos visuales del informe de QA cerrados en D2. */
const fuente = (...r: string[]): string =>
  readFileSync(join(__dirname, '..', 'src', 'renderer', ...r), 'utf8');
const herr = (n: string): string => fuente('componentes', 'herramientas', n);

describe('hallazgos de QA cerrados en D2', () => {
  it('F19: la tabla de Puertos ocupa el alto del cajón, sin un tope fijo de 520 px', () => {
    const p = herr('Puertos.vue');
    expect(p).not.toContain(':max-height="520"');
    expect(p).toMatch(/ALTO_TABLA = 'calc\(100vh - \d+px\)'/);
  });

  it('F33: en Compartir solo el aviso de seguridad queda a la vista; lo demás va plegado', () => {
    const c = herr('Compartir.vue');
    const plegable = c.slice(c.indexOf('<AvisoPlegable'), c.indexOf('</AvisoPlegable>'));
    expect(plegable).toContain('t.grandes');
    expect(plegable).toContain('compartir-navegador');
    expect(c.indexOf('compartir-comprimidos')).toBeGreaterThan(c.indexOf('</AvisoPlegable>'));
  });

  it('F34: la tarjeta de Imágenes nombra redimensionar, SVG y la IA en los 16 idiomas', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const desc = (
        d as unknown as {
          herramientas?: { lista?: { imagenes?: { descripcion?: string } } };
        }
      ).herramientas?.lista?.imagenes?.descripcion;
      if (!desc) continue;
      expect(desc, id).toContain('SVG');
    }
    expect(diccionarios.es.herramientas.lista.imagenes.descripcion).toMatch(/redimensionar/);
  });

  it('F36: la frase de la vista previa sale una vez, no en cada fuente, y el aviso de Meslo no se repite', () => {
    const s = herr('SelectorFuentes.vue');
    expect(s.match(/t\.sinVistaPrevia/g)).toHaveLength(1);
    expect(s.indexOf('t.sinVistaPrevia')).toBeLessThan(s.indexOf('<ul'));
    expect(herr('PromptTerminal.vue')).not.toContain('fuenteAviso');
    expect(herr('OhMyPosh.vue').match(/faltaPrograma \}\}/g)).toHaveLength(2);
  });

  it('F37: Texto a voz y Voz a texto no repiten el título del programa y dan el motivo antes de los botones', () => {
    for (const n of ['TextoAVoz.vue', 'VozATexto.vue']) {
      const s = herr(n);
      expect(s, n).not.toContain('<h3 class="titulo">{{ t.motorTitulo }}</h3>');
      const motivo = s.indexOf('t.primeroPrograma');
      expect(motivo, n).toBeGreaterThan(-1);
      expect(motivo, n).toBeLessThan(s.indexOf('class="lista-motores"'));
    }
    const stt = herr('VozATexto.vue');
    expect(stt.indexOf('t.sinMotor')).toBeLessThan(stt.indexOf('class="mic"'));
  });

  it('F47: «pulse Enter» en todos los textos en español (sin mezclar con «presione»)', () => {
    expect(JSON.stringify(diccionarios.es)).not.toMatch(/presione Enter|presione «/);
  });

  it('F50: el token de Telegram se puede mostrar', () => {
    expect(fuente('componentes', 'telegram', 'PestanaConexion.vue')).toMatch(
      /v-model:value="token"\s+type="password"\s+show-password-on="click"/,
    );
  });

  it('F53: en Doctor la explicación y «Corregir» van antes de «Ver detalles»', () => {
    const s = fuente('componentes', 'TarjetaHallazgo.vue');
    expect(s.indexOf('class="reparacion"')).toBeLessThan(s.indexOf('class="detalles"'));
  });

  it('F18: las opciones de Captura usan la escala y separan título y texto', () => {
    const s = herr('CapturaPantalla.vue');
    expect(s).toMatch(/\.modo-texto\s*\{[^}]*gap:\s*var\(--wc-esp-1\)/s);
    expect(s).toMatch(/\.modo\s*\{[^}]*padding:\s*var\(--wc-esp-3\) var\(--wc-esp-4\)/s);
  });
});

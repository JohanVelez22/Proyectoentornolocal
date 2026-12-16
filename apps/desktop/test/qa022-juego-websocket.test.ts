import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';
import { explicarCierreWs } from '../src/renderer/utilidades/herramientas';

const fuente = (...p: string[]): string =>
  readFileSync(
    path.join(__dirname, '..', 'src', 'renderer', 'componentes', 'herramientas', ...p),
    'utf8',
  );

describe('Cliente WebSocket: errores que se entienden (QA 0.2.2, H-09)', () => {
  it('sin llegar a abrir es «no se pudo conectar»; abierto y 1006, «se perdió»', () => {
    expect(explicarCierreWs(1006, false)).toBe('noConecta');
    expect(explicarCierreWs(1006, true)).toBe('perdida');
    expect(explicarCierreWs(1000, true)).toBeNull();
    expect(explicarCierreWs(1001, true)).toBeNull();
  });

  it('el texto dice qué revisar y conserva el código', () => {
    const t = diccionarios.es.qa022.websocket.noConecta;
    expect(t).toContain('Revise la dirección, el puerto');
    expect(t).toContain('{codigo}');
  });

  it('el componente usa la explicación al cerrarse y no repite «Error de conexión» sin abrir', () => {
    const v = fuente('WebSocket.vue');
    expect(v).toContain('explicarCierreWs(e.code, abierto)');
    expect(v).toContain("if (ws === socket && abierto) anotar('error', t.error);");
  });
});

describe('Área de juego: etiquetas y motivo de «Ejecutar» (QA 0.2.2, H-04)', () => {
  it('«Cargar un ejemplo» con marcador «Elija uno…» y tooltip en «Ejecutar» sin runtime', () => {
    const v = fuente('AreaJuego.vue');
    expect(v).toContain('{{ tq.cargarEjemplo }}');
    expect(v).toContain(':placeholder="tq.elijaUno"');
    expect(v).toMatch(/<NTooltip v-if="!ejecutando" :disabled="!sinRuntime">/);
    expect(v).toContain('rellenar(tq.instaleRuntime, { lenguaje: NOMBRES[lenguaje] })');
    expect(diccionarios.es.qa022.areaJuego.cargarEjemplo).toBe('Cargar un ejemplo');
  });
});

describe('Cripto: ayuda por pestaña, enlace a Contraseñas y etiqueta encima (QA 0.2.2, H-08)', () => {
  it('cada pestaña lleva su línea de ayuda y «Generar» enlaza con Contraseñas', () => {
    const v = fuente('Cripto.vue');
    for (const k of ['ayudaHash', 'ayudaBcrypt', 'ayudaCodificar', 'ayudaGenerar', 'ayudaJwt']) {
      expect(v).toContain(`{{ tq.${k} }}`);
    }
    expect(v).toContain("solicitudes.herramienta = 'contrasenas';");
    expect(v).toContain('data-testid="cripto-abrir-contrasenas"');
    // «Coste de bcrypt» encima de su campo.
    expect(v).toMatch(
      /<label class="campo-apilado">\s*<span class="herr-etiqueta">\{\{ t\.bcryptCoste \}\}<\/span>\s*<NInputNumber/,
    );
  });
});

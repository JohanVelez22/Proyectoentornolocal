import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { p11cEs } from '../src/renderer/i18n/p11c/es';
import { p11cEn } from '../src/renderer/i18n/p11c/en';

/**
 * M4: «Conectar asistentes» usa por omisión el puente `wolf mcp`, ofrece cambiar los registros
 * antiguos por HTTP con un botón y deja HTTP como alternativa.
 */
const vista = readFileSync(
  path.join(__dirname, '..', 'src', 'renderer', 'vistas', 'ConectarAsistentes.vue'),
  'utf8',
);

describe('Conectar asistentes: el puente es lo normal (M4)', () => {
  it('«Conectar» no pide modo: rige el de por omisión del núcleo', () => {
    expect(vista).toMatch(/@click="pedir\(a, 'conectar'\)"/);
  });

  it('un registro antiguo por HTTP se dice en la fila y se cambia con un botón', () => {
    expect(vista).toContain("if (a.estado === 'conectado' && a.antiguo) return tm.antiguo;");
    expect(vista).toMatch(
      /v-if="a\.estado === 'conectado' && a\.antiguo"[\s\S]{0,260}@click="pedir\(a, 'conectar', 'puente'\)"/,
    );
  });

  it('HTTP queda como alternativa, sin ser la acción principal de la fila', () => {
    const boton =
      /<NButton\s+v-if="\s*a\.estado === 'instalado' &&\s+a\.modos\[0\] === 'puente'[\s\S]*?<\/NButton>/.exec(
        vista,
      )?.[0];
    expect(boton).toBeTruthy();
    expect(boton).toContain("@click=\"pedir(a, 'conectar', 'http')\"");
    expect(boton).toMatch(/\n\s+ghost\n/);
    // Sin relleno: el único botón relleno de la fila es el del puente.
  });

  it('el modo pedido viaja hasta escribir, y la nota del diálogo sale de la vista previa', () => {
    expect(vista).toContain('asistentes.vistaPrevia(a.id, accion, modo)');
    expect(vista).toContain('asistentes.aplicar(id, p.accion, huella, true, p.modo)');
    expect(vista).toContain('pedido.vista.variable === null ? t.notaPuente : t.notaVariable');
  });

  it('la ayuda de «Copiar configuración» explica el puente y qué hacer en cada shell', () => {
    for (const t of [p11cEs, p11cEn]) {
      expect(t.ui.mcp.copiarAyudaPuente).toContain('wolf mcp');
      expect(t.ui.mcp.copiarAyudaPuente).toContain('PowerShell');
      expect(t.ui.mcp.copiarAyudaPuente).toContain('cmd');
      expect(t.ui.mcp.copiarAyudaPuente).toContain('JSON');
    }
  });
});

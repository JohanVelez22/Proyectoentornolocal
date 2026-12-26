import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';

// Arreglos del QA final del cierre (2026-12-01) que se comprueban sobre el código fuente.
const RENDERER = path.join(__dirname, '..', 'src', 'renderer');
const fuente = (...p: string[]): string => readFileSync(path.join(RENDERER, ...p), 'utf8');
function vues(dir = RENDERER): string[] {
  return readdirSync(dir).flatMap((n) => {
    const r = path.join(dir, n);
    if (statSync(r).isDirectory()) return vues(r);
    return n.endsWith('.vue') ? [r] : [];
  });
}
const estiloScoped = (vue: string): string =>
  /<style scoped>([\s\S]*?)<\/style>/.exec(vue)?.[1] ?? '';

describe('QA final del cierre', () => {
  it('I1: la base de 320 px de la descripción solo vale en la cabecera en fila', () => {
    const css = fuente('estilos.css');
    expect(css).toMatch(/\.wc-descripcion-vista \{\s*flex: 0 1 auto;/);
    expect(css).toMatch(/\.wc-cabecera-vista > \.wc-descripcion-vista \{\s*flex: 1 1 320px;/);
    // Ninguna vista vuelve a dar esa base a su descripción por su cuenta.
    for (const f of vues()) {
      expect(estiloScoped(readFileSync(f, 'utf8')), f).not.toMatch(
        /wc-descripcion-vista[^{]*\{[^}]*flex:\s*1 1 320px/,
      );
    }
  });

  it('I2: ninguna vista con <EstadoVacio> pisa su raíz con una regla .marco o .pequena', () => {
    for (const f of vues()) {
      const vue = readFileSync(f, 'utf8');
      if (!vue.includes('<EstadoVacio')) continue;
      expect(estiloScoped(vue), f).not.toMatch(/(^|\n)\s*\.(marco|pequena)\s*[{,]/);
    }
  });

  it('I3: Certificados solo dice «todo listo» cuando el sistema confía en la CA', () => {
    // Espacios normalizados: los atributos valen en una o en varias líneas (Prettier los parte) y
    // puede haber un `class` entre medias; lo que importa es el estado de cada aviso.
    const v = fuente('vistas', 'Certificados.vue').replace(/\s+/g, ' ');
    // Comprobando: info. Falta la CA: warning. Confía: success (y solo entonces).
    expect(v).toContain('v-if="activa === null" type="info"');
    expect(v).toContain('v-else-if="activa === false" type="warning"');
    expect(v).toContain('data-testid="certificados-falta"');
    expect(v).toContain('v-else-if="activa" type="success"');
    expect(v).toContain('data-testid="certificados-lista"');
  });

  it('I7: sin motor propio se nombran los externos y se va a «Instalar › Bases de datos»', () => {
    const bd = fuente('vistas', 'BasesDeDatos.vue');
    expect(bd).toContain("rutaConFoco('servicios', FOCO_INSTALAR_BD)");
    expect(bd).toContain(':texto="textoSinMotor"');
    expect(fuente('componentes', 'SeccionSinInstalar.vue')).toContain(':data-foco="g.foco"');
    for (const [id, d] of Object.entries(diccionarios)) {
      const f = (
        d as unknown as {
          estadosVacios: { basesSinMotor: { externos: (n: string) => string } };
        }
      ).estadosVacios.basesSinMotor.externos;
      expect(f('MySQL y PostgreSQL'), id).toContain('MySQL y PostgreSQL');
    }
  });

  it('M6, M7 y M8: nota del FTP solo al compartir, MCP sin programa y limpiar con confirmación', () => {
    // Ronda usuario: la nota sigue solo al compartir y ahora lleva al modo «Red local por FTP».
    expect(fuente('componentes', 'herramientas', 'Compartir.vue')).toMatch(
      /<p v-if="!recibir" class="herr-tenue">\s*\{\{ t\.sinFtp \}\}\s*<NButton[^>]*@click="modo = 'ftp'"/,
    );
    expect(fuente('componentes', 'TarjetaAgente.vue')).toContain('t.conectadoSinPrograma');
    const panel = fuente('componentes', 'PanelAvisos.vue');
    expect(panel).toContain('@click="pedirLimpiar"');
    expect(panel).not.toContain('@click="avisos.limpiar()');
    for (const [id, d] of Object.entries(diccionarios)) {
      const x = d as unknown as {
        avisos: { limpiarConfirmar?: string };
        agentes: { conectadoSinPrograma?: string };
      };
      expect(x.avisos.limpiarConfirmar, id).toBeTruthy();
      expect(x.agentes.conectadoSinPrograma, id).toBeTruthy();
    }
  });

  it('M1, M3 y M10: contraste de etiquetas, pestañas de IA en varias filas y manual en español', () => {
    const css = fuente('estilos.css');
    // Ronda usuario: cada tema fija el color en `--wc-etiqueta-*`; el respaldo es el de antes.
    expect(css).toMatch(
      /\.n-tag\.n-tag--warning-type \{\s*color: var\(--wc-etiqueta-aviso, #8a5300\)/,
    );
    // Desactivado se ve igual en todos los colores: contorno fino y texto apagado.
    expect(css).toMatch(
      /\.n-button\.n-button--disabled[^{]*\{[^}]*color: var\(--wc-texto-secundario\)/,
    );
    const pestanas = fuente('componentes', 'SubPestanas.vue');
    expect(pestanas).toMatch(/\.sub-pestanas :deep\(\.n-tabs-wrapper\) \{\s*flex-wrap: wrap;/);
    expect(fuente('vistas', 'Ia.vue')).toContain('<SubPestanas');
    expect(fuente('componentes', 'PaletaComandos.vue')).toContain(
      "IDIOMAS.find((i) => i.id === 'es')?.nombreNativo",
    );
  });

  it('M5: alemán «Zu den Projekten» y «Zu den Diensten»', () => {
    const de = diccionarios.de as unknown as {
      estadosVacios: { basesSinMotor: { accion: string } };
    };
    expect(de.estadosVacios.basesSinMotor.accion).toBe('Zu den Diensten');
    expect(fuente('i18n', 'extra', 'de.ts')).toContain("irAProyectos: 'Zu den Projekten'");
  });
});

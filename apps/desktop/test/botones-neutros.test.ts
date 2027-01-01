import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * Guard del arreglo 16.1 (1.0.3): los botones de texto que NO son de salida (navegar, mostrar,
 * desplegar) no deben heredar el rojo de salida del tema. Se marcan con la clase `wc-boton-neutro`,
 * que `estilos.css` pinta con el color de texto neutro y excluye del borde rojo. Si alguien quita la
 * clase de uno de estos botones, volvería a salir rojo (falsa acción peligrosa) y este guard lo caza.
 *
 * El número es cuántas veces debe aparecer `wc-boton-neutro` en cada archivo (uno por botón neutro).
 */
const ESPERADOS: Record<string, number> = {
  'src/renderer/vistas/Proyectos.vue': 1,
  'src/renderer/componentes/telegram/PestanaConexion.vue': 2,
  'src/renderer/componentes/TarjetaProyecto.vue': 1,
  'src/renderer/componentes/AsistenteImportar.vue': 1,
  'src/renderer/componentes/FormSitio.vue': 1,
  'src/renderer/componentes/SugerenciasProyectos.vue': 1,
  'src/renderer/componentes/AppsAgentesGui.vue': 1,
  'src/renderer/componentes/BloqueProblemas.vue': 1,
  'src/renderer/componentes/herramientas/Buscar.vue': 1,
  'src/renderer/componentes/ListaRepos.vue': 1,
  'src/renderer/componentes/InicioPaneles.vue': 2,
  'src/renderer/componentes/SelectorIdioma.vue': 1,
  'src/renderer/componentes/SeccionCopias.vue': 1,
  'src/renderer/componentes/herramientas/AppsWindows.vue': 1,
  'src/renderer/componentes/herramientas/CompartirFtp.vue': 1,
  'src/renderer/componentes/herramientas/PanelGrabacion.vue': 2,
  'src/renderer/componentes/herramientas/crearScripts/ConsolaPrueba.vue': 2,
  'src/renderer/componentes/voz/ModoHablar.vue': 1,
  'src/renderer/componentes/herramientas/InspectorHttp.vue': 2,
  'src/renderer/componentes/PasoReceta.vue': 1,
  'src/renderer/componentes/ProcesosProyecto.vue': 1,
  'src/renderer/componentes/AsistenteInicio.vue': 1,
  'src/renderer/componentes/herramientas/terminalRemota/VistaSesion.vue': 1,
  'src/renderer/componentes/herramientas/LaboratorioGit.vue': 1,
  'src/renderer/componentes/herramientas/RevisarArchivo.vue': 1,
};

describe('Botones neutros (16.1): no heredan el rojo de salida', () => {
  for (const [ruta, n] of Object.entries(ESPERADOS)) {
    it(`${ruta} marca ${n} botón(es) con wc-boton-neutro`, () => {
      const fuente = readFileSync(ruta, 'utf8');
      const veces = fuente.split('wc-boton-neutro').length - 1;
      expect(veces, ruta).toBe(n);
    });
  }

  it('estilos.css define wc-boton-neutro con texto neutro y lo excluye del borde rojo', () => {
    const css = readFileSync('src/renderer/estilos.css', 'utf8');
    // La regla existe y fija el color de texto neutro del tema.
    expect(css).toMatch(/\.n-button\.wc-boton-neutro:not\(\.n-button--disabled\)\s*\{/);
    expect(css).toContain('--n-text-color: var(--wc-boton-icono) !important;');
    // Y queda fuera del borde rojo `currentColor` que el tema fuerza a los botones sin `type`.
    expect(css).toContain(':not(\n    .wc-boton-herramienta\n  ):not(.wc-boton-neutro)');
  });
});

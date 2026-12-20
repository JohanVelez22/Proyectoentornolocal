import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Escala de diseño (F2, auditoría I1): letra, espaciado y radio salen de los tokens `--wc-*` de
 * `estilos.css`. Esta prueba impide `px` sueltos nuevos:
 *  - los archivos de `MIGRADOS` no pueden tener ninguno fuera de escala (salvo `EXCEPCIONES`);
 *  - el resto tiene un recuento base (`soporte/escala-base.json`) que solo puede bajar.
 * Con `ACTUALIZAR_ESCALA=1` se reescribe la base (para bajarla al migrar, nunca para subirla).
 */
const RENDERER = join(__dirname, '..', 'src', 'renderer');
const BASE = join(__dirname, 'soporte', 'escala-base.json');

const ESCALA = {
  letra: [12, 13, 14, 16, 20, 28],
  espacio: [4, 8, 12, 16, 24, 32],
  radio: [6, 10, 14, 999],
} as const;
type Tipo = keyof typeof ESCALA;

/** Archivos ya migrados a los tokens (ruta desde `src/renderer`): cero valores fuera de escala. */
const MIGRADOS: string[] = [
  // Vista «Diagrama» de Proyectos (ronda usuario): nace con los tokens.
  'componentes/DiagramaTopologia.vue',
  'componentes/ResumenProyectos.vue',
  'componentes/SeccionSinInstalar.vue',
  'componentes/SeccionLenguajes.vue',
  'componentes/CabeceraGrupo.vue',
  'componentes/FranjaEquipoIa.vue',
  'componentes/SeccionTopologiaSitio.vue',
  // Terminal remota (SSH y Telnet, ronda usuario): nace con los tokens.
  'componentes/herramientas/TerminalRemota.vue',
  'componentes/herramientas/terminalRemota/PanelConexion.vue',
  'componentes/herramientas/terminalRemota/VistaSesion.vue',
  'componentes/herramientas/terminalRemota/ReproductorCast.vue',
  'componentes/herramientas/terminalRemota/DialogoSubirAsciinema.vue',
  'componentes/herramientas/terminalRemota/DialogosTerminal.vue',
  'componentes/herramientas/terminalRemota/VistaLocal.vue',
  'componentes/herramientas/GrabadorTerminal.vue',
  'componentes/herramientas/GrabadorVoz.vue',
  'componentes/TarjetaAgente.vue',
  'componentes/TarjetaCaptador.vue',
  'componentes/TarjetaHerramienta.vue',
  'componentes/TarjetaProveedorIa.vue',
  'componentes/TarjetaHallazgo.vue',
  'componentes/FilaVersion.vue',
  'vistas/Proyectos.vue',
  'componentes/TarjetaProyecto.vue',
  'componentes/TarjetaWorkspace.vue',
  'vistas/Servicios.vue',
  'componentes/TarjetaServicio.vue',
  'componentes/VersionesServicio.vue',
  'vistas/Inicio.vue',
  'componentes/BotonDisco.vue',
  'componentes/TarjetaServiciosProcesos.vue',
  'componentes/PanelRendimiento.vue',
  'componentes/BloqueProblemas.vue',
  'componentes/BotonMemoria.vue',
  'componentes/Marco.vue',
  'componentes/DialogoDiagrama.vue',
  'componentes/NodoTablaDiagrama.vue',
  'componentes/herramientas/OhMyPosh.vue',
  'componentes/VideoGuia.vue',
  'componentes/herramientas/ClienteHttp.vue',
  'componentes/PestanaChat.vue',
  'componentes/chat/BloqueCodigo.vue',
  'componentes/chat/DialogoNubeChat.vue',
  'componentes/chat/DialogoSecretosChat.vue',
  'componentes/chat/ListaConversaciones.vue',
  'componentes/chat/MensajeChat.vue',
  'vistas/Contenedores.vue',
  'componentes/FilaContenedor.vue',
  'componentes/contenedores/PanelCompose.vue',
  'componentes/contenedores/PanelImagenes.vue',
  'componentes/contenedores/PanelVolumenes.vue',
  'componentes/contenedores/VisorRegistro.vue',
  // D2: Ajustes y sus secciones, estados vacíos, Túneles y Área de juego.
  'vistas/Ajustes.vue',
  'vistas/Tuneles.vue',
  'vistas/Ayuda.vue',
  'componentes/EstadoVacio.vue',
  'componentes/EnlaceManual.vue',
  'componentes/IndiceAjustes.vue',
  'componentes/SelectorIdioma.vue',
  'componentes/SeccionApariencia.vue',
  'componentes/GaleriaTemas.vue',
  'componentes/SeccionAvisos.vue',
  'componentes/SeccionTelegram.vue',
  'componentes/SeccionCli.vue',
  'componentes/SeccionCaptura.vue',
  'componentes/SeccionMcp.vue',
  'componentes/SeccionPerfiles.vue',
  'componentes/RespaldoNube.vue',
  'componentes/SeccionActualizaciones.vue',
  'componentes/SeccionAcercaDe.vue',
  'componentes/herramientas/AreaJuego.vue',
  // Retos guiados del Área de juego (P7): nacen con los tokens.
  'componentes/herramientas/RetosGuiados.vue',
  'componentes/herramientas/juego/EditorReto.vue',
  'componentes/herramientas/juego/MapaRetos.vue',
  'componentes/herramientas/juego/InsigniasJuego.vue',
  'componentes/herramientas/juego/RafagaPixeles.vue',
  // D2b: tarjeta «Disco» de Rendimiento.
  'componentes/TarjetaActividadDisco.vue',
  // G3b: inspector de peticiones y su tarjeta en Túneles.
  'componentes/herramientas/InspectorHttp.vue',
  'componentes/TunelInspector.vue',
  'componentes/DialogoRegistroSql.vue',
  'componentes/PanelXdebugRama.vue',
  'componentes/SeccionSubdominiosSitio.vue',
  'componentes/SeccionBajoDemandaSitio.vue',
  // D2b: etiquetas de capacidades de los modelos.
  'componentes/CapacidadesModelo.vue',
  // D2b: IA › Uso y su gráfico.
  'componentes/GraficaUsoIa.vue',
  'componentes/HistorialUsoIa.vue',
  // D2b: importar plantillas de proveedor.
  'componentes/DialogoImportarPlantillas.vue',
  'componentes/SeccionCopias.vue',
  'componentes/AsistenteCopias.vue',
  'componentes/DialogoRestaurarCopia.vue',
  // Ronda usuario: asistente de primeros pasos.
  'componentes/AsistentePrimerosPasos.vue',
  // Exportar e importar un proyecto (.wolfcore): nacen con los tokens.
  'componentes/DialogoExportarProyecto.vue',
  'componentes/AsistenteImportarProyecto.vue',
];

/**
 * Valores que no son parte de la escala y se admiten, cada uno con su razón. Una excepción nueva
 * necesita una razón nueva: no se amplía una existente.
 */
const EXCEPCIONES: { tipo: Tipo; valor: number; razon: string }[] = [
  {
    tipo: 'espacio',
    valor: 1,
    razon:
      'Compensa el borde de 1 px de campos y etiquetas para que no se noten las filas contiguas.',
  },
  {
    tipo: 'espacio',
    valor: 2,
    razon:
      'Relleno de 2 px de insignias y puntos de estado: con 4 px la insignia crece más que la letra.',
  },
  {
    tipo: 'radio',
    valor: 2,
    razon:
      'Barras e indicadores de 1 a 4 px de alto: un radio de 6 px los convertiría en cápsulas.',
  },
  {
    tipo: 'radio',
    valor: 3,
    razon: 'Barras de progreso y marcas de 4 a 6 px de alto: un radio de 6 px las deformaría.',
  },
  {
    tipo: 'radio',
    valor: 4,
    razon: 'Teclas y etiquetas de 16 a 20 px de alto, donde 6 px redondea demasiado.',
  },
];

function archivos(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return archivos(p);
    return /\.(vue|css)$/.test(n) ? [p] : [];
  });
}

function estilos(ruta: string): string {
  const txt = readFileSync(ruta, 'utf8');
  if (ruta.endsWith('.css')) return txt;
  return [...txt.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
}

const PROPIEDAD = new RegExp(
  '(?:^|[;{\\s])(font-size|border-radius|border-(?:top|bottom)-(?:left|right)-radius|gap|row-gap|column-gap|padding(?:-[a-z]+)?|margin(?:-[a-z]+)?)\\s*:\\s*([^;}]+)',
  'g',
);

interface Hallazgo {
  tipo: Tipo;
  valor: number;
  texto: string;
}

function fueraDeEscala(css: string): Hallazgo[] {
  const sinComentarios = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const res: Hallazgo[] = [];
  for (const m of sinComentarios.matchAll(PROPIEDAD)) {
    const prop = m[1]!;
    const tipo: Tipo =
      prop === 'font-size' ? 'letra' : prop.includes('radius') ? 'radio' : 'espacio';
    for (const px of m[2]!.matchAll(/(-?\d*\.?\d+)px/g)) {
      const valor = Math.abs(Number(px[1]));
      if (valor === 0 || (ESCALA[tipo] as readonly number[]).includes(valor)) continue;
      if (EXCEPCIONES.some((e) => e.tipo === tipo && e.valor === valor)) continue;
      res.push({ tipo, valor, texto: `${prop}: ${m[2]!.trim()}` });
    }
  }
  return res;
}

const todos = archivos(RENDERER);
const rel = (p: string): string => relative(RENDERER, p).split('\\').join('/');

describe('escala de diseño (F2)', () => {
  const css = readFileSync(join(RENDERER, 'estilos.css'), 'utf8');
  const raiz = css.slice(css.indexOf(':root {'), css.indexOf('}', css.indexOf(':root {')));
  const token = (n: string): string | undefined =>
    new RegExp(`--wc-${n}:\\s*([^;]+);`).exec(raiz)?.[1]?.trim();

  it('estilos.css define la escala completa de letra, espaciado y radio', () => {
    const esperado: Record<string, string> = {
      'texto-xs': '12px',
      'texto-sm': '13px',
      'texto-md': '14px',
      'texto-lg': '16px',
      'texto-xl': '20px',
      'texto-2xl': '28px',
      'esp-1': '4px',
      'esp-2': '8px',
      'esp-3': '12px',
      'esp-4': '16px',
      'esp-6': '24px',
      'esp-8': '32px',
      'radio-sm': '6px',
      'radio-md': '10px',
      'radio-lg': '14px',
      'radio-completo': '999px',
    };
    for (const [n, v] of Object.entries(esperado)) expect(token(n), n).toBe(v);
  });

  it('todo var(--wc-…) usado en un .vue o .css está definido', () => {
    const definidos = new Set([...raiz.matchAll(/--(wc-[a-z0-9-]+):/g)].map((m) => m[1]));
    const sueltos: string[] = [];
    for (const f of todos) {
      for (const m of readFileSync(f, 'utf8').matchAll(/var\(--(wc-[a-z0-9-]+)/g)) {
        if (!definidos.has(m[1]!)) sueltos.push(`${rel(f)}: ${m[1]}`);
      }
    }
    expect(sueltos).toEqual([]);
  });

  it('cada excepción lleva su razón y ninguna está dentro de la escala', () => {
    for (const e of EXCEPCIONES) {
      expect(e.razon.length, `${e.tipo} ${e.valor}`).toBeGreaterThan(30);
      expect((ESCALA[e.tipo] as readonly number[]).includes(e.valor)).toBe(false);
    }
  });

  it('los archivos migrados no tienen px fuera de escala', () => {
    for (const m of MIGRADOS) {
      const ruta = join(RENDERER, m);
      expect(existsSync(ruta), m).toBe(true);
      expect(
        fueraDeEscala(estilos(ruta)).map((h) => h.texto),
        m,
      ).toEqual([]);
    }
  });

  it('ningún archivo suma px fuera de escala respecto de la base', () => {
    const actual: Record<string, number> = {};
    for (const f of todos) {
      const n = fueraDeEscala(estilos(f)).length;
      if (n > 0 && !MIGRADOS.includes(rel(f))) actual[rel(f)] = n;
    }
    if (process.env.ACTUALIZAR_ESCALA === '1') {
      const ordenado = Object.fromEntries(
        Object.entries(actual).sort(([a], [b]) => a.localeCompare(b)),
      );
      writeFileSync(BASE, `${JSON.stringify(ordenado, null, 2)}\n`, 'utf8');
    }
    const base = JSON.parse(readFileSync(BASE, 'utf8')) as Record<string, number>;
    const sube = Object.entries(actual)
      .filter(([f, n]) => n > (base[f] ?? 0))
      .map(([f, n]) => `${f}: ${n} (base ${base[f] ?? 0})`);
    expect(sube).toEqual([]);
  });
});

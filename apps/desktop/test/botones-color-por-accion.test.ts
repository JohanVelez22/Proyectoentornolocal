import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parse } from '@vue/compiler-sfc';
import { describe, expect, it } from 'vitest';
import { BASE_SIN_MOTIVO } from './soporte/botones-sin-motivo';

/**
 * Q10, revisado en la ronda del 11 dic (P2): el color del botón dice la clase de acción, igual en
 * toda la app (docs/convencion-botones.md).
 *
 * - Quitar / Desinstalar / Borrar / Eliminar / Detener / Desconectar / Finalizar → `type="error"`
 *   (ghost rojo; relleno solo en la confirmación de un borrado).
 * - Instalar / Descargar / Guardar / Exportar / Respaldar → `type="success"` ghost, o `primary`
 *   si es el botón que confirma el diálogo (la acción principal).
 * - Abrir → `type="primary"` (ghost de acento, o relleno si es la principal).
 * - Además: ningún `NButton` lleva `secondary` estático (la variante sin relleno es `ghost`); en
 *   cada fila de botones hay como mucho UNO relleno de color; y un botón desactivado dice por qué
 *   (`BotonConMotivo`, `title` o `:loading`), con un recuento por archivo que solo puede bajar.
 *
 * La prueba lee cada `.vue` sin montarlo, saca la etiqueta de cada `NButton` (texto o claves de
 * i18n como `t.quitar`, `t.probarConexion`) y falla si el color no corresponde. Un botón con las dos
 * clases a la vez (p. ej. «Instalar y quitar») o que usa el verbo para otra cosa (p. ej.
 * «Quitar selección» = deseleccionar, no borra nada) va en `EXCEPCIONES` con su motivo. El listado
 * solo puede encogerse: si una entrada ya no es infracción, la prueba pide quitarla.
 */
const RAIZ = join(__dirname, '..', 'src', 'renderer');

/** Clave `archivo :: etiqueta` (etiqueta normalizada) → motivo. */
const EXCEPCIONES: Record<string, string> = {
  'componentes/herramientas/agenda/Sincronizar.vue :: {{ t.quitarNo }}':
    'Es el «No» de la confirmación: cancela, no quita nada; va en neutro como los demás.',
  'componentes/ResumenProyectos.vue :: {{ datos.atencion.length > 1 ? `${t.abrirRegistro} · ${n.nombre}` : t.abrirRegistro }}':
    'Muestra el registro (consultar) al lado de «Abrir servicio»: en info para que no se confundan.',
  'componentes/TarjetaAgente.vue :: {{ tp.quitarRegistro }}':
    'Quitar el registro huérfano de una instalación anterior solo limpia la configuración (no borra datos ni detiene nada): secundaria neutra, como pide la tabla de estados de P2.',
  "componentes/AsistentePrimerosPasos.vue :: {{ b.tipo === 'servicio_apagado' ? t.final.encender : b.tipo === 'puerto' ? t.servidor.usarOtroPuerto : t.https.instalar }}":
    'Botón único con tres acciones distintas según el aviso del paso final; su color es el de la acción principal del asistente.',
  'componentes/chat/DialogoSecretosChat.vue :: {{ t.quitarYEnviar }}':
    'Quita los secretos del mensaje y lo envía: la acción principal del diálogo es enviar, no borrar datos.',
  'componentes/DialogoSinHuella.vue :: {{ t.instalarIgual }}':
    'Instalar sin huella verificada es una acción delicada: se queda en aviso (warning), no en verde.',
  'componentes/DialogoVectorBases.vue :: {{ todasMarcadas ? t.quitarSeleccion : t.seleccionarTodas }}':
    '«Quitar selección» solo desmarca casillas; no borra nada.',
  'componentes/herramientas/AnalizadorUrl.vue :: {{ t.quitarRastreo }}':
    'Limpia los parámetros de rastreo del texto de una URL; es la acción principal de la herramienta y no borra datos.',
  'componentes/herramientas/EditorCodigo.vue :: {{ t.refuerzo.guardarBoton }}':
    'Guardar a pesar de un aviso de refuerzo: efecto delicado, por eso va en warning.',
};

interface Prop {
  type: number;
  name: string;
  value?: { content: string };
  arg?: { content: string };
  exp?: { content: string };
}
interface Nodo {
  type: number;
  tag?: string;
  props: Prop[];
  children?: Nodo[];
  loc: { start: { line: number }; source: string };
}

const ELEMENTO = 1;
const TEXTO = 2;
const INTERPOLACION = 5;

function archivos(dir: string, acumulado: string[] = []): string[] {
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) archivos(ruta, acumulado);
    else if (ruta.endsWith('.vue')) acumulado.push(ruta);
  }
  return acumulado;
}

const esBoton = (n: Nodo): boolean =>
  n.type === ELEMENTO && (n.tag === 'NButton' || n.tag === 'n-button');

const TIPOS = new Set(['default', 'primary', 'success', 'warning', 'error', 'info', 'tertiary']);

/** Tipos que puede tener el botón: el estático o los literales del `:type` dinámico. */
export function tiposDe(b: Nodo): Set<string> {
  const tipos = new Set<string>();
  for (const p of b.props) {
    if (p.type === 6 && p.name === 'type' && p.value) tipos.add(p.value.content);
    if (p.type === 7 && p.name === 'bind' && p.arg?.content === 'type' && p.exp) {
      for (const m of p.exp.content.matchAll(/'(\w+)'/g)) {
        if (TIPOS.has(m[1] as string)) tipos.add(m[1] as string);
      }
    }
  }
  return tipos;
}

/** Etiqueta: texto e interpolaciones de los hijos, sin el icono ni las plantillas. */
export function etiquetaDe(b: Nodo): string {
  const partes: string[] = [];
  for (const c of b.children ?? []) {
    if (c.type === TEXTO || c.type === INTERPOLACION) partes.push(c.loc.source);
    else if (c.type === ELEMENTO && !['template', 'NIcon', 'n-icon'].includes(c.tag ?? '')) {
      partes.push(c.loc.source);
    }
  }
  return partes.join(' ').replace(/\s+/g, ' ').trim();
}

const ROJO = /(?:^|[^a-zA-Z])(quitar|desinstalar|borrar|eliminar|detener|desconectar|finalizar)/i;
const VERDE = /(?:^|[^a-zA-Z])(instalar|descargar|guardar|exportar|respaldar)/i;
const ABRIR = /(?:^|[^a-zA-Z])abrir/i;

export function clase(etiqueta: string): 'rojo' | 'verde' | 'ambas' | null {
  const r = ROJO.test(etiqueta);
  const v = VERDE.test(etiqueta);
  return r && v ? 'ambas' : r ? 'rojo' : v ? 'verde' : null;
}

const VARIANTES = ['secondary', 'ghost', 'tertiary', 'quaternary', 'text', 'dashed'];
function tiene(b: Nodo, nombre: string): boolean {
  return b.props.some(
    (p) =>
      (p.type === 6 && p.name === nombre) ||
      (p.type === 7 && p.name === 'bind' && p.arg?.content === nombre),
  );
}
const relleno = (b: Nodo): boolean => !VARIANTES.some((v) => tiene(b, v));
const directiva = (b: Nodo, nombre: string): boolean =>
  b.props.some((p) => p.type === 7 && p.name === nombre);

function revisar(): { infracciones: string[]; total: number; claves: string[] } {
  const infracciones: string[] = [];
  const claves: string[] = [];
  let total = 0;
  for (const archivo of archivos(RAIZ)) {
    const { descriptor } = parse(readFileSync(archivo, 'utf8'));
    if (!descriptor.template) continue;
    const rel = relative(RAIZ, archivo).replace(/\\/g, '/');
    const visitar = (n: Nodo): void => {
      if (esBoton(n)) {
        total++;
        const etiqueta = etiquetaDe(n);
        const c = clase(etiqueta);
        const tipos = tiposDe(n);
        const mal =
          c === 'ambas' ||
          (c === 'rojo' && !tipos.has('error')) ||
          (c === 'verde' && !tipos.has('success') && !tipos.has('primary')) ||
          (c === null && ABRIR.test(etiqueta) && !tipos.has('primary') && !tipos.has('warning'));
        if (mal) {
          const clave = `${rel} :: ${etiqueta}`;
          claves.push(clave);
          infracciones.push(
            `${clave}  [tipo: ${[...tipos].join('|') || '-'}, línea ${n.loc.start.line}]`,
          );
        }
      }
      (n.children ?? []).filter((x) => x.type === ELEMENTO).forEach(visitar);
    };
    visitar(descriptor.template.ast as unknown as Nodo);
  }
  return { infracciones, total, claves };
}

describe('color de los botones por acción (Q10)', () => {
  const { infracciones, total, claves } = revisar();

  it('la prueba ve los botones de la app', () => {
    expect(total).toBeGreaterThan(1000);
  });

  it('Quitar/Detener/Desconectar… son error; Instalar/Guardar/Exportar… son success o la principal; Abrir es de acento', () => {
    const nuevas = infracciones.filter((i) => !((i.split('  [')[0] as string) in EXCEPCIONES));
    expect(nuevas, 'corrija el type del botón (ver docs/convencion-botones.md)').toEqual([]);
  });

  it('las excepciones siguen siendo infracciones reales (el listado solo puede encogerse)', () => {
    const sobrantes = Object.keys(EXCEPCIONES).filter((e) => !claves.includes(e));
    expect(sobrantes, 'quite estas excepciones: ya no hacen falta').toEqual([]);
  });

  it('cada excepción lleva su motivo', () => {
    for (const [k, motivo] of Object.entries(EXCEPCIONES)) {
      expect(motivo.length, k).toBeGreaterThan(10);
    }
  });

  it('consultar, cambiar o añadir llevan su color: un neutro sin relleno queda para cancelar, cerrar o elegir', () => {
    const conColor =
      /\.(copiar|probar|comprobar|verificar|analizar|actualizar|recargar|reintentar|ver[A-Z]|restaurar|reiniciar|editar|deshacer|importar|agregar|anadir|generar|cerrarSesion)\w*/;
    const neutros: string[] = [];
    for (const archivo of archivos(RAIZ)) {
      const { descriptor } = parse(readFileSync(archivo, 'utf8'));
      const visitar = (n: Nodo): void => {
        // Las etiquetas con condición («Elegir» o «Cambiar») quedan neutras: valen para las dos.
        const etiqueta = esBoton(n) ? etiquetaDe(n) : '';
        if (
          conColor.test(etiqueta) &&
          !/[?·]/.test(etiqueta) &&
          tiene(n, 'ghost') &&
          tiposDe(n).size === 0
        ) {
          neutros.push(`${relative(RAIZ, archivo).replace(/\\/g, '/')} :: ${etiqueta}`);
        }
        (n.children ?? []).filter((x) => x.type === ELEMENTO).forEach(visitar);
      };
      if (descriptor.template) visitar(descriptor.template.ast as unknown as Nodo);
    }
    expect(neutros, 'póngale su type (ver docs/convencion-botones.md)').toEqual([]);
  });

  it('el clasificador distingue las dos clases', () => {
    expect(clase('{{ t.quitar }}')).toBe('rojo');
    expect(clase('{{ t.desinstalarYBorrar }}')).toBe('rojo');
    expect(clase('{{ t.probarConexion }}')).toBeNull();
    expect(clase('Guardar')).toBe('verde');
    expect(clase('{{ t.cancelar }}')).toBeNull();
    expect(clase('{{ t.instalar }} / {{ t.quitar }}')).toBe('ambas');
    expect(clase('{{ t.detener }}')).toBe('rojo');
    expect(clase('{{ t.probar }}')).toBeNull();
  });
});

/** Revisa la variante, el relleno por fila y los desactivados sin motivo de todos los botones. */
/** Lo que decide el aspecto: con alguno de estos, el botón está clasificado. */
const ESTILOS = ['type', 'ghost', 'quaternary', 'text', 'dashed', 'tertiary', 'secondary'];

function revisarForma(): {
  sinEstilo: string[];
  secundarios: string[];
  filas: string[];
  sinMotivo: Record<string, number>;
} {
  const sinEstilo: string[] = [];
  const secundarios: string[] = [];
  const filas: string[] = [];
  const sinMotivo: Record<string, number> = {};
  for (const archivo of archivos(RAIZ)) {
    const { descriptor } = parse(readFileSync(archivo, 'utf8'));
    if (!descriptor.template) continue;
    const rel = relative(RAIZ, archivo).replace(/\\/g, '/');
    const visitar = (n: Nodo, padre: Nodo | null): void => {
      const hijos = (n.children ?? []).filter((x) => x.type === ELEMENTO);
      const botones = hijos.filter(esBoton);
      // Los botones de una cadena v-if / v-else-if / v-else nunca se ven a la vez: cuenta el primero.
      const rellenos = botones.filter(
        (b) =>
          relleno(b) &&
          [...tiposDe(b)].some((t) => t !== 'default') &&
          !directiva(b, 'else') &&
          !directiva(b, 'else-if'),
      );
      if (rellenos.length > 1)
        filas.push(`${rel}:${rellenos.map((b) => b.loc.start.line).join(',')}`);
      for (const b of botones) {
        if (!ESTILOS.some((e) => tiene(b, e))) sinEstilo.push(`${rel}:${b.loc.start.line}`);
        if (b.props.some((p) => p.type === 6 && p.name === 'secondary')) {
          secundarios.push(`${rel}:${b.loc.start.line}`);
        }
        const conMotivo =
          n.tag === 'BotonConMotivo' ||
          tiene(b, 'title') ||
          tiene(b, 'loading') ||
          !tiene(b, 'disabled');
        if (!conMotivo) sinMotivo[rel] = (sinMotivo[rel] ?? 0) + 1;
      }
      hijos.forEach((h) => visitar(h, n));
      void padre;
    };
    visitar(descriptor.template.ast as unknown as Nodo, null);
  }
  return { sinEstilo, secundarios, filas, sinMotivo };
}

describe('forma de los botones (ronda del 11 dic, P2)', () => {
  const { sinEstilo, secundarios, filas, sinMotivo } = revisarForma();

  it('todo NButton declara su estilo: sin él quedaba gris y distinto a los de su fila', () => {
    expect(sinEstilo, 'ponga `type` según la acción, o `ghost` si es neutro').toEqual([]);
  });

  it('ningún NButton usa `secondary` estático: la variante sin relleno es `ghost`', () => {
    expect(secundarios).toEqual([]);
  });

  it('en cada fila de botones hay como mucho una acción rellena de color', () => {
    expect(filas).toEqual([]);
  });

  it('los botones desactivados sin motivo no aumentan (BotonConMotivo, title o :loading)', () => {
    const sube = Object.entries(sinMotivo)
      .filter(([f, n]) => n > (BASE_SIN_MOTIVO[f] ?? 0))
      .map(([f, n]) => `${f}: ${n} (base ${BASE_SIN_MOTIVO[f] ?? 0})`);
    expect(sube, 'envuelva el botón en BotonConMotivo con el motivo').toEqual([]);
  });

  it('la base de desactivados sin motivo solo puede bajar', () => {
    const sobra = Object.entries(BASE_SIN_MOTIVO)
      .filter(([f, n]) => (sinMotivo[f] ?? 0) < n)
      .map(([f, n]) => `${f}: ${sinMotivo[f] ?? 0} (base ${n})`);
    expect(sobra, 'baje la base en BASE_SIN_MOTIVO').toEqual([]);
  });
});

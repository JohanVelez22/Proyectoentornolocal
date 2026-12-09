import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parse } from '@vue/compiler-sfc';
import { describe, expect, it } from 'vitest';

/**
 * Q10: el color del botón dice la clase de acción, igual en toda la app (docs/convencion-botones.md).
 *
 * - Quitar / Desinstalar / Borrar / Eliminar  → `type="error"` (rojo; `secondary` si es reversible).
 * - Instalar / Descargar / Guardar / Exportar / Probar / Escuchar / Reproducir → `type="success"`.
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

const ROJO = /(?:^|[^a-zA-Z])(quitar|desinstalar|borrar|eliminar)/i;
const VERDE = /(?:^|[^a-zA-Z])(instalar|descargar|guardar|exportar|probar|escuchar|reproducir)/i;

export function clase(etiqueta: string): 'rojo' | 'verde' | 'ambas' | null {
  const r = ROJO.test(etiqueta);
  const v = VERDE.test(etiqueta);
  return r && v ? 'ambas' : r ? 'rojo' : v ? 'verde' : null;
}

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
          (c === 'verde' && !tipos.has('success'));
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

  it('Quitar/Desinstalar/Borrar/Eliminar son error; Instalar/Descargar/Guardar/Exportar/Probar/Escuchar/Reproducir son success', () => {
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

  it('el clasificador distingue las dos clases', () => {
    expect(clase('{{ t.quitar }}')).toBe('rojo');
    expect(clase('{{ t.desinstalarYBorrar }}')).toBe('rojo');
    expect(clase('{{ t.probarConexion }}')).toBe('verde');
    expect(clase('Guardar')).toBe('verde');
    expect(clase('{{ t.cancelar }}')).toBeNull();
    expect(clase('{{ t.instalar }} / {{ t.quitar }}')).toBe('ambas');
  });
});

/**
 * Qué programas necesita una receta de proyecto nuevo para poder correr de punta a punta (PHP,
 * Composer, Node, Python…). Puro: lo usan `crearProyecto` (comprueba antes de crear nada) y la
 * ventana (lista de requisitos con «Instalar lo que falta»).
 *
 * En un equipo limpio lo normal es que falte algo: sin esta comprobación, la carpeta y el sitio se
 * creaban y la receta fallaba a la mitad («Composer no está instalado»).
 */
import type { ElementoPlan } from '../primerosPasos/estado';
import { esServicioPrimerosPasos, type ServicioPrimerosPasos } from '../primerosPasos/perfiles';
import type { TipoRuntime } from '../runtimes/runtimes';
import type { ServidorWeb } from '../tipos';
import type { PasoReceta } from './config';
import { esPlantillaCli, PLANTILLAS_CLI } from './generadores/cli';

/** Herramientas que una receta puede necesitar. Git no está: los generadores no lo usan. */
export const HERRAMIENTAS_PROYECTO = [
  'php',
  'composer',
  'node',
  'python',
  'go',
  'rust',
  'dotnet',
  'ruby',
] as const;
export type HerramientaProyecto = (typeof HERRAMIENTAS_PROYECTO)[number];

/** Nombre de marca de cada herramienta (no se traduce). */
export const NOMBRE_HERRAMIENTA: Readonly<Record<HerramientaProyecto, string>> = {
  php: 'PHP',
  composer: 'Composer',
  node: 'Node',
  python: 'Python',
  go: 'Go',
  rust: 'Rust',
  dotnet: '.NET',
  ruby: 'Ruby',
};

const esHerramienta = (v: unknown): v is HerramientaProyecto =>
  typeof v === 'string' && (HERRAMIENTAS_PROYECTO as readonly string[]).includes(v);

/** Programa de un paso `comando` (`npm`, `php`…) → herramienta que lo pone. */
const DE_PROGRAMA: Readonly<Record<string, HerramientaProyecto>> = {
  php: 'php',
  node: 'node',
  npm: 'node',
  npx: 'node',
  python: 'python',
  go: 'go',
  cargo: 'rust',
  dotnet: 'dotnet',
  ruby: 'ruby',
};

/**
 * Herramientas que necesita la receta, sin repetir y en el orden de `HERRAMIENTAS_PROYECTO`.
 * `runtimes` son los que el sitio pide al crearse (los de un generador o una plantilla).
 */
export function herramientasDeReceta(
  receta: readonly PasoReceta[],
  runtimes: Partial<Record<TipoRuntime, string>> = {},
): HerramientaProyecto[] {
  const n = new Set<HerramientaProyecto>();
  for (const p of receta) {
    switch (p.tipo) {
      case 'crear-desde-composer':
      case 'composer-install':
      case 'composer-requerir':
        n.add('php');
        n.add('composer');
        break;
      case 'key-generate':
      case 'migrar':
      case 'storage-link':
        n.add('php');
        break;
      case 'npm-ci':
      case 'npm-build':
        n.add('node');
        break;
      case 'python-venv':
      case 'pip-install':
        n.add('python');
        break;
      case 'generar-con-comando': {
        const id = p.args?.plantilla;
        if (esPlantillaCli(id)) n.add(PLANTILLAS_CLI[id].runtime);
        break;
      }
      case 'comando': {
        const c = p.args?.comando;
        const prog = Array.isArray(c) && typeof c[0] === 'string' ? c[0] : '';
        const h = DE_PROGRAMA[prog.toLowerCase().replace(/\.exe$/, '')];
        if (h) n.add(h);
        break;
      }
      default:
        break;
    }
  }
  for (const r of Object.keys(runtimes)) if (esHerramienta(r)) n.add(r);
  return HERRAMIENTAS_PROYECTO.filter((h) => n.has(h));
}

/** Motores de base de datos que un proyecto puede pedir y la instalación guiada sabe poner. */
export const MOTORES_PROYECTO = ['mysql', 'mariadb', 'postgresql'] as const;
export type MotorProyecto = (typeof MOTORES_PROYECTO)[number];

/** Un requisito de un proyecto nuevo: listo, se instala desde el catálogo, o hay que ir a instalarlo. */
export interface RequisitoProyecto {
  /** Una herramienta, el servidor web o (al importar un proyecto) el motor de su base. */
  servicio: HerramientaProyecto | ServidorWeb | MotorProyecto;
  /**
   * `listo`: hay una versión instalada; `instalar`: se instalará `version` (con huella oficial);
   * `sin_version`: el catálogo no responde o no tiene una versión con huella (sin conexión);
   * `manual`: falta y se instala desde Servicios (no está en la instalación guiada).
   */
  estado: 'listo' | 'instalar' | 'sin_version' | 'manual';
  version: string | null;
  rama: string | null;
  bytes: number | null;
}

export interface DepsRequisitos {
  /** `planPrimerosPasos` (lo instalado y la versión con huella que se instalaría). */
  plan: (servicios: ServicioPrimerosPasos[]) => Promise<ElementoPlan[]>;
  instalados: (servicio: string) => Promise<string[]>;
}

/**
 * Requisitos de un proyecto nuevo, en el orden en que se instalan: el servidor web (Nginx si no
 * hay ninguno), PHP antes que Composer, y luego los runtimes. Solo lee: no descarga nada.
 */
export async function requisitosProyecto(
  herramientas: readonly (HerramientaProyecto | MotorProyecto)[],
  d: DepsRequisitos,
): Promise<RequisitoProyecto[]> {
  const ver = (s: string): Promise<string[]> => d.instalados(s).catch(() => [] as string[]);
  const [nginx, apache] = await Promise.all([ver('nginx'), ver('apache')]);
  const servidor: ServidorWeb = nginx.length === 0 && apache.length > 0 ? 'apache' : 'nginx';
  const lista: RequisitoProyecto['servicio'][] = [servidor, ...herramientas];
  const guiados: ServicioPrimerosPasos[] = [];
  for (const s of lista) if (esServicioPrimerosPasos(s)) guiados.push(s);
  const plan = new Map((await d.plan(guiados)).map((e) => [e.servicio as string, e]));
  return Promise.all(
    lista.map(async (servicio): Promise<RequisitoProyecto> => {
      const e = plan.get(servicio);
      if (e) return { ...e, servicio };
      const ya = await ver(servicio);
      return {
        servicio,
        estado: ya.length > 0 ? 'listo' : 'manual',
        version: [...ya].sort().at(-1) ?? null,
        rama: null,
        bytes: null,
      };
    }),
  );
}

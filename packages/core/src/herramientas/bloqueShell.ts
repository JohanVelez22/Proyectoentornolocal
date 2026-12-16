import { ErrorWolf } from '../errores';

/**
 * Tema de Oh My Zsh / Oh My Bash en `~/.zshrc` y `~/.bashrc` de una distribución de WSL (G2t),
 * dentro de un bloque entre marcas de WolfCore Dev.
 *
 * El bloque solo asigna la variable del tema (`ZSH_THEME` / `OSH_THEME`) y va justo ANTES de la
 * línea que carga el framework: la plantilla oficial ya la asigna más arriba y la última asignación
 * gana. Así no se ejecuta nada nuevo ni se carga el tema dos veces. El nombre del tema se valida
 * (letras, números, punto, guion y guion bajo) y además el núcleo lo compara con los temas que
 * hay instalados en la distribución. Texto con fin de línea LF: un archivo con CRLF no se toca.
 */
export type ProgramaShell = 'ohmyzsh' | 'ohmybash';

interface ConfShell {
  nombre: string;
  variable: string;
  cargador: RegExp;
}

const CONF: Record<ProgramaShell, ConfShell> = {
  ohmyzsh: {
    nombre: 'Oh My Zsh',
    variable: 'ZSH_THEME',
    cargador: /^\s*(?:source|\.)\s+["']?\$\{?ZSH\}?["']?\/oh-my-zsh\.sh["']?\s*(?:#.*)?$/,
  },
  ohmybash: {
    nombre: 'Oh My Bash',
    variable: 'OSH_THEME',
    cargador: /^\s*(?:source|\.)\s+["']?\$\{?OSH\}?["']?\/oh-my-bash\.sh["']?\s*(?:#.*)?$/,
  },
};

const BOM = String.fromCharCode(0xfeff);
const NOMBRE_TEMA = /^[A-Za-z0-9][A-Za-z0-9._-]{0,40}$/;

export type AccionShell = 'agregar' | 'reemplazar' | 'quitar' | 'sin_cambios';

export const nombreTemaShellValido = (t: unknown): t is string =>
  typeof t === 'string' && NOMBRE_TEMA.test(t);

const marcaInicio = (p: ProgramaShell): string =>
  `# >>> WolfCore Dev: ${CONF[p].nombre} (no editar a mano) >>>`;
const marcaFin = (p: ProgramaShell): string => `# <<< WolfCore Dev: ${CONF[p].nombre} <<<`;

/** El bloque (LF, termina en salto de línea). */
export function bloqueShell(programa: ProgramaShell, tema: string): string {
  if (!nombreTemaShellValido(tema)) {
    throw new ErrorWolf('ia.argumento_invalido', 'Argumento no válido: tema', { campo: 'tema' });
  }
  return `${marcaInicio(programa)}\n${CONF[programa].variable}="${tema}"\n${marcaFin(programa)}\n`;
}

function ilegible(archivo: string): ErrorWolf {
  return new ErrorWolf(
    'agentes.config_ilegible',
    `No se pudo interpretar ${archivo}; no se modificó.`,
    { archivo, motivo: 'invalido' },
  );
}

function ubicar(
  lineas: string[],
  programa: ProgramaShell,
  archivo: string,
): { ini: number; fin: number } | null {
  const pi = `# >>> WolfCore Dev: ${CONF[programa].nombre}`;
  const pf = `# <<< WolfCore Dev: ${CONF[programa].nombre}`;
  const inicios: number[] = [];
  const fines: number[] = [];
  lineas.forEach((l, i) => {
    const t = l.trim();
    if (t.startsWith(pi) && t.endsWith('>>>')) inicios.push(i);
    else if (t.startsWith(pf) && t.endsWith('<<<')) fines.push(i);
  });
  if (inicios.length === 0 && fines.length === 0) return null;
  if (inicios.length !== 1 || fines.length !== 1 || inicios[0]! > fines[0]!) {
    throw new ErrorWolf(
      'ia.reglas_marcas_rotas',
      `Las marcas de WolfCore Dev de ${archivo} están incompletas o repetidas.`,
      { archivo },
    );
  }
  return { ini: inicios[0]!, fin: fines[0]! };
}

/**
 * Lo que alguien escribió a mano ENTRE las marcas (todo lo que no sea la asignación del tema ni una
 * línea en blanco). El bloque es de WolfCore Dev, pero esas líneas no: al quitarlo o reescribirlo
 * se conservan, fuera del bloque y en el mismo sitio, en vez de borrarse con él.
 */
function ajenas(
  lineas: string[],
  donde: { ini: number; fin: number },
  programa: ProgramaShell,
): string[] {
  const propia = new RegExp(`^\\s*${CONF[programa].variable}=`);
  return lineas.slice(donde.ini + 1, donde.fin).filter((l) => l.trim() !== '' && !propia.test(l));
}

/**
 * Pone (con `tema`) o quita (con `null`) el bloque. Sin el archivo, con CRLF o sin la línea que
 * carga el framework no se escribe nada (`agentes.config_ilegible`).
 */
export function calcularShell(
  actual: string | null,
  programa: ProgramaShell,
  tema: string | null,
  archivo: string,
): { texto: string; accion: AccionShell } {
  if (tema === null && actual === null) return { texto: '', accion: 'sin_cambios' };
  if (actual === null || actual.includes('\r')) throw ilegible(archivo);
  const bom = actual.startsWith(BOM) ? BOM : '';
  const lineas = actual.slice(bom.length).split('\n');
  const donde = ubicar(lineas, programa, archivo);
  if (tema === null) {
    if (donde === null) return { texto: actual, accion: 'sin_cambios' };
    lineas.splice(donde.ini, donde.fin - donde.ini + 1, ...ajenas(lineas, donde, programa));
    return { texto: bom + lineas.join('\n'), accion: 'quitar' };
  }
  const bloque = bloqueShell(programa, tema).replace(/\n$/, '').split('\n');
  if (donde !== null) {
    lineas.splice(
      donde.ini,
      donde.fin - donde.ini + 1,
      ...bloque,
      ...ajenas(lineas, donde, programa),
    );
    const texto = bom + lineas.join('\n');
    return { texto, accion: texto === actual ? 'sin_cambios' : 'reemplazar' };
  }
  const carga = lineas.findIndex((l) => CONF[programa].cargador.test(l));
  if (carga < 0) throw ilegible(archivo);
  lineas.splice(carga, 0, ...bloque);
  return { texto: bom + lineas.join('\n'), accion: 'agregar' };
}

/** Tema que puso WolfCore en el bloque (null si no hay bloque). */
export function temaDeBloqueShell(texto: string | null, programa: ProgramaShell): string | null {
  if (texto === null) return null;
  const lineas = texto.replace(/\r/g, '').split('\n');
  let dentro = false;
  for (const l of lineas) {
    const t = l.trim();
    if (t.startsWith(`# >>> WolfCore Dev: ${CONF[programa].nombre}`) && t.endsWith('>>>')) {
      dentro = true;
    } else if (dentro && t.startsWith(`# <<< WolfCore Dev: ${CONF[programa].nombre}`)) {
      return null;
    } else if (dentro) {
      const m = new RegExp(`^${CONF[programa].variable}="([^"]+)"$`).exec(t);
      if (m && nombreTemaShellValido(m[1])) return m[1];
    }
  }
  return null;
}

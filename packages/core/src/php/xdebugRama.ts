import type { ExtensionPhpCatalogo, VarianteExtensionPhp } from '../catalogo/catalogo';
import { ErrorWolf } from '../errores';
import { MODOS_XDEBUG } from '../tipos';
import { cambiarExtension, extensionesActivas } from './extensiones';
import { valoresDe } from './ini';

/**
 * Xdebug de una versión de PHP entera (G3c): un interruptor que escribe en el php.ini de WolfCore
 * de esa rama un bloque propio entre marcas y reinicia sus php-cgi (con la prueba, la copia con
 * fecha, la escritura atómica y la vuelta atrás de `IniPhp.guardar`). Es distinto del Xdebug por
 * sitio (`xdebug.ts`), que solo carga el pool propio de un proyecto.
 *
 * La DLL sale SOLO del catálogo (`catalogo.extensionesPhp`): URL fija de xdebug.org y la huella
 * SHA-256 que xdebug.org publica junto a cada DLL de Windows en https://xdebug.org/download
 * (atributo «SHA256: …» de cada enlace). Si la compilación instalada (TS/NTS, VS, x64) no tiene
 * entrada con huella, falla con `catalogo.sin_huella` sin descargar nada; nunca se calcula la
 * huella descargando ni se instala «sin huella». Con una php_xdebug.dll ya presente en ext/ (la
 * copió el usuario), el interruptor funciona sin catálogo.
 */

export type ModoXdebug = (typeof MODOS_XDEBUG)[number];

/** Ajustes del interruptor por versión (lo que el usuario puede cambiar). */
export interface AjustesXdebugRama {
  modo: ModoXdebug[];
  inicio: 'trigger' | 'yes';
  puerto: number;
}

/** Por defecto: depurar y avisos de desarrollo, solo con disparador, puerto 9003. */
export const XDEBUG_RAMA_POR_DEFECTO: AjustesXdebugRama = {
  modo: ['debug', 'develop'],
  inicio: 'trigger',
  puerto: 9003,
};

export interface EstadoXdebugRama {
  rama: string;
  /** ¿El php.ini de la rama carga Xdebug ahora (con o sin el bloque de WolfCore)? */
  activo: boolean;
  /** ¿Lo cargó el interruptor (bloque propio) o una línea escrita a mano? */
  gestionado: boolean;
  /** ¿Está php_xdebug.dll en ext/ de la rama? */
  dll: boolean;
  /**
   * ¿Se puede descargar con huella oficial para la compilación instalada? null si no se pudo
   * saber cómo está compilado PHP (se sabrá al activarlo).
   */
  descargable: boolean | null;
  /** Versión de Xdebug del catálogo para esa compilación (null si no hay). */
  versionCatalogo: string | null;
  ajustes: AjustesXdebugRama;
  /** ¿Los php-cgi de la rama están encendidos? (activarlo los reinicia) */
  encendida: boolean;
  /**
   * Sitios de la rama con un túnel abierto o compartidos en la red local: con Xdebug activo (y más
   * con `start_with_request=yes`) cualquier visitante puede abrir una sesión de depuración.
   */
  expuestos: string[];
}

export const INICIO_BLOQUE_XDEBUG =
  '; >>> WolfCore Dev: Xdebug de esta versión (lo cambia el interruptor de la app; no editar)';
export const FIN_BLOQUE_XDEBUG = '; <<< WolfCore Dev: Xdebug';

const argumento = (campo: string): ErrorWolf =>
  new ErrorWolf('php.argumento_invalido', `Dato de Xdebug no válido (${campo}).`, { campo });

/** Ajustes que llegan de la interfaz: modos sin repetir, inicio y puerto 1024–65535. */
export function validarAjustesXdebugRama(v: unknown): AjustesXdebugRama {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) throw argumento('xdebug');
  const o = v as Record<string, unknown>;
  if (Object.keys(o).sort().join(',') !== 'inicio,modo,puerto') throw argumento('xdebug');
  if (
    !Array.isArray(o.modo) ||
    o.modo.length === 0 ||
    o.modo.length > MODOS_XDEBUG.length ||
    !o.modo.every((m) => (MODOS_XDEBUG as readonly unknown[]).includes(m))
  ) {
    throw argumento('modo');
  }
  if (!Number.isInteger(o.puerto) || (o.puerto as number) < 1024 || (o.puerto as number) > 65535) {
    throw argumento('puerto');
  }
  if (o.inicio !== 'trigger' && o.inicio !== 'yes') throw argumento('inicio');
  // En el orden de MODOS_XDEBUG: el mismo conjunto da siempre el mismo texto.
  const modos = MODOS_XDEBUG.filter((m) => (o.modo as unknown[]).includes(m));
  return { modo: modos, inicio: o.inicio, puerto: o.puerto as number };
}

/** Líneas del bloque propio (sin saltos de línea finales). */
export function bloqueXdebugRama(a: AjustesXdebugRama): string[] {
  return [
    INICIO_BLOQUE_XDEBUG,
    'zend_extension=xdebug',
    `xdebug.mode=${a.modo.join(',')}`,
    `xdebug.start_with_request=${a.inicio}`,
    'xdebug.client_host=127.0.0.1',
    `xdebug.client_port=${a.puerto}`,
    FIN_BLOQUE_XDEBUG,
  ];
}

/** Quita el bloque propio (todas sus apariciones; uno sin cierre llega hasta el final). */
function sinBloque(lineas: string[]): string[] {
  const res: string[] = [];
  let dentro = false;
  for (const l of lineas) {
    if (l.trim() === INICIO_BLOQUE_XDEBUG) {
      dentro = true;
      // La línea en blanco que se puso delante al encender también se va.
      if (res.length > 0 && res[res.length - 1]!.trim() === '') res.pop();
      continue;
    }
    if (dentro) {
      if (l.trim() === FIN_BLOQUE_XDEBUG) dentro = false;
      continue;
    }
    res.push(l);
  }
  return res;
}

/** Líneas del bloque propio (vacío si no está). */
function lineasDelBloque(lineas: string[]): string[] {
  const i = lineas.findIndex((l) => l.trim() === INICIO_BLOQUE_XDEBUG);
  if (i < 0) return [];
  const fin = lineas.findIndex((l, j) => j > i && l.trim() === FIN_BLOQUE_XDEBUG);
  return lineas.slice(i + 1, fin < 0 ? undefined : fin);
}

/**
 * Texto del php.ini con Xdebug encendido (bloque al final con `ajustes`) o apagado (sin bloque).
 * En los dos casos se comenta cualquier otra línea activa que cargue Xdebug: encendido, para no
 * cargarlo dos veces («already loaded»); apagado, para que de verdad quede apagado. Lo demás del
 * archivo (comentarios, otras extensiones, saltos de línea) no se toca.
 */
export function iniConXdebugRama(texto: string, activo: boolean, a: AjustesXdebugRama): string {
  const salto = texto.includes('\r\n') ? '\r\n' : '\n';
  const base = cambiarExtension(sinBloque(texto.split(/\r?\n/)).join(salto), 'xdebug', false, true);
  if (!activo) return base;
  const lineas = base.split(/\r?\n/);
  // Antes de las líneas vacías del final, con una en blanco delante.
  let i = lineas.length;
  while (i > 0 && lineas[i - 1]!.trim() === '') i--;
  const cola = lineas.slice(i);
  const cuerpo = lineas.slice(0, i);
  return [
    ...cuerpo,
    ...(cuerpo.length ? [''] : []),
    ...bloqueXdebugRama(a),
    ...(cola.length ? cola : ['']),
  ].join(salto);
}

/** Estado leído del texto del ini: si carga Xdebug, si es el bloque propio y sus ajustes. */
export function leerXdebugRama(texto: string): {
  activo: boolean;
  gestionado: boolean;
  ajustes: AjustesXdebugRama;
} {
  const lineas = texto.split(/\r?\n/);
  const bloque = lineasDelBloque(lineas);
  const gestionado = bloque.length > 0;
  const activo = extensionesActivas(texto).has('xdebug');
  const v = valoresDe(gestionado ? bloque.join('\n') : texto, [
    'xdebug.mode',
    'xdebug.start_with_request',
    'xdebug.client_port',
  ]);
  const modos = (v['xdebug.mode'] ?? '')
    .split(',')
    .map((m) => m.trim())
    .filter((m): m is ModoXdebug => (MODOS_XDEBUG as readonly string[]).includes(m));
  const puerto = Number(v['xdebug.client_port']);
  return {
    activo,
    gestionado,
    ajustes: {
      modo: modos.length
        ? MODOS_XDEBUG.filter((m) => modos.includes(m))
        : [...XDEBUG_RAMA_POR_DEFECTO.modo],
      inicio: v['xdebug.start_with_request'] === 'yes' ? 'yes' : 'trigger',
      puerto:
        Number.isInteger(puerto) && puerto >= 1024 && puerto <= 65535
          ? puerto
          : XDEBUG_RAMA_POR_DEFECTO.puerto,
    },
  };
}

/** Configuración de VS Code (extensión PHP Debug) para escuchar a Xdebug en 127.0.0.1. */
export function launchJsonXdebug(nombre: string, puerto: number): string {
  const config = {
    version: '0.2.0',
    configurations: [
      {
        name: `WolfCore Xdebug (${nombre})`,
        type: 'php',
        request: 'launch',
        port: puerto,
        hostname: '127.0.0.1',
      },
    ],
  };
  return `${JSON.stringify(config, null, 2)}\n`;
}

export interface DepsXdebugRama {
  ini: {
    leer(rama: string): Promise<string>;
    guardar(rama: string, nuevo: string): Promise<{ respaldo: string }>;
  };
  extensiones: {
    tieneDll(rama: string, nombre: string): boolean;
    variante(rama: string): Promise<VarianteExtensionPhp>;
    instalarArchivo(rama: string, nombre: string): Promise<{ cambiada: boolean }>;
  };
  catalogo: readonly ExtensionPhpCatalogo[];
  encendida(rama: string): boolean;
  /** Falla rápido si la versión se está cambiando (actualización de parche). */
  guardia?: { exigir(rama: string): void };
  /** Dominios de los sitios de la rama con un túnel abierto o compartidos en la red local. */
  expuestos?: (rama: string) => Promise<string[]>;
}

const sinHuella = (rama: string): ErrorWolf =>
  new ErrorWolf(
    'catalogo.sin_huella',
    `No hay una DLL de Xdebug con huella oficial para la compilación de PHP ${rama}.`,
    { servicio: 'Xdebug', version: `PHP ${rama}` },
  );

/** Interruptor de Xdebug por versión de PHP. */
export class XdebugRama {
  /** Variante de cada rama ya consultada (`php -n -i` cuesta; no cambia sin reinstalar). */
  private readonly variantes = new Map<string, VarianteExtensionPhp | null>();

  constructor(private readonly d: DepsXdebugRama) {}

  private async varianteDe(rama: string): Promise<VarianteExtensionPhp | null> {
    if (!this.variantes.has(rama)) {
      const v = await this.d.extensiones.variante(rama).catch(() => null);
      this.variantes.set(rama, v);
      return v;
    }
    return this.variantes.get(rama) ?? null;
  }

  /** Entrada del catálogo para la compilación instalada (null si no la hay o no se sabe). */
  private async entrada(
    rama: string,
  ): Promise<{ variante: VarianteExtensionPhp | null; e: ExtensionPhpCatalogo | null }> {
    const delaRama = this.d.catalogo.filter((c) => c.nombre === 'xdebug' && c.rama === rama);
    if (delaRama.length === 0) return { variante: null, e: null };
    const variante = await this.varianteDe(rama);
    return { variante, e: delaRama.find((c) => c.variante === variante) ?? null };
  }

  async estado(rama: string): Promise<EstadoXdebugRama> {
    const texto = await this.d.ini.leer(rama);
    const l = leerXdebugRama(texto);
    const hay = this.d.catalogo.some((c) => c.nombre === 'xdebug' && c.rama === rama);
    const { variante, e } = await this.entrada(rama);
    return {
      rama,
      activo: l.activo,
      gestionado: l.gestionado,
      dll: this.d.extensiones.tieneDll(rama, 'xdebug'),
      descargable: !hay ? false : variante === null ? null : e !== null,
      versionCatalogo: e?.version ?? null,
      ajustes: l.ajustes,
      encendida: this.d.encendida(rama),
      expuestos: (await this.d.expuestos?.(rama).catch(() => [])) ?? [],
    };
  }

  /**
   * Enciende o apaga Xdebug en la rama. Encenderlo sin la DLL la descarga antes del catálogo
   * (con su huella; sin entrada para esta compilación, `catalogo.sin_huella`). El ini se guarda
   * con `IniPhp.guardar`: prueba con `php -v`, copia con fecha, escritura atómica, reinicio de
   * los php-cgi de la rama y vuelta atrás si no responden.
   */
  async cambiar(rama: string, activo: unknown, ajustes: unknown): Promise<EstadoXdebugRama> {
    // Falla rápido si la versión se está cambiando (actualización de parche).
    this.d.guardia?.exigir(rama);
    if (typeof activo !== 'boolean') throw argumento('activo');
    const a = validarAjustesXdebugRama(ajustes);
    // Un cambio a la vez por rama: dos interruptores seguidos no se pisan el php.ini.
    const previo = this.colas.get(rama) ?? Promise.resolve();
    const p = previo.then(
      () => this.cambiarEnCola(rama, activo, a),
      () => this.cambiarEnCola(rama, activo, a),
    );
    this.colas.set(
      rama,
      p.catch(() => undefined),
    );
    return p;
  }

  private readonly colas = new Map<string, Promise<unknown>>();

  private async cambiarEnCola(
    rama: string,
    activo: boolean,
    a: AjustesXdebugRama,
  ): Promise<EstadoXdebugRama> {
    if (activo && !this.d.extensiones.tieneDll(rama, 'xdebug')) {
      const { e } = await this.entrada(rama);
      if (!e) throw sinHuella(rama);
      try {
        await this.d.extensiones.instalarArchivo(rama, 'xdebug');
      } catch (err) {
        if (
          err instanceof ErrorWolf &&
          (err.codigo === 'php.sin_variante' || err.codigo === 'php.extension_no_catalogo')
        ) {
          throw sinHuella(rama);
        }
        throw err;
      }
    }
    // Se lee después de la descarga: mientras tanto el php.ini pudo cambiar (editor, extensiones).
    const texto = await this.d.ini.leer(rama);
    const nuevo = iniConXdebugRama(texto, activo, a);
    if (nuevo !== texto) await this.d.ini.guardar(rama, nuevo);
    return this.estado(rama);
  }
}

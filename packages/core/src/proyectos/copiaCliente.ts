import { mkdir, rmdir } from 'node:fs/promises';
import path from 'node:path';
import { type ObjetivoBd } from '../bd/basesDeDatos';
import { validarNombreBd } from '../bd/clienteMysql';
import type { MotorBd } from '../bd/env';
import { usuarioDeProyecto } from '../bd/usuarioProyecto';
import { ErrorWolf } from '../errores';
import type { Rutas } from '../rutas';
import { mensajeProblemaDominio, problemaDominio, sufijoValido } from '../sitios/sufijos';
import { TIPOS_CON_PHP, type IdInstancia, type Sitio, type TipoSitio } from '../tipos';
import type { PasoReceta } from './config';
import {
  validarCarpetaNueva,
  validarNombreProyecto,
  type OpcionesCrearProyecto,
  type ResultadoCrearProyecto,
} from './crear';
import { existe } from './archivos';
import { dominioDe, paso } from './generadores/comun';
import { mismaBase } from './pasos/bd';
import type { SecretosReceta } from './pasos';
import type { EstadoReceta, ResultadoReceta } from './recetas';

/** `campo` es un nombre corto y legible: nombre, carpeta, sufijo, base, origen. */
const invalido = (campo: string, texto: string): ErrorWolf =>
  new ErrorWolf('proyectos.argumento_invalido', texto, { campo });

const INSTANCIA = /^(mysql|mariadb|postgresql|mongodb)@[0-9a-z][0-9a-z.]{0,15}$/;

/** Lo que pide «Nueva copia para un cliente». */
export interface PedidoCopiaCliente {
  /** Proyecto del equipo cuyo código se copia. */
  origenSitioId: string;
  /** Nombre del proyecto nuevo (minúsculas, dígitos y guiones). */
  nombre: string;
  /** Carpeta del proyecto nuevo (absoluta y termina en el nombre). */
  carpeta: string;
  sufijo?: string;
  dominioPublico?: true;
  /** Base nueva y vacía para el cliente; null = sin base (se configura luego). */
  base: { instancia: IdInstancia | null; nombre: string; motor?: MotorBd } | null;
  /** Instalar dependencias (composer/npm) tras copiar; por defecto true. */
  instalarDependencias?: boolean;
}

export interface DepsCopiaCliente {
  rutas: Pick<Rutas, 'base'>;
  /** El proyecto de origen tal como está guardado; lanza si no existe. */
  sitioOrigen: (id: string) => Promise<Sitio>;
  crearSitio: (
    datos: Omit<Sitio, 'id'>,
    receta: readonly PasoReceta[],
  ) => Promise<{ sitio: Sitio }>;
  ejecutarReceta: (
    sitioId: string,
    receta: PasoReceta[],
    secretos?: SecretosReceta,
  ) => Promise<ResultadoReceta>;
  estadoReceta: (sitioId: string) => {
    pasos: { tipo: string; estado: string; marcas?: string[] }[];
  };
  sitios: () => Promise<Sitio[]>;
  basesDe: (objetivo: ObjetivoBd) => Promise<string[]>;
  phpInstaladas: () => Promise<string[]>;
  confiar: (sitioId: string) => Promise<unknown>;
  /** ¿Existe este archivo? (por defecto, el del sistema). Solo lo cambian las pruebas. */
  existe?: (ruta: string) => Promise<boolean>;
}

/** Motor de base por defecto según el tipo del proyecto de origen. */
function motorPorTipo(tipo: TipoSitio): MotorBd {
  return tipo === 'fastapi' ? 'postgresql' : 'mysql';
}

/** Argumentos de base para los pasos (el usuario propio es solo el nombre; la clave va por secretos). */
function argsBaseCopia(
  base: NonNullable<PedidoCopiaCliente['base']>,
  motor: MotorBd,
): Record<string, unknown> {
  return {
    ...(base.instancia ? { instancia: base.instancia } : { motor }),
    base: base.nombre,
    ...(motor !== 'mongodb' ? { usuario: usuarioDeProyecto(base.nombre) } : {}),
  };
}

/**
 * Receta de una copia para un cliente: copiar el código, instalar dependencias, crear la base vacía,
 * el `.env` nuevo (desde el `.env.example` copiado), la clave y las migraciones (Laravel), enlazar el
 * almacenamiento y crear el sitio. El tipo y el PHP son los del proyecto de origen.
 */
export function pasosCopiaCliente(
  origen: Sitio,
  p: Pick<PedidoCopiaCliente, 'nombre' | 'sufijo' | 'base'>,
  o: { motor: MotorBd | null; conComposer: boolean; conNpm: boolean },
): PasoReceta[] {
  const tipo = origen.tipo;
  const esLaravel = tipo === 'laravel';
  const dominio = dominioDe(p.nombre, p.sufijo);
  const argsBd = p.base && o.motor ? argsBaseCopia(p.base, o.motor) : {};
  const pasos: PasoReceta[] = [
    paso('copiar-proyecto', 'Copiar el código del proyecto de origen', { origen: origen.carpeta }),
  ];
  if (o.conComposer) {
    pasos.push(paso('composer-install', 'Instalar dependencias de PHP (composer install)'));
  }
  // La base va antes del .env: así el .env nunca apunta a una base que no se pudo crear.
  if (p.base) pasos.push(paso('bd-crear', 'Crear la base de datos', { ...argsBd, nueva: true }));
  pasos.push(
    paso(
      'env-crear',
      'Crear el archivo .env',
      p.base
        ? argsBd
        : esLaravel
          ? { valores: { SESSION_DRIVER: 'file', CACHE_STORE: 'file', QUEUE_CONNECTION: 'sync' } }
          : {},
    ),
  );
  if (esLaravel) pasos.push(paso('key-generate', 'Generar la clave de la aplicación'));
  if (p.base && esLaravel) pasos.push(paso('migrar', 'Migrar la base de datos'));
  if (o.conNpm) {
    pasos.push(paso('npm-ci', 'Instalar dependencias de Node (npm ci)'));
    // Compilar recursos es opcional: si el proyecto no tiene «build», no debe tumbar la copia.
    pasos.push({ ...paso('npm-build', 'Compilar recursos (npm run build)'), opcional: true });
  }
  if (esLaravel) pasos.push(paso('storage-link', 'Enlazar el almacenamiento (storage:link)'));
  pasos.push(
    paso('sitio-crear', `Crear el sitio ${dominio}`, {
      tipo,
      dominio,
      ...(origen.php ? { php: origen.php } : {}),
      https: true,
    }),
  );
  return pasos;
}

/**
 * «Nueva copia para un cliente»: crea un proyecto nuevo con el CÓDIGO de otro proyecto del equipo,
 * una base vacía y un `.env` nuevo. Nunca copia datos, secretos ni dependencias reinstalables: el
 * cliente empieza en blanco. Valida todo antes de tocar nada; si falla antes de la receta, deshace
 * solo la carpeta vacía; si un paso falla, conserva lo hecho y la receta para reintentar.
 */
export async function copiarParaCliente(
  d: DepsCopiaCliente,
  p: PedidoCopiaCliente,
  o: OpcionesCrearProyecto = {},
): Promise<ResultadoCrearProyecto> {
  const origen = await d.sitioOrigen(p.origenSitioId);
  const existeEn = d.existe ?? existe;
  if (!(await existeEn(origen.carpeta))) {
    throw new ErrorWolf(
      'proyectos.carpeta_invalida',
      'La carpeta del proyecto de origen no existe: no se puede copiar.',
    );
  }

  const nombre = validarNombreProyecto(p.nombre);
  if (p.sufijo !== undefined && (typeof p.sufijo !== 'string' || !sufijoValido(p.sufijo))) {
    throw invalido('sufijo', 'La extensión del dominio no es válida.');
  }
  if (p.dominioPublico !== undefined && p.dominioPublico !== true) {
    throw invalido('dominioPublico', 'La confirmación del dominio público no es válida.');
  }
  const dominio = dominioDe(nombre, p.sufijo);
  const problema = problemaDominio(dominio, { publicoConfirmado: p.dominioPublico === true });
  if (problema) {
    throw new ErrorWolf(
      problema === 'confirmar_publico'
        ? 'sitios.dominio_publico_sin_confirmar'
        : 'sitios.dominio_invalido',
      mensajeProblemaDominio(problema, dominio),
      { dominio },
    );
  }

  const existentes = await d.sitios();
  const { crear } = await validarCarpetaNueva(
    p.carpeta,
    nombre,
    d.rutas.base,
    existentes.map((s) => ({ carpeta: s.carpeta, dominio: s.dominio })),
  );
  const carpeta = p.carpeta.replace(/[\\/]+$/, '');
  if (path.resolve(carpeta).toLowerCase() === path.resolve(origen.carpeta).toLowerCase()) {
    throw invalido('carpeta', 'La carpeta nueva no puede ser la del proyecto de origen.');
  }
  if (existentes.some((s) => s.dominio === dominio || s.alias.includes(dominio))) {
    throw new ErrorWolf(
      'proyectos.dominio_existe',
      `Ya existe un sitio con el dominio ${dominio}`,
      {
        dominio,
      },
    );
  }

  // PHP del proyecto de origen: debe seguir instalado.
  if (TIPOS_CON_PHP.includes(origen.tipo) && origen.php) {
    const instaladas = await d.phpInstaladas();
    if (!instaladas.includes(origen.php)) {
      throw new ErrorWolf(
        'proyectos.php_no_instalado',
        `PHP ${origen.php} no está instalado. Instálelo desde Servicios.`,
        { version: origen.php },
      );
    }
  }

  // Base nueva y vacía: motor coherente, nombre válido y que no exista ya.
  let motor: MotorBd | null = null;
  if (p.base) {
    if (p.base.instancia !== null && !INSTANCIA.test(p.base.instancia)) {
      throw invalido('base', 'La instancia de la base de datos no es válida.');
    }
    motor = p.base.instancia
      ? (p.base.instancia.split('@')[0] as MotorBd)
      : (p.base.motor ?? motorPorTipo(origen.tipo));
    if (typeof p.base.nombre !== 'string') {
      throw invalido('base', 'El nombre de la base no es válido.');
    }
    if (motor !== 'mongodb') {
      try {
        validarNombreBd(p.base.nombre);
      } catch (e) {
        throw invalido(
          'base',
          e instanceof Error ? e.message : 'El nombre de la base no es válido.',
        );
      }
    } else if (!/^[A-Za-z0-9_-]{1,63}$/.test(p.base.nombre)) {
      throw invalido('base', 'El nombre de la base no es válido.');
    }
    const objetivo: ObjetivoBd = p.base.instancia ?? motor;
    const bases = await d.basesDe(objetivo);
    if (bases.some((b) => mismaBase(motor!, b, p.base!.nombre))) {
      throw new ErrorWolf(
        'proyectos.base_existe',
        `La base ${p.base.nombre} ya existe: elija otro nombre.`,
        { nombre: p.base.nombre },
      );
    }
  }

  // Dependencias: según lo que tenga el proyecto de origen.
  const instalar = p.instalarDependencias !== false;
  const conComposer = instalar && (await existeEn(path.join(origen.carpeta, 'composer.json')));
  const conNpm = instalar && (await existeEn(path.join(origen.carpeta, 'package.json')));

  const receta = pasosCopiaCliente(
    origen,
    { nombre, sufijo: p.sufijo, base: p.base },
    {
      motor,
      conComposer,
      conNpm,
    },
  );

  const conUsuarioPropio = receta.some((x) => typeof x.args?.usuario === 'string');
  if (conUsuarioPropio && !o.secretos?.claveBd) {
    throw new ErrorWolf(
      'proyectos.clave_bd_falta',
      'Falta la clave del usuario de la base del proyecto: no se creó nada.',
      { usuario: usuarioDeProyecto(p.base!.nombre) },
    );
  }

  let creaCarpeta = false;
  if (crear) {
    await mkdir(carpeta);
    creaCarpeta = true;
  }
  let sitio: Sitio;
  try {
    const datos: Omit<Sitio, 'id'> = {
      nombre,
      dominio,
      alias: [],
      carpeta,
      tipo: origen.tipo,
      php: origen.php ?? null,
      puertoProxy: null,
      reglasExtra: '',
      urlBaseVar: origen.urlBaseVar ?? null,
      datosReales: false,
      nota: '',
      https: true,
      redirigirHttps: false,
      ...(p.dominioPublico === true ? { dominioPublico: true } : {}),
      // El usuario pidió esta copia de su propio proyecto: la receta es de confianza.
      confiado: true,
      git: null,
      procesos: [],
      runtimes: { ...(origen.runtimes ?? {}) },
      ...(origen.raizWeb ? { raizWeb: origen.raizWeb } : {}),
      ...(origen.servidorWeb ? { servidorWeb: origen.servidorWeb } : {}),
    };
    sitio = (await d.crearSitio(datos, receta)).sitio;
  } catch (e) {
    if (creaCarpeta) await rmdir(carpeta).catch(() => undefined);
    throw e;
  }

  let resultado: ResultadoReceta;
  try {
    if (conUsuarioPropio) await o.alCrearSitio?.(sitio.id);
    resultado = await d.ejecutarReceta(sitio.id, receta, o.secretos);
  } catch (e) {
    resultado = { estado: 'error', mensaje: e instanceof Error ? e.message : String(e) };
  }
  if (resultado.estado === 'lista') await d.confiar(sitio.id).catch(() => undefined);

  const pasos = d.estadoReceta(sitio.id).pasos;
  const baseCreada =
    p.base &&
    pasos.some(
      (x) => x.tipo === 'bd-crear' && x.estado === 'listo' && x.marcas?.includes('base-creada'),
    )
      ? p.base.nombre
      : null;
  return {
    sitio,
    receta: resultado,
    creado: { carpeta: true, base: baseCreada, sitio: sitio.id },
    avisos: [],
    ...(o.sinUsuarioPropio && conUsuarioPropio ? { sinUsuarioPropio: true } : {}),
  };
}

/* ───── Deshacer lo que creó una copia ───── */

/**
 * Lo que hay que deshacer: SOLO el id del sitio. El renderer no decide qué base se borra: el núcleo
 * la deduce de la receta de ESE sitio (ver `deshacerCopia`). Así un renderer con fallos o
 * comprometido no puede pedir borrar una base ajena.
 */
export interface PedidoDeshacerCopia {
  sitioId: string;
}

export interface DepsDeshacerCopia {
  sitioPorId: (id: string) => Promise<Sitio | undefined> | Sitio | undefined;
  sitios: () => Promise<readonly Sitio[]> | readonly Sitio[];
  /** Estado de la receta del sitio: de ahí sale, con pruebas, qué base creó la copia. */
  estadoReceta: (sitioId: string) => EstadoReceta;
  /** ¿La base pertenece a algún sitio con datos reales? Ante la duda, sí (nunca se borra de más). */
  baseDeDatosReales: (objetivo: ObjetivoBd, nombre: string) => Promise<boolean> | boolean;
  borrarBase: (objetivo: ObjetivoBd, nombre: string) => Promise<void>;
  borrarSitio: (id: string) => Promise<void>;
  borrarCarpeta: (ruta: string) => Promise<void>;
}

/** `a` es la misma carpeta que `b`, o `b` está dentro de `a`. */
function contiene(a: string, b: string): boolean {
  const rel = path.relative(a, b);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

/**
 * La base que creó la copia, deducida de SU receta: el paso `bd-crear` en estado `listo` con la
 * marca `base-creada` (la base nació en la copia, no existía antes), y sus args. null si la copia no
 * creó ninguna base. Nunca se confía en un nombre que venga de fuera del núcleo.
 */
function baseCreadaPorReceta(
  receta: EstadoReceta,
): { objetivo: ObjetivoBd; nombre: string } | null {
  const paso = receta.pasos.find(
    (x) => x.tipo === 'bd-crear' && x.estado === 'listo' && x.marcas?.includes('base-creada'),
  );
  if (!paso) return null;
  const a: Record<string, unknown> = paso.args ?? {};
  const nombre = typeof a['base'] === 'string' ? a['base'] : null;
  const objetivo =
    typeof a['instancia'] === 'string'
      ? a['instancia']
      : typeof a['motor'] === 'string'
        ? a['motor']
        : null;
  if (!nombre || !objetivo) return null;
  return { objetivo: objetivo as ObjetivoBd, nombre };
}

/**
 * Deshace una copia a medias o recién hecha: retira SOLO lo que la receta creó (la base nueva, el
 * sitio y su carpeta). Rechaza un proyecto con datos reales y, por seguridad, cualquier carpeta que
 * tenga dentro otro proyecto: así el origen —y cualquier otro sitio— queda intacto.
 */
export async function deshacerCopia(d: DepsDeshacerCopia, p: PedidoDeshacerCopia): Promise<void> {
  const sitio = await d.sitioPorId(p.sitioId);
  if (!sitio) {
    throw new ErrorWolf('proyectos.no_existe', 'El proyecto que se quería deshacer ya no existe.');
  }
  if (sitio.datosReales) {
    throw new ErrorWolf(
      'proyectos.argumento_invalido',
      'No se deshace un proyecto con datos reales.',
      {
        campo: 'sitioId',
      },
    );
  }
  // Solo se deshace una copia para un cliente: su receta empieza por `copiar-proyecto`. Un proyecto
  // normal (otra receta, o ninguna) se rechaza, para no borrar su carpeta por un id equivocado.
  const receta = d.estadoReceta(sitio.id);
  if (receta.pasos[0]?.tipo !== 'copiar-proyecto') {
    throw new ErrorWolf(
      'proyectos.argumento_invalido',
      'Solo se deshace una copia para un cliente, no un proyecto normal.',
      { campo: 'sitioId' },
    );
  }
  const carpeta = path.resolve(sitio.carpeta);
  // Ninguna otra carpeta de proyecto puede ser esta ni estar dentro: no se borra nada ajeno.
  for (const otro of await d.sitios()) {
    if (otro.id === sitio.id) continue;
    if (contiene(carpeta, path.resolve(otro.carpeta))) {
      throw new ErrorWolf(
        'proyectos.carpeta_invalida',
        'La carpeta tiene otro proyecto dentro: no se deshace para no borrarlo.',
      );
    }
  }
  // La base la deduce el núcleo de la receta (no el renderer), y nunca se borra una con datos reales.
  const base = baseCreadaPorReceta(receta);
  if (base && (await d.baseDeDatosReales(base.objetivo, base.nombre))) {
    throw new ErrorWolf(
      'proyectos.argumento_invalido',
      'La base de la copia tiene datos reales: no se borra.',
      { campo: 'base' },
    );
  }
  // Base → sitio → carpeta. La base va primero, mientras el sitio aún está registrado.
  if (base) await d.borrarBase(base.objetivo, base.nombre);
  await d.borrarSitio(sitio.id);
  await d.borrarCarpeta(carpeta);
}

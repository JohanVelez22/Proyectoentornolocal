import { randomBytes } from 'node:crypto';
import {
  copyFile,
  lstat,
  mkdir,
  readdir,
  readFile,
  rename,
  rm,
  rmdir,
  writeFile,
} from 'node:fs/promises';
import path from 'node:path';
import { HOST_LOCAL_BD, instanciaDeBase } from '../../bd/relacionProyectos';
import { DISPOSITIVO_WINDOWS } from '../../copias/archivo';
import { ErrorWolf } from '../../errores';
import { exigirRutaAptaParaConfig } from '../../rutaConfig';
import { validarUrlGit } from '../../git/git';
import { esRutaLocalAbsoluta, esRutaProtegida } from '../../importar/comun';
import { enmascararSecretos } from '../../patronesSecretos';
import { descifrarConFrase, LlaveFrase } from '../../perfiles/cifrado';
import type { VolcadosBase } from '../../perfiles/tipos';
import { leerZonaOrigen, PropagadorOrigen } from '../../plataforma/marcaOrigen';
import {
  mensajeProblemaDominio,
  problemaDominio,
  sinSufijo,
  sufijoDe,
  sufijoPideConfirmacion,
} from '../../sitios/sufijos';
import { raizWebDeTipo } from '../../constantesUi';
import {
  raizWebValida,
  SitioSchema,
  TIPOS_CON_APACHE,
  TIPOS_CON_PHP,
  TIPOS_PROXY,
  type Sitio,
} from '../../tipos';
import { leerEnv } from '../env/leer';
import type { RequisitoProyecto } from '../requisitos';
import { leerArchivoEnv, NOMBRES_EJEMPLO_ENV } from './envPortable';
import {
  ajustesImportados,
  entradasDeBase,
  LIMITES_PROYECTO,
  NOMBRE_BASE_PORTABLE,
  type EntradaFija,
  type ManifiestoProyecto,
} from './manifiesto';
import { abrirPaqueteProyecto, extraerPaquete } from './paquete';
import type {
  DepsImportarProyecto,
  DepsRequisitosImportar,
  OpcionesImportarProyecto,
  OrigenArchivos,
  PasoResultado,
  ResultadoImportarProyecto,
  VistaImportarProyecto,
} from './tipos';

/** Nombre de carpeta nuevo: un solo tramo, sin separadores ni nombres reservados de Windows. */
const NOMBRE_CARPETA = /^[\p{L}\p{N}][\p{L}\p{N}._ -]{0,79}$/u;

export function nombreCarpetaValido(n: unknown): n is string {
  return (
    typeof n === 'string' &&
    NOMBRE_CARPETA.test(n) &&
    !/[. ]$/.test(n) &&
    !DISPOSITIVO_WINDOWS.test(n)
  );
}

/** El dominio del manifiesto o, si ya lo usa un sitio de este equipo, `nombre-2.ext`, `-3`… */
export function proponerDominio(dominio: string, enUso: readonly string[]): string {
  const usados = new Set(enUso.map((d) => d.toLowerCase()));
  if (!usados.has(dominio)) return dominio;
  const nombre = sinSufijo(dominio);
  const ext = sufijoDe(dominio);
  for (let n = 2; n < 1000; n++) {
    // Una etiqueta DNS no pasa de 63 caracteres: se recorta la primera parte si hace falta.
    const cola = `-${n}`;
    const [cabeza = '', ...resto] = nombre.split('.');
    const etiqueta = `${cabeza.slice(0, 63 - cola.length).replace(/-+$/, '')}${cola}`;
    const candidato = `${[etiqueta, ...resto].join('.')}.${ext}`;
    if (!usados.has(candidato)) return candidato;
  }
  return dominio;
}

/** Orígenes de archivos que admite el paquete: lo que trae, su remoto y siempre una carpeta. */
export function origenesDe(m: ManifiestoProyecto): OrigenArchivos[] {
  const res: OrigenArchivos[] = [];
  if (m.incluye.archivos) res.push('paquete');
  if (m.git && remotoClonable(m.git.remoto)) res.push('clonar');
  res.push('carpeta');
  return res;
}

/** ¿El remoto guardado se puede clonar? Solo `https://` sin credenciales o `git@host:ruta`. */
export function remotoClonable(remoto: string): boolean {
  try {
    return validarUrlGit(remoto).tipo === 'url';
  } catch {
    return false;
  }
}

/**
 * Lee y valida un `.wolfcore` (sin escribir nada) y propone el dominio y la carpeta para este
 * equipo.
 */
export async function vistaImportarProyecto(
  d: Pick<DepsImportarProyecto, 'dominiosEnUso' | 'limites'>,
  archivo: string,
): Promise<VistaImportarProyecto> {
  const p = await abrirPaqueteProyecto(archivo, d.limites ?? LIMITES_PROYECTO);
  const m = p.manifiesto;
  const enUso = await d.dominiosEnUso();
  const dominio = proponerDominio(m.proyecto.dominio, enUso);
  const carpeta = sinSufijo(dominio).replace(/\./g, '-');
  return {
    manifiesto: m,
    ignoradas: p.ignoradas,
    bytes: p.bytes,
    dominio,
    dominioOcupado: dominio !== m.proyecto.dominio,
    carpeta: nombreCarpetaValido(carpeta) ? carpeta : 'proyecto',
    origenes: origenesDe(m),
    pideClave: m.incluye.env === 'cifrado' || m.incluye.baseCifrada,
  };
}

/* ───────────── Requisitos ───────────── */

const FAMILIA_MYSQL = ['mysql', 'mariadb'] as const;

/**
 * Qué necesita el proyecto importado en este equipo y qué falta: Nginx (y Apache si lo usaba), la
 * rama de PHP del manifiesto, Composer, Node y el motor de su base. Misma forma que los requisitos
 * de «Nuevo proyecto», para la misma lista con «Instalar lo que falta». Solo lee.
 */
export async function requisitosImportarProyecto(
  d: DepsRequisitosImportar,
  m: ManifiestoProyecto,
): Promise<RequisitoProyecto[]> {
  const p = m.proyecto;
  const ver = (s: string): Promise<string[]> => d.instalados(s).catch(() => [] as string[]);
  const guiados: string[] = ['nginx'];
  if (p.servidorWeb === 'apache') guiados.push('apache');
  const conPhp = TIPOS_CON_PHP.includes(p.tipo) || p.tieneComposer;
  if (conPhp && !p.php) guiados.push('php');
  if (p.tieneComposer) guiados.push('composer');
  if (p.tienePackageJson || ['node', 'bun', 'deno'].includes(p.tipo)) guiados.push('node');
  if (p.tipo === 'fastapi') guiados.push('python');
  let motor: string | null = null;
  if (m.base) {
    motor = m.base.motor;
    // Un proyecto de MySQL funciona con MariaDB (y al revés): vale el que ya esté instalado.
    if (motor !== 'postgresql' && (await ver(motor)).length === 0) {
      const otro = FAMILIA_MYSQL.find((x) => x !== motor)!;
      if ((await ver(otro)).length > 0) motor = otro;
    }
    guiados.push(motor);
  }
  const plan = new Map((await d.plan(guiados)).map((e) => [e.servicio, e]));
  const filas: RequisitoProyecto[] = [];
  const dePlan = (servicio: string): void => {
    const e = plan.get(servicio);
    filas.push(
      e
        ? ({ ...e, servicio } as RequisitoProyecto)
        : ({
            servicio,
            estado: 'sin_version',
            version: null,
            rama: null,
            bytes: null,
          } as RequisitoProyecto),
    );
  };
  dePlan('nginx');
  if (p.servidorWeb === 'apache') dePlan('apache');
  if (conPhp) {
    if (!p.php) dePlan('php');
    else if ((await ver('php')).includes(p.php)) {
      filas.push({ servicio: 'php', estado: 'listo', version: p.php, rama: p.php, bytes: null });
    } else {
      const v = await d.phpDeRama(p.php).catch(() => null);
      filas.push(
        v
          ? { servicio: 'php', estado: 'instalar', version: v.version, rama: p.php, bytes: v.bytes }
          : { servicio: 'php', estado: 'sin_version', version: null, rama: p.php, bytes: null },
      );
    }
  }
  for (const s of ['composer', 'node', 'python']) if (guiados.includes(s)) dePlan(s);
  if (motor) dePlan(motor);
  return filas;
}

/* ───────────── Importar ───────────── */

const claveIncorrecta = (): ErrorWolf =>
  new ErrorWolf('portable.clave_incorrecta', 'La contraseña no es correcta: no se importó nada.');

/** Los errores del cifrado de perfiles, con los códigos de este formato. */
function errorDeCifrado(e: unknown): unknown {
  if (e instanceof ErrorWolf && e.codigo === 'perfiles.frase_incorrecta') return claveIncorrecta();
  if (e instanceof ErrorWolf && e.codigo === 'perfiles.danado') {
    return new ErrorWolf(
      'portable.danado',
      'El archivo del proyecto está dañado o fue modificado.',
    );
  }
  return e;
}

const detalleDe = (e: unknown): string =>
  enmascararSecretos(e instanceof Error ? e.message : String(e)).slice(0, 300);

async function carpetaVacia(ruta: string): Promise<'no_existe' | 'vacia' | 'ocupada'> {
  const info = await lstat(ruta).catch(() => null);
  if (!info) return 'no_existe';
  if (!info.isDirectory() || info.isSymbolicLink()) return 'ocupada';
  return (await readdir(ruta)).length === 0 ? 'vacia' : 'ocupada';
}

const mismaRuta = (a: string, b: string): boolean =>
  path.resolve(a).toLowerCase() === path.resolve(b).toLowerCase();

/** Variables de conexión que se ajustan si el `.env` ya las tiene (nunca se inventan). */
const VARIABLES_BD = {
  host: ['DB_HOST', 'database.default.hostname'],
  puerto: ['DB_PORT', 'database.default.port'],
  base: ['DB_DATABASE', 'database.default.database'],
} as const;

/**
 * Importa un `.wolfcore` en este equipo. Primero valida TODO (paquete, contraseña, dominio,
 * carpeta, base) sin escribir nada en el destino; después pone los archivos, el `.env`, crea el
 * sitio, restaura la base y ajusta el `.env`. Lo que falla después de crear la carpeta no se
 * deshace: el resultado dice qué quedó listo y qué falta. Nada del paquete se ejecuta: el sitio
 * queda sin confiar, sin procesos, y las dependencias se instalan sin scripts.
 */
export async function importarProyecto(
  d: DepsImportarProyecto,
  archivo: string,
  o: OpcionesImportarProyecto,
): Promise<ResultadoImportarProyecto> {
  if (o?.confirmado !== true) {
    throw new ErrorWolf('portable.sin_confirmar', 'Confirme que quiere importar el proyecto.');
  }
  const limites = d.limites ?? LIMITES_PROYECTO;
  d.progreso?.({ fase: 'validar' });
  const { manifiesto: m } = await abrirPaqueteProyecto(archivo, limites);
  const p = m.proyecto;

  // Dominio: válido, con la extensión pública confirmada a mano y libre en este equipo.
  const dominio = typeof o.dominio === 'string' ? o.dominio.trim().toLowerCase() : '';
  const problema = problemaDominio(dominio, { publicoConfirmado: o.dominioPublico === true });
  if (problema) {
    throw new ErrorWolf(
      problema === 'confirmar_publico'
        ? 'sitios.dominio_publico_sin_confirmar'
        : 'sitios.dominio_invalido',
      mensajeProblemaDominio(problema, dominio),
      { dominio: dominio.slice(0, 253) },
    );
  }
  if ((await d.dominiosEnUso()).some((x) => x.toLowerCase() === dominio)) {
    throw new ErrorWolf('portable.dominio_ocupado', `Ya hay un sitio con el dominio ${dominio}.`, {
      dominio,
    });
  }

  // Carpeta: local, fuera del sistema, de nadie más y (si se crea) nueva o vacía.
  if (!origenesDe(m).includes(o.origen)) {
    throw new ErrorWolf('portable.origen_invalido', 'El archivo no trae eso: elija otro origen.');
  }
  const nueva = o.origen !== 'carpeta';
  if (typeof o.carpeta !== 'string' || !esRutaLocalAbsoluta(o.carpeta)) {
    throw new ErrorWolf('portable.carpeta_invalida', 'Elija una carpeta de este equipo.');
  }
  if (nueva && !nombreCarpetaValido(o.nombreCarpeta)) {
    throw new ErrorWolf('portable.carpeta_invalida', 'El nombre de la carpeta no es válido.');
  }
  const carpeta = nueva ? path.join(o.carpeta, o.nombreCarpeta!) : path.resolve(o.carpeta);
  // Antes de escribir nada: la carpeta va a la configuración del servidor web.
  exigirRutaAptaParaConfig(carpeta);
  if ((d.rutaProtegida ?? esRutaProtegida)(carpeta)) {
    throw new ErrorWolf('portable.carpeta_invalida', 'Esa carpeta es del sistema: elija otra.');
  }
  if ((await d.carpetasEnUso()).some((c) => mismaRuta(c, carpeta))) {
    throw new ErrorWolf('portable.carpeta_en_uso', 'Esa carpeta ya es de otro proyecto.');
  }
  const estadoCarpeta = await carpetaVacia(nueva ? carpeta : o.carpeta);
  if (nueva) {
    const padre = await lstat(o.carpeta).catch(() => null);
    if (!padre?.isDirectory()) {
      throw new ErrorWolf('portable.carpeta_invalida', 'La carpeta elegida no existe.');
    }
    if (estadoCarpeta === 'ocupada') {
      throw new ErrorWolf(
        'portable.carpeta_no_vacia',
        'La carpeta de destino ya tiene archivos: elija otro nombre.',
      );
    }
  } else if (estadoCarpeta === 'no_existe') {
    throw new ErrorWolf('portable.carpeta_invalida', 'La carpeta elegida no existe.');
  }

  // PHP: la rama del manifiesto si está instalada; si no, la más nueva que haya.
  let php: string | null = null;
  if (TIPOS_CON_PHP.includes(p.tipo)) {
    const instalados = await d.phpInstalados();
    php =
      p.php && instalados.includes(p.php)
        ? p.php
        : ([...instalados].sort((a, b) => Number.parseFloat(b) - Number.parseFloat(a))[0] ?? null);
    if (!php) {
      throw new ErrorWolf(
        'importar.sin_php',
        'No hay ninguna versión de PHP instalada: instálela y vuelva a intentarlo.',
      );
    }
  }
  if (TIPOS_PROXY.includes(p.tipo) && p.puertoProxy === null) {
    throw new ErrorWolf(
      'portable.sin_puerto',
      'El archivo no dice en qué puerto escucha el proyecto: agréguelo a mano.',
    );
  }

  // Base: nombre válido y, si el servidor ya está encendido, que no exista (nunca se pisa una).
  const quiereBase = o.restaurarBase === true && m.incluye.base && m.base !== null;
  const nombreBase = o.nombreBase ?? m.base?.nombre ?? '';
  if (quiereBase && !NOMBRE_BASE_PORTABLE.test(nombreBase)) {
    throw new ErrorWolf('portable.base_invalida', 'El nombre de la base no es válido.');
  }
  const instancias = m.base ? await d.instancias().catch(() => []) : [];
  const instancia = m.base
    ? instanciaDeBase(
        { motor: m.base.motor, nombre: nombreBase, host: null, puerto: null, origen: '.env' },
        instancias,
      )
    : null;
  const yaExiste = async (): Promise<boolean> => {
    if (!instancia) return false;
    const bases = await d.basesDe(instancia.id);
    return instancia.servicio === 'postgresql'
      ? bases.includes(nombreBase)
      : bases.some((b) => b.toLowerCase() === nombreBase.toLowerCase());
  };
  if (quiereBase && instancia?.encendida && (await yaExiste().catch(() => false))) {
    throw new ErrorWolf(
      'portable.base_existe',
      `Ya existe una base llamada ${nombreBase}: elija otro nombre.`,
      { nombre: nombreBase },
    );
  }

  // Contraseña: se comprueba descifrando, antes de tocar el destino.
  const quiereEnv = o.usarEnv === true && m.incluye.env === 'cifrado';
  const pideClave = quiereEnv || (quiereBase && m.incluye.baseCifrada);
  if (pideClave && (typeof o.clave !== 'string' || o.clave === '')) {
    throw new ErrorWolf('portable.clave_requerida', 'Escriba la contraseña del archivo.');
  }
  if (o.origen === 'clonar') validarUrlGit(m.git!.remoto);

  const tmp = d.tmp();
  await mkdir(tmp, { recursive: true });
  const stage = path.join(tmp, `importar-proyecto-${randomBytes(6).toString('hex')}`);
  await mkdir(stage);
  const llave = pideClave ? new LlaveFrase(o.clave!) : null;
  const pasos: PasoResultado[] = [];
  const pendientes: ResultadoImportarProyecto['pendientes'] = [{ codigo: 'confiar' }];
  // Un paquete marcado como llegado de internet deja esa marca en los archivos del proyecto.
  const marca = new PropagadorOrigen(
    await (d.zonaOrigen ?? ((a: string) => leerZonaOrigen(a)))(archivo),
    d.marcarOrigen,
  );
  let copiaEnv: string | null = null;
  let envClaro: Buffer | null = null;
  try {
    // Lo que no son archivos del proyecto (volcados, .env) va a la carpeta temporal de la app.
    const fijas: EntradaFija[] = [
      ...(quiereBase ? entradasDeBase(m) : []),
      ...(quiereEnv ? (['env/env.cifrado'] as const) : []),
      ...(!quiereEnv && m.incluye.env === 'ejemplo' ? (['env/ejemplo.env'] as const) : []),
    ];
    const previo = await extraerPaquete(
      archivo,
      m,
      { dirArchivos: null, dirFijas: stage, fijas },
      limites,
    );
    let volcados: VolcadosBase | null = null;
    try {
      if (quiereEnv) {
        envClaro = await descifrarConFrase(
          await readFile(previo.fijas.get('env/env.cifrado')!),
          o.clave!,
        );
      }
      if (quiereBase) {
        const rutas: string[] = [];
        for (const nombre of entradasDeBase(m)) {
          const origen = previo.fijas.get(nombre)!;
          if (!m.incluye.baseCifrada) {
            rutas.push(origen);
            continue;
          }
          const claro = origen.replace(/\.cifrado$/, '');
          await llave!.descifrarArchivo(origen, claro, limites.maxBytesBase);
          rutas.push(claro);
        }
        volcados =
          m.base!.motor === 'postgresql'
            ? { volcado: rutas[0]! }
            : { esquema: rutas[0]!, datos: rutas[1]! };
      }
    } catch (e) {
      throw errorDeCifrado(e);
    }

    // 1. Archivos.
    d.progreso?.({ fase: 'archivos' });
    if (nueva) {
      // Se arma en una carpeta hermana y se renombra al final: o queda entera o no queda.
      const parcial = `${carpeta}.wolfcore-${randomBytes(4).toString('hex')}`;
      try {
        if (o.origen === 'paquete') {
          await mkdir(parcial);
          await extraerPaquete(
            archivo,
            m,
            { dirArchivos: parcial, dirFijas: stage, fijas: [], marca },
            limites,
          );
        } else {
          await d.clonar(m.git!.remoto, parcial);
        }
        if (estadoCarpeta === 'vacia') await rmdir(carpeta);
        await rename(parcial, carpeta);
      } catch (e) {
        await rm(parcial, { recursive: true, force: true, maxRetries: 3 }).catch(() => undefined);
        throw e;
      }
    }
    pasos.push({ paso: 'archivos', estado: 'listo' });
    if (m.incluye.repositorio && o.origen === 'paquete') {
      pendientes.push({ codigo: 'repositorio_sin_remoto' });
    }

    // 2. .env: nunca se pisa uno que ya esté.
    d.progreso?.({ fase: 'env' });
    const rutaEnv = path.join(carpeta, '.env');
    const hayEnv = (await lstat(rutaEnv).catch(() => null)) !== null;
    if (hayEnv) {
      pasos.push({ paso: 'env', estado: 'omitido', motivo: 'ya_habia_env' });
    } else if (envClaro) {
      await writeFile(rutaEnv, envClaro, { flag: 'wx', mode: 0o600 });
      pasos.push({ paso: 'env', estado: 'listo' });
    } else {
      let plantilla: string | null = null;
      for (const n of NOMBRES_EJEMPLO_ENV) {
        if (await leerArchivoEnv(path.join(carpeta, n))) {
          plantilla = path.join(carpeta, n);
          break;
        }
      }
      plantilla ??= previo.fijas.get('env/ejemplo.env') ?? null;
      if (plantilla) {
        await copyFile(plantilla, rutaEnv);
        pasos.push({ paso: 'env', estado: 'listo' });
        pendientes.push({ codigo: 'env_revisar' });
      } else {
        pasos.push({ paso: 'env', estado: 'omitido', motivo: 'sin_env' });
      }
    }
    if (p.tipo === 'wordpress') {
      const wp = await lstat(path.join(carpeta, 'wp-config.php')).catch(() => null);
      if (!wp) pendientes.push({ codigo: 'wp_config' });
    }

    // 3. Sitio: datos del manifiesto ya validados; nada ejecutable y sin confiar.
    d.progreso?.({ fase: 'sitio' });
    const ajustes = ajustesImportados(m);
    for (const q of ajustes.quitado) pendientes.push({ codigo: q });
    if (ajustes.xdebug?.activo) pendientes.push({ codigo: 'xdebug' });
    if (p.subdominios) {
      pendientes.push({
        codigo: 'subdominios',
        detalle: [...(p.subdominios.comodin ? ['*'] : []), ...p.subdominios.lista]
          .join(', ')
          .slice(0, 200),
      });
    }
    const conApache =
      p.servidorWeb === 'apache' &&
      TIPOS_CON_APACHE.includes(p.tipo) &&
      (await d.apacheInstalado().catch(() => false));
    if (p.servidorWeb === 'apache' && !conApache) pendientes.push({ codigo: 'apache' });
    let sitio: Sitio | null = null;
    let aplicar: unknown = null;
    try {
      const datos = SitioSchema.omit({ id: true }).parse({
        nombre: p.nombre,
        dominio,
        carpeta,
        tipo: p.tipo,
        php,
        puertoProxy: p.puertoProxy,
        urlBaseVar: p.urlBaseVar,
        ...(p.docroot !== raizWebDeTipo(p.tipo) && raizWebValida(p.docroot)
          ? { raizWeb: p.docroot }
          : {}),
        https: p.https,
        redirigirHttps: p.https && p.redirigirHttps,
        ...(o.dominioPublico === true && sufijoPideConfirmacion(dominio)
          ? { dominioPublico: true }
          : {}),
        confiado: false,
        recetaConfiada: null,
        // Llegó de otro equipo: sus procesos y su receta no corren hasta que el usuario confíe.
        origen: 'perfil',
        procesos: [],
        git: m.git ? { remoto: m.git.remoto, rama: m.git.rama } : null,
        phpIni: ajustes.phpIni,
        // Xdebug llega configurado pero apagado: se enciende desde la tarjeta.
        xdebug: ajustes.xdebug ? { ...ajustes.xdebug, activo: false } : null,
        ...(conApache ? { servidorWeb: 'apache' } : {}),
      });
      const r = await d.crearSitio(datos);
      sitio = r.sitio;
      aplicar = r.aplicar;
      pasos.push({ paso: 'sitio', estado: 'listo' });
    } catch (e) {
      pasos.push({ paso: 'sitio', estado: 'fallo', motivo: 'error', detalle: detalleDe(e) });
    }

    // Extensiones de PHP que el proyecto tenía activas y aquí no.
    if (php && p.extensionesPhp.length > 0) {
      const aqui = new Set(
        (await d.extensionesPhp(php).catch(() => [] as string[])).map((x) => x.toLowerCase()),
      );
      const faltan = p.extensionesPhp.filter((x) => !aqui.has(x.toLowerCase()));
      if (faltan.length > 0) {
        pendientes.push({ codigo: 'extensiones_php', detalle: faltan.join(', ').slice(0, 300) });
      }
    }

    // 4. Base: restauración acotada en el servidor local; nunca sobre una que ya existe.
    d.progreso?.({ fase: 'base' });
    let restaurada = false;
    if (!m.incluye.base) {
      pasos.push({ paso: 'base', estado: 'omitido', motivo: 'no_viene' });
    } else if (!quiereBase || !volcados) {
      pasos.push({ paso: 'base', estado: 'omitido', motivo: 'no_pedido' });
    } else if (!instancia) {
      pasos.push({ paso: 'base', estado: 'omitido', motivo: 'sin_servidor' });
    } else {
      try {
        await d.prepararInstancia(instancia.id);
        if (await yaExiste()) {
          pasos.push({ paso: 'base', estado: 'omitido', motivo: 'base_existe' });
        } else {
          await d.restaurarBase(instancia.id, volcados, nombreBase, { existe: false });
          restaurada = true;
          pasos.push({ paso: 'base', estado: 'listo' });
        }
      } catch (e) {
        pasos.push({ paso: 'base', estado: 'fallo', motivo: 'error', detalle: detalleDe(e) });
      }
    }

    // 5. .env de este equipo: host y puerto del servidor local (con copia previa), y el usuario
    // propio de la base restaurada. La URL la pone el sitio al aplicarse (`urlBaseVar`).
    if (sitio && instancia && m.base) {
      try {
        const texto = (await leerArchivoEnv(rutaEnv))?.toString('utf8') ?? '';
        const vars = new Map<string, string>();
        for (const l of leerEnv(texto)) if (l.tipo === 'variable') vars.set(l.clave!, l.valor!);
        const cambios: Record<string, string> = {};
        const poner = (claves: readonly string[], valor: string): void => {
          for (const k of claves) if (vars.has(k) && vars.get(k) !== valor) cambios[k] = valor;
        };
        // Un servidor remoto declarado a propósito no se toca.
        const hostActual = vars.get('DB_HOST') ?? vars.get('database.default.hostname') ?? '';
        if (hostActual === '' || HOST_LOCAL_BD.test(hostActual) || restaurada) {
          poner(VARIABLES_BD.host, '127.0.0.1');
          poner(VARIABLES_BD.puerto, String(instancia.puerto));
          if (restaurada) poner(VARIABLES_BD.base, nombreBase);
        }
        if (Object.keys(cambios).length > 0) {
          copiaEnv = (await d.ajustarEnv(sitio.id, cambios)).copia ?? copiaEnv;
        }
      } catch (e) {
        pendientes.push({ codigo: 'env_revisar', detalle: detalleDe(e) });
      }
      if (restaurada) {
        try {
          const r = await d.usuarioBd(sitio.id, instancia.id, nombreBase);
          copiaEnv ??= r.copia;
        } catch (e) {
          pendientes.push({ codigo: 'usuario_bd', detalle: detalleDe(e) });
        }
      }
    }

    // 6. Dependencias: solo si el usuario lo marcó, y siempre sin scripts ni plugins.
    d.progreso?.({ fase: 'dependencias' });
    let algunaSinScripts = false;
    for (const [cual, marcado, archivoDep, sinArchivo] of [
      ['composer', o.instalarComposer === true, 'composer.json', 'sin_composer_json'],
      ['npm', o.instalarNpm === true, 'package.json', 'sin_package_json'],
    ] as const) {
      const hay =
        (await lstat(path.join(carpeta, archivoDep)).catch(() => null))?.isFile() === true;
      if (!marcado) {
        pasos.push({ paso: cual, estado: 'omitido', motivo: 'no_pedido' });
        if (hay && !pendientes.some((x) => x.codigo === 'dependencias')) {
          pendientes.push({ codigo: 'dependencias' });
        }
      } else if (!hay) {
        pasos.push({ paso: cual, estado: 'omitido', motivo: sinArchivo });
      } else if (!sitio) {
        pasos.push({ paso: cual, estado: 'omitido', motivo: 'sin_sitio' });
      } else {
        try {
          await d.instalarDependencias(sitio, cual);
          algunaSinScripts = true;
          pasos.push({ paso: cual, estado: 'listo' });
        } catch (e) {
          pasos.push({ paso: cual, estado: 'fallo', motivo: 'error', detalle: detalleDe(e) });
        }
      }
    }
    if (algunaSinScripts) pendientes.push({ codigo: 'sin_scripts' });

    // Un mismo pendiente no se repite.
    const unicos = pendientes.filter(
      (x, i) => pendientes.findIndex((y) => y.codigo === x.codigo) === i,
    );
    const marcaOrigen = marca.resumen();
    return {
      sitioId: sitio?.id ?? null,
      dominio,
      carpeta,
      pasos,
      pendientes: unicos,
      copiaEnv,
      aplicar,
      ...(marcaOrigen ? { marcaOrigen } : {}),
    };
  } finally {
    envClaro?.fill(0);
    llave?.olvidar();
    await rm(stage, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 }).catch(
      () => undefined,
    );
  }
}

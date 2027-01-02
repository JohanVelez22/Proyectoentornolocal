import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { chmod, mkdir, readdir, readFile, rm, stat, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import type { IdCatalogo } from '../plataforma/tipos';
import type { ServicioInstalable, VersionDisponible } from './catalogo';
import { compararVersionesDesc } from './comun';

/**
 * Programas de Linux y macOS que salen de conda-forge: sus servidores se compilan para los dos
 * sistemas y las dos arquitecturas, y funcionan desde cualquier carpeta sin instalar nada en el
 * equipo. Los instala `micromamba` (un solo archivo, con la huella fijada aquí), que comprueba el
 * SHA-256 de cada paquete y trae las bibliotecas que el programa necesita.
 */
export const VERSION_MICROMAMBA = '2.10.0-0';

interface Micromamba {
  activo: string;
  sha256: string;
}
/** Huellas que publica GitHub (`digest`) en mamba-org/micromamba-releases 2.10.0-0. */
export const MICROMAMBA: Partial<Record<IdCatalogo, Micromamba>> = {
  'linux-x64': {
    activo: 'micromamba-linux-64',
    sha256: '443d1d661dae658b6759b11202ab3f914678e4a0fff571d27c0d574182d1b520',
  },
  'linux-arm64': {
    activo: 'micromamba-linux-aarch64',
    sha256: '5a4b89f59e08f077d2110b791b803ee0984478e2768fe3274d9300ee6bff603d',
  },
  'mac-x64': {
    activo: 'micromamba-osx-64',
    sha256: '7145a006d7885546b4e3fdfb5115eafa8a8a19b7e11f3d1fdb7ae3ac25bae2dc',
  },
  'mac-arm64': {
    activo: 'micromamba-osx-arm64',
    sha256: 'ac64879196cd2dac613001da3ca6692d50a2ae1610abea22de054de24dae6476',
  },
};
export const urlMicromamba = (m: Micromamba): string =>
  `https://github.com/mamba-org/micromamba-releases/releases/download/${VERSION_MICROMAMBA}/${m.activo}`;

/** Subcarpeta del canal de cada sistema. */
export const SUBDIR_CONDA: Partial<Record<IdCatalogo, string>> = {
  'linux-x64': 'linux-64',
  'linux-arm64': 'linux-aarch64',
  'mac-x64': 'osx-64',
  'mac-arm64': 'osx-arm64',
};

export const BASE_CONDA = 'https://conda.anaconda.org/conda-forge/';

export interface PaqueteConda {
  subdir: string;
  nombre: string;
  version: string;
  build: string;
}

/** `…/linux-64/nginx-1.31.11-h0b5a_0.conda` en sus partes; null si no es un paquete del canal. */
export function interpretarUrlConda(url: string): PaqueteConda | null {
  if (!url.startsWith(BASE_CONDA)) return null;
  const m =
    /^(linux-64|linux-aarch64|osx-64|osx-arm64|noarch)\/([a-z0-9_.][a-z0-9_.-]{0,60})-([0-9][A-Za-z0-9_.]{0,30})-([A-Za-z0-9_.]{1,60})\.conda$/.exec(
      url.slice(BASE_CONDA.length),
    );
  return m ? { subdir: m[1]!, nombre: m[2]!, version: m[3]!, build: m[4]! } : null;
}

/** Paquetes que acompañan al principal (se pide la misma versión con `=`). */
const COMPANEROS: Partial<
  Record<ServicioInstalable, (version: string, subdir: string) => string[]>
> = {
  mysql: (v) => [`mysql-client=${v}`],
  python: () => ['pip'],
  // El SDK no trae la parte web: sin ella un proyecto ASP.NET Core compila y no arranca.
  dotnet: () => ['dotnet-aspnetcore'],
  // Rails y muchas gemas compilan al instalarse, y este Ruby busca el compilador con el que se hizo.
  // En macOS lo pone Apple (ver `compiladorDeRubyMac`).
  ruby: (_v, subdir) =>
    subdir.startsWith('linux-')
      ? [`gcc_impl_${subdir}`, `gxx_impl_${subdir}`, 'make', 'pkg-config']
      : ['pkg-config'],
};
/** Los que solo existen para algunas versiones: si no encajan, se instala sin ellos. */
const OPCIONALES: Partial<Record<ServicioInstalable, string[]>> = { postgresql: ['pgvector'] };

/**
 * Enlaces relativos que dejan la carpeta con la forma que espera el resto de la aplicación (la de
 * los paquetes de Windows): `[enlace, destino]`, los dos relativos a la carpeta instalada.
 */
export const ENLACES_UNIX: Partial<Record<ServicioInstalable, readonly [string, string][]>> = {
  nginx: [
    // `bin/nginx` es un guion que falla con espacios en la ruta: se usa el programa.
    ['nginx', 'sbin/nginx'],
    ['conf', 'etc/nginx'],
  ],
  postgresql: [
    ['pgsql/bin', 'bin'],
    ['pgsql/lib', 'lib'],
    ['pgsql/share', 'share'],
  ],
  redis: [
    ['redis-server', 'bin/redis-server'],
    ['redis-cli', 'bin/redis-cli'],
  ],
  node: [
    ['node', 'bin/node'],
    ['npm', 'bin/npm'],
    ['npx', 'bin/npx'],
    ['corepack', 'bin/corepack'],
    ['node_modules', 'lib/node_modules'],
  ],
  python: [['python', 'bin/python3']],
  dotnet: [
    ['dotnet', 'lib/dotnet/dotnet'],
    ['host', 'lib/dotnet/host'],
    ['shared', 'lib/dotnet/shared'],
    ['sdk', 'lib/dotnet/sdk'],
  ],
  deno: [['deno', 'bin/deno']],
  // En Linux el paquete ya trae estos enlaces; en macOS, no.
  java: ['java', 'javac', 'jar', 'javadoc', 'javap', 'jshell', 'keytool', 'jlink', 'jdeps'].map(
    (x): [string, string] => [`bin/${x}`, `lib/jvm/bin/${x}`],
  ),
  zig: [['zig', 'bin/zig']],
  mailpit: [['mailpit', 'bin/mailpit']],
  ollama: [['ollama', 'bin/ollama']],
  rclone: [['rclone', 'bin/rclone']],
  ohmyposh: [['oh-my-posh', 'bin/oh-my-posh']],
  whispercpp: [['whisper-cli', 'bin/whisper-cli']],
  sherpatts: [['sherpa-onnx-offline-tts', 'bin/sherpa-onnx-offline-tts']],
};

/** Carpeta del paquete que se guarda como raíz (el resto del entorno no hace falta). */
export const RAIZ_CONDA: Partial<Record<ServicioInstalable, string>> = { go: 'go' };

const PLAZO_MS = 45 * 60_000;

export interface Resultado {
  codigo: number;
  stdout: string;
  stderr: string;
}
export type EjecutarMicromamba = (
  exe: string,
  args: string[],
  o: { env: Record<string, string>; cwd: string; senal?: AbortSignal },
) => Promise<Resultado>;

/** Con el entorno limpio: nada de lo que el usuario tenga de conda (canales, rutas) se usa. */
const ejecutarReal: EjecutarMicromamba = (exe, args, o) =>
  new Promise((resolver, rechazar) => {
    const h = spawn(exe, args, {
      cwd: o.cwd,
      env: o.env,
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: PLAZO_MS,
      ...(o.senal ? { signal: o.senal } : {}),
    });
    let stdout = '';
    let stderr = '';
    h.stdout.setEncoding('utf8').on('data', (t: string) => {
      stdout = (stdout + t).slice(-20_000_000);
    });
    h.stderr.setEncoding('utf8').on('data', (t: string) => {
      stderr = (stderr + t).slice(-20_000);
    });
    h.on('error', rechazar);
    h.on('close', (c) => resolver({ codigo: c ?? -1, stdout, stderr }));
  });

export interface OpcionesInstalarConda {
  v: VersionDisponible;
  /** `micromamba` ya descargado y comprobado. */
  micromamba: string;
  /** Carpeta propia y vacía donde se arma. */
  stage: string;
  /** Carpeta en la que quedará: los programas llevan esa ruta escrita. */
  destino: string;
  /** Caché del canal (`<datos>/cache/conda`). */
  cache: string;
  entorno: NodeJS.ProcessEnv;
  senal?: AbortSignal;
  alAvanzar: (porcentaje: number) => void;
  ejecutar?: EjecutarMicromamba;
}

const falloConda = (v: VersionDisponible, r: Resultado): ErrorWolf =>
  new ErrorWolf(
    'catalogo.extraccion_fallo',
    `No se pudo instalar ${v.servicio} ${v.version} desde conda-forge: ${(r.stderr || r.stdout).trim().slice(-400)}`,
  );

/**
 * micromamba no encontró la versión pedida en el índice. Pasa sobre todo cuando una versión se
 * acaba de publicar: su paquete ya está en conda-forge pero el repodata que usa el solucionador aún
 * no la lista, así que da «Could not solve for environment specs», «unsupported request» o que el
 * paquete no está disponible. Es un fallo del índice, no de la descarga ni de la suma: las frases de
 * abajo son todas del solucionador y nunca las de una suma o firma que no cuadra (esas llegan con
 * otro código y no deben disparar el respaldo). Conviene reintentar con la versión anterior.
 */
const RE_CONDA_SIN_RESOLVER =
  /could not solve|unsupported request|nothing provides|packagesnotfounderror|no candidates|could not be found/i;

/**
 * Distingue ese fallo del índice de cualquier otro error de extracción (disco lleno, red, una suma
 * o firma que no coincide…): solo él vale para bajar a la versión anterior.
 */
export function esFalloCondaSinResolver(e: unknown): boolean {
  return (
    e instanceof ErrorWolf &&
    e.codigo === 'catalogo.extraccion_fallo' &&
    RE_CONDA_SIN_RESOLVER.test(e.message)
  );
}

/**
 * Dada la lista de versiones del catálogo (ya ordenada de mayor a menor y filtrada para esta
 * plataforma), la versión inmediatamente anterior a `version`: la mayor que sea estrictamente
 * menor. `null` si no hay ninguna por debajo.
 */
export function versionAnteriorConda(
  versiones: readonly { version: string }[],
  version: string,
): string | null {
  return versiones.find((x) => compararVersionesDesc(version, x.version) < 0)?.version ?? null;
}

/**
 * Quita `confirmarSinHuella` de unas opciones de instalación: una confirmación «sin huella» que la
 * persona dio para una versión nunca vale para otra (la anterior del respaldo), que tiene su propia
 * huella y debe verificarse por su cuenta.
 */
export function opcionesSinConfirmacion<T extends object>(o: T): Omit<T, 'confirmarSinHuella'> {
  const resto = { ...o } as Record<string, unknown>;
  delete resto['confirmarSinHuella'];
  return resto as Omit<T, 'confirmarSinHuella'>;
}

/** Lo que la instalación con reintento necesita del catálogo y del instalador. */
export interface CatalogoParaReintento {
  buscar(servicio: ServicioInstalable, version: string): Promise<VersionDisponible | null>;
  listar(servicio: ServicioInstalable): Promise<readonly VersionDisponible[]>;
  /** `reintento` es true al instalar la versión anterior del respaldo (sin confirmaciones heredadas). */
  instalar(v: VersionDisponible, reintento: boolean): Promise<void>;
}

/**
 * Instala `v`. Si conda-forge todavía no puede resolver esa versión (repodata con retraso tras una
 * publicación reciente), reintenta UNA sola vez con la versión anterior que exista para esta
 * plataforma —con su propia huella y toda la verificación— y devuelve la que realmente quedó
 * instalada, para que la interfaz no muestre una versión que no es. El respaldo solo se activa para
 * paquetes de conda-forge (`interpretarUrlConda`): un fallo de otra fuente, o la suma o la firma de
 * la nueva que no cuadran (llegan con otro código), nunca bajan de versión. Cualquier otro fallo, y
 * el caso de que no haya versión anterior, se propagan igual que hoy.
 */
export async function instalarCondaConReintento(
  cat: CatalogoParaReintento,
  v: VersionDisponible,
): Promise<VersionDisponible> {
  try {
    await cat.instalar(v, false);
    return v;
  } catch (e) {
    if (!esFalloCondaSinResolver(e) || interpretarUrlConda(v.url) === null) throw e;
    const anterior = versionAnteriorConda(await cat.listar(v.servicio), v.version);
    const previa = anterior ? await cat.buscar(v.servicio, anterior) : null;
    if (!previa) throw e;
    await cat.instalar(previa, true);
    return previa;
  }
}

/** Bytes que se van a bajar según la prueba en seco (`--dry-run --json`). */
export function bytesPorBajar(json: string): number {
  try {
    const d = JSON.parse(json) as { actions?: { FETCH?: { size?: unknown }[] } };
    return (d.actions?.FETCH ?? []).reduce(
      (s, x) => s + (typeof x.size === 'number' && x.size > 0 ? x.size : 0),
      0,
    );
  } catch {
    return 0;
  }
}

async function bytesBajados(pkgs: string): Promise<number> {
  let total = 0;
  for (const n of await readdir(pkgs).catch(() => [] as string[])) {
    if (/\.(conda|tar\.bz2)(\.part\w*)?$/.test(n))
      total += (await stat(path.join(pkgs, n)).catch(() => null))?.size ?? 0;
  }
  return total;
}

/**
 * Arma el programa en `stage` y devuelve la carpeta que hay que mover a su sitio. Al final se
 * comprueba que el paquete principal es exactamente el del catálogo (nombre, versión y SHA-256).
 */
export async function instalarConda(o: OpcionesInstalarConda): Promise<string> {
  const { v } = o;
  const p = interpretarUrlConda(v.url);
  if (!p || !v.sha256) {
    throw new ErrorWolf('catalogo.sin_huella', 'El paquete no trae su huella', {
      servicio: v.servicio,
      version: v.version,
    });
  }
  const ejecutar = o.ejecutar ?? ejecutarReal;
  await mkdir(o.cache, { recursive: true });
  const env: Record<string, string> = {
    MAMBA_ROOT_PREFIX: o.cache,
    CONDA_PKGS_DIRS: path.join(o.cache, 'pkgs'),
    HOME: o.cache,
    PATH: '/usr/bin:/bin:/usr/sbin:/sbin',
    LANG: 'C.UTF-8',
  };
  for (const k of ['TMPDIR', 'HTTPS_PROXY', 'https_proxy', 'NO_PROXY', 'no_proxy']) {
    const valor = o.entorno[k];
    if (valor) env[k] = valor;
  }
  const subdir = p.subdir === 'noarch' ? null : p.subdir;
  const base = [
    'create',
    '--no-rc',
    '--no-env',
    '--yes',
    '--root-prefix',
    o.cache,
    '--prefix',
    o.stage,
    '--relocate-prefix',
    RAIZ_CONDA[v.servicio] ? o.stage : o.destino,
    '--override-channels',
    '--channel',
    'conda-forge',
    ...(subdir ? ['--platform', subdir] : []),
  ];
  const specs = [
    `${p.nombre}=${p.version}=${p.build}`,
    ...(COMPANEROS[v.servicio]?.(p.version, p.subdir) ?? []),
  ];
  const correr = (args: string[]): Promise<Resultado> =>
    ejecutar(o.micromamba, args, {
      env,
      cwd: o.cache,
      ...(o.senal ? { senal: o.senal } : {}),
    });

  let pedidos = [...specs, ...(OPCIONALES[v.servicio] ?? [])];
  let prueba = await correr([...base, '--dry-run', '--json', ...pedidos]);
  if (prueba.codigo !== 0 && pedidos.length > specs.length) {
    pedidos = specs;
    prueba = await correr([...base, '--dry-run', '--json', ...pedidos]);
  }
  if (prueba.codigo !== 0) throw falloConda(v, prueba);

  const pkgs = path.join(o.cache, 'pkgs');
  const total = bytesPorBajar(prueba.stdout);
  const antes = await bytesBajados(pkgs);
  let ultimo = 0;
  const reloj = setInterval(() => {
    void bytesBajados(pkgs).then((b) => {
      const pct = total > 0 ? Math.min(99, Math.floor(((b - antes) / total) * 100)) : 0;
      if (pct > ultimo) o.alAvanzar((ultimo = pct));
    });
  }, 700);
  try {
    const r = await correr([...base, '--quiet', ...pedidos]);
    if (r.codigo !== 0) throw falloConda(v, r);
  } finally {
    clearInterval(reloj);
    // Lo instalado queda en su carpeta; los paquetes bajados ya no hacen falta.
    await rm(pkgs, { recursive: true, force: true }).catch(() => undefined);
  }

  const ficha = await readFile(
    path.join(o.stage, 'conda-meta', `${p.nombre}-${p.version}-${p.build}.json`),
    'utf8',
  )
    .then((t) => JSON.parse(t) as { sha256?: unknown })
    .catch(() => null);
  if (ficha?.sha256 !== v.sha256) {
    throw new ErrorWolf(
      'catalogo.huella_no_coincide',
      'La descarga no coincide con la huella publicada',
    );
  }
  const raiz = path.join(o.stage, RAIZ_CONDA[v.servicio] ?? '');
  await crearEnlaces(raiz, ENLACES_UNIX[v.servicio] ?? []);
  if (v.servicio === 'ruby') {
    // Fija la carpeta de las gemas y pasa por encima de GEM_HOME: Rails no quedaría en su proyecto.
    await rm(path.join(raiz, 'etc', 'gemrc'), { force: true });
    if (p.subdir.startsWith('osx-')) await compiladorDeRubyMac(raiz);
  }
  return raiz;
}

/** Herramienta de Apple que corresponde a cada una de las que busca Ruby. */
const HERRAMIENTAS_APPLE: Readonly<Record<string, string>> = {
  clang: 'clang',
  'clang++': 'clang++',
  'clang-cpp': 'clang -E',
  ar: 'ar',
  as: 'as',
  ld: 'ld',
  ranlib: 'ranlib',
  strip: 'strip',
};

/**
 * El Ruby de conda-forge llama a su compilador por su nombre completo
 * (`arm64-apple-darwin20.0.0-clang`), que no existe en un Mac. Se dejan junto a `ruby` unos guiones
 * con esos nombres que llaman al de Apple; si faltan las herramientas de línea de comandos, macOS
 * mismo ofrece instalarlas.
 */
export async function compiladorDeRubyMac(raiz: string): Promise<void> {
  const base = path.join(raiz, 'lib', 'ruby');
  for (const v of await readdir(base).catch(() => [] as string[])) {
    for (const a of await readdir(path.join(base, v)).catch(() => [] as string[])) {
      if (!a.includes('darwin')) continue;
      const t = await readFile(path.join(base, v, a, 'rbconfig.rb'), 'utf8').catch(() => '');
      const prefijo = /CONFIG\["CC"\] = "([a-z0-9_]+-apple-darwin[0-9.]+-)clang"/.exec(t)?.[1];
      if (!prefijo) continue;
      for (const [nombre, real] of Object.entries(HERRAMIENTAS_APPLE)) {
        const ruta = path.join(raiz, 'bin', `${prefijo}${nombre}`);
        if (existsSync(ruta)) continue;
        await writeFile(ruta, `#!/bin/sh\nexec /usr/bin/${real} "$@"\n`, { mode: 0o755 });
      }
    }
  }
}

/** Crea los enlaces cuyo destino existe; nunca pisa nada. */
export async function crearEnlaces(
  raiz: string,
  enlaces: readonly (readonly [string, string])[],
): Promise<void> {
  for (const [enlace, destino] of enlaces) {
    const ruta = path.join(raiz, enlace);
    const real = path.join(raiz, destino);
    if (!existsSync(real) || existsSync(ruta)) continue;
    await mkdir(path.dirname(ruta), { recursive: true });
    await symlink(path.relative(path.dirname(ruta), real), ruta);
  }
}

/** Permiso de ejecución del programa principal (los zip y las descargas sueltas no lo traen). */
export const hacerEjecutable = (ruta: string): Promise<void> => chmod(ruta, 0o755);

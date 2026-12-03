import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import type { AcuerdosWinget } from '../acuerdosWinget';
import type { EjecutarEnWsl } from '../plataforma/promptWslWin';
import { nombreDistroValido, type ResultadoWsl } from '../plataforma/wslWin';
import { aplicarAjeno, vistaAjena, type GanchosAjeno, type VistaAjena } from './archivoAjeno';
import { calcularBloqueMarcado, hayBloqueMarcado } from './bloqueMarcado';
import {
  ARCHIVOS_SHELL,
  IDS_INTEGRACION,
  INTEGRACIONES,
  NOMBRE_ARCHIVO_UNIX,
  bloqueIntegracion,
  esArchivoShell,
  esIdIntegracion,
  type ArchivoShell,
  type IdIntegracion,
} from './integracionesTerminal';
import { leerPerfil } from './perfilPowerShell';
import {
  GESTORES,
  IDS_PIEZA,
  PAQUETE_VALIDO,
  PIEZAS,
  comandoPieza,
  ejecutablesCatalogo,
  esIdPieza,
  type Gestor,
  type IdPieza,
  type SoporteWindows,
} from './piezasTerminal';

/**
 * «Personalizar terminal» (piezas de PowerShell, Zsh y Bash) y «Utilidades de terminal»
 * (utilidades y efectos): estado, instalación con gestores OFICIALES y bloques marcados en la
 * shell. Destinos: este equipo (`local`) o una distribución de WSL (`wsl:<nombre>`).
 *
 * Seguridad:
 *  - Solo se instala con el gestor oficial y con `confirmado === true`; el comando que se muestra
 *    es el que se ejecuta. Lo que pide `sudo` (apt, dnf, pacman, y todo dentro de WSL) NUNCA se
 *    ejecuta en segundo plano: se abre una terminal VISIBLE con el comando y lo ejecuta la persona.
 *  - Los ejecutables van por ruta absoluta (winget, brew, PowerShell, wsl.exe) y sin shell; los
 *    nombres de paquetes salen del catálogo cerrado y se validan.
 *  - Los archivos de configuración se escriben con el patrón de archivos ajenos (vista previa,
 *    huellas, copia con fecha y escritura atómica) y un bloque marcado que se puede quitar.
 */
export type Sistema = 'windows' | 'linux' | 'macos';

export type DestinoPiezas = { tipo: 'local' } | { tipo: 'wsl'; distro: string };

export interface GestoresLocalesDeps {
  winget: string | null;
  brew: string | null;
  apt: string | null;
  dnf: string | null;
  pacman: string | null;
  sudo: string | null;
}

export interface DepsTerminalPiezas {
  sistema: Sistema;
  /** Carpeta de inicio del usuario (también el `cwd` de las terminales que se abren). */
  inicio: string;
  documentos: () => Promise<string | null>;
  rutaPerfilPs: (documentos: string, id: 'pwsh7' | 'ps5') => string;
  carpetasModulos: (documentos: string | null) => string[];
  gestores: () => GestoresLocalesDeps;
  /** PowerShell 7 instalado (ruta absoluta) o null. */
  pwsh7: () => Promise<string | null>;
  /** Ejecutable y argumentos de `Install-Module` para un módulo del catálogo. */
  comandoModulo: (modulo: string, pwsh7: string | null) => { ejecutable: string; args: string[] };
  /** Ruta absoluta de un ejecutable (PATH y carpetas de los gestores), o null. */
  buscar: (base: string) => string | null;
  /** Versión de un ejecutable de confianza (null si no se pudo o no es de una carpeta de confianza). */
  version: (ruta: string) => Promise<string | null>;
  /** Ejecuta un programa por ruta absoluta y sin shell. */
  ejecutar: EjecutarEnWsl;
  /** Abre una terminal VISIBLE en `cwd` ejecutando `comando` (programa y argumentos). */
  abrirTerminal: (cwd: string, comando: string[]) => Promise<void>;
  wsl?: {
    listar: () => Promise<ResultadoWsl>;
    raiz: (distro: string) => string;
    ejecutar: EjecutarEnWsl;
  };
  existe?: (ruta: string) => Promise<boolean>;
  ahora?: () => Date;
  ganchos?: GanchosAjeno;
}

export type DisponibilidadPieza = 'si' | 'solo-wsl' | 'no';

export interface EstadoPieza {
  id: IdPieza;
  nombre: string;
  categoria: (typeof PIEZAS)[IdPieza]['categoria'];
  windows: SoporteWindows;
  linux: boolean;
  macos: boolean;
  web: string;
  /** Se puede usar en este destino (`solo-wsl`: en Windows nativo no hay versión). */
  disponible: DisponibilidadPieza;
  instalado: boolean;
  version: string | null;
  /** Gestores con los que se ofrece en este destino (el primero es el preferido). */
  gestores: Gestor[];
  /** Tiene botón «Probar». */
  probar: boolean;
}

export interface EstadoArchivoShell {
  id: ArchivoShell;
  ruta: string;
  existe: boolean;
  /** Integraciones de WolfCore que ya tiene. */
  bloques: IdIntegracion[];
}

export interface EstadoPiezas {
  sistema: Sistema;
  destino: string;
  /** Distribuciones de WSL que se pueden elegir (solo en Windows). */
  distros: string[];
  gestores: Gestor[];
  piezas: EstadoPieza[];
  archivos: EstadoArchivoShell[];
  /** Usuario de la distribución (WSL) cuyo inicio se edita. */
  usuario: string | null;
}

export type ModoComando = 'app' | 'terminal' | 'copiar';

export interface ComandoMostrado {
  pieza: IdPieza;
  gestor: Gestor;
  /** Exactamente lo que se ejecutará (o lo que la persona copiará). */
  texto: string;
  modo: ModoComando;
  /**
   * Con winget: el paquete y su id, para avisar en la confirmación de que se aceptan sus acuerdos
   * de licencia y los del origen winget (`--accept-*-agreements`).
   */
  acuerdos?: AcuerdosWinget;
}

export interface VistaIntegracion extends VistaAjena {
  integracion: IdIntegracion;
  archivo: ArchivoShell;
  destino: string;
}

export type ResultadoIntegracion = {
  respaldo: string | null;
  cambiado: boolean;
  modo: 'restaurado' | 'no-restaurado' | 'no-aplica';
};

const NOMBRE_USUARIO = /^[A-Za-z_][A-Za-z0-9._-]{0,31}$/;
const MODO_ARCHIVO = /^[0-7]{3,4}$/;
const EJECUTABLE_VALIDO = /^[A-Za-z0-9][A-Za-z0-9._-]{0,40}$/;
const PLAZO_SONDA_MS = 20_000;
const BREW_LINUX = '/home/linuxbrew/.linuxbrew/bin/brew';
const PLAZO_INSTALAR_MS = 15 * 60_000;

const argumentoInvalido = (campo: string): ErrorWolf =>
  new ErrorWolf('ia.argumento_invalido', `Argumento no válido: ${campo}`, { campo });

/** Texto del destino para mostrarlo y devolverlo a la ventana. */
export const textoDestino = (d: DestinoPiezas): string =>
  d.tipo === 'local' ? 'local' : `wsl:${d.distro}`;

/** Lee un destino que llega de la ventana (`local` o `wsl:<distro>`), solo su forma. */
export function leerDestino(x: unknown): DestinoPiezas {
  if (x === undefined || x === null || x === 'local') return { tipo: 'local' };
  if (typeof x === 'string' && x.startsWith('wsl:') && nombreDistroValido(x.slice(4))) {
    return { tipo: 'wsl', distro: x.slice(4) };
  }
  throw argumentoInvalido('destino');
}

/**
 * Sonda CONSTANTE de una distribución: usuario, ejecutables del catálogo, gestores y archivos de
 * los plugins (todo sale del catálogo y se valida: nada de la ventana).
 */
export function comandoSondaWsl(): string {
  const exes = [...ejecutablesCatalogo(), 'apt-get', 'dnf', 'pacman', 'brew', 'git'];
  for (const e of exes) if (!EJECUTABLE_VALIDO.test(e)) throw argumentoInvalido('ejecutable');
  const archivos = IDS_PIEZA.flatMap((id) => PIEZAS[id].archivos ?? []);
  for (const a of archivos)
    if (!/^\/[A-Za-z0-9._/@+-]+$/.test(a)) throw argumentoInvalido('archivo');
  return [
    'id -un',
    `for p in ${exes.join(' ')}; do command -v "$p" >/dev/null 2>&1 && echo "x:$p"; done`,
    `[ -x ${BREW_LINUX} ] && echo "x:brew"`,
    `for f in ${archivos.join(' ')}; do [ -r "$f" ] && echo "f:$f"; done`,
    '[ -d "$HOME/.oh-my-zsh" ] && echo "d:.oh-my-zsh"',
    'exit 0',
  ].join('; ');
}

interface Sonda {
  usuario: string | null;
  exes: Set<string>;
  archivos: Set<string>;
  dirs: Set<string>;
}

export function leerSondaWsl(salida: string, codigo: number): Sonda {
  const lineas = codigo === 0 ? salida.split(/\r?\n/).map((l) => l.trim()) : [];
  const primero = lineas[0] ?? '';
  const s: Sonda = {
    usuario: NOMBRE_USUARIO.test(primero) ? primero : null,
    exes: new Set(),
    archivos: new Set(),
    dirs: new Set(),
  };
  for (const l of lineas.slice(1)) {
    if (l.startsWith('x:')) s.exes.add(l.slice(2));
    else if (l.startsWith('f:')) s.archivos.add(l.slice(2));
    else if (l.startsWith('d:')) s.dirs.add(l.slice(2));
  }
  return s;
}

const existePorDefecto = (ruta: string): Promise<boolean> =>
  stat(ruta).then(
    () => true,
    () => false,
  );

/** `wsl.exe -d <distro> --exec …`: sin la shell de inicio de la distribución. */
export const argsWslExec = (distro: string, argv: readonly string[]): string[] => [
  '-d',
  distro,
  '--exec',
  ...argv,
];

/**
 * Línea para una terminal visible dentro de WSL: ejecuta el comando del catálogo y espera Intro
 * antes de cerrar, para que la persona vea el resultado. Todo validado: sin nada de la ventana.
 */
export function lineaTerminalWsl(argv: readonly string[]): string {
  for (const a of argv) {
    if (!/^[A-Za-z0-9/][A-Za-z0-9.+@_/-]*$/.test(a) && !/^-[A-Za-z-]+$/.test(a)) {
      throw argumentoInvalido('comando');
    }
  }
  return `${argv.join(' ')}; printf '\\n[WolfCore Dev] Enter: '; read wolf_x`;
}

export class TerminalPiezas {
  private instalando = false;

  constructor(private readonly d: DepsTerminalPiezas) {}

  private existe(ruta: string): Promise<boolean> {
    return (this.d.existe ?? existePorDefecto)(ruta);
  }

  /** La distribución se vuelve a comprobar contra la lista de WSL. */
  private async wsl(distro: string): Promise<{ ruta: string; raiz: string }> {
    if (this.d.sistema !== 'windows' || !this.d.wsl) {
      throw new ErrorWolf('wsl.no_disponible', 'WSL no está disponible en este equipo.');
    }
    const r = await this.d.wsl.listar();
    if (r.estado === 'no-disponible' || !r.ruta) {
      throw new ErrorWolf('wsl.no_disponible', 'WSL no está disponible en este equipo.');
    }
    if (!r.distribuciones.some((x) => x.nombre === distro && !x.interna)) {
      throw new ErrorWolf('wsl.distro_invalida', 'Esa distribución no existe o no se puede abrir.');
    }
    return { ruta: r.ruta, raiz: this.d.wsl.raiz(distro) };
  }

  private async sonda(distro: string): Promise<Sonda & { ruta: string; raiz: string }> {
    const w = await this.wsl(distro);
    let s = leerSondaWsl('', 1);
    try {
      const r = await this.d.wsl!.ejecutar(
        w.ruta,
        argsWslExec(distro, ['sh', '-c', comandoSondaWsl()]),
        PLAZO_SONDA_MS,
      );
      s = leerSondaWsl(r.salida, r.codigo);
    } catch {
      /* sin sonda: nada instalado a la vista */
    }
    return { ...s, ...w };
  }

  private async distros(): Promise<string[]> {
    if (this.d.sistema !== 'windows' || !this.d.wsl) return [];
    try {
      const r = await this.d.wsl.listar();
      return r.distribuciones.filter((x) => !x.interna).map((x) => x.nombre);
    } catch {
      return [];
    }
  }

  /** Gestores con los que se puede instalar en este destino. */
  private gestoresDestino(destino: DestinoPiezas, sonda?: Sonda): Gestor[] {
    if (destino.tipo === 'wsl') {
      const g: Gestor[] = [];
      if (sonda?.exes.has('apt-get')) g.push('apt');
      if (sonda?.exes.has('dnf')) g.push('dnf');
      if (sonda?.exes.has('pacman')) g.push('pacman');
      if (sonda?.exes.has('brew')) g.push('brew');
      g.push('oficial');
      return GESTORES.filter((x) => g.includes(x));
    }
    const l = this.d.gestores();
    const g: Gestor[] = [];
    if (this.d.sistema === 'windows') {
      if (l.winget) g.push('winget');
      g.push('psgallery');
    } else {
      if (l.brew) g.push('brew');
      if (l.apt) g.push('apt');
      if (l.dnf) g.push('dnf');
      if (l.pacman) g.push('pacman');
      g.push('oficial');
    }
    return GESTORES.filter((x) => g.includes(x));
  }

  private disponibilidad(id: IdPieza, destino: DestinoPiezas): DisponibilidadPieza {
    const p = PIEZAS[id];
    if (destino.tipo === 'wsl') return p.linux && p.categoria !== 'pwsh' ? 'si' : 'no';
    if (this.d.sistema === 'windows') {
      if (p.windows === 'nativo') return 'si';
      return p.windows === 'wsl' ? 'solo-wsl' : 'no';
    }
    // Las piezas de PowerShell también existen en Linux y macOS, pero su perfil se edita en Windows.
    if (p.categoria === 'pwsh') return 'no';
    return (this.d.sistema === 'macos' ? p.macos : p.linux) ? 'si' : 'no';
  }

  private ejecutablesDe(id: IdPieza): readonly string[] {
    const p = PIEZAS[id];
    return this.d.sistema === 'windows' && p.ejecutablesWindows
      ? p.ejecutablesWindows
      : p.ejecutables;
  }

  /** Versiones de un módulo de PowerShell por sus carpetas (sin ejecutar PowerShell). */
  private async versionModulo(modulo: string, documentos: string | null): Promise<string | null> {
    const versiones: string[] = [];
    for (const c of this.d.carpetasModulos(documentos)) {
      const base = path.join(c, modulo);
      const entradas = await readdir(base, { withFileTypes: true }).catch(() => []);
      for (const e of entradas) {
        if (e.isDirectory() && /^\d+(\.\d+){1,3}$/.test(e.name)) versiones.push(e.name);
      }
      if (entradas.length > 0 && (await this.existe(path.join(base, `${modulo}.psd1`)))) {
        versiones.push('0');
      }
    }
    if (versiones.length === 0) return null;
    const orden = (v: string): number[] => v.split('.').map(Number);
    versiones.sort((a, b) => {
      const x = orden(a);
      const y = orden(b);
      for (let i = 0; i < 4; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (y[i] ?? 0) - (x[i] ?? 0);
      return 0;
    });
    return versiones[0]!;
  }

  private async estadoLocalPieza(
    id: IdPieza,
    documentos: string | null,
  ): Promise<{ instalado: boolean; version: string | null }> {
    const p = PIEZAS[id];
    if (p.modulo) {
      const v = await this.versionModulo(p.modulo, documentos);
      return { instalado: v !== null, version: v && v !== '0' ? v : null };
    }
    if (p.carpetaInicio) {
      return {
        instalado: await this.existe(path.join(this.d.inicio, p.carpetaInicio)),
        version: null,
      };
    }
    if (p.archivos) {
      for (const a of p.archivos)
        if (await this.existe(a)) return { instalado: true, version: null };
      return { instalado: false, version: null };
    }
    for (const e of this.ejecutablesDe(id)) {
      const ruta = this.d.buscar(e);
      if (ruta) return { instalado: true, version: await this.d.version(ruta) };
    }
    return { instalado: false, version: null };
  }

  private estadoWslPieza(id: IdPieza, s: Sonda): boolean {
    const p = PIEZAS[id];
    if (p.carpetaInicio) return s.dirs.has(p.carpetaInicio);
    if (p.archivos) return p.archivos.some((a) => s.archivos.has(a));
    return p.ejecutables.some((e) => s.exes.has(e));
  }

  /** Inicio del usuario predeterminado de la distribución, visto desde Windows. */
  private inicioWsl(raiz: string, usuario: string | null): string {
    if (!usuario) {
      throw new ErrorWolf('wsl.distro_invalida', 'Esa distribución no existe o no se puede abrir.');
    }
    return usuario === 'root' ? path.join(raiz, 'root') : path.join(raiz, 'home', usuario);
  }

  /** Ruta de un archivo de configuración en un destino (null si no corresponde a ese destino). */
  private async rutaArchivo(
    archivo: ArchivoShell,
    destino: DestinoPiezas,
    inicioWsl?: string,
  ): Promise<{ ruta: string; raiz: string } | null> {
    if (archivo === 'pwsh7' || archivo === 'ps5') {
      if (destino.tipo !== 'local' || this.d.sistema !== 'windows') return null;
      const docs = await this.d.documentos();
      return docs ? { ruta: this.d.rutaPerfilPs(docs, archivo), raiz: this.d.inicio } : null;
    }
    const nombre = NOMBRE_ARCHIVO_UNIX[archivo];
    if (destino.tipo === 'wsl') {
      return inicioWsl ? { ruta: path.join(inicioWsl, nombre), raiz: inicioWsl } : null;
    }
    // En Windows nativo solo tiene sentido `.gitconfig` (no hay Zsh ni Bash propios).
    if (this.d.sistema === 'windows' && archivo !== 'gitconfig') return null;
    return { ruta: path.join(this.d.inicio, nombre), raiz: this.d.inicio };
  }

  private async estadoArchivos(
    destino: DestinoPiezas,
    inicioWsl?: string,
  ): Promise<EstadoArchivoShell[]> {
    const salida: EstadoArchivoShell[] = [];
    for (const a of ARCHIVOS_SHELL) {
      const r = await this.rutaArchivo(a, destino, inicioWsl).catch(() => null);
      if (!r) continue;
      const texto = await leerPerfil(r.ruta, { raizSinEnlaces: r.raiz }).catch(() => null);
      salida.push({
        id: a,
        ruta: r.ruta,
        existe: texto !== null,
        bloques: IDS_INTEGRACION.filter(
          (i) =>
            INTEGRACIONES[i].archivos.includes(a) &&
            hayBloqueMarcado(texto, INTEGRACIONES[i].marca),
        ),
      });
    }
    return salida;
  }

  async estado(destinoBruto: unknown): Promise<EstadoPiezas> {
    const destino = leerDestino(destinoBruto);
    const distros = await this.distros();
    if (destino.tipo === 'wsl') {
      const s = await this.sonda(destino.distro);
      const gestores = this.gestoresDestino(destino, s);
      const inicio = s.usuario ? this.inicioWsl(s.raiz, s.usuario) : undefined;
      return {
        sistema: this.d.sistema,
        destino: textoDestino(destino),
        distros,
        gestores,
        usuario: s.usuario,
        piezas: IDS_PIEZA.map((id) =>
          this.fila(id, destino, gestores, this.estadoWslPieza(id, s), null),
        ),
        archivos: inicio ? await this.estadoArchivos(destino, inicio) : [],
      };
    }
    const docs = this.d.sistema === 'windows' ? await this.d.documentos().catch(() => null) : null;
    const gestores = this.gestoresDestino(destino);
    const piezas: EstadoPieza[] = [];
    for (const id of IDS_PIEZA) {
      const disp = this.disponibilidad(id, destino);
      const e =
        disp === 'si' ? await this.estadoLocalPieza(id, docs) : { instalado: false, version: null };
      piezas.push(this.fila(id, destino, gestores, e.instalado, e.version));
    }
    return {
      sistema: this.d.sistema,
      destino: 'local',
      distros,
      gestores,
      usuario: null,
      piezas,
      archivos: await this.estadoArchivos(destino),
    };
  }

  private fila(
    id: IdPieza,
    destino: DestinoPiezas,
    gestores: Gestor[],
    instalado: boolean,
    version: string | null,
  ): EstadoPieza {
    const p = PIEZAS[id];
    const disponible = this.disponibilidad(id, destino);
    const propios = disponible === 'si' ? gestores.filter((g) => comandoPieza(id, g) !== null) : [];
    const probar =
      destino.tipo === 'wsl' || this.d.sistema !== 'windows'
        ? Boolean(p.prueba)
        : Boolean(p.pruebaWindows);
    return {
      id,
      nombre: p.nombre,
      categoria: p.categoria,
      windows: p.windows,
      linux: p.linux,
      macos: p.macos,
      web: p.web,
      disponible,
      instalado,
      version,
      gestores: propios,
      probar: probar && disponible === 'si',
    };
  }

  /** Qué se ejecutaría (o se copiaría) y cómo, para mostrarlo ANTES de confirmar. */
  async comando(
    piezaBruta: unknown,
    gestorBruto: unknown,
    destinoBruto: unknown,
  ): Promise<ComandoMostrado> {
    const { id, gestor, destino } = this.validar(piezaBruta, gestorBruto, destinoBruto);
    if (this.disponibilidad(id, destino) !== 'si') {
      throw new ErrorWolf('herramientas.pieza_no_disponible', 'Esa pieza no se ofrece aquí.');
    }
    const c = comandoPieza(id, gestor);
    if (!c) throw new ErrorWolf('herramientas.pieza_no_disponible', 'Esa pieza no se ofrece aquí.');
    if (gestor === 'oficial') return { pieza: id, gestor, texto: c.texto, modo: 'copiar' };
    if (destino.tipo === 'wsl') {
      return {
        pieza: id,
        gestor,
        texto: `wsl -d ${destino.distro} -- ${c.texto}`,
        modo: 'terminal',
      };
    }
    if (c.sudo) return { pieza: id, gestor, texto: c.texto, modo: 'terminal' };
    if (this.d.sistema === 'windows' && gestor !== 'winget' && gestor !== 'psgallery') {
      throw new ErrorWolf('herramientas.pieza_no_disponible', 'Esa pieza no se ofrece aquí.');
    }
    const paquete = PIEZAS[id].paquetes.winget;
    return {
      pieza: id,
      gestor,
      texto: c.texto,
      modo: 'app',
      ...(gestor === 'winget' && paquete
        ? { acuerdos: { nombre: PIEZAS[id].nombre, id: paquete, comando: c.texto } }
        : {}),
    };
  }

  private validar(
    pieza: unknown,
    gestor: unknown,
    destino: unknown,
  ): { id: IdPieza; gestor: Gestor; destino: DestinoPiezas } {
    if (!esIdPieza(pieza)) throw argumentoInvalido('pieza');
    if (typeof gestor !== 'string' || !(GESTORES as readonly string[]).includes(gestor)) {
      throw argumentoInvalido('gestor');
    }
    return { id: pieza, gestor: gestor as Gestor, destino: leerDestino(destino) };
  }

  /**
   * Instala en segundo plano SOLO con un gestor que no pide permisos (winget con alcance de
   * usuario, la Galería de PowerShell para el usuario actual o Homebrew). Exige `confirmado === true`.
   */
  async instalar(
    piezaBruta: unknown,
    gestorBruto: unknown,
    destinoBruto: unknown,
    confirmado: unknown,
  ): Promise<{ salida: string }> {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'herramientas.config_sin_confirmar',
        'Confirme el cambio antes de continuar.',
      );
    }
    const mostrado = await this.comando(piezaBruta, gestorBruto, destinoBruto);
    if (mostrado.modo !== 'app') {
      throw new ErrorWolf(
        'herramientas.pieza_requiere_terminal',
        'Esto se instala desde una terminal: ábrala con el comando.',
      );
    }
    const id = mostrado.pieza;
    const paquete = PIEZAS[id].paquetes[mostrado.gestor]!;
    if (!PAQUETE_VALIDO.test(paquete)) throw argumentoInvalido('pieza');
    let ejecutable: string | null;
    let args: string[];
    if (mostrado.gestor === 'psgallery') {
      const c = this.d.comandoModulo(paquete, await this.d.pwsh7());
      ejecutable = c.ejecutable;
      args = c.args;
    } else {
      const c = comandoPieza(id, mostrado.gestor)!;
      const g = this.d.gestores();
      ejecutable =
        mostrado.gestor === 'winget' ? g.winget : mostrado.gestor === 'brew' ? g.brew : null;
      args = c.argv.slice(1);
    }
    if (!ejecutable) {
      throw new ErrorWolf('herramientas.pieza_gestor_ausente', 'No se encontró el gestor.', {
        gestor: mostrado.gestor,
      });
    }
    if (this.instalando) {
      throw new ErrorWolf('herramientas.pieza_ocupado', 'Ya hay una instalación en curso.');
    }
    this.instalando = true;
    try {
      const r = await this.d.ejecutar(ejecutable, args, PLAZO_INSTALAR_MS);
      if (r.codigo !== 0) {
        throw new ErrorWolf(
          'herramientas.pieza_instalacion_fallo',
          'La instalación no terminó bien.',
          {
            codigo: r.codigo,
          },
        );
      }
      return { salida: r.salida.slice(-1500) };
    } finally {
      this.instalando = false;
    }
  }

  /**
   * Abre una terminal VISIBLE con el comando de instalación (lo que pide `sudo` y todo lo de WSL):
   * lo ejecuta la persona, que ve y responde lo que el gestor le pregunte. Exige confirmación.
   */
  async abrirInstalacion(
    piezaBruta: unknown,
    gestorBruto: unknown,
    destinoBruto: unknown,
    confirmado: unknown,
  ): Promise<void> {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'herramientas.config_sin_confirmar',
        'Confirme el cambio antes de continuar.',
      );
    }
    const mostrado = await this.comando(piezaBruta, gestorBruto, destinoBruto);
    if (mostrado.modo !== 'terminal') throw argumentoInvalido('gestor');
    const destino = leerDestino(destinoBruto);
    const c = comandoPieza(mostrado.pieza, mostrado.gestor)!;
    if (destino.tipo === 'wsl') {
      const w = await this.wsl(destino.distro);
      // Homebrew de Linux no suele estar en el PATH de `sh -c`: va por su ruta fija.
      const argv = mostrado.gestor === 'brew' ? [BREW_LINUX, ...c.argv.slice(1)] : [...c.argv];
      await this.d.abrirTerminal(this.d.inicio, [
        w.ruta,
        ...argsWslExec(destino.distro, ['sh', '-c', lineaTerminalWsl(argv)]),
      ]);
      return;
    }
    const g = this.d.gestores();
    const rutas: Partial<Record<Gestor, string | null>> = {
      apt: g.apt,
      dnf: g.dnf,
      pacman: g.pacman,
    };
    const programa = rutas[mostrado.gestor];
    if (!programa || !g.sudo) {
      throw new ErrorWolf('herramientas.pieza_gestor_ausente', 'No se encontró el gestor.', {
        gestor: mostrado.gestor,
      });
    }
    // `sudo <gestor por ruta absoluta> …`: la contraseña la escribe la persona en la terminal.
    await this.d.abrirTerminal(this.d.inicio, [g.sudo, programa, ...c.argv.slice(2)]);
  }

  /** «Probar»: abre el efecto o el monitor en una terminal externa (nunca en la ventana de la app). */
  async probar(piezaBruta: unknown, destinoBruto: unknown): Promise<void> {
    if (!esIdPieza(piezaBruta)) throw argumentoInvalido('pieza');
    const id = piezaBruta;
    const destino = leerDestino(destinoBruto);
    const p = PIEZAS[id];
    if (this.disponibilidad(id, destino) !== 'si') {
      throw new ErrorWolf('herramientas.pieza_no_disponible', 'Esa pieza no se ofrece aquí.');
    }
    if (destino.tipo === 'wsl') {
      if (!p.prueba)
        throw new ErrorWolf('herramientas.pieza_no_disponible', 'Esa pieza no se ofrece aquí.');
      const s = await this.sonda(destino.distro);
      if (!this.estadoWslPieza(id, s)) {
        throw new ErrorWolf('herramientas.pieza_no_instalada', 'Instálela primero.');
      }
      lineaTerminalWsl(p.prueba);
      await this.d.abrirTerminal(this.d.inicio, [
        s.ruta,
        ...argsWslExec(destino.distro, [...p.prueba]),
      ]);
      return;
    }
    const prueba = this.d.sistema === 'windows' ? p.pruebaWindows : p.prueba;
    if (!prueba)
      throw new ErrorWolf('herramientas.pieza_no_disponible', 'Esa pieza no se ofrece aquí.');
    const ruta = this.d.buscar(prueba[0]!);
    if (!ruta) throw new ErrorWolf('herramientas.pieza_no_instalada', 'Instálela primero.');
    await this.d.abrirTerminal(this.d.inicio, [ruta, ...prueba.slice(1)]);
  }

  private async objetivo(
    integracionBruta: unknown,
    archivoBruto: unknown,
    destinoBruto: unknown,
  ): Promise<{
    integracion: IdIntegracion;
    archivo: ArchivoShell;
    destino: DestinoPiezas;
    ruta: string;
    raiz: string;
    wsl: { ruta: string; distro: string } | null;
  }> {
    if (!esIdIntegracion(integracionBruta)) throw argumentoInvalido('integracion');
    if (!esArchivoShell(archivoBruto)) throw argumentoInvalido('archivo');
    const integracion = integracionBruta;
    const archivo = archivoBruto;
    if (!INTEGRACIONES[integracion].archivos.includes(archivo)) throw argumentoInvalido('archivo');
    const destino = leerDestino(destinoBruto);
    let inicioWsl: string | undefined;
    let wsl: { ruta: string; distro: string } | null = null;
    if (destino.tipo === 'wsl') {
      const s = await this.sonda(destino.distro);
      inicioWsl = this.inicioWsl(s.raiz, s.usuario);
      wsl = { ruta: s.ruta, distro: destino.distro };
    }
    const r = await this.rutaArchivo(archivo, destino, inicioWsl);
    if (!r) throw argumentoInvalido('archivo');
    return { integracion, archivo, destino, ...r, wsl };
  }

  private calculo(o: { integracion: IdIntegracion; archivo: ArchivoShell }, accion: unknown) {
    if (accion !== 'poner' && accion !== 'quitar') throw argumentoInvalido('accion');
    const bloque = accion === 'poner' ? bloqueIntegracion(o.integracion, o.archivo) : null;
    const marca = INTEGRACIONES[o.integracion].marca;
    const nombre =
      o.archivo === 'pwsh7' || o.archivo === 'ps5' ? 'perfil' : NOMBRE_ARCHIVO_UNIX[o.archivo];
    return (actual: string | null): string => {
      const r = calcularBloqueMarcado(actual, marca, bloque, nombre);
      return r.accion === 'sin_cambios' ? (actual ?? '') : r.texto;
    };
  }

  private opciones(raiz: string) {
    return { raizSinEnlaces: raiz, ...(this.d.ahora ? { ahora: this.d.ahora() } : {}) };
  }

  /** Vista previa (diff) de poner o quitar una integración; no escribe nada. */
  async vista(
    integracion: unknown,
    archivo: unknown,
    destino: unknown,
    accion: unknown,
  ): Promise<VistaIntegracion> {
    const o = await this.objetivo(integracion, archivo, destino);
    const v = await vistaAjena(o.ruta, this.calculo(o, accion), this.opciones(o.raiz));
    return {
      ...v,
      integracion: o.integracion,
      archivo: o.archivo,
      destino: textoDestino(o.destino),
    };
  }

  /** Escribe EXACTAMENTE lo de la vista previa (huellas), con copia con fecha y escritura atómica. */
  async aplicar(
    integracion: unknown,
    archivo: unknown,
    destino: unknown,
    accion: unknown,
    huellaBase: unknown,
    huella: unknown,
    confirmado: unknown,
  ): Promise<ResultadoIntegracion> {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'herramientas.config_sin_confirmar',
        'Confirme el cambio antes de continuar.',
      );
    }
    for (const [h, c] of [
      [huellaBase, 'huellaBase'],
      [huella, 'huella'],
    ] as const) {
      if (typeof h !== 'string' || !/^[0-9a-f]{64}$/.test(h)) throw argumentoInvalido(c);
    }
    const o = await this.objetivo(integracion, archivo, destino);
    const calcular = this.calculo(o, accion);
    const escribir = () =>
      aplicarAjeno(
        o.ruta,
        calcular,
        { ...this.opciones(o.raiz), huellaBase: huellaBase as string, huella: huella as string },
        this.d.ganchos,
      );
    if (!o.wsl) return { ...(await escribir()), modo: 'no-aplica' };
    return this.conservandoModo(
      o.wsl,
      NOMBRE_ARCHIVO_UNIX[o.archivo as 'zshrc' | 'bashrc' | 'gitconfig'],
      escribir,
    );
  }

  /**
   * Al escribir por `\\wsl.localhost` el archivo pierde sus permisos (600 → 644): se leen antes con
   * `stat -c %a` y se devuelven con `chmod` (comandos constantes; el nombre sale de la lista cerrada).
   */
  private async conservandoModo(
    w: { ruta: string; distro: string },
    nombre: string,
    escribir: () => Promise<{ respaldo: string | null; cambiado: boolean }>,
  ): Promise<ResultadoIntegracion> {
    if (!/^\.[a-z]+$/.test(nombre)) throw argumentoInvalido('archivo');
    const ejecutar = this.d.wsl!.ejecutar;
    let modo: string | null = null;
    try {
      const r = await ejecutar(
        w.ruta,
        argsWslExec(w.distro, ['sh', '-c', `stat -c %a ~/${nombre}`]),
        PLAZO_SONDA_MS,
      );
      const t = (r.salida.split(/\r?\n/)[0] ?? '').trim();
      if (r.codigo === 0 && MODO_ARCHIVO.test(t)) modo = t;
    } catch {
      /* sin modo previo */
    }
    const res = await escribir();
    if (!res.cambiado || modo === null) return { ...res, modo: 'no-aplica' };
    try {
      const r = await ejecutar(
        w.ruta,
        argsWslExec(w.distro, ['sh', '-c', `chmod ${modo} ~/${nombre}`]),
        PLAZO_SONDA_MS,
      );
      return { ...res, modo: r.codigo === 0 ? 'restaurado' : 'no-restaurado' };
    } catch {
      return { ...res, modo: 'no-restaurado' };
    }
  }
}

import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import type { EjecutarEnWsl } from '../plataforma/promptWslWin';
import {
  nombreDistroValido,
  type DistroWsl,
  type EstadoWsl,
  type ResultadoWsl,
} from '../plataforma/wslWin';
import {
  aplicarAjeno,
  ultimaCopiaAjena,
  vistaAjena,
  type GanchosAjeno,
  type VistaAjena,
} from './archivoAjeno';
import {
  calcularShell,
  nombreTemaShellValido,
  temaDeBloqueShell,
  type ProgramaShell,
} from './bloqueShell';
import { leerPerfil } from './perfilPowerShell';

/**
 * Oh My Zsh / Oh My Bash dentro de WSL (G2t). Todo lo de archivos va por la carpeta que WSL publica
 * en Windows (`\\wsl.localhost\<distro>\home\<usuario>`) con el patrón de archivos ajenos (vista
 * previa con diff, huellas, copia con fecha, escritura atómica y Deshacer). Lo único que se
 * EJECUTA es `wsl.exe` (ruta absoluta del listado de WSL), siempre con `-d <distro>` tomada de la
 * lista de WSL y un comando CONSTANTE: una sonda de solo lectura y, con la confirmación explícita
 * de la persona, el clon verificado de un commit fijado. Nada del usuario se interpola en ningún comando. Sin
 * administrador (si falta zsh, bash o git no se instala nada: se explica cómo).
 */
export const PROGRAMAS_WSL = ['ohmyzsh', 'ohmybash'] as const;

/**
 * Instalación SIN `curl | sh`: se clona un COMMIT FIJADO aquí en el código y se verifica que lo
 * descargado es exactamente ese commit. Nada de `master`: lo que se ejecuta después (el propio
 * framework, al abrir una terminal) es siempre un código que alguien de WolfCore revisó.
 *
 * CÓMO ACTUALIZAR EL COMMIT (a mano, revisándolo): con `gh api repos/<dueño>/<repo>/commits/<rama>
 * --jq .sha` se obtiene el SHA de 40 caracteres del último commit; se revisa el cambio desde el
 * anterior (`gh api repos/<dueño>/<repo>/compare/<anterior>...<nuevo>`), se comprueba que la
 * plantilla sigue en `templates/...` (`gh api repos/<dueño>/<repo>/git/trees/<sha>?recursive=1`) y
 * se sustituye el SHA en `FIJADO_OHMYZSH` / `FIJADO_OHMYBASH`. La prueba comprueba que el comando
 * lo contiene y lo verifica.
 *
 * Fijados el 2026-11-30 (último commit de la rama por omisión, `master`, de cada repo):
 *  - ohmyzsh/ohmyzsh   f8277e5043302a15094bedffcaca48e497fbcbac (2026-11-29)
 *  - ohmybash/oh-my-bash 94c2977eda06f230aafa9628fcd869123f01896b (2026-10-28)
 */
export const FIJADO_OHMYZSH = 'f8277e5043302a15094bedffcaca48e497fbcbac';
export const FIJADO_OHMYBASH = '94c2977eda06f230aafa9628fcd869123f01896b';

/**
 * Comando constante (sin comillas simples ni nada interpolado). Falla si la carpeta ya existe; si
 * algo falla a medias, borra lo que él mismo creó (la carpeta nueva) para no dejar un «instalado»
 * roto. Crea el rc de la plantilla solo si no existe.
 */
function comandoClonar(
  carpeta: string,
  repo: string,
  sha: string,
  plantilla: string,
  rc: string,
): string {
  const url = `https://github.com/${repo}.git`;
  return [
    'set -e',
    `[ ! -e ~/${carpeta} ]`,
    `limpiar() { [ $? -eq 0 ] || rm -rf ~/${carpeta}; }`,
    'trap limpiar EXIT',
    `git init -q ~/${carpeta}`,
    `cd ~/${carpeta}`,
    `git fetch -q --depth 1 ${url} ${sha}`,
    'git checkout -q FETCH_HEAD',
    `[ "$(git rev-parse HEAD)" = ${sha} ]`,
    `git remote add origin ${url}`,
    `[ -e ~/${rc} ] || cp ${plantilla} ~/${rc}`,
  ].join('; ');
}

export const COMANDO_INSTALAR_OHMYZSH = comandoClonar(
  '.oh-my-zsh',
  'ohmyzsh/ohmyzsh',
  FIJADO_OHMYZSH,
  'templates/zshrc.zsh-template',
  '.zshrc',
);
export const COMANDO_INSTALAR_OHMYBASH = comandoClonar(
  '.oh-my-bash',
  'ohmybash/oh-my-bash',
  FIJADO_OHMYBASH,
  'templates/bashrc.osh-template',
  '.bashrc',
);

/**
 * Argumentos de `wsl.exe` para correr un comando constante: `--exec` lo lanza SIN la shell de
 * inicio de la distribución (esa expandiría `$` y leería los archivos de arranque del usuario) y
 * `sh -c` interpreta el texto una sola vez, dentro de la distribución. Es lo que se muestra.
 */
export const argsWsl = (distro: string, comando: string): string[] => [
  '-d',
  distro,
  '--exec',
  'sh',
  '-c',
  comando,
];

/** Primera línea: el usuario predeterminado; luego, qué programas hay (uno por línea). */
const COMANDO_SONDA =
  'id -un; for p in zsh bash git; do command -v "$p" >/dev/null 2>&1 && echo "$p"; done; exit 0';

const NOMBRE_USUARIO = /^[A-Za-z_][A-Za-z0-9._-]{0,31}$/;
const PLAZO_SONDA_MS = 20_000;
/** Usuario con el que `wsl.exe` entra en la distribución (el mismo para el que `~` vale). */
const COMANDO_USUARIO = 'id -un';
const MODO_ARCHIVO = /^[0-7]{3,4}$/;
const PLAZO_INSTALACION_MS = 10 * 60_000;

interface ConfPrograma {
  carpeta: string;
  rc: string;
  shell: 'zsh' | 'bash';
  requisitos: readonly string[];
  comando: string;
}

const PROGRAMA: Record<ProgramaShell, ConfPrograma> = {
  ohmyzsh: {
    carpeta: '.oh-my-zsh',
    rc: '.zshrc',
    shell: 'zsh',
    requisitos: ['zsh', 'git'],
    comando: COMANDO_INSTALAR_OHMYZSH,
  },
  ohmybash: {
    carpeta: '.oh-my-bash',
    rc: '.bashrc',
    shell: 'bash',
    requisitos: ['bash', 'git'],
    comando: COMANDO_INSTALAR_OHMYBASH,
  },
};

export interface DistroPrompt {
  nombre: string;
  porDefecto: boolean;
  version: 1 | 2;
}

export interface EstadoPromptWsl {
  estado: EstadoWsl;
  distros: DistroPrompt[];
}

/**
 * A qué vuelve «Volver al aspecto anterior»: el tema del bloque de WolfCore Dev que había antes del
 * último cambio (`tema` null: no había bloque, es decir, el aspecto propio de la persona).
 */
export interface AspectoAnteriorWsl {
  tema: string | null;
}

export interface ArchivoRcWsl {
  existe: boolean;
  /** Tema que puso WolfCore en el bloque (null: sin bloque). */
  tema: string | null;
  /** null: no hay a qué volver (nunca se cambió aquí, o el archivo ya está como antes). */
  anterior: AspectoAnteriorWsl | null;
}

export interface UsuarioWsl {
  nombre: string;
  /** Shell de inicio de sesión según /etc/passwd (`otro` si no es zsh ni bash; null si no se pudo leer). */
  shell: 'zsh' | 'bash' | 'otro' | null;
  ohMyZsh: boolean;
  ohMyBash: boolean;
  zshrc: ArchivoRcWsl;
  bashrc: ArchivoRcWsl;
}

export interface DetallePromptWsl {
  distro: string;
  /** Usuario predeterminado de la distribución (el del instalador); null si no se pudo saber. */
  predeterminado: string | null;
  herramientas: { zsh: boolean; bash: boolean; git: boolean };
  usuarios: UsuarioWsl[];
}

export interface ComandoInstalarWsl {
  ejecutable: string;
  args: string[];
  /** El comando tal como se muestra a la persona antes de confirmar. */
  comando: string;
}

export interface ResultadoInstalarWsl {
  estado: 'instalado' | 'ya-instalado';
  /** Final de la salida del instalador (sin colores). */
  salida: string;
}

/** Qué pasó con los permisos del archivo tras escribirlo (ver `PromptWsl.escribirConservandoModo`). */
export type ModoWsl = 'restaurado' | 'no-restaurado' | 'no-aplica';

export type ResultadoEscrituraWsl = { respaldo: string | null; cambiado: boolean; modo: ModoWsl };

export interface VistaTemaWsl extends VistaAjena {
  distro: string;
  usuario: string;
  programa: ProgramaShell;
}

export interface VistaDeshacerWsl extends VistaTemaWsl {
  copia: string;
  /** Tema al que se vuelve (null: se quita el bloque y queda el aspecto propio de la persona). */
  temaAnterior: string | null;
}

export interface DepsPromptWsl {
  listar: () => Promise<ResultadoWsl>;
  /** Raíz de los archivos de la distribución (`\\wsl.localhost\<distro>`; una carpeta temporal en pruebas). */
  raiz: (distro: string) => string;
  ejecutar: EjecutarEnWsl;
  ahora?: () => Date;
  /** Solo para pruebas. */
  ganchos?: GanchosAjeno;
}

const argumentoInvalido = (campo: string): ErrorWolf =>
  new ErrorWolf('ia.argumento_invalido', `Argumento no válido: ${campo}`, { campo });

const esDirectorio = (ruta: string): Promise<boolean> =>
  stat(ruta).then(
    (i) => i.isDirectory(),
    () => false,
  );

/** Quita secuencias de color y controles de la salida del instalador. */
function limpiarSalida(t: string): string {
  const esc = String.fromCharCode(27);
  return t
    .replace(new RegExp(`${esc}\\[[0-9;?]*[A-Za-z]`, 'g'), '')
    .split('')
    .filter((c) => c === '\n' || c.charCodeAt(0) >= 32)
    .join('')
    .trim()
    .slice(-1500);
}

export class PromptWsl {
  private instalando = false;
  private readonly predeterminados = new Map<string, { usuario: string | null; hasta: number }>();

  constructor(private readonly d: DepsPromptWsl) {}

  async estado(): Promise<EstadoPromptWsl> {
    const r = await this.d.listar();
    return {
      estado: r.estado,
      distros: r.distribuciones
        .filter((x) => !x.interna)
        .map((x) => ({ nombre: x.nombre, porDefecto: x.porDefecto, version: x.version })),
    };
  }

  /** La distribución se vuelve a comprobar contra la lista de WSL: la ventana nunca decide qué se usa. */
  private async distro(nombre: unknown): Promise<{ ruta: string; distro: DistroWsl }> {
    const r = await this.d.listar();
    if (r.estado === 'no-disponible' || !r.ruta) {
      throw new ErrorWolf('wsl.no_disponible', 'WSL no está disponible en este equipo.');
    }
    const d = nombreDistroValido(nombre)
      ? r.distribuciones.find((x) => x.nombre === nombre && !x.interna)
      : undefined;
    if (!d) {
      throw new ErrorWolf('wsl.distro_invalida', 'Esa distribución no existe o no se puede abrir.');
    }
    return { ruta: r.ruta, distro: d };
  }

  private programa(p: unknown): ProgramaShell {
    if (p !== 'ohmyzsh' && p !== 'ohmybash') throw argumentoInvalido('programa');
    return p;
  }

  private async nombresUsuario(distro: string): Promise<string[]> {
    const entradas = await readdir(path.join(this.d.raiz(distro), 'home'), {
      withFileTypes: true,
    }).catch(() => []);
    return entradas
      .filter((e) => e.isDirectory() && NOMBRE_USUARIO.test(e.name))
      .map((e) => e.name)
      .sort();
  }

  private async usuario(distro: string, usuario: unknown): Promise<string> {
    if (typeof usuario !== 'string' || !NOMBRE_USUARIO.test(usuario)) {
      throw argumentoInvalido('usuario');
    }
    if (!(await this.nombresUsuario(distro)).includes(usuario)) throw argumentoInvalido('usuario');
    // Solo el usuario predeterminado: es con quien `wsl.exe` entra (para devolver los permisos del
    // archivo) y a quien WSL atribuye lo que se escribe por `\\wsl.localhost`. El de otra persona
    // de la misma distribución no se toca.
    if ((await this.predeterminado(distro)) !== usuario) throw argumentoInvalido('usuario');
    return usuario;
  }

  /** Usuario predeterminado según la distribución (sonda constante; se recuerda un minuto). */
  private async predeterminado(distro: string): Promise<string | null> {
    const ahora = (this.d.ahora?.() ?? new Date()).getTime();
    const previo = this.predeterminados.get(distro);
    if (previo && ahora < previo.hasta) return previo.usuario;
    const { ruta } = await this.distro(distro);
    let usuario: string | null = null;
    try {
      const r = await this.d.ejecutar(ruta, argsWsl(distro, COMANDO_USUARIO), PLAZO_SONDA_MS);
      const primero = (r.salida.split(/\r?\n/)[0] ?? '').trim();
      if (r.codigo === 0 && NOMBRE_USUARIO.test(primero)) usuario = primero;
    } catch {
      /* sin sonda: no se puede escribir (no se sabe quién es) */
    }
    this.predeterminados.set(distro, { usuario, hasta: ahora + 60_000 });
    return usuario;
  }

  /**
   * Los archivos creados por `\\wsl.localhost` salen con los permisos por omisión, no con los del
   * original (un `.bashrc` privado, 600, pasaría a 644). Por eso: antes de escribir se lee el modo
   * con un comando constante (`stat -c %a ~/<archivo>`, dentro de la distribución como su usuario
   * predeterminado) y, tras escribir, se devuelve con otro (`chmod <modo> ~/<archivo>`). El nombre
   * del archivo sale de la lista cerrada (`.zshrc` / `.bashrc`) y el modo solo vale si son 3 o 4
   * cifras octales. Si no se pudo leer o devolver, la escritura ya hecha no se deshace: se avisa
   * con `modo: 'no-restaurado'` (el contenido es el de la vista previa y se puede deshacer).
   */
  private async escribirConservandoModo(
    o: Awaited<ReturnType<PromptWsl['objetivo']>>,
    escribir: () => Promise<{ respaldo: string | null; cambiado: boolean }>,
  ): Promise<ResultadoEscrituraWsl> {
    const { ruta } = await this.distro(o.distro);
    const rc = PROGRAMA[o.programa].rc;
    let modo: string | null = null;
    try {
      const r = await this.d.ejecutar(
        ruta,
        argsWsl(o.distro, `stat -c %a ~/${rc}`),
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
      const r = await this.d.ejecutar(
        ruta,
        argsWsl(o.distro, `chmod ${modo} ~/${rc}`),
        PLAZO_SONDA_MS,
      );
      return { ...res, modo: r.codigo === 0 ? 'restaurado' : 'no-restaurado' };
    } catch {
      return { ...res, modo: 'no-restaurado' };
    }
  }

  private carpetaUsuario(distro: string, usuario: string): string {
    return path.join(this.d.raiz(distro), 'home', usuario);
  }

  /**
   * Estado de un rc: si existe, el tema del bloque y a qué se puede volver. Lo anterior sale de la
   * última copia con fecha (la que se guarda justo antes de cada cambio hecho aquí): solo se mira
   * su bloque marcado, nunca se copia el archivo entero. Solo lectura.
   */
  private async leerRc(home: string, programa: ProgramaShell): Promise<ArchivoRcWsl> {
    const ruta = path.join(home, PROGRAMA[programa].rc);
    const texto = await leerPerfil(ruta, { raizSinEnlaces: home }).catch(() => null);
    const tema = temaDeBloqueShell(texto, programa);
    let anterior: AspectoAnteriorWsl | null = null;
    if (texto !== null) {
      const copia = await ultimaCopiaAjena(ruta, { raizSinEnlaces: home }).catch(() => null);
      if (copia) {
        const previo = temaDeBloqueShell(copia.texto, programa);
        if (previo !== tema) anterior = { tema: previo };
      }
    }
    return { existe: texto !== null, tema, anterior };
  }

  /** Shell de inicio de sesión de cada usuario (`/etc/passwd`, solo lectura, con tope de tamaño). */
  private async shellsDe(distro: string): Promise<Map<string, 'zsh' | 'bash' | 'otro'>> {
    const r = new Map<string, 'zsh' | 'bash' | 'otro'>();
    const texto = await readFile(path.join(this.d.raiz(distro), 'etc', 'passwd'), 'utf8').catch(
      () => '',
    );
    for (const l of texto.slice(0, 256 * 1024).split('\n')) {
      const c = l.split(':');
      if (c.length < 7 || !NOMBRE_USUARIO.test(c[0]!)) continue;
      const sh = (c[6] ?? '').trim().split('/').pop();
      r.set(c[0]!, sh === 'zsh' || sh === 'bash' ? sh : 'otro');
    }
    return r;
  }

  async detalle(nombre: unknown): Promise<DetallePromptWsl> {
    const { ruta, distro } = await this.distro(nombre);
    let lineas: string[] = [];
    try {
      const r = await this.d.ejecutar(ruta, argsWsl(distro.nombre, COMANDO_SONDA), PLAZO_SONDA_MS);
      if (r.codigo === 0) lineas = r.salida.split(/\r?\n/).map((l) => l.trim());
    } catch {
      /* sin sonda: se muestra lo que se vea en los archivos */
    }
    const primero = lineas[0] ?? '';
    const hay = (p: string): boolean => lineas.slice(1).includes(p);
    const shells = await this.shellsDe(distro.nombre);
    const usuarios: UsuarioWsl[] = [];
    for (const u of await this.nombresUsuario(distro.nombre)) {
      const home = this.carpetaUsuario(distro.nombre, u);
      usuarios.push({
        nombre: u,
        shell: shells.get(u) ?? null,
        ohMyZsh: await esDirectorio(path.join(home, PROGRAMA.ohmyzsh.carpeta)),
        ohMyBash: await esDirectorio(path.join(home, PROGRAMA.ohmybash.carpeta)),
        zshrc: await this.leerRc(home, 'ohmyzsh'),
        bashrc: await this.leerRc(home, 'ohmybash'),
      });
    }
    return {
      distro: distro.nombre,
      predeterminado: NOMBRE_USUARIO.test(primero) ? primero : null,
      herramientas: { zsh: hay('zsh'), bash: hay('bash'), git: hay('git') },
      usuarios,
    };
  }

  /** El comando exacto que se ejecutaría (para mostrarlo antes de confirmar). */
  async comando(programa: unknown, nombre: unknown): Promise<ComandoInstalarWsl> {
    const p = this.programa(programa);
    const { ruta, distro } = await this.distro(nombre);
    const args = argsWsl(distro.nombre, PROGRAMA[p].comando);
    return {
      ejecutable: ruta,
      args,
      comando: `wsl.exe ${args.slice(0, 5).join(' ')} '${args[5]}'`,
    };
  }

  /**
   * Ejecuta el instalador OFICIAL dentro de la distribución, solo con `confirmado === true`. Antes
   * comprueba (sonda constante) que estén los programas que necesita; no instala paquetes del
   * sistema (eso pide `sudo`): si faltan, lo dice y la guía trae los comandos.
   */
  async instalar(
    programa: unknown,
    nombre: unknown,
    confirmado: unknown,
  ): Promise<ResultadoInstalarWsl> {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'wsl.sin_confirmar',
        'Confirme la acción en el diálogo antes de continuar.',
      );
    }
    const p = this.programa(programa);
    const c = PROGRAMA[p];
    const { ruta, distro } = await this.distro(nombre);
    if (this.instalando) {
      throw new ErrorWolf('wsl.ocupado', 'Ya hay una instalación de WSL en curso.');
    }
    this.instalando = true;
    try {
      const det = await this.detalle(distro.nombre);
      const faltan = c.requisitos.filter(
        (r) => !det.herramientas[r as keyof typeof det.herramientas],
      );
      if (faltan.length > 0) {
        throw new ErrorWolf(
          'herramientas.wsl_faltan_requisitos',
          'Faltan programas en la distribución para instalarlo.',
          { faltan: faltan.join(', ') },
        );
      }
      const suyo = det.usuarios.find((u) => u.nombre === det.predeterminado);
      if (suyo && (p === 'ohmyzsh' ? suyo.ohMyZsh : suyo.ohMyBash)) {
        return { estado: 'ya-instalado', salida: '' };
      }
      const r = await this.d.ejecutar(
        ruta,
        argsWsl(distro.nombre, c.comando),
        PLAZO_INSTALACION_MS,
      );
      if (r.codigo !== 0) {
        throw new ErrorWolf(
          'herramientas.wsl_instalacion_fallo',
          'El instalador no terminó bien.',
          { codigo: r.codigo },
        );
      }
      return { estado: 'instalado', salida: limpiarSalida(r.salida) };
    } finally {
      this.instalando = false;
    }
  }

  /** Temas que hay instalados para ese usuario (solo nombres válidos). */
  async temas(nombre: unknown, usuario: unknown, programa: unknown): Promise<string[]> {
    const { distro } = await this.distro(nombre);
    const u = await this.usuario(distro.nombre, usuario);
    const p = this.programa(programa);
    const base = path.join(this.carpetaUsuario(distro.nombre, u), PROGRAMA[p].carpeta, 'themes');
    const entradas = await readdir(base, { withFileTypes: true }).catch(() => []);
    const salida: string[] = [];
    for (const e of entradas) {
      if (p === 'ohmyzsh') {
        const m = /^(.+)\.zsh-theme$/.exec(e.name);
        if (e.isFile() && m && nombreTemaShellValido(m[1])) salida.push(m[1]);
      } else if (
        e.isDirectory() &&
        nombreTemaShellValido(e.name) &&
        (await stat(path.join(base, e.name, `${e.name}.theme.sh`)).then(
          (i) => i.isFile(),
          () => false,
        ))
      ) {
        salida.push(e.name);
      }
    }
    return salida.sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
  }

  private async objetivo(nombre: unknown, usuario: unknown, programa: unknown) {
    const { distro } = await this.distro(nombre);
    const u = await this.usuario(distro.nombre, usuario);
    const p = this.programa(programa);
    const home = this.carpetaUsuario(distro.nombre, u);
    return {
      distro: distro.nombre,
      usuario: u,
      programa: p,
      home,
      ruta: path.join(home, PROGRAMA[p].rc),
    };
  }

  private opciones(home: string) {
    return {
      raizSinEnlaces: home,
      ...(this.d.ahora ? { ahora: this.d.ahora() } : {}),
    };
  }

  /** `tema` null = quitar el bloque. Un tema solo vale si está instalado para ese usuario. */
  private async calcular(
    o: Awaited<ReturnType<PromptWsl['objetivo']>>,
    tema: unknown,
  ): Promise<(actual: string | null) => string> {
    if (tema !== null) {
      if (
        typeof tema !== 'string' ||
        !(await this.temas(o.distro, o.usuario, o.programa)).includes(tema)
      ) {
        throw argumentoInvalido('tema');
      }
    }
    const archivo = PROGRAMA[o.programa].rc;
    return (actual) => calcularShell(actual, o.programa, tema as string | null, archivo).texto;
  }

  /**
   * «Volver al aspecto anterior» (deshacer): solo el BLOQUE de WolfCore. Con el tema que traía la última copia (null: sin
   * bloque) se vuelve a calcular sobre el archivo tal como está ahora, así lo que se haya cambiado
   * fuera después se conserva.
   */
  private calcularDeshacer(
    o: Awaited<ReturnType<PromptWsl['objetivo']>>,
    copia: string,
  ): (actual: string | null) => string {
    const previo = temaDeBloqueShell(copia, o.programa);
    const archivo = PROGRAMA[o.programa].rc;
    return (actual) => calcularShell(actual, o.programa, previo, archivo).texto;
  }

  async vistaTema(
    nombre: unknown,
    usuario: unknown,
    programa: unknown,
    tema: unknown,
  ): Promise<VistaTemaWsl> {
    const o = await this.objetivo(nombre, usuario, programa);
    const v = await vistaAjena(o.ruta, await this.calcular(o, tema), this.opciones(o.home));
    return { ...v, distro: o.distro, usuario: o.usuario, programa: o.programa };
  }

  async aplicarTema(
    nombre: unknown,
    usuario: unknown,
    programa: unknown,
    tema: unknown,
    huellaBase: string,
    huella: string,
    confirmado: unknown,
  ): Promise<ResultadoEscrituraWsl> {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'herramientas.config_sin_confirmar',
        'Confirme el cambio antes de continuar.',
      );
    }
    const o = await this.objetivo(nombre, usuario, programa);
    const calculo = await this.calcular(o, tema);
    return this.escribirConservandoModo(o, () =>
      aplicarAjeno(
        o.ruta,
        calculo,
        { ...this.opciones(o.home), huellaBase, huella },
        this.d.ganchos,
      ),
    );
  }

  async deshacerVista(
    nombre: unknown,
    usuario: unknown,
    programa: unknown,
  ): Promise<VistaDeshacerWsl> {
    const o = await this.objetivo(nombre, usuario, programa);
    const { nombre: copia, texto } = await ultimaCopiaAjena(o.ruta, this.opciones(o.home));
    const v = await vistaAjena(o.ruta, this.calcularDeshacer(o, texto), this.opciones(o.home));
    return {
      ...v,
      distro: o.distro,
      usuario: o.usuario,
      programa: o.programa,
      copia,
      temaAnterior: temaDeBloqueShell(texto, o.programa),
    };
  }

  async deshacer(
    nombre: unknown,
    usuario: unknown,
    programa: unknown,
    huellaBase: string,
    huella: string,
    confirmado: unknown,
  ): Promise<ResultadoEscrituraWsl> {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'herramientas.config_sin_confirmar',
        'Confirme el cambio antes de continuar.',
      );
    }
    const o = await this.objetivo(nombre, usuario, programa);
    return this.escribirConservandoModo(o, () =>
      aplicarAjeno(
        o.ruta,
        async (actual) =>
          this.calcularDeshacer(
            o,
            (await ultimaCopiaAjena(o.ruta, this.opciones(o.home))).texto,
          )(actual),
        { ...this.opciones(o.home), huellaBase, huella },
        this.d.ganchos,
      ),
    );
  }
}

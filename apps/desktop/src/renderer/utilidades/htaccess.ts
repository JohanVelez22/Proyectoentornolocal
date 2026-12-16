/**
 * .htaccess → Nginx (P8). Traduce las directivas corrientes de un `.htaccess` al interior de un
 * bloque `server { }`. Solo texto: no lee ni escribe archivos ni toca ningún sitio.
 *
 * Regla: lo que no se puede traducir con seguridad NO se adivina. Sale como comentario, con su
 * número de línea y el motivo, para que la persona decida.
 */

export const MAX_LARGO_HTACCESS = 100_000;

export type MotivoSinConvertir =
  /** Directiva que no está entre las que se traducen. */
  | 'desconocida'
  /** Condiciones o marcas de mod_rewrite sin un equivalente seguro. */
  | 'reglas'
  /** Ajustes de PHP: van en php.ini o en `.user.ini`, no en Nginx. */
  | 'php'
  /** Bloque para un Apache al que le falta ese módulo. */
  | 'bloque'
  /** No se entiende: faltan datos o están mal escritos. */
  | 'sintaxis';

export interface SinConvertir {
  linea: number;
  texto: string;
  motivo: MotivoSinConvertir;
}

/** Diferencias con Apache que conviene decir aunque la línea se haya traducido. */
export type NotaHtaccess = 'autorizacion' | 'subidas' | 'cabeceras' | 'claves' | 'orden';

export type ResultadoHtaccess =
  | { ok: false; motivo: 'vacio' | 'largo' }
  | {
      ok: true;
      nginx: string;
      convertidas: number;
      sinConvertir: SinConvertir[];
      notas: NotaHtaccess[];
    };

interface Linea {
  linea: number;
  texto: string;
}
interface Directiva extends Linea {
  nombre: string;
  args: string[];
}
interface Condicion {
  prueba: string;
  patron: string;
  marcas: string[];
}
interface Bloque extends Linea {
  /** Su contenido no se traduce (ya se anotó el bloque). */
  saltar: boolean;
  /** `<Files>` / `<FilesMatch>`: expresión regular de la ruta. */
  patron?: string;
  hecho: boolean;
}

/** Parte los argumentos como Apache: comillas dobles o simples. Null si falta cerrar una. */
function argumentos(texto: string): string[] | null {
  const res: string[] = [];
  let i = 0;
  while (i < texto.length) {
    const c = texto[i]!;
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    let actual = '';
    if (c === '"' || c === "'") {
      i++;
      while (i < texto.length && texto[i] !== c) {
        if (texto[i] === '\\' && texto[i + 1] === c) i++;
        actual += texto[i++];
      }
      if (i >= texto.length) return null;
      i++;
    } else {
      while (i < texto.length && !/\s/.test(texto[i]!)) actual += texto[i++];
    }
    res.push(actual);
  }
  return res;
}

/** Texto entre comillas de Nginx, o null si lleva `$` (Nginx no deja escribirlo) o controles. */
function entreComillas(valor: string): string | null {
  if (/[$\p{Cc}]/u.test(valor)) return null;
  return `"${valor.replace(/(["\\])/g, '\\$1')}"`;
}

/** Expresión regular para Nginx: entre comillas si lleva algo que cortaría la línea. */
const regexNginx = (patron: string): string =>
  /[{};"'\s#]/.test(patron) ? `"${patron.replace(/"/g, '\\"')}"` : patron;

/** Regex que entiende también JavaScript; lo demás (`(?i)`, `\\`) se deja a la persona. */
function regexValida(patron: string): boolean {
  if (patron === '' || /\p{Cc}/u.test(patron) || patron.includes('\\\\')) return false;
  try {
    new RegExp(patron);
    return true;
  } catch {
    return false;
  }
}

/** Ruta o dirección sin nada que Nginx lea como variable, bloque o fin de orden. */
const destinoSimple = (d: string): boolean => /^[^\s;{}"'$%\\]+$/.test(d);
/** Igual, pero admite las capturas `$1`…`$9`. */
const destinoConCapturas = (d: string): boolean =>
  /^[^\s;{}"'%\\]+$/.test(d) && !/\$(?!\d)/.test(d);
const absoluta = (d: string): boolean => /^https?:\/\//i.test(d);
const escaparRegex = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const CODIGOS: ReadonlyMap<string, string> = new Map([
  ['permanent', '301'],
  ['temp', '302'],
  ['seeother', '303'],
  ['gone', '410'],
]);

const EXTENSIONES: ReadonlyMap<string, string> = new Map([
  ['text/css', 'css'],
  ['text/javascript', 'js'],
  ['application/javascript', 'js'],
  ['application/x-javascript', 'js'],
  ['text/html', 'html?'],
  ['text/plain', 'txt'],
  ['application/json', 'json'],
  ['application/pdf', 'pdf'],
  ['image/jpg', 'jpe?g'],
  ['image/jpeg', 'jpe?g'],
  ['image/png', 'png'],
  ['image/gif', 'gif'],
  ['image/webp', 'webp'],
  ['image/avif', 'avif'],
  ['image/svg+xml', 'svg'],
  ['image/x-icon', 'ico'],
  ['image/vnd.microsoft.icon', 'ico'],
  ['font/woff', 'woff'],
  ['font/woff2', 'woff2'],
  ['font/ttf', 'ttf'],
  ['font/otf', 'otf'],
  ['application/font-woff', 'woff'],
  ['application/font-woff2', 'woff2'],
  ['video/mp4', 'mp4'],
  ['video/webm', 'webm'],
  ['audio/mpeg', 'mp3'],
]);

const UNIDADES: ReadonlyMap<string, string> = new Map([
  ['year', 'y'],
  ['month', 'M'],
  ['week', 'w'],
  ['day', 'd'],
  ['hour', 'h'],
  ['minute', 'm'],
  ['second', 's'],
]);

/**
 * «access plus 1 month» → `1M`; `A3600` → `3600s`. Null si no se entiende o si cuenta desde la
 * fecha del archivo (`modification`), que se comporta distinto.
 */
export function duracionNginx(texto: string): string | null {
  const t = texto.trim().toLowerCase().replace(/\s+/g, ' ');
  const corto = /^a(\d{1,9})$/.exec(t);
  if (corto) return Number(corto[1]) === 0 ? '-1' : `${corto[1]}s`;
  const m =
    /^(?:access|now)(?: plus)?((?: \d{1,9} (?:year|month|week|day|hour|minute|second)s?)+)$/.exec(
      t,
    );
  if (!m) return null;
  const partes = [...m[1]!.matchAll(/(\d+) (year|month|week|day|hour|minute|second)/g)];
  if (partes.every((p) => Number(p[1]) === 0)) return '-1';
  const unidades = partes.map((p) => `${p[1]}${UNIDADES.get(p[2]!)}`);
  return unidades.length === 1 ? unidades[0]! : `"${unidades.join(' ')}"`;
}

/** Líneas lógicas: sin comentarios ni vacías, y una `\` al final une con la siguiente. */
function lineasLogicas(entrada: string): Linea[] {
  const res: Linea[] = [];
  let pendiente: Linea | null = null;
  for (const [i, cruda] of entrada.split(/\r\n|\r|\n/).entries()) {
    const texto = cruda.trim();
    const actual: Linea = pendiente
      ? { linea: pendiente.linea, texto: `${pendiente.texto} ${texto}`.trim() }
      : { linea: i + 1, texto };
    if (actual.texto.endsWith('\\')) {
      pendiente = { ...actual, texto: actual.texto.slice(0, -1).trimEnd() };
      continue;
    }
    pendiente = null;
    if (actual.texto !== '' && !actual.texto.startsWith('#')) res.push(actual);
  }
  if (pendiente && pendiente.texto !== '') res.push(pendiente);
  return res;
}

/** Directivas que no cambian nada al pasar a Nginx. */
const SIN_EFECTO = new Set(['rewriteengine', 'expiresactive', 'order', 'satisfy']);

const esNegar = (d: Directiva): boolean => {
  const a = d.args.join(' ').toLowerCase();
  return (
    (d.nombre === 'require' && a === 'all denied') || (d.nombre === 'deny' && a === 'from all')
  );
};

class Conversor {
  private readonly generales: string[] = [];
  private readonly reescrituras: string[] = [];
  private readonly ubicaciones: string[] = [];
  private readonly sinConvertir: SinConvertir[] = [];
  private readonly notas = new Set<NotaHtaccess>();
  private readonly caducidades = new Map<string, string>();
  private readonly comprimir = new Set<string>();
  private readonly pila: Bloque[] = [];
  private condiciones: { d: Directiva; c: Condicion | null }[] = [];
  private convertidas = 0;
  private hayFrontal = false;
  private base = '/';
  private zona = '';
  private usuarios: string | null = null;
  private pideUsuario: Directiva | null = null;

  convertir(lineas: readonly Linea[]): ResultadoHtaccess {
    for (const l of lineas) this.linea(l);
    this.vaciarCondiciones();
    this.terminar();
    const pendientes = [...this.sinConvertir].sort((a, b) => a.linea - b.linea);
    const bloques = [
      this.generales,
      this.reescrituras,
      this.ubicaciones,
      pendientes.map((s) => `# [${s.linea}] ${s.texto}`),
    ].filter((b) => b.length > 0);
    return {
      ok: true,
      nginx: bloques.map((b) => b.join('\n')).join('\n\n'),
      convertidas: this.convertidas,
      sinConvertir: pendientes,
      notas: [...this.notas],
    };
  }

  private anotar(l: Linea, motivo: MotivoSinConvertir): void {
    const texto = l.texto.replace(/\p{Cc}+/gu, ' ').slice(0, 300);
    this.sinConvertir.push({ linea: l.linea, texto, motivo });
  }

  private general(linea: string): void {
    this.generales.push(linea);
    this.convertidas++;
  }

  /** Orden que Nginx no admite dos veces: gana la última, como en Apache. */
  private unica(clave: string, valor: string): void {
    const i = this.generales.findIndex((g) => g.startsWith(`${clave} `));
    if (i >= 0) this.generales.splice(i, 1);
    this.general(`${clave} ${valor};`);
  }

  private reescribir(...lineas: string[]): void {
    this.reescrituras.push(...lineas);
    this.convertidas++;
  }

  private ubicar(cabecera: string, ...dentro: string[]): void {
    this.ubicaciones.push(`location ${cabecera} {`, ...dentro.map((x) => `    ${x}`), '}');
    this.convertidas++;
    if (cabecera.startsWith('~')) this.notas.add('orden');
  }

  private vaciarCondiciones(): void {
    for (const { d } of this.condiciones) this.anotar(d, 'reglas');
    this.condiciones = [];
  }

  private linea(l: Linea): void {
    if (l.texto.startsWith('</')) {
      this.vaciarCondiciones();
      const b = this.pila.pop();
      if (b?.patron !== undefined && !b.hecho) this.anotar(b, 'desconocida');
      return;
    }
    const saltando = this.pila.some((b) => b.saltar);
    if (l.texto.startsWith('<')) {
      this.vaciarCondiciones();
      this.abrir(l, saltando);
      return;
    }
    if (saltando) return;
    const m = /^(\S+)\s*(.*)$/.exec(l.texto);
    const args = argumentos(m?.[2] ?? '');
    const d: Directiva = { ...l, nombre: (m?.[1] ?? '').toLowerCase(), args: args ?? [] };
    if (d.nombre !== 'rewritecond' && d.nombre !== 'rewriterule') this.vaciarCondiciones();
    if (!args) {
      if (d.nombre === 'rewritecond') this.condiciones.push({ d, c: null });
      else {
        this.vaciarCondiciones();
        this.anotar(d, 'sintaxis');
      }
      return;
    }
    const archivo = this.pila.findLast((b) => b.patron !== undefined);
    if (archivo) this.enArchivo(d, archivo);
    else this.directiva(d);
  }

  private abrir(l: Linea, saltando: boolean): void {
    const abrir = (saltar: boolean, patron?: string): void => {
      this.pila.push({ ...l, saltar, hecho: false, ...(patron === undefined ? {} : { patron }) });
    };
    if (saltando) {
      abrir(true);
      return;
    }
    const m = /^<\s*([A-Za-z]+)\s*(.*?)\s*>$/.exec(l.texto);
    const tipo = (m?.[1] ?? '').toLowerCase();
    const args = argumentos(m?.[2] ?? '') ?? [];
    if (tipo === 'ifmodule' && args.length === 1) {
      const negado = args[0]!.startsWith('!');
      if (negado) this.anotar(l, 'bloque');
      abrir(negado);
      return;
    }
    if ((tipo === 'files' || tipo === 'filesmatch') && args.length > 0) {
      const esRegex = tipo === 'filesmatch' || args[0] === '~';
      const crudo = (args[0] === '~' ? args[1] : args[0]) ?? '';
      // Apache mira solo el nombre del archivo; Nginx, la ruta entera: el inicio es una barra.
      const patron = esRegex
        ? crudo.replace(/^\^/, '/')
        : `/${escaparRegex(crudo).replace(/\\\*/g, '[^/]*').replace(/\\\?/g, '[^/]')}$`;
      if (crudo !== '' && regexValida(patron) && !patron.replace(/\[\^/g, '').includes('^')) {
        abrir(false, patron);
        return;
      }
    }
    this.anotar(l, 'desconocida');
    abrir(true);
  }

  private enArchivo(d: Directiva, bloque: Bloque): void {
    if (d.nombre === 'order' || d.nombre === 'satisfy') return;
    if (esNegar(d)) {
      // Sin distinguir mayúsculas, como el disco de Windows.
      if (!bloque.hecho) this.ubicar(`~* ${regexNginx(bloque.patron!)}`, 'deny all;');
      bloque.hecho = true;
      return;
    }
    bloque.hecho = true;
    this.anotar(
      { linea: d.linea, texto: `${bloque.texto} ${d.texto}` },
      d.nombre.startsWith('php_') ? 'php' : 'desconocida',
    );
  }

  private terminar(): void {
    for (const b of this.pila) if (b.patron !== undefined && !b.hecho) this.anotar(b, 'sintaxis');
    if (this.pideUsuario) {
      const archivo = this.usuarios ? entreComillas(this.usuarios) : null;
      const zona = entreComillas(this.zona || 'Restricted');
      if (archivo && zona) {
        this.unica('auth_basic', zona);
        this.unica('auth_basic_user_file', archivo);
        this.notas.add('claves');
      } else this.anotar(this.pideUsuario, 'sintaxis');
    }
    if (this.comprimir.size > 0) {
      // text/html siempre se comprime: repetirlo da un aviso al arrancar.
      const tipos = [...this.comprimir].filter((x) => x !== 'text/html');
      this.generales.push('gzip on;');
      if (tipos.length > 0) this.generales.push(`gzip_types ${tipos.join(' ')};`);
    }
    const porTiempo = new Map<string, string[]>();
    for (const [ext, tiempo] of this.caducidades)
      porTiempo.set(tiempo, [...(porTiempo.get(tiempo) ?? []), ext]);
    for (const [tiempo, exts] of porTiempo) {
      this.ubicar(`~* \\.(${exts.join('|')})$`, `expires ${tiempo};`);
      this.convertidas--; // Ya se contó cada línea de Apache.
    }
  }

  private directiva(d: Directiva): void {
    const a = d.args;
    const bajo = a.map((x) => x.toLowerCase());
    const todo = bajo.join(' ');
    if (SIN_EFECTO.has(d.nombre)) return;
    if (esNegar(d)) {
      this.general('deny all;');
      return;
    }
    switch (d.nombre) {
      case 'rewritebase':
        if (destinoSimple(a[0] ?? '') && a[0]!.startsWith('/'))
          this.base = a[0]!.endsWith('/') ? a[0]! : `${a[0]!}/`;
        else this.anotar(d, 'sintaxis');
        return;
      case 'rewritecond': {
        const marcas = (/^\[(.*)\]$/.exec(a[2] ?? '')?.[1] ?? '').toUpperCase().split(',');
        const c = a.length < 2 ? null : { prueba: a[0]!, patron: a[1]!, marcas };
        this.condiciones.push({ d, c });
        return;
      }
      case 'rewriterule':
        this.regla(d);
        return;
      case 'redirect':
      case 'redirectpermanent':
      case 'redirecttemp':
      case 'redirectmatch':
        this.redireccion(d);
        return;
      case 'errordocument': {
        const [codigo = '', destino = ''] = a;
        const vale = destinoSimple(destino) && (destino.startsWith('/') || absoluta(destino));
        if (/^[45]\d\d$/.test(codigo) && vale) this.general(`error_page ${codigo} ${destino};`);
        else this.anotar(d, 'desconocida');
        return;
      }
      case 'directoryindex':
        if (a.length > 0 && a.every(destinoSimple) && bajo[0] !== 'disabled')
          this.unica('index', a.join(' '));
        else this.anotar(d, 'desconocida');
        return;
      case 'options': {
        const listar = bajo.findLast((o) => /^[+-]?indexes$/.test(o));
        if (listar) this.unica('autoindex', listar.startsWith('-') ? 'off' : 'on');
        const conocida =
          /^([+-]?(indexes|followsymlinks|symlinksifownermatch)|-(multiviews|execcgi|includes))$/;
        if (!bajo.every((o) => conocida.test(o))) this.anotar(d, 'desconocida');
        return;
      }
      case 'adddefaultcharset':
        if (/^[\w-]+$/.test(todo) && todo !== 'on') this.unica('charset', a[0]!);
        else this.anotar(d, 'desconocida');
        return;
      case 'header':
        this.cabecera(d);
        return;
      case 'expiresdefault': {
        const t = duracionNginx(todo);
        if (t) this.unica('expires', t);
        else this.anotar(d, 'sintaxis');
        return;
      }
      case 'expiresbytype': {
        const ext = EXTENSIONES.get(bajo[0] ?? '');
        const t = duracionNginx(bajo.slice(1).join(' '));
        if (ext && t) {
          this.caducidades.set(ext, t);
          this.convertidas++;
        } else this.anotar(d, t ? 'desconocida' : 'sintaxis');
        return;
      }
      case 'addoutputfilterbytype': {
        const tipos = bajo.slice(1);
        if (
          bajo[0] === 'deflate' &&
          tipos.length > 0 &&
          tipos.every((x) => /^[\w.+-]+\/[\w.+-]+$/.test(x))
        ) {
          for (const x of tipos) this.comprimir.add(x);
          this.convertidas++;
        } else this.anotar(d, 'desconocida');
        return;
      }
      case 'authtype':
        if (todo !== 'basic') this.anotar(d, 'desconocida');
        return;
      case 'authname':
        this.zona = a.join(' ');
        return;
      case 'authuserfile':
        this.usuarios = (a[0] ?? '').replaceAll('\\', '/');
        return;
      case 'require':
        if (todo === 'valid-user') this.pideUsuario = d;
        else if (todo !== 'all granted') this.anotar(d, 'desconocida');
        return;
      case 'allow':
        if (todo !== 'from all') this.anotar(d, 'desconocida');
        return;
      default:
        break;
    }
    if (/^php_(admin_)?(value|flag)$/.test(d.nombre)) {
      // El tamaño de subida se limita en los dos sitios: en PHP y también en Nginx.
      if (bajo[0] === 'post_max_size' && /^\d{1,6}[kmg]?$/.test(bajo[1] ?? '')) {
        this.unica('client_max_body_size', bajo[1]!);
        this.notas.add('subidas');
      }
      this.anotar(d, 'php');
      return;
    }
    this.anotar(d, 'desconocida');
  }

  private cabecera(d: Directiva): void {
    const a = /^(always|onsuccess)$/i.test(d.args[0] ?? '') ? d.args.slice(1) : d.args;
    const [accion = '', nombre = '', valor = ''] = a;
    const texto = entreComillas(valor);
    // `%{…}` lo calcula Apache, y un cuarto argumento es una condición (`env=…`).
    if (
      a.length === 3 &&
      /^(set|add)$/i.test(accion) &&
      /^[\w-]+:?$/.test(nombre) &&
      texto &&
      !valor.includes('%{')
    ) {
      this.general(`add_header ${nombre.replace(/:$/, '')} ${texto} always;`);
      this.notas.add('cabeceras');
    } else this.anotar(d, 'desconocida');
  }

  private redireccion(d: Directiva): void {
    const a = [...d.args];
    let codigo = d.nombre === 'redirectpermanent' ? '301' : '302';
    const pedido = (a[0] ?? '').toLowerCase();
    if (/^redirect(match)?$/.test(d.nombre) && (/^\d{3}$/.test(pedido) || CODIGOS.has(pedido))) {
      codigo = CODIGOS.get(pedido) ?? pedido;
      a.shift();
    }
    const [origen = '', destino = ''] = a;
    const lleva = a.length === 2 && /^30[12378]$/.test(codigo);
    const corta = a.length === 1 && /^(403|404|410)$/.test(codigo);
    const inicio = destino.startsWith('/') || absoluta(destino);
    if (d.nombre === 'redirectmatch') {
      if (!regexValida(origen) || !(corta || (lleva && inicio && destinoConCapturas(destino)))) {
        this.anotar(d, 'reglas');
        return;
      }
      this.ubicar(`~ ${regexNginx(origen)}`, `return ${codigo}${corta ? '' : ` ${destino}`};`);
      return;
    }
    const valeOrigen = origen.startsWith('/') && destinoSimple(origen);
    if (!valeOrigen || !(corta || (lleva && inicio && destinoSimple(destino)))) {
      this.anotar(d, 'sintaxis');
      return;
    }
    // `Redirect` vale para la ruta y para todo lo que cuelga de ella, y añade el resto al destino.
    const conBarra = origen.endsWith('/');
    const patron = conBarra ? `^${escaparRegex(origen)}(.*)$` : `^${escaparRegex(origen)}(/.*)?$`;
    this.ubicar(
      `~ ${regexNginx(patron)}`,
      corta ? `return ${codigo};` : `return ${codigo} ${destino}$1$is_args$args;`,
    );
  }

  private regla(d: Directiva): void {
    const previas = this.condiciones;
    this.condiciones = [];
    const hecha = this.intentarRegla(
      d,
      previas.map((x) => x.c),
    );
    if (hecha) return;
    for (const x of previas) this.anotar(x.d, 'reglas');
    this.anotar(d, 'reglas');
  }

  /** Reconoce los usos corrientes de mod_rewrite; false si no está seguro del equivalente. */
  private intentarRegla(d: Directiva, conds: (Condicion | null)[]): boolean {
    const [patron = '', destino = '', crudas = ''] = d.args;
    const cs = conds.filter((c) => c !== null);
    if (d.args.length < 2 || cs.length !== conds.length) return false;
    const marcas = (/^\[(.*)\]$/.exec(crudas)?.[1] ?? '')
      .split(',')
      .map((m) => m.trim().toUpperCase())
      .filter(Boolean);

    // Pasar una cabecera a PHP (Authorization, X-XSRF-Token): en Nginx ya llega sola.
    if (
      destino === '-' &&
      marcas.some((m) => m.startsWith('E=HTTP_')) &&
      marcas.every((m) => /^(E=HTTP_[\w]+:%\{HTTP:[\w-]+\}|L)$/.test(m)) &&
      cs.every((c) => /^%\{HTTP:[\w-]+\}$/i.test(c.prueba))
    ) {
      this.notas.add('autorizacion');
      this.convertidas++;
      return true;
    }
    if (!marcas.every((m) => /^(L|END|QSA|NC|NE|F|G|R(=\w+)?)$/.test(m))) return false;
    if (cs.some((c) => c.marcas.some((m) => /^\s*(OR|ORNEXT)\s*$/.test(m)))) return false;
    const r = marcas.find((m) => /^R(=|$)/.test(m));
    const pedido = (r?.split('=')[1] ?? '302').toLowerCase();
    const codigo = r ? (CODIGOS.get(pedido) ?? pedido) : '';
    if (r && !/^30[1278]$/.test(codigo)) return false;
    const corta = marcas.includes('F') ? '403' : marcas.includes('G') ? '410' : '';
    const todo = /^(\^|\.|\^?\(?\.[*+]\)?\$?)$/.test(patron);

    if (corta === '' && !r && this.frontal(patron, destino, marcas, cs, todo)) return true;
    if (r && todo && this.httpsOWww(destino, codigo, cs)) return true;
    if (r && this.barraFinal(patron, destino, codigo, cs, todo)) return true;
    if (cs.length > 0) return false;
    return this.sinCondiciones(patron, destino, marcas, codigo, corta);
  }

  /** Controlador frontal (Laravel, WordPress, Symfony…): lo que no existe va a un archivo. */
  private frontal(
    patron: string,
    destino: string,
    marcas: string[],
    cs: Condicion[],
    todo: boolean,
  ): boolean {
    // WordPress: «index.php se queda como está» ya lo hace la ubicación de PHP.
    if (cs.length === 0 && destino === '-' && /^\^index\\?\.php\$$/.test(patron)) {
      this.convertidas++;
      return true;
    }
    const existe =
      /^%\{REQUEST_FILENAME\}$|^%\{DOCUMENT_ROOT\}\/?(%\{REQUEST_URI\}|%\{REQUEST_FILENAME\})$/i;
    if (
      !todo ||
      this.hayFrontal ||
      !cs.some((c) => c.patron === '!-f') ||
      !cs.every((c) => existe.test(c.prueba) && /^!-[fdl]$/.test(c.patron))
    )
      return false;
    const m = /^([\w./-]+\.(?:php|html?))(\?[\w=&$./-]*)?$/.exec(destino);
    if (!m) return false;
    const archivo = m[1]!.startsWith('/') ? m[1]! : `${this.base}${m[1]!}`;
    const carpeta = cs.some((c) => c.patron === '!-d') ? ' $uri/' : '';
    const consulta = m[2] ?? '';
    if (consulta === '') {
      this.ubicar(this.base, `try_files $uri${carpeta} ${archivo}?$query_string;`);
    } else {
      // `index.php?url=$1`: $1 va sin la barra inicial, así que hace falta capturarlo.
      const captura = /^\^?\(\.[*+]\)\$?$/.test(patron);
      if (/\$(?!1(?!\d))/.test(consulta) || (consulta.includes('$1') && !captura)) return false;
      this.ubicar(this.base, `try_files $uri${carpeta} @frontal;`);
      this.ubicar(
        '@frontal',
        `rewrite ^${escaparRegex(this.base)}(.*)$ ${archivo}${consulta}${marcas.includes('QSA') ? '' : '?'} last;`,
      );
      this.convertidas--;
    }
    this.hayFrontal = true;
    return true;
  }

  private httpsOWww(destino: string, codigo: string, cs: Condicion[]): boolean {
    const unica = cs[0];
    if (cs.length !== 1 || !unica) return false;
    const prueba = unica.prueba.toUpperCase();
    const p = unica.patron;
    const misma = /^https:\/\/%\{(HTTP_HOST|SERVER_NAME)\}(%\{REQUEST_URI\}|\/\$1)$/i.test(destino);
    if (misma) {
      const directo =
        (prueba === '%{HTTPS}' && /^(!=?on|!\^on\$|=?off|\^off\$)$/i.test(p)) ||
        (prueba === '%{SERVER_PORT}' && /^(=?80|\^80\$|!=?443|!\^443\$)$/.test(p));
      const proxy =
        prueba === '%{HTTP:X-FORWARDED-PROTO}' &&
        /^(!=?https|!\^https\$|=?http|\^http\$)$/i.test(p);
      if (!directo && !proxy) return false;
      this.reescribir(
        directo ? 'if ($scheme = http) {' : 'if ($http_x_forwarded_proto != "https") {',
        `    return ${codigo} https://$host$request_uri;`,
        '}',
      );
      return true;
    }
    if (prueba !== '%{HTTP_HOST}') return false;
    const m =
      /^(https?|%\{REQUEST_SCHEME\}):\/\/(www\.)?%(1|\{HTTP_HOST\})(%\{REQUEST_URI\}|\/\$1)$/i.exec(
        destino,
      );
    if (!m) return false;
    const esquema = m[1]!.startsWith('%') ? '$scheme' : m[1]!.toLowerCase();
    if (/^\^www\\?\.\(\.[+*]\)\$?$/i.test(p) && m[3] === '1' && !m[2]) {
      this.reescribir(
        'if ($host ~* ^www\\.(.+)$) {',
        `    return ${codigo} ${esquema}://$1$request_uri;`,
        '}',
      );
      return true;
    }
    if (/^!\^www\\?\.$/i.test(p) && m[2] && m[3] !== '1') {
      this.reescribir(
        'if ($host !~* ^www\\.) {',
        `    return ${codigo} ${esquema}://www.$host$request_uri;`,
        '}',
      );
      return true;
    }
    return false;
  }

  /** Quitar la barra final, salvo en carpetas que existen (la regla que trae Laravel). */
  private barraFinal(
    patron: string,
    destino: string,
    codigo: string,
    cs: Condicion[],
    todo: boolean,
  ): boolean {
    const carpeta = cs.filter((c) => /^%\{REQUEST_FILENAME\}$/i.test(c.prueba));
    const uri = cs.filter((c) => /^%\{REQUEST_URI\}$/i.test(c.prueba) && c.patron === '(.+)/$');
    if (carpeta.length !== 1 || carpeta[0]!.patron !== '!-d' || !/^30[12]$/.test(codigo))
      return false;
    const laravel = cs.length === 2 && uri.length === 1 && todo && destino === '%1';
    const corriente = cs.length === 1 && patron === '^(.*)/$' && destino === '/$1';
    if (!laravel && !corriente) return false;
    this.reescribir(
      'if (!-d $request_filename) {',
      `    rewrite ^/(.+)/$ /$1 ${codigo === '301' ? 'permanent' : 'redirect'};`,
      '}',
    );
    return true;
  }

  private sinCondiciones(
    crudo: string,
    destino: string,
    marcas: string[],
    codigo: string,
    corta: string,
  ): boolean {
    if (crudo.startsWith('!') || !regexValida(crudo)) return false;
    // En un .htaccess la ruta llega sin la barra inicial; en Nginx, con ella. Con una alternativa
    // suelta (`^a|b`) el ancla es solo de la primera y añadir la barra cambiaría el sentido.
    const suelto = crudo
      .replace(/\\./g, '')
      .replace(/\[[^\]]*\]/g, '')
      .replace(/\([^()]*\)/g, '');
    if (crudo.startsWith('^') && suelto.includes('|')) return false;
    const patron = crudo.startsWith('^') ? `^${escaparRegex(this.base)}${crudo.slice(1)}` : crudo;
    const sinCaja = marcas.includes('NC');
    if (corta) {
      this.ubicar(`~${sinCaja ? '*' : ''} ${regexNginx(patron)}`, `return ${corta};`);
      return true;
    }
    if (destino === '-' || !destinoConCapturas(destino)) return false;
    if (absoluta(destino) && !codigo) return false;
    if (codigo && !/^30[12]$/.test(codigo)) return false;
    const final = absoluta(destino) || destino.startsWith('/') ? destino : `${this.base}${destino}`;
    // Si el destino trae su consulta y no hay QSA, Apache descarta la anterior: en Nginx, un «?».
    const consulta = final.includes('?') && !marcas.includes('QSA') ? '?' : '';
    const marca = codigo ? (codigo === '301' ? ' permanent' : ' redirect') : '';
    const ultima = !codigo && (marcas.includes('L') || marcas.includes('END')) ? ' last' : '';
    this.reescribir(
      `rewrite ${regexNginx(sinCaja ? `(?i)${patron}` : patron)} ${final}${consulta}${marca}${ultima};`,
    );
    return true;
  }
}

export function convertirHtaccess(entrada: string): ResultadoHtaccess {
  if (entrada.trim() === '') return { ok: false, motivo: 'vacio' };
  if (entrada.length > MAX_LARGO_HTACCESS) return { ok: false, motivo: 'largo' };
  return new Conversor().convertir(lineasLogicas(entrada));
}

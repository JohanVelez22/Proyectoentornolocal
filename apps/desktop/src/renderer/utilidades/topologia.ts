import type { EstadoServicio, ServicioProyecto, Sitio, TipoSitio } from '../../shared/api';

/**
 * Vista «Diagrama» de Proyectos: la topología de servicios (sitios → servidor web → runtimes →
 * bases de datos y servicios), derivada de lo que ya tienen los almacenes (sitios, servicios) y de
 * los servicios que declara el `.env` de cada proyecto (`topologia.servicios`, solo lectura). Todo
 * es puro: sin textos (la interfaz los pone) ni acceso a nada.
 */

export type ColumnaTopologia = 'sitios' | 'web' | 'runtimes' | 'datos';

/** Estado de un nodo: el del servicio, o `sinEstado` (un runtime sin servicio, como Node). */
export type EstadoNodo =
  | 'encendido'
  | 'iniciando'
  | 'apagado'
  | 'error'
  | 'externo'
  | 'noInstalado'
  | 'aviso'
  | 'sinEstado';

export interface NodoTopologia {
  id: string;
  columna: ColumnaTopologia;
  /** Id para `LogoTecnologia` (`nginx`, `php`, `mysql`, el tipo del sitio…). */
  logo: string;
  /** Nombre técnico (Nginx, PHP, MySQL…); los sitios llevan su dominio. */
  nombre: string;
  version: string | null;
  estado: EstadoNodo;
  puertos: number[];
  /** Servicio de WolfCore Dev al que lleva el clic (null: no hay pantalla de servicio). */
  servicioId: string | null;
  /** Runtime con pantalla de versiones (`node`, `python`…), para los que no son servicio. */
  runtime: string | null;
  /** Sitios cuyo camino pasa por aquí (para resaltar y contar). */
  sitios: string[];
  /** Requiere atención: con error, o con un puerto que ocupa otro programa (de los problemas). */
  atencion: 'error' | 'aviso' | null;
}

export interface NodoSitio extends NodoTopologia {
  columna: 'sitios';
  sitioId: string;
  tipo: TipoSitio;
  https: boolean;
}

export interface GrupoSitios {
  tipo: TipoSitio;
  sitios: NodoSitio[];
}

export type EstadoArista = 'ok' | 'aviso' | 'error';

export interface AristaTopologia {
  id: string;
  desde: string;
  hasta: string;
  sitios: string[];
  /** Rojo si el destino tiene error; ámbar si está apagado o sin instalar. */
  estado: EstadoArista;
}

export interface Topologia {
  grupos: GrupoSitios[];
  web: NodoTopologia[];
  runtimes: NodoTopologia[];
  datos: NodoTopologia[];
  aristas: AristaTopologia[];
  /** Camino de cada sitio: ids de nodo en orden (sitio, web, runtime, datos). */
  cadenas: Record<string, string[]>;
  /** Nodos que requieren atención (primero los de error). */
  atencion: NodoTopologia[];
  /** Puerto HTTPS si algún sitio lo usa. */
  puertoHttps: number | null;
}

export type ServicioTopologia = Pick<
  EstadoServicio,
  'id' | 'nombre' | 'estado' | 'puertos' | 'version'
>;

export interface EntradaTopologia {
  sitios: readonly Pick<
    Sitio,
    | 'id'
    | 'nombre'
    | 'dominio'
    | 'alias'
    | 'tipo'
    | 'php'
    | 'https'
    | 'puertoProxy'
    | 'runtimes'
    | 'servidorWeb'
    | 'procesos'
  >[];
  servicios: Readonly<Record<string, ServicioTopologia | undefined>>;
  /** Servicios que declara el `.env` de cada sitio (id → lista); sin entrada, ninguno. */
  usados: Readonly<Record<string, readonly ServicioProyecto[] | undefined>>;
  /** Problemas detectados (la fuente única, `useProblemas`): solo se miran sus claves. */
  problemas?: readonly { clave: string }[];
  /** Dominios que faltan en el archivo hosts. */
  hostsPendientes?: readonly string[];
  puertoHttps?: number | null;
  /** Solo el camino de este sitio (la sección «Topología» de su tarjeta). */
  soloSitio?: string;
}

/** Tipos de sitio que corren con un runtime propio detrás del proxy de Nginx. */
const RUNTIME_DE_TIPO: Partial<Record<TipoSitio, string>> = {
  node: 'node',
  fastapi: 'python',
  rails: 'ruby',
  springboot: 'java',
  aspnet: 'dotnet',
  go: 'go',
  rust: 'rust',
  bun: 'bun',
  deno: 'deno',
  proxy: 'proxy',
};
const NOMBRE_RUNTIME: Record<string, string> = {
  node: 'Node.js',
  python: 'Python',
  ruby: 'Ruby',
  java: 'Java',
  dotnet: '.NET',
  go: 'Go',
  rust: 'Rust',
  bun: 'Bun',
  deno: 'Deno',
  proxy: 'Proxy',
};
const TIPOS_PHP: readonly TipoSitio[] = [
  'laravel',
  'codeigniter3',
  'codeigniter4',
  'wordpress',
  'personalizado',
];
const NOMBRE_DATO: Record<string, string> = {
  mysql: 'MySQL',
  mariadb: 'MariaDB',
  postgresql: 'PostgreSQL',
  mongodb: 'MongoDB',
  redis: 'Redis',
  mailpit: 'Mailpit',
  smtp4dev: 'smtp4dev',
  inbucket: 'Inbucket',
  papercut: 'Papercut',
};
const ORDEN_DATOS = [
  'mysql',
  'mariadb',
  'postgresql',
  'mongodb',
  'redis',
  'mailpit',
  'smtp4dev',
  'inbucket',
  'papercut',
];
const PUERTO_DATO: Record<string, number> = {
  mysql: 3306,
  mariadb: 3307,
  postgresql: 5432,
  mongodb: 27017,
  redis: 6379,
  mailpit: 1025,
  smtp4dev: 1025,
  inbucket: 1025,
  papercut: 1025,
};
const CAPTADORES = ['mailpit', 'smtp4dev', 'inbucket', 'papercut'];

/** Puerto FastCGI de una rama de PHP si el servicio no dice otro (como `puertosPhp` del núcleo). */
export function puertoFastCgi(rama: string): number | null {
  const m = /^(\d+)\.(\d+)/.exec(rama);
  return m ? 9000 + Number(m[1]) * 100 + Number(m[2]) * 10 : null;
}

function estadoDe(s: ServicioTopologia | undefined): EstadoNodo {
  return s ? s.estado : 'noInstalado';
}

/** El proceso al que apunta Nginx en un sitio de Node, Python… (como `procesoDelProxy` del núcleo). */
const procesoPrincipal = (s: Pick<Sitio, 'procesos'>): Sitio['procesos'][number] | undefined => {
  const p = s.procesos ?? [];
  return p.find((x) => x.proxy && x.puerto !== null) ?? p.find((x) => x.puerto !== null);
};

export function estadoArista(destino: EstadoNodo): EstadoArista {
  if (destino === 'error') return 'error';
  if (destino === 'apagado' || destino === 'noInstalado') return 'aviso';
  return 'ok';
}

const compararVersion = (a: string | null, b: string | null): number =>
  (b ?? '').localeCompare(a ?? '', undefined, { numeric: true });

/** ¿Se puede contar con este paso? (`sinEstado`: un runtime sin servicio propio). */
export const enMarcha = (e: EstadoNodo): boolean =>
  e === 'encendido' || e === 'externo' || e === 'sinEstado' || e === 'aviso';

/** Un proceso del proyecto (npm run dev, queue:work…) tal como lo nombra el supervisor. */
export const servicioDeProceso = (sitioId: string, procesoId: string): string =>
  `proy-${sitioId}-${procesoId}`;
/** Logo por el programa que lanza: el primero del comando, sin ruta ni extensión. */
function logoDeProceso(comando: readonly string[]): string {
  const p = (comando[0] ?? '')
    .split(/[\\/]/)
    .at(-1)!
    .replace(/\.(exe|cmd|bat)$/i, '')
    .toLowerCase();
  if (/^(npm|npx|pnpm|yarn|node)$/.test(p)) return 'node';
  if (/^(python\d*|py|uvicorn|flask)$/.test(p)) return 'python';
  return p || 'node';
}

/** La topología de los sitios (o de uno solo con `soloSitio`). */
export function derivarTopologia(e: EntradaTopologia): Topologia {
  const sitios = e.soloSitio ? e.sitios.filter((s) => s.id === e.soloSitio) : [...e.sitios];
  const nodos = new Map<string, NodoTopologia>();
  const aristas = new Map<string, AristaTopologia>();
  const cadenas: Record<string, string[]> = {};
  const pendientes = new Set(e.hostsPendientes ?? []);
  const nginx = e.servicios['nginx'];
  const conHttps = sitios.some((s) => s.https);
  const puertoHttps = conHttps ? (e.puertoHttps ?? 443) : null;

  const nodo = (n: Omit<NodoTopologia, 'sitios' | 'atencion'>, sitioId: string): NodoTopologia => {
    const previo = nodos.get(n.id);
    if (previo) {
      if (!previo.sitios.includes(sitioId)) previo.sitios.push(sitioId);
      return previo;
    }
    const nuevo: NodoTopologia = { ...n, sitios: [sitioId], atencion: null };
    nodos.set(n.id, nuevo);
    return nuevo;
  };
  /** ¿La petición llega viva hasta la salida de este nodo? */
  const llega = new Map<string, boolean>();
  const unir = (desde: NodoTopologia, hasta: NodoTopologia, sitioId: string): void => {
    const id = `${desde.id}>${hasta.id}`;
    const a = aristas.get(id);
    if (a) {
      if (!a.sitios.includes(sitioId)) a.sitios.push(sitioId);
      return;
    }
    aristas.set(id, {
      id,
      desde: desde.id,
      hasta: hasta.id,
      sitios: [sitioId],
      // Por un paso parado no pasa nada: aunque lo de detrás esté encendido, su línea se queda quieta.
      estado:
        hasta.estado !== 'error' && !(llega.get(desde.id) ?? true)
          ? 'aviso'
          : estadoArista(hasta.estado),
    });
    llega.set(
      hasta.id,
      (llega.get(desde.id) ?? true) && (hasta.estado === 'iniciando' || enMarcha(hasta.estado)),
    );
  };

  const estadoProceso = (sitioId: string, id: string): EstadoNodo =>
    e.servicios[servicioDeProceso(sitioId, id)]?.estado ?? 'apagado';
  const grupos = new Map<TipoSitio, NodoSitio[]>();
  for (const s of sitios) {
    const estadoNginx = estadoDe(nginx);
    const faltaHosts = [s.dominio, ...s.alias].some((d) => pendientes.has(d));
    const nSitio: NodoSitio = {
      id: `sitio:${s.id}`,
      columna: 'sitios',
      logo: s.tipo,
      nombre: s.dominio,
      version: null,
      estado: estadoNginx === 'encendido' && faltaHosts ? 'aviso' : estadoNginx,
      puertos: [],
      servicioId: null,
      runtime: null,
      sitios: [s.id],
      atencion: null,
      sitioId: s.id,
      tipo: s.tipo,
      https: s.https,
    };
    nodos.set(nSitio.id, nSitio);
    grupos.set(s.tipo, [...(grupos.get(s.tipo) ?? []), nSitio]);
    const cadena: NodoTopologia[] = [nSitio];

    const web = nodo(
      {
        id: 'web:nginx',
        columna: 'web',
        logo: 'nginx',
        nombre: 'Nginx',
        version: nginx?.version ?? null,
        estado: estadoNginx,
        puertos: [
          ...(nginx?.puertos.length ? nginx.puertos.slice(0, 1) : [80]),
          ...(puertoHttps ? [puertoHttps] : []),
        ],
        servicioId: 'nginx',
        runtime: null,
      },
      s.id,
    );
    cadena.push(web);
    if (s.servidorWeb === 'apache' && TIPOS_PHP.includes(s.tipo)) {
      const apache = e.servicios['apache'];
      cadena.push(
        nodo(
          {
            id: 'web:apache',
            columna: 'web',
            logo: 'apache',
            nombre: 'Apache',
            version: apache?.version ?? null,
            estado: estadoDe(apache),
            puertos: apache?.puertos.slice(0, 1) ?? [],
            servicioId: 'apache',
            runtime: null,
          },
          s.id,
        ),
      );
    }

    if (TIPOS_PHP.includes(s.tipo)) {
      const rama = s.php;
      const servicio = rama ? e.servicios[`php-${rama}`] : undefined;
      const puerto = servicio?.puertos[0] ?? (rama ? puertoFastCgi(rama) : null);
      cadena.push(
        nodo(
          {
            id: `php:${rama ?? '?'}`,
            columna: 'runtimes',
            logo: 'php',
            nombre: 'PHP',
            version: servicio?.version ?? rama,
            estado: rama ? estadoDe(servicio) : 'noInstalado',
            puertos: puerto ? [puerto] : [],
            servicioId: rama ? `php-${rama}` : null,
            runtime: null,
          },
          s.id,
        ),
      );
    } else if (RUNTIME_DE_TIPO[s.tipo]) {
      const rt = RUNTIME_DE_TIPO[s.tipo]!;
      // El proceso que atiende el proxy dice si de verdad está en marcha.
      const principal = procesoPrincipal(s);
      const version =
        rt === 'proxy' ? null : ((s.runtimes as Record<string, string | undefined>)[rt] ?? null);
      const n = nodo(
        {
          id: `rt:${rt}:${version ?? ''}`,
          columna: 'runtimes',
          logo: rt === 'proxy' ? 'proxy' : rt === 'java' ? 'java' : rt,
          nombre: NOMBRE_RUNTIME[rt] ?? rt,
          version,
          estado: principal ? estadoProceso(s.id, principal.id) : 'sinEstado',
          puertos: [],
          servicioId: principal ? servicioDeProceso(s.id, principal.id) : null,
          runtime: rt === 'proxy' ? null : rt,
        },
        s.id,
      );
      if (s.puertoProxy && !n.puertos.includes(s.puertoProxy)) {
        n.puertos = [...n.puertos, s.puertoProxy].sort((a, b) => a - b);
      }
      cadena.push(n);
    }

    const finCadena = cadena.at(-1)!;
    const usados = [...new Set(e.usados[s.id] ?? [])];
    const destinosDatos: NodoTopologia[] = [];
    for (const u of usados) {
      // El correo va al captador que haya (Mailpit, smtp4dev…), el primero instalado.
      const id = u === 'mailpit' ? (CAPTADORES.find((c) => e.servicios[c]) ?? 'mailpit') : u;
      const servicio = e.servicios[id];
      destinosDatos.push(
        nodo(
          {
            id: `dato:${id}`,
            columna: 'datos',
            logo: id,
            nombre: servicio?.nombre ?? NOMBRE_DATO[id] ?? id,
            version: servicio?.version ?? null,
            estado: estadoDe(servicio),
            puertos: servicio?.puertos.length
              ? servicio.puertos.slice(0, 1)
              : PUERTO_DATO[id]
                ? [PUERTO_DATO[id]!]
                : [],
            servicioId: id,
            runtime: null,
          },
          s.id,
        ),
      );
    }
    // Los demás procesos del proyecto (Vite, colas…): también depende de ellos.
    const propio = RUNTIME_DE_TIPO[s.tipo] ? procesoPrincipal(s)?.id : undefined;
    for (const p of s.procesos ?? []) {
      if (p.id === propio) continue;
      destinosDatos.push(
        nodo(
          {
            id: `proceso:${s.id}:${p.id}`,
            columna: 'datos',
            logo: logoDeProceso(p.comando),
            nombre: p.nombre || p.comando.slice(0, 3).join(' '),
            version: null,
            estado: estadoProceso(s.id, p.id),
            puertos: p.puerto ? [p.puerto] : [],
            servicioId: servicioDeProceso(s.id, p.id),
            runtime: null,
          },
          s.id,
        ),
      );
    }
    for (let i = 1; i < cadena.length; i++) unir(cadena[i - 1]!, cadena[i]!, s.id);
    for (const d of destinosDatos) unir(finCadena, d, s.id);
    cadenas[s.id] = [...cadena, ...destinosDatos].map((n) => n.id);
  }

  // Atención: error del servicio, o un puerto suyo ocupado por otro programa (conflicto).
  const claves = (e.problemas ?? []).map((p) => p.clave);
  for (const n of nodos.values()) {
    if (n.columna === 'sitios') continue;
    if (n.estado === 'error') n.atencion = 'error';
    else if (n.servicioId && claves.some((c) => c.startsWith(`conflicto-${n.servicioId}-`))) {
      n.atencion = 'aviso';
    }
  }

  const lista = [...nodos.values()];
  const deColumna = (c: ColumnaTopologia): NodoTopologia[] => lista.filter((n) => n.columna === c);
  const runtimes = deColumna('runtimes').sort((a, b) =>
    a.logo === b.logo
      ? compararVersion(a.version, b.version)
      : a.logo === 'php'
        ? -1
        : b.logo === 'php'
          ? 1
          : a.nombre.localeCompare(b.nombre),
  );
  const datos = deColumna('datos').sort(
    (a, b) => ORDEN_DATOS.indexOf(a.servicioId ?? '') - ORDEN_DATOS.indexOf(b.servicioId ?? ''),
  );
  const web = deColumna('web');
  const ordenGrupos = [...grupos.entries()]
    .map(([tipo, ss]) => ({ tipo, sitios: ss.sort((a, b) => a.nombre.localeCompare(b.nombre)) }))
    .sort((a, b) => b.sitios.length - a.sitios.length || a.tipo.localeCompare(b.tipo));
  const atencion = [...web, ...runtimes, ...datos]
    .filter((n) => n.atencion)
    .sort((a, b) => (a.atencion === b.atencion ? 0 : a.atencion === 'error' ? -1 : 1));
  return {
    grupos: ordenGrupos,
    web,
    runtimes,
    datos,
    aristas: [...aristas.values()],
    cadenas,
    atencion,
    puertoHttps,
  };
}

/**
 * Bloque independiente de un sitio (vista «Diagrama»): su propio camino sitio → servidor web →
 * runtime → bases de datos y servicios, sin mezclarse con el de los demás sitios.
 */
export interface BloqueSitio {
  /** Id del proyecto. */
  id: string;
  /** Nombre del proyecto (el dominio va en `sitio.nombre`). */
  nombre: string;
  sitio: NodoSitio;
  /** Servidor web delante del sitio: Nginx y, si el proyecto lo pide, Apache detrás. */
  web: NodoTopologia[];
  runtime: NodoTopologia | null;
  datos: NodoTopologia[];
  /** Conectores del camino de este sitio, en el orden del camino. */
  aristas: AristaTopologia[];
  /** Ids de nodos de datos que también usan otros sitios (se muestran en cada uno). */
  compartidos: string[];
  atencion: NodoTopologia[];
  puertoHttps: number | null;
}

/** Lo que está apagado en el camino de un sitio y se puede encender desde aquí. */
export const apagadosDe = (b: Pick<BloqueSitio, 'web' | 'runtime' | 'datos'>): NodoTopologia[] =>
  [...b.web, ...(b.runtime ? [b.runtime] : []), ...b.datos].filter(
    (n) => n.servicioId !== null && (n.estado === 'apagado' || n.estado === 'error'),
  );

/** Un bloque por sitio (orden alfabético del nombre); lo compartido aparece en cada sitio que lo usa. */
export function derivarBloques(e: EntradaTopologia): BloqueSitio[] {
  // El uso compartido se cuenta con todos los sitios, aunque solo se pida el bloque de uno.
  const todos: EntradaTopologia = { ...e };
  delete todos.soloSitio;
  const global = derivarTopologia(todos);
  const usos = new Map<string, number>(
    [...global.runtimes, ...global.datos].map((n) => [n.id, n.sitios.length]),
  );
  const lista = e.soloSitio ? e.sitios.filter((s) => s.id === e.soloSitio) : [...e.sitios];
  return lista
    .map((s) => {
      const t = derivarTopologia({ ...e, soloSitio: s.id });
      const sitio = t.grupos[0]!.sitios[0]!;
      return {
        id: s.id,
        nombre: s.nombre,
        sitio,
        web: t.web,
        runtime: t.runtimes[0] ?? null,
        datos: t.datos,
        // El tramo sitio → servidor web es la «entrada» del bloque, no un conector de nodos.
        aristas: t.aristas.filter((a) => a.desde !== sitio.id),
        compartidos: t.datos.filter((n) => (usos.get(n.id) ?? 0) > 1).map((n) => n.id),
        atencion: t.atencion,
        puertoHttps: t.puertoHttps,
      };
    })
    .sort((a, b) => a.nombre.localeCompare(b.nombre, undefined, { numeric: true }));
}

/** Sitios que se resaltan al pasar por un nodo: el propio sitio o todos los que pasan por él. */
export function sitiosDeResaltado(t: Topologia, nodoId: string | null): Set<string> {
  if (!nodoId) return new Set();
  const n = [...t.grupos.flatMap((g) => g.sitios), ...t.web, ...t.runtimes, ...t.datos].find(
    (x) => x.id === nodoId,
  );
  return new Set(n?.sitios ?? []);
}

/** Fuente de registro de un servicio (como `fuenteDeProceso`): `nginx`, `php:8.3`, `servicio:mysql`. */
export function fuenteRegistro(servicioId: string): string {
  if (servicioId === 'nginx') return 'nginx';
  const php = /^php-(\d+\.\d+)$/.exec(servicioId);
  return php ? `php:${php[1]}` : `servicio:${servicioId}`;
}

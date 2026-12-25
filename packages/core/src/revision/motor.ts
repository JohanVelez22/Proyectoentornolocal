import { analizarVisita, MS_LENTA, type Hallado } from './analizar';
import { esArchivo, formaDe, normalizar, puedeCambiarAlgo, rutaVisible } from './enlaces';
import {
  NIVEL_HALLAZGO,
  TIPOS_HALLAZGO,
  type HallazgoRevision,
  type NavegadorRevision,
  type OpcionesRevision,
  type PaginaRevisada,
  type ProgresoRevision,
  type ResultadoRevision,
} from './tipos';

/** Páginas de la misma forma (`/productos/#`) que se visitan como mucho. */
const MAX_POR_FORMA = 3;
/** Enlaces que solo se comprueban (archivos, páginas fuera del tope) y enlaces a otros sitios. */
const MAX_COMPROBADOS = 150;
const MAX_EXTERNOS = 60;
const MAX_CASOS = 25;
const MAX_OMITIDOS = 50;
/** Comprobaciones a la vez: pocas, porque el proyecto corre en este mismo equipo. */
const A_LA_VEZ = 4;

/** Archivos que nunca deben verse desde la web, y cómo se sabe que son ellos y no otra página. */
const PRIVADOS: readonly { ruta: string; es: RegExp }[] = [
  { ruta: '/.env', es: /^\s*(?:#.*\n\s*)*[A-Z][A-Z0-9_]+\s*=/ },
  { ruta: '/.git/HEAD', es: /^ref: refs\// },
  { ruta: '/storage/logs/laravel.log', es: /^\[\d{4}-\d\d-\d\d / },
  { ruta: '/phpinfo.php', es: /<title>[^<]*phpinfo\(\)/i },
];

export interface PedidoRevision {
  url: string;
  opciones: OpcionesRevision;
  navegador: NavegadorRevision;
  senal: AbortSignal;
  alAvance: (p: ProgresoRevision) => void;
  /** Limpia un texto que sale de la página (secretos del proyecto). */
  limpiar?: (texto: string) => string;
  ahora?: () => Date;
}

const rotoPorCodigo = (c: number): boolean =>
  c >= 400 && ![401, 403, 405, 407, 419, 429, 501].includes(c) && c < 500;

async function enGrupos<T>(
  lista: readonly T[],
  senal: AbortSignal,
  fn: (x: T) => Promise<void>,
): Promise<void> {
  const cola = [...lista];
  await Promise.all(
    Array.from({ length: A_LA_VEZ }, async () => {
      for (let x = cola.shift(); x !== undefined && !senal.aborted; x = cola.shift()) await fn(x);
    }),
  );
}

/** Recorre el proyecto y devuelve lo que encontró. Solo lee; nunca envía formularios. */
export async function recorrerProyecto(p: PedidoRevision): Promise<ResultadoRevision> {
  const { navegador, opciones, senal } = p;
  const inicio = p.ahora?.() ?? new Date();
  const limpiar = p.limpiar ?? ((t: string) => t);
  const portada = normalizar(p.url, p.url);
  if (!portada) throw new Error('Dirección no válida');
  let origen = new URL(portada).origin;
  const ver = (u: string): string => limpiar(rutaVisible(u, origen)).slice(0, 2000);

  const hallados: Hallado[] = [];
  const paginas: PaginaRevisada[] = [];
  const cola: string[] = [portada];
  const conocidas = new Set<string>([portada]);
  const porForma = new Map<string, number>();
  /** De dónde sale cada enlace: un enlace roto se arregla donde está escrito. */
  const desde = new Map<string, string[]>();
  const soloComprobar = new Set<string>();
  const externos = new Map<string, string>();
  const omitidos = new Set<string>();
  let pidenSesion = 0;
  let estado: ResultadoRevision['estado'] = 'lista';

  const roto = (url: string, motivo: string): void => {
    for (const pagina of desde.get(url) ?? ['/'])
      hallados.push({ tipo: 'enlace_roto', pagina, detalle: `${ver(url)} · ${motivo}` });
  };
  const anotarEnlaces = (enlaces: readonly string[], base: string, pagina: string): void => {
    for (const href of enlaces) {
      const u = normalizar(href, base);
      if (!u) continue;
      if (new URL(u).origin !== origen) {
        if (opciones.externos && externos.size < MAX_EXTERNOS && !externos.has(u))
          externos.set(u, pagina);
        continue;
      }
      if (puedeCambiarAlgo(u)) {
        omitidos.add(u);
        continue;
      }
      const d = desde.get(u);
      if (!d) desde.set(u, [pagina]);
      else if (d.length < 5 && !d.includes(pagina)) d.push(pagina);
      if (conocidas.has(u)) continue;
      conocidas.add(u);
      const forma = formaDe(u);
      const n = porForma.get(forma) ?? 0;
      if (esArchivo(u) || n >= MAX_POR_FORMA) {
        soloComprobar.add(u);
        continue;
      }
      porForma.set(forma, n + 1);
      cola.push(u);
    }
  };

  if (opciones.conSesion) {
    p.alAvance({ fase: 'sesion', hechas: 0, total: 0, actual: ver(portada) });
    await navegador.pedirSesion(portada, senal);
  }

  while (cola.length && paginas.length < opciones.maxPaginas && !senal.aborted) {
    const url = cola.shift()!;
    const ruta = ver(url);
    p.alAvance({
      fase: 'paginas',
      hechas: paginas.length,
      total: Math.min(opciones.maxPaginas, paginas.length + cola.length + 1),
      actual: ruta,
    });
    let v = await navegador.visitar(url, senal);
    if (senal.aborted) break;
    // La primera visita puede pagar la compilación (Blade, Vite, Next): solo es lenta si repite.
    if (!v.fallo && v.ms !== null && v.ms > MS_LENTA) {
      const otra = await navegador.visitar(url, senal);
      if (senal.aborted) break;
      if (!otra.fallo && otra.ms !== null) v = otra.ms < v.ms ? otra : v;
    }
    const esPortada = url === portada;
    const final = normalizar(v.urlFinal, url) ?? url;
    if (v.saleFuera) {
      // La portada lleva a otro sitio: no hay nada que recorrer y hay que decirlo.
      if (esPortada) {
        hallados.push({ tipo: 'no_abre', pagina: ruta, detalle: `→ ${limpiar(v.urlFinal)}` });
        estado = 'no_abre';
      }
      continue;
    }
    // De http a https en el mismo dominio: es el mismo proyecto, con su candado.
    if (esPortada && !v.fallo && new URL(final).hostname === new URL(portada).hostname)
      origen = new URL(final).origin;
    const antes = hallados.length;
    if (v.certificadoInvalido && !hallados.some((h) => h.tipo === 'certificado'))
      hallados.push({ tipo: 'certificado', pagina: ruta });
    if (v.fallo) {
      hallados.push({ tipo: 'no_abre', pagina: ruta, detalle: v.fallo });
      if (esPortada) estado = 'no_abre';
    } else if (v.codigo !== null && rotoPorCodigo(v.codigo)) {
      if (esPortada) {
        hallados.push({ tipo: 'no_abre', pagina: ruta, detalle: String(v.codigo) });
        estado = 'no_abre';
      } else {
        roto(url, String(v.codigo));
        // Una página que no existe no es una página del proyecto: ni se cuenta ni se analiza.
        continue;
      }
    } else if (v.codigo === 401 || v.codigo === 403 || (final !== url && v.dom?.pideClave)) {
      pidenSesion++;
      // La pantalla de entrada se revisa una vez, con su propia dirección.
      if (final !== url && new URL(final).origin === origen && !conocidas.has(final)) {
        conocidas.add(final);
        cola.unshift(final);
      }
      continue;
    } else {
      // Dos enlaces que llevan a la misma página se miran una vez.
      if (final !== url) {
        if (paginas.some((x) => x.ruta === ver(final))) continue;
        conocidas.add(final);
        const i = cola.indexOf(final);
        if (i >= 0) cola.splice(i, 1);
      }
      for (const h of analizarVisita(v, ver(final), origen)) hallados.push(h);
      if (v.dom && (v.codigo === null || v.codigo < 400))
        anotarEnlaces(v.dom.enlaces, v.urlFinal, ver(final));
    }
    paginas.push({
      ruta: v.fallo ? ruta : ver(final),
      titulo: limpiar(v.dom?.titulo ?? '').slice(0, 200),
      codigo: v.codigo,
      ms: v.ms,
      problemas: hallados.length - antes,
    });
    if (estado === 'no_abre') break;
  }

  const pendientes = cola.length;
  if (!senal.aborted && estado === 'lista') {
    const comprobar = [...cola, ...soloComprobar].slice(0, MAX_COMPROBADOS);
    const total = comprobar.length + externos.size + PRIVADOS.length;
    let hechas = 0;
    const avance = (actual: string): void =>
      p.alAvance({ fase: 'enlaces', hechas: hechas++, total, actual: ver(actual) });
    await enGrupos(comprobar, senal, async (url) => {
      avance(url);
      const r = await navegador.consultar(url, { metodo: 'HEAD', senal });
      if (senal.aborted) return;
      if (r.codigo !== null && rotoPorCodigo(r.codigo)) roto(url, String(r.codigo));
      else if (r.codigo !== null && r.codigo >= 500 && r.codigo !== 501)
        hallados.push({ tipo: 'error_servidor', pagina: ver(url), detalle: String(r.codigo) });
    });
    await enGrupos([...externos], senal, async ([url, pagina]) => {
      avance(url);
      let r = await navegador.consultar(url, { metodo: 'HEAD', senal });
      // Muchos sitios rechazan HEAD o a quien no es un navegador: solo se da por roto lo evidente.
      if (r.codigo === 404 || r.codigo === 410 || r.fallo)
        r = await navegador.consultar(url, { metodo: 'GET', leer: 512, senal });
      if (senal.aborted) return;
      if (r.codigo === 404 || r.codigo === 410 || r.fallo === 'ERR_NAME_NOT_RESOLVED')
        hallados.push({
          tipo: 'externo_roto',
          pagina,
          detalle: `${ver(url)} · ${r.codigo ?? r.fallo}`,
        });
    });
    await enGrupos(PRIVADOS, senal, async ({ ruta, es }) => {
      avance(`${origen}${ruta}`);
      const r = await navegador.consultar(`${origen}${ruta}`, {
        metodo: 'GET',
        leer: 2048,
        senal,
      });
      // Nunca se copia lo que hay dentro: basta con saber que se ve.
      if (r.codigo === 200 && es.test(r.texto))
        hallados.push({ tipo: 'archivo_expuesto', pagina: ruta });
    });
  }
  if (senal.aborted) estado = 'cancelada';

  return {
    inicio: inicio.toISOString(),
    duracionMs: Math.max(0, (p.ahora?.() ?? new Date()).getTime() - inicio.getTime()),
    estado,
    url: `${origen}${portada.slice(new URL(portada).origin.length)}`,
    conSesion: opciones.conSesion,
    externos: opciones.externos,
    paginas,
    pendientes,
    omitidos: [...omitidos].slice(0, MAX_OMITIDOS).map(ver),
    totalOmitidos: omitidos.size,
    pidenSesion,
    hallazgos: agrupar(hallados, limpiar),
    resueltos: null,
    capturas: [],
  };
}

/** Un problema que sale en todas las páginas es UNO con muchos casos, no una lista interminable. */
export function agrupar(
  hallados: readonly Hallado[],
  limpiar: (t: string) => string = (t) => t,
): HallazgoRevision[] {
  return TIPOS_HALLAZGO.flatMap((tipo) => {
    const suyos = hallados.filter((h) => h.tipo === tipo);
    if (!suyos.length) return [];
    // El mismo archivo que falta en diez páginas (la plantilla común) se cuenta una vez.
    const unicos = new Map<string, Hallado>();
    for (const h of suyos) {
      const clave =
        h.detalle && POR_DETALLE.has(tipo) ? h.detalle : `${h.pagina}\n${h.detalle ?? ''}`;
      if (!unicos.has(clave)) unicos.set(clave, h);
    }
    const casos = [...unicos.values()];
    return [
      {
        tipo,
        nivel: NIVEL_HALLAZGO[tipo],
        total: casos.length,
        casos: casos.slice(0, MAX_CASOS).map((h) => ({
          pagina: h.pagina.slice(0, 2000),
          ...(h.detalle ? { detalle: limpiar(h.detalle).slice(0, 600) } : {}),
        })),
      },
    ];
  });
}

/** Problemas de algo compartido entre páginas: mandan el detalle, no la página. */
const POR_DETALLE: ReadonlySet<string> = new Set([
  'recurso_falta',
  'imagen_rota',
  'error_js',
  'contenido_mixto',
  'imagen_sin_texto',
  'sin_nombre',
  'externo_roto',
]);

/**
 * Cuántos problemas de la revisión anterior ya no están. Solo cuentan los de páginas que se han
 * vuelto a mirar: lo que no se visitó no está arreglado, está sin comprobar.
 */
export function contarResueltos(
  antes: ResultadoRevision | null,
  ahora: ResultadoRevision,
): number | null {
  if (!antes || antes.estado === 'cancelada' || ahora.estado !== 'lista') return null;
  if (antes.conSesion !== ahora.conSesion) return null;
  const clave = (tipo: string, c: { pagina: string; detalle?: string | undefined }): string =>
    POR_DETALLE.has(tipo) ? `${tipo}\n${c.detalle ?? ''}` : `${tipo}\n${c.pagina}`;
  const siguen = new Set(ahora.hallazgos.flatMap((h) => h.casos.map((c) => clave(h.tipo, c))));
  const recortados = new Set(
    ahora.hallazgos.filter((h) => h.total > h.casos.length).map((h) => h.tipo),
  );
  const miradas = new Set(ahora.paginas.map((x) => x.ruta));
  const resueltos = new Set<string>();
  for (const h of antes.hallazgos) {
    if (recortados.has(h.tipo) || (h.tipo === 'externo_roto' && !ahora.externos)) continue;
    for (const c of h.casos) {
      const k = clave(h.tipo, c);
      if (!siguen.has(k) && (miradas.has(c.pagina) || h.tipo === 'archivo_expuesto'))
        resueltos.add(k);
    }
  }
  return resueltos.size;
}

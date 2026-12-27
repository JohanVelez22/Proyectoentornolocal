import {
  alcanceDe,
  modoTailscaleDe,
  normalizarSufijo,
  problemaDominio,
  raizWebDeTipo,
  type ProblemaDominio,
} from '@pel/core';
import type {
  DatosSitio,
  EstadoHttps,
  EstadoServicio,
  EstadoTunel,
  ResultadoAplicar,
  Sitio,
  TunelConfirmado,
} from '../../shared/api';
import { textos } from '../i18n';

/** Lógica pura de la sección Sitios: sin Vue ni IPC, para poder probarla sola. */

export type TipoSitio = Sitio['tipo'];
export type EstadoNginx = EstadoServicio['estado'] | undefined;

export const TIPOS: readonly TipoSitio[] = [
  'laravel',
  'codeigniter3',
  'estatico',
  'proxy',
  'personalizado',
  'codeigniter4',
  'wordpress',
  'fastapi',
  'node',
  'rails',
  'springboot',
  'aspnet',
  'go',
  'rust',
  'bun',
  'deno',
];

/** Tipos que necesitan una versión de PHP (igual que el núcleo). */
export const usaPhp = (tipo: TipoSitio): boolean =>
  tipo === 'laravel' ||
  tipo === 'codeigniter3' ||
  tipo === 'codeigniter4' ||
  tipo === 'wordpress' ||
  tipo === 'personalizado';

/** Tipos que Nginx sirve como proxy hacia un puerto local (igual que el núcleo). */
export const usaProxy = (tipo: TipoSitio): boolean =>
  tipo === 'proxy' ||
  tipo === 'fastapi' ||
  tipo === 'node' ||
  tipo === 'rails' ||
  tipo === 'springboot' ||
  tipo === 'aspnet' ||
  tipo === 'go' ||
  tipo === 'rust' ||
  tipo === 'bun' ||
  tipo === 'deno';

/** Extensión por defecto (con punto) cuando no se dice otra. */
export const SUFIJO = '.test';

/** `test` / `.Local` → `.local`: la extensión con su punto, como se muestra junto al nombre. */
export const conPunto = (sufijo: string): string => `.${normalizarSufijo(sufijo) || 'test'}`;

/** "WolfCore.test " → "wolfcore". Lo que el usuario escribe antes de la extensión elegida. */
export function baseDominio(dominio: string, sufijo: string = SUFIJO): string {
  const d = dominio.trim().toLowerCase();
  const s = conPunto(sufijo);
  return d.endsWith(s) ? d.slice(0, -s.length) : d;
}

export function armarDominio(base: string, sufijo: string = SUFIJO): string {
  const b = baseDominio(base, sufijo).replace(/\.+$/, '');
  return b ? `${b}${conPunto(sufijo)}` : '';
}

/**
 * Alias escrito a mano: minúsculas, sin espacios y con la extensión del sitio si falta. Si ya
 * termina en la extensión (o en `.test`) se deja como está.
 */
export function normalizarAlias(alias: string, sufijo: string = SUFIJO): string {
  const a = alias.trim().toLowerCase().replace(/\s+/g, '');
  if (!a) return '';
  const s = conPunto(sufijo);
  return a.endsWith(s) || a.endsWith(SUFIJO) ? a : `${a.replace(/\.+$/, '')}${s}`;
}

/** Nombre de la carpeta final de una ruta (Windows o POSIX). */
export function nombreDeCarpeta(ruta: string): string {
  return (
    ruta
      .replace(/[\\/]+$/, '')
      .split(/[\\/]/)
      .pop() ?? ''
  );
}

export function urlLocal(dominio: string, puerto?: number | null): string {
  return puerto && puerto !== 80 ? `http://${dominio}:${puerto}` : `http://${dominio}`;
}

/* ───────────── HTTPS ───────────── */

/** URL https del dominio; lleva el puerto solo si no es el estándar 443. */
export function urlHttps(dominio: string, puerto: number): string {
  return puerto === 443 ? `https://${dominio}` : `https://${dominio}:${puerto}`;
}

/** "Redirigir a HTTPS" solo tiene sentido (y solo se habilita) con HTTPS activo. */
export function redirigirHabilitado(d: Pick<DatosSitio, 'https'>): boolean {
  return d.https;
}

export interface EstadoHttpsSitio {
  /** "HTTPS pendiente: …" si el sitio pidió HTTPS pero Nginx lo sirve solo por HTTP. */
  pendiente: string | null;
  /** HTTPS funciona, pero el navegador no confía todavía (autoridad sin instalar). */
  sinConfianza: boolean;
}

/**
 * Por qué un sitio con HTTPS no lo tiene todavía (puerto ocupado por otro programa o sin
 * autoridad), igual que decide el núcleo al generar los vhosts. Sin estado conocido no se avisa.
 */
export function estadoHttpsSitio(
  sitio: Pick<Sitio, 'https'>,
  estado: EstadoHttps | null,
): EstadoHttpsSitio {
  const t = textos.sitioHttps;
  if (!sitio.https || !estado) return { pendiente: null, sinConfianza: false };
  if (estado.ocupadoPor) {
    const { nombre, pid } = estado.ocupadoPor;
    return { pendiente: t.pendiente(t.ocupado(estado.puerto, nombre, pid)), sinConfianza: false };
  }
  if (!estado.caCreada) return { pendiente: t.pendiente(t.sinAutoridad), sinConfianza: false };
  return { pendiente: null, sinConfianza: !estado.caInstalada };
}

/** Qué abre el formulario de sitio: uno nuevo, uno existente o una copia. */
export type ObjetivoForm =
  { modo: 'nuevo' } | { modo: 'editar'; sitio: Sitio } | { modo: 'duplicar'; datos: DatosSitio };

/** Fallo al escribir hosts, para el aviso persistente con instrucciones manuales. */
export interface FalloHosts {
  motivo: string;
  comandoManual: string;
}

export function falloHostsDe(r: ResultadoAplicar): FalloHosts | null {
  return r.hosts.ok
    ? null
    : { motivo: r.hosts.motivo ?? 'denegado', comandoManual: r.hosts.comandoManual ?? '' };
}

/* ───────────── Estado visible de un sitio ───────────── */

export type PuntoSitio = 'encendido' | 'apagado' | 'iniciando' | 'error' | 'externo' | 'aviso';

export interface EstadoSitio {
  punto: PuntoSitio;
  etiqueta: string;
  /** Dominios del sitio (principal y alias) que todavía no están en hosts. */
  faltanEnHosts: string[];
}

/**
 * Combina el estado de Nginx con los dominios pendientes en hosts: un sitio solo está "en línea"
 * si Nginx está encendido y todos sus dominios apuntan al equipo.
 */
export function derivarEstadoSitio(
  sitio: Pick<Sitio, 'dominio' | 'alias'>,
  nginx: EstadoNginx,
  pendientes: readonly string[],
): EstadoSitio {
  const t = textos.sitios.estado;
  const faltanEnHosts = [sitio.dominio, ...sitio.alias].filter((d) => pendientes.includes(d));
  switch (nginx) {
    case 'encendido':
      return faltanEnHosts.length
        ? { punto: 'aviso', etiqueta: t.faltaHosts, faltanEnHosts }
        : { punto: 'encendido', etiqueta: t.enLinea, faltanEnHosts };
    case 'iniciando':
      return { punto: 'iniciando', etiqueta: t.iniciando, faltanEnHosts };
    case 'error':
      return { punto: 'error', etiqueta: t.errorNginx, faltanEnHosts };
    case 'externo':
      return { punto: 'externo', etiqueta: t.nginxExterno, faltanEnHosts };
    default:
      return { punto: 'apagado', etiqueta: t.nginxApagado, faltanEnHosts };
  }
}

/* ───────────── Túnel ───────────── */

/**
 * Publicar (abrir o renovar) un túnel SIEMPRE se confirma: deja el sitio en internet. Con datos
 * reales el aviso es más fuerte. Nada abre un túnel sin esta acción del usuario (ni "Iniciar
 * todo" ni el arranque de la app).
 */
export function confirmacionTunel(
  sitio: Pick<Sitio, 'datosReales'> | undefined,
): 'reales' | 'publico' {
  return sitio?.datosReales === true ? 'reales' : 'publico';
}

/** ¿El proveedor del sitio usa cloudflared? (ngrok, Expose y Tailscale no.) */
export function usaCloudflared(tunel: Sitio['tunel'] | undefined): boolean {
  return (
    !tunel || tunel.proveedor === 'cloudflare-rapido' || tunel.proveedor === 'cloudflare-nombre'
  );
}

/** Lo que el usuario ve al confirmar y lo que el núcleo compara al abrir (sin TOCTOU). */
export function tunelConfirmadoDe(sitio: Pick<Sitio, 'tunel'>): TunelConfirmado {
  const t = sitio.tunel;
  const proveedor = t?.proveedor ?? 'cloudflare-rapido';
  return {
    proveedor,
    ...(t?.nombre ? { nombre: t.nombre } : {}),
    ...(t?.dominio ? { dominio: t.dominio } : {}),
    ...(proveedor === 'tailscale' ? { modo: modoTailscaleDe(t) } : {}),
  };
}

/**
 * Lo que se pregunta al publicar: siempre se dice el proveedor y hasta dónde llega el enlace
 * (Tailscale Serve solo a la tailnet; Funnel y los demás, a todo internet). Con datos reales
 * nombra el proveedor y el dominio público.
 */
export function confirmacionDeTunel(sitio: Pick<Sitio, 'datosReales' | 'dominio' | 'tunel'>): {
  titulo: string;
  contenido: string;
  boton: string;
} {
  const t = textos.tunel;
  const reales = confirmacionTunel(sitio) === 'reales';
  const proveedor = sitio.tunel?.proveedor;
  if (alcanceDe(sitio.tunel) === 'tailnet') {
    return {
      titulo: t.confirmarTailnetTitulo,
      contenido: reales
        ? t.confirmarTailnetRealesTexto(sitio.dominio)
        : t.confirmarTailnetTexto(sitio.dominio),
      boton: t.compartir,
    };
  }
  const titulo = reales ? t.confirmarTitulo : t.confirmarPublicoTitulo;
  const boton = t.confirmar;
  if (reales) {
    const destino =
      proveedor === 'cloudflare-nombre' && sitio.tunel?.dominio
        ? `Cloudflare (https://${sitio.tunel.dominio})`
        : proveedor === 'ngrok'
          ? 'ngrok'
          : proveedor === 'expose'
            ? 'Expose'
            : proveedor === 'tailscale'
              ? 'Tailscale Funnel'
              : 'Cloudflare';
    return { titulo, contenido: t.confirmarRealesTexto(sitio.dominio, destino), boton };
  }
  if (proveedor === 'cloudflare-nombre' && sitio.tunel?.dominio) {
    return {
      titulo,
      contenido: t.confirmarPublicoNombreTexto(sitio.dominio, sitio.tunel.dominio),
      boton,
    };
  }
  if (proveedor === 'tailscale') {
    return { titulo, contenido: t.confirmarFunnelTexto(sitio.dominio), boton };
  }
  if (proveedor === 'expose') {
    return { titulo, contenido: t.confirmarExposeTexto(sitio.dominio), boton };
  }
  if (proveedor === 'ngrok') {
    return { titulo, contenido: t.confirmarProveedorTexto(sitio.dominio, 'ngrok'), boton };
  }
  return { titulo, contenido: t.confirmarPublicoTexto(sitio.dominio), boton };
}

/**
 * ¿Se puede publicar el sitio? Misma regla que `sitioPublicable` del núcleo (el renderer no
 * importa el núcleo; una prueba compara ambas): un sitio de un perfil sin «Confío…» o con la
 * carpeta pendiente no se publica.
 */
export function sitioNoConfiable(s: Pick<Sitio, 'origen' | 'confiado' | 'pendiente'>): boolean {
  return !!s.pendiente || (s.origen === 'perfil' && s.confiado !== true);
}

/**
 * Motivo por el que no se puede abrir (o reintentar tras un error) un túnel, o null si se puede.
 * Un túnel activo o abriéndose nunca se bloquea: siempre se puede cerrar.
 */
export function motivoTunelBloqueado(o: {
  /** El sitio no es de confianza (ver `sitioPublicable`): no se publica, ni confirmado. */
  noConfiable?: boolean;
  /**
   * El sitio tiene datos de clientes: el núcleo lo bloquea en duro (`puedeExponerse`), así que el
   * interruptor se deshabilita y se explica, en vez de dejar intentarlo para que falle al abrir.
   */
  datosReales?: boolean;
  nginx: EstadoNginx;
  /** undefined mientras no se sabe (no se bloquea: el núcleo igual lo explica). */
  cloudflaredInstalado: boolean | undefined;
  tunel: EstadoTunel['estado'];
}): string | null {
  // Activo o abriéndose siempre se puede cerrar; apagado o con error se va a (re)abrir.
  // (Un sitio con datos reales no debería llegar a tener un túnel activo —el núcleo lo bloquea—,
  // pero si lo tuviera, dejar cerrarlo es lo seguro.)
  if (o.tunel === 'activo' || o.tunel === 'iniciando') return null;
  // Datos de clientes: el núcleo lo bloquea en duro; aquí se deshabilita y se explica.
  if (o.datosReales) return textos.tunel.datosReales;
  if (o.noConfiable) return textos.tunel.sinConfianza;
  if (o.cloudflaredInstalado === false) return textos.tunel.sinCloudflared;
  if (o.nginx !== 'encendido') return textos.tunel.sinNginx;
  return null;
}

/* ───────────── Búsqueda ───────────── */

const sinTildes = (s: string): string =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');

export function filtrarSitios<T extends Pick<Sitio, 'nombre' | 'dominio' | 'alias'>>(
  sitios: readonly T[],
  texto: string,
): T[] {
  const q = sinTildes(texto.trim());
  if (!q) return [...sitios];
  return sitios.filter((s) =>
    [s.nombre, s.dominio, ...s.alias].some((campo) => sinTildes(campo).includes(q)),
  );
}

export function ordenarSitios<T extends Pick<Sitio, 'nombre' | 'dominio'>>(
  sitios: readonly T[],
): T[] {
  return [...sitios].sort((a, b) =>
    (a.nombre || a.dominio).localeCompare(b.nombre || b.dominio, 'es', { sensitivity: 'base' }),
  );
}

/* ───────────── Formulario ───────────── */

export function sitioVacio(): DatosSitio {
  return {
    nombre: '',
    dominio: '',
    alias: [],
    carpeta: '',
    tipo: 'laravel',
    php: null,
    puertoProxy: null,
    reglasExtra: '',
    urlBaseVar: null,
    datosReales: false,
    https: false,
    redirigirHttps: false,
    confiado: false,
    git: null,
    procesos: [],
    runtimes: {},
    nota: '',
  };
}

/**
 * Copia para "Duplicar": mismo proyecto y ajustes, dominio nuevo y sin alias (chocarían). La
 * copia no hereda «Confiar en este proyecto» (hay que marcarlo de nuevo) ni los procesos
 * (sus puertos chocarían con los del original).
 */
export function datosParaDuplicar(sitio: Sitio, existentes: readonly Sitio[]): DatosSitio {
  const { id: _id, recetaConfiada: _huella, ftp: _ftp, ...datos } = sitio;
  void _id;
  void _huella;
  void _ftp;
  const usados = new Set(existentes.flatMap((s) => [s.dominio, ...s.alias]));
  const base = baseDominio(sitio.dominio);
  let dominio = `${base}-copia${SUFIJO}`;
  for (let n = 2; usados.has(dominio); n++) dominio = `${base}-copia-${n}${SUFIJO}`;
  return {
    ...datos,
    alias: [],
    dominio,
    confiado: false,
    procesos: [],
    nombre: textos.formSitio.nombreCopia(sitio.nombre || sitio.dominio),
  };
}

/** Deja los datos listos para el núcleo: dominios limpios y sin campos que el tipo no usa. */
export function limpiarDatos(d: DatosSitio): DatosSitio {
  return {
    ...d,
    nombre: d.nombre.trim() || nombreDeCarpeta(d.carpeta),
    dominio: d.dominio.trim().toLowerCase(),
    alias: d.alias.map((a) => a.trim().toLowerCase()).filter(Boolean),
    php: usaPhp(d.tipo) ? d.php : null,
    puertoProxy: usaProxy(d.tipo) ? d.puertoProxy : null,
    urlBaseVar: d.urlBaseVar?.trim() || null,
    ...(d.raizWeb === undefined ? {} : { raizWeb: usaProxy(d.tipo) ? null : d.raizWeb || null }),
    redirigirHttps: d.https && d.redirigirHttps,
    nota: d.nota.trim(),
  };
}

/**
 * Opciones de «Carpeta que se abre en el navegador»: la del tipo (valor vacío), las carpetas
 * públicas que hay en el proyecto y la que ya tenga el sitio.
 */
export function opcionesRaizWeb(
  tipo: Sitio['tipo'],
  raices: readonly string[],
  actual: string | null | undefined,
): { value: string; label: string }[] {
  const propia = raizWebDeTipo(tipo);
  const otras = new Set([...raices, ...(actual ? [actual] : [])]);
  otras.delete(propia);
  return [
    { value: '', label: propia || textos.r19.raiz.misma },
    ...[...otras].map((c) => ({ value: c, label: c })),
  ];
}

/** Mensaje traducido de un problema de dominio (mismas reglas que el núcleo). */
export function textoProblemaDominio(p: ProblemaDominio, dominio: string): string {
  const t = textos.p10.dominio.problemas;
  switch (p) {
    case 'vacio':
      return t.vacio;
    case 'largo':
      return t.largo;
    case 'etiqueta':
      return t.etiqueta;
    case 'sin_sufijo':
      return t.sinSufijo(dominio);
    case 'sufijo_numerico':
      return t.sufijoNumerico;
    case 'reservado_app':
      return t.reservado(dominio);
    case 'confirmar_publico':
      return t.confirmarPublico(dominio);
  }
}

export type CampoSitio = 'carpeta' | 'dominio' | 'alias' | 'php' | 'puertoProxy' | 'urlBaseVar';
export type ErroresSitio = Partial<Record<CampoSitio, string>>;

/**
 * Validación en el cliente, con los mismos mensajes que el núcleo. El núcleo vuelve a validar
 * (carpeta existente, PHP instalado), así que esto solo adelanta los errores obvios.
 */
export function validarFormularioSitio(
  datos: DatosSitio,
  otros: readonly Pick<Sitio, 'dominio' | 'alias'>[],
): ErroresSitio {
  const t = textos.formSitio.errores;
  const d = limpiarDatos(datos);
  const errores: ErroresSitio = {};

  if (!d.carpeta) errores.carpeta = t.carpeta;

  // Las mismas reglas que el núcleo (RFC 1123); una extensión pública pide la confirmación.
  const publico = d.dominioPublico === true;
  const pd = problemaDominio(d.dominio, { publicoConfirmado: publico });
  if (pd) errores.dominio = textoProblemaDominio(pd, d.dominio);

  const aliasMal = d.alias.find((a) => problemaDominio(a, { publicoConfirmado: publico }));
  const repetido = d.alias.find((a, i) => d.alias.indexOf(a) !== i);
  if (aliasMal) {
    errores.alias = textoProblemaDominio(
      problemaDominio(aliasMal, { publicoConfirmado: publico })!,
      aliasMal,
    );
  } else if (d.alias.includes(d.dominio)) errores.alias = t.aliasIgualDominio(d.dominio);
  else if (repetido) errores.alias = t.aliasRepetido(repetido);

  if (!errores.dominio || !errores.alias) {
    const ocupados = new Set(otros.flatMap((o) => [o.dominio, ...o.alias]));
    if (!errores.dominio && ocupados.has(d.dominio)) errores.dominio = t.ocupado(d.dominio);
    const aliasOcupado = d.alias.find((a) => ocupados.has(a));
    if (!errores.alias && aliasOcupado) errores.alias = t.ocupado(aliasOcupado);
  }

  if (usaProxy(d.tipo)) {
    const p = d.puertoProxy;
    const conProceso = d.tipo !== 'proxy' && d.procesos.some((x) => x.puerto !== null);
    if (p === null) {
      if (!conProceso) errores.puertoProxy = t.puertoFalta;
    } else if (!Number.isInteger(p) || p < 1 || p > 65535) errores.puertoProxy = t.puertoRango;
  } else if (usaPhp(d.tipo) && !d.php) {
    errores.php = t.php;
  }

  if (d.urlBaseVar && !/^[A-Za-z_][A-Za-z0-9_]*$/.test(d.urlBaseVar)) {
    errores.urlBaseVar = t.urlBaseVar;
  }
  return errores;
}

/**
 * Versión de PHP a preseleccionar: la que pide el proyecto si está instalada; si no, la más
 * nueva instalada. `pedida` queda para avisar al usuario cuando no coincide.
 */
export function elegirPhp(
  pedida: string | null,
  instaladas: readonly string[],
): { php: string | null; noInstalada: string | null } {
  if (pedida && instaladas.includes(pedida)) return { php: pedida, noInstalada: null };
  const ordenadas = [...instaladas].sort((a, b) => b.localeCompare(a, 'es', { numeric: true }));
  return { php: ordenadas[0] ?? null, noInstalada: pedida };
}

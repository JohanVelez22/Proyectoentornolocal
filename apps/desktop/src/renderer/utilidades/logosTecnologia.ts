import { CloudUploadOutline, CodeSlash, FolderOpen, Mail, SwapHorizontal } from '@vicons/ionicons5';
import type { Component, InjectionKey, Ref } from 'vue';
import { SUPERFICIES } from '../../shared/superficies';
import { contraste } from '../tema';
import { fondosDeTexto, type TemaResuelto } from '../temas';
import { asegurar, contrasteMinimo as contrasteMinimoCon, fundir } from './colores';
import { LOGOS as LOGOS_SIMPLE_ICONS, type DatosLogo } from './logosDatos';
import { LOGOS_EXTRA, type ClaveLogoExtra, type DatosLogoExtra } from './logosExtra';

/** Logos de marca: los copiados de Simple Icons más los de `logosExtra.ts` (con su origen y licencia). */
const LOGOS: Record<ClaveLogo, DatosLogo> = { ...LOGOS_SIMPLE_ICONS, ...LOGOS_EXTRA };
export type ClaveLogo = keyof typeof LOGOS_SIMPLE_ICONS | ClaveLogoExtra;

/**
 * Logo de cada tecnología (lenguaje, servicio, base de datos, tipo de proyecto) para reconocerla de
 * un vistazo, como en otros gestores de entorno. Los trazos salen de Simple Icons (CC0, copiados en
 * `logosDatos.ts` por `scripts/generar-logos.mjs`); lo que no está allí (los captadores de correo,
 * FTP, proxy o un proyecto personalizado) usa un icono genérico coherente con el resto de la app.
 */

/** Iconos genéricos: van en el color del texto secundario. */
export const GENERICOS = {
  correo: Mail,
  ftp: FolderOpen,
  proxy: SwapHorizontal,
  codigo: CodeSlash,
  nube: CloudUploadOutline,
} as const satisfies Record<string, Component>;
export type ClaveGenerica = keyof typeof GENERICOS;

/** Id de la app (catálogo, servicio, runtime o tipo de proyecto) → logo. */
const LOGO_DE_ID: Record<string, ClaveLogo | ClaveGenerica> = {
  // Servidores web y PHP
  nginx: 'nginx',
  apache: 'apache',
  php: 'php',
  extensionesPhp: 'php',
  xdebug: 'php',
  composer: 'composer',
  adminer: 'adminer',
  phpmyadmin: 'phpmyadmin',
  dbeaver: 'dbeaver',
  // Bases de datos y servicios de datos
  mysql: 'mysql',
  mariadb: 'mariadb',
  postgresql: 'postgresql',
  'pgvector-src': 'postgresql',
  pgvector: 'postgresql',
  redis: 'redis',
  mongodb: 'mongodb',
  mongosh: 'mongodb',
  meilisearch: 'meilisearch',
  ollama: 'ollama',
  // Correo de prueba: ninguno está en Simple Icons
  mailpit: 'correo',
  smtp4dev: 'correo',
  inbucket: 'correo',
  papercut: 'correo',
  correo: 'correo',
  ftp: 'ftp',
  // Túneles
  cloudflared: 'cloudflare',
  ngrok: 'ngrok',
  // Copias en la nube con su cuenta: rclone no tiene logo en Simple Icons.
  rclone: 'nube',
  // Lenguajes y herramientas
  node: 'node',
  python: 'python',
  java: 'openjdk',
  dotnet: 'dotnet',
  go: 'go',
  rust: 'rust',
  bun: 'bun',
  deno: 'deno',
  zig: 'zig',
  kotlin: 'kotlin',
  dart: 'dart',
  ruby: 'ruby',
  maven: 'maven',
  gradle: 'gradle',
  git: 'git',
  // Shells (Personalizar terminal)
  zsh: 'zsh',
  bash: 'bash',
  docker: 'docker',
  podman: 'podman',
  // Tipos de proyecto
  laravel: 'laravel',
  codeigniter3: 'codeigniter',
  codeigniter4: 'codeigniter',
  wordpress: 'wordpress',
  estatico: 'html5',
  proxy: 'proxy',
  personalizado: 'codigo',
  fastapi: 'fastapi',
  rails: 'rails',
  springboot: 'springboot',
  aspnet: 'dotnet',
  // Agentes de IA (ids de `IdAgente`) y programas con interfaz (ids de `IdAppWinget`). Codex y Hermes
  // Agent no están en el Simple Icons actual: sus logos van en `logosExtra.ts`.
  codex: 'openai',
  hermes: 'hermes',
  'claude-code': 'claudecode',
  claudeDesktop: 'claude',
  opencode: 'opencode',
  opencodeDesktop: 'opencode',
  'gemini-cli': 'googlegemini',
  'qwen-code': 'qwen',
  'copilot-cli': 'githubcopilot',
  antigravity: 'google',
  antigravityCli: 'google',
  lmstudio: 'lmstudio',
  // Proveedores de correo saliente (Correo › Proveedores SMTP): ver `idLogoCorreo`.
  brevo: 'brevo',
  gmail: 'gmail',
  mailgun: 'mailgun',
  mailtrap: 'mailtrap',
  resend: 'resend',
};

/**
 * Proveedor de correo saliente por su servidor SMTP → id de logo (ronda del 11 dic, P2). Así cada
 * tarjeta de Correo lleva el logo de su proveedor y no el mismo sobre para todos; los que no están
 * en Simple Icons (SendGrid, Postmark, Amazon SES, SMTP2GO, o uno propio) devuelven null y la
 * tarjeta pinta su monograma.
 */
export function idLogoCorreo(host: string): string | null {
  const h = host.trim().toLowerCase();
  const DOMINIOS: [string, string][] = [
    ['mailtrap.io', 'mailtrap'],
    ['resend.com', 'resend'],
    ['brevo.com', 'brevo'],
    ['sendinblue.com', 'brevo'],
    ['mailgun.org', 'mailgun'],
    ['gmail.com', 'gmail'],
    ['googlemail.com', 'gmail'],
  ];
  return DOMINIOS.find(([d]) => h === d || h.endsWith(`.${d}`))?.[1] ?? null;
}

/** Monograma de un proveedor sin logo: las iniciales de sus dos primeras palabras (o 2 letras). */
export function monograma(nombre: string): string {
  const palabras = nombre
    .trim()
    .split(/[\s._-]+/)
    .filter(Boolean);
  const letras =
    palabras.length >= 2 ? palabras[0]![0]! + palabras[1]![0]! : (palabras[0] ?? '?').slice(0, 2);
  return letras.toUpperCase();
}

/**
 * Normaliza un id de la app: `php-8.4` → `php`, `mysql@8.4` (instancia) → `mysql`; mayúsculas
 * aparte. Devuelve la clave del mapa o null si no hay logo.
 */
export function claveLogoDe(id: string): ClaveLogo | ClaveGenerica | null {
  const base = id.trim().split('@')[0]!;
  const sinRama = /^php-\d/.test(base) ? 'php' : base;
  return LOGO_DE_ID[sinRama] ?? LOGO_DE_ID[sinRama.toLowerCase()] ?? null;
}

/**
 * Contraste mínimo de un logo con el fondo. WCAG 1.4.11 pide 3:1 a un gráfico, pero un logo de
 * 14-20 px con detalles finos se pierde justo en ese límite (P4): se exige el mismo 4.5:1 que al texto.
 */
export const CONTRASTE_MINIMO_LOGO = 4.5;

/**
 * Fondos sobre los que puede ir un logo en cada tema: las superficies (página, barra lateral,
 * tarjeta, cajón o diálogo y pozos), las etiquetas teñidas, los menús flotantes y el degradado del
 * efecto de cristal.
 */
export const FONDOS_LOGO = {
  claro: [
    SUPERFICIES.claro.pagina,
    SUPERFICIES.claro.lateral,
    SUPERFICIES.claro.tarjeta,
    SUPERFICIES.claro.elevada,
    SUPERFICIES.claro.hundida,
    '#ffffff',
    // Etiqueta de Naive UI (tagColor del tema claro).
    '#eeeeee',
    '#f4f6fc',
    '#f7f5fc',
  ],
  oscuro: [
    SUPERFICIES.oscuro.pagina,
    SUPERFICIES.oscuro.lateral,
    SUPERFICIES.oscuro.tarjeta,
    SUPERFICIES.oscuro.elevada,
    SUPERFICIES.oscuro.hundida,
    // Etiqueta de Naive UI en oscuro: 20 % de blanco sobre la tarjeta.
    '#494a4f',
    '#24262f',
    '#0f1016',
    '#14162a',
    '#1a1530',
  ],
} as const;
export type TemaLogo = keyof typeof FONDOS_LOGO;

/** Peor contraste del color con los fondos de un tema. */
export function contrasteMinimo(hex: string, tema: TemaLogo): number {
  return Math.min(...FONDOS_LOGO[tema].map((f) => contraste(hex, f)));
}

/** Gris (blanco, negro o casi): oscurecerlo o aclararlo no conserva ningún color de marca. */
function acromatico(hex: string): boolean {
  const n = Number.parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return Math.max(...c) - Math.min(...c) < 24;
}

/**
 * Color del logo en un tema: el de la marca si llega al contraste mínimo con todos los fondos del
 * tema; si no, el mismo tono y saturación con la luminosidad subida (tema oscuro) o bajada (claro)
 * lo justo para llegar (`asegurar`), para que el logo se siga reconociendo (el verde de Node.js, el
 * rojo de Redis) en vez de caer a un gris. Un logo gris o negro (Rust, Bun, Deno en oscuro) no tiene
 * tono que conservar: null, y va en el color del texto, que sí cumple.
 */
export function colorLogo(hex: string, tema: TemaLogo): string | null {
  if (contrasteMinimo(hex, tema) >= CONTRASTE_MINIMO_LOGO) return hex;
  if (acromatico(hex)) return null;
  const c = asegurar(hex, FONDOS_LOGO[tema], CONTRASTE_MINIMO_LOGO, tema === 'oscuro');
  return contrasteMinimo(c, tema) >= CONTRASTE_MINIMO_LOGO ? c : null;
}

const CAJA_COMPLETA = '0 0 24 24';

/**
 * Recorte del viewBox de los logos que en Simple Icons llevan el nombre escrito: a 16 px el texto
 * es ilegible y el símbolo queda diminuto. Se muestra solo el símbolo (el nombre ya va al lado).
 * MySQL: el delfín ocupa la esquina superior derecha; la palabra «MySQL», la mitad inferior.
 */
export const CAJAS: Partial<Record<ClaveLogo, string>> = {
  mysql: '13.3 2.6 10.7 10.2',
};

export type LogoResuelto =
  | {
      tipo: 'marca';
      clave: ClaveLogo;
      datos: DatosLogo;
      claro: string | null;
      oscuro: string | null;
      /** viewBox del SVG (recorte para logos con texto, ver `CAJAS`). */
      caja: string;
      /** Dibujo en tinta (ver `logosExtra.ts`): círculo blanco y trazo negro en todos los temas. */
      insignia: boolean;
    }
  | { tipo: 'generico'; clave: ClaveGenerica; icono: Component };

const esGenerica = (c: string): c is ClaveGenerica => c in GENERICOS;

/** Logo de un id de la app, con el color ya resuelto para cada tema; null si no tiene. */
export function logoDe(id: string): LogoResuelto | null {
  const clave = claveLogoDe(id);
  if (clave === null) return null;
  if (esGenerica(clave)) return { tipo: 'generico', clave, icono: GENERICOS[clave] };
  return logoDeClave(clave);
}

/** Logo de marca por su clave, con el color resuelto en cada tema. */
export function logoDeClave(clave: ClaveLogo): LogoResuelto {
  const datos: DatosLogo = LOGOS[clave];
  return {
    tipo: 'marca',
    clave,
    datos,
    claro: colorLogo(datos.hex, 'claro'),
    oscuro: colorLogo(datos.hex, 'oscuro'),
    caja: CAJAS[clave] ?? CAJA_COMPLETA,
    insignia: (datos as DatosLogoExtra).insignia === true,
  };
}

/**
 * Fondos sobre los que puede ir un logo con un tema con nombre (Dracula, Nord, los degradados…):
 * sus superficies, las paradas del degradado, el interior de los campos y la etiqueta teñida de
 * Naive UI (un velo del texto sobre la tarjeta). Los WolfCore usan `FONDOS_LOGO`, que además
 * recoge el efecto de cristal.
 */
export function fondosLogoDe(r: TemaResuelto): string[] {
  return [...fondosDeTexto(r), fundir(r.texto, r.oscuro ? 0.2 : 0.07, r.tarjeta)];
}

/**
 * Color de un logo de marca con un tema concreto: el de la marca si llega a 3:1 con todos sus
 * fondos; si no, el mismo tono oscurecido o aclarado lo justo; y si ni así (o es gris), el color
 * del texto del tema, que ya cumple 4.5:1.
 */
export function colorLogoEnTema(hex: string, r: TemaResuelto): string {
  const clave = `${r.id}|${hex}`;
  let c = cacheTema.get(clave);
  if (c === undefined) cacheTema.set(clave, (c = calcularEnTema(hex, r)));
  return c;
}
const cacheTema = new Map<string, string>();

function calcularEnTema(hex: string, r: TemaResuelto): string {
  const fondos = fondosLogoDe(r);
  // Un tema con el texto algo apagado (Solarized) no permite más contraste que el suyo propio.
  const objetivo = Math.min(CONTRASTE_MINIMO_LOGO, contrasteMinimoCon(r.texto, fondos));
  if (contrasteMinimoCon(hex, fondos) >= objetivo) return hex;
  if (!acromatico(hex)) {
    const c = asegurar(hex, fondos, objetivo, r.oscuro);
    if (contrasteMinimoCon(c, fondos) >= objetivo) return c;
  }
  return r.texto;
}

/**
 * Tema activo para los logos (lo da App.vue). Sin él (un componente suelto en una prueba) el logo
 * usa los colores precalculados de WolfCore claro y oscuro.
 */
export const TEMA_LOGO: InjectionKey<Ref<TemaResuelto>> = Symbol('temaLogo');

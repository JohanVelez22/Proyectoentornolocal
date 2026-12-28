/**
 * Cómo se agrupa la pantalla Herramientas (D38a): 5 secciones de tarjetas, y tres tarjetas que
 * reúnen varias herramientas en pestañas. Los ids de las herramientas (`textos.herramientas.lista`)
 * no cambian: la paleta, `solicitudes.herramienta`, `abrirEnEditor` y los enlaces de Inicio siguen
 * pidiendo `diff`, `diffCarpetas`, `qrWifi`, `guiaHttp` o `guiaTuneles` y abren la tarjeta
 * unificada en la pestaña correcta (`resolverHerramienta`).
 */

import { enWindows } from './grabadora';

export const SECCIONES_HERRAMIENTAS = [
  'codigo',
  'red',
  'seguridad',
  'archivos',
  'sistema',
] as const;
export type SeccionHerramientas = (typeof SECCIONES_HERRAMIENTAS)[number];

/** Pestañas de las tarjetas unificadas: la primera es la que se abre por defecto. */
export const PESTANAS_TARJETA = {
  comparar: ['diff', 'diffCarpetas'],
  // G3b: el cliente envía y el inspector recibe (webhooks): la misma tarjeta, dos pestañas.
  clienteHttp: ['clienteHttp', 'inspectorHttp'],
  qr: ['qr', 'qrWifi'],
  guias: ['guiaHttp', 'guiaTuneles', 'guiaGit'],
  // P8: todo lo de texto en una tarjeta; `listaComas` y `nit` conservan su id y abren su pestaña.
  // P8: la consulta DNS vive junto a Mi red.
  miRed: ['miRed', 'dns'],
  sql: ['sql', 'datosPrueba'],
  texto: ['texto', 'lineasTexto', 'entidadesHtml', 'basesNumericas', 'listaComas', 'nit'],
  // P8 D3: «Optimizar Windows» (ajustes) y el gestor de «Programas de inicio», en una tarjeta.
  optimizarWindows: ['optimizarWindows', 'inicioWindows', 'appsWindows', 'servidoresDns'],
} as const;
export type TarjetaConPestanas = keyof typeof PESTANAS_TARJETA;

/**
 * Tarjetas de cada sección, en orden. Un id de tarjeta es el de su herramienta, salvo `comparar`
 * y `guias`, que son tarjetas nuevas con pestañas (`qr` conserva su id).
 *
 * Ubicación: lo que un desarrollador PHP/Laravel busca primero va arriba de cada sección. `tiempo`
 * (timestamps y zonas horarias) va en Sistema junto a la limpieza de disco.
 */
export const TARJETAS_POR_SECCION: Record<SeccionHerramientas, readonly string[]> = {
  codigo: [
    'editor',
    'editarIa',
    'github',
    'revisarProyecto',
    'buscar',
    'comparar',
    'regex',
    'json',
    'sql',
    'markdown',
    'cron',
    'colores',
    'areaJuego',
    'texto',
    'analizadorUrl',
  ],
  red: [
    'clienteHttp',
    'puertos',
    'websocket',
    'certificados',
    'wireguard',
    'htaccess',
    'compartir',
    'miRed',
    'terminalRemota',
    'guias',
  ],
  seguridad: ['contrasenas', 'cripto', 'clavesSsh', 'revisarArchivo', 'entorno'],
  archivos: [
    'editorPdf',
    'imagenes',
    'crearImagenes',
    'comprimir',
    'descomprimir',
    'conversor',
    'imagenATexto',
    'textoAVoz',
    'vozATexto',
    'grabadorVoz',
    'infoArchivo',
    'usoDisco',
    'bom',
    'qr',
    'captura',
  ],
  sistema: [
    'portapapeles',
    'limpiezaDisco',
    'saludDiscos',
    'tiempo',
    'reloj',
    'agenda',
    'chmod',
    'crearScripts',
    'ohMyPosh',
    'utilidadesTerminal',
    'grabadorTerminal',
    'wsl',
    'windowsSandbox',
    'edicionWindows',
    'optimizarWindows',
  ],
};

/** Tarjetas que solo tienen sentido en Windows (la de Windows Sandbox cambia de contenido). */
const SOLO_WINDOWS: readonly string[] = ['wsl', 'edicionWindows', 'optimizarWindows'];

/** ¿Se ofrece esta tarjeta en el sistema en que corre la ventana? */
export const tarjetaDelSistema = (tarjeta: string, windows: boolean = enWindows()): boolean =>
  windows || !SOLO_WINDOWS.includes(tarjeta);

/** Todas las tarjetas en el orden en que se ven. */
export const TARJETAS: readonly string[] = SECCIONES_HERRAMIENTAS.flatMap(
  (s) => TARJETAS_POR_SECCION[s],
);

/** Pestañas de una tarjeta, o `[]` si es una herramienta sola. */
export function pestanasDe(tarjeta: string): readonly string[] {
  return tarjeta in PESTANAS_TARJETA ? PESTANAS_TARJETA[tarjeta as TarjetaConPestanas] : [];
}

/** Tarjeta y pestaña a las que lleva un id de herramienta (vacío si el id no existe). */
export interface DestinoHerramienta {
  tarjeta: string;
  /** Herramienta que se muestra dentro de la tarjeta (la misma tarjeta si no tiene pestañas). */
  herramienta: string;
}

/**
 * Resuelve un id pedido desde la paleta, `solicitudes`, `abrirEnEditor` o Inicio:
 * - el id de una tarjeta (`comparar`, `qr`, `puertos`…) → su primera pestaña;
 * - el id de una herramienta que ahora vive en una pestaña (`diffCarpetas`, `qrWifi`, `guiaHttp`…)
 *   → su tarjeta, en esa pestaña;
 * - cualquier otro id → null.
 */
export function resolverHerramienta(id: string): DestinoHerramienta | null {
  for (const [tarjeta, pestanas] of Object.entries(PESTANAS_TARJETA)) {
    if (id === tarjeta) return { tarjeta, herramienta: pestanas[0] };
    if ((pestanas as readonly string[]).includes(id)) return { tarjeta, herramienta: id };
  }
  return TARJETAS.includes(id) ? { tarjeta: id, herramienta: id } : null;
}

/**
 * Claves técnicas que también encuentran cada herramienta (H-16): nombres de formatos, algoritmos
 * y órdenes que se escriben igual en todos los idiomas. Las palabras de tarea («unir», «firmar»,
 * «grabar»…) van traducidas en `textos.qa022.palabrasClave`.
 */
export const CLAVES_TECNICAS: Readonly<Record<string, string>> = {
  wireguard: 'wireguard vpn tunel tunnel wg conf peer endpoint allowedips vpn red privada',
  editarIa: 'antigravity cursor codex copilot claude code agente agent diff vibe coding programar',
  revisarProyecto: 'test testing tests qa bug bugs debug lighthouse 404 500',
  github: 'git stars issues pull request fork release commit',
  cripto: 'md5 sha1 sha256 sha512 bcrypt base64 jwt uuid hmac url',
  infoArchivo: 'md5 sha1 sha256 checksum mime',
  editorPdf: 'pdf',
  conversor: 'pdf docx xlsx odt csv markdown libreoffice',
  comprimir: 'zip pdf',
  descomprimir: 'zip 7z tar gz rar',
  captura: 'png gif mp4 webm screenshot',
  imagenes: 'png jpg jpeg webp ico svg avif',
  crearImagenes:
    'ia ai generar imagen dibujo arte gemini nano banana openai dall-e dalle stable diffusion comfyui ollama sd webui png',
  imagenATexto: 'ocr tesseract',
  vozATexto: 'whisper stt srt',
  grabadorVoz: 'audio wav ogg opus mic eq podcast',
  portapapeles: 'clipboard historial copiar pegar win+v ctrl+alt+v',
  grabadorTerminal: 'asciinema cast asciicast cmd powershell bash',
  textoAVoz: 'tts',
  miRed: 'ping ip lan wifi',
  puertos: 'tcp udp pid netstat',
  terminalRemota: 'ssh sftp rdp vps remmina putty mstsc',
  compartir: 'ftp',
  tiempo: 'unix epoch timestamp utc iso',
  certificados: 'ssl tls https ca',
  bom: 'utf-8 utf8 bom',
  regex: 'regexp',
  clienteHttp: 'api rest curl postman',
  websocket: 'ws wss',
  entorno: 'path',
  json: 'jwt yaml',
  wsl: 'linux ubuntu',
  optimizarWindows:
    'optimizar optimize rendimiento ligero privacidad telemetria debloat servicios xbox mapas energia alto rendimiento animaciones transparencias reversible deshacer',
  inicioWindows:
    'inicio startup arranque arrancar autostart autoarranque autorun msconfig taskmgr administrador de tareas programas deshabilitar habilitar boot login',
  appsWindows:
    'aplicaciones apps desinstalar quitar borrar eliminar uninstall remove bloatware debloat copilot clipchamp bing noticias tiempo teams groove outlook store tienda appx paquetes microsoft',
  servidoresDns:
    'dns servidor servidores resolver resolucion cloudflare 1.1.1.1 google 8.8.8.8 quad9 9.9.9.9 cambiar red internet navegacion interfaz interfaces adaptador ethernet wifi dhcp automatico deshacer',
  windowsSandbox:
    'sandbox wsb vm maquina virtual desechable aislado qemu kvm boxes virtualbox utm parallels vmware',
  cron: 'crontab cronjob laravel schedule scheduler',
  colores: 'hex rgb hsl oklch wcag aa aaa css eyedropper',
  texto: 'camelcase pascalcase snake_case kebab-case slug uppercase lowercase utf-8 bytes',
  lineasTexto: 'sort uniq dedupe',
  entidadesHtml: 'html entities escape unescape amp nbsp lt gt',
  basesNumericas: 'hex bin oct dec binary 0x 0b bits',
  dns: 'dns a aaaa cname mx txt ns spf dmarc nslookup dig',
  sql: 'sql select insert format beautify mysql postgresql query',
  datosPrueba: 'faker mock seed json csv insert dummy data',
  htaccess: 'htaccess apache nginx rewrite mod_rewrite rewriterule redirect',
  clavesSsh: 'ssh ed25519 ssh-keygen github id_ed25519 pub git',
  crearScripts:
    'script bat cmd ps1 powershell sh bash command exe cron schtasks launchd mysqldump pg_dump',
  revisarArchivo: 'virustotal defender clamav malware sha256 hash scan eicar mpcmdrun clamscan',
};

/** Minúsculas y sin tildes: «Túneles» y «tuneles» son lo mismo. */
const normalizarBusqueda = (s: string): string =>
  s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/**
 * ¿El texto de una herramienta (`pajar`) responde a la consulta? Cada palabra de la consulta debe
 * aparecer (en cualquier orden: «pdf unir» = «unir pdf»). Una palabra larga vale también por su
 * raíz («firmar» encuentra «firme», «grabar» encuentra «grábela»), sin bajar de 4 letras.
 */
export function coincideBusqueda(pajar: string, consulta: string): boolean {
  const texto = normalizarBusqueda(pajar);
  const palabras = normalizarBusqueda(consulta).split(/\s+/).filter(Boolean);
  return palabras.every(
    (p) => texto.includes(p) || (p.length >= 6 && texto.includes(p.slice(0, p.length - 2))),
  );
}

interface TextoTarjeta {
  nombre: string;
  descripcion: string;
}

/**
 * Lo que busca el buscador de una tarjeta: su nombre y descripción, los de cada herramienta de sus
 * pestañas y las palabras clave de todas (tareas traducidas y claves técnicas).
 */
export function pajarTarjeta(
  tarjeta: string,
  h: { lista: Record<string, TextoTarjeta>; tarjetas: Record<string, TextoTarjeta> },
  claves: Record<string, string | undefined>,
): string {
  const ids = [tarjeta, ...pestanasDe(tarjeta)];
  const propios = h.tarjetas[tarjeta] ?? h.lista[tarjeta];
  const textosTarjeta = [propios, ...pestanasDe(tarjeta).map((p) => h.lista[p])];
  return [
    ...textosTarjeta.map((x) => (x ? `${x.nombre} ${x.descripcion}` : '')),
    ...ids.map((id) => `${claves[id] ?? ''} ${CLAVES_TECNICAS[id] ?? ''}`),
  ].join(' ');
}

/** Herramientas que piden el panel más ancho posible (visores y editores). */
export const HERRAMIENTAS_MUY_ANCHAS: readonly string[] = [
  'editorPdf',
  'editor',
  'editarIa',
  'crearScripts',
];

/**
 * Herramientas que necesitan el panel mediano: dos columnas, tablas, listas largas o guías. Las
 * demás (formularios cortos, un solo campo) van en el pequeño. QA 0.2.2 (D-02, H-07, H-17):
 * Contraseñas (un campo) pasa al pequeño; Personalizar terminal, Utilidades de terminal, Imagen a
 * texto y Voz a texto (listas largas de piezas que instalar) pasan al mediano.
 */
export const HERRAMIENTAS_ANCHAS: readonly string[] = [
  'github',
  'revisarArchivo',
  'revisarProyecto',
  'editarIa',
  'editorPdf',
  'diff',
  'diffCarpetas',
  'puertos',
  'regex',
  'json',
  'sql',
  'datosPrueba',
  'htaccess',
  'markdown',
  'buscar',
  'limpiezaDisco',
  'ohMyPosh',
  'utilidadesTerminal',
  'imagenATexto',
  'vozATexto',
  'crearImagenes',
  'saludDiscos',
  'usoDisco',
  'compartir',
  'miRed',
  'dns',
  'terminalRemota',
  'grabadorTerminal',
  'grabadorVoz',
  'guiaTuneles',
  'guiaHttp',
  'guiaGit',
  'clienteHttp',
  'inspectorHttp',
  'editor',
  'areaJuego',
  'analizadorUrl',
  'entorno',
  'agenda',
  'cron',
  'colores',
];

export type AnchoCajon = 'pequeno' | 'mediano' | 'grande';

/** Ancho del cajón de una herramienta: el token común (`--wc-cajon-*`) que le toca por contenido. */
export function anchoCajon(herramienta: string | null): AnchoCajon {
  if (!herramienta) return 'pequeno';
  if (HERRAMIENTAS_MUY_ANCHAS.includes(herramienta)) return 'grande';
  return HERRAMIENTAS_ANCHAS.includes(herramienta) ? 'mediano' : 'pequeno';
}

/**
 * Órdenes de la guía manual de túneles (ronda de usuario): cloudflared, ngrok 3, Expose y Tailscale,
 * para cada caso (puerto, sitio .test, carpeta, contraseña, puerto de prueba, estado y cerrar).
 * Comprobadas en la documentación oficial de cada herramienta el 2 de diciembre de 2026:
 *
 * - cloudflared: developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/
 *   (trycloudflare, origin-parameters `--http-host-header`, run-parameters `--metrics`,
 *   tunnel-useful-commands `list`/`info`/`cleanup`/`delete`). Sin servidor de archivos ni
 *   contraseña básica: `--allowed-mail` pide un PIN por correo.
 * - ngrok 3: ngrok.com/docs/agent/cli/ — `--host-header` y `--basic-auth` están marcados como
 *   obsoletos («use traffic policy instead»); se usa `--traffic-policy-file` con las acciones
 *   `add-headers` y `basic-auth` (contraseña de 8 a 128 caracteres). `file://C:\ruta` sigue siendo
 *   el servidor de archivos integrado (ruta absoluta). Inspector en 127.0.0.1:4040.
 * - Expose: expose.dev/docs — `expose share`, `--basicAuth="usuario:clave"`, panel en el 4040.
 * - Tailscale: tailscale.com/kb/1242/tailscale-serve y kb/1311/tailscale-funnel — `serve` (solo su
 *   tailnet), `funnel` (público, puertos 443/8443/10000), `--set-path`, `status`, `reset`.
 *
 * Son solo textos para copiar: WolfCore Dev no ejecuta ninguno. Puerto, sitio y carpeta los elige
 * la persona y se sustituyen aquí (sin comillas dobles dentro de la ruta).
 */

export const HERRAMIENTAS_TUNEL = ['cloudflared', 'ngrok', 'expose', 'tailscale'] as const;
export type HerramientaTunel = (typeof HERRAMIENTAS_TUNEL)[number];

export const CASOS_TUNEL = [
  'puerto',
  'sitio',
  'carpeta',
  'clave',
  'prueba',
  'estado',
  'cerrar',
] as const;
export type CasoTunel = (typeof CASOS_TUNEL)[number];

/** Nota que acompaña a una orden (su texto está en `textos.guias.tunelesManuales.notas`). */
export type NotaTunel =
  | 'cfUrl'
  | 'cfHost'
  | 'servidorLocal'
  | 'cfCorreo'
  | 'claveServidor'
  | 'servidorPrueba'
  | 'cfHola'
  | 'cfMetricas'
  | 'cfNombre'
  | 'ctrlC'
  | 'ngrokToken'
  | 'ngrokPolitica'
  | 'ngrokArchivoPolitica'
  | 'ngrokArchivos'
  | 'ngrokInspector'
  | 'exposeInstalar'
  | 'exposeSitio'
  | 'exposeClave'
  | 'exposePanel'
  | 'tsFunnel'
  | 'tsServe'
  | 'tsHost'
  | 'tsArchivos'
  | 'tsSinClave'
  | 'tsEstado'
  | 'tsCerrar';

export interface OrdenTunel {
  /** Texto exacto que se copia. */
  texto: string;
  /** Explicación breve encima de la orden. */
  nota?: NotaTunel;
  /** Es el contenido de un archivo (YAML de ngrok), no una orden. */
  archivo?: boolean;
  /** Es una tecla (Ctrl+C), no algo que se copie. */
  tecla?: boolean;
}

export interface DatosTunel {
  puerto: number;
  sitio: string;
  carpeta: string;
}

export const DATOS_TUNEL_INICIALES: DatosTunel = {
  puerto: 8080,
  sitio: 'miapp.test',
  carpeta: 'C:\\ruta\\carpeta',
};

export const PUERTO_EJEMPLO = 8080;
export const SITIO_EJEMPLO = 'miapp.test';
export const CARPETA_EJEMPLO = 'C:\\ruta\\carpeta';

/** ¿Es un puerto válido (entero de 1 a 65535)? */
export const puertoTunelValido = (n: unknown): n is number =>
  typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 65535;

/** Puerto válido o el de ejemplo. */
export const puertoTunel = (n: unknown): number => (puertoTunelValido(n) ? n : PUERTO_EJEMPLO);

const SITIO = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/i;

/** ¿Es un nombre de sitio (letras, cifras, puntos y guiones, sin espacios ni nada más)? */
export const sitioTunelValido = (s: string): boolean => s.length <= 253 && SITIO.test(s.trim());

/** Nombre de sitio válido (en minúsculas) o el de ejemplo. */
export const sitioTunel = (s: string): string =>
  sitioTunelValido(s) ? s.trim().toLowerCase() : SITIO_EJEMPLO;

/**
 * Ruta de Windows que se puede poner entre comillas dobles en PowerShell y en cmd sin que se
 * interprete nada: letra de unidad y barra, y ningún carácter que expanda o corte la cadena
 * (comillas rectas y tipográficas, `$`, acento grave, `%`, `!`, `&`, `|`, `;`, `<`, `>`, `^`, ni
 * caracteres de control).
 */
// eslint-disable-next-line no-control-regex -- se rechazan a propósito los caracteres de control
const RUTA_SEGURA = /^[A-Za-z]:\\[^"'`$%!&|;<>^\u2018-\u201F\u0000-\u001F]*$/;

/** La ruta escrita, sin espacios alrededor ni barras finales (una `\"` rompería el argumento). */
function normalizarCarpeta(s: string): string {
  const t = s.trim().replace(/\\+$/, '');
  // La raíz de una unidad («C:\») queda como «C:\.» para no terminar en barra.
  return /^[A-Za-z]:$/.test(t) ? `${t}\\.` : t;
}

/** ¿Se puede usar esta carpeta tal cual en las órdenes? (vacía cuenta como «usar el ejemplo»). */
export const carpetaTunelValida = (s: string): boolean => {
  if (s.trim() === '') return true;
  const t = normalizarCarpeta(s);
  return t.length <= 260 && RUTA_SEGURA.test(t);
};

/** Carpeta segura para las órdenes; si no lo es (o está vacía), la de ejemplo. */
export const carpetaTunel = (s: string): string =>
  s.trim() !== '' && carpetaTunelValida(s) ? normalizarCarpeta(s) : CARPETA_EJEMPLO;

const SERVIDOR = (c: string, p: number): string =>
  `npx --yes http-server "${c}" -a 127.0.0.1 -p ${p} -c-1`;
const SERVIDOR_CLAVE = (c: string, p: number): string =>
  `npx --yes http-server "${c}" -a 127.0.0.1 -p ${p} --username usuario --password "una-clave-larga"`;
const PRUEBA = (p: number): string => `python -m http.server ${p} --bind 127.0.0.1`;

/** YAML de la política de ngrok que fija la cabecera Host. */
export const politicaHostNgrok = (sitio: string): string =>
  [
    'on_http_request:',
    '  - actions:',
    '      - type: add-headers',
    '        config:',
    '          headers:',
    `            host: ${sitio}`,
  ].join('\n');

/** YAML de la política de ngrok con contraseña básica (8 a 128 caracteres). */
export const POLITICA_CLAVE_NGROK = [
  'on_http_request:',
  '  - actions:',
  '      - type: basic-auth',
  '        config:',
  '          credentials:',
  '            - "usuario:una-clave-larga"',
].join('\n');

/** Órdenes de una herramienta y un caso con los datos elegidos. */
export function ordenesTunel(
  h: HerramientaTunel,
  caso: CasoTunel,
  datos: DatosTunel,
): OrdenTunel[] {
  const p = puertoTunel(datos.puerto);
  const sitio = sitioTunel(datos.sitio);
  const c = carpetaTunel(datos.carpeta);
  const local = `http://127.0.0.1:${p}`;
  const carpetaNgrok = c.replace(/\\$/, '');
  const de = (tabla: Record<CasoTunel, OrdenTunel[]>): OrdenTunel[] => tabla[caso];
  switch (h) {
    case 'cloudflared':
      return de({
        puerto: [{ texto: `cloudflared tunnel --url ${local}`, nota: 'cfUrl' }],
        sitio: [
          {
            texto: `cloudflared tunnel --url http://127.0.0.1:80 --http-host-header ${sitio}`,
            nota: 'cfHost',
          },
        ],
        carpeta: [
          { texto: SERVIDOR(c, p), nota: 'servidorLocal' },
          { texto: `cloudflared tunnel --url ${local}` },
        ],
        clave: [
          {
            texto: `cloudflared tunnel --url ${local} --allowed-mail persona@ejemplo.com`,
            nota: 'cfCorreo',
          },
          { texto: SERVIDOR_CLAVE(c, p), nota: 'claveServidor' },
        ],
        prueba: [
          { texto: PRUEBA(p), nota: 'servidorPrueba' },
          { texto: `cloudflared tunnel --url ${local}` },
          { texto: 'cloudflared tunnel --hello-world', nota: 'cfHola' },
        ],
        estado: [
          {
            texto: `cloudflared tunnel --metrics 127.0.0.1:20241 --url ${local}`,
            nota: 'cfMetricas',
          },
          { texto: 'cloudflared tunnel list', nota: 'cfNombre' },
          { texto: 'cloudflared tunnel info MI-TUNEL' },
        ],
        cerrar: [
          { texto: 'Ctrl+C', nota: 'ctrlC', tecla: true },
          { texto: 'cloudflared tunnel cleanup MI-TUNEL', nota: 'cfNombre' },
          { texto: 'cloudflared tunnel delete MI-TUNEL' },
        ],
      });
    case 'ngrok':
      return de({
        puerto: [
          { texto: 'ngrok config add-authtoken SU_TOKEN', nota: 'ngrokToken' },
          { texto: `ngrok http ${p}` },
        ],
        sitio: [
          { texto: politicaHostNgrok(sitio), nota: 'ngrokArchivoPolitica', archivo: true },
          {
            texto: 'ngrok http 80 --traffic-policy-file "C:\\ruta\\host.yml"',
            nota: 'ngrokPolitica',
          },
        ],
        carpeta: [{ texto: `ngrok http "file://${carpetaNgrok}"`, nota: 'ngrokArchivos' }],
        clave: [
          { texto: POLITICA_CLAVE_NGROK, nota: 'ngrokArchivoPolitica', archivo: true },
          {
            texto: `ngrok http ${p} --traffic-policy-file "C:\\ruta\\clave.yml"`,
            nota: 'ngrokPolitica',
          },
        ],
        prueba: [{ texto: PRUEBA(p), nota: 'servidorPrueba' }, { texto: `ngrok http ${p}` }],
        estado: [{ texto: 'start http://127.0.0.1:4040', nota: 'ngrokInspector' }],
        cerrar: [{ texto: 'Ctrl+C', nota: 'ctrlC', tecla: true }],
      });
    case 'expose':
      return de({
        puerto: [
          { texto: 'expose login', nota: 'exposeInstalar' },
          { texto: `expose share ${local}` },
        ],
        sitio: [{ texto: `expose share ${sitio}`, nota: 'exposeSitio' }],
        carpeta: [
          { texto: SERVIDOR(c, p), nota: 'servidorLocal' },
          { texto: `expose share ${local}` },
        ],
        clave: [
          {
            texto: `expose share ${sitio} --basicAuth="usuario:una-clave-larga"`,
            nota: 'exposeClave',
          },
        ],
        prueba: [{ texto: PRUEBA(p), nota: 'servidorPrueba' }, { texto: `expose share ${local}` }],
        estado: [{ texto: 'start http://127.0.0.1:4040', nota: 'exposePanel' }],
        cerrar: [{ texto: 'Ctrl+C', nota: 'ctrlC', tecla: true }],
      });
    case 'tailscale':
      return de({
        puerto: [
          { texto: `tailscale funnel ${p}`, nota: 'tsFunnel' },
          { texto: `tailscale serve ${p}`, nota: 'tsServe' },
        ],
        sitio: [{ texto: 'tailscale funnel http://127.0.0.1:80', nota: 'tsHost' }],
        carpeta: [{ texto: `tailscale funnel --set-path=/archivos "${c}"`, nota: 'tsArchivos' }],
        clave: [
          { texto: `tailscale serve ${p}`, nota: 'tsSinClave' },
          { texto: SERVIDOR_CLAVE(c, p), nota: 'claveServidor' },
        ],
        prueba: [{ texto: PRUEBA(p), nota: 'servidorPrueba' }, { texto: `tailscale funnel ${p}` }],
        estado: [
          { texto: 'tailscale funnel status', nota: 'tsEstado' },
          { texto: 'tailscale serve status' },
        ],
        cerrar: [
          { texto: 'Ctrl+C', nota: 'ctrlC', tecla: true },
          { texto: 'tailscale funnel reset', nota: 'tsCerrar' },
          { texto: 'tailscale serve reset' },
        ],
      });
  }
}

/**
 * Qué permite cada proveedor de túnel y plantillas para compartir algo que no es una página web
 * (G1b): TCP, FTP, base de datos y SSH. Es información, no una función: WolfCore Dev solo ABRE
 * túneles HTTP de sus sitios; para lo demás la guía da el comando que la persona ejecuta en su
 * terminal. Nada de esto abre un túnel ni un puerto.
 */
export type Soporte = 'si' | 'no' | 'cond';

export const PROTOCOLOS_TUNEL = ['http', 'tcp', 'ftp', 'bd', 'ssh'] as const;
export type ProtocoloTunel = (typeof PROTOCOLOS_TUNEL)[number];

export const PROVEEDORES_MATRIZ = [
  'cloudflare-rapido',
  'cloudflare-nombre',
  'ngrok',
  'expose',
  'tailscale',
] as const;
export type ProveedorMatriz = (typeof PROVEEDORES_MATRIZ)[number];

/**
 * `si`: funciona con una cuenta normal. `cond`: depende de algo (plan, cuenta verificada, que quien
 * se conecta también instale un programa o esté en su red privada): la nota del proveedor lo
 * explica. `no`: no lo ofrece.
 */
export const MATRIZ: Record<ProveedorMatriz, Record<ProtocoloTunel, Soporte>> = {
  // trycloudflare.com: solo HTTP(S), sin cuenta y con dirección que cambia.
  'cloudflare-rapido': { http: 'si', tcp: 'no', ftp: 'no', bd: 'no', ssh: 'no' },
  // Con cuenta y dominio: HTTP; lo demás pasa por Cloudflare Access y quien se conecta necesita cloudflared.
  'cloudflare-nombre': { http: 'si', tcp: 'cond', ftp: 'no', bd: 'cond', ssh: 'cond' },
  // TCP exige una cuenta verificada.
  ngrok: { http: 'si', tcp: 'cond', ftp: 'cond', bd: 'cond', ssh: 'cond' },
  // TCP según el plan.
  expose: { http: 'si', tcp: 'cond', ftp: 'cond', bd: 'cond', ssh: 'cond' },
  // Serve (red privada) admite TCP; Funnel (internet) es sobre todo HTTPS.
  tailscale: { http: 'si', tcp: 'cond', ftp: 'cond', bd: 'cond', ssh: 'cond' },
};

/** Comando de ejemplo (de ngrok, el más conocido) para cada plantilla que no es HTTP. */
export const COMANDOS_PLANTILLA = {
  tcp: 'ngrok tcp 8080',
  ftp: 'ngrok tcp 21',
  bd: 'ngrok tcp 3306',
  ssh: 'ngrok tcp 22',
} as const;

/** Comando del lado de quien se conecta cuando el túnel pasa por Cloudflare Access. */
export const COMANDO_CLOUDFLARE_CLIENTE =
  'cloudflared access tcp --hostname ssh.ejemplo.com --url localhost:2222';

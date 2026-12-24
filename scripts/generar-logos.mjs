#!/usr/bin/env node
/**
 * Genera `apps/desktop/src/renderer/utilidades/logosDatos.ts`: el trazo (`path d`), el título y el
 * color de marca de los logos de tecnologías que muestra la app, copiados de Simple Icons
 * (https://simpleicons.org, licencia CC0-1.0, dependencia de desarrollo con versión exacta). Así la
 * ventana solo lleva los ~40 logos usados, no el paquete entero (más de 3000), y el instalador no
 * empaqueta `simple-icons`. Una prueba comprueba que el archivo coincide con el paquete instalado.
 *
 *   node scripts/generar-logos.mjs              # escribe el archivo
 *   node scripts/generar-logos.mjs --comprobar  # sale con 1 si está desactualizado
 *
 * Solo lee `node_modules`: no usa la red.
 */
/* global process, console */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as prettier from 'prettier';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DESKTOP = path.join(RAIZ, 'apps', 'desktop');
const DESTINO = path.join(DESKTOP, 'src', 'renderer', 'utilidades', 'logosDatos.ts');

/** Logo de Simple Icons (nombre de la exportación, sin `si`) que se copia, con su clave propia. */
export const LOGOS = {
  adminer: 'Adminer',
  apache: 'Apache',
  bun: 'Bun',
  cloudflare: 'Cloudflare',
  codeigniter: 'Codeigniter',
  composer: 'Composer',
  dart: 'Dart',
  dbeaver: 'Dbeaver',
  deno: 'Deno',
  docker: 'Docker',
  dotnet: 'Dotnet',
  fastapi: 'Fastapi',
  git: 'Git',
  go: 'Go',
  gradle: 'Gradle',
  html5: 'Html5',
  kotlin: 'Kotlin',
  laravel: 'Laravel',
  mariadb: 'Mariadb',
  maven: 'Apachemaven',
  meilisearch: 'Meilisearch',
  mongodb: 'Mongodb',
  mysql: 'Mysql',
  nginx: 'Nginx',
  ngrok: 'Ngrok',
  node: 'Nodedotjs',
  ollama: 'Ollama',
  openjdk: 'Openjdk',
  php: 'Php',
  phpmyadmin: 'Phpmyadmin',
  podman: 'Podman',
  postgresql: 'Postgresql',
  python: 'Python',
  rails: 'Rubyonrails',
  redis: 'Redis',
  ruby: 'Ruby',
  rust: 'Rust',
  springboot: 'Springboot',
  wordpress: 'Wordpress',
  zig: 'Zig',
  zsh: 'Zsh',
  bash: 'Gnubash',
  // Agentes de IA y programas con interfaz (IA › Agentes). Los de Codex (OpenAI) y Hermes Agent no salen de aquí: van a mano en logosExtra.ts.
  claude: 'Claude',
  claudecode: 'Claudecode',
  googlegemini: 'Googlegemini',
  githubcopilot: 'Githubcopilot',
  opencode: 'Opencode',
  qwen: 'Qwen',
  google: 'Google',
  lmstudio: 'Lmstudio',
  // Proveedores de correo (Correo › Proveedores SMTP): los que tiene Simple Icons. SendGrid,
  // Postmark, Amazon SES y SMTP2GO no están: llevan su monograma (SeccionProveedoresSmtp).
  brevo: 'Brevo',
  gmail: 'Gmail',
  mailgun: 'Mailgun',
  mailtrap: 'Mailtrap',
  resend: 'Resend',
};

/** Carpeta de simple-icons vista desde la app: sube por los `node_modules`, como hace Node. */
function carpetaPaquete() {
  for (let dir = DESKTOP; ;) {
    const c = path.join(dir, 'node_modules', 'simple-icons');
    if (existsSync(path.join(c, 'package.json'))) return c;
    const padre = path.dirname(dir);
    if (padre === dir) throw new Error('Falta simple-icons: corra «npm install».');
    dir = padre;
  }
}

export async function generar() {
  const raizPaquete = carpetaPaquete();
  const version = JSON.parse(readFileSync(path.join(raizPaquete, 'package.json'), 'utf8')).version;
  const si = await import(pathToFileURL(path.join(raizPaquete, 'index.mjs')).href);
  const lineas = [
    '// Archivo generado por `node scripts/generar-logos.mjs`: no se edita a mano.',
    `// Logos de Simple Icons ${version} (https://simpleicons.org), licencia CC0-1.0 (dominio`,
    '// público). Las marcas son de sus dueños; se muestran solo para reconocer cada tecnología.',
    '',
    `export const VERSION_SIMPLE_ICONS = '${version}';`,
    '',
    '/** Logo de una tecnología: título, color de marca (`#rrggbb`) y trazo en una caja de 24×24. */',
    'export interface DatosLogo {',
    '  titulo: string;',
    '  hex: string;',
    '  d: string;',
    '}',
    '',
    'export const LOGOS = {',
  ];
  for (const [clave, nombre] of Object.entries(LOGOS)) {
    const i = si[`si${nombre}`];
    if (!i) throw new Error(`simple-icons ${version} no tiene si${nombre}`);
    lineas.push(
      `  ${/^[a-z][a-z0-9]*$/.test(clave) ? clave : `'${clave}'`}: {`,
      `    titulo: ${JSON.stringify(i.title)},`,
      `    hex: '#${i.hex.toLowerCase()}',`,
      `    d: ${JSON.stringify(i.path)},`,
      '  },',
    );
  }
  lineas.push(
    '} as const satisfies Record<string, DatosLogo>;',
    '',
    'export type ClaveLogo = keyof typeof LOGOS;',
    '',
  );
  const opciones = (await prettier.resolveConfig(DESTINO)) ?? {};
  return prettier.format(lineas.join('\n'), { ...opciones, filepath: DESTINO });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const texto = await generar();
  if (process.argv.includes('--comprobar')) {
    const actual = existsSync(DESTINO) ? readFileSync(DESTINO, 'utf8') : '';
    if (actual !== texto) {
      console.error('logosDatos.ts está desactualizado: corra «node scripts/generar-logos.mjs».');
      process.exit(1);
    }
    console.log('logosDatos.ts al día.');
  } else {
    writeFileSync(DESTINO, texto, 'utf8');
    console.log(`Escrito ${path.relative(RAIZ, DESTINO)} (${Object.keys(LOGOS).length} logos).`);
  }
}

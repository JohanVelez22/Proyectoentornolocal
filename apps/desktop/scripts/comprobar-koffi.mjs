// Comprueba el empaquetado de koffi (F8, Job Object de los túneles): en la app empaquetada de
// Windows, `app.asar.unpacked/node_modules/koffi/build/koffi` debe tener SOLO win32_x64 (los otros
// 17 binarios pesan 26 MB y no sirven) y el `koffi.node` tiene que ser un archivo real fuera del asar.
// Uso: node scripts/comprobar-koffi.mjs [carpeta de resources]   (por omisión, release/win-unpacked/resources)
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const recursos = process.argv[2] ?? path.join(AQUI, '..', 'release', 'win-unpacked', 'resources');
const carpeta = path.join(recursos, 'app.asar.unpacked', 'node_modules', 'koffi', 'build', 'koffi');
const fallos = [];
if (!existsSync(carpeta)) {
  fallos.push(`no existe ${carpeta}`);
} else {
  const plataformas = readdirSync(carpeta).sort();
  if (plataformas.join(',') !== 'win32_x64') {
    fallos.push(`debe haber solo win32_x64 y hay: ${plataformas.join(', ') || '(nada)'}`);
  }
  if (!existsSync(path.join(carpeta, 'win32_x64', 'koffi.node'))) {
    fallos.push('falta win32_x64/koffi.node fuera del asar');
  }
}
if (fallos.length) {
  console.error(`koffi mal empaquetado:\n- ${fallos.join('\n- ')}`);
  process.exit(1);
}
console.log('koffi empaquetado: solo win32_x64 y fuera del asar');

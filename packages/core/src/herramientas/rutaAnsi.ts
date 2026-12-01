/**
 * Los programas de voz que se lanzan (whisper.cpp, sherpa-onnx) abren sus archivos con rutas de la
 * línea de comandos en la página de códigos ANSI de Windows, no en UTF-8: un carácter que esa
 * página no tiene se pierde y el programa no encuentra el archivo. Lo que no se puede evitar de
 * otro modo (el modelo vive en la carpeta de datos del usuario y no se copia: pesa cientos de MB)
 * se comprueba antes y se explica.
 *
 * Sin conocer la página del equipo, se acepta la del oeste de Europa (Windows-1252: ASCII, Latin-1
 * y la franja de signos de 0x80 a 0x9F), la de las lenguas de la interfaz que escriben con
 * alfabeto latino. Cualquier otra cosa (CJK, cirílico, emojis) se rechaza.
 */
const SIGNOS_1252 = new Set([
  0x20ac, 0x201a, 0x0192, 0x201e, 0x2026, 0x2020, 0x2021, 0x02c6, 0x2030, 0x0160, 0x2039, 0x0152,
  0x017d, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2013, 0x2014, 0x02dc, 0x2122, 0x0161, 0x203a,
  0x0153, 0x017e, 0x0178,
]);

export function rutaRepresentableEnAnsi(ruta: string): boolean {
  for (const c of ruta) {
    const n = c.codePointAt(0)!;
    if (n === 0) return false;
    if (n < 0x80 || (n >= 0xa0 && n <= 0xff) || SIGNOS_1252.has(n)) continue;
    return false;
  }
  return true;
}

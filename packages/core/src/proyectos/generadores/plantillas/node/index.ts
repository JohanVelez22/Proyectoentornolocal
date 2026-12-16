/**
 * Plantilla interna «Node.js» (asistente de primeros pasos): un servidor HTTP mínimo, sin
 * paquetes que descargar. Escucha solo en 127.0.0.1 y lee el puerto de `PORT` (el que le asigna
 * WolfCore Dev al proceso del sitio).
 */
export function archivosNode(o: { nombre: string }): Record<string, string> {
  const titulo = o.nombre.replace(/[^a-z0-9-]/g, '');
  return {
    'server.js': [
      "const http = require('node:http');",
      '',
      'const puerto = Number(process.env.PORT) || 3000;',
      'const servidor = http.createServer((_peticion, respuesta) => {',
      "  respuesta.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });",
      '  respuesta.end(',
      `    '<!doctype html><title>${titulo}</title><h1>${titulo}</h1>' +`,
      "      '<p>Funciona con Node.js ' + process.version + '. Edite server.js para empezar.</p>',",
      '  );',
      '});',
      "servidor.listen(puerto, '127.0.0.1');",
      '',
    ].join('\n'),
    'package.json': [
      '{',
      `  "name": "${titulo}",`,
      '  "private": true,',
      '  "scripts": { "start": "node server.js" }',
      '}',
      '',
    ].join('\n'),
  };
}

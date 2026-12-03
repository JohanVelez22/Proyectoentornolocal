import { tituloDe, VERSIONES_PLANTILLAS as V } from '../versiones';

/**
 * Plantilla interna «Express»: una aplicación mínima con Express en versión EXACTA (sin `^` ni
 * `~`) y `save-exact` en `.npmrc` para que lo que se añada después también quede fijado. Escucha
 * solo en 127.0.0.1; el puerto sale de `PORT` (el que asigna WolfCore Dev al proceso) y, sin él,
 * el sistema elige uno libre y se escribe en la consola. Solo escribe archivos.
 */
export function archivosExpress(o: { nombre: string }): Record<string, string> {
  const titulo = tituloDe(o.nombre);
  return {
    'package.json':
      JSON.stringify(
        {
          name: titulo,
          version: '0.1.0',
          private: true,
          scripts: { start: 'node app.js' },
          dependencies: { express: V.express },
        },
        null,
        2,
      ) + '\n',
    '.npmrc': 'save-exact=true\n',
    'app.js': [
      "const express = require('express');",
      '',
      'const app = express();',
      '',
      "app.get('/', (_peticion, respuesta) => {",
      `  respuesta.send('<h1>${titulo}</h1><p>Aplicación Express creada con WolfCore Dev.</p>');`,
      '});',
      '',
      '// PORT lo pone WolfCore Dev; sin él (0), el sistema elige un puerto libre.',
      'const puerto = Number(process.env.PORT) || 0;',
      '// Solo este equipo: nunca todas las interfaces.',
      "const servidor = app.listen(puerto, '127.0.0.1', () => {",
      '  console.log(`Escuchando en http://127.0.0.1:${servidor.address().port}`);',
      '});',
      '',
    ].join('\n'),
    '.gitignore': ['node_modules/', '.env', '.env.*', '!.env.example', ''].join('\n'),
    'README.md': [
      `# ${titulo}`,
      '',
      'Aplicación mínima con [Express](https://expressjs.com), creada con WolfCore Dev.',
      '',
      '## Arrancar',
      '',
      '```',
      'npm install',
      'npm start',
      '```',
      '',
      'Escucha solo en `127.0.0.1`. El puerto sale de la variable `PORT`; sin ella, el sistema',
      'elige uno libre y la consola muestra la dirección. WolfCore Dev instala las dependencias,',
      'arranca el servidor solo y lo publica en su dominio `.test`.',
      '',
      `Dependencia fijada en \`package.json\`: express ${V.express}.`,
      '',
    ].join('\n'),
  };
}

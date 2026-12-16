/**
 * Plantilla interna «Página PHP de inicio» (asistente de primeros pasos): un `index.php` que
 * muestra la versión de PHP. Sin descargas: queda lista en segundos. El nombre ya viene validado
 * (minúsculas, dígitos y guiones) y además se escapa.
 */
const html = (t: string): string => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function archivosPhp(o: { nombre: string }): Record<string, string> {
  const nombre = html(o.nombre);
  return {
    'index.php': [
      '<!doctype html>',
      '<html lang="es">',
      '<head>',
      '  <meta charset="utf-8">',
      '  <meta name="viewport" content="width=device-width, initial-scale=1">',
      `  <title>${nombre}</title>`,
      '  <style>',
      '    body { font-family: system-ui, sans-serif; margin: 3rem auto; max-width: 40rem; padding: 0 1rem; }',
      '    code { background: #f0f2f5; padding: 0.1rem 0.3rem; border-radius: 4px; }',
      '  </style>',
      '</head>',
      '<body>',
      `  <h1>${nombre}</h1>`,
      '  <p>Funciona con PHP <strong><?= htmlspecialchars(PHP_VERSION, ENT_QUOTES) ?></strong>.</p>',
      '  <p>Edite <code>index.php</code> para empezar.</p>',
      '</body>',
      '</html>',
      '',
    ].join('\n'),
  };
}

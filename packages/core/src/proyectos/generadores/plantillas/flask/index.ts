/** Archivos de la plantilla interna de Flask (G2e): una aplicación mínima y sus requisitos. */
export function archivosFlask(o: { nombre: string }): Record<string, string> {
  const titulo = o.nombre.replace(/[^a-z0-9-]/g, '');
  return {
    'app.py': [
      'from flask import Flask',
      '',
      'app = Flask(__name__)',
      '',
      '',
      "@app.route('/')",
      'def inicio():',
      `    return '<h1>${titulo}</h1><p>Aplicación Flask creada con WolfCore Dev.</p>'`,
      '',
    ].join('\n'),
    'requirements.txt': 'flask\n',
  };
}

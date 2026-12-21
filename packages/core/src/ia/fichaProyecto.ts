import type { Sitio } from '../tipos';

/** Ficha del proyecto con lo que WolfCore ya sabe de él: el contexto que más ayuda a una IA. */
export function fichaProyecto(
  s: Pick<Sitio, 'nombre' | 'dominio' | 'tipo' | 'https' | 'php' | 'raizWeb'>,
  idioma: 'es' | 'en',
): string {
  const es = idioma === 'es';
  const l: string[] = [es ? '## El proyecto' : '## The project', ''];
  const punto = (a: string, b: string | null | undefined): void => {
    if (b) l.push(`- ${a}: ${b}`);
  };
  punto(es ? 'Nombre' : 'Name', s.nombre || s.dominio);
  punto(es ? 'Tipo' : 'Type', s.tipo);
  punto(es ? 'Dirección local' : 'Local address', `${s.https ? 'https' : 'http'}://${s.dominio}`);
  punto('PHP', s.php);
  punto(es ? 'Carpeta pública' : 'Public folder', s.raizWeb);
  l.push(
    '',
    es ? '## Qué hace y cómo se trabaja en él' : '## What it does and how to work on it',
    '',
    es
      ? '- Para qué sirve: (escríbalo en una o dos frases)'
      : '- What it is for: (write it in one or two sentences)',
    es ? '- Cómo se prueba: (el comando o los pasos)' : '- How to test it: (command or steps)',
    es
      ? '- Lo que no se debe tocar: (carpetas o archivos)'
      : '- What must not be touched: (folders or files)',
    '',
  );
  return l.join('\n');
}

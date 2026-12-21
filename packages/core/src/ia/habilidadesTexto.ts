/** Límites y lectura de una habilidad, sin nada de Node: los usan el núcleo y la ventana. */
export const MAX_HABILIDADES = 60;
export const MAX_NOMBRE_HABILIDAD = 80;
export const MAX_DESCRIPCION_HABILIDAD = 400;
export const MAX_TEXTO_HABILIDAD = 12_000;
export const MAX_CONTEXTO_IA = 4000;

/** Un `SKILL.md`: cabecera entre `---` (name, description) y las instrucciones; o un texto suelto. */
export function leerSkillMd(crudo: string): { nombre: string; descripcion: string; texto: string } {
  const t = crudo.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(t);
  const cabecera = m?.[1] ?? '';
  const texto = (m?.[2] ?? t).trim();
  const lineas = cabecera.split('\n');
  const campo = (n: string): string => {
    const i = lineas.findIndex((l) => l.toLowerCase().startsWith(`${n}:`));
    if (i < 0) return '';
    let v = lineas[i]!.slice(n.length + 1).trim();
    if (/^[>|][+-]?$/.test(v)) v = '';
    // El valor puede seguir en las líneas con sangría.
    for (let j = i + 1; j < lineas.length && /^\s+\S/.test(lineas[j]!); j++)
      v = `${v} ${lineas[j]!.trim()}`.trim();
    return v.replace(/^(["'])([\s\S]*)\1$/, '$2');
  };
  const titulo = /^#\s+(.+)$/m.exec(texto)?.[1] ?? '';
  return {
    nombre: (campo('name') || titulo).slice(0, MAX_NOMBRE_HABILIDAD).trim(),
    descripcion: campo('description').slice(0, MAX_DESCRIPCION_HABILIDAD).trim(),
    texto,
  };
}

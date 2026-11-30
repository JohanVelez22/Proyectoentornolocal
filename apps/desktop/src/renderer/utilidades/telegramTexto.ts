/**
 * Rellena `{nombre}`, `{usuario}` e `{id}` en UNA sola pasada. Lo que se inserta nunca se vuelve a
 * interpretar: un nombre de Telegram que contenga «{usuario}», «{id}», «$&» o «$'» sale tal cual
 * y no puede maquillar el texto de la confirmación.
 */
export function rellenarIdentidad(
  plantilla: string,
  valores: { nombre: string; usuario: string; id: string },
): string {
  return plantilla.replace(
    /\{(nombre|usuario|id)\}/g,
    (_, k: 'nombre' | 'usuario' | 'id') => valores[k],
  );
}

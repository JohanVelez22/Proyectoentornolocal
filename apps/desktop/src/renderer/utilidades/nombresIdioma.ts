/**
 * Nombre de un idioma en el idioma de la interfaz, con `Intl.DisplayNames` (nada que traducir a
 * mano). Entiende los códigos de Tesseract (`spa`, `eng`…), los de las voces de Piper (`es_ES`,
 * `en_US`) y los de Whisper (`es`, `auto` no: lo pone quien llama).
 */
const DE_TESSERACT: Record<string, string> = {
  spa: 'es',
  eng: 'en',
  fra: 'fr',
  deu: 'de',
  por: 'pt',
  ita: 'it',
};

export function nombreIdioma(codigo: string, interfaz = 'es'): string {
  const bcp = DE_TESSERACT[codigo] ?? codigo.replace('_', '-');
  try {
    const nombre = new Intl.DisplayNames([interfaz], { type: 'language' }).of(bcp);
    if (nombre && nombre !== bcp)
      return nombre.charAt(0).toLocaleUpperCase(interfaz) + nombre.slice(1);
  } catch {
    // código raro: se muestra tal cual
  }
  return codigo;
}

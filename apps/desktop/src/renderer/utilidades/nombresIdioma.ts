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

/**
 * Código de Tesseract del idioma de la interfaz (`es-AR` → `spa`), para recomendar ese paquete
 * cuando aún no hay ninguno (QA 0.2.2, H-15). Sin equivalente, inglés.
 */
export function tesseractDeInterfaz(interfaz: string): string {
  const base = interfaz.toLowerCase().split(/[-_]/)[0];
  return Object.keys(DE_TESSERACT).find((k) => DE_TESSERACT[k] === base) ?? 'eng';
}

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

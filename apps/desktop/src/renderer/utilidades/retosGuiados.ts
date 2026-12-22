import type { LenguajeJuego, NivelRetoJuego, TextoReto } from '@pel/core';

/**
 * Piezas puras de los retos guiados del Área de juego (P7): nombres, a qué pantalla lleva
 * «Instalar», en qué idioma se muestra un enunciado y cómo se parte su texto para pintar el código.
 */
export const NOMBRES_LENGUAJE: Record<LenguajeJuego, string> = {
  php: 'PHP',
  javascript: 'JavaScript',
  python: 'Python',
  sql: 'SQL',
  go: 'Go',
  java: 'Java',
  bash: 'Bash',
  typescript: 'TypeScript',
  ruby: 'Ruby',
  dart: 'Dart',
  rust: 'Rust',
  zig: 'Zig',
  csharp: 'C#',
};

/** Nombre con el que cada lenguaje aparece en el editor libre (JavaScript corre con Node). */
export const NOMBRES_EDITOR: Record<LenguajeJuego, string> = {
  ...NOMBRES_LENGUAJE,
  javascript: 'JavaScript (Node)',
  sql: 'SQL (SQLite)',
  typescript: 'TypeScript (Deno)',
  csharp: 'C# (.NET 10)',
};

/** Archivo que da el resaltado de cada lenguaje en el editor. */
export const ARCHIVO_DE_LENGUAJE: Record<LenguajeJuego, string> = {
  php: 'programa.php',
  javascript: 'programa.js',
  python: 'programa.py',
  sql: 'programa.sql',
  go: 'programa.go',
  java: 'programa.java',
  bash: 'programa.sh',
  typescript: 'programa.ts',
  ruby: 'programa.rb',
  dart: 'programa.dart',
  rust: 'programa.rs',
  zig: 'programa.zig',
  csharp: 'programa.cs',
};

/**
 * Servicio cuya pestaña de Versiones instala lo que el lenguaje necesita. SQL usa el SQLite de
 * Python. Bash no se instala desde la aplicación (viene con Git): null, y la pantalla lo explica.
 */
const SERVICIO_DE_LENGUAJE: Record<LenguajeJuego, string | null> = {
  php: 'php',
  javascript: 'node',
  python: 'python',
  sql: 'python',
  go: 'go',
  java: 'java',
  bash: null,
  typescript: 'deno',
  ruby: 'ruby',
  dart: 'dart',
  rust: 'rust',
  zig: 'zig',
  csharp: 'dotnet',
};

export interface DestinoInstalar {
  name: 'servicios.versiones';
  params: { servicio: string };
}

/** Pantalla exacta donde se instala el lenguaje; null si no se instala desde la aplicación. */
export function destinoInstalar(lenguaje: LenguajeJuego): DestinoInstalar | null {
  const servicio = SERVICIO_DE_LENGUAJE[lenguaje];
  return servicio === null ? null : { name: 'servicios.versiones', params: { servicio } };
}

/** Lo que hay que instalar para usar el lenguaje (SQL → Python). */
export function nombreDeInstalacion(lenguaje: LenguajeJuego): string {
  return lenguaje === 'sql' ? NOMBRES_LENGUAJE.python : NOMBRES_LENGUAJE[lenguaje];
}

/** Texto del reto en el idioma activo: español, o inglés para todos los demás (con una nota). */
export function textoDeReto(t: TextoReto, idioma: string): string {
  return idioma === 'es' ? t.es : t.en;
}

/** ¿Hay que avisar de que el enunciado se muestra en inglés? */
export const enunciadoEnIngles = (idioma: string): boolean => idioma !== 'es' && idioma !== 'en';

export interface TrozoTexto {
  codigo: boolean;
  texto: string;
}

/** Parte un texto por sus comillas invertidas: lo de dentro es código y se pinta como tal. */
export function partirCodigo(texto: string): TrozoTexto[] {
  return texto
    .split('`')
    .map((t, i) => ({ codigo: i % 2 === 1, texto: t }))
    .filter((t) => t.texto !== '');
}

export const claveNivel = (n: NivelRetoJuego): 'n1' | 'n2' | 'n3' => `n${n}`;

/** Borradores de esta sesión: el código de cada reto se conserva al cambiar de reto o de herramienta. */
const borradores = new Map<string, string>();
export const borradorDe = (id: string): string | undefined => borradores.get(id);
export function guardarBorrador(id: string, codigo: string): void {
  borradores.set(id, codigo);
}
export function olvidarBorradores(): void {
  borradores.clear();
}

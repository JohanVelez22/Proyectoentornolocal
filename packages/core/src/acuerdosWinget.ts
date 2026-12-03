/**
 * Instalaciones con winget que aceptan los acuerdos sin preguntar (`--accept-source-agreements` y
 * `--accept-package-agreements`). Los argumentos viven aquí, una sola vez, para que el diálogo de
 * confirmación enseñe EXACTAMENTE el comando que se ejecuta y avise de qué acuerdos de licencia se
 * aceptan (del paquete y del origen winget). Módulo puro: también lo usa la ventana.
 */

/** Lo que el diálogo de confirmación enseña antes de una instalación con winget. */
export interface AcuerdosWinget {
  /** Nombre del paquete para la persona (p. ej. «GitHub CLI»). */
  nombre: string;
  /** Id exacto de winget (p. ej. `GitHub.cli`). */
  id: string;
  /** El comando tal como se ejecuta (sin la ruta absoluta de winget.exe). */
  comando: string;
}

/** Banderas con las que winget acepta, sin preguntar, los acuerdos del origen y del paquete. */
export const BANDERAS_ACUERDOS_WINGET: readonly string[] = [
  '--accept-source-agreements',
  '--accept-package-agreements',
];

/** `winget …` para mostrar: los argumentos con espacios van entre comillas dobles. */
export function textoComandoWinget(args: readonly string[]): string {
  return ['winget', ...args.map((a) => (/[\s"]/.test(a) ? `"${a.replace(/"/g, '\\"')}"` : a))].join(
    ' ',
  );
}

/** GitHub CLI (Proyectos → conectar con GitHub). */
export const ID_WINGET_GH = 'GitHub.cli';
export const ARGS_WINGET_GH: readonly string[] = [
  'install',
  '--id',
  ID_WINGET_GH,
  '-e',
  '--source',
  'winget',
  ...BANDERAS_ACUERDOS_WINGET,
  '--disable-interactivity',
];

/** Redistribuible de Visual C++ 2015+ x64 (reparación del Doctor). */
export const ID_WINGET_VCREDIST = 'Microsoft.VCRedist.2015+.x64';
export const ARGS_WINGET_VCREDIST: readonly string[] = [
  'install',
  '--id',
  ID_WINGET_VCREDIST,
  '--exact',
  '--source',
  'winget',
  '--silent',
  '--disable-interactivity',
  ...BANDERAS_ACUERDOS_WINGET,
];

/** Build Tools de Visual Studio (compilar pgvector). */
export const ID_WINGET_BUILDTOOLS = 'Microsoft.VisualStudio.2022.BuildTools';
export const ARGS_WINGET_BUILDTOOLS: readonly string[] = [
  'install',
  '--id',
  ID_WINGET_BUILDTOOLS,
  '-e',
  ...BANDERAS_ACUERDOS_WINGET,
  '--override',
  '--quiet --wait --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended',
];

export const ACUERDOS_WINGET_GH: AcuerdosWinget = {
  nombre: 'GitHub CLI',
  id: ID_WINGET_GH,
  comando: textoComandoWinget(ARGS_WINGET_GH),
};

export const ACUERDOS_WINGET_VCREDIST: AcuerdosWinget = {
  nombre: 'Microsoft Visual C++ 2015-2022 (x64)',
  id: ID_WINGET_VCREDIST,
  comando: textoComandoWinget(ARGS_WINGET_VCREDIST),
};

export const ACUERDOS_WINGET_BUILDTOOLS: AcuerdosWinget = {
  nombre: 'Visual Studio Build Tools 2022',
  id: ID_WINGET_BUILDTOOLS,
  comando: textoComandoWinget(ARGS_WINGET_BUILDTOOLS),
};

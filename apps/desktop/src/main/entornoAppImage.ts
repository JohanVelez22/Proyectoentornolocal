/**
 * AppImage (Linux): su lanzador añade la carpeta temporal donde se monta a `PATH`,
 * `LD_LIBRARY_PATH` y otras. Si se heredan, los servicios y las terminales que abre la app usarían
 * bibliotecas que desaparecen al cerrarla. La app ya cargó las suyas: aquí se quitan.
 */
const LISTAS = ['PATH', 'LD_LIBRARY_PATH', 'XDG_DATA_DIRS', 'GSETTINGS_SCHEMA_DIR'];

export function limpiarEntornoAppImage(env: NodeJS.ProcessEnv): void {
  const monte = env.APPDIR;
  if (!env.APPIMAGE || !monte || !monte.startsWith('/')) return;
  for (const nombre of LISTAS) {
    const valor = env[nombre];
    if (valor === undefined) continue;
    const queda = valor
      .split(':')
      .filter((p) => p !== '' && p !== monte && !p.startsWith(`${monte}/`));
    if (queda.length) env[nombre] = queda.join(':');
    else delete env[nombre];
  }
}

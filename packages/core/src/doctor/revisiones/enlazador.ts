import type { DepsDoctor, HallazgoInterno } from '../tipos';

/**
 * Rust con el toolchain MSVC necesita el enlazador de Visual Studio Build Tools (las
 * herramientas de C++). Solo se revisa si hay un toolchain de Rust instalado. Si el núcleo sabe
 * instalarlas (winget), la reparación las instala tras la confirmación del usuario (varios GB y
 * permiso de administrador); si no, solo informa con el comando para hacerlo a mano.
 */
export async function revisarEnlazadorMsvc(d: DepsDoctor): Promise<HallazgoInterno[]> {
  if (!d.rustInstalado || !(await d.rustInstalado())) return [];
  if (await d.plataforma.enlazadorMsvc()) return [];
  const instalar = d.instalarBuildTools?.bind(d);
  return [
    {
      id: 'enlazador-msvc:ausente',
      revision: 'enlazador-msvc',
      gravedad: 'info',
      codigo: 'doctor.enlazador_msvc_ausente',
      datos: {},
      evidencia: { codigo: 'enlazador_ausente', datos: {} },
      reparacion: {
        id: 'instalar-build-tools',
        codigo: instalar
          ? 'doctor.reparaciones.instalar_build_tools_auto'
          : 'doctor.reparaciones.instalar_build_tools',
        requiereAdmin: true,
        soloInforma: !instalar,
        comandoManual: d.plataforma.comandoManual({ tipo: 'instalar-build-tools' }),
      },
      ...(instalar
        ? {
            aplicar: async () =>
              (await instalar()).ok
                ? { ok: true }
                : { ok: false, codigo: 'doctor.reparacion_fallida' as const },
          }
        : {}),
    },
  ];
}

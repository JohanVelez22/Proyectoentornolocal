import type { ResultadoLecturaAdmin } from '../discos/tipos';
import type { ResultadoPasosElevados } from './pasosElevadosWin';
import type { AccesoPathSistema, AccesoPathUsuario, ResultadoEscritura } from './tipos';

/** Lo que se bloquea con una carpeta de datos de prueba (`WOLFCORE_DATOS`). */
export const BLOQUEOS_AISLADO = [
  'escribirComoAdmin',
  'quitarSoloLecturaHosts',
  'instalarCertificadoUsuario',
  'quitarCertificadoUsuario',
  'variableUsuario',
  'pathUsuario.escribir',
  'pathSistema.escribir',
  'detenerServicioSistema',
  'quitarReglasFirewall',
  'restaurarReglasFirewall',
  'instalarVcRedist',
  'instalarMsiElevado',
  'wireguardActivar',
  'wireguardDesactivar',
  'wireguardInstalar',
  'instalarWsl',
  'activarWindowsSandbox',
  'abrirCaracteristicasWindows',
  'cambiarEdicionAPro',
  'crearPuntoRestauracion',
  'abrirProteccionSistema',
  'programarReinicio',
  'cancelarReinicio',
  'saludDiscosAdmin',
  'limpiarEntradaRustup',
  'firefoxActivar',
  'finalizarProcesoElevado',
  'optEscribirRegistro',
  'optBorrarRegistro',
  'optAplicarElevado',
  'reiniciarExplorador',
] as const;

/**
 * Plataforma para una carpeta de datos de prueba (D26, `WOLFCORE_DATOS`): lee lo que quiera,
 * pero nunca escribe lo que es del equipo y no de esa carpeta: el archivo `hosts` (y cualquier
 * escritura elevada), el almacén de certificados, las variables y el PATH del usuario, los
 * servicios del sistema ni el registro de rustup. Cada intento devuelve `denegado` con un
 * detalle (o lanza, en el PATH) y se anota con `avisar`.
 */
export function aislarPlataforma<T extends object>(
  p: T,
  avisar: (que: string) => void = () => {},
): T {
  const negado = (que: string) => async (): Promise<ResultadoEscritura> => {
    avisar(que);
    return {
      ok: false,
      motivo: 'denegado',
      detalle: 'carpeta de datos de prueba (WOLFCORE_DATOS)',
      aislado: true,
    };
  };
  const negadoPasos = (que: string) => async (): Promise<ResultadoPasosElevados> => ({
    resultado: await negado(que)(),
    pasos: [],
  });
  const reemplazos: Record<string, unknown> = {
    escribirComoAdmin: negado('escribirComoAdmin'),
    quitarSoloLecturaHosts: negado('quitarSoloLecturaHosts'),
    instalarCertificadoUsuario: negado('instalarCertificadoUsuario'),
    quitarCertificadoUsuario: negado('quitarCertificadoUsuario'),
    variableUsuario: negado('variableUsuario'),
    detenerServicioSistema: negado('detenerServicioSistema'),
    quitarReglasFirewall: negado('quitarReglasFirewall'),
    restaurarReglasFirewall: negado('restaurarReglasFirewall'),
    instalarVcRedist: negado('instalarVcRedist'),
    instalarMsiElevado: negado('instalarMsiElevado'),
    wireguardActivar: negado('wireguardActivar'),
    wireguardDesactivar: negado('wireguardDesactivar'),
    wireguardInstalar: negado('wireguardInstalar'),
    // Optimizar Windows: escribir el registro real, los servicios/energía (UAC) y reiniciar el
    // Explorador cambian el equipo, no la carpeta de prueba. La LECTURA (registro/servicios/energía)
    // sí pasa, para poder ver el estado.
    optEscribirRegistro: negado('optEscribirRegistro'),
    optBorrarRegistro: negado('optBorrarRegistro'),
    optAplicarElevado: negado('optAplicarElevado'),
    reiniciarExplorador: negado('reiniciarExplorador'),
    // Elevarían un UAC real, cambiarían la edición o reiniciarían el equipo: con datos de prueba nunca.
    instalarWsl: negadoPasos('instalarWsl'),
    activarWindowsSandbox: negadoPasos('activarWindowsSandbox'),
    abrirCaracteristicasWindows: async (): Promise<boolean> => {
      avisar('abrirCaracteristicasWindows');
      return false;
    },
    cambiarEdicionAPro: negadoPasos('cambiarEdicionAPro'),
    crearPuntoRestauracion: negado('crearPuntoRestauracion'),
    // Abriría una ventana real de Windows: con datos de prueba nunca.
    abrirProteccionSistema: async (): Promise<boolean> => {
      avisar('abrirProteccionSistema');
      return false;
    },
    programarReinicio: negado('programarReinicio'),
    cancelarReinicio: negado('cancelarReinicio'),
    // Elevaría un UAC real: con datos de prueba nunca se pide.
    saludDiscosAdmin: async (): Promise<ResultadoLecturaAdmin> => {
      avisar('saludDiscosAdmin');
      return {
        ok: false,
        motivo: 'denegado',
        detalle: 'carpeta de datos de prueba (WOLFCORE_DATOS)',
      };
    },
    // Sin perfiles de Firefox a la vista, `ConfianzaCa.firefoxActivar` no toca ningún `user.js`
    // real (son del usuario, no de la carpeta de datos de prueba).
    perfilesFirefox: async (): Promise<[]> => {
      avisar('firefoxActivar');
      return [];
    },
    // Pediría un UAC real para finalizar un proceso: con datos de prueba nunca (P6b).
    finalizarProcesoElevado: async (): Promise<'denegado'> => {
      avisar('finalizarProcesoElevado');
      return 'denegado';
    },
    limpiarEntradaRustup: async (): Promise<'ausente'> => {
      avisar('limpiarEntradaRustup');
      return 'ausente';
    },
  };
  const original = (p as { pathUsuario?: (o?: { respaldo?: string }) => AccesoPathUsuario })
    .pathUsuario;
  if (typeof original === 'function') {
    reemplazos.pathUsuario = (o?: { respaldo?: string }): AccesoPathUsuario => {
      const acceso = original.call(p, o);
      return {
        leer: () => acceso.leer(),
        ...(acceso.valorCrudo ? { valorCrudo: () => acceso.valorCrudo!() } : {}),
        escribir: async () => {
          avisar('pathUsuario.escribir');
          throw new Error(
            'Con una carpeta de datos de prueba (WOLFCORE_DATOS) no se cambia el PATH del usuario.',
          );
        },
      };
    };
  }
  const sistema = (p as { pathSistema?: () => AccesoPathSistema }).pathSistema;
  if (typeof sistema === 'function') {
    reemplazos.pathSistema = (): AccesoPathSistema => {
      const acceso = sistema.call(p);
      return {
        valorCrudo: () => acceso.valorCrudo(),
        ...(acceso.cabe ? { cabe: (v: string, e: string) => acceso.cabe!(v, e) } : {}),
        escribir: async () => {
          avisar('pathSistema.escribir');
          return {
            ok: false,
            motivo: 'denegado',
            detalle: 'carpeta de datos de prueba (WOLFCORE_DATOS)',
          };
        },
      };
    };
  }
  return new Proxy(p, {
    get(objetivo, clave) {
      if (typeof clave === 'string' && clave in reemplazos) {
        // Solo lo que la plataforma de verdad tiene (una parcial de pruebas sigue igual).
        if (clave === 'pathUsuario' || clave === 'pathSistema' || clave in objetivo)
          return reemplazos[clave];
      }
      const v = Reflect.get(objetivo, clave, objetivo) as unknown;
      return typeof v === 'function' ? (v as (...a: unknown[]) => unknown).bind(objetivo) : v;
    },
    has(objetivo, clave) {
      return Reflect.has(objetivo, clave);
    },
  });
}

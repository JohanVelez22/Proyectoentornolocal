import { nombreEjecutable } from '../../plataforma/sistema';
import type { VersionDisponible } from '../catalogo';
import type { FuenteVersiones } from './tipos';

/**
 * Real-ESRGAN ncnn-vulkan (mejora de imágenes con IA, tanda IMG). Solo se ofrece el binario del
 * release OFICIAL del proyecto en GitHub (`xinntao/Real-ESRGAN-ncnn-vulkan`, licencia MIT).
 *
 * HUELLA PENDIENTE. GitHub no publica `digest` para estos activos y el proyecto no trae archivo
 * de sumas. Calcular el SHA-256 descargando el zip sería confiar en la primera descarga, no una
 * huella oficial; por eso la entrada va con `sha256: null`. Con eso `Instalador.instalar` falla
 * con `catalogo.sin_huella` ANTES de descargar nada, y la aplicación nunca pasa
 * `confirmarSinHuella` para este servicio. Para activarlo: poner aquí `sha256` y `huella` cuando
 * el SHA-256 pueda comprobarse contra una fuente oficial (p. ej. un `digest` de GitHub en el
 * release) y actualizar la prueba `realesrgan-catalogo.test.ts`.
 */
export const RELEASE_REALESRGAN =
  'https://github.com/xinntao/Real-ESRGAN-ncnn-vulkan/releases/download/';

const VERSION = '0.2.0';

export const fuenteRealesrgan: FuenteVersiones = {
  servicio: 'realesrgan',
  hostsIndice: [],
  async listar(ctx) {
    if (ctx.idCatalogo !== 'win-x64') return [];
    const v: VersionDisponible = {
      servicio: 'realesrgan',
      version: VERSION,
      rama: '0.2',
      url: `${RELEASE_REALESRGAN}v${VERSION}/realesrgan-ncnn-vulkan-v${VERSION}-windows.zip`,
      sha256: null,
      huella: null,
      formato: 'zip',
      ejecutable: nombreEjecutable('realesrgan-ncnn-vulkan'),
      soporte: 'actual',
      finSoporte: null,
      origen: 'fija',
    };
    return [v];
  },
};

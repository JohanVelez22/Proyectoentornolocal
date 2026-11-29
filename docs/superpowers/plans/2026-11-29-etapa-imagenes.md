# Tanda de imágenes (IMG): redimensionar, vectorizar y mejorar con IA

Ideas 31, 32 y 16 de la Etapa F (`2026-11-28-etapa-f-borrador.md`), más el saneamiento de valores de atributo del SVG del diagrama (revisión opus de F5). Todo en `feat/etapa-c`, solo Windows, sin push.

**Objetivo:** ampliar la herramienta Imágenes sin romper su regla de oro: la imagen es una entrada no confiable, se mira la cabecera antes de decodificar y nada se sobrescribe.

**Arquitectura:** el renderer decodifica con Chromium (`imagenCanvas.ts`); el proceso principal elige rutas, valida y escribe. La mejora con IA es la única pieza que lanza un proceso: vive en el núcleo (`herramientas/mejoraIa.ts`), nunca en el renderer.

## Decisiones y librerías (probadas antes que código propio)

| Pieza | Elegida | Licencia | Versión | Justificación |
| --- | --- | --- | --- | --- |
| Lanczos | `pica` | MIT | 10.0.3 (2026-08-15) | Mantenida (10.x de 2026), Lanczos3 con ventana de 3 lóbulos. Se usa solo el modo `js` (sin workers ni WASM: la CSP no admite `wasm-unsafe-eval`). |
| Vectorizar | `imagetracerjs` | Unlicense | 1.2.6 (2020-05-18) | La pide la tarea; sin dependencias, JS puro. Reconocido: su mantenimiento está parado desde 2022. Mitigación: solo se usa su trazado (`imagedataToTracedata`); el SVG lo arma código propio con colores `#rrggbb` y pasa por lista permitida. |
| Mejora IA | binario oficial `realesrgan-ncnn-vulkan` | BSD-3 / MIT | v0.2.0 (GitHub `xinntao/Real-ESRGAN-ncnn-vulkan`) | Descarga opcional; ver huella más abajo. |

## Tareas

1. **IMG-1 SVG con lista permitida por atributo (opus).** `herramientas/svgSeguro.ts` en el núcleo: etiquetas permitidas y, por atributo, un validador de valor (`fill`/`stroke` `^#[0-9a-fA-F]{3,8}$|^none$`, `xmlns` exacto, números en coordenadas, `d` solo comandos y números, ningún valor con `(`, `&`, `url`, `javascript:` ni `data:`). `diagramaExportar.ts` pasa a usarlo. Pruebas rojas primero.
2. **IMG-2 Redimensionar, núcleo.** `herramientas/redimensionar.ts`: cálculo del tamaño por píxeles, porcentaje o DPI (conservando proporción), topes de salida, nombre con sufijo junto al original y `guardarImagenJunto` (nunca pisa; si el nombre existe usa `(1)`). Error `herramientas.redimension_salida`.
3. **IMG-3 Redimensionar, interfaz.** `pica` en el renderer (`imagenLote.ts`), canal `herramientas.guardarImagenJunto`, selección múltiple con `sistema.elegirArchivos`, progreso por lote. i18n 16 idiomas.
4. **IMG-4 Vectorizar.** Dependencia, `trazarSvg` en el renderer (reducción a 1200 px de lado, tope de colores), canal `herramientas.guardarSvg` que valida con `svgSeguro` en el proceso principal. i18n.
5. **IMG-5 Catálogo de Real-ESRGAN (opus).** `catalogo/fuentes/realesrgan.ts` con URL del release oficial y huella obligatoria. La instalación pasa por el `Instalador` genérico (SHA-256 antes de extraer, host permitido, `confirmarSinHuella` nunca se pasa).
6. **IMG-6 Ejecución de Real-ESRGAN (opus).** `herramientas/mejoraIa.ts`: detección de Vulkan y VRAM, tamaño de tile, argumentos fijos, ruta absoluta, carpeta temporal propia, tope de tiempo, cancelación (mata solo ese PID) y respaldo clásico con aviso honesto. Doble de proceso en pruebas.
7. **IMG-7 Estimación de tiempo.** `estimarTiempo`: medición sobre una muestra (~1000 px el método clásico; muestra pequeña para la IA, porque ×4 de 1000 px en CPU tarda minutos), escalada por megapíxeles de salida y por factor.
8. **IMG-8 Interfaz de la mejora IA.** Estado, instalación (muestra el error del catálogo mientras no haya huella), factor ×2/×4, modo Foto/Dibujo, estimación, cancelar, antes y después. i18n.
9. **IMG-9 Capturas** (es/de, claro/oscuro, 1024/1280) y verificación completa.

## Topes de entrada (antes de decodificar)

Se mantienen los de `LIMITES_IMAGEN` (30 MB, 12 000 px de lado, 64 Mpx), más estrictos que los 100 MB / 50 Mpx sugeridos porque 64 Mpx decodificados ocupan 256 MB. Para la mejora IA, el resultado también debe caber en 64 Mpx: ×4 admite 4 Mpx de entrada y ×2, 16 Mpx. Error propio del catálogo en 16 idiomas.

## Huella de Real-ESRGAN

GitHub no publica digest para estos activos ni hay archivo de sumas oficial. Calcular la huella descargando el zip sería confiar en la primera descarga, no una huella oficial. La entrada queda con `sha256: null`: `Instalador.instalar` falla con `catalogo.sin_huella` antes de descargar. Se rellena cuando se pueda comprobar contra una fuente oficial.

## Pruebas

Dobles para `fetch`, `spawn` y el reloj. Ninguna prueba descarga ni ejecuta el binario real ni toca imágenes del usuario (PNG sintéticos en carpetas temporales).

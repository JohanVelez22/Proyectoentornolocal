# Vídeos de la guía

Esta carpeta es donde van los vídeos cortos de la guía de uso. **Los graba la persona que mantiene la guía**: WolfCore Dev no graba, genera ni incluye capturas del escritorio ni de la aplicación por su cuenta. Mientras no haya vídeos, la guía sigue igual y el reproductor muestra un texto si se le pide uno que no existe.

## Reglas

- **Formato:** solo `.webm` (VP8/VP9 con o sin audio). El nombre usa minúsculas, cifras y guiones: `primeros-pasos.webm`.
- **Peso:** cada archivo, **2 MiB** como máximo; todos juntos, **8 MiB**. Una prueba (`apps/desktop/test/videos-guia.test.ts`) lo comprueba, para que el instalador no crezca. Un vídeo más largo se parte en varios cortos o se deja fuera.
- **Local:** no hay streaming ni descargas. Los vídeos viajan dentro de la aplicación y se reproducen sin conexión.
- **Privacidad:** antes de subir un vídeo, revíselo cuadro a cuadro: nada de claves, tokens, rutas personales, correos ni datos de clientes. El repositorio es público.

## Cómo se usa en la guía

En un archivo de `docs/contenido/` (por ejemplo la guía de túneles), una línea propia con la marca:

```
[[video:primeros-pasos.webm]]
```

La marca solo se reconoce en una línea sola, fuera de los bloques de código, con un nombre válido. Si el archivo no está en esta carpeta, la guía muestra «Este vídeo no está disponible en esta versión.».

## Cómo se graba (sugerencia)

Grabe a 1280 × 720 y 15 fps, sin cursor parpadeante, y reduzca con `ffmpeg -i entrada.mp4 -c:v libvpx-vp9 -b:v 0 -crf 40 -an salida.webm` hasta que pese menos de 2 MiB.

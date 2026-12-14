# Notas de versión

WolfCore Dev sigue [SemVer](https://semver.org/lang/es/): `MAYOR.MENOR.PARCHE`. Mientras la versión mayor sea 0, un cambio de `MENOR` puede traer novedades grandes y uno de `PARCHE` solo correcciones. Cada versión publicada lleva aquí su sección `## [x.y.z] - AAAA-MM-DD`; esa sección es la que se muestra en **Ajustes › Acerca de** y la que va como notas de la release (ver `scripts/publicar-release.mjs`).

Para preparar una versión nueva: suba el número en los tres `package.json` (raíz, `apps/desktop` y `packages/core`), agregue su sección arriba de esta lista y corra las pruebas (`versionado.test.ts` exige que coincidan).

## [0.2.4] - 2026-12-14

### Novedades

- Crear un proyecto en un equipo limpio: dice qué falta (PHP, Composer, la base de datos) y lo instala en orden con «Instalar lo que falta»; al final, un resumen de lo que quedó listo.
- Los dominios pueden usar otra extensión además de .test (.local, .localhost y, con confirmación, otras), con sus avisos y HTTPS preparado dominio a dominio.
- Cada proyecto muestra su base de datos (motor, servidor, tamaño y estado) con acciones para abrirla, respaldarla o crearla; en Bases de datos se ve a qué proyecto pertenece cada base.
- Asistentes paso a paso, que se ponen en verde al completarse, para WSL, Personalizar terminal (Oh My Posh), Contenedores (Podman o Docker, con la primera máquina y un contenedor de prueba) y Windows Sandbox.
- Windows Sandbox se puede activar y abrir desde Herramientas.
- Sistema de diseño común: colores de botón según lo que hacen, avisos acordes a cada tema, menú lateral compacto, tarjetas de herramientas del mismo tamaño, bloques de comando legibles y una espera sin barras negras.
- El menú lateral se pliega sin que los iconos cambien de sitio, con un botón nuevo en el borde y el atajo Ctrl+B.
- Bases de datos ofrece la acción que falta (instalar o encender PHP, Adminer o el motor) en lugar de un «Abrir» gris, y dice con qué gestor se abre cada motor.
- IA local muestra el disco de los modelos con total, libre y ocupado.
- Correo muestra el logotipo de cada proveedor.
- El icono de la bandeja es el mismo lobo de la app, con las líneas del color del estado.

### Correcciones

- Importar de XAMPP, Laragon y otros programas acepta dominios que no terminan en .test y no repite dominios del mismo lote.
- Los proyectos de FlyEnv que no son PHP (Node, Java, Go, Python) ya no se importan como sitio PHP.
- Migrar desde otro equipo con «usar este cambio para los demás» ya no rompe la vista previa.
- Un .env existente se respeta: se usa su base de datos y solo se ajusta la URL si apunta a otro servidor local.
- Editar PDF permite volver a editar un texto añadido; el chat deja subir para leer mientras responde; el diagrama de ramas de Git ya no corta la etiqueta HEAD.
- Limpiar disco responde enseguida y no se queda pensando.
- La tarjeta FTP explica bien el acceso desde la red local y su botón de compartir no se corta.

### Seguridad

- Symfony y otros proyectos con public/index.php se sirven siempre desde public/, aunque haya un index.php en la raíz: config/, var/ y el código fuente ya no quedan accesibles desde el navegador.

## [0.2.3] - 2026-12-10

### Novedades

- Hermes Agent aparece con su retrato oficial en IA › Agentes.
- El buscador de Herramientas y Ctrl+K encuentran las tareas por palabras clave (por ejemplo «unir pdf», «firmar», «grabar pantalla», «md5»).
- Fortaleza de contraseña explica por qué una clave es débil, cómo mejorarla y cuánto tardaría en adivinarse.
- El Analizador de URL muestra el dominio real y avisa cuando un enlace imita a una marca conocida.
- Versiones avisa en ámbar de las series a punto de quedarse sin soporte.

### Correcciones

- Editar PDF deja escribir al crear un texto o una nota con un clic.
- La vista previa de Grabar se trae al frente y avisa si el video no carga.
- Soltar un archivo dentro de una herramienta ya no le saca de ella.
- Voz a texto muestra un indicador mientras carga, sin saltos.
- Lista ↔ comas pone comillas en listas mixtas y explica la opción de escapar comillas.
- Servicios sin nada instalado muestra un solo mensaje claro; los botones desactivados dicen por qué.
- Tarjetas de Complementos simétricas, cajones con el ancho de su contenido, el botón ✕ en su idioma y Ctrl+K que respeta lo que está escribiendo.
- El lobo de la esquina se vuelve casi transparente sobre el texto.
- Agenda, Markdown (casillas de tareas), Comparar, Cliente HTTP, Cripto, OCR y Descomprimir: varios detalles de claridad y coherencia.

## [0.2.2] - 2026-12-10

### Correcciones

- La actualización desde la app se instala sin el asistente: la app se cierra, Windows puede pedir permiso y se vuelve a abrir sola.
- Limpiar disco ya no se queda pensando: revisa los navegadores una sola vez, muestra el avance por categoría, tiene topes de tiempo y cuenta los archivos que no pudo leer.
- Los botones que detienen servicios, procesos y contenedores se ven en rojo.
- La barra de tareas ya no puede mostrar el átomo de Electron en lugar del lobo.

## [0.2.1] - 2026-12-10

### Correcciones

- Primera versión que llega por la actualización desde la propia app (Ajustes › Actualizaciones).
- Al publicar una versión, la frase de la clave muestra un asterisco por carácter e ignora lo tecleado antes de la pregunta.

## [0.2.0] - 2026-12-10

### Novedades

- Actualización desde la propia app: Ajustes › Actualizaciones busca, descarga y verifica la versión nueva, y la instala con un clic tras un respaldo previo.
- Zen-Pas y el Chat conversan por voz con «Hablar»: transcripción en el equipo y respuesta leída con voces naturales locales o, si usted lo acepta, con la voz de un proveedor.
- IA › Chat como asistente general, con capturas, archivos y bloques de código para copiar o guardar.
- Telegram: pasos de conexión en vivo, notas de voz transcritas en el equipo, respuesta con audio y conversación con aspecto de mensajería.
- IA › Voz con proveedores (Agregar proveedor, como en IA › Nube); IA › Local con pestañas para Ollama y LM Studio.
- Temas: puede elegir cuáles aparecen en la galería («Personalizar lista»).
- Diagrama por sitio en Proyectos, «Volver al diagrama» desde el esquema de bases de datos y phpMyAdmin con inicio de sesión por proyecto.
- Lectura más cómoda: guías con estilo de artículo y letra que crece con la ventana, pestañas y secciones plegables homogéneas, barras de progreso también al desinstalar.
- Icono del lobo en la barra de tareas y en la bandeja (en líneas, con el color del estado); iconos de marca de todos los agentes.

### Seguridad

- La voz de un proveedor exige un aviso aceptado para ese proveedor y nunca envía rutas ni claves; las respuestas basadas en documentos se leen con la voz local.
- Las notas de voz de Telegram nunca salen a la nube sin su permiso propio, y el PIN no se acepta por voz.
- Las actualizaciones solo se instalan si su firma Ed25519 coincide con la clave pública que lleva la app.

## [0.1.0] - 2026-11-30

### Novedades

- Entorno local completo en Windows: Nginx, varias versiones de PHP, sitios `.test` con HTTPS propio, túneles de Cloudflare y archivo hosts con bloque propio.
- Bases de datos (MySQL, MariaDB, PostgreSQL con pgvector, Redis y MongoDB), respaldos, restauración y Adminer.
- Proyectos con receta de preparación, procesos y tareas, Git, variables `.env` y plantillas.
- Herramientas locales: conversor de documentos, editor de código, diferencias de carpetas, búsqueda, captura de pantalla, imagen a texto (OCR) y voz a texto con motores opcionales, cliente HTTP, Oh My Posh guiado y más.
- IA local con Ollama y proveedores en la nube con claves guardadas cifradas; asistente que nunca ejecuta nada reservado sin su confirmación.
- Doctor de problemas, salud de discos, medidor de red y avisos.
- 16 idiomas completos.
- Ayuda con el manual dentro de la app, y esta pantalla de **Acerca de** con créditos y licencias de terceros.

### Seguridad

- Todo lo que se descarga (servicios, motores opcionales, fuentes) se verifica con una huella SHA-256 oficial; si no hay huella oficial, no se descarga.
- Las actualizaciones de la app se firman con Ed25519: sin clave de publicación el actualizador está desactivado, y una firma alterada o una descarga cortada se rechazan.
- Ningún secreto va en los registros ni en lo que ve el asistente.

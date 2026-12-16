# Manual de usuario de WolfCore Dev

## Para qué sirve

Este manual explica cómo instalar, configurar y usar **WolfCore Dev**, el entorno de desarrollo local para Windows que reúne servidores web (Nginx, PHP), bases de datos, correo de prueba, túneles públicos, herramientas diarias, agentes de IA y la terminal `wolf` en una sola aplicación.

**¿Es su primera vez?** Empiece por [17 · Guía para principiantes](17-guia-para-principiantes.md): en pocos minutos tendrá su primer sitio abierto. Si algo no funciona como dice este manual, puede avisarnos con **Reportar un problema** (arriba, en esta pantalla).

## Índice de capítulos

| Capítulo | Contenido principal |
| --- | --- |
| [01 · Primeros pasos](01-primeros-pasos.md) | Requisitos, instalación (con el aviso de SmartScreen y cómo comprobar la huella SHA-256), carpeta de datos, asistente de primeros pasos, perfiles de uso (Novato, Intermedio y Experto), barra lateral, barra superior (con la pastilla de estado) y paleta `Ctrl+K`. |
| [02 · Panel e Inicio y Servicios](02-panel-y-servicios.md) | «Prepare su entorno» y mosaicos de Inicio, avisos del equipo, rendimiento en vivo (con la tarjeta Servicios y procesos), grupos de arranque, encender/apagar servicios, complementos, lenguajes y herramientas, «Sin instalar», motores externos y ajustes de PHP (`php.ini` y extensiones). |
| [03 · Versiones e instancias](03-versiones.md) | Catálogo en vivo, huellas y firmas PGP, instancias paralelas, actualizar con respaldo, limpieza de versiones sin uso y respaldos de actualización. |
| [04 · Proyectos y sitios](04-proyectos-y-sitios.md) | Nuevo proyecto, agregar carpeta o clonar desde GitHub, recetas por tipo (Laravel, FastAPI, Node, Rails, Spring Boot, ASP.NET Core…) y `wolfcore.yml`, importar desde otras herramientas de entorno local, diagrama de servicios por proyecto, plantillas, HTTPS, Xdebug, vhost de Nginx y FTP. |
| [05 · Bases de datos](05-bases-de-datos.md) | MySQL, MariaDB, PostgreSQL (con pgvector), Redis y MongoDB; crear, respaldar, restaurar, importar, instantáneas, ver esquema, consultas lentas y Adminer/phpMyAdmin. |
| [06 · Entorno y archivos `.env`](06-entorno-env.md) | Gestor visual de `.env`, secretos enmascarados, comparar con `.env.example`, bloques rápidos, usuario propio de base de datos y copias anteriores. |
| [07 · Túneles y compartir](07-tuneles-y-compartir.md) | Cloudflare rápido y con nombre, ngrok, Expose, Tailscale (Serve y Funnel), acceso en red local con QR, instalación de la CA en el móvil y compartir una carpeta o un archivo suelto. |
| [08 · Correo de prueba](08-correo-de-prueba.md) | Captadores locales (Mailpit, smtp4dev, Inbucket, Papercut SMTP) y proveedores SMTP remotos con prueba de envío. |
| [09 · Procesos y tareas programadas](09-procesos-y-tareas.md) | Procesos supervisados por proyecto (`npm run dev`, `queue:work`, `uvicorn`, Reverb) y tareas cron programadas con historial. |
| [10 · Herramientas](10-herramientas.md) | Las 26 tarjetas de las 5 secciones (Código, Red, Seguridad, Archivos y medios y Sistema): Editor de código, buscador, comparador, Cliente HTTP, WebSocket, compartir carpeta o archivo, guías de HTTP, túneles y Git (con laboratorio), contraseñas, cripto, imágenes, ZIP/PDF, conversor de documentos, uso del disco, captura y grabación de pantalla y limpieza de disco. |
| [11 · Agentes e IA](11-agentes-ia.md) | IA local con Ollama, proveedores en la nube, registro de agentes de IA con el servidor MCP y sugerencias de commit. |
| [12 · CLI `wolf`](12-cli-wolf.md) | Activar el comando `wolf` en el PATH, órdenes disponibles (`status`, `link`, `park`, `use`, `secure`, `share`, `open`, `logs`, `doctor`, `start`, `stop`), `--json` y confirmaciones. |
| [13 · Perfiles y ajustes](13-perfiles-y-ajustes.md) | Apariencia e idioma (16 idiomas), perfil de uso, avisos, puertos web, HTTPS, editor y terminal predeterminados, liberar memoria (Liviano, Moderado y Profundo), copias de seguridad (carpeta sincronizada o S3, cifradas y programadas), respaldos, perfiles `.wolfperfil` y actualizaciones. |
| [14 · Doctor, Depuración y problemas](14-doctor-y-problemas.md) | Diagnóstico automático con Doctor, reparaciones guiadas, revisión del cortafuegos y eliminación de reglas peligrosas, confianza de la CA en Node/Python/Firefox, Depuración (`dump()`/`dd()`/errores), Registros en vivo y cómo reportar un problema (los reportes son públicos). |
| [15 · Seguridad](15-seguridad.md) | Modelo de seguridad local, almacenamiento cifrado de secretos, confianza en repositorios, sitios con datos reales, verificación de descargas y reglas de red. |
| [16 · Glosario](16-glosario.md) | Definiciones breves y claras de los términos que aparecen en WolfCore Dev. |
| [17 · Guía para principiantes](17-guia-para-principiantes.md) | Instalar (SmartScreen y huella SHA-256), elegir el perfil (Novato, Intermedio o Experto), preparar el entorno, crear el primer proyecto con «Instalar lo que falta», abrir su sitio `.test`, Servicios y «Sin instalar», Zen-Pas, Control remoto y cómo reportar un problema. |
| [Notas de la versión de la Etapa D](notas-version-etapa-d.md) | Qué hay de nuevo, mejoras de seguridad y correcciones, escrito para usuarios. |

## Paso a paso para empezar hoy

Si es su primera vez, la forma más corta es [17 · Guía para principiantes](17-guia-para-principiantes.md). El recorrido completo es este:

1. Lea [01 · Primeros pasos](01-primeros-pasos.md) para abrir la aplicación y entender la barra lateral.
2. Deje que el **Asistente de primeros pasos** instale **Nginx**, **PHP** y el motor de base de datos que necesite. Si lo cerró, ábralo con **Preparar mi entorno** en **Inicio**, o instale cada cosa desde **Sin instalar** en **Servicios** (ver [02 · Panel e Inicio y Servicios](02-panel-y-servicios.md) y [03 · Versiones e instancias](03-versiones.md)).
3. Pase a [04 · Proyectos y sitios](04-proyectos-y-sitios.md) para crear su primer sitio `.test` con HTTPS.
4. Consulte [14 · Doctor, Depuración y problemas](14-doctor-y-problemas.md) si algún puerto o certificado presenta un aviso.

## Ejemplo

Si quiere levantar un proyecto Laravel desde cero y verlo en `https://mi-tienda.test`:

1. En **Proyectos**, pulse **Crear proyecto nuevo**, elija **Laravel** y escriba `mi-tienda`.
2. En **Resumen**, la lista **Lo que necesita este proyecto** dice qué falta (por ejemplo PHP o Composer). Pulse **Instalar lo que falta**.
3. Pulse **Crear proyecto** y espere a que terminen los pasos.
4. Al terminar, pulse **Ver el sitio**.

## Si algo falla

- **No encuentra una pantalla mencionada en el manual:** pulse `Ctrl+K` para abrir la **Paleta de comandos** y escriba su nombre. El menú depende de su perfil de uso: **Túneles**, **Control remoto**, **Depuración** y **Registros** se ven desde **Intermedio**, y **Contenedores** en **Experto**. Puede cambiarlo en **Ajustes → Perfil de uso**.
- **Un servicio no arranca al principio:** abra **Doctor** en la barra lateral y pulse **Revisar ahora** para detectar puertos ocupados o dependencias faltantes. Si el fallo parece de WolfCore Dev, use **Reportar un problema** (ver [14 · Doctor, Depuración y problemas](14-doctor-y-problemas.md)).
- **Convive con otras herramientas de entorno local:** revise la sección de puertos en [02 · Panel e Inicio y Servicios](02-panel-y-servicios.md) y la importación en [04 · Proyectos y sitios](04-proyectos-y-sitios.md).

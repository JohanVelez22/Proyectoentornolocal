# 02 · Panel e Inicio y Servicios

## Para qué sirve

La pantalla **Inicio** ofrece una vista rápida del estado de todo el entorno (servicios, sitios, túneles, archivo `hosts`, correo, IA, rendimiento y grupos de arranque). La pantalla **Servicios** permite instalar, encender, apagar y configurar el servidor web, PHP, las bases de datos y herramientas clave como Composer, Adminer y phpMyAdmin.

## Paso a paso

### 1. Leer el panel de Inicio

Al entrar en **Inicio** verá, de arriba hacia abajo:

1. El botón **Crear proyecto nuevo** para crear un proyecto desde cero sin cambiar de pantalla.
2. Mientras no tenga proyectos, el bloque **¿Primera vez? Prepare su entorno en unos minutos.**: muestra cuántos de sus cuatro pasos están listos (**Servidor web**, **Tecnología**, **HTTPS** y **Primer sitio**), el botón **Preparar mi entorno**, que abre el asistente de primeros pasos donde lo dejó, y el enlace **Abrir la guía para principiantes**. Desaparece al crear su primer proyecto.
3. **Seis mosaicos de estado** (los que tienen destino se pueden pulsar para ir directo a su pantalla):
   - **Servicios encendidos:** cuántos están encendidos sobre el total de servicios propios, o **Ningún servicio instalado** con el acceso **Instalar uno** si aún no instaló ninguno (los motores que administra otro programa no cuentan; ver el apartado 3). Es la misma cuenta que muestra la **pastilla de estado** de la barra superior.
   - **Proyectos:** cantidad de proyectos registrados.
   - **Túneles activos:** cantidad de túneles abiertos en ese momento.
   - **Hosts pendientes:** muestra **Todo en orden** o **Requiere atención** si faltan dominios por aplicar en el archivo `hosts`.
   - **Correos sin leer:** cantidad de correos sin leer en Mailpit; si no está instalado o está apagado, el mosaico lo dice (**Mailpit sin instalar**, **Mailpit apagado**).
   - **Modelos de IA:** cantidad de modelos locales disponibles en Ollama; con la misma lógica (**Ollama sin instalar**, **Ollama apagado**).
4. La línea de **copias de seguridad** (por ejemplo **Copias de seguridad sin configurar**), que lleva a **Ajustes → Copias de seguridad**.
5. **Avisos de hosts:** si algún dominio `.test` falta en el archivo `hosts` (**Hay dominios sin registrar en el archivo hosts**, con el botón **Corregir**) o aparece duplicado fuera del bloque de WolfCore Dev, se muestra una alerta aparte.
6. **Avisos del equipo (N):** una sola tarjeta que agrupa todos los avisos del panel en lugar de una pila de banners (por ejemplo, un `php-cgi` de otro programa o un fallo al leer las métricas). Si alguno impide trabajar, como el puerto de un servicio ocupado por otro programa, la tarjeta pasa a rojo y se titula **Problemas detectados (N)**. Plegada muestra los primeros; pulse **Ver los N** para desplegarla y **Ver menos** para plegarla. Cada fila puede ofrecer **Ver puertos** y, en el menú **Más acciones**, **Finalizar proceso** (pide confirmación en **¿Finalizar este proceso?**).
7. **Rendimiento** (**Últimos 5 minutos**; se actualiza solo mientras la ventana está visible). Contiene:
   - Cuatro tarjetas: **CPU**, **Memoria**, **Red** (con **Bajada** y **Subida**) y **Disco** (con **Lectura** y **Escritura**). Si la memoria del equipo está muy alta, la tarjeta de memoria muestra la insignia **Memoria alta** (en vez de un banner).
   - El espacio libre se consulta en el botón **Liberar espacio en disco** de la barra superior: muestra la unidad del **Sistema** y la de **Datos de WolfCore** (una sola fila, **Sistema y datos de WolfCore**, si son la misma) con una barra de color. Pasa a ámbar con la etiqueta **Poco espacio libre** (menos del 15 % libre y menos de 30 GB) y a rojo con **Casi sin espacio** (menos del 5 % libre o menos de 5 GB). Desde ahí puede usar **Limpiar versiones sin uso**, **Limpiar temporales y cachés de WolfCore** y **Ver qué ocupa más**; las dos últimas abren en **Herramientas** la **Limpieza de disco** y el **Uso del disco** (ver [10 · Herramientas](10-herramientas.md)).
   - La tarjeta **Servicios y procesos**: arriba, lo que está en marcha con su **CPU**, **RAM**, **PID** y **Puerto** (con los botones **Detener** y **Ver registros** en cada fila); debajo, en **Resto de servicios**, los servicios apagados, externos o sin proceso propio con su estado. Su enlace **Ver servicios** lleva a la pantalla **Servicios**. Reúne en una sola tarjeta los servicios y los procesos de proyecto.
8. **Grupos de arranque:** conjuntos personalizados de servicios, instancias y procesos que puede encender o apagar con un clic.
9. La tarjeta **Túneles activos**: lista rápida de los enlaces abiertos con botones **Abrir** y **Copiar**.

### 2. crear y usar un grupo de arranque

Los grupos de arranque le evitan encender 3 o 4 servicios uno por uno cada mañana:

1. En **Inicio**, dentro de la tarjeta **Grupos de arranque**, pulse **Nuevo grupo**.
2. Escriba un nombre descriptivo (por ejemplo, `Tienda Laravel`).
3. Marque los servicios, instancias de bases de datos y procesos de proyecto que quiere agrupar.
4. Guarde el grupo.
5. Desde entonces, puede encenderlo o apagarlo con su botón en **Inicio**, desde el menú de la bandeja, desde la **Paleta de comandos** (`Ctrl+K`) o con `wolf start <workspace>`.

### 3. Encender y apagar servicios

1. Abra **Servicios** en la barra lateral (pestaña **Servicios**). El buscador de arriba filtra servicios y lenguajes al escribir; **Sin instalar** tiene el suyo.
2. En la parte superior hay dos botones globales, que solo aparecen cuando pueden hacer algo (si no hay nada que encender verá **Nada pendiente de encender**):
   - **Iniciar todo:** enciende en orden las versiones de PHP en uso, Nginx, las instancias de base de datos predeterminadas o usadas por proyectos (esperando a que respondan) y los procesos con inicio automático. **Nunca abre túneles públicos.**
   - **Detener todo:** apaga todos los servicios administrados y cierra los túneles activos.
3. Debajo, la pantalla se divide en secciones:
   - **Servicios:** lo que queda en marcha (servidor web, PHP, bases de datos, correo, IA…), con la cuenta **En marcha: n de total**. Cada tarjeta tiene su botón **Encender** o **Apagar**.
   - **Complementos:** el servidor **FTP** y los administradores de bases de datos **Adminer** y **phpMyAdmin**. En la tarjeta de **phpMyAdmin**, **Abrir phpMyAdmin** pide elegir un proyecto con base MySQL o MariaDB y entra ya autenticado.
   - **Detectados en su equipo:** motores que corren fuera de WolfCore Dev (por ejemplo, un MySQL o un Nginx de otro programa). No se mezclan con los suyos: llevan la nota *Los gestiona otro programa; WolfCore Dev solo los muestra* y el estado **Externo** (*Administrado fuera de WolfCore Dev*), no cuentan en **Servicios encendidos** ni los afecta **Iniciar todo**.
   - **Lenguajes y herramientas:** Node.js, Python, Composer, Go y similares. No se encienden ni se apagan: quedan listos al instalarlos.
   - **Sin instalar** (pestaña propia, entre **Servicios** y **Versiones**): lo que puede añadir cuando lo necesite, agrupado (**Web y PHP**, **Bases de datos**, **Correo, IA y túneles** y **Lenguajes y herramientas**), cada cosa con una línea de para qué sirve. **Instalar** le lleva a elegir la versión. Lo ya instalado no se repite: para otra versión use **Ir a Versiones**.
4. Si todavía no instaló ni el servidor web ni PHP, arriba aparece el aviso **Aún no instaló el servidor web ni PHP.** con el botón **Instalar Nginx y PHP**.

#### Meilisearch (búsqueda para Laravel Scout y similares)

1. Instálelo desde **Sin instalar** o desde **Versiones**: el binario oficial de GitHub (`meilisearch/meilisearch`) solo se instala si coincide con la huella SHA-256 que GitHub publica para ese archivo y que el catálogo de WolfCore Dev lleva fijada.
2. Escucha solo en `127.0.0.1`, en su propio puerto (7700 o el siguiente libre), con los datos en la carpeta de datos de WolfCore Dev, sin estadísticas de uso (`--no-analytics`) y en modo de desarrollo.
3. La **master key** se genera en su equipo la primera vez (48 caracteres aleatorios) y se guarda junto a las demás credenciales de los servicios, en un archivo que solo puede leer su usuario. Nunca va en `config.json`, en la línea de órdenes ni en los registros: el proceso la recibe por la variable `MEILI_MASTER_KEY`. Sin una clave suficiente, WolfCore Dev no lo arranca.
4. En el menú **⋯** de la tarjeta:
   - **Datos de conexión** muestra el host y el puerto; la clave aparece enmascarada y solo se ve al pulsar **Mostrar**. **Copiar** la pide en ese momento y la deja en el portapapeles sin mostrarla. **Copiar .env** copia `MEILISEARCH_HOST` y `MEILISEARCH_KEY`.
   - **Abrir panel web** (con el servicio encendido) abre en su navegador el panel local `http://127.0.0.1:<puerto>/`. El panel le pide una clave: pegue la master key. Antes de abrirlo, WolfCore Dev le recuerda que el panel guarda esa clave en el navegador: úselo en una ventana privada o borre los datos del sitio al terminar, y no lo use en un navegador compartido.
5. Para escribir las variables en el `.env` de un proyecto, use **Agregar un bloque de variables → Meilisearch (con su clave)** en el editor de `.env` del proyecto (ver *Entorno .env*): verá la vista previa antes de guardar.
6. **Iniciar todo** y **Detener todo** incluyen a Meilisearch si tiene activado el inicio automático.

> Un servicio solo se marca como **Encendido** cuando su proceso está vivo **y** su puerto responde. Si un servicio se cae de forma inesperada, el supervisor lo reinicia con espera creciente y envía un aviso a la campana.

### 4. Configurar `php.ini` y extensiones (pestaña PHP)

Dentro de **Servicios**, abra la pestaña **PHP** (también accesible desde `Ctrl+K` escribiendo `PHP`):

1. Seleccione la **Versión de PHP** que desea editar en el desplegable superior.
2. En la pestaña **php.ini**:
   - Puede ajustar **Valores rápidos** (`memory_limit`, `upload_max_filesize`, `post_max_size`, `max_execution_time`, `display_errors`, `error_reporting`, `date.timezone`, `opcache.enable`) y pulsar **Aplicar al texto**.
   - También puede editar el archivo directamente en el editor inferior (las líneas que empiezan con `;` son comentarios).
   - Pulse **Revisar y guardar** para ver el diff exacto de sus cambios.
   - Pulse **Guardar y aplicar**. WolfCore Dev guarda una copia con fecha en **Copias con fecha**, valida el archivo con `php -v` y reinicia PHP si está encendido. Si la validación falla o PHP no arranca, se restaura automáticamente la versión anterior.
3. En la pestaña **Extensiones**:
   - Use el buscador **Buscar extensión** para encontrar una extensión incluida en `ext/` y active o desactive su interruptor.
   - Para extensiones de terceros del catálogo (como Xdebug), pulse **Instalar**: WolfCore Dev descarga la compilación compatible con esa versión de PHP verificando su huella SHA-256.
4. En la pestaña **Xdebug** hay un interruptor para toda la versión:
   - Al activarlo, WolfCore Dev escribe en el `php.ini` de esa versión un bloque propio (`zend_extension=xdebug`, `xdebug.mode=debug,develop`, `xdebug.start_with_request=trigger`, `xdebug.client_host=127.0.0.1`, `xdebug.client_port=9003`), con la misma prueba, copia con fecha y vuelta atrás que el editor, y reinicia los `php-cgi` de esa versión. Al apagarlo, el bloque se quita.
   - Los modos, el inicio (solo con `XDEBUG_TRIGGER` o siempre) y el puerto se pueden cambiar. Mientras está activo se avisa de que PHP va más lento.
   - **Copiar launch.json de VS Code** deja en el portapapeles una configuración para la extensión PHP Debug que escucha en `127.0.0.1`.
   - **De dónde sale la DLL:** solo de xdebug.org, con la URL fija del catálogo y la huella SHA-256 que xdebug.org publica junto a cada DLL de Windows en su página de descargas. Si su compilación de PHP (TS/NTS, Visual Studio, x64) no tiene una DLL con huella publicada, no se descarga nada y se explica por qué; si copia usted `php_xdebug.dll` en la carpeta `ext` de esa versión, el interruptor funciona igual.
   - Desde la tarjeta de un proyecto PHP, **Ajustes PHP** muestra si Xdebug está activo en su versión y lleva a esta pestaña.

### 5. Contenedores con Podman: la máquina de Podman

En Windows, Podman ejecuta los contenedores dentro de una máquina virtual ligera (WSL 2). Sin ella, Podman está instalado pero no responde. La pantalla **Contenedores** (en **Entorno**, visible con **Mostrar secciones avanzadas** o con `Ctrl+K`) lo detecta (`podman machine list` y `podman machine inspect`) y lo explica:

- **Podman no tiene una máquina:** pulse **Crear y encender la máquina de Podman** y confirme. Se ejecuta `podman machine init --now` con la configuración por omisión de Podman: descarga la imagen oficial de la máquina (alrededor de **1 GB**) y la crea con WSL 2. Si WSL no está instalado, Podman intentará instalarlo y Windows puede pedir permisos de administrador o reiniciar. El avance se ve en vivo y se puede **Cancelar**.
- **La máquina está apagada:** pulse **Encender máquina**.
- **Máquina encendida:** una barra muestra su nombre y recursos (WSL, CPU, memoria y disco) y **Apagar máquina**, que pide confirmación porque detiene todos los contenedores que corren en ella.

WolfCore Dev usa el `podman.exe` de su carpeta de instalación (por ejemplo `%LOCALAPPDATA%\Programs\Podman`), sin consola de por medio y con argumentos fijos; nunca borra una máquina ni cambia su configuración. Si Podman ya responde sin máquina (Linux), no se muestra nada de esto.

## Ejemplo

Quiere subir archivos de hasta 64 MB en su proyecto PHP 8.4 y arrancar cada día solo Nginx, PHP 8.4 y MySQL:

1. Vaya a **Servicios → PHP**, elija **PHP 8.4**.
2. En **Valores rápidos**, cambie `upload_max_filesize` a `64M` y `post_max_size` a `64M`.
3. Pulse **Aplicar al texto**, luego **Revisar y guardar** y confirme con **Guardar y aplicar**.
4. Vaya a **Inicio**, pulse **Nuevo grupo**, nómbrelo `Trabajo PHP`, seleccione **Nginx**, **PHP 8.4** y **MySQL 8.4**, y guarde.

## Si algo falla

- **Ya tenía PostgreSQL, MySQL, Redis o MongoDB instalados:** no los desinstale. La primera vez que se enciende, el de WolfCore Dev pasa solo a un puerto libre y lo avisa. Si el choque aparece más adelante, la tarjeta del servicio ofrece **Usar puerto** con uno libre. Un Ollama o LM Studio propio y encendido se usa tal cual.
- **El navegador no encuentra un dominio `.test`:** si **Inicio** muestra **Hay dominios sin registrar en el archivo hosts**, pulse **Corregir** (Windows pedirá permiso de administrador).
- **Puertos de Nginx y Apache:** en su tarjeta, **Cambiar puertos** permite elegir el puerto HTTP y el HTTPS de Nginx (y el de Apache). Se admiten el 80, el 443 y del 1024 al 65535, siempre en `127.0.0.1`. Mientras escribe, WolfCore Dev comprueba el puerto en el sistema: si lo usa otro programa le dice cuál (nombre y PID) y no lo cierra; si está libre, no avisa de nada. En Linux y macOS los puertos por debajo de 1024 piden permisos de administrador y WolfCore Dev no los pide: propone el 8080 o el 8443. Al guardar se actualizan los sitios (direcciones y HTTPS) y el servicio se reinicia si estaba encendido. PHP no tiene puerto que elegir (el suyo es interno), pero sí **Encender al iniciar** por versión.
- **Un servicio dice que el puerto está ocupado:** la tarjeta y el aviso muestran qué programa usa ese puerto y su PID (por ejemplo, otra herramienta de entorno local o IIS). Cierre ese programa o pulse **Cambiar puerto** (o la sugerencia **Usar puerto 3308**, por ejemplo) para mover el servicio de WolfCore Dev.
- **`php.ini` se rechaza al guardar:** significa que algún valor tiene sintaxis inválida (por ejemplo, `memory_limit = abc`) o una extensión no cargó en la prueba `php -v`. Corrija el valor señalado y vuelva a pulsar **Revisar y guardar**; el archivo anterior no se dañó.
- **Quiere volver a un `php.ini` anterior:** en **Servicios → PHP**, baje hasta **Copias con fecha** y pulse **Restaurar** en la copia deseada.
- **Un servicio de base de datos se encendió con «Iniciar todo» sin que usted lo use:** **Iniciar todo** enciende la instancia predeterminada de cada base instalada. Si no usa ese motor, desinstálelo desde **Servicios → Versiones**.

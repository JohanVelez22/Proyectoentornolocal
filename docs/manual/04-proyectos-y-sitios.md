# 04 · Proyectos y sitios

## Para qué sirve

La pantalla **Proyectos** centraliza todos sus sitios locales `.test`: crear proyectos desde cero, importar o clonar repositorios, vincular instalaciones de otras herramientas de entorno local, ver el diagrama de servicios de cada proyecto, guardar plantillas reutilizables, configurar HTTPS, Xdebug, reglas de Nginx y acceso FTP.

## Paso a paso

### 1. Crear un proyecto desde cero (`Nuevo proyecto`)

1. Abra **Proyectos** en la barra lateral y pulse **Crear proyecto nuevo** (también disponible desde **Inicio** o con `Ctrl+K`).
2. El asistente tiene tres pasos, que se ven arriba: **Tipo**, **Datos** y **Resumen**.
3. En **Tipo**, elija qué quiere crear. Están agrupados en **Frontend** (React, Vue, Svelte, Angular, Astro, Next.js, Nuxt), **Backend** (**Laravel**, **CodeIgniter 4**, **CodeIgniter 3**, **Symfony**, **FastAPI**, **WordPress**, Express, NestJS, Django, Flask, Go, Rust, .NET, Ruby on Rails, **Página PHP** y **Node.js mínimo**), **Estático** (**Sitio estático**) y **Mis plantillas**, si ya guardó alguna. Pulse **Siguiente**.
4. En **Datos:**
   - Escriba el **Nombre del proyecto** (minúsculas, números y guiones, por ejemplo `mi-tienda`; el dominio será `mi-tienda.test`).
   - Elija la **Carpeta padre** con **Elegir carpeta…** (el proyecto se crea en una subcarpeta nueva que debe estar vacía o no existir).
   - Seleccione la **Versión de PHP** o **Versión de Python** instalada. Si no tiene ninguna, el asistente lo dice y le deja seguir: podrá instalarla en el paso siguiente.
   - Si aplica, marque **Crear una base de datos para el proyecto**, elija el **Servidor de la base** (debe estar encendido) y el **Nombre de la base**.
   - Opciones según el tipo: **Starter kit** en Laravel (`Ninguno`, `React`, `Vue`, `Livewire`), **Incluir los paquetes web (webapp)** en Symfony, o **Activar pgvector** en FastAPI con PostgreSQL.
   - Para **WordPress**, revise el aviso sobre su huella SHA-1 y marque la casilla de confirmación antes de continuar.
5. En **Resumen**, verifique tipo, carpeta, dominio, dirección con HTTPS, versión y base de datos. Debajo, **Lo que necesita este proyecto** lista cada pieza (servidor web, lenguaje, Composer, base de datos…) y dice cuáles faltan. Pulse **Instalar lo que falta**: se descargan de su fuente oficial y se verifica su huella antes de instalar, sin salir del asistente. Cuando vea **Todo listo: ya puede crear el proyecto.**, continúe.
6. Pulse **Crear proyecto**. El asistente muestra el avance paso a paso. Si algún paso falla, no se borra nada: podrá pulsar **Reintentar el paso**. Al terminar, use **Abrir en el editor**, **Ver el sitio** o **Ver en Proyectos**.

### 2. Agregar un proyecto existente o clonar desde GitHub

1. En **Proyectos**, pulse **Usar carpeta o repositorio existente**.
2. Elija una de las tres vías:
   - **GitHub:** conecte con GitHub CLI (`gh`) o con un token personal (guardado cifrado con `safeStorage`, nunca en la URL ni en `.git/config`) y elija el repositorio a clonar.
   - **URL de Git:** pegue la URL de un repositorio remoto sin usuario ni contraseña en la URL.
   - **Carpeta:** elija la carpeta del proyecto en su disco, o pulse la opción para **agregar sin receta** con el formulario manual.
3. Si activó una **carpeta vigilada** (por ejemplo `C:\Proyectos`), las subcarpetas nuevas que parezcan proyectos aparecen como sugerencias arriba de la lista para vincularlas con un clic.

Si elige una carpeta, WolfCore Dev reconoce cuál se abre en el navegador (`public`, `web`, `dist`…), aunque haya señalado `public` o la carpeta que envuelve al proyecto. Antes de montar revisa **Lo que necesita este proyecto** y ofrece **Instalar lo que falta**.

La primera vez Windows pide permiso para agregar el dominio. Pulse **No volver a pedirlo** y los siguientes sitios se crean sin ventanas (se cambia en **Ajustes → HTTPS**; solo vale para dominios locales, como `.test`).

### 3. Recetas, confianza en el repositorio y `wolfcore.yml`

Al agregar una carpeta, WolfCore Dev detecta el tipo de proyecto y propone una **receta** de pasos editable. Desde la tarjeta del proyecto, el botón **Preparar…** abre el asistente **Preparar <nombre>**, donde puede revisar lo detectado (**Tipo**, versiones de PHP, Node, Python, Java, .NET, Go, Rust, Bun, Deno, Zig, Kotlin, Dart, Ruby, Maven y Gradle, **Servicios**, **Dominio** y **Puerto local**) y los **Pasos**, y pulsar **Montar proyecto**. El estado de la preparación aparece en la tarjeta (**Sin preparar**, **Preparando…**, **Preparado**, **Un paso falló**, **Preparación cancelada** o **Preparación incompleta**) y puede repetirla con **Reinstalar dependencias** o consultarla con **Ver preparación**.

La receta propuesta depende del tipo detectado:

| Tipo | Qué detecta | Pasos propuestos | Proceso del sitio |
| --- | --- | --- | --- |
| **Laravel** | `composer.json` de Laravel | Instalar dependencias de PHP (Composer), crear el `.env`, generar la clave, crear la base, migrar, enlazar `storage`, instalar y compilar recursos de Node si hay `package.json`, crear el sitio con HTTPS | Ninguno (lo sirve PHP) |
| **CodeIgniter 3 / 4** | Estructura del framework | Composer (si hay), `.env`, crear la base, migrar solo en CodeIgniter 4 (`spark migrate`), crear el sitio | Ninguno |
| **FastAPI** | `requirements.txt` o `pyproject.toml` con FastAPI (también en una subcarpeta) | Crear el entorno virtual `.venv`, instalar con `pip`, `.env`, crear la base, activar pgvector si el código lo usa, crear el sitio | `uvicorn` en `127.0.0.1` |
| **Rails** | `Gemfile` con `rails` y `bin/rails` | **Instalar gemas (bundle install)**, crear el sitio | `rails server` en `127.0.0.1` y en el puerto asignado |
| **Spring Boot** | `pom.xml` (Maven) o `build.gradle(.kts)` (Gradle) con Spring Boot | Solo crear el sitio (no instala ni compila nada antes) | `mvn spring-boot:run` o `gradle bootRun`, solo en `127.0.0.1` |
| **ASP.NET Core** | `.csproj` con el SDK web de .NET | Solo crear el sitio | `dotnet run` en `http://127.0.0.1:<puerto>` |
| **Go** | `go.mod` y un `main.go` con `net/http` (o un framework conocido: Gin, Echo, Fiber, Chi, Gorilla, Beego), en la raíz o en `cmd/<nombre>/` | Solo crear el sitio | `go run .` (o `go run ./cmd/<nombre>`) con `PORT` y `HOST=127.0.0.1` |
| **Rust** | `Cargo.toml` con axum, actix-web, rocket, warp, poem, salvo o tide | **Compilar (cargo build)**, crear el sitio | `cargo run` con `PORT` y `HOST=127.0.0.1` |
| **Bun** | `package.json` con script `start` o `dev` y `bun.lock`, `bun.lockb` o `bunfig.toml` | **Instalar dependencias de Bun (bun install)**, crear el sitio | `bun run start` (o `bun run dev`) con `PORT` y `HOST=127.0.0.1` |
| **Deno** | `deno.json` o `deno.jsonc` con una tarea `start` o `dev` | Solo crear el sitio | `deno task start` (o `deno task dev`) con `PORT` y `HOST=127.0.0.1` |
| **Node (Express o Nest)** | `package.json` con `express` o `@nestjs/core` | `npm ci`, `npm run build` si existe el script, crear el sitio | `npm run start` (o `npm run start:dev` si no hay `start`) |
| **Node (Vite, Next o Nuxt)** | `package.json` con esas dependencias | `npm ci`, `npm run build` si existe, crear el sitio | Ninguno: el servidor de desarrollo se arranca a mano (por ejemplo, agregando un proceso) |
| **WordPress, Symfony, sitio estático o PHP personalizado** | `wp-config-sample.php`, `index.php`, etc. | Composer (si hay) y Node (si hay `package.json`), crear el sitio | Ninguno |

Notas sobre estas recetas:

- En Go, Rust, Bun y Deno el programa debe leer `PORT` y `HOST` (la mayoría de los frameworks lo permiten); WolfCore Dev ejecuta `go`, `cargo`, `bun` y `deno` desde el runtime instalado en Servicios (por ruta completa), y si falta le avisa. Si el servidor escucha en toda la red, WolfCore Dev lo detiene.
- **Cómo leer `PORT` y `HOST` (Go, Rust, Bun y Deno).** Estos lenguajes escuchan en toda la red por omisión (`0.0.0.0`) si no se les indica otra cosa, y WolfCore Dev solo les entrega las variables `PORT` y `HOST=127.0.0.1`: su código debe usarlas. Si no lo hace, la comprobación de puertos (a los 300 ms del arranque y después cada segundo) detiene el proceso y se lo avisa. Ejemplos:
  - Go: `http.ListenAndServe(os.Getenv("HOST")+":"+os.Getenv("PORT"), nil)`.
  - Deno: `Deno.serve({ hostname: Deno.env.get("HOST") ?? "127.0.0.1", port: Number(Deno.env.get("PORT")) }, handler)`.
  - Bun: `Bun.serve({ hostname: process.env.HOST ?? "127.0.0.1", port: Number(process.env.PORT), fetch })`.
  - Rust: lea `HOST` y `PORT` con `std::env::var` y úselos en `bind` (axum, actix-web, rocket y los demás).
- **Qué ejecuta cada receta.** Go, Rust, Bun y Deno ejecutan código del proyecto: `go run` (y sus generadores), `cargo build` y `cargo run` (que corren el `build.rs` y las macros del proyecto), `bun install` y los scripts `start` o `dev` de `package.json`, y las tareas de `deno.json`. Por eso, en un proyecto que viene de otra persona, la receta solo corre cuando usted confía en él con **Confiar en este proyecto**.
- En Rails, Spring Boot y ASP.NET Core el proceso queda como destino del proxy de Nginx y se lanza solo en `127.0.0.1`, en un puerto que WolfCore Dev asigna al sitio. En Express y Nest, WolfCore Dev fuerza además que el servidor escuche solo en `127.0.0.1` aunque su código pida toda la red. Si un proceso de proyecto llega a escuchar en una dirección distinta de `127.0.0.1` o `::1`, WolfCore Dev lo detiene y se lo avisa (*abierto a la red; se detuvo*).
- Los comandos de arranque son plantillas fijas de WolfCore Dev: nada del repositorio se copia en ellos.
- **Ruby, Java y .NET se instalan desde Servicios → Versiones:** el proyecto usa la versión que pide su archivo (`.ruby-version` o `Gemfile` para Ruby, `pom.xml` o `build.gradle` para Java, Maven y Gradle, `*.csproj` o `global.json` para .NET, `go.mod` para Go) o la que elija en la tarjeta. Maven y Gradle necesitan además un JDK de WolfCore Dev. Los avisos de versión faltante aparecen en la tarjeta (**Avisos de versiones**).
- Las gemas de Ruby con extensiones nativas pueden pedir el Devkit (MSYS2), un paso manual explicado en [03 · Versiones e instancias](03-versiones.md).
- **Go, Rust, Bun, Deno, Zig, Kotlin y Dart** no tienen receta propia: WolfCore Dev solo detecta la versión que pide el proyecto y la deja disponible en su terminal y sus procesos; el comando de arranque lo define usted en **Procesos**. En esta versión no hay receta para ellos.

Además:

1. Revise cada paso propuesto antes de ejecutar; puede desactivar los opcionales y reordenarlos con **Subir** y **Bajar**.
2. Marque **Confiar en este proyecto: ejecutar sus pasos de instalación**. Sin esa marca, WolfCore Dev nunca ejecuta comandos, recetas ni procesos del proyecto. En un proyecto que ya está en la lista, el botón **Confiar en este proyecto** de su tarjeta (secciones Git, Pruebas y Tareas programadas) hace lo mismo y pide confirmación.
3. Si el repositorio incluye un archivo `wolfcore.yml` en la raíz (que fija tipo, dominio, versiones de PHP/Node/Python/Ruby/Java/.NET o procesos y tareas) y la receta cambia después de haber confiado, la tarjeta le avisa para **Revisar la receta** antes de volver a correrla.
4. Puede usar **Traer cambios** en el panel Git de la tarjeta para hacer `git fetch` y avance rápido seguro (si hay cambios locales o ramas divergentes, no toca nada y avisa).
5. En proyectos que no son PHP, el **runtime** (Node, Python, Java, .NET, Go, Rust, Bun, Deno, Zig, Kotlin, Dart, Ruby, Maven o Gradle) se elige en la tarjeta del proyecto y se instala desde **Servicios → Versiones**.

### 4. Importar desde otras herramientas

1. En **Proyectos**, pulse **Importar de otro programa**.
2. WolfCore Dev busca instalaciones conocidas de otras herramientas de entorno local en modo de solo lectura: nunca escribe en sus carpetas, nunca detiene, cierra ni reconfigura sus programas (aunque estén abiertos) y no cambia nada hasta que usted confirme.
3. Marque los sitios que quiere vincular. **Ninguna carpeta se mueve, copia ni modifica**: los sitios se vinculan en su ubicación actual y nacen sin la marca de confianza hasta que usted los revise. **Cancelar** cierra el asistente sin importar nada.
4. Si también desea copiar sus bases de datos MySQL/MariaDB, marque **Importar también las bases de datos**, encienda antes el servidor de bases del otro programa, elija el **Servidor de destino** e indique puerto, usuario y clave de origen (la clave solo se usa durante la importación y no se guarda).
5. Revise el resumen en el paso **Confirmar** y pulse **Importar**.

Dónde busca cada programa (un archivo roto, enorme o que no es de texto se descarta y aparece en «cosas que se descartaron»; el resto sigue):

| Programa | Carpeta que se lee | Qué se lee |
| --- | --- | --- |
| Laragon | `C:\laragon` | `usr\laragon.ini`, vhosts de `etc\nginx\sites-enabled` y `etc\apache2\sites-enabled`, carpetas de `www`. |
| XAMPP | `C:\xampp` | `properties.ini`, `apache\conf\extra\httpd-vhosts.conf`, carpetas de `htdocs`. |
| Herd | `%USERPROFILE%\Herd` y `%USERPROFILE%\.config\herd` | `config\valet\config.json` (carpetas de sitios y dominio). |
| WampServer | `C:\wamp64` (o `C:\wamp`) | `wampmanager.conf` (versiones activas de PHP, Apache, MySQL y MariaDB), `bin\apache\apache<versión>\conf\extra\httpd-vhosts.conf`, los alias de `alias\*.conf` (salvo las herramientas de `apps`) y las carpetas de `www` (salvo las de WampServer). |
| Otras herramientas | Su carpeta de datos o de instalación habitual (también la que indique el registro de Windows o su variable de entorno, si la tiene). | Los vhosts de Nginx y Apache que generan (dominio, alias, carpeta y versión de PHP) y sus carpetas de sitios. Una lista de sitios cifrada **no se descifra**: solo se lee si está en texto normal. |
| EnvKit | `C:\ProgramData\envkit` | Los JSON de sitios de su carpeta de datos, los vhosts que genera (sin entrar en `services`, datos ni registros) y el `envkit.json` de cada proyecto (dominio y versión de PHP). |

### 5. Guardar un proyecto como plantilla

1. Abra el menú de acciones (`…`) de la tarjeta del proyecto y elija **Guardar como plantilla…**.
2. Escriba el **Nombre de la plantilla**.
3. Opcionalmente marque **Incluir también los archivos del proyecto** y añada exclusiones extra (una por línea, por ejemplo `uploads`).
4. Siempre se excluyen `.env`, `.env.*`, `vendor`, `node_modules`, `.git`, `.venv`, volcados (`*.sql`, `*.dump`, `*.sqlite`), claves y certificados (`*.pem`, `*.key`, `*.crt`), `wp-config.php`, `wolfcore.yml` y archivos que contengan secretos. La base de datos se guarda **solo como esquema sin filas**.
5. Pulse **Guardar plantilla**. Aparecerá en **Nuevo proyecto → Mis plantillas**.

### 6. Acciones diarias en la tarjeta del proyecto

Cada tarjeta en **Proyectos** ofrece acciones rápidas y paneles desplegables:

- **Abrir el sitio:** abre `http://` o `https://<dominio>.test` en el navegador.
- **Editor / Abrir con…:** abre la carpeta en su editor predeterminado (VS Code, Cursor, Windsurf, PhpStorm, Sublime Text, Zed o Notepad++).
- **Terminal:** abre una terminal en la carpeta del proyecto con la versión de PHP y Composer de ese proyecto primero en el PATH.
- **Editar con IA (✦):** pida un cambio y acéptelo o rechácelo viéndolo en rojo y verde, con el proyecto funcionando al lado. Ver el capítulo 10.
- **Base de datos:** abre Adminer o phpMyAdmin autenticado con un token de un solo uso (la contraseña nunca va en la URL).
- **HTTPS y Redirigir a HTTPS:** emite un certificado local para el dominio y sus alias (renovado automáticamente 30 días antes de vencer). La redirección se omite cuando el tráfico llega por un túnel para evitar bucles.
- **PHP por sitio y Xdebug:** permite fijar valores de `php.ini` exclusivos del sitio y activar Xdebug (`debug`, `develop`, `coverage`, `profile`, `trace`, puerto `9003` por defecto, `client_host=127.0.0.1`) en un pool propio, con opción de generar o fusionar `.vscode/launch.json`.
- **Editor de vhost de Nginx:** muestra el vhost generado, permite añadir **reglas propias** con fragmentos listos (CORS, caché de estáticos, límite de subida, SPA, cabeceras de seguridad, WebSocket) o editar en modo avanzado. Antes de aplicar, valida con `nginx -t` en una copia temporal y conserva historial de 10 copias.
- **Subdominios:** **Aceptar subdominios \*.proyecto.test** hace que Nginx responda a `proyecto.test *.proyecto.test` y, con HTTPS, que el certificado de la CA local incluya los dos nombres. El archivo hosts de Windows no admite comodines: anote en la lista los subdominios concretos que vaya a usar (por ejemplo `api` → `api.proyecto.test`). Antes de guardar se muestran las líneas exactas que se agregarán o quitarán del bloque de WolfCore Dev en hosts, y solo se escriben si lo confirma (Windows pide permiso de administrador). Activar solo el comodín, sin nombres concretos, no toca hosts.
- **Arranque bajo demanda:** con **Encender al abrir el proyecto**, al abrirlo desde su tarjeta (Abrir, editor o terminal) se encienden, si están apagados, su base de datos local (según su `.env`), el PHP de su versión y Nginx; el navegador espera a que estén listos. Con **Apagar tras N minutos sin uso** (5 a 1440), lo que se encendió así se apaga cuando ningún sitio que lo usa recibe peticiones en ese tiempo: WolfCore Dev mira una vez por minuto el tamaño y la fecha del registro de acceso de Nginx de cada sitio, sin proxys ni procesos extra. Nunca se apaga lo que usted encendió a mano, lo que ya estaba encendido al abrir ni un servicio externo; si detiene o enciende a mano algo de lo encendido así, o pulsa **Iniciar todo** o **Detener todo**, deja de vigilarse (también si lo hace un grupo de arranque, el MCP o la CLI, o si el proceso ya no es el que se encendió así). Una base de datos, además, solo se apaga si no tiene conexiones abiertas en ese momento. Si el sitio usa un vhost manual o `access_log off`, Nginx y PHP se encienden al abrirlo pero no se apagan solos, y la tarjeta lo avisa.
- **Servidor web (Nginx o Apache):** en los proyectos PHP y estáticos puede elegir **Apache** cuando el proyecto depende de sus archivos `.htaccess` (reglas de reescritura, cabeceras, protecciones de carpetas de WordPress y similares). Nginx sigue delante con el dominio, HTTPS, los subdominios, los puertos 80/443 y el registro de acceso (el arranque bajo demanda funciona igual), y pasa las peticiones a un Apache propio que solo escucha en `127.0.0.1` y en un puerto interno (`8581` por omisión). Los `.htaccess` solo valen en la carpeta pública de cada sitio y con lo necesario (reescrituras, cabeceras, autenticación, `Order`/`Deny` y unas pocas opciones: `AllowOverride AuthConfig FileInfo Indexes Limit Options=…`); Apache no reenvía nada salvo a su propio PHP. Las protecciones de cada tipo de proyecto se mantienen: Nginx las aplica delante (en WordPress `wp-config.php`, `xmlrpc.php`, PHP en `uploads` y respaldos; en CodeIgniter sus carpetas internas y archivos sensibles; en Laravel y CodeIgniter solo se ejecuta `index.php`) y Apache las repite sin distinguir mayúsculas. Apache carga los módulos mínimos (`rewrite`, `headers`, `expires`, `deflate`, `proxy_fcgi`…), no muestra su versión (`ServerTokens Prod`) y ejecuta PHP con el mismo `php-cgi` de la versión del sitio. Si otro programa ocupa el puerto interno, la tarjeta lo avisa. Antes de cambiar puede **Ver la configuración de Apache** y copiarla; al aplicar, la configuración se prueba con `httpd -t` y solo entonces sustituye a la anterior, que queda como copia (`etc/apache/httpd.conf.anterior`). Apache se instala en **Servicios → Instalar → Web y PHP** (compilación de Apache Lounge, verificada con su huella SHA-256 oficial; necesita el Visual C++ Redistributable de Microsoft) desde **Servicios**; **Iniciar todo** lo enciende solo si algún sitio lo usa y **Detener todo** lo apaga.
- **Pruebas:** busca las pruebas que trae el proyecto (los archivos y comandos que comprueban que su código funciona) y las ejecuta por usted. Dice cuántos archivos hay y con qué se ejecutan: Pest, PHPUnit o `php artisan test`; los scripts `test`, `test:unit`, `test:integration`, `test:e2e` y `e2e` de `package.json` con npm, pnpm o Yarn; `node --test`, Bun, Deno; pytest, unittest o Django; Go, Cargo, .NET, Maven, Gradle y Rails. Muestra el comando exacto y no ejecuta nada hasta que pulse **Ejecutar pruebas**; si el proyecto cambia desde que se mostró, no se ejecuta. Exige haber confiado en el proyecto. La salida llega en vivo, con las claves ocultas, y al terminar quedan las pasadas, las fallidas con su nombre y **Corregir con IA**. **Cancelar** detiene solo esa ejecución.
  - **Sin pruebas:** **Crear una prueba de ejemplo** escribe la primera (Laravel, Node.js o Python) y **Crear pruebas con IA** le deja el encargo escrito en **Editar con IA**.
  - **Faltan dependencias:** lo dice y **Instalar dependencias** abre los pasos del proyecto.
  - **Sus datos:** muchas pruebas de Laravel vacían la base antes de empezar. Si el proyecto no indica una base aparte (en `phpunit.xml` o `.env.testing`), WolfCore Dev las ejecuta con SQLite en memoria. Si no se puede evitar que usen la base real, no las ejecuta y le dice por qué.
- **Git:** la fila muestra la rama, los cambios sin guardar y los commits por traer o por subir. Al abrirla, y al volver a la ventana, consulta el repositorio sin tocar sus archivos; **Al día con el repositorio** dice al pasar el ratón cuándo se comprobó. **Guardar y subir** abre los cambios para marcarlos, guardarlos con un commit y enviarlos; **Subir** envía los commits que ya guardó y **Traer cambios** enseña primero lo que va a llegar. Lo que usted sube desde esta misma carpeta ya está aquí: por eso no aparece como pendiente de traer.
  - **Si los dos lados avanzaron:** **Unir los dos…** comprueba si se pueden juntar. Si no tocan las mismas líneas, se juntan solos; donde chocan, usted elige **Lo mío** o **Lo del repositorio** en cada archivo. Si algo falla, todo vuelve a como estaba.
  - **Ramas:** **Cambiar** pasa a otra rama y **Crear rama** empieza una nueva sin tocar la anterior.
  - **Claves:** si un archivo nuevo parece llevar una clave, no se guarda ni se sube y se dice en qué línea está. Si no es una clave de verdad (un ejemplo, un texto de prueba), revíselo y pulse **No son claves de verdad…**.
- **FTP por sitio:** activa el acceso FTP encerrado en la carpeta del sitio (puerto `2121`, solo modo pasivo), con opción de **Solo lectura**, **Regenerar clave**, copiar la dirección `ftp://<usuario>@<host>:<puerto>/` (sin contraseña) y código QR.
- **Menú (`…`):** **Editar**, **Duplicar**, **Ver registros**, **Variables .env…**, **Guardar como plantilla…**, **Abrir un agente de IA** y **Borrar** (quitar un sitio de WolfCore Dev nunca borra su carpeta del disco).

### 7. Diagrama de cada proyecto y resumen de la cabecera

Ya no hay un selector **Tarjetas / Diagrama**: el diagrama vive en la tarjeta de cada proyecto, en la sección **Diagrama de servicios** (un clic en **Ver diagrama** la abre). Los enlaces viejos a la vista Diagrama llevan a Proyectos.

- **Diagrama de servicios** (en la tarjeta) dibuja el camino de ese sitio: **Sitio** → **Servidor web** (Nginx con los puertos 80/443 o Apache) → **Runtime** (PHP con su puerto FastCGI, Node.js, Python…) → **Bases de datos y servicios** (MySQL, MariaDB, PostgreSQL, Redis, el captador de correo…) y los procesos propios del proyecto, con su estado y su puerto. Arriba dice cuántos están en marcha y **Encender lo que falta** enciende el resto. Si un paso está apagado, lo que sigue deja de moverse: no le llega nada.
- Lo que usa cada proyecto sale de su `.env` (o de su archivo de ejemplo si no tiene): WolfCore Dev solo lo lee y nunca muestra sus valores.
- Un conector en **rojo** llega a algo con error; en **ámbar** (discontinuo), a algo apagado o sin instalar. Debajo del diagrama hay una leyenda corta.
- Al pasar el ratón (o el foco del teclado) por un servicio se resalta su camino; un clic lleva a su tarjeta de **Servicios**.
- Bajo la descripción de Proyectos, la cabecera resume todo el equipo: la banda **Requiere atención** (con **Abrir registro** y **Abrir …**; los demás problemas se cuentan con un enlace a **Inicio**), el recuento «N de M encendidos» con un punto por servicio y **PHP por defecto** (el mismo ajuste que **Ajustes → Herramientas**).

### 8. Windows Sandbox del proyecto

**Abrir en Windows Sandbox** abre una máquina Windows desechable con la carpeta del proyecto en **solo lectura** (dentro, en el Escritorio, carpeta `Proyecto`) y ninguna otra carpeta suya; al cerrarla se borra todo lo que pasó dentro. La red está **desactivada** por omisión; puede activarla con **Permitir acceso a la red**, que avisa de que lo que ejecute dentro podrá conectarse a internet y a su red local. También quedan apagados el micrófono, la cámara, las impresoras, la GPU virtual y el portapapeles compartido, y se usa el cliente protegido de Windows Sandbox. Al pulsar **Abrir en Windows Sandbox**, la confirmación muestra el archivo `.wsb` exacto; si el proyecto o la configuración cambian antes de confirmar, no se abre nada y hay que volver a pulsar. WolfCore Dev guarda el archivo en su carpeta de datos (`run/sandbox/<proyecto>.wsb`) y lo abre con `WindowsSandbox.exe` de la carpeta de Windows.

- **Enlaces a carpetas de fuera:** Windows Sandbox sigue las uniones y los enlaces simbólicos, así que lo que apunte fuera del proyecto también sería visible dentro. Antes de abrir, WolfCore Dev revisa la carpeta (sin seguir los enlaces, hasta 100 000 entradas o 4 segundos): si encuentra enlaces hacia fuera, los lista y pide una confirmación aparte («estas carpetas externas también serán visibles»); si la carpeta es tan grande que no termina de revisarla, no la abre y lo explica.
- **Carpetas que nunca se abren:** su perfil de usuario y su carpeta padre (`C:\Users`), sus carpetas principales (Escritorio, Documentos, Descargas, Imágenes, Música, Vídeos, OneDrive, AppData, `.ssh`), las de Windows, Archivos de programa y ProgramData, la raíz de una unidad y cualquier carpeta que contenga la carpeta de datos de WolfCore Dev. Un proyecto *dentro* de Documentos sí se puede abrir. Windows Sandbox solo existe en Windows Pro, Enterprise y Education y hay que activar la característica «Espacio aislado de Windows» (con la virtualización habilitada); en Windows Home la tarjeta explica que no está disponible y WolfCore Dev no ofrece activarla.

**En Linux y macOS**, donde no existe Windows Sandbox, la tarjeta ofrece **Abrir en una máquina desechable**, que lleva una copia del proyecto a un Linux completo que se borra al cerrarlo (ver «Máquina desechable» en [10 · Herramientas](10-herramientas.md)). También está **Entorno aislado**: una orden para Docker o Podman que abre una consola en un contenedor desechable. Ve la carpeta del proyecto en solo lectura, no tiene red ni permisos de administrador, usa como mucho 1 GB de memoria y se borra al salir. Aísla menos que una máquina completa porque comparte el núcleo del sistema.

## Ejemplo

Quiere migrar un proyecto existente en `C:\Proyectos\mi-portal` desde Laragon y probarlo con Xdebug en VS Code:

1. En **Proyectos**, pulse **Importar de otro programa**, marque `mi-portal.test` y complete la importación.
2. En la tarjeta de `mi-portal.test`, abra la sección de **PHP**, active **Xdebug** en modo `debug` y pulse la opción para escribir `.vscode/launch.json`.
3. Pulse **Editor** para abrir el proyecto en VS Code y empiece a depurar en `https://mi-portal.test`.

## Revisar mi proyecto

Antes de publicar, o cuando algo no va bien, pulse **Revisar mi proyecto** en **Herramientas**, en **Detalles** (fila **Revisión**) o en el menú de la tarjeta. WolfCore Dev recorre el proyecto como un visitante, con una ventana oculta, y le dice en palabras sencillas qué falla, en qué página y cómo arreglarlo:

- **Por arreglar:** páginas que no abren o fallan por dentro, errores a la vista, páginas en blanco, enlaces rotos y archivos privados (como `.env`) que cualquiera podría ver.
- **Conviene mirar:** archivos o imágenes que faltan, errores de JavaScript, páginas lentas, páginas que no caben en el celular y problemas con el candado.
- **Para mejorar:** archivos muy pesados, páginas sin título o sin idioma, imágenes sin descripción y botones sin nombre.

Cada problema trae **Pedir ayuda a Zen-Pas** con la pregunta ya escrita, y los errores internos, **Ver registros**. **Copiar el informe** deja todo en texto para pegarlo en un correo. Al repetir la revisión se dice cuántos problemas quedaron arreglados.

### Arreglar lo que encontró

Cuando la causa es conocida, el problema trae un botón ámbar que lo arregla, y **Arreglar lo posible** los aplica todos en orden:

- **Encender la base de datos**, si está apagada.
- **Crear la base de datos** o **Crear las tablas que faltan**. Antes se guarda una copia en **Documentos › WolfCore Dev › Respaldos**; si la copia falla, no se cambia nada.
- **Instalar lo que falta**, **Compilar los estilos**, **Crear la clave del proyecto** y **Enlazar las imágenes subidas**.

Primero se le enseña exactamente qué se va a ejecutar, y no se hace nada sin su permiso. Al terminar, el proyecto se revisa otra vez para confirmar que quedó resuelto. Si la base está en otro servidor, no se toca.

Los fallos de su propio código (un enlace mal escrito, un cálculo) no se arreglan solos. **Corregir con IA**, en cada problema o arriba para todos, abre **Editar con IA** con los problemas ya escritos, para que la IA proponga la corrección y usted la acepte o no. **Preguntar por todo a Zen-Pas** le deja escrito el informe para que le diga por dónde empezar, y usted decide. **Revisar con el Doctor** aparece donde la causa puede estar en los servicios o en los certificados.

**Doctor** enseña arriba los proyectos cuya última revisión dejó algo por arreglar, con **Ver y arreglar**.

### Opciones

- **Páginas que revisar:** hasta 10, 30 o 100. De las páginas iguales (como `/productos/1`, `/productos/2`…) se abren unas pocas y del resto se comprueba que existan.
- **Iniciar sesión antes de revisar:** abre una ventana para que entre con su usuario; al cerrarla se revisan también las páginas privadas. La sesión se olvida al terminar.
- **Comprobar también los enlaces a otros sitios:** pregunta a esos sitios si la página existe. Necesita Internet.

La revisión solo mira: no envía formularios, no descarga nada y no abre los enlaces que podrían borrar, enviar o cerrar la sesión (le dice cuántos omitió). No comprueba cobros, cálculos ni formularios: eso pruébelo usted. Todo ocurre en su equipo, sin IA.

## Si algo falla

- **El sitio da 404, 500 o 502, o no carga:** en el menú de la tarjeta pulse **Comprobar si abre**. Dice la causa, ofrece el botón que la arregla y **Pedir ayuda a Zen-Pas** deja escrita la pregunta.
- **Restauró una copia y la página falla:** use **Comprobar si abre**. Si falta la base o sus tablas, **Repetir la preparación** la crea o restaura la copia que elija.
- **Laravel tarda varios minutos la primera vez:** Windows revisa cada archivo nuevo. El registro del paso avisa de que sigue trabajando.
- **El dominio `.test` no resuelve en el navegador:** revise si hay un aviso de **Archivo hosts** arriba de **Proyectos** y pulse **Reintentar** aceptando el permiso de administrador, o copie el comando manual que se ofrece si canceló el aviso UAC.
- **Aparece «HTTPS pendiente» en la tarjeta:** otro programa ocupa el puerto `443`. Cierre ese programa o cambie el **Puerto HTTPS** en **Ajustes → HTTPS**.
- **Una regla propia de Nginx no se aplica:** revise el error de `nginx -t` que muestra el editor. Además, por seguridad se rechazan directivas que salgan de la carpeta del sitio (`..`, `root`/`alias` externos, `include` ajenos o `proxy_pass` hacia servicios internos de WolfCore Dev).
- **Un sitio con Apache da error 502:** Apache está apagado o no arrancó. Enciéndalo en **Servicios** (o pulse **Iniciar todo**) y revise `logs/apache-error.log`. Si falta el Visual C++ Redistributable, `httpd` no llega a arrancar: instálelo desde la web de Microsoft.
- **Ejecutar pruebas dice que el comando cambió:** el proyecto cambió desde que se mostró (por ejemplo, se instaló Pest). Vuelva a desplegar **Pruebas** para ver el comando nuevo.
- **El botón de FTP avisa que el servidor está apagado:** pulse **Encender FTP** directamente en la sección FTP de la tarjeta o enciéndalo desde **Servicios**.

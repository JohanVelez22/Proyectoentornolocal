# 01 · Primeros pasos

## Para qué sirve

Este capítulo explica los requisitos del equipo, cómo instalar y abrir **WolfCore Dev** por primera vez (con el aviso de Windows SmartScreen y la comprobación de la huella del instalador), cómo elegir su perfil de uso, cómo dejar el entorno listo con el **Asistente de primeros pasos**, cómo recorrer la interfaz con el **Recorrido de bienvenida**, cómo está organizada la barra lateral y cómo moverse rápido con la **Paleta de comandos** (`Ctrl+K`).

## Requisitos del equipo

- **Sistema operativo:**
  - **Windows** 10 u 11 de 64 bits (para descomprimir respaldos `.rar` o `.7z` se usa el `tar.exe` de Windows 11).
  - **Linux** de 64 bits con escritorio: Ubuntu 22.04, Debian 12, Fedora 40 o posteriores, y las demás distribuciones de su época. Procesadores x64 y ARM.
  - **macOS** 13 o posterior, con chip de Apple o Intel.
- **Conexión a internet:** necesaria para descargar versiones de servicios desde sus fuentes oficiales, abrir túneles públicos o descargar modelos de IA. Una vez instalados, los sitios locales y la pantalla **Herramientas** funcionan sin conexión.
- **Permisos:** la instalación es por usuario. Solo se pide permiso de administrador (el aviso UAC de Windows o la contraseña del sistema en Linux y macOS) cuando modifica el archivo `hosts`, instala herramientas del sistema (como Visual C++ o Build Tools) o ejecuta comandos opcionales del cortafuegos.

## Paso a paso

### 1. Instalar y abrir WolfCore Dev

Los pasos siguientes son para Windows; más abajo están los de **Linux** y **macOS**.

1. Descargue el instalador `WolfCore-Dev-Setup-<versión>.exe` de la página oficial de versiones del proyecto.
2. Compruebe su huella SHA-256 (apartado siguiente). Es un minuto y le asegura que el archivo es el que se publicó.
3. Ejecute el instalador. Si Windows muestra el aviso azul de SmartScreen, lea antes el apartado «El aviso de Windows SmartScreen».
4. Elija la carpeta de instalación del programa y complete el asistente.
5. Abra **WolfCore Dev** desde el menú Inicio o el acceso directo del escritorio.

#### Instalarlo en Linux

1. Descargue el archivo de su distribución: **`.deb`** para Debian, Ubuntu, Linux Mint y derivadas; **`.rpm`** para Fedora y openSUSE; **`.AppImage`** para Arch y las demás. Los que terminan en `arm64` o `aarch64` son para procesadores ARM.
2. Ábralo con el instalador de programas de su sistema, o desde la terminal:

   ```
   sudo apt install ./WolfCore-Dev-<versión>-amd64.deb
   sudo dnf install ./WolfCore-Dev-<versión>-x86_64.rpm
   ```

   El `.AppImage` no se instala: dele permiso de ejecución (clic derecho → **Propiedades → Permitir ejecutar como programa**) y ábralo.
3. Abra **WolfCore Dev** desde el menú de aplicaciones.

La primera vez que encienda un sitio, el sistema le pedirá su contraseña para usar los puertos 80 y 443. Es un permiso que se da una sola vez.

#### Instalarlo en macOS

1. Descargue el `.dmg` de su equipo: `mac-arm64` para los Mac con chip de Apple (M1 y posteriores) o `mac-x64` para los de Intel. Lo dice **menú Apple → Acerca de este Mac**.
2. Ábralo y arrastre **WolfCore Dev** a **Aplicaciones**.
3. Ábralo desde Aplicaciones. Como todavía no está firmado por Apple, la primera vez macOS lo detiene: vaya a **Ajustes del Sistema → Privacidad y seguridad**, baje hasta el aviso sobre WolfCore Dev y pulse **Abrir igualmente**. Hágalo solo si la huella coincide con la publicada.

En macOS la aplicación avisa de las versiones nuevas y abre su página, pero se instalan a mano: el sistema no deja que un programa sin firma de Apple se reemplace a sí mismo.

#### Qué cambia en Linux y macOS

Todo lo demás de este manual vale igual. Estas son las diferencias:

- **Carpeta de datos:** `~/.local/share/WolfCoreDev` en Linux y `~/Library/Application Support/WolfCoreDev` en macOS.
- **Programas:** salen de sus fuentes oficiales para cada sistema. PHP no publica programas ya compilados para Linux ni macOS, así que los compila WolfCore Dev desde el código oficial de php.net y los publica con su huella. No existen para esos sistemas **Apache Lounge** ni **Papercut**; en macOS tampoco **MariaDB** ni **smtp4dev**. La pantalla **Servicios** dice cuáles faltan en el suyo.
- **Aplicaciones del sistema** (Docker, editores, agentes con ventana…): se instalan con `apt`, `dnf`, `pacman` o Homebrew. WolfCore Dev abre la terminal con la orden escrita y usted la confirma.
- **Lo que es de Windows** (WSL, Windows Sandbox, la edición de Windows, PowerShell 7) no se muestra. En su lugar está la **Máquina desechable** (ver [10 · Herramientas](10-herramientas.md)).

#### Comprobar la huella SHA-256 del instalador

La huella SHA-256 es un texto largo de letras y números que cambia por completo si alguien modifica un solo byte del archivo.

1. Abra **PowerShell** (búsquelo en el menú Inicio de Windows).
2. Escriba esta orden, cambiando la ruta por la de su descarga, y pulse `Enter`:

   ```
   Get-FileHash "$env:USERPROFILE\Downloads\WolfCore-Dev-Setup-0.4.0.exe" -Algorithm SHA256
   ```

   En Linux, `sha256sum <archivo>`; en macOS, `shasum -a 256 <archivo>`.

3. Compare el texto de la columna `Hash` con la huella `sha256` que aparece junto al archivo en la página de versiones. Las mayúsculas y minúsculas no importan.
4. Si es distinta, no ejecute el archivo: bórrelo y descárguelo de nuevo desde la página oficial.

#### El aviso de Windows SmartScreen

El instalador **todavía no está firmado** con un certificado de código. Por eso Windows no puede comprobar quién lo publicó y puede mostrar una ventana azul que dice que **protegió su PC**. El aviso significa que Windows no conoce el archivo, no que haya encontrado un virus.

- Si descargó el instalador de la página oficial y su huella coincide, pulse **Más información** y después **Ejecutar de todas formas**.
- Si no sabe de dónde salió el archivo, o la huella no coincide, no lo ejecute.

La huella demuestra que el archivo no cambió por el camino, pero no sustituye a una firma: compárela siempre con la que publica la página oficial, nunca con una que venga junto al propio archivo. Las actualizaciones que instala la propia aplicación sí se verifican solas (ver [13 · Perfiles y ajustes](13-perfiles-y-ajustes.md)).

> **Nota si actualizó desde la versión antigua «Entorno Local»:** cierre antes «Entorno Local» desde su icono de la bandeja (**Salir → Sí, apagar**) y desinstálela desde **Configuración → Aplicaciones**. La carpeta de datos se migra automáticamente de `%LOCALAPPDATA%\Proyectoentornolocal` a `%LOCALAPPDATA%\WolfCoreDev` sin borrar sus sitios ni bases.

### 2. Conocer la carpeta de datos

WolfCore Dev guarda binarios, configuraciones, certificados, bases de datos y registros en una sola carpeta:

`%LOCALAPPDATA%\WolfCoreDev`

Puede abrirla en cualquier momento desde **Ajustes → General → Abrir carpeta**. Sus proyectos nunca se mueven dentro de esta carpeta: permanecen en las carpetas donde usted los guarda (por ejemplo `C:\Proyectos\mi-sitio`).

### 3. Preparar el entorno con el Asistente de primeros pasos

La primera vez que abre WolfCore Dev (sin versiones instaladas ni proyectos) se abre el **Asistente de primeros pasos**. Termina con su primer sitio abierto en `https://hola.test`. Nada se instala ni cambia hasta que pulse el botón principal de cada paso, que siempre está abajo a la derecha.

Arriba verá los seis pasos; los que ya están hechos llevan una marca. En cada paso puede pulsar **Atrás**, **Omitir este paso** o **Lo haré más tarde** (cierra el asistente; lo ya instalado se queda). `Esc` pregunta antes de salir.

1. **Bienvenida:** responda a **¿Cuánto quiere tener a la vista?** eligiendo su perfil de uso (**Novato**, **Intermedio**, **Experto** o **Personalizado**; ver el apartado 4) y elija el **Idioma** y el **Tema**. Pulse **Empezar**.
2. **Empezar:** elija **Empezar desde cero** (recomendado), **Traer mis proyectos** (de otras herramientas de entorno local: abre el importador, que le enseña la lista antes de importar) o **Restaurar un perfil** (un archivo `.wolfperfil` de otro equipo). Si encuentra otro programa, el asistente avisa de los puertos que puede usar: WolfCore Dev nunca lo detiene.
3. **Servidor web:** elija **Nginx** (recomendado) o **Apache** (para sitios con `.htaccess`; va detrás de Nginx) y la **Carpeta de proyectos** (por omisión `C:\Proyectos`; **Cambiar…** elige otra). Con **Añadir solos los proyectos nuevos de esta carpeta**, WolfCore Dev le sugiere las carpetas nuevas. Si otro programa usa el puerto 80 o 443, el asistente lo dice y ofrece **Usar otro puerto** (la misma reparación de **Doctor**, con su confirmación). Pulse **Instalar Nginx**.
4. **Tecnología:** elija un perfil rápido (**PHP / Laravel**, **WordPress**, **Node / JS**, **Python**, **Go**, **Rust** o **Personalizado**); solo marca casillas que puede cambiar. La base de datos por omisión es **MySQL 8.4 LTS**; también puede elegir **MariaDB**, **PostgreSQL** o **Ninguna**. Cada fila dice **Listo** (ya está instalado) o **Se instalará** con la versión y el tamaño, y abajo verá el total. Solo se ofrecen versiones con huella SHA-256 oficial. Pulse **Instalar**: cada servicio muestra su progreso y puede **Cancelar** o **Reintentar**. El primer PHP que instale queda como el de la terminal.
5. **HTTPS:** pulse **Instalar autoridad local**. Antes, un aviso explica que Windows le pedirá confirmar que confía en «WolfCore Dev» (solo sirve para nombres `.test`). Puede marcar **También en Firefox** y **También en Node.js**.
6. **Primer sitio:** elija **Página PHP de inicio** (recomendada, sin descargas), **Laravel** o **Vite + React** (tardan más: descargan paquetes) o **Node.js** (sin descargas). Escriba el nombre (por omisión `hola`); debajo verá «Se abrirá en https://hola.test». Si falta algo, la lista **Antes de crear** dice qué se instalará. Pulse **Crear hola.test**. Si la creación falla, **Deshacer lo creado** quita el sitio y, si su carpeta solo tiene lo que creó el asistente, la manda a la Papelera de reciclaje. Si ya tiene un proyecto, elija **Ya tengo un proyecto**: se abre **Usar carpeta o repositorio existente**, de **Proyectos**, en la pestaña **Carpeta**.

Al final, el asistente comprueba el sitio. Si responde, pulse **Abrir en el navegador**. Si algo lo impide (un servicio apagado, un puerto ocupado por otro programa o la autoridad sin instalar), lo dice y ofrece el arreglo, siempre con confirmación. Debajo verá **Esto es lo que se cambió en su equipo** y la oferta de **Ver el recorrido (1 min)**.

Para volver a abrirlo: **Ajustes → General → Asistente de primeros pasos → Abrir**, `Ctrl+K` y «primeros pasos», o **Preparar mi entorno** en **Inicio**. Mientras no tenga proyectos, **Inicio** muestra el bloque **¿Primera vez? Prepare su entorno en unos minutos.** con los cuatro pasos (**Servidor web**, **Tecnología**, **HTTPS** y **Primer sitio**), cuántos lleva hechos y un enlace a la [guía para principiantes](17-guia-para-principiantes.md). Al reabrirlo marca lo que ya está hecho. Si ya usaba WolfCore Dev antes de esta versión, no se abre solo.

### 4. Elegir su perfil de uso: Novato, Intermedio o Experto

El perfil decide cuánto se ve en el menú y en **Herramientas**. Solo muestra u oculta: nada se desinstala ni se apaga, y la búsqueda (`Ctrl+K`) llega siempre a todo.

- **Novato:** solo lo necesario para crear y abrir sus sitios (**Inicio**, **Proyectos**, **Servicios**, **Bases de datos**, **Correo**, **IA**, **Herramientas**, **Doctor**, **Ajustes** y **Ayuda**).
- **Intermedio:** añade **Túneles**, **Control remoto**, **Depuración**, **Registros** y más herramientas. Es el de una instalación nueva.
- **Experto:** todos los módulos (también **Contenedores**) y todas las herramientas. Si ya usaba WolfCore Dev antes de que existieran los perfiles, queda en este para que no le desaparezca nada.
- **Personalizado:** usted marca qué se ve, casilla por casilla, con **Elegir qué se ve**.

Se cambia en **Ajustes → Perfil de uso**.

### 5. Recorrer el Recorrido de bienvenida

El **Recorrido de bienvenida** enseña dónde está cada cosa (no instala ni modifica nada en su equipo). El asistente de primeros pasos lo ofrece al final:

1. Revise cada uno de los 7 pasos con **Siguiente** y **Anterior**:
   - **Bienvenido a WolfCore Dev**
   - **Servicios**
   - **Proyectos**
   - **Bases de datos**
   - **Herramientas y Ctrl+K**
   - **Doctor**
   - **Todo listo**
2. Pulse **Empezar** al finalizar (o **Saltar** / `Esc` si prefiere cerrarlo).
3. Si quiere volver a verlo más adelante, vaya a **Ajustes → Apariencia e idioma → Ver el recorrido**.

### 6. Orientarse en la barra lateral y la barra superior

La barra lateral izquierda agrupa las pantallas en tres bloques y dos accesos fijos al final. Lo que ve depende de su perfil de uso (apartado 4):

- **Trabajo:** **Inicio**, **Proyectos**.
- **Entorno:** **Servicios** (con pestañas **Servicios**, **Versiones** y **PHP**), **Bases de datos**, **Correo**, **IA** (con pestañas **Agentes**, **Nube** y **Modelos locales**), **Túneles**, **Control remoto** (avisos y órdenes por Telegram o WhatsApp) y, en el perfil **Experto**, **Contenedores**.
- **Utilidades:** **Herramientas**, **Depuración**, **Doctor**, **Registros**.
- **Ajustes** y **Ayuda:** al pie de la barra lateral. **Ayuda** abre este manual (también con `F1`, que lo abre en el capítulo de la pantalla en la que está). Dentro tiene los botones **Guía para principiantes**, **Reportar un problema** y **Exportar**, que guarda el capítulo o el manual completo en **PDF** o en **Word** (con portada, índice y numeración de páginas).

Abajo a la derecha de la ventana, el icono del lobo abre a **Zen-Pas**, el asistente de WolfCore Dev (ver [11 · Agentes e IA](11-agentes-ia.md)).

En la barra superior encontrará, de izquierda a derecha:

1. Los botones **Atrás** y **Adelante** (también `Alt+←`, `Alt+→` y los botones laterales del ratón), que recorren las pantallas por las que ya pasó, y el título de la pantalla actual.
2. El buscador central (**Buscar o ejecutar un comando**, atajo `Ctrl+K`). También encuentra secciones de este manual.
3. El botón **Liberar memoria** (solo el icono de una memoria RAM; abre un menú con tres niveles: **Liviano**, **Moderado** y **Profundo**; ver [13 · Perfiles y ajustes](13-perfiles-y-ajustes.md)) y, a su lado, el botón **Liberar espacio en disco** (el icono de un disco), que abre la herramienta **Limpieza de disco** y le enseña la lista antes de borrar nada. Con el teclado, el texto de cada botón aparece al llegar con `Tab`.
4. La campana de **Avisos** (abre el **Centro de avisos**).
5. El botón de tema, que cambia entre claro y oscuro.
6. La **pastilla de estado** global, siempre visible con un texto corto:
   - **Conectando…** mientras carga y **Sin conexión** si no hay conexión con el núcleo.
   - **Todo apagado** si no hay ningún servicio encendido.
   - **N encendidos** (por ejemplo, `3 encendidos`) cuando hay servicios en marcha.
   - **N con error** (por ejemplo, `1 con error`) si algún servicio falló; el error manda sobre lo demás y la pastilla se tiñe de alerta.

   Al pasar el cursor por encima verá el detalle completo (servicios encendidos y túneles activos) y, al pulsarla, abre **Servicios**.

### 7. Usar la Paleta de comandos (`Ctrl+K`)

1. Pulse `Ctrl+K` desde cualquier pantalla (o haga clic en el buscador central de la barra superior).
2. Escriba parte del nombre de una pantalla, un servicio, un proyecto, una herramienta o una acción (por ejemplo, `php`, `nuevo`, `tema`, `doctor`).
3. Muévase con las teclas `↑` y `↓`, pulse `Enter` para ejecutar o `Esc` para cerrar.

### 8. Cerrar la aplicación y el icono de la bandeja

Al cerrar la ventana con la `X`, WolfCore Dev no se cierra: solo oculta la ventana y sigue en la bandeja del sistema, con sus servicios como estaban. Para abrirla de nuevo use el icono de la bandeja (**Abrir**). Para salir por completo:

1. Haga clic derecho en el icono de **WolfCore Dev** en la bandeja del sistema y elija **Salir**.
2. En el diálogo **¿Apagar los servicios?**, elija **Sí, apagar** para detener todo al salir o **No, dejarlos encendidos** para que sigan en segundo plano (los servicios arrancan sin ventanas de consola).

## Ejemplo

Los primeros 5 minutos tras instalar WolfCore Dev, con el **Asistente de primeros pasos**:

1. En **Bienvenida**, deje el perfil **Intermedio**, elija el tema y pulse **Empezar**.
2. En **Empezar**, deje **Empezar desde cero** y pulse **Continuar**.
3. En **Servidor web**, deje **Nginx** y `C:\Proyectos` y pulse **Instalar Nginx**.
4. En **Tecnología**, deje el perfil **PHP / Laravel** con **MySQL 8.4 LTS** y pulse **Instalar (3)**.
5. En **HTTPS**, pulse **Instalar autoridad local** y confirme el aviso de Windows.
6. En **Primer sitio**, deje **Página PHP de inicio** y pulse **Crear hola.test**; al final, **Abrir en el navegador**.

## Si algo falla

- **El asistente de primeros pasos no ofrece un servicio:** solo se ofrecen versiones con huella SHA-256 oficial y, sin conexión, el catálogo puede no tener ninguna. Vuelva a abrirlo con conexión o instale la versión desde **Servicios → Versiones**.
- **«El puerto 80 lo usa…» en el asistente:** pulse **Usar otro puerto** o cierre ese programa. WolfCore Dev no detiene programas ajenos.

- **Windows SmartScreen bloquea el instalador:** el instalador todavía no está firmado. Compruebe su huella SHA-256 (apartado 1) y, si coincide con la de la página oficial, pulse **Más información** y luego **Ejecutar de todas formas**.
- **Al abrir aparece «Sin conexión con el núcleo»:** cierre la aplicación por completo y ábrala de nuevo. Si persiste, revise los registros en `%LOCALAPPDATA%\WolfCoreDev\logs`.
- **La carpeta de datos vieja no se renombró al migrar:** cierre cualquier programa que esté usando archivos dentro de `%LOCALAPPDATA%\Proyectoentornolocal` (como «Entorno Local» o una terminal abierta en esa ruta) y reinicie WolfCore Dev.
- **No ve «Contenedores», «Túneles» o «Registros» en la barra lateral:** su perfil de uso los oculta. Pulse `Ctrl+K` y escriba su nombre, o cambie el perfil en **Ajustes → Perfil de uso**.
- **Algo no funciona como dice este manual:** en **Ayuda**, pulse **Reportar un problema** (ver [14 · Doctor, Depuración y problemas](14-doctor-y-problemas.md)). Los reportes son públicos y nada se envía solo.

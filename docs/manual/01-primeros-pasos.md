# 01 · Primeros pasos

## Para qué sirve

Este capítulo explica los requisitos del equipo, cómo instalar y abrir **WolfCore Dev** por primera vez, cómo dejar el entorno listo con el **Asistente de primeros pasos**, cómo recorrer la interfaz con el **Recorrido de bienvenida**, cómo está organizada la barra lateral y cómo moverse rápido con la **Paleta de comandos** (`Ctrl+K`).

## Requisitos del equipo

- **Sistema operativo:** Windows 10 u 11 de 64 bits (para descomprimir respaldos `.rar` o `.7z` se usa el `tar.exe` de Windows 11).
- **Conexión a internet:** necesaria para descargar versiones de servicios desde sus fuentes oficiales, abrir túneles públicos o descargar modelos de IA. Una vez instalados, los sitios locales y la pantalla **Herramientas** funcionan sin conexión.
- **Permisos:** la instalación es por usuario. Solo se pide permiso de administrador de Windows (UAC) cuando modifica el archivo `hosts`, instala herramientas del sistema (como Visual C++ o Build Tools) o ejecuta comandos opcionales del cortafuegos.

## Paso a paso

### 1. Instalar y abrir WolfCore Dev

1. Ejecute el instalador `WolfCore Dev Setup <versión>.exe`.
2. Si Windows SmartScreen muestra un aviso porque el instalador no está firmado, confirme que desea ejecutarlo.
3. Elija la carpeta de instalación del programa y complete el asistente.
4. Abra **WolfCore Dev** desde el menú Inicio o el acceso directo del escritorio.

> **Nota si actualizó desde la versión antigua «Entorno Local»:** cierre antes «Entorno Local» desde su icono de la bandeja (**Salir → Sí, apagar**) y desinstálela desde **Configuración → Aplicaciones**. La carpeta de datos se migra automáticamente de `%LOCALAPPDATA%\Proyectoentornolocal` a `%LOCALAPPDATA%\WolfCoreDev` sin borrar sus sitios ni bases.

### 2. Conocer la carpeta de datos

WolfCore Dev guarda binarios, configuraciones, certificados, bases de datos y registros en una sola carpeta:

`%LOCALAPPDATA%\WolfCoreDev`

Puede abrirla en cualquier momento desde **Ajustes → General → Abrir carpeta**. Sus proyectos nunca se mueven dentro de esta carpeta: permanecen en las carpetas donde usted los guarda (por ejemplo `C:\Proyectos\mi-sitio`).

### 3. Preparar el entorno con el Asistente de primeros pasos

La primera vez que abre WolfCore Dev (sin versiones instaladas ni proyectos) se abre el **Asistente de primeros pasos**. Termina con su primer sitio abierto en `https://hola.test`. Nada se instala ni cambia hasta que pulse el botón principal de cada paso, que siempre está abajo a la derecha.

Arriba verá los seis pasos; los que ya están hechos llevan una marca. En cada paso puede pulsar **Atrás**, **Omitir este paso** o **Lo haré más tarde** (cierra el asistente; lo ya instalado se queda). `Esc` pregunta antes de salir.

1. **Bienvenida:** elija el idioma y el tema. Pulse **Empezar**.
2. **Empezar:** elija **Empezar desde cero** (recomendado), **Traer mis proyectos** (de Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay o EnvKit: abre el importador, que le enseña la lista antes de importar) o **Restaurar un perfil** (un archivo `.wolfperfil` de otro equipo). Si encuentra otro programa, el asistente avisa de los puertos que puede usar: WolfCore Dev nunca lo detiene.
3. **Servidor web:** elija **Nginx** (recomendado) o **Apache** (para sitios con `.htaccess`; va detrás de Nginx) y la **Carpeta de proyectos** (por omisión `C:\Proyectos`; **Cambiar…** elige otra). Con **Añadir solos los proyectos nuevos de esta carpeta**, WolfCore Dev le sugiere las carpetas nuevas. Si otro programa usa el puerto 80 o 443, el asistente lo dice y ofrece **Usar otro puerto** (la misma reparación de **Doctor**, con su confirmación). Pulse **Instalar Nginx**.
4. **Stack:** elija un perfil rápido (**PHP / Laravel**, **WordPress**, **Node / JS**, **Python** o **Personalizado**); solo marca casillas que puede cambiar. La base de datos por omisión es **MySQL 8.4 LTS**; también puede elegir **MariaDB**, **PostgreSQL** o **Ninguna**. Cada fila dice **Listo** (ya está instalado) o **Se instalará** con la versión y el tamaño, y abajo verá el total. Solo se ofrecen versiones con huella SHA-256 oficial. Pulse **Instalar**: cada servicio muestra su progreso y puede **Cancelar** o **Reintentar**. El primer PHP que instale queda como el de la terminal.
5. **HTTPS:** pulse **Instalar autoridad local**. Antes, un aviso explica que Windows le pedirá confirmar que confía en «WolfCore Dev» (solo sirve para nombres `.test`). Puede marcar **También en Firefox** y **También en Node.js**.
6. **Primer sitio:** elija **Página PHP de inicio** (recomendada, sin descargas), **Laravel** o **Vite + React** (tardan más: descargan paquetes) o **Node.js** (sin descargas). Escriba el nombre (por omisión `hola`); debajo verá «Se abrirá en https://hola.test». Si falta algo, la lista **Antes de crear** dice qué se instalará. Pulse **Crear hola.test**. Si la creación falla, **Deshacer lo creado** quita el sitio y, si su carpeta solo tiene lo que creó el asistente, la manda a la Papelera de reciclaje. Si ya tiene un proyecto, elija **Ya tengo un proyecto**: se abre **Proyectos → Agregar** en la pestaña de carpeta.

Al final, el asistente comprueba el sitio. Si responde, pulse **Abrir en el navegador**. Si algo lo impide (un servicio apagado, un puerto ocupado por otro programa o la autoridad sin instalar), lo dice y ofrece el arreglo, siempre con confirmación. Debajo verá **Esto es lo que se cambió en su equipo** y la oferta de **Ver el recorrido (1 min)**.

Para volver a abrirlo: **Ajustes → General → Asistente de primeros pasos → Abrir**, `Ctrl+K` y «primeros pasos», o **Preparar mi entorno** en **Inicio** mientras no tenga proyectos. Al reabrirlo marca lo que ya está hecho. Si ya usaba WolfCore Dev antes de esta versión, no se abre solo.

[CAPTURA: Asistente de primeros pasos en el paso Primer sitio, con la Página PHP de inicio marcada como Recomendada]

### 4. Recorrer el Recorrido de bienvenida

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

[CAPTURA: Ventana del Recorrido de bienvenida mostrando el paso 1 sobre la pantalla principal]

### 5. Orientarse en la barra lateral y la barra superior

La barra lateral izquierda agrupa las pantallas en tres bloques y un acceso fijo al final:

- **Trabajo:** **Inicio**, **Proyectos**.
- **Entorno:** **Servicios** (con pestañas **Servicios**, **Versiones** y **PHP**), **Bases de datos**, **Correo**, **IA** (con pestañas **Agentes**, **Nube** y **Modelos locales**), **Túneles** y, si activa **Mostrar secciones avanzadas** en **Ajustes**, **Contenedores**.
- **Utilidades:** **Herramientas**, **Depuración**, **Doctor**, **Registros**.
- **Ajustes:** al pie de la barra lateral.

En la barra superior encontrará, de izquierda a derecha:

1. Los botones **Atrás** y **Adelante** (también `Alt+←`, `Alt+→` y los botones laterales del ratón), que recorren las pantallas por las que ya pasó, y el título de la pantalla actual.
2. El buscador central (**Buscar o ejecutar un comando**, atajo `Ctrl+K`). También encuentra secciones de este manual.
3. El botón **Liberar memoria** (solo el icono de una memoria RAM; abre un menú con tres niveles: **Liviano**, **Moderado** y **Profundo**; ver [13 · Perfiles y ajustes](13-perfiles-y-ajustes.md)) y, a su lado, el botón **Liberar espacio en disco** (el icono de un disco), que abre la herramienta **Limpieza de disco** y le enseña la lista antes de borrar nada. Con el teclado, el texto de cada botón aparece al llegar con `Tab`.
4. La campana de **Avisos** (abre el **Centro de avisos**).
5. El botón de **Ayuda** (`?`, atajo `F1`), que abre este manual en el capítulo de la pantalla en la que está. Con **Exportar** puede guardar el capítulo o el manual completo en **PDF** o en **Word** (con portada, índice y numeración de páginas).
6. La **pastilla de estado** global, siempre visible con un texto corto:
   - **Conectando…** mientras carga y **Sin conexión** si no hay conexión con el núcleo.
   - **Todo apagado** si no hay ningún servicio encendido.
   - **N encendidos** (por ejemplo, `3 encendidos`) cuando hay servicios en marcha.
   - **N con error** (por ejemplo, `1 con error`) si algún servicio falló; el error manda sobre lo demás y la pastilla se tiñe de alerta.

   Al pasar el cursor por encima verá el detalle completo (servicios encendidos y túneles activos) y, al pulsarla, abre **Servicios**.

### 6. Usar la Paleta de comandos (`Ctrl+K`)

1. Pulse `Ctrl+K` desde cualquier pantalla (o haga clic en el buscador central de la barra superior).
2. Escriba parte del nombre de una pantalla, un servicio, un proyecto, una herramienta o una acción (por ejemplo, `php`, `nuevo`, `tema`, `doctor`).
3. Muévase con las teclas `↑` y `↓`, pulse `Enter` para ejecutar o `Esc` para cerrar.

[CAPTURA: Paleta de comandos abierta con Ctrl+K mostrando resultados agrupados por Ir a, Servicios, Proyectos y Herramientas]

### 7. Cerrar la aplicación y el icono de la bandeja

Al cerrar la ventana con la `X`, WolfCore Dev no se cierra: solo oculta la ventana y sigue en la bandeja del sistema, con sus servicios como estaban. Para abrirla de nuevo use el icono de la bandeja (**Abrir**). Para salir por completo:

1. Haga clic derecho en el icono de **WolfCore Dev** en la bandeja del sistema y elija **Salir**.
2. En el diálogo **¿Apagar los servicios?**, elija **Sí, apagar** para detener todo al salir o **No, dejarlos encendidos** para que sigan en segundo plano (los servicios arrancan sin ventanas de consola).

## Ejemplo

Los primeros 5 minutos tras instalar WolfCore Dev, con el **Asistente de primeros pasos**:

1. En **Bienvenida**, elija el tema **Oscuro** y pulse **Empezar**.
2. En **Empezar**, deje **Empezar desde cero** y pulse **Continuar**.
3. En **Servidor web**, deje **Nginx** y `C:\Proyectos` y pulse **Instalar Nginx**.
4. En **Stack**, deje el perfil **PHP / Laravel** con **MySQL 8.4 LTS** y pulse **Instalar (3)**.
5. En **HTTPS**, pulse **Instalar autoridad local** y confirme el aviso de Windows.
6. En **Primer sitio**, deje **Página PHP de inicio** y pulse **Crear hola.test**; al final, **Abrir en el navegador**.

## Si algo falla

- **El asistente de primeros pasos no ofrece un servicio:** solo se ofrecen versiones con huella SHA-256 oficial y, sin conexión, el catálogo puede no tener ninguna. Vuelva a abrirlo con conexión o instale la versión desde **Servicios → Versiones**.
- **«El puerto 80 lo usa…» en el asistente:** pulse **Usar otro puerto** o cierre ese programa. WolfCore Dev no detiene programas ajenos.

- **Windows SmartScreen bloquea el instalador:** haga clic en *Más información* y luego en *Ejecutar de todas formas* si descargó el instalador de una fuente oficial del proyecto.
- **Al abrir aparece «Sin conexión con el núcleo»:** cierre la aplicación por completo y ábrala de nuevo. Si persiste, revise los registros en `%LOCALAPPDATA%\WolfCoreDev\logs`.
- **La carpeta de datos vieja no se renombró al migrar:** cierre cualquier programa que esté usando archivos dentro de `%LOCALAPPDATA%\Proyectoentornolocal` (como «Entorno Local» o una terminal abierta en esa ruta) y reinicie WolfCore Dev.
- **No ve «Contenedores» en la barra lateral:** pulse `Ctrl+K` y escriba `Contenedores`, o active **Mostrar secciones avanzadas** en **Ajustes → Apariencia e idioma**.

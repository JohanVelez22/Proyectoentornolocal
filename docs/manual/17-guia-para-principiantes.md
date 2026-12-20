# 17 · Guía para principiantes

## Para qué sirve

Esta guía es para quien abre **WolfCore Dev** por primera vez y quiere ver su primer sitio funcionando sin leer todo el manual. Va en el orden en que lo va a necesitar: instalar el programa, elegir cuánto quiere ver en pantalla, preparar el entorno, crear un proyecto, abrirlo en el navegador y saber dónde mirar (y a quién preguntar) cuando algo falla. Cada tema remite al capítulo que lo explica con más detalle.

Puede volver a esta guía cuando quiera: en **Ayuda** pulse **Guía para principiantes**, o en **Inicio**, mientras no tenga proyectos, pulse **Abrir la guía para principiantes**.

## Antes de empezar: instalar WolfCore Dev

WolfCore Dev funciona en Windows 10 y 11 de 64 bits. El instalador se llama `WolfCore-Dev-Setup-<versión>.exe`.

### El aviso azul de Windows (SmartScreen)

Al abrir el instalador, Windows puede mostrar una ventana azul que dice que **protegió su PC**. Conviene saber por qué aparece:

- El instalador **todavía no está firmado** con un certificado de código. Windows no puede comprobar quién lo publicó y, ante la duda, avisa. El aviso no dice que el archivo tenga un virus: dice que Windows no lo conoce.
- Por eso mismo, no lo ignore sin más. Compruebe primero que el archivo es el original (el apartado siguiente explica cómo) y que lo descargó de la página oficial del proyecto.
- Si todo coincide, pulse **Más información** y después **Ejecutar de todas formas**. Si no coincide, o no sabe de dónde salió el archivo, no lo ejecute.

### Cómo comprobar que el instalador es el original (SHA-256)

La huella SHA-256 es un texto largo de letras y números que cambia por completo si alguien modifica un solo byte del archivo. Para compararla:

1. Abra **PowerShell** (búsquelo en el menú Inicio de Windows).
2. Escriba esta orden, cambiando la ruta por la de su descarga, y pulse `Enter`:

   ```
   Get-FileHash "$env:USERPROFILE\Downloads\WolfCore-Dev-Setup-0.4.0.exe" -Algorithm SHA256
   ```

3. Compare el texto de la columna `Hash` con la huella `sha256` que aparece junto al archivo en la página de versiones del proyecto. No importa si las letras están en mayúsculas o en minúsculas.
4. Si es igual, el archivo es el mismo que se publicó. Si es distinto, bórrelo y descárguelo otra vez desde la página oficial.

La huella demuestra que el archivo no cambió por el camino. No sustituye a la firma: por eso es importante compararla con la que publica la página oficial, y no con una que venga junto al propio archivo.

La instalación es solo para su usuario de Windows. Los detalles están en [01 · Primeros pasos](01-primeros-pasos.md).

## Qué es WolfCore Dev

**WolfCore Dev** prepara en su propio equipo todo lo necesario para programar páginas y aplicaciones web: un servidor web (Nginx), PHP y otros lenguajes, bases de datos, correo de prueba y más. Todo funciona en su computadora, sin subir nada a internet, y cada proyecto recibe una dirección propia que termina en `.test` (por ejemplo `mi-tienda.test`).

Para entender las pantallas, conviene conocer cuatro palabras:

- **Servicio:** un programa que debe estar encendido para que su sitio funcione, como Nginx, PHP o MySQL. Se manejan en **Servicios**.
- **Proyecto:** la carpeta con el código de su sitio. Se manejan en **Proyectos**.
- **Sitio `.test`:** la dirección local de un proyecto, solo visible desde su equipo.
- **Versión:** cada servicio puede tener varias versiones instaladas (por ejemplo PHP 8.3 y 8.4). Se eligen al instalar y se cambian en **Servicios**, pestaña **Versiones**.

El glosario completo está en [16 · Glosario](16-glosario.md).

## Paso a paso

### 1. Elegir cuánto quiere ver: Novato, Intermedio o Experto

La primera vez que abre la aplicación aparece el **Asistente de primeros pasos**. Su primera pregunta es **¿Cuánto quiere tener a la vista?**:

- **Novato:** solo lo necesario para crear y abrir sus sitios. El menú muestra **Inicio**, **Proyectos**, **Servicios**, **Bases de datos**, **Correo**, **IA**, **Herramientas**, **Doctor**, **Ajustes** y **Ayuda**.
- **Intermedio:** añade **Túneles**, **Control remoto**, **Depuración**, **Registros** y más herramientas. Es el que viene marcado.
- **Experto:** todos los módulos y todas las herramientas.
- **Personalizado:** usted decide qué se ve, casilla por casilla.

El perfil solo muestra u oculta cosas: nada se desinstala y la búsqueda (`Ctrl+K`) lo encuentra todo. Puede cambiarlo cuando quiera en **Ajustes**, sección **Perfil de uso**.

En esa misma pantalla puede elegir el **Idioma** y el **Tema**. Pulse **Empezar** para seguir, o **Lo haré más tarde** si prefiere mirar primero la aplicación.

### 2. Preparar el entorno

El asistente tiene seis pasos. Nada se instala ni cambia hasta que pulse el botón de cada paso, y en todos puede pulsar **Atrás**, **Omitir este paso** o **Lo haré más tarde**.

1. **Bienvenida:** el perfil, el idioma y el tema (el paso anterior de esta guía).
2. **Empezar:** deje **Empezar desde cero**. Si ya usaba otro programa de entorno local, **Traer mis proyectos** le enseña la lista antes de importar nada.
3. **Servidor web:** deje **Nginx** y la **Carpeta de proyectos** que se propone (`C:\Proyectos`), y pulse **Instalar Nginx**.
4. **Tecnología:** elija un perfil, por ejemplo **PHP / Laravel** o **WordPress**. El perfil solo marca casillas que usted puede cambiar. Cada fila dice **Listo** si ya está instalada o **Se instalará** con su versión. Pulse **Instalar**.
5. **HTTPS:** pulse **Instalar autoridad local** para que sus sitios abran con candado. Windows le pedirá confirmar que confía en ella; solo sirve para nombres `.test`.
6. **Primer sitio:** deje **Página PHP de inicio** (no descarga nada), escriba un nombre o deje `hola`, y pulse **Crear hola.test**.

Al terminar, el asistente muestra **Esto es lo que se cambió en su equipo** y ofrece **Ver el recorrido (1 min)**, que enseña dónde está cada pantalla.

Si cerró el asistente, no pasa nada. En **Inicio**, mientras no tenga proyectos, verá el bloque **¿Primera vez? Prepare su entorno en unos minutos.** con los cuatro pasos (**Servidor web**, **Tecnología**, **HTTPS** y **Primer sitio**) y cuántos lleva hechos. Pulse **Preparar mi entorno** para abrir el asistente donde lo dejó: los pasos hechos llevan su marca.

Los detalles de cada paso están en [01 · Primeros pasos](01-primeros-pasos.md).

### 3. Crear su primer proyecto

1. Abra **Proyectos** y pulse **Crear proyecto nuevo** (el mismo botón está en **Inicio**).
2. En **Tipo**, elija lo que quiere crear. Para empezar: **Página PHP** (un `index.php` listo, sin descargas), **Laravel**, **WordPress** o **Sitio estático**. Pulse **Siguiente**.
3. En **Datos**, escriba el **Nombre del proyecto** con minúsculas, números y guiones (por ejemplo `mi-tienda`: su dirección será `mi-tienda.test`). En **Carpeta padre**, pulse **Elegir carpeta…** y elija dónde guardarlo: el proyecto se crea en una carpeta nueva con su nombre.
4. Si le ofrece **Crear una base de datos para el proyecto**, márquela si su proyecto guarda datos. Pulse **Siguiente**.
5. En **Resumen**, mire la lista **Lo que necesita este proyecto**. Si algo falta (por ejemplo PHP o Composer), pulse **Instalar lo que falta**: se descarga de la fuente oficial y se verifica su huella antes de instalarlo. No hace falta salir del asistente.
6. Cuando diga **Todo listo: ya puede crear el proyecto.**, pulse **Crear proyecto**.

Si un paso falla, no se borra nada: pulse **Reintentar el paso**.

**Si ya tiene una carpeta con su código:** en **Proyectos**, pulse **Usar carpeta o repositorio existente** y elija la pestaña **Carpeta**. WolfCore Dev detecta el tipo de proyecto y lo prepara paso a paso; la carpeta se sirve donde está, no se copia.

Todas las opciones están en [04 · Proyectos y sitios](04-proyectos-y-sitios.md).

### 4. Abrir su sitio `.test`

1. Al terminar de crear el proyecto, pulse **Ver el sitio**.
2. Más tarde, vuelva a **Proyectos** y pulse la dirección del sitio en la tarjeta del proyecto.
3. En el navegador verá una dirección como `https://mi-tienda.test`.

Para que funcione, Nginx y PHP deben estar encendidos y el nombre debe estar en el archivo `hosts` de Windows. WolfCore Dev lo anota por usted y, cuando hace falta, Windows le pide permiso de administrador. Si quedó algo sin anotar, **Inicio** muestra el aviso **Hay dominios sin registrar en el archivo hosts** con el botón **Corregir**.

Si el navegador avisa de que el certificado no es de confianza, falta instalar la autoridad de HTTPS: hágalo en el paso **HTTPS** del asistente o en **Ajustes**, sección **HTTPS**.

### 5. Servicios: encender, apagar e instalar

Abra **Servicios** en el menú. La pantalla tiene estas partes:

- **Servicios:** los programas que quedan en marcha (servidor web, PHP, bases de datos y correo). Cada tarjeta tiene su botón **Encender** o **Apagar**. Arriba, **Iniciar todo** enciende lo que sus proyectos usan y **Detener todo** lo apaga; cada botón solo aparece cuando puede hacer algo.
- **Complementos:** el servidor FTP y los administradores de bases de datos (**Adminer** y **phpMyAdmin**).
- **Detectados en su equipo:** programas que instaló por otro lado, como un MySQL de otra herramienta. WolfCore Dev solo los muestra: no los enciende ni los apaga.
- **Lenguajes y herramientas:** Node.js, Python, Composer y similares. No se encienden ni se detienen: quedan listos al instalarlos.
- **Sin instalar** (en su propia pestaña, entre **Servicios** y **Versiones**): todo lo que puede añadir cuando lo necesite, con una línea que explica para qué sirve cada cosa. Pulse **Instalar** en la que quiera y elija la versión.

Un servicio aparece como **Encendido** solo cuando su programa está funcionando y su puerto responde. Si todavía no instaló el servidor web ni PHP, arriba verá el botón **Instalar Nginx y PHP**.

Más información en [02 · Panel e Inicio y Servicios](02-panel-y-servicios.md) y [03 · Versiones e instancias](03-versiones.md).

### 6. Pedir ayuda a Zen-Pas

**Zen-Pas** es el asistente de WolfCore Dev. Está en el icono del lobo, abajo a la derecha de la ventana.

- Puede preguntarle cómo usar la aplicación, qué significa un error o una duda de programación.
- También puede pedirle recordatorios, alarmas, temporizadores y notas: «recuérdame llamar a Ana mañana a las 5». Lo deja preparado y **no hace nada hasta que usted pulse el botón**; después le dice dónde quedó.
- El resto no lo cambia ni lo ejecuta: le explica cómo hacerlo usted.
- Para responder necesita un modelo de IA. Puede ser uno local (instale **Ollama** desde **Servicios** y un modelo en **IA**) o un proveedor en la nube que usted configure. Con un modelo en la nube, su pregunta sale del equipo y el panel lo indica.
- Cuando una acción falla, el aviso de error trae el botón **Pedir ayuda a Zen-Pas**: abre el asistente con la pregunta ya escrita, sin enviarla, para que usted la revise. Antes se le quitan las claves y su nombre de usuario.

Los detalles están en [11 · Agentes e IA](11-agentes-ia.md).

### 7. Control remoto (opcional)

**Control remoto** le permite recibir avisos de WolfCore Dev en su teléfono por **Telegram** o **WhatsApp** y controlar sus servicios y proyectos desde un chat privado, con un PIN para lo delicado. Se ve en el menú desde el perfil **Intermedio**; en **Novato** lo encuentra con `Ctrl+K`.

No hace falta para trabajar y puede dejarlo para más adelante. Si lo configura, la pantalla de Telegram lo guía en cuatro pasos (pegar el token del bot, encenderlo, escribirle `/start` y confirmar el chat) y tiene una pestaña **Seguridad (PIN)**. No abre puertos en su equipo: la aplicación solo se conecta a Telegram.

### 8. Dónde ver los errores y cómo reportarlos

- **Doctor:** abra **Doctor** y pulse **Revisar ahora**. Busca los problemas más comunes (puertos ocupados, certificados, el archivo `hosts`, el antivirus…) y le propone cómo arreglarlos. Nada cambia hasta que usted confirme con **Aplicar** en **Confirmar la reparación**.
- **Registros** y **Depuración:** muestran en vivo lo que escriben Nginx, PHP, las bases de datos y su propio código. Se ven en el menú desde el perfil **Intermedio**; en **Novato**, pulse `Ctrl+K` y escriba su nombre.
- **Reportar un problema:** si cree que el fallo es de WolfCore Dev, pulse **Reportar un problema** en **Ayuda** o en **Doctor** (en un aviso de error, **Reportar este problema**). Se abre un formulario con tres preguntas: **¿Qué estaba haciendo?**, **¿Qué esperaba que pasara?** y **¿Qué pasó en realidad?**

Sobre los reportes conviene saber tres cosas:

1. **Son públicos.** Se publican en GitHub y cualquier persona puede leerlos. No escriba contraseñas, claves ni datos de sus clientes.
2. **Nada se envía solo.** El formulario le muestra entero el texto que se va a copiar. **Copiar y abrir GitHub** lo deja en el portapapeles y abre la página de reportes, donde usted lo pega y lo publica. Necesita una cuenta de GitHub, que es gratis.
3. **El resumen técnico es opcional.** Lleva la versión de WolfCore Dev, la de Windows, sus servicios con su versión y los últimos errores. No lleva su nombre de usuario, rutas, nombres ni dominios de sus proyectos, direcciones IP ni correos: lo que parezca privado sale cambiado por marcas como `[ruta]` o `[correo]`. Si no quiere incluirlo, desmarque **Incluir el resumen técnico (recomendado)**.

Doctor, Registros y Depuración se explican en [14 · Doctor, Depuración y problemas](14-doctor-y-problemas.md).

## Ejemplo

Quiere ver un sitio Laravel llamado `mi-tienda` en su equipo, recién instalada la aplicación:

1. En el asistente, deje el perfil **Intermedio** y pulse **Empezar**.
2. Deje **Empezar desde cero**, instale **Nginx**, elija la tecnología **PHP / Laravel** y pulse **Instalar**.
3. En **HTTPS**, pulse **Instalar autoridad local**. En **Primer sitio**, pulse **Omitir este paso**: va a crear el suyo.
4. En **Proyectos**, pulse **Crear proyecto nuevo**, elija **Laravel**, escriba `mi-tienda` y elija la carpeta.
5. En **Resumen**, si algo falta, pulse **Instalar lo que falta**; después, **Crear proyecto**.
6. Pulse **Ver el sitio**: se abre `https://mi-tienda.test`.

## Si algo falla

- **Windows no deja abrir el instalador:** lea el apartado «El aviso azul de Windows (SmartScreen)» de esta guía y compruebe la huella antes de continuar.
- **El navegador dice que no encuentra `mi-tienda.test`:** mire en **Inicio** si aparece **Hay dominios sin registrar en el archivo hosts** y pulse **Corregir**.
- **La página no carga o dice que no se puede conectar:** compruebe en **Servicios** que Nginx y PHP estén **Encendidos**; si no lo están, pulse **Iniciar todo**.
- **Un servicio no enciende:** abra **Doctor** y pulse **Revisar ahora**. Lo más frecuente es que otro programa esté usando su puerto.
- **No encuentra una pantalla:** su perfil puede tenerla oculta. Pulse `Ctrl+K` y escriba su nombre, o cambie el perfil en **Ajustes**, sección **Perfil de uso**.
- **No sabe qué significa un error:** pulse **Pedir ayuda a Zen-Pas** en el aviso, o **Reportar este problema** si cree que es un fallo de la aplicación.

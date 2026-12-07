# 17 · Guía para principiantes

## Para qué sirve

Esta guía es para quien abre **WolfCore Dev** por primera vez y quiere ver su primer sitio funcionando sin leer todo el manual. Explica qué es el programa, cómo crear un primer proyecto (Laravel, WordPress o PHP sencillo), cómo abrir su sitio `.test`, cómo encender y apagar los servicios y dónde mirar cuando algo falla. Cada tema remite al capítulo que lo explica con más detalle.

## Qué es WolfCore Dev

**WolfCore Dev** es una aplicación para Windows que prepara en su propio equipo todo lo necesario para programar páginas y aplicaciones web: un servidor web (Nginx), PHP, bases de datos, correo de prueba y más. Todo funciona en su computadora, sin subir nada a internet, y cada proyecto recibe una dirección propia que termina en `.test` (por ejemplo `mi-tienda.test`), con HTTPS.

Para entender las pantallas, conviene conocer cuatro palabras:

- **Servicio:** un programa que debe estar encendido para que su sitio funcione, como Nginx, PHP o MySQL. Se manejan en **Servicios**.
- **Proyecto:** la carpeta con el código de su sitio. Se manejan en **Proyectos**.
- **Sitio `.test`:** la dirección local de un proyecto, solo visible desde su equipo.
- **Versión:** cada servicio puede tener varias versiones instaladas (por ejemplo PHP 8.3 y 8.4). Se instalan desde **Versiones**.

El glosario completo está en [16 · Glosario](16-glosario.md).

## Paso a paso

### 1. Dejar el entorno listo

La primera vez que abre la aplicación, sin versiones instaladas ni proyectos, se abre solo el **Asistente de primeros pasos**: instala el servidor web, el stack y la autoridad de HTTPS y crea un primer sitio. Si lo usa, puede saltar al paso 4 de esta guía. Los detalles están en [01 · Primeros pasos](01-primeros-pasos.md).

Si prefiere hacerlo a mano, o el asistente no se abrió, instale lo básico desde **Servicios** → **Versiones**:

1. **Nginx** (el servidor web).
2. **PHP** (por ejemplo 8.4).
3. **Composer**, si va a crear un proyecto Laravel.
4. Un motor de base de datos, como **MySQL**, si su proyecto lo necesita.

Después, en **Servicios**, pulse **Iniciar todo**. Más información en [02 · Panel e Inicio y Servicios](02-panel-y-servicios.md) y [03 · Versiones e instancias](03-versiones.md).

### 2. Crear su primer proyecto

#### Laravel o WordPress

1. Abra **Proyectos** en la barra lateral y pulse **Crear proyecto nuevo**.
2. En **Paso 1 · Tipo**, elija **Laravel** o **WordPress**.
3. En **Paso 2 · Datos**, escriba el **Nombre del proyecto** con minúsculas, números y guiones (por ejemplo `mi-tienda`: su dirección será `mi-tienda.test`). Elija la **Carpeta padre** y la **Versión de PHP**.
4. Si le ofrece **Crear una base de datos para el proyecto**, márquela y elija el **Servidor de la base**, que debe estar encendido.
5. En **WordPress**, lea el aviso sobre la huella SHA-1 y marque la casilla de confirmación para continuar.
6. Revise el **Paso 3 · Resumen** y, en **Paso 4 · Creando**, pulse **Crear proyecto**.

Si un paso falla, no se borra nada: pulse **Reintentar el paso**. Los detalles de cada opción están en [04 · Proyectos y sitios](04-proyectos-y-sitios.md).

#### PHP sencillo

Si solo quiere probar una página PHP:

1. Cree una carpeta con un archivo `index.php`, por ejemplo con `<?php echo 'Hola'; ?>`.
2. En **Proyectos**, pulse **Usar carpeta o repositorio existente**, elija la vía **Carpeta** y seleccione esa carpeta.
3. WolfCore Dev detecta el tipo de proyecto y propone una receta. Pulse **Preparar…** en la tarjeta del proyecto y, en el asistente, **Montar proyecto**.

En el **Asistente de primeros pasos**, el paso **Primer sitio** ofrece también una **Página PHP de inicio** que no descarga nada y se crea con un clic.

[CAPTURA: Asistente Nuevo proyecto en el paso Tipo, con Laravel y WordPress entre las opciones]

### 3. Abrir su sitio `.test`

1. Al terminar de crear el proyecto, pulse **Ver el sitio**.
2. Más tarde, vuelva a **Proyectos** y abra el sitio desde la tarjeta del proyecto.
3. En el navegador verá una dirección como `https://mi-tienda.test`.

Para que funcione, Nginx y PHP deben estar encendidos y el nombre debe estar en el archivo `hosts` de Windows. WolfCore Dev lo anota por usted y, cuando hace falta, Windows le pide permiso de administrador (la pantalla **Inicio** muestra **Aplicar hosts pendientes** si quedó algo sin aplicar).

Si el navegador avisa de que el certificado no es de confianza, instale la autoridad de HTTPS desde el **Asistente de primeros pasos** o desde los ajustes de HTTPS (ver [13 · Perfiles y ajustes](13-perfiles-y-ajustes.md)).

### 4. Encender y apagar los servicios

1. Abra **Servicios** en la barra lateral.
2. **Iniciar todo** enciende los servicios que su entorno usa (PHP, Nginx y las bases de datos que sus proyectos necesitan). Nunca abre túneles públicos.
3. **Detener todo** apaga todos los servicios que administra WolfCore Dev y cierra los túneles activos.
4. Cada tarjeta tiene su propio botón **Encender** o **Apagar** para manejar un servicio por separado.
5. Un servicio aparece como **Encendido** solo cuando su programa está funcionando y su puerto responde.

En **Inicio** puede ver cuántos servicios están encendidos de un vistazo.

### 5. Dónde ver los errores

- **Doctor:** abra **Doctor** en la barra lateral y pulse **Revisar ahora**. Busca los problemas más comunes (puertos ocupados, certificados, el archivo `hosts`, antivirus…) y le propone cómo arreglarlos. Nada cambia hasta que usted confirme con **Aplicar** en **Confirmar la reparación**.
- **Registros:** abra **Registros** y elija en la lista la fuente que quiere seguir (Nginx, PHP, una base de datos o `laravel.log`). Las líneas llegan en vivo; puede filtrar por texto, pausar y abrir la carpeta del archivo con **Abrir carpeta**.
- **Depuración:** muestra los volcados de `dump()` o `dd()` de su código y agrupa los errores repetidos.

Los tres se explican en [14 · Doctor, Depuración y problemas](14-doctor-y-problemas.md).

## Ejemplo

Quiere ver un sitio Laravel llamado `mi-tienda` en su equipo:

1. En **Servicios** → **Versiones**, instale Nginx, PHP 8.4, Composer y MySQL, y pulse **Iniciar todo**.
2. En **Proyectos**, pulse **Crear proyecto nuevo**, elija **Laravel**, escriba `mi-tienda` y siga los pasos hasta **Crear proyecto**.
3. Pulse **Ver el sitio**: se abre `https://mi-tienda.test`.
4. Si la página muestra un error, abra **Registros** y elija `laravel.log` para ver qué ocurrió.

## Si algo falla

- **El navegador dice que no encuentra `mi-tienda.test`:** revise en **Inicio** si hay **Hosts pendientes** y pulse **Aplicar hosts pendientes**.
- **La página no carga o dice que no se puede conectar:** compruebe en **Servicios** que Nginx y PHP estén **Encendidos**; si no lo están, pulse **Iniciar todo**.
- **Un servicio no enciende:** abra **Doctor** y pulse **Revisar ahora**. Lo más frecuente es que otro programa esté usando su puerto.
- **No encuentra una pantalla:** pulse `Ctrl+K` para abrir la **Paleta de comandos** y escriba su nombre.

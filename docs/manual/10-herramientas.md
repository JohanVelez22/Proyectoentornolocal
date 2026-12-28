# 10 · Herramientas

## Para qué sirve

La pantalla **Herramientas** reúne utilidades diarias pensadas para desarrolladores que funcionan sin conexión y sin servicios externos, organizadas en 5 secciones (**Código**, **Red**, **Seguridad**, **Archivos y medios** y **Sistema**) y con buscador instantáneo. Solo usan la red las que por su naturaleza lo necesitan y solo cuando usted las acciona: **Cliente HTTP**, **Cliente WebSocket** y **Compartir carpeta o archivo**.

## Paso a paso

1. Abra **Herramientas** en la barra lateral (o pulse `Ctrl+K` y escriba directamente el nombre de la utilidad que busca).
2. Use el campo **Buscar herramienta…** arriba para filtrar al instante por nombre o descripción.
3. Haga clic en cualquier tarjeta: se abre en un panel lateral deslizable (las tarjetas **Comparar**, **QR** y **Guías** contienen varias pestañas dentro del mismo panel). El buscador también encuentra una herramienta por el nombre de sus pestañas.
4. Otras pantallas lo llevan aquí directamente: la paleta `Ctrl+K`, el botón **Ver qué ocupa más** de **Inicio** o el botón **Probar** de la **Guía HTTP**.

[CAPTURA: Pantalla Herramientas mostrando el buscador y las secciones Código, Red, Seguridad, Archivos y medios y Sistema]

### Catálogo completo por sección

Hay **54 tarjetas** repartidas en las 5 secciones (las tarjetas **Comparar**, **SQL**, **Texto**, **Mi red**, **QR** y **Guías** reúnen varias herramientas en pestañas). Cada sección se lista en el orden en que aparece en pantalla.

#### Código

- **Editor de código:** editor ligero con resaltado de sintaxis para archivos de texto de hasta 2 MB. Pulse **Abrir archivo…**, edite y pulse **Guardar**: siempre pide confirmación (**Guardar con copia previa**) y deja antes una copia en la carpeta de datos (la ruta aparece como **Copia previa**). El pie indica **Sin cambios** o **Cambios sin guardar** y la línea y columna del cursor. Casos especiales:
  - Si el archivo parece contener secretos o es de un sitio con **datos reales**, pide escribir el nombre del archivo para confirmar (**Archivo delicado**: **Abrir de todos modos** o **Guardar de todos modos**).
  - Si intenta abrir un `.env`, el editor no lo abre y ofrece el botón **Abrir el .env de la raíz del proyecto**, que lleva al gestor de variables del proyecto (**Variables .env…**); ese botón abre el `.env` de la raíz, que puede no ser el archivo que intentó abrir.
  - Si el archivo mezcla saltos de línea, debe marcar **Acepto normalizar los saltos de línea** (al guardar se convierten todos a LF).
  - Si el archivo es un enlace duro, avisa de que al guardar se rompe ese enlace.
  - Si otro programa lo cambió mientras estaba abierto, aparece **El archivo cambió fuera del editor**: elija **Recargar y descartar mis cambios** o **Sobrescribir…**.
  - Al salir con cambios sin guardar, pide **Descartar cambios** o **Seguir editando**.
  - **IA:** abre a la derecha el panel de IA sin salir del editor. Pida un cambio, revíselo en la pestaña **Cambios de la IA** y ábralo en el editor si quiere retocarlo. Para preguntar solo por unas líneas, selecciónelas y pulse **Ctrl+L**.
- **Editar con IA:** pida un cambio en un proyecto, vea en rojo y verde lo que propone la IA y acéptelo o rechácelo con el proyecto funcionando al lado. Detalle en «Editar con IA (Código)», más abajo.
- **Revisar proyecto:** recorre un proyecto como un visitante y dice qué falla y cómo arreglarlo. Detalle en el capítulo 4.
- **Buscar:** busca texto literal o expresiones regulares en nombres y contenido de un proyecto, carpeta o archivo (omite `node_modules`, `vendor`, `.git` y binarios por defecto, sin seguir enlaces). Elija **Dónde buscar**, el modo (**Nombres**, **Contenido** o **Ambos**) y pulse **Buscar**; cada coincidencia se abre en la línea exacta con **Abrir en el editor** (el editor predeterminado). Los archivos sensibles indican que hay coincidencia pero no muestran su contenido.
- **Comparar** (2 pestañas):
  - **Textos:** compara dos textos o dos archivos lado a lado (hasta 5 MB cada uno) con **Cargar archivo** y **Comparar**.
  - **Carpetas:** compara dos carpetas (**Carpeta A** y **Carpeta B**) sin cambiar nada, listando **Solo en A**, **Solo en B** y **Distintos**, con el diff de cada archivo. Los archivos sensibles (`.env`, claves o datos reales) se marcan como distintos pero no muestran su contenido.
- **Expresiones regulares:** probador con coincidencias resaltadas, grupos de captura, banderas y **Referencia rápida**.
- **JSON:** formatea, valida (indicando línea y columna de error), minifica y muestra el árbol interactivo.
- **SQL** (2 pestañas; detalle en «SQL (Código)», más abajo):
  - **Dar formato:** ordena una consulta, cada parte en su línea.
  - **Datos de prueba:** crea filas inventadas en INSERT, JSON o CSV.
- **Vista previa de Markdown:** escribe Markdown y ve la vista renderizada al lado (el HTML crudo se muestra como texto y las imágenes no se cargan).
- **Cron:** explica una expresión cron en palabras sencillas, la arma con opciones guiadas y muestra sus próximas 5 ejecuciones y la línea para Laravel. Detalle en «Cron (Código)», más abajo.
- **Colores:** pasa un color entre HEX, RGB, HSL y OKLCH, mide el contraste WCAG entre texto y fondo con una muestra real, propone el color accesible más cercano y arma una paleta. Detalle en «Colores (Código)», más abajo.
- **Área de juego:** tiene dos modos. **Editor** ejecuta un fragmento de PHP, JavaScript (Node) o Python en este equipo con el intérprete que tenga instalado (no es un entorno aislado: el aviso lo recuerda). **Retos** son preguntas cortas de **PHP**, **JavaScript**, **Python**, **SQL** y **Git** (16 por lenguaje, en niveles **Fácil**, **Medio** y **Difícil**): **¿Qué imprime?**, **Complete el hueco**, **¿En qué línea está el error?** y **Elija la orden correcta**, con opción múltiple. Tras cada respuesta se marca en verde la correcta (y en rojo la elegida si falló) y aparece la explicación; cada acierto suma 10, 20 o 30 puntos según el nivel y alarga la **Racha**, que vuelve a cero al fallar. El **Récord** (mejores puntos y racha) se guarda solo en este equipo. Los retos no ejecutan nada ni usan internet; las explicaciones están en español y en inglés (en los demás idiomas, en inglés).
- **Texto** (6 pestañas; detalle de las cuatro primeras en «Texto (Código)», más abajo):
  - **Formato:** pasa un texto a mayúsculas, minúsculas, camelCase, snake_case, slug y otros estilos, y cuenta caracteres, palabras, líneas y bytes.
  - **Líneas:** ordena una lista y quita las líneas repetidas o vacías.
  - **HTML:** convierte caracteres especiales en entidades HTML (`<` → `&lt;`) y al revés.
  - **Bases:** un número entero en decimal, hexadecimal, binario y octal.
  - **Lista ↔ comas:** pegue una columna de Excel (una por línea) y obtendrá los valores separados por comas, listos para una consulta SQL o una celda; si pega un texto separado por comas, punto y coma o tabuladores (una fila de Excel), lo vuelve una lista, uno por línea. La dirección se detecta sola (**Invertir dirección** la fuerza y **Dirección automática** la devuelve) e **Intercambiar** pasa el resultado arriba para convertirlo de vuelta. Se quitan los retornos de carro (`\r`) que añade Excel; con varias filas y columnas, cada celda es un elemento. Opciones: separador de salida (coma, coma y espacio, punto y coma, tabulador o salto de línea), comillas (**Automáticas**, ninguna, simples o dobles), **Escapar comillas internas** (`O'Brien` → `'O''Brien'`), **Quitar duplicados**, **Quitar vacíos**, **Recortar espacios**, **Ordenar** y **Envolver en IN ( … ) para SQL**. Con **Automáticas**, en modo SQL se ponen comillas simples salvo que todos los elementos sean números (un código con ceros a la izquierda, como `007`, no cuenta como número). Muestra cuántos elementos hay (y cuántos duplicados o vacíos se quitaron) y **Copiar resultado**. También convierte de vuelta su propio resultado (`IN ('a', 'b')` → lista). Todo ocurre en el equipo, sin conexión.
  - **NIT:** escriba un NIT de Colombia (con o sin puntos, comas o espacios) y verá su dígito de verificación (DV) según la fórmula de la DIAN (pesos 3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67 y 71 de derecha a izquierda, módulo 11) y el NIT completo formateado (`800.197.268-4`), con botones para copiarlo con o sin puntos. Si escribe el NIT con guion y dígito, comprueba si ese dígito es el correcto; **Ver el cálculo** muestra la suma y el residuo. La **cédula no tiene dígito de verificación**: el DV solo existe para el NIT, aunque una persona natural use su cédula como NIT. Todo se calcula en el equipo, sin consultar el RUT.
- **GitHub:** cómo van sus repositorios sin abrir la página (ver más abajo).

#### Red

- **Cliente HTTP:** prueba APIs locales o remotas. Tiene cuatro pestañas:
  - **Petición:** elija el **Método**, escriba la **URL** (puede usar variables como `{{base}}`) y complete **Parámetros**, **Cabeceras**, **Cuerpo** (**JSON**, **Formulario (urlencoded)**, **Multipart (solo texto)** o **Texto sin formato**), **Autenticación** (**Bearer**, **Basic** o **API key**) y **Opciones** (plazo de 1 a 120 segundos; **Ignorar errores de certificado en esta petición**, que es peligroso y solo vale para esa petición). Pulse **Enviar** (`Ctrl+Enter`). La respuesta muestra **Estado**, **Tiempo**, **Tamaño**, **Cuerpo**, **Cabeceras** y **Redirecciones** (hasta 10 MB de respuesta y 10 redirecciones; sin cookies guardadas ni proxy del sistema). Con **Copiar como curl** obtiene el comando equivalente y con **Importar curl** pega uno existente (solo se lee como texto, nunca se ejecuta).
  - **Colección:** las peticiones guardadas con **Guardar en la colección**.
  - **Historial:** las últimas 100 peticiones, con las cabeceras sensibles ocultas como `***`.
  - **Entornos:** variables como `{{base}}` o `{{token}}`; las marcadas como **Secreta** se guardan cifradas. Elija el **Entorno** activo arriba.

  Los secretos (tokens, contraseñas, claves de API) se guardan cifrados en el equipo: la colección, el historial y los entornos solo guardan una referencia. Los sitios `.test` de WolfCore Dev se validan con su propia CA.

- **Puertos y procesos:** lista qué proceso escucha en cada puerto con su PID y direcciones, permite filtrar y finalizar procesos (con confirmación: debe escribir el nombre del proceso; bloquea procesos del sistema y a WolfCore Dev).
- **Cliente WebSocket:** conecta a un servidor `ws://` o `wss://`, envía mensajes y muestra el historial (los últimos 500).
- **Certificados:** emite certificados locales firmados con la CA de WolfCore Dev para cualquier dominio o IP que necesite en pruebas. El `.crt` se guarda donde elija y la clave `.key` junto a él.
- **.htaccess → Nginx:** convierte las reglas de un `.htaccess` de Apache y señala las que no puede convertir con seguridad. Detalle en «.htaccess → Nginx (Red)», más abajo.
- **Compartir carpeta o archivo:** publica una carpeta o un solo archivo con un enlace temporal en internet, de solo lectura (quien tenga el enlace puede ver y descargar, no subir ni cambiar nada), o bien abre una página para **recibir** archivos (ver más abajo). Para compartir:
  1. Elija la carpeta o el archivo con el diálogo de Windows (**Elegir carpeta…** o **Elegir archivo…**). Con un archivo, el enlace lleva directamente a ese archivo y no se ve nada más de su carpeta.
  2. Elija en cuánto tiempo se deja de compartir (**Dejar de compartir en**: **15 minutos**, **1 hora**, **24 horas** —la opción por omisión— o **7 días**) y el **Túnel** (**Cloudflare (rápido, sin cuenta)** o **ngrok (con su token)**). La caducidad la impone el propio servidor: pasada la hora, el enlace responde «410 Gone» sin mostrar nada, aunque el equipo haya estado suspendido; poco después se cierran también el servidor y el túnel.
  3. Pulse **Compartir…** y confirme **Compartir en internet** (la confirmación muestra la ruta exacta y la ruta real con los enlaces resueltos).
  4. Use **Copiar enlace** o el **Código QR del enlace**. La lista de **Accesos** (los últimos 200, solo en memoria) muestra hora, IP, ruta y código de cada visita sin revelar el código secreto. **Dejar de compartir** lo cierra antes de tiempo.

  **Recibir archivos** (apagado por omisión): active **Recibir archivos en vez de compartir**, lea el aviso y pulse **Elegir carpeta de destino…**. Fije el **Tope por archivo (MB)** y el **Tope total (MB)** (100 MB cada uno por omisión), la duración (**Dejar de recibir en**) y el túnel, pulse **Recibir…** y confirme **Abrir la página de subida**. Quien abra el enlace verá una página sencilla para elegir y enviar archivos, con una barra de progreso. Mientras tanto, la ventana muestra el contador (**Archivos: N · X de Y**), la barra de lo usado, **Abrir carpeta** y la tabla de **Archivos recibidos**. **Dejar de recibir** lo cierra antes de tiempo.

  Precauciones de **Recibir archivos**:
  - Lo recibido nunca cae junto a lo que ya hay: WolfCore Dev crea dentro de la carpeta elegida una subcarpeta nueva y vacía (**Recibidos** con la fecha y la hora) y la ventana muestra esa ruta; **Abrir carpeta** abre esa subcarpeta. La carpeta de un sitio o proyecto de WolfCore Dev (o algo dentro) no sirve como destino.
  - Cualquiera que tenga el enlace puede enviarle archivos, y pueden traer virus. No abra nada que no esperaba. Los tipos que pueden ejecutar código al abrirlos (`.exe`, `.msi`, `.bat`, `.ps1`, `.js`, `.lnk`, macros de Office…) aparecen con la etiqueta **Ejecutable**.
  - Cada archivo recibido queda marcado como **llegado de internet** (en Windows, la marca `Zone.Identifier`, la misma de una descarga del navegador), así que Windows, SmartScreen y Office lo tratan con la misma cautela. La marca no incluye el enlace ni su código. Si no se puede poner (por ejemplo, en una memoria USB con FAT32), el archivo se conserva igual y aparece con la etiqueta **Sin marca de internet**: tenga aún más cuidado con él.
  - Los nombres se sanean: no pueden llevar carpetas ni `..`, ni nombres reservados de Windows (`CON`, `NUL`, `COM1`…), ni caracteres que disfrazan la extensión. Nada se sobrescribe: si el nombre ya existe, se añade « (1)», « (2)»… Los nombres que empiezan por punto (`.htaccess`, `.npmrc`…) reciben delante un `_`, y los que Windows abriría o interpretaría solo con mirar la carpeta (`desktop.ini`, `autorun.inf`, accesos directos `.lnk`, `.url`, `.scf`, `.library-ms`…) se guardan con `.txt` añadido y la etiqueta **Renombrado a .txt**. Lo que no llega entero, llega demasiado despacio o termina después del vencimiento se borra. La marca de «llegado de internet» se pone antes de que el archivo tenga su nombre final.
  - Los topes se respetan siempre en el equipo, no solo en la página. La recepción se cierra sola al vencer o al llenarse el tope total. Si queda espacio pero el siguiente archivo no cabe, sigue abierta hasta que venza o usted la cierre. Antes de cada archivo se comprueba el espacio libre del disco y siempre se deja libre 1 GB o el 5 % (lo que sea mayor); si no hay, la subida se rechaza y la ventana lo avisa. El túnel también puede limitar cada envío: con Cloudflare rápido, los archivos de más de unos 100 MB pueden fallar aunque el tope sea mayor.
  - Como destino valen las mismas carpetas que para compartir: no la carpeta de usuario entera, AppData, la carpeta de datos de WolfCore Dev, carpetas del sistema ni carpetas con claves (`.git`, `.ssh`…).

  Se rechazan `.env*`, claves, `.git`, `.ssh`, datos de programas, archivos con secretos, la carpeta de datos de WolfCore Dev, la raíz de una unidad y la carpeta de usuario entera. Los archivos de texto o de tipo desconocido de más de 8 MB no se comparten, porque no se pueden revisar por completo. Un archivo comprimido (`.zip`, `.7z`, `.gz`) se comparte tal cual, sin revisar su interior: si dentro hay un `.env` o claves, se publican. Solo hay una compartición por enlace a la vez y el FTP nunca se comparte por túnel; para la red local, el modo **Red local por FTP** abre un FTP propio, sin cifrar, con usuario y contraseña de la sesión y el mismo vencimiento. Ver también [07 · Túneles y compartir](07-tuneles-y-compartir.md).

- **Mi red** (2 pestañas; detalle en «Mi red y equipos de la red (Red)», más abajo):
  - **Mi red:** cómo sale su equipo a la red, las carpetas que comparte, los equipos de su red local y una prueba de velocidad.
  - **DNS:** los registros de un dominio (A, AAAA, CNAME, MX, TXT y NS) y una revisión sencilla de su SPF y su DMARC.
- **Conexión remota (SSH, escritorio y archivos):** entre a un servidor o VPS con su IP, usuario y contraseña. Con Linux abre una terminal SSH en pestañas y le deja subir y bajar archivos; con Windows abre el Escritorio remoto. Guarda sus servidores por grupos. Ver [Conexión remota (Red)](#conexión-remota-ssh-escritorio-y-archivos-red).
- **WireGuard (VPN):** cree o importe un túnel VPN de WireGuard y actívelo como servicio de Windows, para entrar a una red privada o unir equipos sin exponer nada a internet. La clave privada se genera en el equipo y nunca sale de él. Detalle en «WireGuard (Red)», más abajo.
- **Guías** (3 pestañas):
  - **HTTP:** referencia buscable (**Buscar por número, nombre o texto**) con dos vistas, **Métodos** y **Códigos de estado** (con filtro por **Familia**: 1xx a 5xx). Cada entrada explica sus **Causas comunes** y **Cómo solucionarlo**, y trae un **Ejemplo** que puede copiar (**Copiar el ejemplo**) o abrir en el **Cliente HTTP** con el botón **Probar**; no se envía nada hasta que usted pulse **Enviar**. Los ejemplos apuntan a un servidor de ejemplo que WolfCore Dev levanta solo en `127.0.0.1` (accesible únicamente desde su equipo) mientras usa la guía o el cliente, y que se apaga al salir o tras 10 minutos sin uso.
  - **Túneles:** guía paso a paso de Cloudflare y ngrok con comandos listos para copiar (**Copiar el comando**). Al final, **Túneles a mano: órdenes por herramienta**: escriba su **Puerto local**, su **Sitio (.test)** y una **Carpeta**, elija **cloudflared**, **ngrok**, **Expose** o **Tailscale** y verá, con botón de copiar en cada una, las órdenes para compartir un puerto local, un sitio `.test` (reescribiendo la cabecera Host), una carpeta o archivo (con el servidor de archivos de ngrok o Tailscale, o un servidor estático local en `127.0.0.1` más el túnel), con contraseña (política de tráfico de ngrok, `--basicAuth` de Expose; cloudflared y Tailscale explican su alternativa), abrir un puerto de prueba rápido, ver el estado o el inspector y cerrar. En ngrok 3 se usan archivos de política (`--traffic-policy-file`) porque `--host-header` y `--basic-auth` están obsoletos. Si el puerto, el sitio o la carpeta no son válidos (por ejemplo, una carpeta con comillas o con `$`, `%` o acento grave, que la consola interpretaría), se avisa y las órdenes usan el valor de ejemplo; la barra final de la carpeta se quita. WolfCore Dev no ejecuta ninguna orden. **Probar … en el Cliente HTTP** abre el cliente con la dirección local (sin enviarla) y arriba aparece **Volver a Túneles**, que regresa a la guía en el mismo punto, con la herramienta y los datos que tenía. Lo mismo ocurre con **Probar** de la guía HTTP.
  - **Git:** tiene dos vistas, **Guía** y **Laboratorio**.
    - **Guía:** temas y comandos buscables (**Buscar un tema o comando**) por grupo (**Lo básico**, **Ramas**, **Deshacer**, **Remotos y etiquetas** y **GitHub**), con ejemplos, **Errores comunes** y la marca **Peligroso** en los comandos que pueden hacer perder trabajo. La parte de GitHub es solo explicación: WolfCore Dev no crea cuentas, no inicia sesión en GitHub ni usa tokens desde esta guía. El botón **Practicar en el laboratorio** lleva a la otra vista.
    - **Laboratorio:** un repositorio de práctica y un «remoto» local en una carpeta propia de WolfCore Dev, con el git de su sistema (si no está instalado, dice **Git no está instalado**). No usa internet ni GitHub y no toca sus proyectos ni su configuración de git. Tiene botones de órdenes agrupados (**Lo básico**, **Ramas**, **Guardar y deshacer** y **Remoto local**), **Archivos de práctica** que puede editar (hasta 2000 caracteres), el panel **Salida**, el **Historial** de commits, **Reiniciar laboratorio** (borra solo la carpeta de práctica) y el **Ejercicio guiado: un conflicto**, de 6 pasos (**Ejecutar este paso**, **Empezar de nuevo**), para aprender a resolver un conflicto de merge. Arriba se elige el modo: **Ejercicio guiado** (por omisión) o **Práctica libre**. En el ejercicio guiado se ve **un paso a la vez**: el progreso (**Paso 2 de 6**, una barra y un círculo por paso que se puede pulsar para repasar los hechos), **Qué hace**, **Por qué**, las **Órdenes de este paso** (por ejemplo `$ git switch -c rama-a`) y, justo debajo, **Lo que respondió git** con la salida de cada orden y el **Historial**, sin tener que subir; **Anterior** y **Siguiente** permiten repasar y avanzar. En la práctica libre, la **Salida** y el **Historial** quedan fijos a la vista mientras baja por los botones.

#### Seguridad

- **Contraseñas** (2 pestañas):
  - **Generar:** crea una contraseña segura (longitud de 4 a 256 y mayúsculas, minúsculas, números y símbolos a elegir), con **Copiar** y la medida de su fortaleza debajo.
  - **Fortaleza:** mide una contraseña escrita, localmente, sin enviarla ni guardarla.
- **Cripto:** calcula hashes, codifica/decodifica Base64 y URL, genera UUID y contraseñas seguras e inspecciona tokens JWT localmente (sin verificar su firma).
- **Claves SSH:** muestra sus claves públicas, crea una clave ed25519 nueva sin sobrescribir ninguna y explica cómo llevarla a GitHub (detalle en «Claves SSH (Seguridad)», más abajo).
- **Entorno del sistema:** muestra el PATH, versiones detectadas y variables de entorno (enmascarando las que parecen secretas).

#### Archivos y medios

- **Imágenes:** crea iconos `.ico` con varios tamaños, convierte entre formatos, comprime JPEG/WebP, redimensiona, vectoriza y mejora, mostrando el peso antes y después y sin sobrescribir el original.
  - **Convertir formato:** abre PNG, JPEG, GIF (solo el primer fotograma de uno animado), WebP, BMP, AVIF, ICO y SVG (se convierte en píxeles al tamaño que elija, por su lado mayor) y guarda en **PNG**, **JPEG** (con **Calidad** y un **Fondo para lo transparente**, porque JPEG no tiene transparencia), **WebP** (con calidad o **Sin pérdida**), **GIF** (256 colores como mucho, con transparencia de todo o nada), **BMP** (de 32 bits, que conserva la transparencia, o de 24 sobre el color de fondo) e **ICO** (16, 32, 48, 64, 128 y 256 px, sin agrandar la imagen). **AVIF** aparece solo si este equipo puede crearlo. Puede convertir una imagen o **Elegir varias imágenes…** (hasta 200) y guardarlas **Junto al original** o **En otra carpeta…**: cada copia lleva el nombre del original con la nueva extensión (`foto.jpeg` → `foto.png`) y, si ya existe un archivo con ese nombre, se añade «(1)». Antes de convertir se avisa de lo que se puede perder (transparencia, animación, calidad) y al terminar una tabla muestra cada archivo creado, su peso antes y después y sus notas. Un archivo que falle no detiene los demás. Todo se hace en este equipo, sin internet.
- **ZIP y PDF:** comprime archivos o carpetas a `.zip` y optimiza archivos `.pdf` sin tocar el original.
- **Conversor de documentos:** convierte localmente Word (`.docx` → HTML/Markdown), Excel/CSV (`.xlsx` ↔ `.csv`), Markdown → HTML/PDF, PDF → texto y HTML → PDF en un proceso separado (los formatos `odt`, `pptx` o `doc` aparecen solo si tiene LibreOffice instalado; WolfCore Dev no lo instala).
- **Información de archivo:** muestra ruta, tamaño, tipo MIME, fechas (creación, modificación y último acceso), atributos de solo lectura y oculto, dimensiones de una imagen y los hashes (MD5, SHA-1 y SHA-256, hasta 200 MB) de un archivo, y el tamaño total, el número de archivos y de subcarpetas de una carpeta. Elija un archivo o suéltelo, o suelte una carpeta, en cualquier parte de la ventana (salvo donde otra zona de arrastre, como el editor de código, ya lo gestione). Solo se lee: no se modifica nada. De los archivos sensibles (por ejemplo, `.env` o claves) se muestran los datos, nunca su contenido. En una carpeta, el botón «Abrir en Uso del disco» la analiza allí.
- **Uso del disco:** muestra qué ocupa espacio en una unidad (elija una de **Unidades**) o en una carpeta (**Elegir carpeta…**). Solo lee nombres y tamaños, nunca el contenido; no borra, mueve ni cambia nada. Los botones de unidad muestran la letra (por ejemplo `C:\`) y, al lado, el espacio libre y total y el formato (sistema de archivos y tabla de particiones, por ejemplo `NTFS · GPT`; al pasar el ratón se explica); todos tienen el mismo alto, también **Elegir carpeta…**. La vista principal son las **Barras**: cada carpeta o archivo de la carpeta que se ve, de mayor a menor, con su porcentaje y su tamaño; pulse una carpeta (las marcadas con ›) para entrar y use **Subir un nivel** o la ruta de arriba para volver; el botón de carpeta de cada fila la abre en el Explorador. Al lado, una dona pequeña solo resume el reparto (no se pulsa). Además están el **Mapa** de bloques y otras cuatro vistas: **Árbol** (ordenado por tamaño; lo que pesa menos del 0,5 % del total se resume en **Otros**), **Carpetas** (las 50 con más peso propio), **Archivos** (los 50 más grandes) y **Extensiones** (las 20 que más ocupan). En cada fila puede **Abrir en el Explorador** o **Copiar ruta**. Avisa de lo que no pudo contar (enlaces o uniones que no sigue y carpetas sin permiso; sin permisos de administrador no se leen algunas carpetas del sistema) y de que los tamaños son lógicos, no el espacio realmente ocupado. Debajo, **Liberar espacio** remite a **Limpieza de disco** y a **Versiones sin uso** (en **Servicios**). También se llega desde **Inicio** → **Espacio en disco** → **Liberar espacio** → **Ver qué ocupa más**.
- **Limpieza BOM UTF-8:** detecta y quita la marca de orden de bytes (BOM) de archivos o carpetas, guardando una copia `.bak-bom` de cada uno.
- **QR** (2 pestañas):
  - **QR:** genera códigos QR descargables en PNG desde cualquier texto o enlace de túnel.
  - **Wi-Fi:** genera un QR para conectar dispositivos a su Wi-Fi (advierte que el QR contiene la clave; usted la escribe, WolfCore Dev nunca lee las contraseñas guardadas en el sistema).
- **Captura de pantalla:** captura **Región**, **Ventana** o **Pantalla completa** con editor rápido (**Recuadro**, **Flecha**, **Línea**, **Resaltador**, **Texto**, **Pixelar** y **Ocultar** con relleno sólido; use **Ocultar** para datos sensibles, porque **Pixelar** no es seguro), copiar, **Guardar…** en PNG/JPG o **Enviar al conversor de imágenes**. El atajo global se configura en **Ajustes → Captura de pantalla**.
- **Grabar pantalla (pestaña Grabación de Captura de pantalla):** grabadora propia. Elija **Pantalla completa**, **Una ventana** o **Un área**, y ajuste:
  - **Resolución de salida:** **Original**, **4K (2160p)**, **1440p**, **1080p**, **720p** o **480p**. Se escala manteniendo la proporción y nunca por encima del origen, salvo que active **Agrandar si el origen es más pequeño**.
  - **Cuadros por segundo** (15, 24, 30 o 60) y **Calidad**: la tasa de bits sale de la calidad y del tamaño de salida, y la pestaña muestra el **tamaño estimado por minuto** antes de empezar.
  - **Formato:** **WebM** (VP9/Opus) siempre; **MP4** (H.264/AAC) cuando el motor de la aplicación lo codifica (en Windows sí, sin ffmpeg ni descargas). Si no está disponible, la opción aparece desactivada.
  - **Audio del sistema** (_solo Windows_), **Micrófono** y **Cámara web superpuesta** (la cámara predeterminada, en la esquina y el tamaño que elija; el sistema puede pedir permiso y solo se enciende mientras graba).
  - **Cuenta atrás**, **Ocultar WolfCore de la grabación** (_Windows y macOS_), atajo para detener y topes de duración y tamaño.
  - Antes de empezar se pide **confirmación** con el resumen de lo que se graba. Mientras graba puede **Pausar**/**Reanudar** (el tiempo no cuenta las pausas) y **Detener**. Nada se sube a ningún servicio.
  - Al terminar, la **vista previa** permite **Guardar como…**, y en **Recortar y exportar**: marcar **Inicio** y **Fin** con el reproductor y **Recortar** (el tramo se vuelve a grabar, tarda lo que dura y reemplaza la grabación sin guardar) o **Exportar GIF…** (5, 10 o 15 cuadros por segundo, 320 a 800 px de ancho, hasta 30 s, sin sonido; se codifica sin bloquear la ventana).
  - Resaltar clics y mostrar teclas no está disponible: fuera de la aplicación el sistema no deja leerlos de forma fiable. Como nota al final, la pestaña recuerda la grabadora que trae su sistema (Recortes en Windows, `Cmd + Shift + 5` en macOS, la del escritorio en Linux).

#### Sistema

- **Limpieza de disco:** pulse **Analizar** para ver cuánto ocupan categorías seguras (**Archivos temporales** con más de 24 h, cachés de **Chrome**, **Edge**, **Brave** y **Firefox** **solo con el navegador cerrado**, **Descargas en caché de WolfCore Dev**, **Registros de WolfCore Dev** de más de 30 días y, opcionalmente, **Prefetch de Windows** como administrador), marque las que quiera y pulse **Limpiar lo marcado**; solo se borra lo que usted confirme. Mientras limpia ve el porcentaje, los archivos procesados, el espacio liberado y lo que falta aproximadamente, y puede pulsar **Detener la limpieza**. Los temporales y cachés se borran definitivamente (se regeneran solos); los registros y descargas de WolfCore Dev van a la papelera del sistema. Entre las categorías está **Vaciar la Papelera de reciclaje**: eso borra su contenido de forma **definitiva** y **no se puede deshacer**, por lo que aparece marcada aparte y con su propio aviso. Nunca toca proyectos, bases de datos, respaldos ni `.env`.
- **Optimizar Windows:** tarjeta con cuatro pestañas —**Ajustes** (privacidad, rendimiento visual, servicios y energía), **Programas de inicio**, **Aplicaciones de Windows** (desinstalar apps de la Store) y **Servidores DNS** (cambiar el DNS del equipo)—. Todo pasa por una confirmación nativa; casi todo tiene «Deshacer» (desinstalar apps no, se reinstalan desde la Store). Detalle en «Optimizar Windows (Sistema)», más abajo.
- **Tiempo:** convierte entre _timestamps_ (segundos o milisegundos) y fechas con zonas horarias e ISO 8601.

[CAPTURA: Panel lateral abierto con la herramienta Cliente HTTP probando un endpoint local en https://mi-tienda.test/api/demo]

### Texto a voz (Archivos y medios)

Convierte texto en voz con voces neuronales que funcionan en este equipo (el texto no sale de él). Primero se instala el programa de voz (sherpa-onnx) y luego las voces que quiera, cada una con su tamaño a la vista y su huella SHA-256 oficial:

- **Voces Kokoro** (las más naturales): un solo paquete de unos 350 MB con 14 voces en español, inglés de EE. UU. y del Reino Unido, francés, italiano y portugués de Brasil. Al instalarlo, todas sus voces quedan listas y cada una tiene **Probar voz**.
- **Voces Supertonic** (naturales y ligeras): un paquete de unos 129 MB con 4 voces (dos de mujer y dos de hombre) en los idiomas de la app salvo el chino: español, inglés, francés, portugués, alemán, italiano, ruso, ucraniano, japonés, coreano, hindi, turco, indonesio, polaco y neerlandés. Es más rápido que Kokoro.
- **Voces Piper**: una descarga por voz (de 25 a 115 MB) en español de España, México y Argentina, inglés, portugués, francés, alemán e italiano. La lista se filtra por idioma (por omisión, el de la app) y cada voz lleva una insignia de calidad con color y texto: **verde** alta, **naranja** media y **rojo** baja.

La misma insignia de color se usa en los modelos de IA (ligero, equilibrado, pesado) y en **Salud de discos** (buena, regular, mala).

**Avisos de Salud de discos:** con el aviso «Salud del disco» activado en **Ajustes → Avisos** (y en Telegram, si lo tiene conectado), WolfCore Dev revisa los discos cada 30 minutos y avisa en la campana cuando un disco **pasa a un estado peor** (atención o crítico, es decir, por debajo de «regular») y cuando **se calienta demasiado**: a partir del máximo que declara el fabricante o, si no lo declara, de **70 °C en SSD/NVMe** y **55 °C en HDD**. Cada aviso sale **una vez** por disco y estado: el de temperatura no se repite hasta que el disco baja 5 °C del umbral y han pasado 6 horas. La temperatura solo se conoce cuando Windows la entrega (a menudo, con la lectura de administrador).

**Datos que solo ve un administrador:** Windows entrega la temperatura, las horas de uso y los errores de lectura únicamente a un programa con permisos de administrador. Cuando faltan, cada disco lo explica en un recuadro con el botón **Leer con permisos de administrador** (Windows pide su permiso solo al pulsarlo). Sin esos permisos sí se conocen el modelo, el tipo, la conexión, el tamaño, las particiones y el estado de salud.

**Formato de los discos:** en **Salud de discos**, cada disco lleva una etiqueta con su tabla de particiones (**GPT**, **MBR** o **RAW**; al pasar el ratón o con el foco se explica: GPT es el formato moderno, que admite discos de más de 2 TB y muchas particiones y usan los equipos con arranque UEFI; MBR es el antiguo, limitado a 2 TB y 4 particiones principales; RAW, un disco sin inicializar) y, junto a cada letra de unidad, su sistema de archivos y su etiqueta (por ejemplo `C: (NTFS · Windows)`). Se lee sin permisos de administrador y sin cambiar nada; si Windows no lo da, simplemente no se muestra.

### Voz a texto (Archivos y medios)

Transcribe un archivo de audio o una grabación del micrófono con un motor local (el audio no sale del equipo). Para grabar, pulse **Pulsar para grabar**: el botón se vuelve rojo, aparece **● GRABANDO** y un temporizador; pulse **Detener** (o la tecla **Esc**) para terminar. Una grabación dura como mucho 15 minutos; al llegar al tope se detiene sola. Luego pulse **Transcribir**.

### Imagen a texto (OCR) (Archivos y medios)

Lee el texto de una imagen con Tesseract en este equipo: la imagen no sale de él. Antes de la primera lectura instale al menos un idioma en **Datos de idioma** (descargas opcionales de 7 a 14 MB, comprobadas con su huella oficial; los mismos en Windows, Linux y macOS). Puede marcar hasta tres idiomas a la vez (por ejemplo, español e inglés).

- **De dónde sale la imagen:** **Capturar un área de la pantalla** (la ventana de WolfCore Dev se oculta, usted arrastra sobre el área y el texto se lee solo), **Elegir imagen…**, soltarla en la zona punteada o pegarla con **Ctrl+V** (o **Pegar del portapapeles**). Admite PNG, JPEG, WebP y BMP.
- **Qué hay en la imagen** (modo): **Texto** (párrafos, documentos y capturas), **Código o serial** (claves de producto, números de serie y códigos: se lee sin diccionario y solo con los **Caracteres permitidos**, por omisión `A-Z0-9-`; en **Qué se espera** elija **Letras y números**, **Solo números** o **Solo letras**, y con **Corregir confusiones típicas** se arreglan 0/O, 1/I/l, 5/S y 8/B según lo que espera), **Tabla o columnas** (conserva las columnas alineadas con espacios) y **Una línea**. En el modo código la imagen se lee varias veces (mejorada, en gris y original) y cada carácter se decide por votación.
- **Mejorar la imagen antes de leer** (activado por omisión): amplía el texto pequeño (×2 a ×4), lo endereza si está torcido, quita el ruido, mejora el bajo contraste e invierte el texto claro sobre fondo oscuro (modo oscuro, terminales). **Ver imagen procesada** muestra lo que de verdad lee Tesseract; si el resultado empeora, desmárquelo.
- **Resultado:** el texto se puede corregir, **Copiar** o **Guardar como .txt…**. Las palabras con poca confianza aparecen **resaltadas** para revisarlas (mientras no edite el texto). Con **Copiar el texto al portapapeles al terminar** se copia solo.
- **Códigos QR y de barras:** con **Leer también códigos QR y de barras** se leen QR, EAN, Code 128 y otros; cada uno se puede copiar y, si es un enlace, abrir.
- **Enlaces y contactos:** los enlaces, correos y teléfonos del texto se listan con **Copiar** y, para enlaces y correos, **Abrir** (solo `http`, `https` y `mailto`).
- **Últimas lecturas:** las diez últimas, solo en memoria (no se guardan en disco y se borran al cerrar la app o con **Borrar historial**).
- **Atajo global «capturar y leer»:** desactivado por omisión; al activarlo, `Ctrl+Alt+Mayús+T` abre la selección de un área desde cualquier programa y la lee aquí. Si otro programa ya usa ese atajo, no se activa.

Consejo: para un serial, use el modo **Código o serial** y, si sabe que solo lleva números o solo letras, elíjalo en **Qué se espera**. En fuentes donde el cero y la O mayúscula son casi iguales (Arial, Segoe UI), revise esos caracteres.

### Personalizar terminal (Sistema)

**Herramientas → Sistema → Personalizar terminal** (antes «Prompt de terminal») es una guía con selector de sistema (**Windows**, **macOS** o **Linux**) para dejar el prompt de su terminal con colores, iconos y datos de Git:

- **Windows:** Oh My Posh, con el panel guiado de abajo (instala y escribe el perfil de PowerShell) y, plegados, los pasos con comandos para hacerlo a mano.
- **macOS:** Oh My Zsh. **Linux:** Oh My Zsh u Oh My Bash (elija su shell; si no sabe cuál usa, ejecute `echo $SHELL`). Si usa WSL, elija Linux y siga los pasos dentro de su distribución.
- **Cada guía trae cinco pasos:** requisitos, instalación, fuente Nerd Font, activación con un tema y cómo volver atrás (`uninstall_oh_my_zsh`, `uninstall_oh_my_bash`, quitar el bloque de Oh My Posh o `winget uninstall`).
- **Los comandos son los oficiales y solo se copian:** de Oh My Zsh y Oh My Bash, WolfCore Dev **no ejecuta nada**; usted los pega en su terminal. Algunos descargan y ejecutan un script del proyecto oficial: léalos antes. Enlaces a ohmyposh.dev, ohmyz.sh, github.com/ohmybash/oh-my-bash y nerdfonts.com.

#### Oh My Posh en Windows (panel guiado)

Instala el prompt de Oh My Posh y lo conecta a su perfil de PowerShell.

- **Qué descarga:** solo el programa del release oficial, con su huella SHA-256 comprobada. Si la huella no coincide, no se instala.
- **Qué escribe:** un único bloque entre las marcas de WolfCore Dev en el perfil de PowerShell 7 o de Windows PowerShell, con vista previa, copia con fecha y escritura atómica. «Quitar el bloque» lo elimina. Lo demás del perfil no se toca.
- **Qué debe saber:** una vez escrito, **cada terminal de PowerShell que abra ejecutará `oh-my-posh.exe`** al arrancar. WolfCore Dev nunca ejecuta su perfil, pero su PowerShell sí lo hará. Por eso, justo antes de escribir se vuelve a comprobar el programa; si cambió desde que se instaló, la pantalla muestra un aviso en rojo y no se escribe nada.
- **Orden de los pasos:** **1. Fuente (Nerd Font)**, **2. Tema de Oh My Posh** y **3. Apariencia de Windows Terminal**, de arriba abajo.
- **1. Fuente:** los iconos necesitan una Nerd Font. La lista trae **todas** las fuentes del release oficial de Nerd Fonts (72), cada una con su peso de descarga, su nombre escrito en esa fuente cuando ya está instalada y una muestra; busque por nombre con **Buscar una fuente…** o vea solo las **Instaladas**. Cada zip se comprueba con el SHA-256 que publica GitHub para ese archivo (fijado en la aplicación) y se instala solo para su usuario, sin administrador. Después puede ponerla en Windows Terminal o VS Code con vista previa y **Deshacer**.
- **2. Tema:** todos los temas oficiales de Oh My Posh (el `themes.zip` del mismo release, con su huella), con búsqueda y vista previa simulada.
- **3. Apariencia:** **Efecto acrílico** (fondo translúcido y desenfocado) y **Opacidad** de Windows Terminal, con una muestra aproximada. Se escriben en los valores por defecto de todos los perfiles (`profiles.defaults.useAcrylic` y `profiles.defaults.opacity`) de Windows Terminal o de su versión Preview: primero ve el cambio, se guarda una copia con fecha, la escritura es atómica y solo se tocan esas dos claves; **Deshacer** las devuelve a como estaban. Si Windows Terminal no está instalado o nunca se abrió, lo explica y no crea nada.

### Mi red y equipos de la red (Red)

**Herramientas → Red → Mi red** muestra las carpetas que este equipo comparte, los equipos de su red local (al estilo de Advanced IP Scanner) y una prueba de velocidad. Solo lee y consulta: no hay control remoto ni ejecución en otros equipos.

- **Su conexión** (arriba, sin pulsar nada) dice cómo sale este equipo a la red: el adaptador en uso (Wi-Fi o Ethernet, con su nombre y la velocidad de enlace negociada), el nombre de la red (en una Wi-Fi es el SSID, tal como lo guarda el perfil de red de Windows), la IPv4 con su prefijo y su máscara, la IPv6 global y la de vínculo local si las hay, la puerta de enlace, los servidores DNS, si la dirección es automática (DHCP, con el vencimiento de la concesión) o fija, y el perfil de red (privada o pública). El adaptador en uso es el de la ruta por defecto de menor métrica; los demás adaptadores activos (por ejemplo los virtuales de WSL o Hyper-V) están en **Otras conexiones activas**, y la MAC, el modelo del adaptador y el servidor DHCP en **Más detalles**. Se lee de este equipo, sin permisos de administrador y sin enviar nada a la red. **Copiar IP** copia la IPv4 en uso y **Actualizar** vuelve a leerla.
- **Ver IP pública** es lo único que sale a internet de esta tarjeta y solo al pulsarlo: pregunta a un servicio externo (api.ipify.org, por HTTPS y con un plazo de 5 segundos) con qué IP se le ve en internet. La respuesta se comprueba (tiene que ser una IP) y no se guarda en el disco ni en los registros.
- **Leer la red** usa la tabla ARP de este equipo y no envía nada a la red. **Buscar equipos** pide confirmación y hace un ping a cada dirección de **su propia red /24**, solo si es privada y su perfil de Windows no es público (en una red pública, una VPN o una dirección que no sea privada no se busca y la pantalla explica por qué). Va de 16 en 16, con un máximo de 40 direcciones por segundo, y se puede cancelar. No se prueban puertos.
- **La tabla** trae dirección IP, nombre, MAC, fabricante y estado, y marca **Este equipo** y la **Puerta de enlace**. El estado es **En línea** (respondió al ping) o **Visto en la tabla ARP** (habló con él hace poco pero no contestó: puede estar apagado). El botón de copiar deja la IP en el portapapeles.
- **El nombre** sale del DNS inverso y, si no hay, de NetBIOS (UDP 137) y de mDNS (UDP 5353): una consulta de nombre a cada equipo encontrado, sin instalar nada. El fabricante sale de una tabla pequeña incluida en la aplicación (no se descarga nada); las direcciones aleatorias de los teléfonos salen sin fabricante.

#### DNS de un dominio (pestaña DNS)

La segunda pestaña de **Mi red** responde a «¿a dónde apunta este dominio?» y «¿está bien puesto el correo?» sin abrir una consola.

1. Escriba el dominio en **Dominio** (por ejemplo `example.com`) y pulse **Consultar** o `Intro`. Si pega una dirección web o un correo, se queda solo con el dominio. **Cargar un ejemplo** consulta `example.com`.
2. Arriba verá el dominio consultado y **a qué servidores se preguntó**: son los servidores DNS que ya usa su equipo (los de su router o su proveedor), los mismos a los que pregunta al abrir cualquier página. No se usa ningún servicio aparte y no se guarda nada.
3. **Registros** lista los seis tipos, cada uno con su explicación: **A** (dirección IPv4) y **AAAA** (IPv6) con su TTL en segundos, **CNAME** (alias), **MX** (servidores de correo, ordenados por prioridad: el menor recibe primero), **TXT** (verificaciones y SPF) y **NS** (servidores de nombres). Un tipo sin datos dice **Sin registros**; si el servidor no contestó a ese tipo, **El servidor no respondió**. Cada valor tiene su botón de copiar y **Copiar todo** se lleva la lista entera.
4. **Correo: SPF y DMARC** dice con palabras (**Bien**, **Revisar**, **Problema** o **Sin datos**) cómo está la protección contra la suplantación:
   - **SPF** (un TXT que empieza por `v=spf1`): si falta, si hay más de uno (no es válido) y cómo termina: `-all` rechaza el correo que no venga de la lista (lo recomendado), `~all` lo marca como sospechoso, `?all` no decide y `+all` deja enviar a cualquiera.
   - **DMARC** (el TXT de `_dmarc.` delante del dominio): si falta y qué política pide: `none` solo vigila, `quarantine` manda a no deseado y `reject` rechaza. También dice si pide informes (`rua`).

Qué debe saber:

- Es una revisión **sencilla**: lee los registros y explica lo que dicen. No sigue los `include` ni los `redirect` del SPF, no cuenta sus consultas, no comprueba DKIM (hace falta conocer el selector) y no prueba el envío real de correo.
- Solo acepta **nombres de dominio**: una dirección IP, un texto con espacios o símbolos, o un nombre sin punto (`localhost`) se rechazan antes de preguntar nada. Los dominios con tildes o eñes se convierten solos a su forma internacional (`xn--…`).
- Cada consulta tiene un plazo de 3 segundos y el conjunto, de 8: si su red no deja salir las consultas DNS verá **Ningún servidor DNS respondió a tiempo**.
- Si el dominio no existe, lo dice y no lista nada. Un dominio recién creado o cambiado puede tardar en verse: su servidor DNS guarda las respuestas el tiempo que marca el TTL.
- No hay consulta de **WHOIS** (quién registró el dominio): quedó fuera de esta versión.

### Grabar terminal (Sistema)

**Herramientas → Sistema → Grabar terminal** graba lo que hace en una consola de este equipo, para un tutorial o para enseñar un fallo. No es un vídeo: guarda el texto y los tiempos (formato `.cast` de [asciinema](https://asciinema.org)), así que pesa muy poco y se lee nítido a cualquier tamaño.

1. En **Grabar** elija la **Consola** (PowerShell, CMD, Git Bash…), un **Título** y dónde abrirla: **Mi carpeta**, **Un proyecto** u **Otra carpeta**. Pulse **Abrir y grabar**.
2. Escriba sus órdenes. **Detener y guardar**, o escribir `exit`, guarda la grabación sola. Si el disco falla, no se pierde: pulse **Reintentar**.
3. **Mis grabaciones** las reúne: **Reproducir**, **Subir a asciinema…**, **Guardar copia**, **Cambiar nombre** y **Borrar**. **Importar .cast** añade las que tenga de otro lado.
4. **Cuenta** vincula su cuenta de asciinema. No hace falta para grabar ni para guardar; sirve para que los enlaces no caduquen y pueda administrarlos.

**Se graba todo lo que aparezca en la consola, también las claves que se impriman.** Queda en este equipo y nada se sube solo. Antes de subir, WolfCore Dev busca posibles secretos y avisa.

### Portapapeles (Sistema)

Guarda los últimos 15 textos e imágenes que copie, en cualquier programa, para volver a pegarlos. Viene apagado.

1. Abra **Herramientas → Sistema → Portapapeles** y encienda **Guardar lo que copio**.
2. Con el atajo que muestra la herramienta se abre una ventanita: elija con las flechas e `Intro` y péguelo donde quiera.
3. **Eliminar** quita uno y **Vaciar todo** borra el historial.

Se guarda cifrado en este equipo y nunca sale de él. Lo que un gestor de contraseñas marca como oculto no se guarda.

### Grabador de voz (Archivos)

**Herramientas → Archivos → Grabador de voz** graba su voz y la deja lista para usar, sin enviarla a ningún sitio.

- **Grabar** usa el micrófono que elija, hasta 20 minutos. La barra de nivel se pone roja si el sonido satura. **Abrir audio**, o soltar un archivo, carga uno que ya tenga. Cerrar el panel mientras graba detiene la grabación, apaga el micrófono y conserva lo grabado.
- **Cortar:** arrastre sobre la onda y pulse **Dejar solo esto**, **Quitar esto** o **Silenciar**. **Entrada suave** y **Salida suave** suben y bajan el volumen poco a poco.
- **Quitar ruido de fondo** atenúa zumbidos y soplidos constantes; **Ajustar volumen** lleva la voz a un nivel normal. Todo se puede **Deshacer**.
- **Ecualizador:** elija un estilo (Voz clara, Pódcast, Radio, Cálida, Teléfono) o mueva las seis bandas mientras escucha. Lo que oye es lo que se guarda.
- **Guardar…** crea un archivo **WAV** (sin pérdida, para seguir editando) u **OGG** (unas ocho veces más ligero, para enviar).

### Conexión remota: SSH, escritorio y archivos (Red)

**Herramientas → Red → Conexión remota** reúne lo que hacen Conexión a Escritorio remoto, Remmina y PuTTY: sus servidores guardados en un solo sitio, y cada uno se abre como le toca.

| Elija                    | Para                                 | Qué se abre                                              |
| ------------------------ | ------------------------------------ | -------------------------------------------------------- |
| **Linux o VPS (SSH)**    | Servidores Linux, casi todos los VPS | Una terminal en una pestaña y el panel **Archivos**      |
| **Windows (escritorio)** | Servidores y equipos con Windows     | El Escritorio remoto de su sistema, en su propia ventana |
| **Telnet**               | Equipos antiguos o probar un puerto  | Una terminal sin cifrar                                  |

**Escritorio de Windows**

1. Elija **Windows (escritorio)** y escriba el **Servidor**, el **Usuario** y la **Contraseña**. El puerto habitual es el 3389.
2. En **Pantalla** elija pantalla completa, todos los monitores o una ventana de un tamaño fijo. **Entrar a la sesión de administración del servidor** sirve para administrar un Windows Server cuando sus sesiones están ocupadas.
3. Pulse **Conectar**. En Windows se abre la Conexión a Escritorio remoto; en Linux, FreeRDP o Remmina; en Mac, Windows App. Si falta el programa, se le dice cuál instalar.

El servidor debe tener activado el Escritorio remoto (en Windows: **Configuración → Sistema → Escritorio remoto**; las ediciones Home no lo ofrecen). La contraseña nunca va en la línea de órdenes. Si usted ya tenía una guardada en Windows para ese servidor, se respeta y se le avisa. WolfCore Dev no ofrece VNC.

**Archivos del servidor**

Con una conexión SSH abierta, pulse **Archivos**. Entre en las carpetas con un clic o escriba la ruta; un clic en un archivo lo **baja** al sitio que elija. **Subir archivos** envía los que escoja a la carpeta abierta: si ya hay uno con ese nombre, pregunta antes de reemplazarlo, y el archivo del servidor solo se cambia cuando el nuevo llegó entero. También puede crear carpetas, cambiar nombres y borrar (con confirmación; una carpeta, solo si está vacía). Para pasar una carpeta entera, comprímala antes.

**La terminal**

La conexión la hace WolfCore Dev (no hace falta tener PuTTY ni OpenSSH instalados) y nunca abre una consola de su propio equipo: para eso está **Grabar terminal**.

**Conectar**

1. En **Nueva conexión** elija **Linux o VPS (SSH)** o **Telnet**, escriba el **Servidor** (un nombre como `servidor.ejemplo.com` o una IP, IPv4 o IPv6) y el **Puerto** (22 para SSH y 23 para Telnet por omisión, de 1 a 65535).
2. Con SSH escriba el **Usuario** y elija la **Autenticación**:
   - **Contraseña:** se usa para esa conexión y se olvida. Si marca **Guardar este servidor y recordar la contraseña (cifrada)**, el servidor queda en su lista y la contraseña se guarda cifrada con el almacén del sistema, nunca en la configuración ni en los registros, y **Olvidar la contraseña** la borra.
   - **Clave privada:** pulse **Elegir…** y escoja el archivo (ed25519, ECDSA o RSA, en formato OpenSSH, PEM o PuTTY `.ppk`). Si la clave tiene **frase de paso**, se le pide al conectar en un cuadro aparte y **no se guarda**.
   - **Agente SSH:** usa las claves cargadas en el servicio **OpenSSH Authentication Agent** de Windows o en **Pageant** (PuTTY).
     **Mantener viva la conexión (keep-alive)** envía una señal cada 15 segundos para que un cortafuegos no la corte.
3. Pulse **Conectar**. Cada conexión abre una **pestaña**; puede tener varias a la vez (hasta 12) y cerrarlas con la **×** o con **Cerrar sesión**.

**La huella del servidor (obligatoria)**

- La **primera vez** que se conecta a un servidor SSH aparece **Primera conexión con este servidor** con su **Huella SHA256** y el tipo de clave. Compárela con la que le dé quien administra el servidor (por ejemplo, con `ssh-keygen -lf` en el servidor) y pulse **Confiar y conectar** o **No confiar**. Hasta que no responda, no se envía ninguna credencial. La huella confirmada se guarda en un archivo propio de WolfCore Dev (no toca su `~/.ssh/known_hosts`).
- Si **la huella cambia**, la conexión **se bloquea antes de autenticarse** y aparece **La huella del servidor CAMBIÓ: conexión bloqueada** con la huella guardada y la nueva. Puede ser una reinstalación del servidor, pero también un ataque (alguien haciéndose pasar por él). Solo si quien lo administra le confirma el cambio, pulse **Borrar la huella antigua**, confírmelo y **Reconecte**: se le pedirá confirmar la nueva.

**Telnet no cifra nada.** Todo lo que escriba, también usuarios y contraseñas, viaja en claro por la red; por eso el aviso queda fijo en el formulario y en la pestaña. Úselo solo en redes de confianza, para **probar si un puerto responde** o para hablar con equipos antiguos (routers, impresoras, sistemas heredados).

**En la pestaña:** **Buscar** busca en lo que hay en pantalla y en el historial (5000 líneas); **Copiar** copia la selección y **Pegar** pega el portapapeles (también con **Ctrl+Mayús+C** y **Ctrl+Mayús+V**; **Ctrl+C** sigue interrumpiendo la orden en el servidor). Si lo que pega tiene **varias líneas**, se le pide confirmación antes, porque cada salto de línea puede ejecutar una orden. Los enlaces de la terminal se abren con un clic en su navegador. Si la conexión se cae, **Reconectar** vuelve a abrirla en la misma pestaña (con contraseña, se la vuelve a pedir). Los colores siguen al tema claro u oscuro de la app y la letra es la que tenga configurada para sus terminales (por ejemplo una Nerd Font) o Cascadia/Consolas.

**Servidores guardados:** **Guardar servidor** guarda el nombre, el servidor, el puerto, el usuario, el tipo de autenticación y la ruta de la clave (nunca contraseñas ni frases). Con el campo **Grupo** los ordena por cliente o por entorno, y desde cinco servidores aparece un buscador. **Importar de PuTTY** lee (solo lee) las sesiones SSH y Telnet guardadas en PuTTY y le deja elegir cuáles copiar.

**Grabar la sesión (formato asciinema):** **Grabar** guarda en formato **asciicast v2** (`.cast`, el de [asciinema](https://asciinema.org)) todo lo que aparece en pantalla desde ese momento. Antes se avisa de que **lo que se vea en pantalla, incluidos secretos impresos** (claves, tokens, variables de entorno), quedará en el archivo. La opción **Grabar también lo que escribo** (eventos de entrada) está **desactivada por omisión** porque capturaría lo que escribe sin eco, como las contraseñas. **Detener** muestra la duración y el tamaño; **Guardar .cast…** abre el diálogo de Windows, **Guardar en Mis grabaciones** la deja en **Grabar terminal**, y nunca se sobrescribe un archivo (si ya existe, añade « (1)»). Una grabación tiene un tope de 32 MB: al llegar, se detiene sola y lo grabado se puede guardar igual. Si la conexión se cae mientras graba, lo grabado se conserva para guardarlo.

**Reproductor:** en la pestaña **Reproductor**, **Abrir .cast…** abre una grabación (asciicast v1, v2 o v3, también las hechas con asciinema) con **Reproducir/Pausa**, la barra de **Progreso** para saltar a cualquier punto, **Velocidad** de 0,5× a 4× y **Saltar silencios largos** (las pausas de más de 2 segundos se acortan a 2). Tras guardar una grabación, **Reproducir** la abre aquí directamente.

**Subir a asciinema.org (opcional):** solo al pulsar **Subir a asciinema…** y tras un diálogo que muestra el **Título**, la **Visibilidad** (**No listada** por omisión: solo la ve quien tenga el enlace; también **Privada** o **Pública**) y el **Servidor** (asciinema.org o uno propio con `https`). El diálogo avisa de que la grabación **se publica fuera de este equipo**, y antes revisa el archivo con los mismos patrones de secretos que usa WolfCore Dev en los registros: si encuentra posibles secretos (o teclas grabadas), lo dice. Tras subirla, verá el enlace con **Copiar enlace** y **Abrir**. Nada se sube nunca solo.

- WolfCore Dev se identifica ante asciinema con un **identificador de instalación** que crea la primera vez y guarda cifrado; nunca aparece en registros ni en pantalla. Sin vincularlo, la grabación se sube de forma anónima y el servidor puede borrarla pasado un tiempo. Para guardarla en su cuenta pulse **Vincular con mi cuenta**: se abre en su navegador la página de asciinema donde inicia sesión y asocia este equipo.

**Archivos del servidor y carpetas de red:** con una conexión SSH abierta, **Archivos** muestra dos paneles —el del servidor y el de su equipo— para subir, bajar, renombrar y borrar; si ya existe un archivo con ese nombre, pregunta antes de reemplazarlo. El panel de su equipo abre además **carpetas de red** por su ruta `\\servidor\recurso`: el acceso lo concede Windows, que pide las credenciales en su propia ventana la primera vez, y **WolfCore Dev nunca ve ni guarda su contraseña** (no usa `net use` ni `cmdkey`). Solo se abren las rutas que usted añade a mano y confirma en una ventana del sistema; cada raíz confirmada queda en una lista para volver a abrirla sin repetir la confirmación, y **Quitar** la retira.

Pendiente para más adelante: reenvío de puertos.

### WireGuard (Red)

Un túnel VPN de **WireGuard** para entrar a una red privada o unir equipos, asistido de principio a fin. Está en **Herramientas → Red → WireGuard**.

- **Crear o importar:** **Crear** arma un túnel nuevo (nombre, **Direcciones**, **DNS**, **Endpoint**, **Puerto de escucha** y **Pares** con su clave pública y sus `AllowedIPs`); también puede **importar** un `.conf` existente. Al importar, las órdenes del sistema del archivo (`PostUp`/`PreUp`/`PostDown`/`PreDown`) **se muestran pero no se aplican**, para que usted las revise.
- **La clave privada nunca llega a la pantalla:** se genera en el proceso principal; en la interfaz solo se ven la **clave pública** (con **Copiar**) y la privada **enmascarada**. Se guarda cifrada en el equipo y no sale de él.
- **Activar y desactivar:** cada túnel se enciende o apaga como **servicio de Windows**. Activar pide **permiso de administrador**, y antes se confirma aquí nombrando el túnel y el Endpoint. El estado se ve como **activado**, **desactivado** o **ausente**.
- **Instalar WireGuard:** si el programa no está, se puede instalar de forma **asistida y verificada** (versión oficial fijada, con huella SHA-256 y firma comprobadas, y un permiso de administrador), con el enlace al sitio oficial como alternativa. Cada función lleva su guía de uso.

### Cambiar su dirección IP (Red)

WolfCore Dev ya no incluye «Simular región». El selector «Idioma por país (Accept-Language)» del Cliente HTTP (pestaña **Cabeceras**) sigue escribiendo o reemplazando el encabezado `Accept-Language` de la petición con el valor del país elegido.

#### Guía corta: cambiar de verdad su dirección IP (Proton VPN gratis o Tor)

WolfCore Dev **no integra ninguna VPN ni Tor**: es una guía para que la haga usted por su cuenta y bajo su responsabilidad.

- **Proton VPN (plan gratuito):** cree una cuenta en protonvpn.com, descargue la aplicación para Windows desde ese sitio, inicie sesión y conéctese a uno de los países del plan gratuito. Mientras esté conectada, **todo el equipo** sale por esa red; desconéctela al terminar.
- **Tor:** descargue el Navegador Tor desde torproject.org y úselo solo para navegar. No lo combine con sesiones en las que inicie sesión con su cuenta.
- **Precauciones:** use siempre las páginas oficiales, no instale VPN «gratuitas» de origen dudoso, recuerde que una VPN o Tor pueden infringir los términos de algunos servicios y que no conviene probar pagos reales ni cuentas de producción así.

### Optimizar Windows (Sistema)

**Herramientas → Sistema → Optimizar Windows** es una tarjeta con cuatro pestañas: **Ajustes**, **Programas de inicio**, **Aplicaciones de Windows** y **Servidores DNS**. Cada pestaña dice qué toca y cómo volver atrás; ninguna cambia nada sin una confirmación nativa del sistema.

**Pestaña «Ajustes».** Ajustes **reversibles** de Windows por secciones —**privacidad**, **rendimiento visual**, **servicios prescindibles** y **energía**—, cada uno con su nombre, qué hace y su riesgo.

- **Vista previa primero:** cada ajuste muestra si ya está aplicado y si necesita administrador. **Nada se aplica sin la confirmación nativa** del sistema, que lista exactamente lo que va a cambiar.
- **Reversible y con respaldo:** el núcleo guarda el estado anterior antes de tocar nada, y **Deshacer** lo restaura. La casilla **crear un punto de restauración antes de aplicar** viene **marcada por defecto**; si el punto no se puede crear, se dice por qué y usted decide si seguir.
- **Permisos justos:** los cambios de privacidad y de apariencia (claves del usuario) **no piden administrador**; los de servicios y energía se aplican juntos con **un solo permiso de administrador**. **Reiniciar el Explorador** (para que algunos cambios visuales se vean) es un botón aparte y **nunca automático**.
- **«Alto rendimiento»** (plan de energía) solo viene marcado de antemano si el portátil está **enchufado**.
- **Nunca toca la seguridad del sistema:** ni Defender, ni el Firewall, ni UAC, ni Windows Update, ni SmartScreen, ni el aislamiento del núcleo, ni BitLocker, ni el archivo `hosts`.

**Pestaña «Programas de inicio».** Lista los programas que arrancan con Windows (los de su usuario y, si es administrador, los de todo el equipo) y permite **habilitar** o **deshabilitar** cada uno.

- **Qué toca:** solo el estado de arranque de cada entrada (claves `Run` del registro y la carpeta de Inicio). No borra el programa ni toca sus archivos.
- **Cómo deshacer:** **Deshacer** restaura el estado anterior exacto de cada entrada que cambió (el núcleo lo guarda antes de aplicar).

**Pestaña «Aplicaciones de Windows».** Desinstala de **su** cuenta aplicaciones de la Microsoft Store que no use (como Copilot), de una lista cerrada de apps conocidas.

- **Qué toca:** solo la copia instalada para su usuario de las apps que usted marque. Nunca la propia Tienda, el navegador ni componentes del sistema.
- **Cómo deshacer:** **no hay «Deshacer»**. Para recuperar una app se **reinstala desde Microsoft Store** (hay un enlace directo cuando se conoce).

**Pestaña «Servidores DNS».** Cambia el servidor DNS del equipo, por conexión de red física, a un proveedor conocido (**Cloudflare**, **Google** o **Quad9**) o lo deja en **Automático (DHCP)**.

- **Qué toca:** solo el servidor DNS de las conexiones de red físicas y activas que usted marque (nunca VPN ni adaptadores virtuales). Elige entre direcciones **fijas y conocidas**: usted nunca escribe una IP a mano. El cambio pide **un permiso de administrador** (una ventana de Windows).
- **Cómo deshacer:** antes de cambiar nada, el núcleo guarda el DNS anterior de cada conexión; **Deshacer** lo restaura exactamente (incluido volver a **Automático/DHCP** si era lo que tenía).
- La consulta **DNS de un dominio** de **Mi red** tiene un acceso directo a esta pestaña, y esta pestaña a aquella.

### WSL (Sistema)

**Herramientas → Sistema → WSL** lista las distribuciones de Linux de WSL y abre la **terminal externa que ya configuró en Ajustes** dentro de una de ellas (`wsl.exe -d <distribución> --cd ~`).

- **Qué hace:** ejecuta `wsl.exe --list --verbose` desde System32 (solo lectura; no arranca ninguna distribución) y muestra nombre, estado y versión. Las distribuciones internas de Docker Desktop (`docker-desktop`) se muestran pero no se abren.
- **Instalar:** el paso **Instalar WSL…** ejecuta `wsl.exe --install` (con la distribución elegida o solo el motor) con permisos de administrador, **solo después** de que marque la casilla y confirme en el diálogo; Windows le pide el permiso (UAC). El reinicio, si hace falta, es otra confirmación y se puede cancelar.
- **Opciones de Windows** (siempre visibles, esté como esté WSL): **Abrir Características de Windows** abre `optionalfeatures.exe` de System32 (allí se marcan «Plataforma de máquina virtual» y «Subsistema de Windows para Linux»; si no se puede abrir, lo dice) e **Instalar WSL con PowerShell (administrador)…** pasa por el mismo diálogo de confirmación. Debajo aparece la **orden equivalente** (por ejemplo `wsl.exe --install -d Ubuntu --no-launch`) con **Copiar**, por si prefiere ejecutarla usted en PowerShell como administrador.
- **Puertos:** WSL publica por sí mismo los puertos de una distribución en `127.0.0.1`. WolfCore Dev no abre ni reenvía ningún puerto.

### Home a Pro (Sistema)

**Herramientas → Sistema → Home a Pro** muestra la edición de Windows (lectura de `EditionID` en el registro, sin administrador). Si es **Home**, explica la vía oficial para pasar a Pro y ofrece un botón que abre la pantalla **Configuración › Sistema › Activación** (`ms-settings:activation`), el único enlace que abre.

- En esa pantalla de Windows puede elegir **Ir a Microsoft Store** (comprar la actualización) o **Cambiar clave de producto** (escribir una clave legítima suya). El permiso de administrador y el posible reinicio los gestiona Windows.
- WolfCore Dev **no incluye claves, activadores KMS ni herramientas de terceros, y nunca pide ni guarda claves de producto.** No ejecuta nada más.
- Pasar a Pro es lo que habilita Windows Sandbox (siguiente apartado). WSL funciona también en Home.

### Windows Sandbox

**Herramientas → Windows Sandbox** abre un Windows desechable, vacío o con una carpeta suya: pruebe un instalador, un script o un archivo dudoso y, al cerrarlo, todo lo que pasó dentro se borra. Para abrir un proyecto, use **Abrir en Windows Sandbox** en su tarjeta; el detalle está en [04 · Proyectos y sitios](04-proyectos-y-sitios.md), apartado «7. Windows Sandbox del proyecto».

- **Requisitos:** Windows 10/11 **Pro, Enterprise o Education** (no Home) y la virtualización activada en el BIOS o UEFI. En Windows Home la herramienta explica que no está disponible.
- **Activarlo:** si viene apagado, pulse **Activar Windows Sandbox**: se le enseña la orden exacta, Windows pide permiso de administrador una vez y después hay que reiniciar. El equipo nunca se reinicia solo. Si prefiere hacerlo usted, abajo está **Abrir Características de Windows**, con la casilla que debe marcar; esa guía desaparece cuando ya está activado.
- **Qué hace:** genera un archivo `.wsb` y lo abre tras mostrárselo. La carpeta va en **solo lectura** y sin red, salvo que usted lo cambie; sin GPU virtual, portapapeles compartido ni impresoras.

### Máquina desechable (Linux y macOS)

**Herramientas → Máquina desechable** abre un Linux completo dentro de una ventana, para probar un instalador, un script o un archivo dudoso. Al cerrarla, todo lo que pasó dentro se borra. La pantalla le lleva en cuatro pasos y cada uno se marca solo cuando está listo:

1. **Comprobar el equipo:** hacen falta la virtualización del procesador y 6 GB de memoria. Si en Linux su usuario no tiene permiso para usarla, se le da la orden exacta para copiar.
2. **Instalar QEMU**, el programa libre que hace funcionar la máquina. Se instala una sola vez.
3. **Elegir el sistema:** **Fedora**, **Ubuntu**, **Debian** o **Arch** (este último, solo consola). La imagen se descarga del sitio oficial y se comprueba con su huella antes de usarla. Puede borrarla cuando quiera para recuperar el espacio.
4. **Abrir:** decida si dentro habrá una carpeta suya y si tendrá red. La carpeta entra como una memoria USB de solo lectura, con una copia sin `node_modules`, `vendor` ni `.git` (hasta 450 MB): la máquina nunca toca la original.

- **En los Mac con chip de Apple** puede usar también **UTM**, gratuito: la pantalla trae la guía, con **Ejecutar sin guardar cambios** para que tampoco quede nada.
- **Debian y Arch** no publican esta imagen para procesadores ARM: en esos equipos se ofrecen Fedora y Ubuntu.

### Editar con IA (Código)

Ábrala aquí, con el botón **✦** de la tarjeta del proyecto, que la abre ya en ese proyecto, o con el botón **IA** del **Editor de código**, para tener el código y la IA en la misma ventana.

1. Elija con qué trabajar: **Modelo de IA** (el de su equipo o uno de la nube con su clave) o **Suscripción** (Claude Code, Codex, Gemini CLI o Qwen Code, instalados y con la sesión iniciada).
2. Escriba el cambio que quiere y pulse **Proponer cambios**. Si sabe qué archivos son, elíjalos en **Archivos en los que fijarse**: acierta más y tarda menos.
3. En **Cambios** verá cada archivo: en rojo lo que se quita y en verde lo que se pone. Use **Aceptar** o **Rechazar** en un trozo, en un archivo o en todo. **Nada se escribe en el proyecto hasta que usted lo acepta.**
4. Abra **Vista en vivo** para ver el proyecto funcionando, en tamaño completo, tableta o teléfono. Se recarga al aceptar un cambio. Si la página tiene errores, abajo se dice cuántos, y **Pedir que lo corrija** se los pasa a la IA.
5. Si no le convence, pulse **Deshacer** o pida otro ajuste en la misma conversación. Las anteriores quedan en **Historial**.

Lo que conviene saber:

- Los `.env`, las claves, los certificados y las carpetas de dependencias nunca se leen ni se cambian. Con una IA de la nube, tampoco se comparte un archivo que lleve una clave escrita dentro.
- Con la nube o una suscripción, los archivos que la IA consulta salen hacia ese proveedor; con un modelo de su equipo, nada sale. La primera vez que use un proveedor de la nube se le pide permiso.
- Si otro programa cambia un archivo después de la propuesta, no se pisa: se le avisa y puede volver a pedirlo.
- No ejecuta comandos ni instala nada. Un modelo pequeño sirve para cambios concretos; para cambios grandes use uno más capaz.
- Solo trabaja con archivos de texto de hasta 400 KB.

### GitHub (Código)

Necesita GitHub CLI y su cuenta conectada; si falta, la propia herramienta le deja conectarla.

1. La lista muestra sus repositorios y los que siga, con sus estrellas, problemas y propuestas abiertas. Para seguir otro, escriba `dueño/nombre` o pegue su dirección y pulse **Seguir**. Seguirlo aquí no cambia nada en GitHub. Puede seguir hasta 20.
2. Pulse uno para ver sus cifras: estrellas, descargas, problemas, propuestas, copias, observadores y, si es suyo, las visitas de 14 días. Las pestañas llevan a **Problemas y propuestas**, **Cambios**, **Ramas**, **Versiones** y **Últimas estrellas**. Las descargas cuentan solo los archivos que alguien baja para usar el programa, de las 100 últimas versiones: no suman las firmas, las huellas ni el archivo que cada aplicación lee al buscar actualizaciones. Son descargas, no personas.
3. Pulse un problema o una propuesta para leer la conversación. Para contestar, escriba su respuesta y pulse **Publicar respuesta**: antes de publicarla se le pide confirmación, porque la verá cualquiera que vea el repositorio.

Todo lo demás es solo lectura. Lo consultado se guarda un minuto; **Actualizar** vuelve a preguntar. Desde las **Novedades** de un proyecto, **Ver estrellas, ramas y versiones** abre su repositorio aquí.

### Cron (Código)

Sirve para entender o escribir el horario de una tarea que se repite (el `crontab` de un servidor o el programador de Laravel) sin salir de la app. Todo se calcula en su equipo.

- **Expresión cron:** escriba o pegue cinco campos separados por espacios: minuto, hora, día del mes, mes y día de la semana. Admite `*`, listas (`1,15`), rangos (`1-5`), pasos (`*/5`), nombres en inglés (`JAN`, `MON`) y los atajos `@hourly`, `@daily`, `@weekly`, `@monthly` y `@yearly`.
- **Qué significa:** una frase («Todos los días a las 13:00.») y una tabla con lo que dice cada campo. Si pone a la vez día del mes y día de la semana, avisa de que cron ejecuta la tarea cuando se cumple cualquiera de los dos.
- **Próximas 5 ejecuciones:** en la hora de su equipo (se indica la zona). Tiene en cuenta el cambio de horario: el día en que cambia la hora queda marcado, la hora que ese día no existe no aparece y la que se repite sale dos veces. Si la fecha no existe (un 31 de febrero), lo dice en vez de dejar la lista vacía.
- **Ejemplos comunes:** ocho expresiones corrientes con su significado; un clic carga la que elija.
- **Armar con opciones:** elija cómo se repite (cada cierto número de minutos u horas, todos los días, algunos días de la semana o un día de cada mes) y complete la hora: la expresión se escribe sola.
- **Para el programador de Laravel:** la línea lista para `routes/console.php`. Siempre sale la forma `->cron('…')` y, cuando existe, el método directo (`->dailyAt('13:00')`, `->everyFiveMinutes()`…). Cambie `inspire` por su comando.
- **Lo que no admite:** segundos (un sexto campo) ni la sintaxis de Quartz (`?`, `L`, `W`, `#`); `@reboot` no tiene horario que calcular. En esos casos el mensaje dice qué campo falla y por qué.

### Colores (Código)

Para el trabajo diario con colores de una web: convertirlos, comprobar que el texto se lee y sacar tonos que combinen. Todo se calcula en su equipo. Al abrirla trae un ejemplo (azul sobre blanco) para que vea enseguida cómo funciona.

- **Color del texto** y **Color del fondo:** escriba cada uno en cualquiera de los cuatro formatos (`#2563EB`, `rgb(37, 99, 235)`, `hsl(221, 83%, 53%)` u `oklch(55% 0.21 263)`) o use el cuadro de color de la izquierda. Debajo salen los cuatro formatos, cada uno con su botón de copiar. **Intercambiar texto y fondo** les da la vuelta.
- **Tomar de la pantalla:** el cuentagotas toma el color de cualquier punto de la pantalla (`Esc` cancela). El botón solo aparece si el sistema lo permite.
- **Contraste:** la razón entre los dos colores (de 1:1 a 21:1) y si cumple los cuatro niveles de WCAG: AA y AAA, para texto normal y para texto grande. Cada nivel dice **Cumple** o **No cumple** con palabras, no solo con color, y el número no se redondea a favor (4,49 no cumple 4,5).
- **Así se ve:** un título, un párrafo y un botón pintados con sus dos colores, para juzgarlo con sus propios ojos.
- **Sugerencia:** si no cumple AA (o cumple AA y no AAA), propone el color más parecido que sí cumple: mismo tono, solo cambia la luminosidad lo mínimo. **Usar este color** lo aplica. Con algunos fondos (un gris medio) ningún color llega a AAA, y entonces lo dice.
- **Paleta del color del texto:** una escala de nueve tonos de claro a oscuro y las combinaciones complementaria, análogas y tríada. Un clic en una muestra copia su código.
- **Qué debe saber:** la transparencia (`rgba`, `#RRGGBBAA`) no se tiene en cuenta y se avisa; un OKLCH que la pantalla no puede mostrar se cambia por el más parecido y también se avisa. No reconoce nombres de color como `red`.

### Texto (Código)

Reúne en una sola tarjeta las utilidades de texto. **Lista ↔ comas** y **NIT** son las de siempre (ahora como pestañas: buscarlas por su nombre en el buscador o en la paleta `Ctrl+K` abre directamente su pestaña). Las cuatro pestañas nuevas trabajan en vivo, en su equipo, y traen **Cargar un ejemplo** cuando están vacías.

- **Formato:** escriba o pegue un texto y elija en **Convertir a** el estilo: `MAYÚSCULAS`, `minúsculas`, `Cada Palabra`, `Tipo oración`, `camelCase`, `PascalCase`, `snake_case`, `kebab-case`, `CONSTANT_CASE` o **slug para URL** (sin tildes ni símbolos: «¡Canción de Ñandú!» → `cancion-de-nandu`). Los estilos de nombre se aplican línea a línea, así que puede pegar una lista de nombres de columnas y convertirlos todos a la vez. Arriba verá cuántos **caracteres** (un emoji cuenta como uno), caracteres **sin espacios**, **palabras**, **líneas** y **bytes en UTF-8** tiene el texto.
- **Líneas:** elija el **Orden** (A → Z, Z → A, del final al principio o sin ordenar) y marque **Quitar repetidas**, **Quitar vacías**, **Recortar espacios** o **Sin distinguir mayúsculas**. El orden es el de su idioma (la «ñ» después de la «n») y los números van en orden natural: «item 2» antes que «item 10». Junto al resultado dice cuántas líneas quedan y cuántas quitó.
- **HTML:** **Codificar** cambia `&`, `<`, `>` y las comillas por sus entidades para poder mostrar código en una página; con la casilla también pasa tildes y símbolos a su número (`ñ` → `&#241;`), para archivos que no son UTF-8. **Decodificar** hace lo contrario con las entidades numéricas (`&#233;`, `&#xE9;`) y con las de nombre más habituales (`&amp;`, `&nbsp;`, `&copy;`, `&eacute;`, `&ntilde;`…). Si encuentra una entidad de nombre que no conoce, la deja igual y le dice cuál es: no reconoce las más de dos mil que existen.
- **Bases:** escriba un entero y diga en qué base está escrito. Un prefijo (`0x`, `0b`, `0o`) manda sobre la base elegida, y se admiten espacios y guiones bajos como separadores (`1111 0000`, `1_000_000`). Verá el número en las cuatro bases (el binario, en grupos de cuatro) con un botón para copiar cada una y cuántos bits ocupa. No pierde precisión con números enormes. Solo enteros: no convierte decimales con coma ni muestra el complemento a dos de los negativos.
- **Límite:** un texto de más de 1 MB no se procesa aquí y se avisa; para archivos grandes use el **Editor de código**.

### SQL (Código)

Aquí no se ejecuta nada ni se toca ninguna base de datos: todo es texto en su equipo.

- **Dar formato:** pegue una o varias sentencias. Solo cambian los espacios, los saltos de línea y, si deja marcada **Palabras reservadas en mayúsculas**, esas palabras; los textos entre comillas y los comentarios quedan igual. **Sangría** puede ser de 2 o 4 espacios. No comprueba que la consulta sea correcta.
- **Datos de prueba:** elija las **Columnas** (nombre y tipo; hasta 20), cuántas **Filas** (de 1 a 1000) y el **Formato**: **SQL (INSERT)**, **JSON** o **CSV**. Todo es inventado: los correos usan `example.com` y los teléfonos, números reservados para ejemplos. **Otros datos** genera un juego distinto.

### .htaccess → Nginx (Red)

Pase a Nginx las reglas de un proyecto que venía de Apache. Pegue el contenido del `.htaccess` y copie el resultado dentro del bloque `server { }` de su sitio. Esta pantalla no lee ni cambia ningún archivo.

- **Qué convierte:** el paso a `index.php` de Laravel, WordPress y similares, la redirección a HTTPS y a una dirección con o sin `www.`, quitar la barra final, `RewriteRule` sin condiciones, `Redirect` y `RedirectMatch`, `ErrorDocument`, `DirectoryIndex`, `Options` con `Indexes`, los bloqueos con `<Files>` y `<FilesMatch>`, `Header set`, la caché con `ExpiresByType`, la compresión y la contraseña básica.
- **Qué no convierte:** lo demás aparece en **Líneas sin convertir**, con su número y el motivo, y también como comentario en el resultado. No se inventa un equivalente.
- **Antes de usarlo:** lea **Tenga en cuenta**, si aparece, y compruebe la configuración con `nginx -t`.

### Claves SSH (Seguridad)

Una clave SSH le deja entrar a GitHub o a un servidor sin escribir la contraseña. Tiene dos partes: la **pública**, que se comparte, y la **privada**, que nunca debe salir de su equipo. Esta herramienta solo lee y muestra claves públicas: la privada no se abre, no se muestra y no se envía a ningún sitio.

- **Sus claves públicas:** lista los archivos `.pub` de su carpeta `.ssh` (la ruta aparece arriba), con el tipo, la etiqueta, la huella `SHA256` y **Copiar clave pública**. Si junto a una pública no está su privada, lo dice. **Actualizar** vuelve a leer la carpeta.
- **Crear una clave nueva:** crea una clave **ed25519**. Elija el **Nombre del archivo** (propone `id_ed25519` o el primero libre) y, si quiere, una **Etiqueta** (por ejemplo, su correo) y una **Frase de contraseña** (8 caracteres o más, escrita dos veces).
  - **Nunca sobrescribe:** si ya existe una clave con ese nombre, no toca nada y le pide otro nombre.
  - **La frase:** protege la clave privada si alguien la copia. Se la pedirán cada vez que use la clave; no se guarda en ningún sitio y no se puede recuperar.
  - **Quién la crea:** sin frase, el `ssh-keygen` de Windows (el de `System32\OpenSSH`, nunca otro). Con frase la crea WolfCore Dev por dentro, porque `ssh-keygen` solo acepta la frase escrita en la línea de órdenes, donde otros programas del equipo podrían verla. Si su Windows no trae `ssh-keygen`, la crea siempre WolfCore Dev.
- **Cómo usarla en GitHub:** los cuatro pasos, con la dirección de la página de GitHub y la orden `ssh -T git@github.com` listas para copiar. Si su clave no se llama `id_ed25519`, indíquela con `ssh -i` o en su archivo `config`.
- **Qué no hace:** no borra ni cambia claves, no edita `config` ni `known_hosts`, no añade la clave a `ssh-agent` ni la sube a GitHub por usted.

## Ejemplo

Quiere probar un endpoint local, inspeccionar su JSON y capturar una pantalla para enviarla al equipo ocultando un token:

1. Pulse `Ctrl+K`, escriba `Cliente HTTP` y haga una petición `GET` a `https://mi-tienda.test/api/productos`.
2. Copie la respuesta y ábrala en **Herramientas → Código → JSON** para navegar el árbol.
3. Abra **Herramientas → Archivos y medios → Captura de pantalla**, elija **Región**, use la herramienta **Ocultar** sobre cualquier dato privado y pulse **Guardar…**.

## Si algo falla

- **Limpieza de disco bloquea la caché de Edge o Chrome:** cierre por completo el navegador (en Edge desactive también el inicio rápido y las extensiones en segundo plano) y pulse **Analizar** de nuevo.
- **El Editor de código avisa que el archivo cambió fuera del editor:** otro programa lo modificó mientras estaba abierto; elija **Recargar y descartar mis cambios** o **Sobrescribir…** (guarda copia previa del contenido en disco).
- **El Laboratorio Git dice «Git no está instalado»:** instale Git en Windows y vuelva a abrir la pestaña; WolfCore Dev no instala Git automáticamente.
- **Compartir carpeta o archivo rechaza una ruta:** elija una carpeta más específica; no se pueden compartir la raíz de una unidad, la carpeta de usuario entera, la carpeta de datos de WolfCore Dev ni archivos con secretos. Si dice que ya hay algo compartido, pulse **Dejar de compartir** primero: solo hay una compartición a la vez.
- **Uso del disco avisa «No se pudo leer» en algunas carpetas:** son carpetas sin permiso (por ejemplo, del sistema); la herramienta solo lee y no pide administrador, así que esos tamaños no se cuentan.
- **No funciona el atajo global de Captura de pantalla:** revise **Ajustes → Captura de pantalla**; el atajo está desactivado por defecto o podría estar ocupado por otro programa.
- **Imagen a texto lee mal un serial o un texto pequeño:** elija el modo **Código o serial**, deje marcado **Mejorar la imagen antes de leer** y mire **Ver imagen procesada**; si la imagen es muy pequeña o borrosa, capture un área más grande (con más zoom en pantalla).

# Novedades de WolfCore Dev 1.0.1

Todo lo que cambia de la versión 1.0.0 a la 1.0.1, explicado en lenguaje sencillo y agrupado por áreas: primero lo nuevo de cada una y después lo que se corrigió. Cada mejora que se puede ver en pantalla lleva su captura en tema **oscuro** y **claro**.

> Todas las capturas usan datos **ficticios**: proyectos `.test`, carpetas `C:\Proyectos\demo`, y claves, cuentas y repositorios que no existen. No sale nada de ningún equipo real.

**Si instaló la 1.0.1 antes de la tarde del 25 de diciembre:** ese día se volvió a publicar con tres arreglos más (los botones de icono, la tarjeta de «Traducir y explicar» y el nombre «Revisar proyecto»). Como el número es el mismo, la aplicación no avisa: descargue el instalador e instálelo encima. Sus proyectos y datos se conservan.

## Índice

- [Proyectos](#proyectos)
- [Revisar proyecto](#revisar-proyecto)
- [Inteligencia artificial](#inteligencia-artificial)
- [Bases de datos](#bases-de-datos)
- [Herramientas nuevas y mejoradas](#herramientas-nuevas-y-mejoradas)
- [Ajustes, control remoto y contenedores](#ajustes-control-remoto-y-contenedores)
- [Mejoras por dentro](#mejoras-por-dentro)

## Proyectos

### Reparar todo, con informe

El botón **Reparar todo** aparece siempre que un proyecto tiene algo que arreglar: falta una versión, un servicio que usa está apagado (su base de datos, su PHP, Nginx…) o uno de sus procesos se paró. Al pasar el ratón dice qué va a hacer.

| Tema oscuro | Tema claro |
| --- | --- |
| ![El botón Reparar todo dice qué hará, oscuro](capturas/reparar-boton-oscuro.png) | ![El botón Reparar todo dice qué hará, claro](capturas/reparar-boton-claro.png) |

Al terminar muestra un informe: qué encontró, qué hizo con cada cosa y si el proyecto ya abre.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Informe cuando todo se arregló, oscuro](capturas/reparar-informe-oscuro.png) | ![Informe cuando todo se arregló, claro](capturas/reparar-informe-claro.png) |

Si algo no se pudo arreglar, dice qué fue y por qué. El informe se puede copiar para pedir ayuda.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Informe cuando algo queda pendiente, oscuro](capturas/reparar-informe-falla-oscuro.png) | ![Informe cuando algo queda pendiente, claro](capturas/reparar-informe-falla-claro.png) |

### Franja verde o roja

Los proyectos **sin datos reales** llevan una franja verde a la izquierda, como la roja que ya llevaban los que sí los tienen. Así se distinguen de un vistazo.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Franjas verde y roja en la lista de proyectos, oscuro](capturas/proyectos-franja-oscuro.png) | ![Franjas verde y roja en la lista de proyectos, claro](capturas/proyectos-franja-claro.png) |

### Correcciones en Proyectos

**Versiones que faltan.** Una versión fijada que no está instalada ahora lo dice, y «Aplicar» explica por qué no se puede pulsar. El aviso lleva a «Reparar todo», que la instala, en vez de repetir un botón aparte.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Versión sin instalar y motivo de Aplicar, oscuro](capturas/versiones-falta-oscuro.png) | ![Versión sin instalar y motivo de Aplicar, claro](capturas/versiones-falta-claro.png) |

**Compartir, alineado.** Túnel, Red local y FTP quedan en la misma línea, y «Compartir una carpeta o un archivo» va a la derecha, como los demás botones.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Sección Compartir de un proyecto, oscuro](capturas/compartir-oscuro.png) | ![Sección Compartir de un proyecto, claro](capturas/compartir-claro.png) |

**El mismo nombre en todas partes.** El botón y el menú de cada proyecto dicen **Revisar proyecto**, como la herramienta que abren.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Menú de un proyecto, oscuro](capturas/revisar-proyecto-menu-oscuro.png) | ![Menú de un proyecto, claro](capturas/revisar-proyecto-menu-claro.png) |

**Botones de icono con su color de siempre.** Los de cada proyecto y los de memoria y disco, arriba, conservan el color del texto del tema. En la primera edición de la 1.0.1 salían en turquesa, o en rosado con un tema turquesa. La captura clara usa justamente un tema turquesa.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Botones de icono neutros, oscuro](capturas/botones-neutros-oscuro.png) | ![Botones de icono neutros, claro](capturas/botones-neutros-claro.png) |

**El detalle se pliega solo.** Si abre el detalle de un proyecto y se va a otra sección sin usar nada de él, al volver lo encuentra plegado. Si lo usó (por ejemplo, para ir a su base de datos), sigue abierto para continuar donde estaba. *(Es un comportamiento: no tiene captura propia.)*

## Revisar proyecto

### Tres pestañas en un solo sitio

**Revisar proyecto** reúne lo que ayuda a dejar un proyecto a punto. La pestaña **Funcionamiento** recorre el sitio como un visitante y avisa de páginas rotas, enlaces caídos y problemas al cargar. Puede iniciar sesión antes y guardar capturas de evidencia. No envía formularios ni borra nada.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Las tres pestañas de Revisar proyecto, oscuro](capturas/revisar-proyecto-oscuro.png) | ![Las tres pestañas de Revisar proyecto, claro](capturas/revisar-proyecto-claro.png) |

### Auditar seguridad

Busca fallos de seguridad conocidos en un proyecto local y entrega un informe ordenado por gravedad (crítico, alto, medio, bajo), con dónde está cada cosa y qué hacer.

- **En el código:** inyección de SQL y de comandos, secretos escritos en el código, `.env` subido al repositorio, depuración activada, CORS abierto y contraseñas débiles o de ejemplo.
- **En el sitio en marcha, si usted lo deja:** archivos expuestos como `.env`, listados de carpetas, cabeceras y cookies de seguridad que faltan, errores de SQL y versiones a la vista.

Solo lee: nunca ejecuta nada, nunca toca su base de datos y solo mira direcciones de su propio equipo. Puede guardar capturas como evidencia y borrarlas después. Los secretos se tapan en el informe, que se puede copiar para pedir ayuda.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Informe de seguridad por gravedad, oscuro](capturas/auditar-seguridad-oscuro.png) | ![Informe de seguridad por gravedad, claro](capturas/auditar-seguridad-claro.png) |

### Auditorías propias en archivos `.md`

Cada proyecto puede tener sus propias comprobaciones en archivos `.md` dentro de `.wolfcore/auditorias/`, sin tocar el programa. Cada una pide una ruta del propio sitio local y mira la respuesta, solo en lectura y nunca hacia otro equipo ni otro puerto. Los resultados salen en su bloque, con su nivel, qué se encontró y cómo arreglarlo.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Bloque de auditorías propias del proyecto, oscuro](capturas/revisar-seguridad-oscuro.png) | ![Bloque de auditorías propias del proyecto, claro](capturas/revisar-seguridad-claro.png) |

### Recorridos

Pruebas que recorren el sitio local como lo haría una persona: ir a una página, escribir en un campo, pulsar un botón, comprobar que aparece un texto. Cada paso deja una captura y, si algo falla, dice en cuál y cómo arreglarlo. Se corren de uno en uno o todos, y se crean a mano o **con IA**. Las credenciales de prueba se guardan cifradas aparte, nunca dentro del archivo.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Un recorrido con todos sus pasos, oscuro](capturas/recorridos-oscuro.png) | ![Un recorrido con todos sus pasos, claro](capturas/recorridos-claro.png) |

### Probar con IA

Dentro de Recorridos, describa con sus palabras lo que quiere probar («ir a /acceder, escribir el correo y la clave, pulsar Entrar y comprobar que aparece Panel») y la IA conduce el navegador paso a paso. Usa su modelo local, con un tope de tiempo y su confirmación.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Describir una prueba con palabras, oscuro](capturas/probar-ia-oscuro.png) | ![Describir una prueba con palabras, claro](capturas/probar-ia-claro.png) |

## Inteligencia artificial

### Editar con IA: ver lo que hace, en vivo

Mientras trabaja, enseña qué está haciendo (pensando, leyendo, editando tal archivo, revisando), su plan paso a paso y los cambios según aparecen. Si el modelo dice que cambió algo sin hacerlo, se le pide que lo haga y, si no, se le avisa a usted.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Plan, pasos y cambios en vivo, oscuro](capturas/editar-ia-en-vivo-oscuro.png) | ![Plan, pasos y cambios en vivo, claro](capturas/editar-ia-en-vivo-claro.png) |

### Editar con IA: revisar cambio a cambio

«Cambio 3 de 12», con **Anterior** y **Siguiente** (Alt+↑/↓ o F7). La vista baja sola a cada cambio y, al aceptar o rechazar uno, pasa al siguiente. Lo propuesto se puede retocar a mano antes de aceptarlo, y lo rechazado desaparece en vez de quedar tachado. Ctrl+Z y Ctrl+Y deshacen y rehacen lo decidido.

Atajos nuevos: Alt+Mayús+Intro rechaza el cambio actual; Ctrl+Intro acepta todo lo pendiente y Ctrl+Mayús+Retroceso lo rechaza.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Revisión de los cambios uno a uno, oscuro](capturas/editar-ia-revision-oscuro.png) | ![Revisión de los cambios uno a uno, claro](capturas/editar-ia-revision-claro.png) |

### Editar con IA: comentar un cambio

**Comentar** le dice a la IA qué quiere distinto en un cambio concreto.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Escribir un comentario sobre un cambio, oscuro](capturas/editar-ia-comentar-oscuro.png) | ![Escribir un comentario sobre un cambio, claro](capturas/editar-ia-comentar-claro.png) |

Los comentarios se juntan sobre el cuadro del mensaje y se envían en el siguiente, con su archivo y su código. Se puede enviar sin escribir nada más.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Comentarios listos para enviar, oscuro](capturas/editar-ia-comentarios-oscuro.png) | ![Comentarios listos para enviar, claro](capturas/editar-ia-comentarios-claro.png) |

### Editar con IA: plegar y desplegar todo

Cuando hay varios archivos, **Plegar todo** los deja en una línea cada uno y **Desplegar todo** los vuelve a abrir.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Archivos plegados, oscuro](capturas/editar-ia-plegar-oscuro.png) | ![Archivos plegados, claro](capturas/editar-ia-plegar-claro.png) |

### Editar con IA: Modo aprender

Con el interruptor **Modo aprender**, cada cambio explica en palabras sencillas qué hace, por qué y por qué es buena opción.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Explicación de cada cambio, oscuro](capturas/editar-ia-aprender-oscuro.png) | ![Explicación de cada cambio, claro](capturas/editar-ia-aprender-claro.png) |

También puede seleccionar o pegar código y pedir que le digan qué hace.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Explicación de un código pegado, oscuro](capturas/editar-ia-explicar-oscuro.png) | ![Explicación de un código pegado, claro](capturas/editar-ia-explicar-claro.png) |

### Crear imágenes

Herramienta nueva para generar imágenes con IA: descripción, tamaño y estilo, con galería e historial. Se copian, se descargan o se envían a la papelera, y puede subir una imagen para que el modelo la modifique. Funciona con:

- **Gemini (Nano Banana)** y **OpenAI**, con su clave, que se guarda cifrada.
- **Stable Diffusion WebUI** y **ComfyUI** en su propio equipo, sin clave.
- **Ollama**, si el modelo sabe trabajar con imágenes.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Herramienta Crear imágenes, oscuro](capturas/crear-imagenes-oscuro.png) | ![Herramienta Crear imágenes, claro](capturas/crear-imagenes-claro.png) |

El **Chat** también crea imágenes cuando se le piden, en los 16 idiomas. La primera vez que un proyecto usa un proveedor de nube, pide confirmar el aviso.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Pedir una imagen en el Chat, oscuro](capturas/chat-imagen-oscuro.png) | ![Pedir una imagen en el Chat, claro](capturas/chat-imagen-claro.png) |

### Traducir y explicar

En el editor de código, los registros, los errores y los terminales, un botón pide a la IA que explique en lenguaje llano y en su idioma lo que está mirando. Si el modelo sale a la nube y usted no lo ha aceptado, no envía nada.

**Corregido:** la tarjeta con el resultado ya no se sale por la derecha del panel.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Un error explicado, con su tarjeta dentro del panel, oscuro](capturas/traducir-explicar-oscuro.png) | ![Un error explicado, con su tarjeta dentro del panel, claro](capturas/traducir-explicar-claro.png) |

### IA local: Su equipo

La memoria dice ahora su **tipo** (DDR4, DDR5…) y su **frecuencia**.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Memoria con tipo y frecuencia, oscuro](capturas/ia-equipo-oscuro.png) | ![Memoria con tipo y frecuencia, claro](capturas/ia-equipo-claro.png) |

### Corrección: secretos en las direcciones

El Chat y «Editar con IA» quitan también los secretos que van dentro de una dirección web, como los webhooks de Slack y Discord o los tokens de GitLab, antes de enviar nada al modelo. *(Ocurre por dentro: no tiene captura.)*

## Bases de datos

### Herramientas para ver sus datos

Un solo bloque reúne el Explorador de datos, phpMyAdmin, Adminer, pgAdmin y DBeaver, con el mismo aspecto y los mismos botones: Instalar, Abrir o Reparar. Cada tarjeta dice para qué sirve y con qué motores funciona, y solo aparece con los que le corresponden. «Abrir» lleva a la base elegida cuando la herramienta lo permite, sin que la contraseña pase por la dirección.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Bloque con todas las herramientas, oscuro](capturas/herramientas-datos-oscuro.png) | ![Bloque con todas las herramientas, claro](capturas/herramientas-datos-claro.png) |

### Explorador de datos

Integrado, sin instalar nada, para MySQL, MariaDB y PostgreSQL. Muestra las tablas y sus filas por páginas, con filtros por columna, y copia las filas o el resultado. Está en los 16 idiomas y la contraseña no pasa por la ventana.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Tablas y filas de una base, oscuro](capturas/explorador-datos-oscuro.png) | ![Tablas y filas de una base, claro](capturas/explorador-datos-claro.png) |

La pestaña **Consulta SQL** trabaja en solo lectura: el servidor rechaza cualquier escritura. Con **Permitir escritura**, una sentencia que cambie datos pide confirmación en una ventana del sistema que dice cuántas filas afecta; si no la confirma, no se aplica nada.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Una consulta y su resultado, oscuro](capturas/consulta-sql-oscuro.png) | ![Una consulta y su resultado, claro](capturas/consulta-sql-claro.png) |

### DBeaver con un clic

**DBeaver Community** se instala desde su tarjeta, con su progreso. En Windows es el paquete portátil oficial, comprobado con su huella SHA-256, sin instalador ni permisos de administrador. Se abre sin pasar la contraseña por la línea de órdenes. En Linux y macOS, si no está instalado, le lleva a dbeaver.io y, mientras tanto, al Explorador de datos.

| Tema oscuro | Tema claro |
| --- | --- |
| ![DBeaver instalándose, oscuro](capturas/dbeaver-instalar-oscuro.png) | ![DBeaver instalándose, claro](capturas/dbeaver-instalar-claro.png) |

### pgAdmin: abrir

Con PostgreSQL, **Abrir** lanza el pgAdmin que viene dentro, comprobado con su huella SHA-256 y sin pasar la contraseña por la línea de órdenes.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Tarjeta de pgAdmin con PostgreSQL, oscuro](capturas/pgadmin-abrir-oscuro.png) | ![Tarjeta de pgAdmin con PostgreSQL, claro](capturas/pgadmin-abrir-claro.png) |

### pgAdmin: reparar

Si a una instalación anterior le falta un archivo de pgAdmin, el botón pasa a **Reparar** y lo arregla reinstalando PostgreSQL, sin tocar sus bases ni sus datos.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Aviso antes de reparar pgAdmin, oscuro](capturas/pgadmin-reparar-oscuro.png) | ![Aviso antes de reparar pgAdmin, claro](capturas/pgadmin-reparar-claro.png) |

### pgAdmin en Linux y macOS

Si el sistema no tiene pgAdmin pero sí Docker o Podman, se abre en un **contenedor** con la imagen oficial, visible solo desde su equipo. Le muestra la dirección y las credenciales para copiarlas, y un botón **Detener**. La contraseña se genera al azar y se guarda cifrada. Si no hay ni una cosa ni la otra, le lleva a pgadmin.org y, mientras tanto, al Explorador de datos.

| Tema oscuro | Tema claro |
| --- | --- |
| ![pgAdmin en un contenedor, oscuro](capturas/pgadmin-contenedor-oscuro.png) | ![pgAdmin en un contenedor, claro](capturas/pgadmin-contenedor-claro.png) |

## Herramientas nuevas y mejoradas

### Crear scripts

Scripts `.ps1`, `.bat` y `.cmd` para Windows, `.sh` para Linux, y `.sh` o `.command` para macOS. Puede describir lo que necesita y que lo escriba la IA, o partir de una plantilla: copia diaria de una base, base con datos inventados, auditoría estilo Red Hat que solo lee, limpieza de temporales, respaldo de una carpeta, comprobar un sitio web o informe del equipo. Avisa de las líneas delicadas y le da la orden para programarlo cada día, sin programar nada por su cuenta.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Un script con el aviso de líneas delicadas, oscuro](capturas/crear-scripts-oscuro.png) | ![Un script con el aviso de líneas delicadas, claro](capturas/crear-scripts-claro.png) |

### Crear scripts: sus propias plantillas

Créelas, edítelas, renómbrelas, bórrelas o guarde cualquier script como plantilla. Se **importan y exportan** en un archivo para compartirlas. Cada una guarda una versión por tipo de script; si falta la que necesita, ofrece usar la que existe o pedir a la IA que la adapte.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Plantillas incluidas y propias, oscuro](capturas/crear-scripts-plantillas-oscuro.png) | ![Plantillas incluidas y propias, claro](capturas/crear-scripts-plantillas-claro.png) |

### Crear scripts: consola de prueba

Muestra línea a línea lo que haría el script: lo que escribe, las variables que guarda, las órdenes que ejecutaría y cuáles son delicadas. Tiene el aspecto de Símbolo del sistema, PowerShell o Bash, y acepta los argumentos que usted escriba. Es una simulación: no ejecuta nada.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Simulación de un script, oscuro](capturas/crear-scripts-consola-oscuro.png) | ![Simulación de un script, claro](capturas/crear-scripts-consola-claro.png) |

### Crear scripts: convertir en .exe

En Windows, convierte el `.bat`, `.cmd` o `.ps1` en un programa `.exe` con el icono que elija, sin descargar nada.

**Corregido:** el `.exe` creado a partir de un `.bat` o `.cmd` funciona en cuentas de Windows con espacios o paréntesis en el nombre, como «Juan (casa)», y rechaza argumentos con símbolos especiales de `cmd`.

| Tema oscuro | Tema claro |
| --- | --- |
| ![El .exe recién creado, oscuro](capturas/crear-scripts-exe-oscuro.png) | ![El .exe recién creado, claro](capturas/crear-scripts-exe-claro.png) |

### Revisar archivo

Arrastre un archivo y le dice si está **limpio**, es **sospechoso** o es **malicioso**, y por qué. Junta su huella SHA-256, el antivirus de su equipo (Microsoft Defender en Windows; ClamAV en Linux y macOS, si está), VirusTotal y señales de engaño como «factura.pdf.exe», macros de Office o programas descargados de internet. Solo se envía la huella; subir el archivo pide su confirmación. Puede mandarlo a la papelera o verlo en VirusTotal, pero nunca lo abre ni lo borra por su cuenta.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Veredicto de un archivo malicioso de ejemplo, oscuro](capturas/revisar-archivo-oscuro.png) | ![Veredicto de un archivo malicioso de ejemplo, claro](capturas/revisar-archivo-claro.png) |

Junto a la clave de VirusTotal avisa de que la gratuita es de **uso personal**: no se permite en productos o servicios comerciales.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Aviso de uso personal de la clave, oscuro](capturas/revisar-archivo-clave-oscuro.png) | ![Aviso de uso personal de la clave, claro](capturas/revisar-archivo-clave-claro.png) |

### Editor de código

El minimapa baja con suavidad y el editor ocupa todo el alto.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Editor a todo el alto, con minimapa, oscuro](capturas/editor-minimapa-oscuro.png) | ![Editor a todo el alto, con minimapa, claro](capturas/editor-minimapa-claro.png) |

El editor puede ir en claro aunque la aplicación esté en oscuro.

![Editor claro con la aplicación en oscuro](capturas/editor-claro-app-oscura-oscuro.png)

**Ir a archivo** funciona también sin una carpeta abierta: busca entre las pestañas y los archivos recientes.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Ir a archivo sin carpeta abierta, oscuro](capturas/editor-ir-a-archivo-oscuro.png) | ![Ir a archivo sin carpeta abierta, claro](capturas/editor-ir-a-archivo-claro.png) |

**Corregido:** los archivos `.ps1` de PowerShell se colorean sin error.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Un archivo de PowerShell coloreado, oscuro](capturas/editor-ps1-oscuro.png) | ![Un archivo de PowerShell coloreado, claro](capturas/editor-ps1-claro.png) |

### Agenda: sincronizar

- **Google Calendar:** mande su agenda, copie los eventos de Google a la suya o añada un evento suelto con un clic.
- **Con su asistente de IA (MCP):** puede leer su agenda, también lo que trae de Google, y crear eventos. Crear uno pide su confirmación, salvo que tenga activado «Permitir sin preguntar» en Ajustes › Servidor MCP: ese ajuste ahora también vale para los eventos.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Google Calendar y asistente en la Agenda, oscuro](capturas/agenda-sincronizar-oscuro.png) | ![Google Calendar y asistente en la Agenda, claro](capturas/agenda-sincronizar-claro.png) |

### «Abrir carpeta» al exportar

Aparece también al exportar diagramas, conversaciones, código, plantillas, uso de IA, la agenda, peticiones y eventos.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Abrir carpeta tras exportar la agenda, oscuro](capturas/abrir-carpeta-oscuro.png) | ![Abrir carpeta tras exportar la agenda, claro](capturas/abrir-carpeta-claro.png) |

### GitHub

Las cifras de cada repositorio (estrellas, descargas, problemas, propuestas, copias, observadores y visitas) van en tarjetas de color. Cada una lleva a su detalle, dentro de la herramienta o en GitHub.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Cifras en tarjetas de color, oscuro](capturas/github-cifras-oscuro.png) | ![Cifras en tarjetas de color, claro](capturas/github-cifras-claro.png) |

«Siga cualquier repositorio» ahora busca primero y usted elige cuál seguir.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Buscar y elegir un repositorio, oscuro](capturas/github-buscar-oscuro.png) | ![Buscar y elegir un repositorio, claro](capturas/github-buscar-claro.png) |

### Terminal: ejemplos de cada utilidad

En **Utilidades de terminal**, cada una muestra cómo se ve antes de instalarla.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Ejemplos en Utilidades de terminal, oscuro](capturas/terminal-utilidades-oscuro.png) | ![Ejemplos en Utilidades de terminal, claro](capturas/terminal-utilidades-claro.png) |

Lo mismo en **Personalizar terminal**.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Ejemplos en Personalizar terminal, oscuro](capturas/terminal-personalizar-oscuro.png) | ![Ejemplos en Personalizar terminal, claro](capturas/terminal-personalizar-claro.png) |

### Corrección: capturar pantalla

Al elegir Región, Ventana o Pantalla completa ya no se ve la herramienta un instante antes. *(La captura muestra las tres opciones; el parpadeo ya no ocurre.)*

| Tema oscuro | Tema claro |
| --- | --- |
| ![Opciones de captura de pantalla, oscuro](capturas/capturar-pantalla-oscuro.png) | ![Opciones de captura de pantalla, claro](capturas/capturar-pantalla-claro.png) |

## Ajustes, control remoto y contenedores

### Temas propios que se pueden borrar

Los temas que usted crea llevan una papelera. Antes de borrar pide confirmación y, si lo estaba usando, vuelve el tema de WolfCore.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Borrar un tema propio, oscuro](capturas/temas-borrar-oscuro.png) | ![Borrar un tema propio, claro](capturas/temas-borrar-claro.png) |

### Recuperar el PIN por correo

En Control remoto › Seguridad (PIN), **Configurar con Gmail** evita buscar los datos a mano.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Botón Configurar con Gmail, oscuro](capturas/pin-correo-oscuro.png) | ![Botón Configurar con Gmail, claro](capturas/pin-correo-claro.png) |

Lleva al formulario ya preparado y explica paso a paso cómo crear la contraseña de aplicación de Google, con un botón a su página.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Formulario de Gmail con su guía, oscuro](capturas/pin-gmail-oscuro.png) | ![Formulario de Gmail con su guía, claro](capturas/pin-gmail-claro.png) |

### Corrección: «Pedir ayuda a Zen-Pas» en más herramientas

Cuando algo falla, lo ofrecen también el archivo hosts, la configuración de Nginx, Ediciones de Windows, Limpieza del disco, Terminal remota, WSL, los modelos de IA y la guía de la nube.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Un fallo con el botón de pedir ayuda, oscuro](capturas/pedir-ayuda-oscuro.png) | ![Un fallo con el botón de pedir ayuda, claro](capturas/pedir-ayuda-claro.png) |

### Corrección: botones neutros

«Cancelar», «Cerrar», «Volver» y los demás ya no toman el color principal al pasar el ratón. Así no se confunden con «Guardar» o con la acción de al lado.

| Tema oscuro | Tema claro |
| --- | --- |
| ![El ratón sobre Cancelar, oscuro](capturas/botones-cancelar-oscuro.png) | ![El ratón sobre Cancelar, claro](capturas/botones-cancelar-claro.png) |

### Corrección: contenedores con Podman

El aviso «No hay contenedores» dice «podman run» en vez de «docker run».

| Tema oscuro | Tema claro |
| --- | --- |
| ![Aviso con Podman, oscuro](capturas/contenedores-podman-oscuro.png) | ![Aviso con Podman, claro](capturas/contenedores-podman-claro.png) |

## Mejoras por dentro

Estas no se ven en pantalla, pero también forman parte de la 1.0.1:

- **Explorador de datos:** el usuario de solo lectura de MySQL y MariaDB recibe permiso solo donde debe, no sobre todas las bases.
- **pgAdmin en contenedor:** si se pierde su clave guardada, «Restablecer pgAdmin» pide confirmación en una ventana del sistema antes de actuar.
- **FTP:** si el puerto que iba a usar se ocupa justo en ese momento, prueba otro en vez de dejar esperando al programa.
- **Catálogo en línea:** reintenta los fallos pasajeros, descarta respuestas inválidas o demasiado grandes y sigue con el catálogo que ya tiene.
- **Recorridos y Probar con IA:** más pruebas y más protección, con un tope de tiempo estricto.

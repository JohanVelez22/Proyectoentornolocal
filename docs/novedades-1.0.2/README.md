# Novedades de WolfCore Dev 1.0.2

Lo que cambia de la versión 1.0.1 a la 1.0.2, en lenguaje sencillo: primero lo nuevo, después lo que se corrigió.

> Todas las capturas usan datos **ficticios**: proyectos `.test`, servidores y cuentas que no existen.

Para actualizar, abra **Ajustes → Actualizaciones** o acepte el aviso de versión nueva. Sus proyectos y datos se conservan.

## Índice

- [Crear un proyecto nuevo](#crear-un-proyecto-nuevo)
- [Nueva copia para un cliente](#nueva-copia-para-un-cliente)
- [Conexión remota](#conexión-remota)
- [Editor de código con IA](#editor-de-código-con-ia)
- [Asistente Zen-Pas](#asistente-zen-pas)
- [Túnel VPN con WireGuard](#túnel-vpn-con-wireguard)
- [Mi red: equipos y posibles intrusos](#mi-red-equipos-y-posibles-intrusos)
- [Consola interactiva de Crear scripts](#consola-interactiva-de-crear-scripts)
- [Optimizar Windows](#optimizar-windows)
- [Limpieza de disco y Papelera de reciclaje](#limpieza-de-disco-y-papelera-de-reciclaje)
- [Dominios y subdominios](#dominios-y-subdominios)
- [Abrir un túnel al iniciar](#abrir-un-túnel-al-iniciar)
- [Pantalla Dominios](#pantalla-dominios)
- [HTTPS de un clic y ayuda a mano](#https-de-un-clic-y-ayuda-a-mano)
- [Certificados Let's Encrypt](#certificados-lets-encrypt)
- [Arreglar problemas](#arreglar-problemas)
- [Diseño y velocidad](#diseño-y-velocidad)
- [Botones que dicen lo que hacen](#botones-que-dicen-lo-que-hacen)
- [Correcciones](#correcciones)

## Crear un proyecto nuevo

El asistente **Nuevo proyecto** monta un proyecto desde cero —la carpeta, el sitio con HTTPS, la base de datos y su conexión— en tres pasos: **Tipo → Datos → Resumen**. Se abre con **Crear proyecto nuevo** en la pantalla de Proyectos.

- Elija entre un buen número de tipos, de **frontend** (React, Vue, Svelte, Angular, Astro, Next.js, Nuxt) y de **backend** (Laravel, CodeIgniter, Symfony, FastAPI, WordPress, Express, NestJS, Django, Flask, Go, Rust, .NET, Ruby on Rails y una página PHP suelta).
- Cada tipo usa su creador oficial (`create-vite`, `ng new`, `django-admin`, `dotnet new`…), así que no hay plantillas propias que se queden anticuadas.
- Antes de crear nada, comprueba **lo que hace falta** (servidor web, PHP, Composer, Node…) y ofrece instalar lo que falte.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Asistente Nuevo proyecto: elegir el tipo, oscuro](capturas/nuevo-proyecto-oscuro.png) | ![Asistente Nuevo proyecto: elegir el tipo, claro](capturas/nuevo-proyecto-claro.png) |

## Nueva copia para un cliente

Desde el menú **⋯** de un proyecto, **Nueva copia para un cliente** crea un proyecto nuevo con el **código** del original, una **base de datos vacía** y un `.env` nuevo. Es una sola pantalla de datos y, después, el mismo avance por pasos que **Nuevo proyecto**.

- **Empieza en blanco.** Se copia solo el código: no viajan los datos, las subidas, los secretos ni el `.env`. La copia usa el mismo motor de base de datos y servidor web que el origen.
- **Si un paso falla, no se borra nada.** Ve qué quedó hecho y puede **reintentar ese paso**, **corregir** (vuelve al formulario sin perder lo que escribió; al volver a crear, con el mismo nombre, retoma la copia) o **deshacer lo creado**.
- **Deshacer lo creado** va en rojo, con icono y confirmación. Retira solo lo que hizo esta copia —la carpeta, la base nueva y el sitio—; nunca toca el proyecto de origen ni ninguna base que ya existía, y nunca borra sola.
- **A medias.** Si cierra con pasos pendientes o fallidos, la copia queda en **Proyectos** marcada como *preparación incompleta*: su tarjeta lo indica y permite retomarla desde donde se quedó.
- **Publicar con subdominio…** Al terminar bien, un botón abre el diálogo de túnel del sitio nuevo para publicarlo con un subdominio. Está apagado por defecto y no publica nada sin su confirmación; si el sitio no se puede publicar, el botón sale desactivado y explica por qué.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Nueva copia para un cliente: datos, oscuro](capturas/copia-cliente-oscuro.png) | ![Nueva copia para un cliente: datos, claro](capturas/copia-cliente-claro.png) |
| ![Copia terminada con «Publicar con subdominio», oscuro](capturas/copia-cliente-final-oscuro.png) | ![Copia terminada con «Publicar con subdominio», claro](capturas/copia-cliente-final-claro.png) |
| ![Un paso falló: Corregir, Reintentar y Deshacer, oscuro](capturas/copia-cliente-fallo-oscuro.png) | ![Un paso falló: Corregir, Reintentar y Deshacer, claro](capturas/copia-cliente-fallo-claro.png) |
| ![Confirmación de «Deshacer lo creado», oscuro](capturas/copia-cliente-deshacer-oscuro.png) | ![Confirmación de «Deshacer lo creado», claro](capturas/copia-cliente-deshacer-claro.png) |
| ![Tarjeta con preparación incompleta en Proyectos, oscuro](capturas/copia-cliente-a-medias-oscuro.png) | ![Tarjeta con preparación incompleta en Proyectos, claro](capturas/copia-cliente-a-medias-claro.png) |

## Conexión remota

Un solo sitio para entrar a sus servidores con la IP, el usuario y la contraseña, al estilo de Escritorio remoto y Remmina. Está en **Herramientas → Red → Conexión remota**.

- **Linux o VPS:** abre una terminal SSH en pestañas.
- **Windows:** abre el Escritorio remoto con todo ya escrito, en pantalla completa, en todos los monitores o en ventana.
- Los servidores se guardan por **grupos**, con buscador, y la contraseña queda **cifrada**.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Conexión remota con los servidores guardados, oscuro](capturas/conexion-remota-oscuro.png) | ![Conexión remota con los servidores guardados, claro](capturas/conexion-remota-claro.png) |

Con una conexión SSH abierta, el botón **Archivos** deja subir, bajar, renombrar y borrar archivos del servidor. Si ya existe uno con ese nombre, pregunta antes de reemplazarlo.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Archivos del servidor junto a la terminal, oscuro](capturas/conexion-remota-archivos-oscuro.png) | ![Archivos del servidor junto a la terminal, claro](capturas/conexion-remota-archivos-claro.png) |

El escritorio de Windows se ve en la ventana del propio sistema, no dentro de WolfCore Dev. No incluye VNC.

Además, el panel local de **Archivos** abre carpetas de red por su ruta `\\servidor\recurso`. WolfCore Dev **nunca ve ni guarda su contraseña**: quien da el acceso es Windows, que pide las credenciales en su propia ventana la primera vez. Solo se usan las rutas que usted añade a mano y confirma.

Con una sesión abierta, el botón **Archivos** tiene un modo de **dos paneles** (estilo WinSCP): su equipo a un lado, el servidor al otro, y **Copiar al servidor** / **Copiar aquí** entre ambos. El panel de su equipo puede abrir una carpeta de red por su ruta `\\servidor\recurso`.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Dos paneles: carpeta de red y servidor, oscuro](capturas/smb-oscuro.png) | ![Dos paneles: carpeta de red y servidor, claro](capturas/smb-claro.png) |

Para añadir una carpeta de red se escribe su ruta `\\servidor\recurso`; **el sistema pide el usuario** (no se activa SMB1) y la contraseña queda en Windows, nunca en WolfCore Dev. Las rutas añadidas se recuerdan para reabrirlas.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Añadir un recurso de red por su ruta, oscuro](capturas/smb-red-oscuro.png) | ![Añadir un recurso de red por su ruta, claro](capturas/smb-red-claro.png) |

## Editor de código con IA

El editor y la IA quedan **juntos**, como en Cursor o Antigravity: el botón **IA** abre un panel al lado del código. **Editar con IA** sigue como acceso directo para quien solo quiere pedir un cambio.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Editor de código con el panel de IA, oscuro](capturas/editor-con-ia-oscuro.png) | ![Editor de código con el panel de IA, claro](capturas/editor-con-ia-claro.png) |

Los cambios se revisan en su propia pestaña, en rojo y verde, y nada se escribe hasta que usted lo acepta. Para preguntar por unas líneas, selecciónelas y pulse **Ctrl+L**.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Cambios propuestos por la IA dentro del editor, oscuro](capturas/editor-con-ia-cambios-oscuro.png) | ![Cambios propuestos por la IA dentro del editor, claro](capturas/editor-con-ia-cambios-claro.png) |

**Con modelos pequeños** acierta mejor los archivos y, si no lo consigue, dice por qué y qué hacer.

## Asistente Zen-Pas

**Zen-Pas** es el asistente de WolfCore Dev: un lobo que flota sobre la app y explica cómo usarla, qué significa un error o un aviso y le sugiere mejoras. Vive siempre a mano, con un panel **translúcido** que deja ver lo que hay detrás; no se minimiza, y si no lo quiere ver puede **ocultarlo** (vuelve al pulsar «Pedir ayuda a Zen-Pas» o desde Ajustes).

- Responde con el **modelo que usted elija**: automático, un modelo **local y privado** (Ollama o LM Studio) o un proveedor de la nube. El modelo local se **precarga** al acercar el cursor al lobo, para que la primera respuesta no se haga esperar.
- **Solo lee y explica**: consulta el manual y el estado de la app, pero no cambia ni ejecuta nada por su cuenta. Su guardia de secretos evita filtrar claves o rutas.
- Guarda el **historial** de conversaciones para retomarlas.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Asistente Zen-Pas abierto sobre la app, oscuro](capturas/zen-pas-oscuro.png) | ![Asistente Zen-Pas abierto sobre la app, claro](capturas/zen-pas-claro.png) |

## Túnel VPN con WireGuard

Desde **Herramientas → Red → WireGuard** se ven sus túneles VPN, con su estado, sus direcciones y sus pares. Sirve para entrar a una red privada o unir equipos sin exponer nada a internet.

- La **clave privada nunca sale del equipo** ni se muestra: se guarda cifrada y en pantalla aparece enmascarada.
- Cada túnel se enciende o apaga con un interruptor, y se ve si está activo, inactivo o ausente.
- Si WireGuard no está instalado, WolfCore Dev lo dice y explica cómo ponerlo.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Túneles de WireGuard con su estado, oscuro](capturas/wireguard-oscuro.png) | ![Túneles de WireGuard con su estado, claro](capturas/wireguard-claro.png) |

## Mi red: equipos y posibles intrusos

**Herramientas → Red → Mi red** muestra, sin controlar ni tocar ningún equipo, qué hay conectado a su red local. Lee la **tabla ARP** de su propio equipo (los equipos con los que ya se comunicó): es inmediata y no envía nada a la red. Con **Buscar equipos**, y solo si usted lo confirma, hace además un barrido por ping.

- Marca como **«Desconocido»** (en rojo) todo equipo con MAC que no sea el suyo ni el router y que usted no haya marcado como de confianza, para que decida si lo bloquea en el router.
- Los que usted reconoce quedan como **«Suyo»** con el **alias** que les ponga (de 1 a 40 caracteres, guardado solo en su equipo); su equipo y el router salen siempre identificados.
- Muestra la IP, el nombre, la MAC, el fabricante y el estado (en línea con su latencia, o solo visto en la tabla ARP), y deja copiar la IP, hacer **ping** o **ver carpetas** compartidas.
- Arriba, **Su conexión** resume el adaptador activo, su IP y su perfil; la IP pública solo aparece si usted la pide.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Mi red con dos posibles intrusos marcados en rojo, oscuro](capturas/mi-red-oscuro.png) | ![Mi red con dos posibles intrusos marcados en rojo, claro](capturas/mi-red-claro.png) |

## Consola interactiva de Crear scripts

La **Consola de prueba** de **Crear scripts** es una **simulación**: pinta el script como una terminal real del shell elegido, pero **no ejecuta nada** ni abre ningún proceso. Ahora tiene un **modo interactivo**.

- Con **Pedir los datos** activado, la consola se **detiene en cada punto que pide un dato** (`read`, `Read-Host`, `set /p`, `pause`) y espera a que usted lo escriba, como pasaría de verdad; sin él, cuenta las preguntas de un tirón.
- Antes de nada, resume cuántos **mensajes** saldrían, cuántas **órdenes** se ejecutarían, qué **variables** se guardarían y si hay **órdenes delicadas**.
- Acepta **argumentos** de ejemplo, como si los escribiera tras el nombre del script.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Consola interactiva detenida en una pregunta, oscuro](capturas/consola-interactiva-oscuro.png) | ![Consola interactiva detenida en una pregunta, claro](capturas/consola-interactiva-claro.png) |

## Optimizar Windows

**Herramientas → Sistema → Optimizar Windows** reúne ajustes de privacidad, apariencia, servicios y energía en una sola lista, cada uno explicado. Todo es **reversible** y **nada se aplica sin que usted lo confirme**.

- Antes de tocar nada, crea un **punto de restauración** en su propia ventana de permiso; si no se puede, dice por qué y le deja decidir.
- Los cambios se aplican en otra ventana de permiso, aparte de la del punto de restauración.
- «Alto rendimiento» solo viene marcado de antemano si el portátil está enchufado.
- Entre las directivas de **privacidad** puede apagar **Windows Copilot**, **Recall** (el análisis de datos con IA; solo desactiva la directiva, no quita el componente), los **widgets** del escritorio y la **telemetría** de Windows y de Edge. Entre las de **energía**, apagar la **hibernación** y el **arranque rápido** (cada uno por su lado).
- Nunca toca Defender, el Firewall, UAC, Windows Update, SmartScreen, el aislamiento del núcleo/VBS, BitLocker ni el archivo `hosts`. Tampoco desactiva **SMB1**, las **mitigaciones de Spectre/Meltdown** ni la **cola de impresión** (el servicio de impresoras), que algunos «optimizadores» quitan a costa de la seguridad o de que deje de imprimir.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Lista de optimizaciones reversibles, oscuro](capturas/optimizar-oscuro.png) | ![Lista de optimizaciones reversibles, claro](capturas/optimizar-claro.png) |

Ahora es una **tarjeta con pestañas** que añaden tres herramientas más.

### Programas de inicio

Vea los programas que arrancan con Windows en su cuenta y actívelos o desactívelos. Solo cambia su **estado de arranque** —no desinstala ni borra nada— y «Deshacer» devuelve el estado anterior exacto. Las entradas de seguridad (como la de Seguridad de Windows) no se pueden desactivar, y los controladores avisan de lo que podría afectar.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Pestaña Programas de inicio con interruptores, oscuro](capturas/inicio-oscuro.png) | ![Pestaña Programas de inicio con interruptores, claro](capturas/inicio-claro.png) |

### Aplicaciones de Windows

Desinstale de su cuenta las aplicaciones de **Microsoft Store** que no use (como Copilot), de una lista cerrada de apps conocidas. Solo afecta a su usuario y **no pide permisos de administrador**; nunca toca la Tienda, el navegador ni el sistema. No hay «Deshacer»: para recuperarlas, se reinstalan desde Microsoft Store (con enlace directo cuando se conoce).

| Tema oscuro | Tema claro |
| --- | --- |
| ![Pestaña Aplicaciones de Windows de la Microsoft Store, oscuro](capturas/apps-windows-oscuro.png) | ![Pestaña Aplicaciones de Windows de la Microsoft Store, claro](capturas/apps-windows-claro.png) |

### Servidores DNS

Cambie el servidor DNS del equipo —por cada conexión de red— a **Cloudflare**, **Google** o **Quad9**, o déjelo en **automático (DHCP)**. Usa direcciones fijas y conocidas (usted nunca escribe una IP), solo toca conexiones **físicas y activas** (nunca VPN), pide un permiso de administrador y guarda el estado anterior para «Deshacer». Lleva un acceso directo a «Consultar el DNS de un dominio» de «Mi red», y al revés.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Pestaña Servidores DNS con proveedores y conexiones, oscuro](capturas/servidores-dns-oscuro.png) | ![Pestaña Servidores DNS con proveedores y conexiones, claro](capturas/servidores-dns-claro.png) |

## Limpieza de disco y Papelera de reciclaje

En **Herramientas → Sistema → Limpieza de disco** primero se **analiza** y se ve cuánto ocupa cada cosa; no se borra nada hasta que usted lo confirme y **nunca corre sola ni en segundo plano**. Reúne los archivos temporales de su carpeta TEMP, las **cachés del navegador** (solo caché, nunca cookies, contraseñas ni historial), los **registros antiguos** de WolfCore Dev (van a la papelera) y, ahora, la **Papelera de reciclaje** de todas las unidades. Cada categoría dice si se borra definitivamente o va a la papelera; **vaciar la Papelera es definitivo: no se puede deshacer ni recuperar lo que había dentro**. **Nunca toca datos, respaldos, proyectos, bases ni archivos `.env`**, ni sigue enlaces fuera de sus rutas.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Limpieza de disco con la Papelera de reciclaje, oscuro](capturas/papelera-oscuro.png) | ![Limpieza de disco con la Papelera de reciclaje, claro](capturas/papelera-claro.png) |

## Dominios y subdominios

En el detalle de un proyecto, el apartado **Dominios** reúne el dominio local, los subdominios comodín y los accesos a certificados y túneles.

- El dominio local (por ejemplo `tienda-demo.test`) resuelve en `127.0.0.1` en su equipo, con HTTPS de la autoridad local; no sale del equipo.
- Los **subdominios comodín** `*.dominio` se configuran ahí mismo, para APIs, paneles o versiones.
- Desde ahí se salta a **Certificados HTTPS** o a **Compartir en internet** con un túnel.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Dominio local y subdominios del proyecto, oscuro](capturas/dominios-oscuro.png) | ![Dominio local y subdominios del proyecto, claro](capturas/dominios-claro.png) |

## Abrir un túnel al iniciar

En **Opciones del túnel**, un túnel de **Cloudflare con nombre** (su dominio) trae ahora el interruptor **Abrir al iniciar**: WolfCore Dev reabre ese túnel solo al arrancar, con el mismo dominio, sin que tenga que entrar a encenderlo.

- Está **apagado por defecto**. Al encenderlo se le pide confirmación **una sola vez**, porque significa publicar el sitio en internet en cada arranque sin volver a preguntar, hasta que lo apague ahí mismo.
- Si el túnel se cae, se **reintenta solo** unas cuantas veces con esperas cada vez mayores y, si aun así no lo logra, sigue intentándolo **cada 5 minutos** sin rendirse mientras el interruptor siga encendido. La fila del túnel avisa «No se pudo reabrir; se reintenta cada 5 minutos» y trae un botón **Reintentar ahora** para no esperar.
- Un proyecto con **datos reales** no se reabre nunca, aunque el interruptor esté activado: el bloqueo de publicación manda siempre. Solo existe para túneles con nombre, no para el túnel rápido ni otros proveedores.

## Pantalla Dominios

Hay ahora una pantalla **Dominios** que reúne, en un solo sitio, todos los proyectos publicables con su dominio, sus subdominios, el proveedor del túnel y su estado. Se abre desde el botón **Dominios** de la pantalla **Túneles** y desde la paleta de comandos (Ctrl+K).

- Desde la tabla puede **gestionar los subdominios** de cada proyecto y encender **Abrir al iniciar** en los túneles de dominio propio, sin entrar proyecto por proyecto.
- Arriba indica si hay una **cuenta de Cloudflare conectada** y recuerda que los límites exactos del plan gratuito se consultan en el panel de Cloudflare.
- Los proyectos con **datos reales** no aparecen aquí: no se publican.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Pantalla Dominios, oscuro](capturas/pantalla-dominios-oscuro.png) | ![Pantalla Dominios, claro](capturas/pantalla-dominios-claro.png) |

## HTTPS de un clic y ayuda a mano

La tarjeta de cada proyecto trae ahora un botón para **instalar la autoridad de certificados local** en un solo clic cuando hace falta, sin entrar a Ajustes. Ese botón **se oculta en modo aislado**, donde no tiene sentido: el entorno aislado nunca toca el almacén de certificados del equipo.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Tarjeta de proyecto con «Instalar autoridad», oscuro](capturas/tarjeta-autoridad-oscuro.png) | ![Tarjeta de proyecto con «Instalar autoridad», claro](capturas/tarjeta-autoridad-claro.png) |

Los diálogos de Proyectos llevan un enlace **«Más en el manual»** que abre la guía correspondiente **sin perder lo que estaba rellenando**: el formulario sigue ahí al cerrar la ayuda.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Diálogo de proyecto con la ayuda del manual encima, oscuro](capturas/dialogo-manual-oscuro.png) | ![Diálogo de proyecto con la ayuda del manual encima, claro](capturas/dialogo-manual-claro.png) |

Y el campo **«Puerto local»** explica, a mano, para qué sirve y qué conviene poner.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Ayuda del campo «Puerto local», oscuro](capturas/puerto-local-oscuro.png) | ![Ayuda del campo «Puerto local», claro](capturas/puerto-local-claro.png) |

## Certificados Let's Encrypt

En **Certificados** puede pedir un certificado real de Let's Encrypt para un dominio de internet propio, por el camino manual, **sin dar las claves de su proveedor de DNS**. La clave privada se guarda en su equipo y nunca sale de él.

- Un **entorno de pruebas** para ensayar sin límites antes del certificado definitivo.
- Los certificados guardados avisan de su vencimiento con claridad: **«vence pronto»** en rojo cuando quedan pocos días, **«conviene renovar»** en ámbar, y los días restantes en verde cuando van sobrados.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Certificados Let's Encrypt con el aviso de vencimiento, oscuro](capturas/lets-encrypt-oscuro.png) | ![Certificados Let's Encrypt con el aviso de vencimiento, claro](capturas/lets-encrypt-claro.png) |

## Arreglar problemas

### Permisos explicados

Cuando algo necesita permiso de administrador, WolfCore Dev lo pregunta primero en su propia ventana: para qué es y qué verá después. La ventana de seguridad de Windows sigue apareciendo, porque es del sistema y ningún programa puede quitarla, pero ya no aparece por sorpresa.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Ventana propia que explica el permiso, oscuro](capturas/permiso-doctor-oscuro.png) | ![Ventana propia que explica el permiso, claro](capturas/permiso-doctor-claro.png) |

### Doctor y Solucionar

- **Volver a comprobar** en una tarjeta de Doctor revisa solo esa, no todas.
- **Solucionar** lleva cada problema de **Revisar proyecto** a la IA con los archivos exactos y después comprueba si quedó resuelto.
- Doctor ya no avisa del puerto 443 si usted no usa HTTPS, reconoce un servicio propio que quedó suelto y lo cierra, y comprueba que Nginx arranque al cambiarle el puerto.

## Diseño y velocidad

- Los botones de detener vuelven a un **rojo vivo**.
- Cada botón lleva el color de lo que hace. Cancelar, cerrar y volver van en rojo, con borde y sin relleno.
- En la barra superior, notificaciones y tema tienen el mismo borde que memoria y disco.
- Las capacidades de un modelo de IA llevan siempre el mismo emoji; las acciones, siempre icono.
- Los apartados que tardaban entre 3 y 8 segundos muestran al momento lo último que se supo y se actualizan por detrás.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Servicios con los botones en su color, oscuro](capturas/servicios-colores-oscuro.png) | ![Servicios con los botones en su color, claro](capturas/servicios-colores-claro.png) |

La consola de prueba de **Crear scripts** es negra, sin el azul ni los tres puntos de ventana.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Consola de prueba de Crear scripts, oscuro](capturas/crear-scripts-consola-oscuro.png) | ![Consola de prueba de Crear scripts, claro](capturas/crear-scripts-consola-claro.png) |

## Botones que dicen lo que hacen

Un repaso a toda la interfaz para que el color y el icono de cada botón digan lo que hace, sin tener que leer la etiqueta:

- **Cancelar, Cerrar y Volver van en rojo** (el mismo rojo de un error), separados de la acción principal por su verbo, su icono y su posición.
- **Las acciones destructivas** (borrar, vaciar, olvidar, desinstalar, quitar) van también en rojo, **con su icono** —una papelera para borrar o vaciar, una «X» para quitar o desvincular— **y un verbo concreto**, nunca un relleno de color: solo el contorno, y el matiz aparece al pasar el cursor.
- **El botón destructivo nunca queda bajo el cursor** al abrirse una confirmación, para que no se pulse sin querer.
- **Los iconos neutros** (ajustes, números, accesos) van en el gris del tema, sin robar la atención.

En **Limpieza de disco**, «Limpiar lo marcado» es rojo con una papelera; nada se borra hasta confirmarlo en un diálogo aparte.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Limpieza de disco: «Limpiar lo marcado» en rojo con papelera, oscuro](capturas/papelera-oscuro.png) | ![Limpieza de disco: «Limpiar lo marcado» en rojo con papelera, claro](capturas/papelera-claro.png) |

En **Túneles**, cada fila tiene sus accesos en iconos neutros —abrir, copiar, renovar— y solo la **«X» de cerrar** va en rojo.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Túneles: iconos de acción neutros y la «X» roja para cerrar, oscuro](capturas/botones-tuneles-oscuro.png) | ![Túneles: iconos de acción neutros y la «X» roja para cerrar, claro](capturas/botones-tuneles-claro.png) |

Al pasar el cursor por un botón destructivo, el rojo se tiñe un poco para avisar de lo que hará.

| Tema oscuro | Tema claro |
| --- | --- |
| ![El botón «Limpiar lo marcado» con el cursor encima, oscuro](capturas/botones-hover-oscuro.png) | ![El botón «Limpiar lo marcado» con el cursor encima, claro](capturas/botones-hover-claro.png) |

En **Ajustes** y en el resto de la app, los botones de cada sección siguen la misma regla: el color es la función.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Ajustes con los botones en su color, oscuro](capturas/botones-ajustes-oscuro.png) | ![Ajustes con los botones en su color, claro](capturas/botones-ajustes-claro.png) |

## Correcciones

- **pgAdmin y DBeaver** se abren con sus bases ya configuradas, y «Reparar» arregla de verdad pgAdmin sin tocar sus bases.
- **Iniciar todo** ya no dice que falló cuando Nginx ya estaba encendido.
- **Revisar archivo:** el resultado de un archivo ya no puede aparecer sobre otro elegido después.
- **Chat:** al volver a una conversación, la imagen pedida se muestra de nuevo en vez de crearse, y cobrarse, otra vez.
- **Restaurar una copia** hecha con otra contraseña: ahora la pide.
- **Contenedores:** al cambiar entre Docker y Podman se vuelve a leer la lista.
- **Agenda y Google:** corregidos el envío y la copia de eventos.
- **Mejorar imagen** ya no ofrece instalar un programa que no se podía instalar.
- **Túneles al salir:** al salir de WolfCore Dev los túneles se cierran siempre —también si deja los servicios encendidos— y el `.env` se restaura. Cerrar la ventana no los corta: la app sigue en la bandeja y el enlace funciona igual. Si la app se cae, el sistema los cierra con ella. Al iniciar solo se reabren solos los túneles de dominio propio con **Abrir al iniciar** activado; los demás se encienden de nuevo cuando los necesite.
- **Git de proyectos (Subir, Bajar, Historial):** guardar un commit que empieza por «#» (como «#12 arregla el login») ya no vacía el mensaje; **Subir** funciona aunque el remoto no se llame «origin»; avisa con claridad al intentar subir sin ningún commit (y el botón deshabilitado dice por qué); se aceptan ramas con tildes o ñ (como «corrección»); se puede **cambiar a una rama que solo está en el remoto** (ahora aparece en la lista y crea la copia local que la sigue); y los errores de **Traer** salen explicados y en su idioma, sin texto técnico ni claves a la vista.

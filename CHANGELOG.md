# Notas de versión

WolfCore Dev sigue [SemVer](https://semver.org/lang/es/): `MAYOR.MENOR.PARCHE`. Un cambio de `MENOR` trae novedades y uno de `PARCHE` solo correcciones. Cada versión publicada lleva aquí su sección `## [x.y.z] - AAAA-MM-DD`; esa sección es la que se muestra en **Ajustes › Acerca de** y la que va como notas de la release (ver `scripts/publicar-release.mjs`).

Para preparar una versión nueva: suba el número en los tres `package.json` (raíz, `apps/desktop` y `packages/core`), agregue su sección arriba de esta lista y corra las pruebas (`versionado.test.ts` exige que coincidan).

## [1.0.3] - 2027-01-01

### Novedades

- **Menú «⋯» en las versiones**: en la pestaña **Versiones**, la fila de una versión instalada separa sus acciones: en línea quedan el puerto, **Actualizar**, el interruptor de encender, la estrella de predeterminar y **Desinstalar**; y las que casi nunca hacen falta —resolver un bloqueo, **Usar esta versión** y confirmar el cambio de puerto— pasan a un menú **⋯**. El menú solo aparece cuando alguna de ellas tiene sentido, y cada opción dice su verbo.
- **Abrir la carpeta de datos del servidor**: en **Bases de datos**, el menú de cada base añade **«Abrir carpeta de datos del servidor…»**. Son los archivos internos del motor (MySQL, PostgreSQL…); antes de abrirlos avisa de que no se editan ni se mueven, y la opción solo aparece si esa carpeta existe en el equipo. Nunca sale de una ruta que venga de la interfaz: el núcleo la resuelve por la instalación.
- **Varias bases de un proyecto**: cuando un proyecto declara más de una base en su `.env` (por ejemplo, CodeIgniter 4 con varios grupos de conexión), el menú de base del proyecto lista **«Abrir «<base>» en Adminer»** por cada base del mismo motor que la conexión principal y, si alguna es de PostgreSQL, **«Abrir en pgAdmin»**. Con una sola base, el menú es exactamente el de siempre. El menú ahora lleva iconos, como el de Bases de datos. La base elegida solo cambia cuál se preselecciona en el gestor; las credenciales no cambian.
- **F10 para el asistente Zen-Pas**: la tecla **F10** trae el asistente si estaba oculto o cerrado, y lo cierra si está abierto.

### Correcciones

- **Túnel «Rápido» recién encendido**: el túnel rápido (sin cuenta) ya no entrega su dirección `trycloudflare.com` hasta que cloudflared confirma la conexión con el borde. Así se evita que, al abrirlo recién creado, el navegador diera `DNS_PROBE_POSSIBLE` porque el subdominio aún no resolvía. Vale igual para **Compartir**, que usa el mismo proveedor.
- **pgAdmin**: el botón para abrir pgAdmin avisa **«Abriendo pgAdmin…»** con su indicador mientras se prepara, en todos los idiomas.
- **Pestaña Versiones**: un plan de parche de PHP vacío ya no rompe la pantalla.
- **«Mostrar versiones antiguas»**: el interruptor refleja la preferencia guardada aunque llegue con retraso, sin recargar de más al abrir.
- **Optimizar Windows**: la tarjeta vuelve a mostrar su icono.
- **Correo (SMTP)**: el ejemplo de usuario se ajusta al proveedor elegido, el texto de ayuda respira mejor y **«Crear contraseña de aplicación»** de la guía de Gmail va en su propia línea.
- **Dominios**: el acceso **«Dominios»** de Túneles ya trae su descripción como los demás, y una línea aclara que **«Configurar el túnel»** abre el proyecto en la pantalla de Proyectos.
- **Inicio**: el mosaico **«hosts»** lleva al Doctor a revisar el archivo hosts.
- **Telegram**: el marcador del argumento de cada orden se traduce.
- **Menús**: la opción **«Borrar»** de los menús de una base y de un proyecto va en rojo, con el color del tema, como corresponde a una acción destructiva.
- **Diseño coherente**: los botones de navegar, mostrar o desplegar ya no salen en rojo; los desplegables usan el azul del tema al pasar el cursor y marcan más la selección; los colores de aviso y error salen de los tokens del tema; el foco del dominio usa el color de acento; y se ajustó el espaciado a los tokens de la rejilla, con limpieza de estilos muertos.
- **Instalar en Linux y macOS**: si conda-forge acaba de publicar una versión y su índice aún no la ofrece, se instala la anterior verificada y se avisa cuál quedó. Al actualizar un servidor, si no hay nada nuevo disponible, no se detiene ni se toca, y se avisa.
- **Traducciones**: se completaron en los 16 idiomas las cadenas nuevas de esta versión.

## [1.0.2] - 2026-12-29

### Novedades

- **Conexión remota**: la terminal remota pasa a ser un solo sitio para entrar a sus servidores con su IP, usuario y contraseña. Con Linux o un VPS abre la terminal SSH de siempre y, ahora, un panel **Archivos** para subir, bajar, renombrar y borrar archivos del servidor. Con Windows abre el **Escritorio remoto** con todo ya escrito, en pantalla completa, en todos los monitores o en ventana. Los servidores se guardan por grupos, con buscador, y la contraseña, cifrada. El panel **Archivos** abre además carpetas de red por su ruta `\\servidor\recurso`: el acceso lo da Windows, que pide las credenciales en su propia ventana, y WolfCore Dev nunca ve ni guarda su contraseña.
- **Editor de código con IA dentro**: el botón **IA** abre un panel junto al código, como en Cursor o Antigravity. Pide el cambio, lo revisa en su propia pestaña y sigue editando sin cambiar de herramienta. Seleccione unas líneas y pulse Ctrl+L para preguntar solo por ellas. «Editar con IA» sigue como acceso directo.
- **Crear un proyecto nuevo**: el asistente **Nuevo proyecto** monta un proyecto desde cero (carpeta, sitio con HTTPS, base de datos y su conexión) en tres pasos (Tipo → Datos → Resumen). Ofrece muchos tipos de frontend (React, Vue, Svelte, Angular, Astro, Next.js, Nuxt) y de backend (Laravel, CodeIgniter, Symfony, FastAPI, WordPress, Express, NestJS, Django, Flask, Go, Rust, .NET, Ruby on Rails y una página PHP), cada uno con su creador oficial, y comprueba antes lo que hace falta (servidor web, PHP, Composer, Node…).
- **Nueva copia para un cliente**: desde el menú **⋯** de un proyecto, un asistente crea un proyecto nuevo con el **código** del original, una **base de datos vacía** y un `.env` nuevo. Nunca copia los datos, las subidas, los secretos ni el `.env`: el cliente empieza en blanco, con el mismo motor y servidor web. Si un paso falla no se borra nada: puede **reintentar** ese paso, **corregir** (vuelve al formulario sin perder lo rellenado) o **deshacer lo creado** (en rojo, con confirmación, retira solo la carpeta, la base y el sitio nuevos; nunca el proyecto de origen). Si cierra con pasos pendientes, la copia queda en **Proyectos** como preparación incompleta y se retoma ahí mismo con los mismos pasos. Al terminar bien, **«Publicar con subdominio…»** abre el diálogo de túnel del sitio nuevo, apagado por defecto y sin publicar nada sin su confirmación.
- **Asistente Zen-Pas**: el lobo que flota sobre la app y explica cómo usarla, qué significa un error o un aviso y le sugiere mejoras. Su panel es translúcido y no se minimiza; si no lo quiere ver, puede ocultarlo (vuelve al pedir ayuda a Zen-Pas o desde Ajustes). Responde con el modelo que elija (automático, local con Ollama o LM Studio, o un proveedor de la nube) y precarga el modelo local al acercar el cursor. Solo lee y explica: no cambia ni ejecuta nada, y su guardia de secretos evita filtrar claves. Guarda el historial de conversaciones.
- **Túnel VPN con WireGuard**: en **Herramientas › Red › WireGuard** se ven sus túneles, con su estado, direcciones y pares, y se encienden o apagan con un interruptor. La clave privada nunca sale del equipo ni se muestra: se guarda cifrada y en pantalla aparece enmascarada. Si WireGuard no está instalado, lo dice y explica cómo ponerlo. Cada función lleva su guía de uso.
- **Optimizar Windows**: en **Herramientas › Sistema** reúne ajustes de privacidad, apariencia, servicios y energía en una lista, cada uno explicado. Todo es reversible y nada se aplica sin que usted lo confirme. Antes de tocar nada crea un punto de restauración en su propia ventana de permiso; si no se puede, dice por qué y le deja decidir. «Alto rendimiento» solo viene marcado si el portátil está enchufado. Entre las directivas de privacidad están apagar Windows Copilot, Recall (el análisis de datos con IA; solo desactiva la directiva, no quita el componente), los widgets del escritorio y la telemetría de Windows y de Edge; entre las de energía, apagar la hibernación y el arranque rápido por separado. Nunca toca Defender, el Firewall, UAC, Windows Update, SmartScreen, el aislamiento del núcleo/VBS, BitLocker ni el archivo hosts, ni desactiva SMB1, las mitigaciones de Spectre/Meltdown o la cola de impresión. Ahora es una tarjeta con pestañas que añaden tres herramientas más.
- **Programas de inicio** (pestaña de Optimizar Windows): vea los programas que arrancan con Windows y habilítelos o deshabilítelos. Solo cambia su estado de arranque, no borra nada, y «Deshacer» restaura el estado anterior exacto.
- **Aplicaciones de Windows** (pestaña de Optimizar Windows): desinstale de su cuenta apps de la Microsoft Store que no use (como Copilot), de una lista cerrada de apps conocidas. Nunca toca la Tienda, el navegador ni el sistema. No hay «Deshacer»: se reinstalan desde Microsoft Store (con enlace cuando se conoce).
- **Servidores DNS** (pestaña de Optimizar Windows): cambie el servidor DNS del equipo, por conexión de red, a Cloudflare, Google o Quad9, o déjelo en automático (DHCP). Elige entre direcciones fijas y conocidas (usted nunca escribe una IP), solo toca conexiones físicas y activas (nunca VPN), pide un permiso de administrador y guarda el estado anterior para que «Deshacer» lo restaure. La consulta DNS de «Mi red» lleva un acceso a esta pestaña y viceversa.
- **Mi red: equipos y posibles intrusos**: en **Herramientas › Red › Mi red** vea, sin controlar ningún equipo, qué hay en su red local. Lee la tabla ARP del propio equipo (inmediata, no envía nada) y, solo si lo confirma, hace un barrido por ping con «Buscar equipos». Marca en rojo como «Desconocido» todo equipo con MAC que no sea el suyo ni el router y que no haya marcado como de confianza, para que decida si lo bloquea; los que reconoce quedan como «Suyo». Muestra IP, nombre, MAC, fabricante y estado, y arriba resume «Su conexión» (la IP pública solo si la pide). Puede ponerle un **alias** a cada equipo (de 1 a 40 caracteres) para reconocerlo de un vistazo; el alias se guarda solo en su equipo.
- **Dominios y subdominios**: el apartado **Dominios** de un proyecto reúne el dominio local (resuelve en 127.0.0.1 con HTTPS de la autoridad local, no sale del equipo), los subdominios comodín `*.dominio` para APIs o paneles, y los accesos a certificados y a compartir con un túnel.
- **Pantalla Dominios**: una pantalla propia —accesible desde **Túneles** y desde la paleta de comandos (Ctrl+K)— que reúne todos los proyectos publicables con su dominio, sus subdominios, el proveedor del túnel y su estado, y deja encender **«Abrir al iniciar»** y gestionar los subdominios sin salir de ahí. Muestra si hay una cuenta de Cloudflare conectada y recuerda que los límites exactos se ven en el panel de Cloudflare. Los proyectos con datos reales nunca aparecen: no se publican.
- **Abrir al iniciar (túnel de dominio propio)**: en las opciones del túnel, un interruptor para que un túnel de **Cloudflare con nombre** se reabra solo al arrancar WolfCore Dev, con el mismo dominio. Está apagado por defecto; encenderlo pide confirmación una vez (publica en cada arranque, sin volver a preguntar) y se guarda ese consentimiento. Si el túnel se cae, se reintenta solo con esperas crecientes y, si aun así no lo logra, sigue intentándolo cada 5 minutos sin rendirse; la fila avisa «No se pudo reabrir; se reintenta cada 5 minutos» y ofrece **«Reintentar ahora»**. Nunca se aplica a proyectos con datos reales ni a sitios que no pueden publicarse.
- **HTTPS de un clic y ayuda a mano en Proyectos**: la tarjeta de cada proyecto trae un botón para **instalar la autoridad** de certificados local en un clic cuando hace falta (se oculta en **modo aislado**, donde no aplica). Los diálogos de Proyectos llevan además un enlace **«Más en el manual»** que abre la guía sin que pierda lo que estaba rellenando, y el campo **«Puerto local»** explica para qué sirve y qué poner.
- **Certificados Let's Encrypt**: en **Certificados** puede pedir un certificado real para un dominio de internet propio por el camino manual, sin dar las claves de su proveedor de DNS, con un entorno de pruebas para ensayar. Los certificados guardados avisan de su vencimiento con claridad: en rojo cuando vence pronto, en ámbar cuando conviene renovar, y los días restantes en verde cuando van sobrados.
- **Solucionar**: lo que encuentra **Revisar proyecto** lleva un botón que abre «Editar con IA» con el problema y los archivos exactos ya puestos, y después comprueba si quedó resuelto.
- **Permisos explicados**: cuando algo necesita permiso de administrador, WolfCore Dev pregunta primero en su propia ventana, dice para qué es y qué verá en la de Windows. La de Windows sigue saliendo: es del sistema y ningún programa puede quitarla.
- **Doctor**: «Volver a comprobar» en una tarjeta revisa solo esa, sin repetir las demás.
- **pgAdmin y DBeaver** se abren con sus bases ya configuradas.
- **Consola interactiva de Crear scripts**: la consola de prueba (una simulación: no ejecuta nada) tiene un modo interactivo que se detiene en cada punto donde el script pide un dato (`read`, `Read-Host`, `set /p`, `pause`) y espera a que lo escriba. Antes resume cuántos mensajes saldrían, cuántas órdenes se ejecutarían, qué variables se guardarían y si hay órdenes delicadas, y acepta argumentos de ejemplo.
- **Limpieza de disco con Papelera de reciclaje**: en **Herramientas › Sistema › Limpieza de disco** primero se analiza y se ve cuánto ocupa cada cosa; no se borra nada hasta confirmarlo y nunca corre sola ni en segundo plano. Reúne los archivos temporales, las cachés del navegador (solo caché, nunca cookies, contraseñas ni historial), los registros antiguos de WolfCore Dev (van a la papelera) y, ahora, la Papelera de reciclaje de todas las unidades. Nunca toca datos, respaldos, proyectos, bases ni archivos .env, ni sigue enlaces fuera de sus rutas.
- **Botones que dicen lo que hacen**: un repaso a toda la interfaz para que el color y el icono digan la acción. Cancelar, Cerrar y Volver van en rojo; las acciones destructivas (borrar, vaciar, olvidar, quitar) van en rojo con su icono —papelera para borrar o vaciar, «X» para quitar o desvincular— y un verbo concreto, sin rellenos y con el matiz solo al pasar el cursor; el botón de borrar nunca queda bajo el cursor al abrirse una confirmación; y los iconos neutros van en el gris del tema.

### Correcciones

- **«Editar con IA» con modelos pequeños**: acierta mejor los archivos, aplica cambios que antes se perdían y, si no lo consigue, dice por qué y qué hacer.
- **pgAdmin**: «Reparar» arregla de verdad la instalación, sin tocar sus bases.
- **Agenda y Google**: corregidos el envío y la copia de eventos.
- **Más rápido**: los apartados que tardaban entre 3 y 8 segundos en cargar ahora muestran lo último que se supo y se actualizan por detrás.
- **Colores**: los botones de detener vuelven a un rojo vivo, y cada botón lleva el color de lo que hace. Cancelar, cerrar y volver van en rojo, con borde y sin relleno. Los selectores (segmentados), los interruptores y las subpestañas toman el color de su apartado (el azul de Telegram, el verde de un motor…), no un morado fijo.
- **Barra superior**: notificaciones y tema llevan el mismo borde que memoria y disco.
- **Iconos y emojis**: cada cosa se ve igual en todas partes. Las acciones llevan siempre icono y las capacidades de un modelo de IA, siempre el mismo emoji, con su nombre al pasar el ratón.
- **«Iniciar todo»** ya no dice que falló cuando Nginx ya estaba encendido.
- **Túneles al salir**: al salir de WolfCore Dev los túneles se cierran siempre —también si deja los servicios encendidos— y el `.env` se restaura. Cerrar la ventana no los corta: la app sigue en la bandeja y el enlace funciona igual. Si la app se cae, el sistema los cierra con ella. Al iniciar solo se reabren solos los túneles de dominio propio con «Abrir al iniciar» activado; los demás se encienden de nuevo cuando los necesite.
- **Doctor**: reconoce un servicio propio que quedó suelto y lo cierra, en vez de tomarlo por otro programa; no avisa del puerto 443 si usted no usa HTTPS; no dice que falta Visual C++ cuando solo no pudo mirarlo; al cambiar un puerto comprueba que Nginx haya arrancado; y explica por qué marca un disco NVMe.
- **Revisar archivo**: si elige otro archivo mientras se revisa el primero, el resultado de uno ya no aparece sobre el otro.
- **Chat**: al volver a una conversación, la imagen que pidió se muestra otra vez en lugar de crearse (y cobrarse) de nuevo.
- **Restaurar una copia** hecha con otra contraseña: ahora la pide.
- **Contenedores**: al cambiar entre Docker y Podman se vuelve a leer la lista, en vez de decir que no hay nada.
- **Control remoto y LM Studio**: si falla la lectura, hay un botón para reintentar.
- **Crear scripts**: la consola de prueba es negra, como una consola real, sin el azul ni los tres puntos de ventana.
- **Mejorar imagen**: ya no ofrece instalar un programa que no se podía instalar.
- **Limpieza de disco**: el tamaño de la Papelera de reciclaje se calcula de verdad (recorre sus carpetas); si Windows no deja consultarlo, dice «desconocido» en vez de 0. Vaciarla sigue siendo definitivo y aparece marcada aparte con su aviso.
- **Git de proyectos (Subir, Bajar, Historial)**: varias correcciones para que el día a día con Git no falle.
  - Guardar un commit cuyo mensaje empieza por «#» (por ejemplo «#12 arregla el login») ya no deja el mensaje vacío.
  - **Subir** funciona aunque el remoto no se llame «origin»: toma el que sigue la rama o el único que haya.
  - Al intentar **Subir** sin ningún commit todavía, lo dice con claridad en lugar de fallar con un error técnico; y el botón **Subir** deshabilitado explica por qué (no hay nada nuevo que subir).
  - Las ramas con tildes o ñ (por ejemplo «corrección») se aceptan.
  - Se puede **cambiar a una rama que solo está en el remoto**: ahora aparece en la lista y, al elegirla, se crea la copia local que la sigue.
  - Los errores de **Traer** salen explicados y en su idioma (sin sesión en GitHub, sin red, u otro motivo), sin volcar el texto técnico de git ni ninguna clave: las credenciales de las direcciones se ocultan.

## [1.0.1] - 2026-12-25

### Novedades

- **Revisar proyecto** pasa a ser un paraguas con tres pestañas: **Funcionamiento** (recorre el sitio como un visitante y avisa de páginas rotas, enlaces caídos y problemas al cargar, con la opción de iniciar sesión antes y de guardar capturas de evidencia; no envía formularios ni borra nada), **Seguridad** (los fallos conocidos y las auditorías propias) y **Recorridos**.
- **Seguridad: auditorías propias del proyecto en `.md`.** Cada proyecto puede definir sus propias comprobaciones en archivos `.md` dentro de `.wolfcore/auditorias/`, extensibles sin tocar el programa: cada una pide una ruta del **propio** sitio local y mira la respuesta, en solo lectura y nunca hacia otro equipo ni otro puerto. Los hallazgos salen en su bloque «Auditorías propias del proyecto», con su nivel, qué se encontró y cómo arreglarlo.
- **Recorridos**: pruebas que recorren el sitio local como lo haría una persona (ir a una página, escribir en un campo, pulsar un botón, comprobar que aparece un texto). Cada paso deja una captura y, si algo falla, dice en qué paso y cómo arreglarlo. Se corren de uno en uno o todos, se crean a mano o se **generan con IA**. Las credenciales de prueba se guardan cifradas aparte, nunca dentro del archivo del recorrido, y solo se ejecutan contra el sitio local.
- **Probar con IA**, dentro de Recorridos: describa en lenguaje natural lo que quiere probar («ir a /acceder, escribir el correo y la clave, pulsar Entrar y comprobar que aparece Panel») y la IA conduce el navegador paso a paso, con su modelo local, un tope de tiempo y confirmación, usando las credenciales de prueba como referencia.
- Herramienta nueva **Crear imágenes**: genera imágenes con IA sin salir de WolfCore Dev (descripción, tamaño y estilo; galería, historial, y copiar, descargar o enviar a la papelera). Con **Gemini (Nano Banana)** y **OpenAI** (la clave vive en el almacén de secretos, solo en el proceso principal), con **Stable Diffusion WebUI** y **ComfyUI** en su propio equipo (127.0.0.1) sin clave, o con **Ollama** si el modelo sabe trabajar con imágenes. Permite subir una imagen para que el modelo la modifique, y el **Chat** también crea imágenes cuando se le piden, en los 16 idiomas; la primera vez que se usa un proveedor de nube en un proyecto pide confirmar el aviso de la nube.
- **Traducir y explicar**: en el editor de código, los registros, los errores y los terminales aparece un botón que pide a la IA una explicación en lenguaje llano y en su idioma de lo que está mirando. Si el modelo elegido sale a la nube y no está aceptado, no envía nada.
- Herramienta nueva **Crear scripts** (sección Sistema): scripts .ps1, .bat y .cmd para Windows, .sh para Linux y .sh o .command (doble clic) para macOS. Parta de una plantilla (copia diaria de una base MySQL o PostgreSQL con rotación, base con datos inventados, auditoría estilo Red Hat que solo lee, limpieza de temporales, respaldo de una carpeta, comprobar un sitio web, informe del equipo) o descríbalo y que lo escriba la IA con sus modelos, suscripciones o claves. Avisa de las líneas delicadas (borrar, formatear…), da la orden para programarlo cada día sin programar nada por su cuenta y, en Windows, convierte el .bat, .cmd o .ps1 en un .exe con su icono, sin descargar nada.
- **Crear scripts** permite tener sus propias plantillas: créelas, edítelas, renómbrelas, bórrelas o guarde cualquier script (también uno de la IA o una plantilla incluida) como plantilla nueva. Se importan y exportan en un archivo para compartirlas. Cada plantilla guarda una versión por tipo (.bat/.cmd, .ps1 y .sh/.command); si falta la del tipo elegido, ofrece usar la que existe o pedir a la IA que la adapte.
- **Consola de prueba** en Crear scripts: muestra línea a línea lo que haría el script (lo que escribe en pantalla, las variables que guarda, las órdenes que ejecutaría y cuáles son delicadas), con el aspecto de Símbolo del sistema, PowerShell o Bash y los argumentos que usted escriba. Es una simulación: no ejecuta nada.
- Herramienta nueva **Revisar archivo** (sección Seguridad): arrastre un archivo y le dice si está limpio, es sospechoso o es malicioso, y por qué. Junta su huella SHA-256, el antivirus de su equipo (Microsoft Defender en Windows, ClamAV en Linux y macOS si está instalado), VirusTotal (con su clave gratuita: cuántos antivirus lo detectan y qué tipo de amenaza es, explicada en palabras sencillas) y señales de engaño como «factura.pdf.exe», macros de Office o programas descargados de internet. Solo se envía la huella; subir el archivo a VirusTotal pide su confirmación. Puede mandarlo a la papelera o verlo en VirusTotal para descartar un falso positivo; nunca lo abre ni lo borra por su cuenta.
- «Editar con IA» enseña lo que hace mientras trabaja (pensando, leyendo, editando tal archivo, revisando), con su plan paso a paso y los cambios apareciendo en vivo. Lo propuesto se puede retocar a mano antes de aceptarlo, y lo rechazado desaparece en vez de quedar tachado. Si el modelo dice que cambió algo sin hacerlo, se le pide que lo haga y, si no, se avisa.
- **Editar con IA** revisa cambio a cambio, como Cursor o Antigravity: «Cambio 3 de 12» con Anterior y Siguiente (Alt+↑/↓ o F7), la vista baja sola a cada cambio y, al aceptar o rechazar uno, pasa al siguiente. Ctrl+Z y Ctrl+Y deshacen y rehacen lo decidido. Con el interruptor **Modo aprender**, cada cambio explica en palabras sencillas qué hace, por qué y por qué es buena opción; seleccione o pegue código y «Explicar esta selección» le dice qué hace.
- Tras estudiar la guía oficial de Antigravity y los atajos de Cursor, **Editar con IA** suma: **Comentar** en cada cambio para decirle a la IA qué quiere distinto (los comentarios se juntan sobre el cuadro del mensaje y se envían, con su archivo y su código, en el siguiente; se puede enviar sin escribir nada más), **Plegar todo / Desplegar todo** cuando hay varios archivos, Alt+Mayús+Intro para rechazar el cambio actual, y Ctrl+Intro y Ctrl+Mayús+Retroceso para aceptar o rechazar todo lo pendiente.
- **Revisar archivo** avisa, junto a la clave de VirusTotal, que la clave gratuita es de uso personal: VirusTotal no permite usarla en productos o servicios comerciales.
- Herramienta nueva **Auditar seguridad** (botón junto a «Revisar» en **Revisar mi proyecto**): busca fallos de seguridad conocidos en un proyecto local y entrega un informe ordenado por gravedad —crítico, alto, medio, bajo— con dónde está cada cosa y qué hacer. Solo lee. Analiza el código del proyecto (inyección de SQL y de comandos, secretos escritos en el código, `.env` subido al repositorio, depuración activada, CORS abierto, contraseñas débiles o de ejemplo) y, si usted lo deja, hace sondas de **solo lectura** (peticiones GET) al sitio local para ver archivos expuestos como `.env`, listados de carpetas, cabeceras y cookies de seguridad que faltan, errores de SQL y versiones que se revelan. Nunca ejecuta nada, nunca toca su base de datos y nunca sale de su equipo: solo direcciones locales (`localhost`, `127.0.0.1` o dominios `.test`/`.localhost`). Puede guardar capturas de las páginas como evidencia y borrarlas después, y copiar el informe para pedir ayuda. Los secretos reales se tapan en el informe.
- **Reparar todo** muestra un informe: qué encontró (una versión sin instalar, un servicio apagado, un proceso detenido, la configuración de Nginx), qué hizo con cada cosa, qué no pudo hacer y por qué, y si el proyecto ya abre. Se puede copiar para pedir ayuda.
- Editor de código: el minimapa baja con suavidad, el editor ocupa todo el alto, «Ir a archivo» funciona también sin carpeta abierta y el editor puede ir en claro aunque la app esté en oscuro.
- Agenda › Sincronizar: mande su agenda a Google Calendar, copie los eventos de Google a la suya, añada un evento suelto con un clic, o deje que su asistente de IA la lea y cree eventos por MCP. Crear un evento pide su confirmación; si tenía activado «Permitir sin preguntar» en Ajustes › Servidor MCP, ese ajuste ahora también vale para crear eventos. Los asistentes conectados pueden leer la agenda, también lo que trae de Google Calendar.
- Temas: los temas propios se pueden borrar. Los proyectos sin datos reales llevan una franja verde, como la roja de los que sí los tienen.
- GitHub: las cifras de cada repositorio (estrellas, descargas, problemas, propuestas, copias, observadores y visitas) van en tarjetas de color y llevan a su detalle: a su pestaña dentro de la herramienta o a su página en GitHub. «Siga cualquier repositorio» ahora busca primero y usted elige cuál seguir.
- IA local › Su equipo: la memoria dice su tipo (DDR4, DDR5…) y su frecuencia.
- Recuperar el PIN por correo: «Configurar con Gmail» lleva al formulario ya preparado y explica paso a paso cómo crear la contraseña de aplicación de Google, con un botón a su página.
- Personalizar terminal y Utilidades de terminal: cada utilidad muestra un ejemplo de cómo se ve en la terminal.
- «Abrir carpeta» aparece también al exportar diagramas, conversaciones, código, plantillas, uso de IA, la agenda, peticiones y eventos.
- Bases de datos: **Explorador de datos** para MySQL, MariaDB y PostgreSQL, desde el menú de cada base. Vea sus tablas, recorra las filas por páginas con filtros por columna, y use la pestaña **Consulta SQL** en solo lectura (el servidor rechaza cualquier escritura). Con el interruptor **Permitir escritura**, una sentencia que cambie datos pide confirmación en una ventana del sistema que dice cuántas filas afecta; si no la confirma, no se aplica nada. Copia las filas o el resultado. En los 16 idiomas y sin que la contraseña pase por la ventana.
- Bases de datos › PostgreSQL: botón **Abrir pgAdmin**, que viene dentro de PostgreSQL (con su huella SHA-256) y se abre sin pasar la contraseña por la línea de órdenes. Si una instalación anterior se quedó sin un archivo de pgAdmin, el botón pasa a **Reparar pgAdmin** y lo arregla reinstalando PostgreSQL, sin tocar sus bases ni sus datos. En Linux y macOS, si no está el `pgadmin4` del sistema pero tiene Docker o Podman, el botón pasa a **Abrir pgAdmin (contenedor)**: lo arranca con la imagen oficial `dpage/pgadmin4`, publicada solo en 127.0.0.1, le muestra la dirección y las credenciales para entrar (con copiar), y tiene un botón **Detener**. La contraseña se genera al azar y se guarda cifrada en su equipo; nunca viaja por la línea de órdenes ni queda en los registros. Si no hay ni pgAdmin del sistema ni un motor de contenedores, remite a pgadmin.org y, mientras tanto, al Explorador de datos.
- Bases de datos: un bloque único **Herramientas para ver sus datos** reúne, con el mismo aspecto y los mismos botones (Instalar / Abrir / Reparar, con «Instalando…» y su progreso), el Explorador de datos integrado, phpMyAdmin, Adminer, pgAdmin y **DBeaver**. Cada tarjeta dice en una línea para qué sirve y con qué motores funciona, y solo aparece con los motores a los que sirve. «Abrir» abre la base elegida donde la herramienta lo permite sin que la contraseña pase por la URL.
- **DBeaver Community** se instala con un clic (en Windows, el paquete portátil oficial de su release de GitHub, con su SHA-256, sin instalador ni permisos de administrador) y se abre sin pasar la contraseña por la línea de órdenes. En Linux y macOS, si no está el `dbeaver` del sistema, remite a dbeaver.io y, mientras tanto, al Explorador de datos.

### Correcciones

- Crear scripts: el `.exe` que genera a partir de un `.bat` o `.cmd` funciona en cuentas de Windows con espacios o paréntesis en el nombre (por ejemplo «Juan (casa)»), y rechaza argumentos con metacaracteres de `cmd`.
- Proyectos › Versiones: una versión fijada que no está instalada lo dice, y «Aplicar» explica por qué no se puede pulsar.
- Seguridad: el Chat y «Editar con IA» quitan también los secretos que van dentro de una dirección (webhooks de Slack y Discord, tokens de GitLab).
- Proyectos: el botón «Reparar todo» aparece siempre que hay algo que arreglar, no solo cuando falta una versión: también si un servicio que el proyecto usa está apagado (su base de datos, su PHP, Nginx…) o si uno de sus procesos se paró o falló. Al pasar el ratón dice qué hará.
- Botones: «Cancelar», «Cerrar», «Volver» y los demás botones neutros ya no se pintan del color principal al pasar el ratón; así no se confunden con «Guardar» o con la acción principal de al lado.
- Proyectos: si abre el detalle de un proyecto y se va a otra sección sin usar nada de él, al volver lo encuentra plegado; si lo usó (por ejemplo, para ir a su base de datos), sigue abierto para seguir donde estaba.
- Contenedores: con Podman, el aviso «No hay contenedores» dice «podman run» en vez de «docker run».
- Más herramientas ofrecen «Pedir ayuda a Zen-Pas» cuando algo falla: archivo hosts, configuración de Nginx, Ediciones de Windows, Limpieza del disco, Terminal remota, WSL, modelos de IA y la guía de la nube.
- Editor de código: los archivos .ps1 de PowerShell ya se colorean sin error.
- Capturar pantalla: al elegir Región, Ventana o Pantalla completa ya no se ve la herramienta un instante antes.
- Proyectos: el aviso de una versión que falta lleva a «Reparar todo», que la instala, en vez de repetir un botón aparte.
- Proyecto › Compartir: Túnel, Red local y FTP quedan alineados y «Compartir una carpeta o un archivo» va a la derecha, como los demás botones.
- Proyectos, memoria y disco: sus botones de icono conservan el color del texto del tema. En la primera edición de la 1.0.1 salían en turquesa, o en rosado con un tema turquesa.
- «Traducir y explicar»: la tarjeta con el resultado ya no se sale por la derecha del panel.
- El botón y el menú de cada proyecto dicen **Revisar proyecto**, como la herramienta que abren.

La 1.0.1 se volvió a publicar el 25 de diciembre con estos tres últimos arreglos. Como el número es el mismo, la aplicación no avisa: si la instaló antes, descargue el instalador e instálelo encima. Sus proyectos y datos se conservan.

## [1.0.0] - 2026-12-22

Primera versión oficial. Desde esta versión, WolfCore Dev se descarga y se actualiza desde [lacuevadezenpas/WolfCore-Dev](https://github.com/lacuevadezenpas/WolfCore-Dev); si ya la tenía instalada, se actualiza sola como siempre.

### Novedades

- Proyectos: «Reparar todo» arregla en un clic lo que impide arrancar un proyecto, y la nueva sección «Versiones» deja cambiar la de PHP, Node.js, Python y las demás desde el mismo proyecto.
- El Doctor ya no solo avisa: corrige lo que encuentra (proyectos que no arrancan, puertos ocupados por procesos huérfanos, herramientas de compilación) después de pedirle confirmación.
- Git › «Cambios»: deshaga los cambios de un archivo o de un grupo entero. Se guarda una copia y «Recuperar lo deshecho» la devuelve.
- «Sugerir commit» funciona también con modelos de su equipo (Ollama y LM Studio) y con su suscripción (Claude Code, Codex, Gemini CLI o Qwen Code), no solo con claves en la nube.
- WhatsApp tiene las mismas secciones que Telegram: Conversación, Modelo, Eventos (con exportar a CSV), Comandos y Seguridad.
- Área de juego de código: TypeScript, Ruby, Dart, Rust, Zig y C# se suman a PHP, JavaScript, Python, SQL, Go, Java y Bash.
- Portapapeles: guarda las imágenes de Recortes (Win+Mayús+S) y de los navegadores, y deja ordenar la lista arrastrando.
- GitHub: los repositorios públicos van en verde y los privados en ámbar, con un filtro para cada uno. «Siga cualquier repositorio» entiende cualquier dirección de GitHub, también una página de temas.
- El editor de código se parece más a un IDE, y los errores de cada pantalla ofrecen «Reintentar» y «Pedir ayuda a Zen-Pas».
- Al guardar o descargar un archivo (imágenes, conversor, PDF, grabaciones, texto a voz, códigos QR…), el aviso ofrece «Abrir carpeta», como un navegador.

### Correcciones

- Salud de discos: en los discos NVMe ya no aparecen como «No disponible» los contadores que solo existen en SATA, y la predicción de fallo sale del aviso del propio disco.
- Las ayudas de los botones ya no se quedan fijas después de pulsarlos.
- Las tarjetas solo se iluminan al pasar el ratón, sin el pequeño salto.
- Un proyecto de Python con su entorno `.venv` ya no avisa que falta la versión pedida.
- Al subir a leer un chat o un registro ya no salta al final; «Ir al final» lo lleva cuando quiera.
- La papelera de los procesos de un proyecto va en rojo, y «Editar con IA» aparece una sola vez.
- Seguridad: al copiar las bases de MySQL o MariaDB a una versión nueva, las rutinas, los disparadores y los eventos ya no pasan por el cliente `mysql` como administrador; se vuelven a crear uno por uno. Una rutina preparada con `delimiter` ya no puede colar sentencias.

## [0.4.0] - 2026-12-21

### Novedades

- WolfCore Dev para Linux y macOS, con las mismas herramientas que en Windows: proyectos `.test` con su candado, servicios, bases de datos, túneles, IA y copias. En Linux se instala con `.deb` (Debian y Ubuntu), `.rpm` (Fedora) o `.AppImage` (las demás); en macOS, con un `.dmg` para los Mac con chip de Apple y otro para los de Intel. Cada pantalla habla del sistema que usted tiene.
- «Máquina desechable», en Herramientas para Linux y macOS: un Fedora, Ubuntu, Debian o Arch completo para probar lo que no le dé confianza. La imagen se descarga de su sitio oficial, se comprueba con su huella y, al cerrar, todo se borra. En Linux se abre sola con QEMU; en los Mac con chip de Apple, con UTM y una guía de cuatro pasos.
- «Editar con IA», en Herramientas y en el botón ✦ de cada proyecto: pida un cambio con sus palabras y la IA lo propone archivo por archivo, en rojo lo que se quita y en verde lo que se pone. Acepte o rechace todo, un archivo o un trozo suelto. Nada se escribe hasta que usted lo acepta, y siempre puede deshacerlo.
- Vista en vivo: el proyecto funcionando al lado de los cambios, en tamaño completo, tableta o teléfono. Se actualiza al aceptar, dice los errores de la página y deja pedir que los corrija.
- Trabaja con la IA de su equipo, con sus claves de la nube o con su suscripción (Claude Code, Codex, Gemini CLI o Qwen Code). Los `.env`, las claves y los certificados nunca se comparten.
- GitHub en cada proyecto: elegir archivos, guardar el cambio con su nombre, subir y traer sin salir de WolfCore Dev. Si un archivo lleva una clave dentro, no lo deja subir y dice en qué línea está.
- «Actividad» del proyecto: los cambios, las comprobaciones que fallaron, los problemas y los comentarios de GitHub, en una sola lista por fecha.
- «Revisar mi proyecto» también está en Herramientas, y lo que encuentra en su código se puede corregir con «Editar con IA».
- Conversar por WhatsApp, en Control remoto: las mismas órdenes que por Telegram y preguntas a Zen-Pas, también con notas de voz. Se conecta con un código QR (WAHA, gratis, en un contenedor de su equipo) o por la vía oficial de Meta. Solo responde a su número.
- Órdenes nuevas en los dos chats: `/proyectos`, `/captura` (la pantalla del equipo), `/tunel` y `/cerrar_tunel` (el enlace público de un proyecto) y `/git` (sus cambios y últimos commits). Las tres últimas acciones vienen apagadas y piden el PIN.
- Código de recuperación del PIN: se muestra una sola vez al crearlo y sirve si lo olvida.
- «Grabar terminal», en Herramientas: abra una consola de este equipo, grabe lo que hace y guárdelo en «Mis grabaciones». Desde ahí puede verlo, exportarlo o subirlo a asciinema para compartir un enlace, con su cuenta o sin ella. También se guardan ahí las sesiones de la terminal remota.
- «Grabador de voz», en Herramientas: grabe o abra un audio, corte sobre la onda, quite el ruido de fondo, ecualice mientras escucha y guarde en WAV u OGG. Todo se queda en este equipo.
- Copias de seguridad en su nube, todo en una sola opción «Subir a la nube»: Google Drive, OneDrive, Dropbox, MEGA, pCloud o Box, directamente con su cuenta o por la aplicación de escritorio del servicio (si no la tiene, le lleva a su descarga oficial). Se inicia sesión en la página oficial del servicio (MEGA, con correo y contraseña) y la sesión queda cifrada en este equipo. Google Drive solo da acceso a los archivos que crea WolfCore Dev. Usa rclone, que se descarga con su huella oficial.
- «Portapapeles», en Herramientas: guarda los últimos 15 textos e imágenes que copie, en cualquier programa, y los vuelve a pegar desde una ventanita con un atajo. Se activa si usted quiere, queda cifrado en este equipo y no guarda lo que un gestor de contraseñas marca como oculto.
- «Habilidades», en IA: guías que el Chat sigue según lo que le pregunte, para que responda con método y no invente. Trae seis, deja crear las suyas, importar archivos SKILL.md y descubrir otras en GitHub. Ahí mismo está el «Contexto compartido»: lo que quiere que la IA sepa siempre.
- «Hooks» y «Plugins», en IA › Habilidades: programas que corren solos al preguntar en el Chat, al terminar una respuesta o al aceptar un cambio de Editar con IA, y paquetes en el formato de Claude Code, desde una carpeta o desde GitHub. Vienen apagados; cada hook enseña lo que va a ejecutar y pide permiso, y si el archivo cambia después deja de correr.
- Ramas en la fila de Git de cada proyecto: crear una, cambiar de rama y, si usted y el repositorio avanzaron a la vez, «Unir los dos…», que dice si se juntan solos o le deja elegir con qué se queda en cada archivo.
- Las reglas de IA de cada proyecto se escriben y se guardan en la misma pantalla, con «Añadir ficha del proyecto» para que cualquier asistente conozca su proyecto.
- Corrector de ortografía con sugerencias al pulsar con el botón derecho, también en el Chat.
- «Certificados», en su propio apartado: qué es el candado de https://, para qué sirve, si es seguro y dónde se confía. Si falta activarlo, el botón «Activar certificado» está ahí mismo.
- «Pruebas», en cada proyecto: cuenta los archivos de prueba y los ejecuta en PHP, Node.js, Bun, Deno, Python, Django, Go, Rust, .NET, Java y Rails. Dice por su nombre las que fallaron y permite corregirlas con IA. Si no hay ninguna, explica qué son y crea la primera.
- Buscador en Servicios y en «Sin instalar».

### Cambios

- Todos los botones siguen un solo estilo, sin rellenos fuertes, y los que van juntos tienen colores distintos según lo que hacen. Las opciones y pestañas se ven igual en todas las pantallas.
- Al pasar el ratón, cada botón se tiñe de su propio color, en toda la aplicación, para que se vea que se puede pulsar. En «Mi equipo», «Copiar resumen» ya no queda pegado a la última línea.
- «Olvidé el PIN» exige una prueba de que es usted: el código de recuperación, el del correo o esperar 24 horas. La espera se avisa en sus chats y desde ellos se puede cancelar. Vincular el primer correo también pide el PIN. Antes, quien usara el equipo podía cambiarlo sin más.
- La pregunta al salir («¿Apagar los servicios?») aparece en la ventana, con los colores de su tema.
- La X de cerrar queda limpia; el círculo aparece al pasar el ratón o al llegar con el teclado.
- Cualquier error trae la ayuda de Zen-Pas o de Doctor, también los mensajes breves.
- Crear, cambiar o recuperar el PIN y vincular el correo solo se dan por hechos cuando quedan guardados en el disco. Si el guardado falla, se dice y todo sigue como estaba.
- Liberar memoria enseña en qué paso va (medir, elegir, liberar y comprobar) y tarda menos.
- «Revisar mi proyecto» ofrece qué hacer con cada problema: arreglarlo con un clic si WolfCore Dev lo conoce, corregirlo con IA (solo ese o todos) o llevarlo al Doctor.
- El diagrama de cada proyecto es ahora «Diagrama de servicios»: incluye también sus procesos y todos los servicios de los que depende, dice cuántos están encendidos y enciende los que faltan.
- La fila de Git de cada proyecto comprueba el repositorio al abrirla y al volver a la ventana, dice si está al día y cuándo se comprobó, y trae «Guardar y subir» y «Subir».
- Las versiones se consultan cada dos horas (antes, seis) y la lista se actualiza sola mientras está abierta.
- Doctor vuelve a comprobar cada hallazgo después de repararlo, y lleva a la ventana exacta de las exclusiones del antivirus.
- Traer cambios ya no obliga a guardar antes si lo que llega no toca los mismos archivos.
- «Máquina de pruebas» reemplaza el nombre «Windows Sandbox» en las pantallas.

### Correcciones

- Al limpiar el disco desde la barra superior, la barra enseña el avance de verdad: porcentaje, archivos, espacio liberado y lo que falta aproximadamente. Antes salía llena desde el principio.
- Las fuentes, los espacios y los bordes usan las mismas medidas en todo el programa.
- Actualizadas tres bibliotecas con avisos de seguridad.
- Ninguna consulta ni consola queda abierta al cerrar WolfCore Dev, así nada impide actualizarlo.
- WhatsApp por código QR contesta a ritmo de persona (leído, «escribiendo…» y pausas) para bajar aún más el riesgo de suspensión, y el aviso lo explica.
- Los proyectos que escriben `http://` en sus enlaces ya no se ven sin estilos al abrirlos con `https://`. Vale para todos, los nuevos y los que ya tenía: se aplica solo la próxima vez que se encienda Nginx.
- El diagrama ya no enseña en marcha un camino cuyo servidor web está apagado.
- PostgreSQL: respaldar, restaurar o cambiar de versión justo después de encenderlo ya no falla; se espera a que atienda.
- Un registro de cientos de MB ya no congela la aplicación.
- Las pruebas de Laravel nunca corren sobre la base de datos del proyecto: si no indica otra, usan una temporal en memoria.
- El Chat guarda los archivos con el nombre que usted pide y no confunde el nombre con el contenido.
- Al pasar el ratón, el botón de WhatsApp y la tarjeta de Podman usan su propio color, también en el texto.

## [0.3.4] - 2026-12-19

### Novedades

- Temas personalizados, en Ajustes › Apariencia › «Crear un tema»: parta de cualquier tema y cambie el fondo (con degradado, si quiere), las tarjetas y el menú, el color principal y el texto, con una vista previa al momento. Si un color no se leería bien, se ajusta un poco y se dice cuál. Los suyos se editan y se borran, sirven de favoritos y también con «Seguir al sistema».

### Cambios

- «Instalar» y «Descargar» se ven igual en todas las pantallas, y las tarjetas de los agentes de IA quedan alineadas.
- El menú lateral ya no lleva líneas entre Trabajo, Entorno y Utilidades.
- Contenedores: un clic en cualquier parte de la tarjeta de Docker o de Podman la elige y muestra sus pasos.
- Tema oscuro más suave: los campos desactivados (como el subdominio), el formato de hora y los demás fondos casi negros toman el tono del resto.

### Correcciones

- Los desplegables de disco y memoria de la barra superior ya no se cortan en ventanas bajas.
- Textos de botones, etiquetas y recuadros centrados de verdad.
- Windows Sandbox, WSL, Contenedores y Doctor ya no repiten la misma información.

## [0.3.3] - 2026-12-18

### Novedades

- «Revisar mi proyecto», en cada proyecto: lo recorre como un visitante y dice en palabras sencillas qué falla, en qué página y cómo arreglarlo. Encuentra páginas que no abren o dan error, enlaces rotos, imágenes y archivos que faltan, errores de JavaScript, páginas lentas o que no caben en el celular y archivos privados a la vista. Puede iniciar sesión antes para revisar también lo privado. Al revisar no envía formularios ni borra nada, y no usa IA ni Internet.
- «Arreglar» en lo que encuentra la revisión, cuando la causa es conocida: encender la base de datos, crearla, crear las tablas que faltan, enlazar las imágenes subidas, compilar los estilos, instalar dependencias o crear la clave del proyecto. Antes enseña lo que se va a ejecutar, guarda una copia de la base si va a cambiarla y al terminar revisa otra vez. Su código no se toca: para eso, «Preguntar por todo a Zen-Pas» le deja el informe ya escrito. Doctor enseña los proyectos con algo por arreglar.
- Zen-Pas y el Chat responden antes: los modelos que «piensan» (como Qwen 3.5) contestan directo, el modelo local no se recarga entre preguntas y la conversación ya no se corta por falta de memoria. En el Chat, el botón de la bombilla («Pensar más») deja que razone en las preguntas difíciles.
- Respuestas más claras: primero la respuesta, pasos numerados con el botón exacto y, si no lo sabe, lo dice.
- Si el proveedor de la nube se queda sin cuota gratuita o sin conexión, contesta el modelo de su equipo y se avisa. Una clave rechazada no se tapa: se dice para que la arregle.
- En el selector de modelo, «Usar una clave gratis…» lleva a las guías de claves gratuitas (Gemini, Groq, OpenRouter…). Las suscripciones de Claude, ChatGPT o Gemini se usan con sus programas oficiales, en IA › Agentes.
- Voces Supertonic en Texto a voz: naturales, gratis y locales, en 15 idiomas (también turco, japonés, coreano e indonesio, que no tenían voz local).
- Lectura en voz alta con las voces de Google Gemini, gratis con una clave de Google AI Studio.
- Nuevo proyecto: propone su carpeta de proyectos, el botón desactivado dice qué falta y lo que aún no está instalado sale en ámbar («pendiente»), no en rojo.

- Crear sitios sin ventanas de Windows: acepte el permiso de dominios una sola vez («No volver a pedirlo») y los siguientes proyectos se crean sin interrupciones. Se da o se retira en Ajustes › HTTPS y solo vale para dominios locales, como `.test`.
- «Comprobar si abre», en el menú de cada proyecto y al terminar de crearlo: pide la página de verdad y, si da 404, 500 o 502, dice la causa (carpeta equivocada, base de datos que falta, servidor apagado, dependencias sin instalar…), ofrece el botón que lo arregla y deja preguntarle a Zen-Pas.
- Al agregar un proyecto que ya existe, se revisa qué necesita (PHP, Composer, Node, la base de datos…) y se instala ahí mismo antes de empezar.
- Ayuda cuando algo falla, en todas partes: los errores de asistentes, instalaciones, importaciones, GitHub y servicios traen «Pedir ayuda a Zen-Pas» con la pregunta ya escrita y, fuera de los diálogos, «Buscar la causa con Doctor», que lo abre ya revisando.
- Sin Internet, o si un servidor no responde, los errores dicen qué comprobar en lugar de «fetch failed».
- Conversor: Unir, Dividir, Comprimir y Girar PDF tienen cada uno su dibujo y su color.
- Cada botón lleva el color de lo que hace (verde guarda o crea, azul consulta, ámbar cambia, rojo quita): quedaban más de 150 en gris o sin clasificar.
- Se acabaron los bordes dobles al elegir una herramienta, una opción o un campo.
- Todos los botones, campos y listas de una misma fila miden lo mismo en todas las pantallas. El aviso de dominios sin registrar ya no sale dos veces en Proyectos y los avisos ámbar del tema oscuro casan con el resto.
- Si ya tiene PostgreSQL, MySQL u otra base instalada por su cuenta, la de WolfCore Dev elige sola un puerto libre al encenderse por primera vez y lo avisa. La suya no se toca.
- La carpeta que se abre en el navegador se reconoce sola (`public`, `web`, `dist`…), aunque se elija `public` o la carpeta que quedó al descomprimir un zip.

### Cambios

- «Encender» y los demás botones principales de tarjetas y barras van en contorno, como «Apagar», «Actualizar» o «Cambiar versión». Cada uno conserva el color de su acción.
- Los selectores («Elegir un tema» o «Seguir al sistema», cómo se transcribe el dictado, formatos, duraciones) tienen el mismo diseño que los botones y siguen el color del tema. Las opciones con un significado propio llevan su color.
- Telegram en azul, WhatsApp en verde, Docker en azul y Podman en morado, también en sus botones. MariaDB pasa a celeste: el rojizo parecía un error.
- Los perfiles Novato, Intermedio, Experto y Personalizado tienen cada uno su color y su dibujo.
- Rendimiento enseña una tarjeta por cada disco del equipo, y los títulos van en mayúsculas.
- El filtro del centro de avisos es un menú junto a «Limpiar historial», con cada clase en el color de su etiqueta.
- Windows Sandbox ofrece también abrir las Características de Windows y dice qué casilla marcar.
- En el Chat, los botones de adjuntar, dictar y hablar van juntos y del mismo tamaño.
- El marco que señala una fila al llegar desde otra pantalla es más fino.
- Al cambiar de tema, la ventana pasa de uno a otro con un fundido suave. El borde de lo que queda elegido es más tenue en toda la aplicación.
- Tablas: cada título queda centrado sobre sus datos (CPU, RAM, PID, puerto, tiempos, tamaños, estados y acciones), con la misma regla en todo el programa. La línea entre filas de «Servicios y procesos» ya no se parte.
- Tema oscuro: ventanas, tarjetas, campos, desplegables y cabeceras de tabla pasan del gris al azul noche de la interfaz. En los demás temas, las tablas toman el color del tema.
- El icono de Telegram sale de la barra superior; se entra por **Control remoto**. El aviso de acciones bloqueadas sigue llegando.
- El panel de Zen-Pas se titula «Asistente».

### Correcciones

- Composer se instala en su versión más reciente: la antigua que se proponía hacía fallar Laravel.
- React, Vue, Svelte, Angular y Astro abren en su dominio `.test` (antes daban «Blocked request»). Django también lo acepta.
- Nuxt y Django se crean de principio a fin; .NET y Ruby se instalan desde el asistente.
- Los proyectos de Node y Python ya existentes quedan con su servidor listo para encender.
- Claves SSH: cada clave nueva se comprueba antes de guardarla; una de cada 256 quedaba ilegible.
- Al borrar un sitio local, Windows ya no pide permiso.
- Si un paso largo se queda callado, el registro avisa de que sigue trabajando.
- Limpieza de disco: «Detener», «Ver registros» y «Volver a empezar» ya no quedan pegados al texto, y las cifras no mueven la pantalla mientras cambian.

## [0.3.2] - 2026-12-17

### Novedades

- Herramienta nueva: GitHub. Muestra sus repositorios y los que siga, con estrellas, descargas, visitas, ramas, cambios, versiones y problemas reportados. Los comentarios se leen ahí mismo y se responden con su confirmación, sin abrir la página.
- Chat: el modelo entrega archivos que se guardan de una vez, y cualquier respuesta se guarda como Word, PDF, Excel, página web o Markdown. También prepara recordatorios, eventos, alarmas, temporizadores y notas, que usted confirma.
- «Lo que viene»: al abrir el programa, y de vez en cuando, se ven los recordatorios y eventos que se acercan. Cada uno se puede recordar más tarde o no mostrar hasta su hora.
- Zen-Pas y el Chat miran lo que ya existe antes de crear algo: si el recordatorio ya está, lo dicen y lo abren. También responden «¿qué recordatorios tengo?».
- El centro de avisos se filtra por errores, avisos, información o sin leer.
- Alarmas con once tonos, varios largos y más fuertes, como los de un móvil.
- Reloj en 12 h, 24 h o automático, para toda la agenda.
- Servicios › Sin instalar instala ahí mismo: «Instalar la última» descarga la versión estable más nueva con su barra de avance y «Cancelar»; «Elegir versión» lleva a la lista completa.
- Temas favoritos: marque con la estrella hasta cinco y son los que salen en el botón de tema, junto a «Seguir al sistema».
- Home a Pro: al pulsar la tarjeta de Home se ve qué incluía, y con Pro, qué cambia.
- Ajustes › Control remoto reúne Telegram y WhatsApp: si están conectados y cómo abrirlos.
- En Linux y macOS, donde no existe Windows Sandbox, la herramienta ofrece máquinas virtuales de ese sistema: GNOME Boxes, virt-manager (QEMU/KVM), UTM, VirtualBox, VMware Fusion y Parallels. Queda preparada para cuando WolfCore Dev salga en esos sistemas.

### Cambios

- Zen-Pas y el Chat no dan detalles internos de cómo está hecho WolfCore Dev.

### Aspecto

- Las notificaciones salen arriba a la derecha, con fondo sólido: ya no tapan a Zen-Pas ni el botón de enviar del Chat.
- JSON reserva el sitio del resultado desde el principio, como SQL.
- En cada proyecto, HTTPS, «Datos reales» y las demás etiquetas van juntas arriba, al lado del nombre.
- MySQL pasa de naranja a verde azulado, como su logotipo.
- Más botones con el color de lo que hacen, para no confundir dos seguidos: abrir, copiar, marcar, pausar o reanudar ya no comparten color.

### Correcciones

- La conversación de Telegram muestra siempre lo que usted escribió: los avisos de red repetidos la llenaban y borraban sus mensajes.
- Zen-Pas se pone translúcido en cualquier zona, también sobre el menú y la barra superior. Si tapa un botón, el clic llega al botón; al detener el puntero encima, despierta y se puede abrir o mover.

## [0.3.1] - 2026-12-17

### Novedades

- Zen-Pas ya hace cosas: pídale un recordatorio, un evento, una alarma, un temporizador o una nota, que abra una herramienta o que inicie o detenga un servicio. Lo deja preparado y solo lo hace cuando usted pulsa el botón; después le dice dónde quedó y le lleva allí.
- Por Telegram, `/nota` y `/alarma` crean notas y alarmas, con su permiso y su PIN. La respuesta dice dónde se guardaron.
- La conversación de Telegram se ve como en Telegram: sus colores en claro y en oscuro, fondo con dibujos, la hora dentro del globo y las órdenes resaltadas.
- Contenedores muestra Docker y Podman cada uno en su tarjeta, con su estado y el botón para usarlo o instalarlo paso a paso.
- Servicios tiene una pestaña «Sin instalar» propia, entre Servicios y Versiones.
- LM Studio muestra qué sabe hacer cada modelo (visión, código, razonamiento, herramientas), como Ollama. Lo que se deduce del nombre se marca como estimado.
- Windows Sandbox abre las Características de Windows y explica qué casilla marcar, igual que WSL.

### Aspecto

- Interruptores nuevos, de vidrio y con el color del tema, en vez del gris de antes. Los rótulos de los grupos, las tablas y el menú también llevan color.
- Los primeros pasos de Inicio son cuatro recuadros iguales, con su icono, para qué sirven y en qué van.
- Home a Pro muestra de un vistazo su edición, la de destino y lo que añade, con los pasos numerados.
- OmniRoute va al lado de Free LLM API, con la misma tarjeta.
- Cada motor tiene su color: MySQL naranja, PostgreSQL azul, MariaDB rosado; Ollama turquesa y LM Studio violeta. Se sabe en cuál está sin leer.
- Los botones llevan el color de lo que hacen: azul para consultar o copiar, ámbar para cambiar o restaurar, verde para guardar, instalar o añadir, rojo para detener o quitar. Cancelar y cerrar siguen neutros.
- Las etiquetas (marco, puerto, rama, «Sin preparar»), los recuadros y las pestañas dejan el gris oscuro y toman el tono de su tema, con mejor contraste.
- El botón de tema ofrece siempre WolfCore claro y WolfCore oscuro, aunque use otros.
- Zen-Pas vuelve a ponerse translúcido cuando tapa algo, sin encogerse ni moverse.
- El botón que contrae el menú queda centrado con el logo.

### Instalador

- Instala menos de la mitad de archivos (de 7.106 a 3.285) y la descarga baja de 204 a 170 MB.
- Icono más nítido: incluye los tamaños que Windows usa con la pantalla al 125, 150 y 200 %.

### Correcciones

- Google Antigravity, OpenCode y Claude aparecen como instalados aunque se hayan instalado desde su web y no con winget.
- Los menús ya no se cortan contra el borde: se abren hacia donde caben.
- En la tarjeta del proyecto, los botones de base de datos y de código vuelven a la fila de los demás.
- «Sandbox» en un proyecto se abre al momento y dice que está comprobando; antes parecía bloqueado hasta entrar a Herramientas.
- Los botones del disco y de la memoria miden lo mismo.
- La lista de editores de un proyecto se abre más rápido.
- El botón del disco ya no congela la ventana en equipos con muchísimos archivos temporales: la carpeta se lee por partes. Limpiar tampoco la bloquea.
- Ese panel ya no dice «No hay nada seguro que limpiar» cuando la búsqueda se corta por tiempo: muestra lo encontrado hasta ese momento y permite limpiarlo.

## [0.3.0] - 2026-12-16

### Novedades

**Más fácil de empezar**

- Aspecto nuevo: menú y cabecera de cristal, tarjetas alineadas y avisos en tono neutro; el rojo queda solo para los problemas de verdad. Si prefiere menos efectos, respeta «reducir transparencia» y «reducir movimiento» de Windows.
- Inicio guía a quien empieza: «Prepare su entorno» muestra cuatro pasos con su avance, y cada paso terminado se pone en verde esmeralda.
- Usted elige cuánto ver: Novato, Intermedio, Experto o Personalizado, herramienta por herramienta. Se cambia cuando quiera en Ajustes › Perfil de uso.
- Cuando algo falla, los mensajes nuevos dicen qué pasó y qué puede hacer, con «Pedir ayuda a Zen-Pas». La pregunta se abre escrita y con las claves ocultas para que usted la revise; no se envía sola.
- Crear un proyecto en un equipo limpio: dice qué falta (PHP, Composer, la base de datos) y lo instala en orden con «Instalar lo que falta».
- «Reportar un problema» guiado desde Ayuda, Doctor, Ajustes y los avisos de error: tres preguntas y un resumen técnico que usted ve entero antes de copiarlo. Quita claves, rutas, nombres de proyecto, dominios, IP y correos, y no envía nada por su cuenta.
- Guía para principiantes reescrita paso a paso, con acceso desde Inicio y Ayuda. Explica el aviso azul de Windows y cómo comprobar el instalador.
- Asistentes paso a paso para WSL, Personalizar terminal, Contenedores y Windows Sandbox.

**Proyectos y Git**

- Exporte un proyecto a un archivo .wolfcore e impórtelo en otro equipo, con un aviso de todo lo que viaja dentro.
- Git muestra las novedades del repositorio remoto: cambios nuevos con «Traer cambios» y, con GitHub conectado, solicitudes, incidencias y comentarios.
- Cada proyecto muestra su base de datos, con acciones para abrirla, respaldarla o crearla.
- Los dominios pueden usar otra extensión además de .test (.local, .localhost y otras con confirmación), con HTTPS.

**Servicios y bases de datos**

- Servicios separa lo que está en marcha, los lenguajes y herramientas instalados (también Node.js, Python y otros que ya tuviera en Windows) y una sección «Sin instalar».
- Al pasar sus bases a otra versión de MySQL, MariaDB o PostgreSQL viajan también sus usuarios, con su clave de siempre, y los eventos programados. Si algo no se pudo copiar, se dice qué y cómo recuperarlo. La versión anterior queda intacta.
- Después de ese cambio, los proyectos que sigan en la versión anterior aparecen en una lista con un botón para apuntarlos a la nueva: muestra qué líneas del archivo `.env` cambian, guarda una copia y solo escribe cuando usted confirma. Los avisos salen en los 16 idiomas.

**Inteligencia artificial y voz**

- IA local lista sin configurarla: «Preparar la IA local» elige el modelo adecuado para su equipo y lo instala con su permiso.
- Guía para usar modelos gratuitos con Free LLM API, y plantillas de SambaNova y Cohere, con avisos de límites y de uso de datos.
- Guías de IA en la nube comprobadas el 16 de diciembre de 2026: cada proveedor dice si es gratis, da un crédito de prueba o es de pago. Los modelos retirados de Groq y OpenRouter se cambiaron por otros vigentes.
- Texto a voz usa las voces de Windows sin descargar nada, voces locales de hindi y chino y, con su cuenta, Azure AI Speech y ElevenLabs.
- Claude Code, Codex y otros asistentes se conectan sin claves que caduquen. Antes de detener un servicio, cerrar un túnel o traer cambios de Git, le preguntan a usted.

**Control remoto y avisos**

- «Control remoto» reúne Telegram y WhatsApp. WhatsApp envía avisos con la API oficial de Meta, con una guía paso a paso.
- Los recordatorios tienen motivo, avisos previos, tono y «aplazar», y se pueden manejar desde Telegram con un PIN.

**Herramientas**

- Comprimir y Descomprimir, rehechas: más formatos, contraseña, partes, comprobación del archivo y tres pasos claros.
- Área de juego: ejecuta también SQL, Go, Java y Bash, y trae 44 retos guiados con pistas e insignias.
- Herramientas nuevas para el código: Cron (explica un horario, lo arma y muestra sus próximas ejecuciones), Colores (formatos, contraste y paleta), SQL (ordenar una consulta y crear datos de prueba) y Texto (mayúsculas y estilos, contar, ordenar líneas, HTML y bases numéricas).
- «.htaccess → Nginx» convierte las reglas de un proyecto que venía de Apache y señala, con el motivo, las que debe revisar usted.
- Claves SSH: vea sus claves públicas, cree una nueva sin sobrescribir ninguna y siga los pasos para usarla en GitHub.
- Mi red consulta los registros DNS de un dominio y revisa su SPF y DMARC.
- Buscar ofrece «Abrir ubicación» en cada resultado, también en las carpetas.
- WSL: «Volver al aspecto anterior» devuelve el tema que tenía la terminal sin tocar lo que usted haya escrito en su archivo.
- Historial con buscador en el Chat y en Zen-Pas, y temas favoritos.
- El menú lateral se pliega con un botón en el borde o con Ctrl+B.

### Correcciones

- MariaDB y la extensión pgvector vuelven a poder instalarse: sus sitios oficiales cambiaron el servidor de descarga y la aplicación lo rechazaba.
- Al pasar de MySQL 8.0 a 8.4, los usuarios con el método de clave antiguo ya no se quedan fuera: el de cada proyecto se vuelve a crear con su misma clave, y si no es posible se dice cuál falta y cómo crearlo.
- Una base de datos que tarda en arrancar (disco lento, o recuperándose de un apagón) ya no se cierra a los 15 segundos: tiene 2 minutos, y si falla de verdad se avisa al momento.
- Si abría WolfCore Dev desde PowerShell 7, la orden `wolf` y la conexión con asistentes no se activaban, y otras comprobaciones del equipo podían fallar. Corregido.
- Si un asistente cancela lo que pidió o se cierra, su ventana de confirmación se cierra también y la acción ya no se puede ejecutar. Sus respuestas ocultan las claves que hubiera en notas o mensajes de error.
- JSON conserva los números tal como se escribieron al dar formato.
- Guardar un código QR solo anuncia «guardado» cuando el archivo existe.
- El Cliente HTTP ya no muestra la respuesta de una petición que cerró.
- El Editor de código y el Editor de PDF ya no dan por guardado lo que escribe mientras guardan, y borrar una página de un PDF no vacía el formulario rellenado.
- Editor de PDF: la firma y las imágenes ya no se deforman, tampoco en páginas giradas. «Reemplazar» avisa si otro programa cambió el archivo desde que lo abrió, y le deja guardar una copia, volver a cargarlo o reemplazarlo.
- Compartir en la red local y los códigos QR ya no ofrecen la dirección de una VPN. Si el equipo está en varias redes, usted elige, y conectar una VPN no corta lo que comparte.
- Contenedores, Túneles y Depuración muestran todas sus acciones y los mensajes completos también en una ventana estrecha.
- Reanudar una subida por FTP conserva lo que ya se había enviado.
- Terminal remota por Telnet: se ve lo que escribe cuando el servidor no lo muestra, y nunca la contraseña cuando el servidor la oculta.
- La Terminal remota no pierde la grabación si se cae la conexión.
- Imagen a texto y Voz a texto nunca muestran el resultado de un archivo anterior, y cancelar ya no aparece como un error.
- Los recordatorios mensuales antiguos no se saltan meses, y Hora mundial acierta el día de cada ciudad.
- Las copias de seguridad incompletas dicen qué faltó y cómo resolverlo, y no reemplazan a las completas.
- Si los avisos por correo se pausan por fallos seguidos, se lo dice y deja reintentar.
- Un dato dañado en la configuración ya no hace perder el resto de sus ajustes.
- Importar de XAMPP, Laragon, FlyEnv y otros programas respeta los dominios que no terminan en .test y no confunde proyectos de Node, Java, Go o Python con sitios PHP.
- Un .env existente se respeta: se usa su base de datos y solo se ajusta la URL si apunta a otro servidor local.
- MySQL y MariaDB usan una carpeta temporal propia: arrancar otro servidor o limpiar los temporales de Windows ya no puede interrumpir una consulta.
- El Doctor explica qué pasa, qué significa y cómo arreglarlo antes de mostrar los botones.
- Los mensajes sobre proyectos sin confianza nombran el botón real, «Confiar en este proyecto», y el botón está también en Pruebas, Tareas y la fila del `.env`.
- Limpiar disco responde enseguida y no se queda pensando.

### Seguridad

- Los proyectos ajenos no ejecutan nada por su cuenta: Git y los comandos trabajan con límites hasta que usted pulsa «Confiar en este proyecto».
- Restaurar un respaldo usa una cuenta limitada y revisa antes su contenido.
- El instalador de una actualización se comprueba otra vez justo antes de ejecutarse.
- Los archivos descomprimidos conservan la marca de descarga de internet y no pueden salirse de la carpeta elegida.
- Los registros y los mensajes ocultan más tipos de clave.
- Symfony y otros proyectos con public/index.php se sirven siempre desde public/: la configuración y el código fuente no quedan a la vista.

## [0.2.3] - 2026-12-10

### Novedades

- Hermes Agent aparece con su retrato oficial en IA › Agentes.
- El buscador de Herramientas y Ctrl+K encuentran las tareas por palabras clave (por ejemplo «unir pdf», «firmar», «grabar pantalla», «md5»).
- Fortaleza de contraseña explica por qué una clave es débil, cómo mejorarla y cuánto tardaría en adivinarse.
- El Analizador de URL muestra el dominio real y avisa cuando un enlace imita a una marca conocida.
- Versiones avisa en ámbar de las series a punto de quedarse sin soporte.

### Correcciones

- Editar PDF deja escribir al crear un texto o una nota con un clic.
- La vista previa de Grabar se trae al frente y avisa si el video no carga.
- Soltar un archivo dentro de una herramienta ya no le saca de ella.
- Voz a texto muestra un indicador mientras carga, sin saltos.
- Lista ↔ comas pone comillas en listas mixtas y explica la opción de escapar comillas.
- Servicios sin nada instalado muestra un solo mensaje claro; los botones desactivados dicen por qué.
- Tarjetas de Complementos simétricas, cajones con el ancho de su contenido, el botón ✕ en su idioma y Ctrl+K que respeta lo que está escribiendo.
- El lobo de la esquina se vuelve casi transparente sobre el texto.
- Agenda, Markdown (casillas de tareas), Comparar, Cliente HTTP, Cripto, OCR y Descomprimir: varios detalles de claridad y coherencia.

## [0.2.2] - 2026-12-10

### Correcciones

- La actualización desde la app se instala sin el asistente: la app se cierra, Windows puede pedir permiso y se vuelve a abrir sola.
- Limpiar disco ya no se queda pensando: revisa los navegadores una sola vez, muestra el avance por categoría, tiene topes de tiempo y cuenta los archivos que no pudo leer.
- Los botones que detienen servicios, procesos y contenedores se ven en rojo.
- La barra de tareas ya no puede mostrar el átomo de Electron en lugar del lobo.

## [0.2.1] - 2026-12-10

### Correcciones

- Primera versión que llega por la actualización desde la propia app (Ajustes › Actualizaciones).
- Al publicar una versión, la frase de la clave muestra un asterisco por carácter e ignora lo tecleado antes de la pregunta.

## [0.2.0] - 2026-12-10

### Novedades

- Actualización desde la propia app: Ajustes › Actualizaciones busca, descarga y verifica la versión nueva, y la instala con un clic tras un respaldo previo.
- Zen-Pas y el Chat conversan por voz con «Hablar»: transcripción en el equipo y respuesta leída con voces naturales locales o, si usted lo acepta, con la voz de un proveedor.
- IA › Chat como asistente general, con capturas, archivos y bloques de código para copiar o guardar.
- Telegram: pasos de conexión en vivo, notas de voz transcritas en el equipo, respuesta con audio y conversación con aspecto de mensajería.
- IA › Voz con proveedores (Agregar proveedor, como en IA › Nube); IA › Local con pestañas para Ollama y LM Studio.
- Temas: puede elegir cuáles aparecen en la galería («Personalizar lista»).
- Diagrama por sitio en Proyectos, «Volver al diagrama» desde el esquema de bases de datos y phpMyAdmin con inicio de sesión por proyecto.
- Lectura más cómoda: guías con estilo de artículo y letra que crece con la ventana, pestañas y secciones plegables homogéneas, barras de progreso también al desinstalar.
- Icono del lobo en la barra de tareas y en la bandeja (en líneas, con el color del estado); iconos de marca de todos los agentes.

### Seguridad

- La voz de un proveedor exige un aviso aceptado para ese proveedor y nunca envía rutas ni claves; las respuestas basadas en documentos se leen con la voz local.
- Las notas de voz de Telegram nunca salen a la nube sin su permiso propio, y el PIN no se acepta por voz.
- Las actualizaciones solo se instalan si su firma Ed25519 coincide con la clave pública que lleva la app.

## [0.1.0] - 2026-11-30

### Novedades

- Entorno local completo en Windows: Nginx, varias versiones de PHP, sitios `.test` con HTTPS propio, túneles de Cloudflare y archivo hosts con bloque propio.
- Bases de datos (MySQL, MariaDB, PostgreSQL con pgvector, Redis y MongoDB), respaldos, restauración y Adminer.
- Proyectos con receta de preparación, procesos y tareas, Git, variables `.env` y plantillas.
- Herramientas locales: conversor de documentos, editor de código, diferencias de carpetas, búsqueda, captura de pantalla, imagen a texto (OCR) y voz a texto con motores opcionales, cliente HTTP, Oh My Posh guiado y más.
- IA local con Ollama y proveedores en la nube con claves guardadas cifradas; asistente que nunca ejecuta nada reservado sin su confirmación.
- Doctor de problemas, salud de discos, medidor de red y avisos.
- 16 idiomas completos.
- Ayuda con el manual dentro de la app, y esta pantalla de **Acerca de** con créditos y licencias de terceros.

### Seguridad

- Todo lo que se descarga (servicios, motores opcionales, fuentes) se verifica con una huella SHA-256 oficial; si no hay huella oficial, no se descarga.
- Las actualizaciones de la app se firman con Ed25519: sin clave de publicación el actualizador está desactivado, y una firma alterada o una descarga cortada se rechazan.
- Ningún secreto va en los registros ni en lo que ve el asistente.

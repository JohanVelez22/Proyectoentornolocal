# 13 · Perfiles y ajustes

## Para qué sirve

La pantalla **Ajustes** reúne todas las preferencias del entorno (tema, idioma, perfil de uso, avisos, puertos web, HTTPS, editor y terminal predeterminados, CLI `wolf`, captura de pantalla, servidor MCP) y la sección **Respaldo y perfiles** para llevar su entorno a otro equipo o restaurar instantáneas de configuración. Además, la barra superior incluye el botón **Liberar memoria**, con tres niveles.

## Paso a paso

### 1. Personalizar apariencia, idioma y avisos

1. Abra **Ajustes** en la parte inferior de la barra lateral.
2. En **Apariencia e idioma**:
   - Elija **Idioma**, **Tema** y **Color de acento**. Los cambios se aplican al instante (sin recargar) y se guardan en este equipo.
   - **Tema:** una galería con una vista previa de cada tema (barra lateral, tarjeta y botón), en tres grupos: **Claros**, **Oscuros** y **Con degradado**, con un buscador. Además de **WolfCore claro** y **WolfCore oscuro**, trae paletas conocidas de código abierto (Dracula, Nord, Catppuccin Latte/Frappé/Macchiato/Mocha, Solarized claro y oscuro, Gruvbox claro y oscuro, Tokyo Night, One Dark y One Light, Rosé Pine, Moon y Dawn, Primer claro y oscuro, Everforest claro y oscuro, Kanagawa, ayu Light y Mirage; todas con licencia MIT, atribuidas en **Acerca de**) y seis propios con un degradado suave en el fondo (**Aurora**, **Atardecer**, **Océano**, **Bosque**, **Lavanda** y **Medianoche**), con tarjetas sólidas encima para que el texto se lea nítido. Todos cumplen el contraste WCAG AA; cuando un color original no llegaba, se ajustó lo justo.
   - **Crear un tema:** pulse **Crear un tema**, póngale nombre, elija de qué tema partir y cambie el fondo (con degradado, si quiere), las tarjetas y el menú, el color principal y el texto. Una vista previa enseña el resultado al momento y nada se aplica hasta pulsar **Guardar y usar**. Si un color no se leyera bien, WolfCore lo ajusta al pintarlo y se lo dice. Sus temas salen arriba, en **Sus temas**: el lápiz los edita (y ahí mismo se borran) y la estrella los pone en el botón de tema. Caben 6 claros y 6 oscuros; claro u oscuro lo decide el fondo.
   - **Elegir un tema** fija uno. **Seguir al sistema** cambia con el modo claro u oscuro de su sistema: pulse un tema claro para el modo claro y uno oscuro para el modo oscuro. El botón de tema de la barra superior cambia rápido entre los dos y **Más temas…** abre esta galería.
   - **Color de acento:** **Del tema** (el propio de cada tema) o **Índigo**, **Azul**, **Verde**, **Violeta**, **Naranja**, **Rosa** (o uno personalizado), que se aplica en todos los temas y se ajusta lo justo para seguir en AA. El editor de código y los gráficos siguen el tema. El **Efecto de cristal** solo existe en los temas WolfCore.
   - **Idioma:** la interfaz está disponible en **16 idiomas**, y cada uno se muestra con su nombre nativo para que pueda reconocerlo aunque la interfaz esté en otro: Español, English, Português, Français, Deutsch, Italiano, Русский, 简体中文, 日本語, 한국어, हिन्दी, Türkçe, Bahasa Indonesia, Polski, Nederlands y Українська. Puede cambiarlo aquí o con la paleta de comandos (`Ctrl+K`, escriba `idioma`). Además hay seis idiomas con traducción parcial (tiếng Việt, ไทย, Svenska, Čeština, Română y Ελληνικά); solo ellos llevan junto a su nombre el aviso **Traducción parcial** (en el idioma que esté usando y, al pasar el cursor, en el propio idioma). Si a un idioma le falta algún texto, ese texto se muestra en inglés; la guía de HTTP y la de Git avisan **Sin traducción a este idioma: se muestra en inglés** cuando una entrada no está traducida.
   - La primera vez que abre WolfCore Dev, el idioma se toma del idioma de su sistema si es uno de los 16; si no, se usa español. Al cambiar de idioma, el menú de la bandeja y los diálogos de la aplicación también cambian.
   - Pulse **Ver el recorrido** para repetir el **Recorrido de bienvenida**.
3. En **Perfil de uso**, elija cuánto quiere tener a la vista. El perfil solo muestra u oculta módulos del menú y herramientas: nada se desinstala y la búsqueda (`Ctrl+K`) lo encuentra todo.
   - **Novato:** solo lo necesario para crear y abrir sus sitios.
   - **Intermedio:** suma **Túneles**, **Control remoto**, **Depuración**, **Registros** y más herramientas. Es el de una instalación nueva.
   - **Experto:** todos los módulos (también **Contenedores**) y todas las herramientas.
   - **Personalizado:** pulse **Elegir qué se ve** y marque usted cada módulo y herramienta.
4. En **Avisos**:
   - Active o desactive las **Notificaciones de Windows** (solo aparecen cuando WolfCore Dev no está en primer plano, como máximo una por tipo cada 5 minutos).
   - Active o desactive cada tipo de aviso (servicio caído, puerto ocupado, certificados, túnel caído, procesos, recetas, Doctor, contenedores, versiones nuevas) o silencie avisos de nuevas versiones por servicio.

### 2. Configurar servicios, HTTPS, editor, terminal y PATH

En las tarjetas centrales de **Ajustes**:

- **General:** muestra la **Carpeta de datos** (`%LOCALAPPDATA%\WolfCoreDev`) con el botón **Abrir carpeta**.
- **Servicios:** configure el **Puerto de Nginx** (por defecto `80`) y los **Trabajadores PHP** (`1` a `8`, por defecto `2`). Al pulsar **Guardar**, se regeneran los vhosts y se reinicia o recarga lo necesario.
- **HTTPS:** muestra el estado de la **Autoridad local** con botones **Instalar autoridad**, **Reinstalar** y **Quitar**, y permite cambiar el **Puerto HTTPS** (`443` o `1024–65535`).
- **Terminal y herramientas:**
  - **PHP por defecto** para los atajos de terminal.
  - **Puerto de Adminer** (dirección fija `127.0.0.1:8090`).
  - **Terminal predeterminada** (PowerShell u otra terminal instalada) y **Editor predeterminado** (VS Code, Cursor, Windsurf, PhpStorm, Sublime Text, Zed o Notepad++).
  - **PATH del usuario:** pulse **Agregar al PATH del usuario** para exponer `php` y `composer` de WolfCore Dev en cualquier terminal nueva (sin requerir administrador).
- **Terminal: comando wolf**, **Captura de pantalla** y **Servidor MCP:** controlan la CLI `wolf`, el atajo global de captura y el servidor MCP. La ayuda de `wolf` solo existe en español, inglés, portugués y francés (ver [12 · CLI `wolf`](12-cli-wolf.md)).

### 2b. Arrancar con el equipo (Ajustes → Arranque)

La tarjeta **Arranque** reúne en un solo lugar lo que se enciende al abrir WolfCore Dev:

- **Iniciar WolfCore Dev al encender el equipo** (apagado por omisión): se abre cuando usted inicia sesión, sin servicios de Windows ni permisos de administrador, y se quita cuando quiera. En Linux esta opción no se muestra.
- **Abrir minimizada en la bandeja:** al abrirse con el equipo no muestra la ventana y queda junto al reloj.
- **Qué se enciende:** un interruptor por servicio (bases de datos, PHP por versión, Apache y Nginx) y por proceso de proyecto, que son los mismos de **Encender al iniciar** de cada tarjeta. El orden es siempre el mismo: bases de datos, PHP, Apache, Nginx, procesos de proyecto y, al final, el **grupo de arranque** que elija (uno de los de Inicio).

### 3. Exportar e importar un perfil (`.wolfperfil`)

La tarjeta **Respaldo y perfiles** permite mover su entorno a otro equipo sin exponer secretos:

- **Exportar el entorno:**
  1. En **Respaldo y perfiles**, marque opcionalmente **Incluir las bases de datos**, **Incluir la autoridad de certificación (CA)** e **Incluir los certificados de los sitios** (solo viajan junto con la CA).
  2. Si incluyó bases de datos o la CA, escriba y repita una **Frase** de cifrado (no se guarda en ningún sitio; sin ella no podrán descifrarse).
  3. Pulse **Exportar perfil…** y elija dónde guardar el archivo `.wolfperfil`.
  4. **Nunca se exportan** claves de IA, token de GitHub, claves SMTP, tokens de túneles/MCP/CLI, contraseñas de bases, instantáneas, papelera ni la carpeta `data`.
- **Importar un perfil:**
  1. Pulse **Importar perfil…** y seleccione el archivo `.wolfperfil`.
  2. **Paso Revisar:** WolfCore Dev muestra todo lo que se reemplazará (guardando antes una copia en `respaldos/pre-perfil-…` y una instantánea del entorno), las versiones que se descargarán con huella verificada, los puertos ocupados y **Carpetas de los sitios** para reasignar rutas que cambiaron de unidad o usuario (o importarlas como pendientes).
  3. Si el perfil trae CA o bases cifradas, escriba la **Frase** y compare la huella SHA-256 de la CA antes de aceptarla (nunca se instala sola en el almacén del sistema).
  4. En **Confirmar**, pulse **Importar**.
- **Instantáneas del entorno:** antes de actualizar PHP/Nginx, limpiar versiones definitivamente o importar un perfil, WolfCore Dev guarda una copia de la configuración, Nginx y `php.ini` (se conservan las últimas 10). También puede pulsar **Tomar una ahora** manualmente.

> **Carpeta de datos de prueba (`WOLFCORE_DATOS`):** puede abrir WolfCore Dev con la variable de entorno `WOLFCORE_DATOS=<carpeta>` para probar un perfil en una carpeta aislada sin tocar su carpeta real, ni el archivo `hosts`, ni el PATH ni los certificados del sistema.

### 4. Actualizaciones de WolfCore Dev

**Ajustes → Actualizaciones** busca versiones nuevas solo entre las publicadas oficialmente en GitHub. Nada se instala sin su confirmación.

- Al abrir la aplicación (si la casilla **Buscar actualizaciones al abrir** está marcada) aparece una ventana con **Actualizar ahora**, **Más tarde** y **Omitir esta versión**. «Más tarde» no guarda nada; «Omitir» no vuelve a avisar de esa versión (sí de una más nueva) y se deshace con **Volver a avisar**.
- **Actualizar ahora** descarga el instalador y comprueba su huella (sha512); todavía no instala. Después aparece **Instalar y reiniciar**: antes de instalar se guarda un respaldo de su configuración (sin contraseñas ni bases de datos) en `respaldos\actualizacion`, y si el respaldo falla no se instala nada.
- **Autenticidad:** cada versión nueva debe llevar una firma (Ed25519) de quien publica; sin ella o si no coincide, no se descarga ni se instala. Mientras la versión instalada no trae la clave de publicación configurada, el actualizador está desactivado: Ajustes solo ofrece **Abrir la página de versiones** para descargar a mano.
- Justo antes de instalar, un diálogo nativo de WolfCore Dev vuelve a pedir confirmación. El respaldo previo no incluye las bases de datos ni las contraseñas.
- WolfCore Dev todavía no está firmado con un certificado de código, así que Windows puede mostrar la advertencia de SmartScreen al ejecutar un instalador descargado a mano. Antes de pulsar **Más información** y **Ejecutar de todas formas**, compruebe su huella SHA-256 como explica [01 · Primeros pasos](01-primeros-pasos.md).
- **Reportar un problema o pedir una función** abre el formulario guiado para reportar (ver [14 · Doctor, Depuración y problemas](14-doctor-y-problemas.md)). Los reportes son públicos y nada se envía solo.

### 5. Liberar memoria

1. En la barra superior derecha, pulse el botón **Liberar memoria** (el icono de una memoria RAM). Se abre un menú con tres niveles, cada uno con una línea que dice qué alcanza.
2. Pase el ratón por un nivel (o enfóquelo con el teclado) para ver qué hace y cuánto liberaría. La cifra se calcula cada vez que abre el menú, con la memoria de ese momento:
   - **Liviano:** recorta la memoria de trabajo de WolfCore Dev y de lo que supervisa (sus servicios, instancias y procesos de proyecto); Windows la recarga cuando haga falta. No pide permiso de administrador.
   - **Moderado:** lo anterior, y además la de los programas abiertos que no son críticos. No cierra ninguno ni pide permiso de administrador.
   - **Profundo:** lo anterior, y además vacía la caché de archivos y la lista de espera de Windows. Pide una confirmación y el permiso de administrador (UAC) de Windows; si lo cancela, solo se recortan los procesos.
3. Las cifras son honestas:
   - En **Liviano** y **Moderado** verá «Liberaría ≈ N» (calculado con la memoria privada de cada proceso) o «Liberaría hasta ≈ N» cuando Windows no deja leer esa memoria privada sin administrador y solo se puede dar un tope.
   - En **Profundo** verá dos cifras: «≈ N de procesos» y «La lista de espera (N) pasa a memoria libre».
   - Lo que no se pueda medir dice **No disponible**; nunca se inventa un número.
4. Si Windows indica que hay un juego, una presentación o una aplicación a pantalla completa, antes de **Moderado** y **Profundo** aparece el aviso «Hay un juego o una aplicación a pantalla completa: liberar memoria puede causar tirones.»; puede continuar o cancelar.
5. Mientras trabaja, el mismo desplegable muestra el paso en el que va (medir, elegir los programas, liberar y comprobar). Puede cerrarlo: la liberación sigue y el resultado aparece al terminar.
6. Al terminar se abre **Aumento medido ahora**, con la memoria disponible antes y después, el aumento de la memoria disponible y el de la memoria libre. «Disponible» es la memoria libre más la lista de espera de Windows, la misma que usa la tarjeta **Memoria** de **Inicio**. Es lo medido en ese instante: Windows reutiliza esa memoria enseguida, así que puede volver a bajar en cuanto otro programa la pida.

Nada se cierra ni se termina: solo se vacía el conjunto de trabajo de los procesos de su usuario y sesión, comprobando de nuevo cada uno justo antes de actuar. Nunca se tocan los procesos del sistema, los servicios de Windows, los de otros usuarios, los elevados, los antivirus ni los de otras herramientas de entorno local. Si algo no se puede vaciar, se omite y el resumen lo cuenta.

## Copias de seguridad

**Ajustes → Copias de seguridad** guarda copias de sus proyectos, de las bases de las instancias de WolfCore Dev y de su configuración. También se llega desde la línea **Copias: última hace…** de **Inicio**.

1. Pulse **Configurar copias**. El asistente tiene tres pasos:
   - **Destino.** Elija una carpeta sincronizada que WolfCore Dev encuentra en el equipo (**OneDrive**, **Google Drive** para escritorio o **Dropbox**), **Otra carpeta…** con el diálogo de Windows, o un **Almacenamiento compatible con S3** (AWS S3, Cloudflare R2, Backblaze B2, Wasabi, MinIO…). Para S3 escriba el endpoint (solo `https://`), la región, el bucket, un prefijo opcional y las claves de acceso. Las claves se guardan cifradas por el sistema y nunca vuelven a mostrarse (solo «Guardada ✓»). **Probar conexión** comprueba que se puede escribir.
   - **Nube con su cuenta.** Sube directamente a **Google Drive**, **OneDrive**, **Dropbox**, **MEGA**, **pCloud** o **Box**, sin instalar su programa. La primera vez pulse **Descargar rclone** (programa libre de unos 30 MB; se comprueba su huella oficial antes de usarlo). Elija el servicio y el nombre de la carpeta, y pulse **Conectar**: se abre la página oficial del servicio en su navegador para iniciar sesión y dar permiso (con MEGA se escriben el correo y la contraseña, y no sirve una cuenta con verificación en dos pasos). La sesión queda cifrada en el equipo; **Desconectar** la borra. En Google Drive WolfCore Dev solo ve los archivos que él mismo crea. MediaFire y TeleDrive no se pueden usar porque no tienen una conexión que rclone admita.
   - **Qué incluir.** **Proyectos** (sin `node_modules` ni `vendor`), la carpeta **.git** si la quiere, las **bases de datos de WolfCore Dev** (volcados de sus instancias encendidas; nunca se toca un MySQL o PostgreSQL de otro programa) y la **configuración** (como un perfil `.wolfperfil` sin claves). Nunca entran `.env`, claves privadas, `id_rsa`, `.npmrc`, `auth.json`, `wp-config.php` ni otros archivos de credenciales, y no hay opción para incluirlos.
   - **Cuándo y cifrado.** **Manual**, **Cada día** o **Cada semana** a una hora, y cuántas copias se conservan (de 1 a 100: se borran solas las más antiguas de este equipo, nunca las de otro). Con **Cifrar con contraseña** cada copia va cifrada con AES-256-GCM y una clave derivada de su contraseña (scrypt). La contraseña no se guarda salvo que marque **Recordar en este equipo**; las copias programadas la necesitan recordada. Sin la contraseña correcta no se puede restaurar.
2. **Hacer copia ahora** hace una copia en el momento. Las programadas se hacen con WolfCore Dev abierto; si a esa hora estaba cerrado, se hacen al abrirlo. Nunca hay dos copias a la vez.
3. Cada copia es un único archivo (`wolfcore-copia-AAAAMMDD-HHMMSS-….zip`, o `.wolfcopia` si va cifrada) con un manifiesto que lista cada archivo con su huella SHA-256.
4. **Restaurar…** en la lista: WolfCore Dev descarga la copia, la descifra y comprueba la huella de cada archivo y que ninguna ruta salga de su carpeta **antes** de enseñar nada. Después elija qué restaurar:
   - Los **proyectos** van siempre a una subcarpeta **nueva** dentro de la carpeta que elija; si ya existe, no se escribe nada.
   - Las **bases** solo se restauran en su instancia de WolfCore Dev encendida; si la base ya existe se guarda antes una instantánea.
   - La **configuración** queda como un `.wolfperfil` que puede importar desde **Respaldo y perfiles** para ver qué cambia antes de aplicarlo.
   - Nada se hace sin el diálogo de confirmación.

Otros accesos: en el menú **⋯** de un proyecto, **Copia en la nube ahora** copia solo ese proyecto (y su base si es de WolfCore Dev); en **Bases de datos → Respaldar**, la casilla **Guardar también en la nube** sube además una copia de esa base. Si una copia falla, aparece en la campana de avisos y, si tiene Telegram configurado con el aviso **Avisos de copias de seguridad**, también llega allí (solo el motivo, nunca rutas ni claves).


## Telegram y WhatsApp: avisos y órdenes desde el teléfono

En **Ajustes → Avisos**, la tarjeta **Telegram** conecta WolfCore Dev con un bot propio. No abre puertos: la app solo se conecta a Telegram. El estado de la conexión se ve en **Control remoto**, en el menú.

1. En Telegram busque a **@BotFather** y escríbale `/newbot`. Elija un nombre y un usuario que termine en «bot».
2. @BotFather le da un **token** (algo como `123456789:AAH…`). Péguelo en la tarjeta y pulse **Guardar y probar**. Se guarda cifrado en el equipo; la ventana solo muestra los cuatro últimos caracteres.
3. Desde su cuenta, escríbale `/start` a su bot. El chat aparece en la tarjeta (nombre, @usuario e id): pulse **Aprobar** y confirme. Solo un chat privado puede usar el bot; mientras no apruebe ninguno, el bot no hace nada. **Desvincular** lo quita.
4. Marque qué avisos quiere recibir (servicio caído, error de proyecto, receta terminada, versión nueva, salud del disco…). Como mucho llega uno por minuto del mismo tipo y 20 por hora.

Desde el chat aprobado: `/estado` muestra los servicios; `/encender <servicio>` y `/apagar <servicio>` piden confirmación con botones **Sí/No** (caduca a los 60 segundos y vale una sola vez); `/nota comprar café` guarda una nota y `/alarma 7:00 despertar` crea una alarma (piden el permiso de agenda y el PIN, y la respuesta dice dónde quedó); `/ayuda` lista las órdenes. Todo lo demás que escriba lo responde Zen-Pas con sus mismas reglas y su guardia de secretos; si el modelo elegido está en la nube, el bot avisa la primera vez de que el texto sale del equipo. No hay órdenes de administrador, ni para borrar o instalar. La tarjeta guarda un registro local, que puede borrar.

**Qué puede pedir.** Las mismas órdenes valen en Telegram y en WhatsApp:

| Orden | Qué hace | ¿Pide el PIN? |
| --- | --- | --- |
| `/estado`, `/servicios`, `/disco`, `/eventos` | Consultar el equipo | No |
| `/proyectos` | Sus proyectos y si están encendidos | No |
| `/encender`, `/apagar`, `/reiniciar <servicio>` | Servicios | Sí |
| `/git <proyecto>` | Rama, cambios sin guardar y últimos commits (solo lee) | Sí |
| `/captura` | Una foto de la pantalla de este equipo | Sí |
| `/tunel <proyecto>`, `/cerrar_tunel <proyecto>` | Abrir o cerrar el enlace público, para verlo en el teléfono | Sí |
| `/recordar`, `/nota`, `/alarma` | Agenda | Sí |

Las que piden PIN vienen **apagadas**: se encienden una a una en **Control remoto → Comandos y permisos**. Zen-Pas contesta preguntas, pero nunca ejecuta estas órdenes por su cuenta. La foto de la pantalla enseña lo que haya abierto en ese momento; las ventanas protegidas no salen.

**El PIN y si lo olvida.** Al crear el PIN se muestra **una sola vez** un código de recuperación: guárdelo fuera de este equipo. En **Control remoto → Seguridad (PIN) → Olvidé el PIN** hay tres caminos, y los tres se avisan en sus chats:

1. **Código de recuperación.**
2. **Código al correo**, si vinculó uno (vincularlo pide el PIN). El código puede llegar a cualquier dirección, también de Outlook o Hotmail. Para *enviarlo* hace falta un proveedor en **Correo → Envío real**: con Gmail sirve una [contraseña de aplicación](https://myaccount.google.com/apppasswords). Outlook y Hotmail ya no aceptan enviar con contraseña, así que no valen como remitente.
3. **Esperar 24 horas.** Durante la espera cualquiera de sus chats puede cancelarla con `/cancelar_espera`. Al cumplirse podrá crear otro PIN y las acciones remotas quedan apagadas.

El PIN protege lo que se pide **desde el teléfono**. Quien pueda usar su sesión de Windows, macOS o Linux tiene los mismos permisos que usted: bloquee el equipo al levantarse.

**Conversar por WhatsApp.** En **Control remoto → WhatsApp → Conversar por WhatsApp** elija cómo conectarse:

- **Código QR (WAHA).** Gratis y sin cuenta de Meta. [WAHA](https://waha.devlike.pro/) funciona en un contenedor de Docker o Podman de este equipo (unos 760 MB, se descargan una vez y con su permiso) y escucha solo en `127.0.0.1`. Escriba su número, pulse **Encender** y escanee el código en WhatsApp › Dispositivos vinculados. **No es una vía oficial de Meta: WhatsApp puede suspender el número vinculado.** La app baja mucho ese riesgo: solo contesta a su número, nunca escribe primero ni a otras personas, no envía mensajes masivos y responde a ritmo de persona (marca como leído, muestra «escribiendo…», deja al menos 1,5 s entre mensajes y no pasa de 12 por minuto). Aun así, lo más prudente es vincular un segundo número y escribirle desde el suyo; si vincula el suyo, hable en el chat con usted mismo. Otras opciones parecidas, como Evolution API, Baileys o whatsapp-web.js, usan el mismo método y tienen el mismo riesgo; WAHA se eligió porque corre en un contenedor aislado, sin navegador y solo en este equipo.
- **Oficial de Meta.** No pone en riesgo su número. Necesita los pasos 1 y 2 del asistente de avisos (la app de Meta y su token) y el **App Secret** (Configuración › Básica). Al encender se abre un enlace público que solo acepta mensajes firmados por Meta. La primera vez, pegue en Meta (WhatsApp › Configuración) la URL y el token que se muestran y active el campo `messages`; después la dirección se actualiza sola. Meta solo deja responder durante las 24 horas siguientes a su último mensaje.

En los dos casos la app atiende **un solo número**, el suyo: los grupos y las demás personas se ignoran sin responder. El equipo debe estar encendido y con WolfCore Dev abierto.

**Notas de voz y fotos.** Desde el chat aprobado también puede enviar:

- una **nota de voz** (hasta 5 minutos): el bot la descarga, la transcribe con la vía de **IA → Voz** (también con el modelo local, sin Internet), le muestra lo que entendió y responde a eso, por escrito y, si lo elige en **Control remoto**, también con voz. Si no hay con qué transcribir, el bot le dice por qué;
- una **foto** con o sin texto: va a Zen-Pas con el modelo elegido para el bot, que debe tener visión (si no, el bot se lo dice). Se comprueba que sea una imagen de verdad y tiene un tope de 5 MB.

Los archivos se descargan solo por HTTPS del servidor oficial de Telegram, nunca se guardan y el registro local solo anota «(voz)» o «(foto)» (con el texto que acompañe a la foto), nunca el audio, la imagen ni el token.

## Ejemplo de copias de seguridad

1. En **Ajustes → Copias de seguridad**, pulse **Configurar copias**, elija **OneDrive**, deje marcados **Proyectos**, **Bases de datos de WolfCore Dev** y **Configuración**, y elija **Cada día** a las 13:00 conservando 7.
2. Active **Cifrar con contraseña**, escriba una contraseña larga, marque **Recordar en este equipo** y pulse **Guardar**.
3. Al día siguiente, la línea de **Inicio** dirá «Copias: última hace 2 horas». Si un día falla (por ejemplo, OneDrive está lleno), lo verá en la campana.

## Ejemplo

Va a cambiar de computadora y quiere llevar su entorno de desarrollo:

1. En el equipo actual, abra **Ajustes → Respaldo y perfiles**, marque **Incluir las bases de datos**, escriba una frase segura y pulse **Exportar perfil…** para generar `mi-entorno.wolfperfil`.
2. En el equipo nuevo, instale WolfCore Dev, abra **Ajustes → Respaldo y perfiles → Importar perfil…**, elija `mi-entorno.wolfperfil`, reasigne la ruta de sus carpetas de proyectos (por ejemplo `D:\Proyectos` → `C:\Proyectos`) y confirme.
3. Por último, vuelva a introducir sus claves de IA o tokens en el equipo nuevo y confíe en la CA desde **Ajustes → HTTPS**.

## Si algo falla

- **No encuentra una pantalla o una herramienta:** su perfil de uso puede tenerla oculta. Pulse `Ctrl+K` y escriba su nombre, o cambie el perfil en **Ajustes → Perfil de uso**.
- **Olvidó la frase de un archivo `.wolfperfil`:** no es posible recuperar las bases ni la CA cifradas sin esa frase; aun así puede marcar **Importar sin las bases** para importar sitios, versiones, plantillas y ajustes.
- **Al cambiar el puerto de Nginx los túneles abiertos dejaron de responder:** los túneles ya abiertos siguen apuntando al puerto anterior; renuévelos desde **Túneles**.
- **Liberar memoria muestra «Liberaría hasta ≈ N» o «No disponible»:** Windows no dejó leer la memoria privada de algún proceso sin permiso de administrador (da un tope) o no se pudo medir ese dato; nada se inventa. Si el listado de procesos falla, la estimación sale como **No disponible** y puede volver a abrir el menú.
- **En Profundo cancelé el permiso de administrador, no respondí a tiempo o Windows no vació la caché:** el resultado lo dice (solo se vaciaron los procesos, o la lista de espera se vació pero la caché de archivos no). Si la ventana del permiso de Windows sigue abierta, puede cancelarla: ya no hace nada.
- **Al importar un perfil aparecen «Puertos ocupados»:** complete la importación y luego cambie esos puertos desde **Servicios → Versiones**.

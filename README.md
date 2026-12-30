<h1 align="center">WolfCore Dev</h1>

<p align="center"><strong>Su entorno de desarrollo local para Windows, Linux y macOS, todo en una sola aplicación.</strong><br />
Servidor web, PHP, bases de datos, HTTPS, túneles, correo de prueba e IA, sin consolas ni configuración a mano.</p>

<p align="center">
  <img src="docs/capturas/inicio.png" alt="Pantalla de Inicio de WolfCore Dev con el estado de los servicios, el rendimiento del equipo y los proyectos" width="900" />
</p>

## Qué es

WolfCore Dev es una aplicación de escritorio (Electron, Vue 3 y TypeScript) que instala, enciende y vigila lo que hace falta para programar en su equipo: Nginx, varias versiones de PHP, bases de datos, dominios `.test` con HTTPS, correo de prueba, túneles y modelos de IA. Todo se maneja desde una interfaz gráfica y todo corre en su propio equipo.

Está pensada para quien desarrolla sitios y aplicaciones web (Laravel, WordPress, CodeIgniter, FastAPI, Node, sitios estáticos…) y quiere un entorno ordenado, que se pueda entender de un vistazo y que no ensucie el resto del sistema. Si es la primera vez, la [guía para principiantes](docs/manual/17-guia-para-principiantes.md) explica cómo crear el primer proyecto.

Se tomaron como referencia varias herramientas actuales y se construyó una aplicación completa y propia.

## Qué hace

### Sitios y proyectos

- Cada proyecto es una carpeta con su sitio `.test`. Se crea desde cero (Laravel, CodeIgniter 3 y 4, Symfony, FastAPI, WordPress o sitio estático), se clona desde GitHub o una URL de git, o se vincula una carpeta que ya existe.
- Detecta el tipo de proyecto y propone una receta editable (Composer, `.env`, base de datos, migraciones, `npm` o `pip`, sitio con HTTPS). La receta solo corre si usted marca **Confío en este repositorio**.
- Un archivo `wolfcore.yml` en la raíz del proyecto fija el tipo, el dominio, las versiones y los procesos.
- **Revisar proyecto** es un paraguas con tres pestañas: **Funcionamiento** (lo recorre como un visitante, dice qué falla y lo arregla con un clic; «Comprobar si abre» explica los 404, 500 y 502), **Seguridad** (los fallos conocidos y las **auditorías propias** del proyecto definidas en archivos `.md` dentro de `.wolfcore/auditorias/`, extensibles sin tocar el programa) y **Recorridos** (pruebas que recorren el sitio como una persona —ir, escribir, pulsar, comprobar un texto—, creadas a mano o **generadas con IA**; con **Probar con IA** se describen en lenguaje natural y la IA conduce el navegador paso a paso). Todo contra el sitio local, en solo lectura.
- **Auditar seguridad** busca fallos de seguridad conocidos en un proyecto local y da un informe por gravedad, con dónde está cada cosa y cómo arreglarla. Solo lee: revisa el código (inyección de SQL, secretos en el código, `.env` versionado, depuración activa…) y, si lo deja, hace sondas de solo lectura al sitio local (archivos expuestos, listados de carpetas, cabeceras). Nunca ejecuta nada, nunca toca la base de datos y nunca sale del equipo.
- Cada proyecto muestra su **diagrama de servicios**: servidor web, lenguaje, bases, procesos y todo lo que usa según su `.env`, con su estado real y un botón para encender lo que falta.
- **Pruebas** busca las que trae el proyecto (PHP, Node.js, Python, Go, Rust, .NET, Java, Rails…), las ejecuta sin tocar la base de datos real y dice cuáles fallaron.
- **Git y GitHub**: avisa de los cambios por traer, guarda y sube sin salir de la aplicación, y no deja subir un archivo con una clave dentro.
- Procesos de proyecto supervisados (`npm run dev`, `queue:work`, `uvicorn`…), tareas programadas, editor de `.env` con secretos ocultos y plantillas para crear proyectos nuevos.
- **Importar desde otras herramientas:** vincula los sitios de Laragon, XAMPP, Herd, WampServer y otras instalaciones donde están, sin mover ni modificar sus carpetas.

### Servicios y versiones

- Instala Nginx, PHP, Node, Python y otros lenguajes desde sus fuentes oficiales, con la huella o la firma de cada descarga verificada, sin tocar el PATH del sistema.
- Varias versiones de PHP a la vez (cada sitio usa la suya) y varias versiones de cada base de datos en paralelo.
- El catálogo de versiones se consulta en vivo y, sin conexión, usa una lista incluida en la aplicación.
- Actualizar un servicio de datos hace un respaldo antes y vuelve atrás si la versión nueva no arranca.
- **Iniciar todo** enciende lo que sus proyectos necesitan, en orden.

### Bases de datos

- MySQL, MariaDB, PostgreSQL (con pgvector), Redis y MongoDB, escuchando solo en `127.0.0.1`.
- Crear, respaldar, restaurar e importar bases; instantáneas; visor de esquema; consultas lentas; Adminer y phpMyAdmin.
- **Explorador de datos** integrado para MySQL, MariaDB y PostgreSQL: ver tablas, recorrer filas con filtros y una pestaña de SQL en solo lectura; con el interruptor de escritura, cada cambio pide confirmación en una ventana del sistema. Un bloque **«Herramientas para ver sus datos»** reúne el Explorador, **pgAdmin** (viene dentro de PostgreSQL), **DBeaver**, phpMyAdmin y Adminer, cada uno con Instalar, Abrir o Reparar.
- El bloque de conexión para el `.env` sale listo para copiar. Restaurar nunca mezcla datos: siempre va a una base nueva o la reemplaza con copia previa.

### HTTPS y dominios locales

- Dominios `.test` para cada sitio, con el archivo `hosts` administrado solo en su propio bloque.
- Autoridad de certificados propia: se instala en el almacén del usuario, sin pedir administrador, y Chrome y Edge confían de inmediato. Cada sitio tiene sus interruptores **HTTPS** y **Redirigir a HTTPS**.
- **Subdominios comodín** `*.sitio.test` configurados desde el propio proyecto y, para un dominio de internet propio, un certificado **comodín real de Let’s Encrypt** por el camino manual (reto DNS), sin dar las claves de su proveedor de DNS; los certificados guardados avisan de su vencimiento.
- Editor del vhost de Nginx con prueba previa (`nginx -t`) y vuelta atrás si algo falla.

### Túneles y compartir

- Un interruptor por sitio lo publica con un túnel (Cloudflare, ngrok y otros), siempre tras confirmar que quedará público.
- **Red local** con código QR para abrir el sitio desde el móvil.
- Compartir una carpeta o un archivo suelto por un enlace temporal, de solo lectura.
- **Túnel VPN con WireGuard** asistido: cree o importe un túnel y actívelo como servicio de Windows; la clave privada se genera en el equipo y nunca sale de él.

### IA local y en la nube, con Zen-Pas

- IA local con Ollama (o LM Studio): modelos que corren en su equipo y que sus proyectos pueden usar sin enviar datos a internet.
- IA en la nube con sus propias cuentas: OpenAI, Anthropic, Gemini, Hermes y cualquier servicio compatible con OpenAI. Las claves se guardan cifradas.
- **Zen-Pas**, el asistente de la aplicación (el lobo de la esquina): responde dudas sobre WolfCore Dev con el manual y el estado de la app. Puede preparar recordatorios, notas o encender servicios, pero nada se hace sin que usted lo confirme.
- Chat, voz, reglas de IA por proyecto, habilidades (`SKILL.md`), contexto compartido, mensajes de commit sugeridos y registro de agentes de programación con el servidor MCP.

### Control remoto (Telegram y WhatsApp)

- Conecte un bot propio para recibir avisos de la aplicación en el teléfono y consultar el estado de sus servicios desde un chat privado.
- No abre puertos: la aplicación solo sale hacia Telegram, y el bot solo responde al chat que usted vincule.
- WhatsApp se conecta con un código QR o por la vía oficial de Meta, y responde solo a su número.
- Encender o apagar servicios desde un chat exige un PIN y cada acción se activa por separado.

### Herramientas y diagnóstico

- **Editar con IA:** pida un cambio en un proyecto y revíselo **cambio a cambio** (Anterior, Siguiente, Ctrl+Z y Ctrl+Y), en rojo y verde, con el proyecto funcionando al lado; nada se escribe antes de aceptarlo. Deje un **comentario** en cualquier cambio y la IA lo corrige en el siguiente mensaje, y con el **Modo aprender** cada cambio explica qué hace y por qué. Con un modelo local, una clave de la nube o Claude Code, Codex, Gemini CLI o Qwen Code.
- **Traducir y explicar:** en el editor, los registros, los errores y los terminales, un botón pide a la IA una explicación en lenguaje llano y en su idioma de lo que está mirando.
- **Crear imágenes:** genere imágenes con IA desde la herramienta o desde el Chat (Gemini, OpenAI, Stable Diffusion o ComfyUI en su equipo, u Ollama), con galería, historial y la clave guardada cifrada.
- **Crear scripts:** .ps1, .bat y .cmd para Windows, .sh para Linux y .command para macOS, desde plantillas (propias o incluidas) o escritos por la IA, con una consola de prueba que simula lo que harían sin ejecutar nada; en Windows los convierte en un .exe con su icono.
- **Revisar archivo:** arrastre un archivo y sepa si está limpio, es sospechoso o es malicioso, con el antivirus del equipo, VirusTotal (solo se envía la huella) y señales de engaño como «factura.pdf.exe».
- **Conexión remota:** entre a sus servidores por SSH (terminal en pestañas y transferencia de archivos en dos paneles) o por Escritorio remoto en Windows; el panel local abre además carpetas de red `\\servidor\recurso`, con el acceso que concede Windows y sin que la aplicación vea su contraseña.
- **Mi red:** vea los equipos de su red local y los posibles intrusos, marcados en rojo hasta que usted los reconozca; sin controlar ningún equipo y sin enviar nada a la red salvo que pida un barrido.
- **Optimizar Windows:** ajustes reversibles de privacidad, apariencia, servicios y energía, con punto de restauración y nada aplicado sin confirmar; nunca toca la seguridad del sistema (Defender, Firewall, UAC, Windows Update…).
- **Herramientas** sin conexión: editor de código, buscador, comparador, expresiones regulares, JSON, Markdown, cliente HTTP y WebSocket, puertos y procesos, certificados, terminal remota, editor de PDF, conversor de documentos, texto a voz, captura de pantalla, uso del disco y más.
- **Doctor:** revisa puertos ocupados, certificados, el archivo `hosts`, el PATH, el antivirus y el cortafuegos, y propone reparaciones guiadas que solo corren con su confirmación.
- **Registros** en vivo de Nginx, PHP, servicios, sitios y procesos; **Depuración** de `dump()` y `dd()`; avisos en la campana y notificaciones del sistema.
- Línea de órdenes `wolf` (`wolf status`, `wolf secure`, `wolf share`…), temas claros y oscuros, temas creados por usted, paleta de comandos con `Ctrl+K` y la interfaz en 16 idiomas.

## Capturas

<table>
  <tr>
    <td align="center"><img src="docs/capturas/proyectos.png" alt="Proyectos: tarjeta de un sitio con su diagrama de servidor web, PHP y servicios" width="440" /><br /><sub>Proyectos y diagrama por sitio</sub></td>
    <td align="center"><img src="docs/capturas/servicios.png" alt="Servicios: PHP, bases de datos y correo de prueba encendidos" width="440" /><br /><sub>Servicios y versiones</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/capturas/bases-de-datos.png" alt="Bases de datos: lista de bases de MySQL con su tamaño y botones para abrir y respaldar" width="440" /><br /><sub>Bases de datos</sub></td>
    <td align="center"><img src="docs/capturas/ia-nube.png" alt="IA: proveedores en la nube con la clave guardada cifrada" width="440" /><br /><sub>IA local y en la nube</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/capturas/zen-pas.png" alt="Panel de Zen-Pas, el asistente, respondiendo cómo activar HTTPS en un sitio" width="440" /><br /><sub>Zen-Pas, el asistente</sub></td>
    <td align="center"><img src="docs/capturas/telegram.png" alt="Control remoto: bot de Telegram conectado y chat vinculado" width="440" /><br /><sub>Control remoto</sub></td>
  </tr>
  <tr>
    <td align="center" colspan="2"><img src="docs/capturas/editar-ia.png" alt="Editar con IA: los cambios propuestos en rojo y verde, con botones para aceptar o rechazar" width="890" /><br /><sub>Editar con IA</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/capturas/herramientas.png" alt="Herramientas: tarjetas de utilidades de código y red" width="440" /><br /><sub>Herramientas</sub></td>
    <td align="center"><img src="docs/capturas/doctor.png" alt="Doctor: avisos con reparación guiada" width="440" /><br /><sub>Doctor</sub></td>
  </tr>
  <tr>
    <td align="center" colspan="2"><img src="docs/capturas/auditar-proyecto.png" alt="Auditar seguridad: informe de hallazgos ordenado por gravedad, con dónde está cada fallo y cómo arreglarlo" width="890" /><br /><sub>Auditar seguridad</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/capturas/revisar-proyecto.png" alt="Revisar proyecto: pestañas de Funcionamiento, Seguridad y Recorridos" width="440" /><br /><sub>Revisar proyecto: Funcionamiento, Seguridad y Recorridos</sub></td>
    <td align="center"><img src="docs/capturas/explorador-datos.png" alt="Explorador de datos: tabla y consulta SQL en solo lectura" width="440" /><br /><sub>Explorador de datos</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/capturas/crear-imagenes.png" alt="Crear imágenes con IA: descripción, tamaño y estilo con galería" width="440" /><br /><sub>Crear imágenes con IA</sub></td>
    <td align="center"><img src="docs/capturas/traducir-explicar.png" alt="Traducir y explicar: la IA explica un error o un fragmento de código en lenguaje llano" width="440" /><br /><sub>Traducir y explicar</sub></td>
  </tr>
</table>

También hay temas claros, y puede crear los suyos:

<p align="center">
  <img src="docs/capturas/proyectos-claro.png" alt="Pantalla de Proyectos con el tema claro" width="440" />
  <img src="docs/capturas/temas.png" alt="Editor para crear un tema propio, con vista previa" width="440" />
</p>

> Las capturas muestran datos de prueba inventados (sitios `.test` de ejemplo, un bot y claves que no existen).

## Novedades

Lo nuevo de la última versión está en **[Novedades 1.0.2](docs/novedades-1.0.2/README.md)**, con capturas en claro y oscuro; el historial completo de cada versión está en el **[CHANGELOG](CHANGELOG.md)**.

## Instalación

| Sistema                       | Archivo                                                                        |
| ----------------------------- | ------------------------------------------------------------------------------ |
| Windows 10 u 11 de 64 bits    | `WolfCore-Dev-Setup-<versión>.exe`                                             |
| Debian, Ubuntu y derivadas    | `WolfCore-Dev-<versión>-amd64.deb` (ARM: `arm64.deb`)                          |
| Fedora y openSUSE             | `WolfCore-Dev-<versión>-x86_64.rpm` (ARM: `aarch64.rpm`)                       |
| Otras distribuciones de Linux | `WolfCore-Dev-<versión>-x86_64.AppImage` (ARM: `arm64.AppImage`)               |
| macOS 13 o posterior          | `WolfCore-Dev-<versión>-mac-arm64.dmg` (chip de Apple) o `mac-x64.dmg` (Intel) |

1. **Windows:** ejecute el instalador. Es por usuario y puede elegir la carpeta. No está firmado: si SmartScreen muestra un aviso, elija **Más información** y luego **Ejecutar de todas formas** (solo si lo descargó de la página oficial del proyecto).
2. **Linux:** abra el `.deb` o el `.rpm` con el instalador de su sistema; al `.AppImage`, dele permiso de ejecución y ábralo.
3. **macOS:** arrastre la aplicación a **Aplicaciones**. Como no está firmada por Apple, la primera vez permítala en **Ajustes del Sistema → Privacidad y seguridad → Abrir igualmente**.

Abra WolfCore Dev desde el menú de su sistema. La primera vez hay un recorrido de bienvenida y un asistente que prepara el entorno.

Se necesita conexión a internet para descargar los servicios, abrir túneles o bajar modelos de IA; lo ya instalado y la pantalla **Herramientas** funcionan sin conexión. Los datos viven en `%LOCALAPPDATA%\WolfCoreDev` (Windows), `~/.local/share/WolfCoreDev` (Linux) o `~/Library/WolfCoreDev` (macOS) y sus proyectos nunca se mueven de donde están.

Si venía de la versión antigua «Entorno Local», ciérrela desde el icono de la bandeja (**Salir**) y desinstálela desde **Configuración → Aplicaciones**: la carpeta de datos se migra sola al abrir WolfCore Dev.

### Manual

El manual completo está dentro de la aplicación (**Ayuda**) y en esta carpeta: [guía para principiantes](docs/manual/17-guia-para-principiantes.md), [versiones e instancias](docs/manual/03-versiones.md), [entorno y `.env`](docs/manual/06-entorno-env.md), [túneles y compartir](docs/manual/07-tuneles-y-compartir.md), [correo de prueba](docs/manual/08-correo-de-prueba.md), [herramientas](docs/manual/10-herramientas.md), [agentes e IA](docs/manual/11-agentes-ia.md), [la línea de órdenes `wolf`](docs/manual/12-cli-wolf.md) y el [glosario](docs/manual/16-glosario.md).

## Privacidad y seguridad

- **Todo es local por defecto.** Los servicios escuchan solo en `127.0.0.1` y los sitios `.test` solo se ven desde su equipo.
- **Nada sale sin que usted lo pida.** Publicar un sitio por un túnel, compartir una carpeta, abrir un sitio en la red local o preguntar a un modelo en la nube piden una confirmación y se pueden cerrar en cualquier momento. WolfCore Dev solo se conecta a internet para lo que usted hace: descargar versiones de sus fuentes oficiales, abrir túneles, hablar con el proveedor de IA que configure, con Telegram y, si deja marcada la casilla, buscar actualizaciones al abrir.
- **Las claves van cifradas.** Las claves de IA, el token de GitHub y el del bot de Telegram se guardan cifrados con el almacén seguro del sistema y la interfaz solo ve los últimos caracteres. Nunca aparecen en registros, errores ni URLs.
- **Descargas verificadas.** Cada descarga sale de una lista de sitios oficiales y se comprueba con su huella o su firma. Si una versión no trae huella fuerte, se avisa y se pide confirmación.
- **Nada de código ajeno sin su permiso.** Un proyecto clonado o importado no ejecuta recetas, procesos ni tareas hasta que usted confíe en él.
- **Cambios delicados con confirmación y copia previa:** `php.ini`, vhosts de Nginx, `.env`, el archivo `hosts` y las reparaciones del Doctor muestran qué van a cambiar y dejan una copia. WolfCore Dev no modifica el cortafuegos: muestra el comando para que usted lo ejecute.

El detalle está en el manual del producto, en el capítulo de seguridad.

## Desarrollo

Es un monorepo con dos paquetes:

- `packages/core` (`@pel/core`): la lógica, en TypeScript puro y sin Electron. Cada acción es un método de `Nucleo`; el servidor MCP publica esos mismos métodos.
- `apps/desktop` (`@pel/desktop`): la aplicación de escritorio (Electron, Vue 3, Naive UI y Pinia).

Necesita Node 22.12 o superior, y npm.

```bash
npm install
npm run dev         # abre la aplicación con recarga en caliente
npm run build       # construye el núcleo y la aplicación
npm run lint        # ESLint y Prettier
npm run typecheck   # TypeScript estricto
npm test            # pruebas unitarias (sin red ni procesos reales)
```

Las pruebas de integración reales (instalan servicios, levantan procesos y usan una carpeta temporal y puertos altos) se corren solo en Windows:

```bash
npm run test:win            # integración real; la primera vez descarga varios GB
npm run test:win:pgvector   # instala las Build Tools de Visual Studio (UAC, unos 6 GB)
```

Para generar el instalador y probarlo sin instalarlo:

```bash
npm run dist:win -w @pel/desktop   # instalador NSIS en apps/desktop/release/
npm run humo -w @pel/desktop       # prueba de humo del ejecutable empaquetado
```

Las capturas de este README se generan con datos de prueba, sin abrir la aplicación instalada: el script y los datos ficticios están en `scripts/capturas-readme/` (`npm run build -w @pel/desktop` y después `node scripts/capturas-readme/capturar.mjs`).

## Licencia

[MIT](LICENSE). Copyright (c) 2026 JohanVelez22.

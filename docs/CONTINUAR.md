# Cómo continuar WolfCore Dev

Este documento sirve para retomar el proyecto en otro equipo, con otra herramienta o con otra persona. Resume el estado al 2026-12-02, las reglas de trabajo y lo que falta.

## 1. Estado actual

- **Rama de trabajo:** `feat/etapa-c`. La rama `main` está en `8eac050` («Etapa D: entorno completo…», D1–D52), que es la última fusión aprobada por el usuario.
- **Etapa D cerrada en `feat/etapa-c`:**
  - D53 (red y NTLM), D54a/D54b (memoria, interfaz, pgvector multibase), D54c (segunda pasada de diseño), D54d (fuente única de problemas, caché de discos, «Iniciar todo»), D55–D58 (rendimiento, salud de discos, asistentes MCP).
  - CI en verde en los 6 trabajos (Windows, Linux y macOS × verificar y empaquetado) en el último commit de cada tanda.
  - Nota de diseño de la interfaz: 7,5/10 (segunda pasada, 2026-11-28), frente a 6,5 en la primera.
- **Etapas F y G (hasta G5c) y el cierre del 2026-12-01:** también en `feat/etapa-c`. Lo hecho en G3b–G5c, lo que falta probar con el usuario y las decisiones abiertas están en §4.2c.
- **Ronda del usuario del 2026-12-02:** también en `feat/etapa-c`, con CI en verde en `26caba3b`. Lo hecho y lo que quedó está en §4.2d. Las decisiones tomadas sin el usuario, con su motivo, están en `C:\Proyectos\instaladores\DECISIONES-ronda-2-dic.md`, que no está en el repositorio.
- **Fusión a `main`:** pendiente. Solo la aprueba el usuario.
- **Plataforma:** solo Windows. El CI corre en los 3 sistemas para que el código siga siendo portable, pero la app solo arranca en Windows (`crearPlataforma` lanza «Plataforma aún no soportada» en los demás).

### Pendiente con el usuario (pruebas reales)

Estas pruebas no se pueden automatizar o necesitan su presencia:

- Confirmar los avisos de UAC.
- Primer túnel real con ngrok («Conectar su cuenta» con su token) y «Dejar de compartir».
- Instalar la versión nueva sobre sus datos reales.
- Escanear «Mi red»: antes, cambiar el perfil de la Wi-Fi de Pública a Privada.
- Prueba de velocidad real.
- Lectura con administrador de la salud de discos (D57).
- Revisar la unidad D: (58 eventos de NTFS, ID 55, del 2026-11-15); hoy no está conectada.
- Repetir el borrado de un sitio real (pide UAC).
- Cancelar el aviso viejo del cortafuegos para nginx.
- Borrar las carpetas vacías `C:\wc-tmp-d52` y `C:\wc-d40`.
- **Telegram (idea 20, solo diseño en `docs/superpowers/specs/2026-11-29-telegram-diseno.md`):** decidir si se implementa (solo avisos o también control), crear el bot con @BotFather y dar su token cuando exista la pantalla.
- **Primera actualización real de PHP (F1):** preparar, cambiar y volver de parche se prueban con el usuario, con un sitio de prueba y su `php.ini` real respaldado. Las pruebas automáticas nunca usan el PHP real ni `%LOCALAPPDATA%\WolfCoreDev`. Hay que mirar en especial: PHP encendido durante el cambio, Xdebug u otra DLL de terceros, un `php.ini` en cp1252, un `php-cgi` de proyecto vivo y volver a la versión anterior.

## 2. Cómo empezar en otro equipo

1. Instale Node.js 22.12 o posterior y Git.
2. Clone el repositorio y cambie a la rama de trabajo:

   ```powershell
   git clone https://github.com/JohanVelez22/Proyectoentornolocal.git
   ```

   ```powershell
   git -C Proyectoentornolocal switch feat/etapa-c
   ```

3. Instale dependencias desde la raíz: `npm ci`.
4. Verifique que todo pasa:
   - `npm run lint`
   - `npm run typecheck`
   - `npm test`
   - `node scripts/i18n-faltantes.mjs` (debe dar 0 faltantes en los 16 idiomas)
5. Arranque en desarrollo: `npm run dev`.
6. Para no tocar datos reales en pruebas manuales, defina `WOLFCORE_DATOS` con una carpeta temporal fuera de `%LOCALAPPDATA%`.

Las pruebas de integración de pgvector (`npm run test:win:pgvector`) compilan pgvector y necesitan Visual Studio Build Tools (unos 6 GB).

## 3. Reglas de trabajo

### Proceso

- TDD y commits pequeños. Todo en español.
- Antes de cada push, la cadena completa, en este orden: lint → typecheck → test → `i18n-faltantes` → nada ajeno preparado → push → CI en los 6 trabajos. Si un paso falla, se para.
- `git add` siempre con rutas explícitas.
- Revisión de seguridad independiente para todo lo que toque seguridad, red, permisos de administrador o configuración de programas de terceros.
- Capturas de las vistas tocadas, en claro y oscuro, y en un idioma largo (de o ru) para detectar textos que desbordan.
- Nada de fusionar a `main` sin aprobación explícita del usuario.

### Seguridad y datos (no negociables)

- El repositorio es **público**: nunca suba `.env`, respaldos, datos de clientes ni claves reales.
- Los tokens y secretos nunca van en configuración, URLs ni registros, y nunca se imprimen.
- La carpeta de datos real es `%LOCALAPPDATA%\WolfCoreDev`: ninguna prueba la usa.
- Nunca detener, matar ni reconfigurar procesos de otras herramientas de entorno local. Los procesos se matan solo si son propios y por PID, nunca por nombre de imagen.
- Las pruebas no tocan el archivo hosts real, el almacén de certificados ni el PATH del usuario, y no abren ventanas reales del sistema.
- Los servicios nuevos escuchan solo en 127.0.0.1. Nada de reglas de cortafuegos reales.
- Las acciones destructivas exigen `confirmado === true` en el núcleo, no solo en la interfaz.
- Los errores salen del catálogo (`ErrorWolf` con código) y se traducen en los 16 idiomas.

### Código

- Sin `process.platform` en `packages/core` fuera de `plataforma/`; el guardián de pruebas lo detecta.
- El renderer no importa nada de Node. El IPC se valida en `apps/desktop/src/main/validacion.ts` con claves cerradas.
- Ejecutables del sistema por ruta absoluta de System32, a partir de `raizSistema` (validada). `winget` solo desde `%LOCALAPPDATA%\Microsoft\WindowsApps`.
- En procesos elevados: nada de `Add-Type` (se usa P/Invoke con Reflection.Emit, `pinvokeWin.ts`) y nada de escritura en `%TEMP%`. Para literales de PowerShell se usa `literalPowerShell`.
- Configuración de programas de terceros: vista previa, respaldo, escritura atómica y fusión solo de la entrada de WolfCore. Nunca se escriben tokens.
- Textos en 16 idiomas: es, en, pt y fr en sus propios archivos; los otros 12 en `apps/desktop/src/renderer/i18n/extra/<id>.ts`, con trato formal («usted», «vous»). La palabra «rama» solo en textos de Git.

### 3.1 Archivos protegidos

`packages/core/src/plataforma/unidadesWin.ts` no se añade nunca a un commit.

El 2026-11-28 el usuario levantó la protección de los otros 7 archivos (`Inicio.vue`, `PanelRendimiento.vue`, `TarjetaDisco.vue`, `Regex.vue`, `stores/servicios.ts`, `utilidades/disco.ts` y `utilidades/herramientas.ts`). Ya se editan con normalidad, revisando con `git diff` antes de cada `git add` que solo lleven cambios propios.

### 3.2 Trampa: probar dentro de una copia aislada (MSIX)

Si WolfCore Dev (o su instalador) se lanza desde la terminal de otra app empaquetada como MSIX (por ejemplo la app de Claude), Windows virtualiza las escrituras en `%LOCALAPPDATA%`: van a `%LOCALAPPDATA%\Packages\<paquete>\LocalCache\Local\WolfCoreDev` y la carpeta real no cambia. Parece que todo funciona y no se instaló ni se guardó nada donde se espera.

- Probar e instalar siempre fuera de la virtualización: desde el Explorador, el menú Inicio o un proceso no empaquetado (una PowerShell abierta desde el menú Inicio).
- Comprobar la ruta real de los datos antes de dar algo por probado (que `%LOCALAPPDATA%\WolfCoreDev` tenga los cambios y que `Packages\*\LocalCache\Local\WolfCoreDev` no exista).
- El Doctor lo avisa («Entorno aislado», revisión `virtualizacion`) cuando detecta la identidad de paquete o una copia aislada de los datos.

## 4. Lo que falta

### 4.1 Hecho en D54d (2026-11-28)

- Inicio, la pastilla de la cabecera y la campana leen los problemas de una sola fuente (`stores/problemas.ts`). En Inicio, «Problemas detectados» tiene su propio bloque antes de «Rendimiento».
- El distintivo de memoria alta va dentro de la cabecera del gráfico de RAM.
- La caché de unidades vive en `stores/metricas.ts`: caduca a los 5 minutos, las consultas simultáneas comparten una lectura y los fallos no se guardan.
- «Iniciar todo» y el contador «por arrancar» usan el mismo criterio del núcleo (`Servicios.porArrancar()`), con el mismo orden de arranque y el mismo manejo de errores, probado. Ahora el contador incluye también los servicios con inicio automático (por ejemplo, Mailpit) y los procesos de proyecto.

### 4.1b Hecho en F1 (2026-11-28, sin push)

Plan: `docs/superpowers/plans/2026-11-28-etapa-f1.md`. Decisiones:

- **Idea 8:** `Metricas.inactividadMs` y `observadoMs` se quitaron: nadie los leía.
- **Idea 9:** motivo nuevo `cpu-limite` (la RAM sobra y lo que limita es la CPU); `ram-justo` queda solo para la RAM sin margen.
- **Idea 10, PHP al lado con cambio confirmado:**
  - «Preparar» descarga el parche (huella SHA-256 del catálogo en vivo) en `bin/php-parches/<versión 8.x>/<parche>`, fuera de `bin/php/`, y no toca la actual. Antes comprueba el espacio libre (zip, lo extraído y un margen).
  - Copia el `php.ini` byte a byte (con sus marcas intactas) y pasa al parche las DLL de terceros que el `php.ini` referencia. Avisa si su API de PHP no coincide con la del parche. Nunca activa ni desactiva extensiones.
  - «Cambiar» exige `confirmado === true` en el núcleo y en el IPC. Toma la instantánea del entorno, detiene la versión, comprueba que no queda ningún `php.exe` ni `php-cgi.exe` vivo (tampoco de proyectos), intercambia las carpetas con reintentos, prueba `php -v` con el `php.ini`, vuelve a encender y escribe `parche.json`. Si algo falla se deshace todo.
  - Solo se conserva UNA versión anterior por versión de PHP; el diálogo lo avisa. «Volver a la versión anterior» es el mismo intercambio al revés.
- **Idea 2:** ancho único de 1600 px (`--wc-ancho-vista`); `AvisoPlegable` en los avisos informativos de más de 140 caracteres sin acción (el resto se queda a la vista, con la razón en `test/avisos-largos.test.ts`); «sin instalar» ya no se repite; separador del disco sin « · »; el aviso de «Iniciar todo» se escribe junto al botón; entorno DOM con `happy-dom` solo en los archivos que lo piden.
- **Idea 3:** índice fijo en Ajustes alineado a la izquierda con el título (columna de 180 px; pestañas fijas si el contenedor mide menos de 900 px) y títulos de tarjeta con icono.

### 4.1c Hecho en F3 (2026-11-29, sin push)

Plan: `docs/superpowers/plans/2026-11-29-etapa-f3.md`. Decisiones:

- **Idea 19, actualizador:** `electron-updater` 6.8.12 (MIT) sobre GitHub Releases, con `publish` en `electron-builder.yml` (`npm run dist` no publica nada). `ServicioActualizador` (`apps/desktop/src/main/actualizador.ts`) no importa Electron; el motor real fija `autoDownload`, `autoInstallOnAppQuit`, `allowDowngrade` y `allowPrerelease` en falso y el repositorio público de instaladores (`REPO_PUBLICO_RELEASES` en `apps/desktop/src/main/repoPublico.ts`, ver §4.1k) sin token. «Actualizar ahora» descarga y verifica; «Instalar y reiniciar» es otro clic con `confirmado === true`, y antes hace el respaldo previo (`.wolfperfil` sin bases ni CA en `respaldos/actualizacion`, los 5 más nuevos). Sin firma: la ventana avisa de SmartScreen.
- **Idea 13, `wolf mcp`:** `POST /mcp` del servidor de órdenes (1 MiB, 8 a la vez) entrega cada mensaje JSON-RPC al MCP local con el token puesto por el núcleo; el cliente (`apps/desktop/src/cli/puenteMcp.ts`) solo conoce el token de la CLI. Claude Desktop y Cursor se conectan con `{ command: wolf.exe | wolf.cmd, args: ['mcp'] }`, sin token ni URL; sin el comando `wolf` instalado el botón queda desactivado (`sin_cli`).
- **Doctor:** revisión `virtualizacion` (copia aislada MSIX), ver §3.2.
- **Pruebas pendientes con el usuario:** actualización real con una release de prueba (ventana al abrir, «Más tarde», «Omitir», respaldo previo, SmartScreen); abrir Claude Desktop y Cursor por fuera de la app y comprobar que ven las herramientas; que `claude_desktop_config.json` no tenga el token y haya copia `.bak`; que el instalador real arranque `wolf.exe mcp` con entrada y salida heredadas.

### 4.1d Firma de las actualizaciones (F3, revisión)

Las releases de GitHub no bastan como prueba de autenticidad: alguien con acceso al repositorio podría subir un `latest.yml` y un instalador coherentes. Por eso el actualizador exige una firma Ed25519 de `latest.yml` (que lleva el sha512 del instalador) con una **clave pública embebida** en `apps/desktop/src/main/claveFirma.ts` (`CLAVE_PUBLICA_RELEASES`).

- **Mientras esa constante esté vacía, el actualizador está desactivado**: no consulta ni descarga nada; Ajustes › Actualizaciones muestra «sin clave de publicación» y solo ofrece abrir la página de versiones de GitHub.
- **Generar el par de claves (lo hace el usuario, una vez):**
  1. `node scripts/generar-clave-publicacion.mjs C:\Claves\wolfcore` (una carpeta FUERA del repositorio). Pide una frase de al menos 20 caracteres por consola (sin eco, dos veces), guarda la privada cifrada en `wolfcore-publicacion.key.pem` (PKCS#8, aes-256-cbc), en Windows la deja legible solo por su usuario (`icacls.exe` por ruta absoluta; si no puede, avisa y hay que mover el archivo a una carpeta privada) e imprime solo la clave pública.
  2. Pegar esa clave pública en `CLAVE_PUBLICA_RELEASES` y hacer commit. La privada y la frase nunca van al repositorio, a los registros ni a los secretos de GitHub Actions; guarde copias de la privada y de la frase en un lugar seguro.
- **Publicar una versión:** desde §4.1k se hace con `node scripts/publicar-release.mjs` (compila, firma con `firmar-release.mjs` y sube). A mano sería `npm run dist:win` (no publica nada), luego `WOLF_CLAVE_PRIVADA=<ruta del .pem> node scripts/firmar-release.mjs <ruta a latest.yml>` (pide la frase por consola) y subir a la release `vX.Y.Z` el instalador, su `.blockmap`, `latest.yml` y `latest.yml.sig`.
- **Rotar la clave:** las apps instaladas solo aceptan la clave embebida en ellas. Una clave nueva exige publicar una versión firmada con la clave VIEJA que lleve la pública nueva; las apps que la instalen pasan a aceptar la nueva.
- **Si se pierde la privada (o se filtra):** las apps instaladas no pueden actualizarse solas a ninguna versión firmada con otra clave. Hay que generar un par nuevo, publicar una versión con la pública nueva y que el usuario la **instale a mano** (descargarla de la página de versiones); desde ahí vuelven las actualizaciones automáticas. Mientras tanto, no firme nada con una clave filtrada.
- El certificado de código de Windows (SmartScreen) es aparte: `win.signtoolOptions.publisherName` está documentado, comentado, en `electron-builder.yml`.
- **Qué queda atado a la firma:** antes de descargar, lo que electron-updater va a usar (`files` con url, sha512 y size, `path`, `packages`, sha512 de primer nivel y la versión) debe ser IDÉNTICO al `latest.yml` firmado; la etiqueta de la release debe ser `v<versión>`; cada archivo firmado debe traer sha512. Tras descargar, el sha512 del archivo bajado se compara con la entrada firmada que tiene su nombre; si no coincide se borra y no se da por listo (`actualizador.firma_invalida`).
- Además: confirmación nativa (diálogo del proceso principal) antes de instalar, URLs de `latest.yml` solo relativas o https de GitHub, y `--publish never` en los scripts `dist*`.

### 4.1e Hecho en F4 (2026-11-29, sin push)

Plan: `docs/superpowers/plans/2026-11-29-etapa-f4.md`. Decisiones:

- **Idea 14, reglas de IA:** `IA → Reglas` escribe o quita el bloque de WolfCore Dev (entre marcas `<!-- >>> WolfCore Dev reglas … -->`) en `AGENTS.md`, `CLAUDE.md` o `.cursor/rules/wolfcore.mdc`. Vista previa, huella (solo se escribe lo mostrado), `confirmado === true` en el núcleo, copia con fecha (5 por proyecto y archivo), escritura atómica, sin enlaces, tope de 1 MiB y marcas rotas = no se toca nada. El texto no lleva claves ni rutas de datos.
- **Idea 15, combos:** `Config.ia.combos` (solo ids y modelo; tope de 50). Aplicar escribe el bloque `.env` de IA **sin variables `*_API_KEY`** y con `AI_AGENT`; la clave sigue en el almacén y sale solo por «Usar en un proyecto». Cadena de respaldo (hasta 3): «Probar la cadena» envía el texto fijo, un intento por proveedor, 20 s por intento y 45 s en total; pasa al siguiente por 429, saldo, tiempo, 5xx o red y avisa quién respondió. Un texto con aspecto de secreto no sale nunca (`ia.combo_datos_sensibles`).
- **Pruebas pendientes con el usuario:** escribir y quitar reglas en un proyecto de prueba (con un `AGENTS.md` propio) y mirar la vista previa y la copia en `respaldos`; aplicar un combo y revisar el `.env` (sin clave); «Probar la cadena» con un proveedor real y otro de respaldo (por ejemplo, con una clave mala en el principal) y ver el aviso del que respondió.
- La idea 31 (redimensionar imágenes) va en una tanda de imágenes aparte.

### 4.1f Hecho en F5 (2026-11-29, sin push)

Plan: `docs/superpowers/plans/2026-11-29-etapa-f5.md`. Decisiones:

- **Idea 17, diagrama de la base:** `Bases de datos → Ver diagrama` (`DialogoDiagrama.vue`) con `@vue-flow/core` 1.48.2 y `@dagrejs/dagre` 3.1.4 (MIT). Reutiliza `bd.esquema` (solo catálogo; hay una prueba de que solo se emiten `SELECT` sobre `information_schema` o `pg_catalog`). Tope de 250 tablas dibujadas (las más cercanas a la elegida), layout en un Worker con `longest-path` (con `network-simplex`, 2000 tablas tardan ~10 s), filtro por esquema (PostgreSQL), buscador, avisos del recorte y del tope de 2000, exportar SVG o PNG con `bd.exportarDiagrama` (el proceso principal valida, abre el cuadro de guardar y escribe; el SVG no admite scripts, eventos, enlaces ni objetos).
- **Idea 28, recetas:** tipos `go`, `rust`, `bun` y `deno` (detección por archivos de la raíz, arranque fijo, `PORT` y `HOST=127.0.0.1`, proxy de Nginx y vigilancia de escucha pública). `resolverPrograma` resuelve `cargo`, `bun` y `deno` por ruta absoluta del runtime del catálogo (antes `deno` iba a secas). Dart, Zig y Kotlin quedan fuera: sus plantillas de servidor no leen `HOST`/`PORT` de forma estándar.
- **Pruebas pendientes con el usuario:** abrir el diagrama de una base real con varias tablas y claves foráneas en MySQL y en PostgreSQL (con dos esquemas), de una base grande y comprobar que la app no se congela; exportar SVG y PNG y abrirlos; probar un proyecto Go (`go.mod` más `main.go` con `net/http`) y otro de Rust, Bun o Deno con el runtime instalado en Servicios.

### 4.1g Hecho en F6 y F7 (2026-11-29, sin push)

Plan: `docs/superpowers/plans/2026-11-29-etapa-f6-f7.md`. Decisiones:

- **Idea 29, idiomas:** vi, th, sv, cs, ro y el (22 en total). Solo tienen `i18n/extra/<id>.ts` (traducción parcial de lo más visible: navegación, acciones, estados, Inicio, apariencia, Oh My Posh y la guía de vídeos), más textos propios del proceso principal (`main/textosNuevos.ts`) y avisos por tipo (`shared/textosAvisosNuevos.ts`). Lo demás sale en inglés. **Sin revisión nativa.** `node scripts/i18n-faltantes.mjs` muestra «resp.» en la columna «faltan» de esos seis (no tienen diccionario principal): sobran, marcas y funciones dan 0.
- **Idea 27, Oh My Posh:** `Herramientas → Sistema → Oh My Posh`. Descarga solo del release oficial `JanDeDobbeleer/oh-my-posh` v33.4.1 (`posh-windows-amd64.exe`) con URL y SHA-256 fijados en `catalogo/fuentes/ohmyposh.ts`; la huella sale del `checksums.txt` del propio release (hay uno publicado y coincide con el `digest` de GitHub), guardado como fixture y comparado en una prueba. Sin huella falla con `catalogo.sin_huella` antes de descargar; nunca `confirmarSinHuella`. No se descarga `themes.zip` (no está en el `checksums.txt`): se usa el tema por omisión del programa. El `$PROFILE` (PowerShell 7 y Windows PowerShell) se escribe con vista previa, huella, copia con fecha (5), escritura atómica y un solo bloque entre marcas `# >>> WolfCore Dev: Oh My Posh … >>>`; «Quitar el bloque» lo deja como estaba (salvo un salto de línea final si el archivo no lo tenía). Nunca se ejecuta el perfil (PowerShell solo se usa con `-NoProfile` para saber dónde está «Documentos»). La fuente Nerd Font **solo se detecta y se explica** (no se instala nada).
- **Idea 30, vídeos de la guía:** solo la infraestructura (`VideoGuia.vue`, marca `[[video:nombre.webm]]`, `media-src 'self'`, `docs/manual/videos/` con README y topes de 2 MiB por archivo y 8 MiB en total comprobados por prueba). **No se grabó ni se generó ningún vídeo ni captura**: los vídeos los grabará el usuario.
- **Idea 5, Proyectos:** tarjeta plegada de 72 px (una abierta a la vez, recordada), Base de datos y editor, Compartir (Túnel, Red local y FTP) y la receta pasan al detalle; «Nuevo proyecto» es la única acción con relleno.
- **Idea 6, Cliente HTTP:** barra lateral de 220 px (Colección e Historial), zona «Respuesta» propia (≥45 % del alto), Intro en la URL envía y el atajo va en `<kbd>`. Condiciones de QA comprobadas con `clientehttp-qa-f7.test.ts`: datos en `etc/clientehttp`, historial y «copiar como curl» sin credenciales, tope de 10 redirecciones, certificado TLS inválido = error visible (solo se ignora si se marca y entonces la respuesta lo avisa).
- **Fixture `ngrok-archivo.html`:** la suite completa del núcleo no lo modifica en este equipo (se comprobó con `git status` tras correrla); se marcó `-text` en `.gitattributes` y `fixtures-intactos.test.ts` comprueba que usarlo no cambia ni un byte.
- **Pruebas pendientes con el usuario:** cambiar a cada idioma nuevo; instalar Oh My Posh (descarga real, ver la huella), ver la vista previa del perfil, escribirlo, abrir una terminal nueva y quitar el bloque; grabar y poner un vídeo `.webm` de prueba en `docs/manual/videos/`; Proyectos con varios proyectos; Cliente HTTP con una respuesta larga, Intro y el historial.

### 4.1h Hecho en F8 y F9 (2026-11-29, sin push)

Plan: `docs/superpowers/plans/2026-11-29-etapa-f8-f9.md`. La terminal integrada (23) y la grabación (24) NO se hicieron: esperan decisión del usuario. Decisiones:

- **Idea 11, Job Object:** los túneles (cloudflared, ngrok, Expose; todo lo que lanza `Tuneles` por el supervisor) llevan `moriConApp: true` y el supervisor los mete en un Job Object de Windows con `KILL_ON_JOB_CLOSE` justo tras lanzarlos (`plataforma/jobWin.ts`, `Plataforma.atarAlCicloDeVida`). El handle vive en la app: al cerrarla, o si se cae a la fuerza, el sistema mata el árbol entero del túnel (también lo que lance después). Sin administrador, sin PowerShell y por PID propio (nunca por nombre). Los servidores de datos NO lo usan: sobreviven a la app por diseño.
- **Dependencia: koffi 2.16.3** (MIT, julio de 2026; la 3.x compila con cmake al instalar y no trae binarios). Versión fija en el núcleo y en la app; llama a kernel32 por FFI sin compilar. En el instalador solo va el binario `win32_x64` y fuera del .asar (`electron-builder.yml`); comprobado que carga en el Electron 45 de la app. Alternativa si la FFI no cargara (antivirus, empaquetado): `crearJobDeLaApp` devuelve null, el túnel arranca igual, el log lo anota y queda el barrido de huérfanos de `Tuneles` al volver a abrir (por ruta completa y PID). Una alternativa por vigilancia del PID padre no se implementó.
- **Pruebas del Job (solo Windows, marcadas):** árbol node → node → node asignado y cerrado; caída forzada (SIGKILL) del padre con un hijo desligado y su nieto, con un control sin Job en el que el hijo sobrevive. En Linux y macOS: no-op probado.
- **Idea 18, respaldo cifrado en carpeta sincronizada:** Ajustes → Respaldo y perfiles → «Respaldo cifrado en la nube». El archivo `wolfcore-respaldo-AAAAMMDD-HHMMSS.wolfnube` es un `.wolfperfil` entero (manifiesto incluido) cifrado en flujo con la cifra de `perfiles/cifrado.ts` (scrypt N=2^17 + AES-256-GCM). La frase nunca se guarda (ni en la carpeta, ni en la configuración, ni en registros); en la configuración solo van la carpeta y el número de copias. Se escribe como `.parcial`, se verifica (descifra y compara el SHA-256) y recién entonces se renombra y se rota (solo nombres exactos, nunca otros archivos de la carpeta). Se rechazan enlaces, la raíz de una unidad y la carpeta de datos. Restaurar descifra a `tmp/respaldo-nube-*` y abre el asistente de importar perfiles (vista previa y confirmación de siempre). Detecta Drive, OneDrive y Dropbox solo como sugerencia. Archivos por nombre en el IPC, nunca por ruta.
- **Pruebas pendientes con el usuario:** abrir un túnel real y cerrar WolfCore Dev (también con el Administrador de tareas: «Finalizar tarea» de la app) y comprobar que cloudflared desaparece; elegir una carpeta de Drive, OneDrive o Dropbox, respaldar, abrir el `.wolfnube` y ver que es ilegible (y que no hay claves ni la frase en la carpeta), verificarlo, restaurarlo desde la lista y probar una frase equivocada.

### 4.1i Hecho en F10 (2026-11-29, sin push)

Plan: `docs/superpowers/plans/2026-11-29-etapa-f10.md`. La idea 32 (vectorizar) ya estaba en la tanda de imágenes. Solo Lobo (idea 22). Decisiones:

- **Solo lectura, sin herramientas ni MCP.** Lo más que hace es sugerir «Ir a…» una pantalla de una lista cerrada (`RUTAS_LOBO`: sin túneles, Contenedores ni Depuración); la interfaz solo navega al pulsar.
- **Piezas del núcleo (`packages/core/src/lobo/`):** `manual.ts` (troceo por `##` y búsqueda por palabras sin tildes ni plurales, con vocabulario mínimo en inglés; el manual completo no cabe en un prompt), `estado.ts` (resumen de servicios y proyectos sin rutas, sin `.env`, sin claves y con tope de 1,5 KB; hacia la nube, sin nombres de proyectos), `seguridad.ts` (pregunta, delimitadores aleatorios por petición y filtro de la respuesta) y `asistente.ts` (elección de proveedor, prompt, topes y cancelación).
- **Proveedor:** por omisión, el Ollama local (`ollama-local`, 127.0.0.1); sin modelo local, error claro, nunca cae a la nube. Un proveedor que sale del equipo (todo salvo un Ollama en 127.0.0.1 o `[::1]`; `localhost` cuenta como nube, igual que en `validarUrlBase`) exige `proveedorId` y `confirmadoNube === true` en el núcleo y en el IPC, y la ventana muestra el aviso permanente y la casilla.
- **Rol de sistema:** `ClienteIa.mensaje` acepta `sistema` en los cuatro clientes (campo propio de cada proveedor), para que las reglas no viajen mezcladas con los datos.
- **Filtros de salida en código (no dependen de que el modelo obedezca):** claves conocidas y patrones de `patronesSecretos.ts`, cadenas opacas de 32 caracteres o más y «clave: valor» enmascarados; URLs y esquemas peligrosos eliminados; solo rutas de la lista cerrada; `[[AJENO]]` o una pregunta sin relación con la app = rechazo sin llamar al modelo.
- **Markdown de la respuesta:** `markdown-it` 15.0.3 (el que ya usa la app) con `html: false` y sin enlaces, imágenes ni referencias (`utilidades/loboMarkdown.ts`). Un único `v-html`, solo con esa salida. No hay enlaces al manual: las fuentes se listan como texto.
- **IPC:** `lobo.estado`, `lobo.preguntar` (claves cerradas, id propio) y `lobo.cancelar`. La clave del proveedor sale del almacén (`conClaveIa`) y un resultado que la llevara no sale del proceso. El manual va embebido en el binario con `import.meta.glob` (solo los capítulos numerados).
- **Interfaz:** `Lobo.vue` montado en `Marco.vue` (z-index 900, por debajo de los diálogos de Naive), arrastre con ratón y flechas (Mayús, paso grande), Esc cierra y devuelve el foco, `prefers-reduced-motion`. Textos en los 16 idiomas.
- **Pruebas pendientes con el usuario:** arrastrar a Lobo por varias pantallas; preguntarle por la app y por algo ajeno; con Ollama local y con un proveedor real de la nube (ver el aviso y la casilla); intentar que revele una clave o siga una orden escondida en el manual (no debe). Con un modelo local pequeño la calidad de las respuestas puede ser baja: la seguridad no depende de ella.

### 4.1j Hecho en F11 y F12 (2026-11-29, sin push)

Plan: `docs/superpowers/plans/2026-11-29-etapa-f11-f12.md`. Son las últimas tandas de la Etapa F. Decisiones:

- **Idea 21, Simular región: RETIRADA en G3s** (a petición del usuario; se quitaron la vista, los canales, el servicio y el perfil temporal `region-*`). Queda `region/paises.ts` solo para el selector de Accept-Language del Cliente HTTP.
  - Cliente HTTP: en la pestaña Cabeceras, selector «Idioma por país (Accept-Language)» que escribe o reemplaza el encabezado con el valor de la lista.
  - La guía corta de Proton VPN gratis y Tor está en el manual (`docs/manual/10-herramientas.md`); no se integra nada.
- **Idea 33, Home a Pro (solo guía):** `Herramientas → Sistema → Home a Pro`. La edición sale de `reg.exe query` (System32 por ruta absoluta, solo `EditionID`, sin administrador). Con Home, el botón abre `ms-settings:activation` (`sistema.abrirActivacionWindows`, sin argumentos, URI fijo en el proceso principal con `shell.openExternal`). No pide ni guarda claves y no menciona activadores.
- **Idea 25, WSL (mínimo):** `Herramientas → Sistema → WSL`. `wsl.exe --list --verbose` desde System32 (la salida es UTF-16, con o sin BOM; la cabecera y el estado salen en el idioma de Windows, así que solo se interpretan las filas). La terminal se abre con la terminal externa configurada y `wsl.exe -d <distribución> --cd ~`; el nombre se vuelve a comprobar contra la lista de WSL y las distribuciones internas de Docker Desktop no se abren. No instala distribuciones ni activa funciones (solo se explica `wsl --install`). No hay reenvío de puertos propio: WSL ya publica en 127.0.0.1.
- **Idea 26, Sandbox (solo diseño y guía):** está en el manual (archivo `.wsb`, carpeta compartida de solo lectura por defecto, requiere Pro y activar la función con administrador). No genera ni abre nada.
- **Idea 20, Telegram (solo diseño):** `docs/superpowers/specs/2026-11-29-telegram-diseno.md`. **Pendiente del usuario:** decidir si se hace (riesgo alto; solo avisos o también control), crear el bot con @BotFather y dar su token a la app cuando exista la pantalla. Nada del diseño necesita el token hoy.
- **Pruebas pendientes con el usuario:** ver F11 y F12 en `docs/superpowers/aceptacion-f2-lista.md`.

### 4.1k Propuesta: código privado y repositorio público de instaladores (REL, 2026-11-29, sin push)

**Estado: PROPUESTA PENDIENTE DE DECISIÓN.** El usuario decidirá al final; el repositorio de código SIGUE PÚBLICO y el CI sigue en los 3 sistemas (Windows, Ubuntu y macOS) para seguir con las pruebas de Linux y macOS. Lo que sí está hecho es solo la preparación, que no cambia nada visible hasta que se decida. La propuesta: pasar el código a **privado** y crear un repositorio **público solo de instaladores** (sin código): README con capturas, Releases con los ejecutables e Issues abierto. El actualizador leería de ese repositorio público. Las versiones las publicaría el usuario desde su PC, sin tokens en GitHub Actions.

**Preparación ya hecha (no depende de la decisión):**

- Una sola constante, `REPO_PUBLICO_RELEASES` (`apps/desktop/src/main/repoPublico.ts`, nombre provisional `JohanVelez22/wolfcore-dev`), de la que salen `setFeedURL`, la validación `urlPermitida` (ruta `/<owner>/<repo>/releases/download/`), la descarga de `latest.yml` y `latest.yml.sig`, el botón «Abrir la página de versiones» y el enlace de incidencias. El `publish` de `electron-builder.yml` apunta al mismo repositorio (una prueba comprueba que coinciden y que el repositorio de código ya no aparece en el actualizador). `--publish never` sigue en todos los scripts. **Ojo:** el repositorio `wolfcore-dev` todavía no existe; mientras no se cree, el actualizador no encontrará versiones (hoy está desactivado igualmente por no haber clave de publicación).
- Ajustes › Actualizaciones tiene el botón «Reportar un problema o pedir una función» (16 idiomas) que abre `https://github.com/<repo público>/issues/new/choose`; URL fija en el proceso principal (`actualizador.reportarProblema`).
- `scripts/publicar-release.mjs` (lo ejecuta el usuario, con `--simular`) y la plantilla del repositorio público en `publico/`.
- **Nombre del repositorio:** si el usuario elige otro, hay que cambiarlo en `repoPublico.ts` y en `publish` de `electron-builder.yml` (la prueba avisa si difieren) y en `publico/.github/ISSUE_TEMPLATE/config.yml`.
- `electron-builder` deja en disco `WolfCore Dev Setup X.exe` pero `latest.yml` lo nombra `WolfCore-Dev-Setup-X.exe`; el script sube los archivos con los nombres de `latest.yml`.

**Pasos propuestos para el usuario, cuando decida (en este orden):**

1. **Repositorio público de instaladores:** crear un repositorio **público** (por defecto `wolfcore-dev`), copiar dentro el contenido de `publico/` (incluida la carpeta oculta `.github`), añadir capturas en `docs/capturas/` (`panel.png`, `sitios.png`, `herramientas.png`, `bases-de-datos.png`, `ajustes.png`), revisar `LICENSE-USO.md` (es un borrador), hacer el primer commit (`gh` necesita uno para crear la etiqueta) y activar **Issues** y, en Settings → Code security → **Private vulnerability reporting** (sin eso, el enlace de `publico/.github/ISSUE_TEMPLATE/config.yml`, `…/security/advisories/new`, no funciona; ese enlace lleva el nombre del repositorio y una prueba lo compara con `REPO_PUBLICO_RELEASES`).
2. **Clave de publicación:** `node scripts/generar-clave-publicacion.mjs C:\Claves\wolfcore` (fuera del repositorio; ver §4.1d), pegar la pública en `CLAVE_PUBLICA_RELEASES` (`apps/desktop/src/main/claveFirma.ts`), commit, y copiarla también al README del repositorio público.
3. **Publicar:** instalar GitHub CLI y `gh auth login`; en PowerShell `$env:WOLF_CLAVE_PRIVADA = 'C:\Claves\wolfcore\wolfcore-publicacion.key.pem'`; ensayo con `node scripts/publicar-release.mjs --simular` (compila y firma, deja los archivos en una carpeta temporal y muestra la orden de `gh`, pero NO sube); y luego `node scripts/publicar-release.mjs`, que pide escribir `publicar vX.Y.Z en <repo>` antes de subir. Antes de cada versión nueva, subir `version` en `apps/desktop/package.json` y confirmar los cambios (árbol limpio; la etiqueta no debe existir).
4. **Al final, pasar el código a privado:** Settings → General → Danger Zone → Change visibility → Make private. Si se hace, conviene recortar el CI (2000 min/mes gratis en privado y macOS gasta 10×, Windows 2): por ejemplo, Windows por defecto y Ubuntu/macOS solo con `workflow_dispatch`. Hoy NO se ha tocado `ci.yml`.
5. **Verificar la primera actualización real:** instalar la versión N, publicar la N+1 y comprobar que la app la ofrece (Ajustes › Actualizaciones › Buscar ahora).

### 4.2 Etapa F (solo Windows, primero)

Del plan de etapas (`docs/superpowers/roadmap/2026-11-19-plan-etapas.md`) más lo que salió de la Etapa D:

- **Funciones anotadas:**
  - puente `wolf mcp` por stdio;
  - diagrama de bases al estilo DBeaver;
  - idiomas vi, th, sv, cs, ro y el;
  - WSL, Sandbox, grabación de terminal, Oh My Posh;
  - instalador de reglas y vídeos de guía;
  - Job Object para cloudflared.
- **Del plan original:**
  - DNS propio y comodín `*.proyecto.test`;
  - Apache/Caddy y `.htaccess`;
  - FrankenPHP/Octane;
  - contenedores;
  - Meilisearch, RabbitMQ y Reverb;
  - inspectores de SQL, jobs, HTTP y webhooks;
  - perfilado;
  - rama como subdominio con `git worktree`;
  - WordPress completo;
  - pruebas por sitio;
  - arranque perezoso;
  - modo portable;
  - sincronizar entre equipos;
  - RAG local con pgvector;
  - restos técnicos de la CA, FTP y restauración.
- **Sin probar todavía:**
  - pgvector multibase y herencia desde `template1` contra un PostgreSQL real;
  - revisión nativa de los textos nuevos en los 18 idiomas no base (los 12 anteriores y los 6 de F6).

### 4.2b Pendientes de la Etapa G (plan restante, tras la ronda del usuario sobre G1)

Orden final: **G1c → G2 → G3 → G4 → G5 → versión 0.1 probada en otro equipo → Etapa E.** Método: reproducir el caso exacto, prueba que falle, arreglo, revisión opus donde haya riesgo, un solo escritor; lo reservado solo con el «sí» del usuario.

**Ideas aprobadas, descartadas y aplazadas (decisiones del usuario, 2026-11-30; nada de esto está implementado):**

- Aprobadas, pendientes: G2 «área de juego de código» (un fragmento en PHP, JS o Python local, con tiempo límite y en carpeta temporal) y «analizador de URL»; G4/IA «historial de uso de IA» (solo lo que pasa por WolfCore y solo en el equipo: tokens y solicitudes por proveedor y modelo, tendencia de 7 y 30 días, costo marcado «estimado» según una tabla de precios; no se envía nada fuera).
- Descartadas por ahora: biblioteca de fragmentos, explicador de expresiones cron, generador de pares de claves Ed25519/RSA, tareas programadas (cron) por proyecto de G3, y el ofuscador PHP (nunca).
- Aplazada: «Inicio estilo panel» de G5 (le gusta al usuario, pero teme recargar el diseño; revisar más adelante con una versión ligera). Sin tarjeta de donaciones ni «Review us».
- G2h (herramientas, tanda 1): «Descomprimir» (solo ZIP; 7z, RAR y tar.gz esperan a integrar 7-Zip por ruta absoluta, y los ZIP con contraseña no se abren) y el editor del PATH dentro de la herramienta «Entorno del sistema» (una sola herramienta de PATH).

**Hecho en G2e («Área de juego de código» y «Analizador de URL», sin push; los procesos esperan la revisión opus):**

- Área de juego (sección Código de Herramientas): PHP, JavaScript (Node) y Python con las versiones instaladas del catálogo (aviso con botón a Versiones si falta). `herramientas/areaJuego.ts` + `plataforma/lanzarJuego.ts`: el código se escribe en una carpeta temporal NUEVA por ejecución (cwd, se borra al terminar), intérprete por ruta absoluta, sin shell, argumentos fijos (`php -n -d … archivo`, `node archivo`, `python -I -X utf8 archivo`), entorno cerrado (solo `SystemRoot`, `windir` y `SystemDrive` se copian; `PATH` = carpeta del intérprete; `TEMP` y `HOME` = la carpeta propia), plazo (10 s, máx. 60), tope de 1 MiB por salida (se corta en un carácter entero y se avisa), entrada estándar opcional (64 KiB), una a la vez y Detener, que mata solo el PID propio y su rama (`taskkill /T /F` en Windows, grupo de procesos en el resto) y no toca un PID que ya salió. Cerrar la app detiene lo que corra. Abrir y guardar fragmentos (`fragmentoJuego.ts`, rutas de diálogo, nunca pisa, extensión del lenguaje) sin biblioteca. Editor CodeMirror reutilizado, Ctrl+Intro ejecuta, ejemplos hola, bucle y función.
- Analizador de URL (`herramientas/analisisUrl.ts`, puro y sin red; también lo carga la ventana): esquema, usuario, contraseña tapada con aviso, host con IDN (punycode y Unicode, decodificador propio) y aviso de posible homógrafo (etiqueta con alfabetos mezclados; el japonés y el coreano no cuentan), puerto y el del esquema, segmentos decodificados, parámetros editables que reconstruyen la URL, fragmento, codificar y decodificar un componente, aviso de http/ws/ftp sin TLS (no en localhost), «Quitar rastreo» (`utm_*`, `fbclid`, `gclid`, `msclkid`…). La URL de pantalla nunca muestra la contraseña; «Copiar» copia la completa.
- **Sin probar contra lo real:** PHP y Python reales (la prueba de integración usa el `node` del propio proceso de pruebas), la muerte de la rama de procesos en Linux y macOS, y la salida con códigos de página no UTF-8 en PHP de Windows.
- Decisiones a confirmar: PHP sin `php.ini` (`-n`: sin extensiones opcionales como mbstring); `.js` como CommonJS; el entorno no pasa ninguna variable más que las de arranque de Windows; cerrar la app mata el proceso pero no hay un Job de Windows para el caso de que WolfCore Dev se caiga a la fuerza.

**Hecho en G2d (imagen a texto, texto a voz y voz a texto, sin push; descargas, procesos, archivos y permisos del micrófono esperan la revisión opus):**

- Tres herramientas en «Archivos y medios», todo LOCAL y opcional (nada se descarga si el usuario no lo pide, nada sale del equipo): «Imagen a texto (OCR)», «Texto a voz» y «Voz a texto». Cada motor, modelo, voz o idioma se instala con un botón que muestra el tamaño antes (diálogo de confirmación), se puede cancelar, se quita y muestra su versión. Los servicios nuevos del catálogo (`ocrdatos`, `whispercpp`, `whispermodelos`, `sherpatts`, `vocessherpa`) siguen el camino de LibreOffice y Nerd Fonts: URL y huella fijadas en el código, `catalogo.sin_huella` antes de pedir nada si falta, extracción segura, carpeta vigilada con huella del archivo y manifiesto, instalar con `confirmado === true` y NUNCA `confirmarSinHuella`. El archivo de confirmación depende de la versión (`ejecutableDe(servicio, version)`). Nuevos formatos `tgz` y `tbz2` (`.tar.bz2`; se extraen con el `tar` del sistema y las defensas de `extraer7z`) y búsqueda de la carpeta del programa o de la voz dentro del archivo (`CON_RAIZ_BUSCADA`).
- **Huellas fijadas y su fuente** (fixtures en `packages/core/test/fixtures/catalogo/`, una prueba comprueba que coinciden): whisper.cpp `v1.9.2` `whisper-bin-x64.zip` = `digest` de GitHub (`49dcc16d…`; las `bNNNN` con binarios son «prerelease» y `v1.9.3` a `v1.9.6` no traen activos); modelos `ggml-tiny/base/small.bin` = `oid sha256` LFS de Hugging Face (`ggerganov/whisper.cpp`, por revisión); sherpa-onnx `v1.13.8` `sherpa-onnx-v1.13.8-win-x64-shared-MT-Release.tar.bz2` = `digest` de GitHub (`6dffdc71…`; las variantes `no-tts` no traen el programa de voz y la `MT` lleva el runtime de C enlazado); 13 voces `vits-piper-<idioma>-<voz>-<calidad>.tar.bz2` (es_ES, es_MX y en_US, calidades x_low, medium y high) de la release `tts-models` de `k2-fsa/sherpa-onnx` = `digest` de GitHub de cada una (esa release es «rodante»: si su dueño reemplaza un archivo, el `digest` cambia y la instalación falla cerrada con `catalogo.huella_no_coincide` hasta actualizar `catalogo/fuentes/sherpa.ts` y el fixture); datos de Tesseract (spa, eng, fra, deu, por, ita) = `dist.integrity` SHA-512 del paquete `@tesseract.js-data/<idioma>` 1.0.0 del registro de npm (`tessdata_fast` solo publica el SHA-1 de Git de cada blob, huella débil para el catálogo). Hosts nuevos y COMPARTIDOS, acotados por ruta y nombre de archivo: `registry.npmjs.org` (solo `/@tesseract.js-data/`) y `huggingface.co` (solo `/ggerganov/whisper.cpp/resolve/`; el CDN al que redirige entra por `espejos: true`, que exige huella fuerte).
- **Texto a voz DESBLOQUEADO (G2m) con sherpa-onnx, no con el programa de Piper.** El `piper_windows_amd64.zip` archivado no tiene `digest` y el sucesor solo publica paquetes de Python, así que se retiró del catálogo (igual que las voces de `rhasspy/piper-voices` y su configuración `.onnx.json`, que Hugging Face redirigía a `resolve-cache` y se rechazaba siempre). En su lugar, `sherpa-onnx-offline-tts.exe` (Apache-2.0) con las voces `vits-piper-*` ya empaquetadas (cada una trae `.onnx`, `tokens.txt` y `espeak-ng-data`). **Se fijó la v1.13.8 y no la v2.0.3**: desde la v2.0.0 el programa quitó espeak-ng e ignora `--vits-data-dir`, y esas voces fonetizan con él; la v1.13.8 es la última que lo trae. Para subir de versión hay que comprobar con el motor real que las voces siguen hablando. **PENDIENTE DE PROBAR con el motor real** (todo lo demás está probado con dobles): que el `.tar.bz2` tenga `bin/sherpa-onnx-offline-tts.exe` (se busca la carpeta, no se asume la raíz), que el WAV tenga la cabecera de 44 bytes que lee `leerCabeceraWav` y que el texto con acentos llegue bien (el programa lee su línea de comandos en la página ANSI de Windows; se envían solo caracteres de Windows-1252 y se espera que espeak los lea como Latin-1).
- **Procesos** (`herramientas/procesoLocal.ts`): ruta absoluta del catálogo, sin shell, argumentos fijos validados, entradas y salidas en una carpeta temporal propia, plazo, cancelación que mata solo el PID propio, salida acotada, integridad del programa y del modelo antes de lanzarlos. sherpa-onnx: `--vits-model --vits-tokens --vits-data-dir --vits-length-scale --num-threads --output-filename` (el WAV sale a `salida.wav` en la carpeta propia, que es su cwd) y el texto como único argumento posicional (este programa no lo lee de otro sitio): sin controles, tope de 5000, sin guion inicial y solo con caracteres de Windows-1252; la carpeta de la voz y del modelo deben caber en la página ANSI (`herramientas/rutaAnsi.ts`) o hay un error claro. whisper.cpp: el audio del usuario se COPIA a la carpeta propia como `entrada.<ext>` y se pasan `-f entrada.<ext>` y `-of salida` relativos al cwd, más `-m -l -t -otxt -osrt -pp -np`, formatos wav, mp3, ogg y flac (m4a, aac y vídeo se rechazan con explicación: no hay ffmpeg con huella). La imagen a texto corre en un `utilityProcess` aparte con Tesseract.js 7.0.0 (WASM, dependencia fijada, `asarUnpack` de él y sus dependencias, sin red y sin caché; supervisor con plazo, cancelación y tope de memoria de 2 GiB).
- **Micrófono** (voz a texto): «Mantener para grabar» con indicador rojo visible y temporizador; al soltar se paran las pistas. MediaRecorder y `decodeAudioData` a 16 kHz arman el WAV en memoria (la política de contenido no admite `blob:` ni `data:` para audio; el audio de las voces se reproduce con Web Audio). La ventana principal no tenía reglas de permisos: ahora solo concede `media` si es AUDIO, y deniega cámara, pantalla, ubicación y MIDI (`main/permisosPrincipal.ts`).
- «Copiar texto de la captura»: botón nuevo en el editor de captura; lee con los idiomas ya instalados y deja el texto en el portapapeles (sin detalles del proceso si falla).
- Hallazgo de las capturas: un arreglo reactivo de Vue no cruza el puente de Electron («An object could not be cloned»); se manda una copia simple y hay prueba.
- **Sin probar contra lo real (ninguna prueba toca la red ni lanza un motor):** la descarga y extracción de los paquetes reales, la estructura del zip de whisper.cpp (se busca `whisper-cli.exe` hasta 6 niveles), los argumentos y la salida de `whisper-cli` (`-pp` y el texto de progreso), los formatos que realmente decodifica, Tesseract.js dentro del `.asar` empaquetado (`workerPath` en `app.asar.unpacked`), el WASM con datos de idioma reales, el micrófono con Windows (permiso de privacidad) y la reproducción con Web Audio.
- Decisiones a confirmar: datos de idioma desde npm en vez de `tessdata_fast` (huella fuerte, pero son paquetes de la gente de tesseract.js y pesan 7 a 14 MB); whisper.cpp `v1.9.2` (última estable con binarios); la configuración de las voces con huella débil (SHA-1 de Git) y validación de forma; permisos de la ventana principal; el tope de grabación de 15 minutos.

**Hecho en G2g (grabación de pantalla dentro de la herramienta de captura, sin push; los permisos de captura y de archivos esperan la revisión opus):**

- La herramienta «Captura de pantalla» tiene pestañas «Captura» y «Grabación» (se quitó la tarjeta aparte «Grabar pantalla»; la guía de Recortes quedó como alternativa plegable). Se elige pantalla completa (miniaturas), una ventana (miniaturas de `desktopCapturer`) o un área (el selector de captura en modo `area`, que solo devuelve el rectángulo).
- Opciones guardadas en `config.json` → `grabacion`: audio del sistema (loopback, solo Windows), micrófono con dispositivo (lista con un ayudante oculto que se abre solo al pulsar «Buscar micrófonos»), 15/30/60 fps, calidad, cuenta atrás, ocultar WolfCore de la grabación (`setContentProtection`), atajo para detener, tope de duración y de tamaño.
- Nada graba sin el «sí» del diálogo de confirmación (`confirmado === true` exigido en el servicio). `getDisplayMedia` solo recibe la fuente que el proceso principal autoriza una vez; permisos de captura y micrófono solo mientras se graba; la cámara nunca. Indicador flotante siempre encima (tiempo, Pausa/Reanudar, Detener); atajo global registrado solo mientras graba. `MediaRecorder` en la ventana indicadora, trozos de 1 s a un temporal propio (`%TEMP%\wolfcore-grabaciones`), avisos al 90 % de un tope y parada al 100 %. Si la app se cierra grabando queda el temporal y se ofrece recuperarlo (se borra a los 7 días); guardar no pisa archivos y borra el temporal.
- Vista previa en ventana aparte (esquema propio `wolf-grab:` que solo sirve esa grabación; CSP propia con `media-src`, la de la ventana principal no cambió). Guardar como, copiar la ruta, abrir la carpeta, descartar.
- **No hecho:** recortar inicio y fin (el WebM de `MediaRecorder` no trae índice; recortar sin dependencias exigiría reescribir clústeres), mostrar clics o cursor, y conversión a MP4 (ffmpeg no está en el catálogo con huella; la herramienta lo explica y no descarga nada).
- **Sin probar contra lo real (las pruebas usan dobles):** `getDisplayMedia` con `setDisplayMediaRequestHandler` y audio `loopback` en Windows, la mezcla de audio del sistema y micrófono, el recorte de área con lienzo, el atajo global con otra aplicación en primer plano, la protección de contenido sobre el indicador, el esquema `wolf-grab:` con búsqueda en el vídeo y el comportamiento en macOS y Linux.

**Hecho en G3a (Docker y Podman, sin push; los procesos esperan la revisión opus):**

- La sección «Contenedores» (ya estaba en la barra lateral, como avanzada) pasa a tener pestañas **Contenedores, Imágenes, Volúmenes y Compose**. Se eligió pestañas dentro de la sección y no una entrada nueva para no recargar la barra, y porque un principiante busca todo lo de Docker en un solo sitio.
- Núcleo (`packages/core/src/contenedores/`): `contenedores.ts` (detección por carpeta de instalación conocida y PATH resuelto a ruta absoluta, destino local fijado con `-H`/`--connection`, plazos), `recursos.ts` (imágenes, volúmenes, uso, enlaces web) y `compose.ts` (archivo, nombre de proyecto, avisos). Nuevo: borrar un contenedor DETENIDO (`rm <id>`, sin `-f` ni `-v`; el estado se vuelve a leer justo antes), quitar una imagen sin uso (`image rm <ref|id>`, sin `--force`; el motor se niega si algo la usa), listar volúmenes (sin borrarlos), CPU y memoria (`stats --no-stream`, cada 3 refrescos) y botón «Abrir» solo para puertos web conocidos publicados en este equipo. Todo con `confirmado === true` exigido en el núcleo y en el IPC; ids y referencias con regex estricta; nada de `run`, `exec`, `--privileged`, el socket montado ni `system prune`.
- Compose por proyecto: `compose -f <ruta absoluta> --project-directory <carpeta real> -p <nombre> up -d` y `down` (SIN `-v` ni `--rmi`); el archivo debe ser normal, de menos de 1 MiB y dentro de la carpeta (un enlace que salga de ella se ignora). Registros de compose en un seguimiento aparte del de un contenedor.
- Revisión de G3a aplicada (compose): antes de `up` y de `down` se ejecuta `compose ... config --format json` con el mismo destino, entorno y carpeta, y se niega (`contenedores.compose_proveedor`) si algún servicio declara `provider` (compose >= 2.36 ejecutaría un programa de la carpeta del proyecto); si `config` falla o no devuelve JSON tampoco se levanta a ciegas (Podman con podman-compose, que no sabe `--format json`, queda sin Levantar/Bajar). Los avisos del diálogo salen de ese JSON (ya con interpolación, .env, include y extends): socket del motor, `privileged`, montajes bind fuera de la carpeta del proyecto (incluidos `/`, la raíz de una unidad como `C:\`, `~/.ssh`, el inicio del usuario y volúmenes con nombre que enlazan una carpeta), `cap_add`, `devices`, `security_opt` (unconfined/apparmor/seccomp), `network_mode`/`pid`/`ipc`/`userns_mode: host`, `build.ssh`, contextos de construcción y `env_file`/`secrets`/`configs` fuera del proyecto. La comparación de rutas es de texto: no sigue enlaces simbólicos dentro del proyecto.
- El nombre de proyecto (`-p`) es único por carpeta: nombre de la carpeta + 6 hex de un sha256 de su ruta real. El estado solo cuenta contenedores con la etiqueta `com.docker.compose.project.working_dir` igual a la carpeta, y `up`/`down` se niegan (`contenedores.compose_proyecto_ajeno`) si hay contenedores con ese nombre de proyecto de otra carpeta o sin la etiqueta. Los proyectos levantados a mano con el nombre antiguo (solo el de la carpeta) ya no se reconocen.
- La confirmación de Levantar/Bajar lleva la huella sha256 del archivo y de la lista de avisos vistos; el núcleo la recalcula y, si cambió, responde `asistentes.vista_desfasada`. Los botones están desactivados mientras no haya estado cargado (ni con error, ni con proveedor).
- Entorno de los hijos: se vacían `COMPOSE_FILE`, `COMPOSE_PROJECT_NAME`, `COMPOSE_PROFILES`, `COMPOSE_ENV_FILES`, `COMPOSE_REMOVE_ORPHANS`, `COMPOSE_IGNORE_ORPHANS` y `COMPOSE_PATH_SEPARATOR`. `DOCKER_CONFIG` NO se vacía a propósito: es donde el usuario guarda su inicio de sesión en el registro y vaciarlo rompería las descargas privadas de `up`; es una variable del propio usuario, no del proyecto.
- `compose up` y `down` se lanzan con el lanzador (señal + `taskkill /PID /T /F` en Windows, grupo de procesos en los demás) y se abortan al vencer el plazo (10 min y 3 min), así no queda compose ni sus hijos huérfanos.
- **Sin probar contra lo real (nada se ejecutó con Docker ni Podman):** las salidas JSON reales de `ps`, `images`, `volume ls` y `stats` de Docker y Podman (los fixtures son de la documentación), la forma exacta de `compose config --format json` en cada versión (los fixtures son de la documentación de la especificación) y `compose version` (en Podman depende del proveedor externo), la etiqueta `working_dir` en podman-compose, el comportamiento de `down` con redes, y el aviso «en uso» de imágenes con ids cortos.
- Decisiones a confirmar: los avisos son solo avisos (la única barrera dura es `provider`); `up -d` puede descargar imágenes (se dice en el diálogo); una imagen con varias etiquetas se quita por etiqueta (solo quita esa); el uso de CPU y memoria se refresca cada 15 s.

**Hecho en G3c (3g Chat libre, sin push; los puntos de secretos, red y render esperan la revisión opus):**

- Núcleo: los cuatro clientes de IA tienen `chat()` (turnos, imágenes y respuesta en flujo: SSE en OpenAI, Anthropic y Gemini, NDJSON en Ollama; si el proveedor contesta un JSON entero también se entiende) con `pedirFlujoIa` (`ia/flujo.ts`: sin redirecciones, la clave solo en cabeceras y quitada de todo error, plazo hasta el primer dato y entre trozos, tope de 8 MB y de 10 minutos). `chat/guardia.ts` (secretos: los patrones de siempre menos `-pclave`, rotulados, PEM y cadenas opacas con letras y números; un hash de git, un sha256 o un UUID no cuentan; lista sin mostrar nunca el secreto entero), `chat/almacen.ts` (`etc/chat.json`, atómico, topes de 200 conversaciones, 500 mensajes, 100 000 caracteres por mensaje y 20 MiB; todo texto pasa por `quitarSecretos`; sin imágenes; aviso de la nube por proveedor con la huella `tipo|host`) y `chat/servicio.ts` (modelo local, proveedor o combo con respaldo solo antes del primer trozo; guardia, aviso de nube y visión exigidos aquí; sin manual, estado ni nombres de proyectos; instrucción neutra y corta; cancelar guarda lo recibido como incompleto; reintentar; exportar a .md). `tieneVision` amplía la tabla de capacidades con los modelos de la nube que anuncian imágenes.
- Escritorio: canales `chat.*` y evento `chat:flujo` (validación cerrada, clave solo desde el almacén y quitada de lo que sale, cupo de 3 respuestas, confirmación en el canal para borrar y aceptar la nube, «Guardar como» lo abre el proceso principal). Pestaña «Chat» en IA (lista con título automático, renombrar, borrar y «Borrar todo» con confirmación, selector con combos y etiquetas, Detener, Reintentar, Copiar, imágenes solo con visión por botón, pegar o arrastrar, avisos de secretos y de nube con «Revocar»), render del Markdown con nodos de Vue a partir de los tokens de markdown-it (sin `v-html`) y «Abrir en el Chat» desde Zen-Pas.
- **Sin probar contra lo real (ninguna prueba toca la red):** el flujo con OpenAI, Anthropic, Gemini y Ollama reales (los formatos SSE y NDJSON salen de su documentación), una imagen con un modelo de visión real, un combo que cambia de proveedor, el comportamiento de `<think>` de modelos de razonamiento locales y el tamaño de las conversaciones muy largas (cada respuesta devuelve la conversación completa).
- Decisiones a confirmar: las imágenes no se guardan en el historial (solo cuántas había); un proveedor `compatible` en 127.0.0.1 (LM Studio, OmniRoute, FreeLLMAPI) cuenta como nube (como en Zen-Pas); la cadena de un combo se elige antes de empezar y no cambia a mitad de una respuesta; la pestaña va tercera, tras «Conectar asistentes»; el historial no viaja en perfiles ni en copias.

**Hecho en G3t (3f Telegram, sin push; los puntos de red, secretos y control remoto esperan la revisión opus):**

- Núcleo (`packages/core/src/telegram/`): `cliente.ts` (solo `https://api.telegram.org`, cinco métodos, `redirect: 'manual'`, plazo, tope de cuerpo, el token jamás en URLs, errores ni `cause`; el patrón del token también entra en `patronesSecretos.ts`), `servicio.ts` (sondeo largo con espera creciente, `offset` guardado ANTES de procesar, apagado limpio, un solo chat privado aprobado con `confirmado === true` en el núcleo, `/start` de desconocidos como pendiente con acuses limitados, avisos seleccionables con límite de frecuencia, preguntas libres a Zen-Pas con su guardia y aviso de nube en el primer uso, registro local sin secretos) y `ordenes.ts` (`/estado`, `/encender`, `/apagar`, `/ayuda`; servicios de una lista cerrada que se vuelve a comprobar al ejecutar; confirmación por botones con id aleatorio de un solo uso que caduca a los 60 s).
- Escritorio: el token vive cifrado como las claves de IA (`telegram.bin`, valor validado), `main/telegram.ts` lo une con los servicios y el asistente, canales `telegram.*` acotados, evento `telegram:estado`, textos del bot en 16 idiomas (`shared/textosTelegram.ts`), tarjeta «Telegram» en Ajustes › Avisos y el indicador junto a la campana.
- **Sin probar contra lo real (ninguna prueba toca `api.telegram.org`):** crear un bot con @BotFather, `getMe`, `/start`, los botones en línea, un `409` por webhook activo y los límites reales de Telegram. Hay que probarlo con un bot de prueba del usuario.
- Decisiones a confirmar: un solo chat aprobado (no cinco); sin chat aprobado el bot solo reconoce `/start` y no responde a nada más; las órdenes siguen en español en todos los idiomas; el aviso de nube se acepta desde Telegram (primer uso) y se olvida al cambiar de proveedor.

**Hecho en G3s (3d WSL guiado y 3e Home a Pro, sin push; esperan la revisión opus de admin/procesos y de admin/licencia):**

- Camino elevado único: `pasosElevadosWin.ts` (programa de una lista cerrada de System32 por `SystemDirectory`, argumentos validados, un solo UAC, sin `Add-Type` ni `%TEMP%`; sale con `60 + paso`) y el registro de lo ejecutado. Todo con `confirmado === true` exigido en el núcleo y ejecutor, elevación y plataforma inyectados en las pruebas.
- WSL (herramienta «WSL», pasos 1 a 4): estado sin administrador (`wsl.exe --status` y `--list --verbose` en UTF-16LE, características por WMI, virtualización del firmware, reinicio pendiente; lo ilegible es «Desconocido»), «Abrir Características de Windows» (`optionalfeatures.exe`), instalar `wsl.exe --install` (`--no-distribution` o `-d <distro de lista cerrada> --no-launch`) tras diálogo con casilla, y reinicio SOLO a petición (`shutdown.exe /r /t 60`, confirmación separada, cancelable con `/a`).
- Home a Pro (herramienta «Home a Pro»): solo la clave genérica pública `VK7JG-NPHTM-C97JM-9MPGT-3V66T` (constante en `edicionProWin.ts`; una prueba falla si aparece otra clave, `W269N`, `skms`, `kms`, `slmgr` o `/ato`), aviso de que queda SIN ACTIVAR antes de cualquier acción, punto de restauración elevado (`Checkpoint-Computer`) y diálogo con los cinco comandos exactos y la casilla «Entiendo…». Termina en `ms-settings:activation`.
- **Sin probar contra lo real (nada de esto se ejecutó en esta máquina):** `wsl --install` elevado, `changepk.exe /productkey` (su código de salida y si reinicia por sí mismo), `net start` ya iniciado (código 2), el punto de restauración con la protección apagada y el límite de 24 horas, y la lectura WMI de características sin administrador.

**Hecho en G2t (Prompt de terminal de punta a punta, sin push; archivos ajenos y procesos esperan la revisión opus):**

- Temas de Oh My Posh: servicio `ohmyposhtemas` del catálogo (`themes.zip` del mismo release, huella SHA-256 que publica GitHub para ese activo, fixture `ohmyposh-temas-digest.json`, carpeta vigilada con manifiesto), lista de `.omp.json`, vista previa SIMULADA (colores validados y textos de ejemplo; nada se ejecuta) y el bloque del perfil con `$wolfTema` (si el tema faltara arranca sin él). El mismo clic de «Instalar» descarga programa y temas.
- Patrón de archivos ajenos (`archivoAjeno.ts`): diff mínimo, `huellaBase` del archivo visto y `huella` de lo que se escribe, copia con fecha, escritura atómica, comprobación justo antes del reemplazo y «Deshacer» (última copia, con vista previa y otra copia del estado actual). Lo usan la fuente de las terminales y WSL.
- Fuente en Windows Terminal (estable y Preview) y VS Code: `jsoncMinimo.ts` inserta o reemplaza UNA clave sin reformatear nada más (comentarios, comas finales, sangría, CRLF y BOM intactos) y vuelve a leer el resultado para comprobar que solo cambió esa clave; lo que no se puede editar con seguridad no se escribe.
- WSL: sonda y instalador oficial de Oh My Zsh / Oh My Bash por `wsl.exe -d <distro de la lista> -- bash -lc '<constante>'` solo con `confirmado === true`, sin administrador y sin instalar paquetes del sistema (si faltan zsh, git o curl solo se explican los comandos); tema en `~/.zshrc` o `~/.bashrc` por `\\wsl.localhost\<distro>\home\<usuario>` en un bloque marcado justo antes de la línea que carga el framework (sin carga doble).
- **Sin probar contra lo real (nada de esto se ejecutó en esta máquina):** `wsl.exe -d … -- bash -lc` con el entrecomillado de Windows, los dos instaladores oficiales (`--unattended`), la escritura atómica por `\\wsl.localhost` (renombrar sobre el recurso 9P), los `settings.json` reales de Windows Terminal y VS Code y el comportamiento de `ZSH_THEME`/`OSH_THEME` asignados antes de cargar el framework.
- Decisiones a confirmar: la copia con fecha de un `settings.json` o `.zshrc` queda junto al archivo y puede contener lo que ese archivo ya tuviera (tokens ajenos incluidos); «Deshacer» devuelve el archivo ENTERO a la última copia; Oh My Bash no se aplica si no hay línea `source … oh-my-bash.sh`.

**Hecho en G1d (1b y 1g, sin push; los puntos de riesgo esperan la revisión opus):**

- Ayuda bajo Ajustes; botones del proyecto con un solo estilo; «Carpeta vigilada» simple.
- Editores: Antigravity, VSCodium, Kiro y Trae, y lectura del registro (solo lectura) además de las rutas conocidas. Antes, en un equipo con solo Antigravity no se encontraba ningún editor.
- Versiones en lista por rama; plantillas «Mi plantilla» desde una carpeta (misma guardia de secretos), cambiar nombre y borrar.
- Nerd Fonts (8 fuentes, release v3.5.1 con la huella de su `SHA-256.txt`): instalar por usuario y quitar solo las de usuario. No usa `Add-Type`; la fuente la ven los programas que se abran después.
- Acerca de (CHANGELOG, créditos y licencias generadas con `scripts/generar-licencias.mjs`), SemVer con `CHANGELOG.md` (las notas de la release salen de ahí) y prueba de punta a punta del actualizador contra un servidor local con clave generada en el test.
- Conversor: icono por tipo, todos los destinos, PDF a PNG/JPG, imágenes entre sí, unir, dividir y girar PDF (nueva dependencia `@napi-rs/canvas` 1.1.1) y LibreOffice como motor OPCIONAL (MSI oficial de TDF con la huella de su `.sha256`, extraído con `msiexec /a`).
- **Sin probar contra lo real:** la descarga y extracción del MSI de LibreOffice (376 MB; la estructura de carpetas de la imagen administrativa se busca con `localizarRaiz`) y la instalación real de una Nerd Font. Confirmarlo en un equipo.
- Para publicar una versión: subir el número en los tres `package.json`, escribir su sección en `CHANGELOG.md` y correr `node scripts/generar-licencias.mjs`.

**1b. Más hallazgos** (todo lo de abajo ya está hecho, ver arriba)

- Fuentes: selector de Nerd Fonts con vista previa (FiraCode, JetBrainsMono, CascadiaCode, Hack, Meslo…) desde el release oficial con huella; detectar las instaladas y permitir quitar las de usuario (sin administrador).
- Proyecto: unificar el estilo de los botones («Repositorio» y «Agregar proceso» sin el borde gris de «Traer cambios» e «Instalar dependencias»).
- «Abrir en el editor» no abre: reproducir; detectar editores (VS Code, Cursor, Windsurf, PhpStorm, Sublime, Notepad++, Zed…), elegir al abrir, predeterminado en Ajustes y aviso claro si no hay.
- Versiones: rediseño en lista por rama (instalado arriba y destacado, disponibles compactas, botones coherentes, sin huecos).
- Plantillas de proyecto personalizadas: crear, editar y borrar.
- «Carpeta vigilada»: texto simple con ejemplo y botón «Elegir carpeta».
- Ayuda debajo de Ajustes en la barra lateral.
- Acerca de: resumen, créditos y licencias de terceros, enlaces al manual y al repositorio, versión.
- SemVer 0.1.0, 0.1.1… con notas de versión; probar el actualizador de punta a punta con un servidor local de prueba y una clave Ed25519 de prueba generada en el test (nunca en el repositorio): firma válida, firma alterada y descarga cortada. La clave real y la publicación siguen siendo del usuario.

**2. UX**

- Inicio: quitar la tarjeta de espacio; el icono de disco abre un desplegable como el de memoria (estadísticas animadas, «Limpiar» estilo CCleaner con categorías, casillas, barra animada y resumen liberado, y acceso a Salud); hoy limpiar no hace nada y hay que arreglarlo.
- Botón de tema de vuelta en la cabecera.
- «Volver» contextual al mismo paso («← Volver a la guía de HTTP») y mover el tooltip «Atrás» que tapa contenido.
- Buscador global más compacto y contraíble a lupa (Ctrl+K).
- Proyecto nuevo: plantillas por categoría (Frontend, Backend, Estático), «Mi plantilla» desde una carpeta (sin .env, vendor ni node_modules, con guardia de secretos) y elegir terminal con predeterminada.
- Auditar base: «Contraseñas débiles» visible y el resto en «Avanzado».
- Túneles: mostrar el proyecto de cada uno y guía de túneles manuales con cloudflared y ngrok para carpetas y FTP (honestidad sobre TCP).
- Agentes/asistentes conectados: «Conectado» y «Desconectar».
- IA nube: formulario en lenguaje simple, detalles en «Avanzado», modelo vacío = predeterminado del proveedor, Ollama como proveedor y plantillas de proveedor exportables sin claves.
- Combos estilo OmniRoute: prioridad, más rápida por latencia medida, respaldo por cuelgue con tope y rotación; indicador de salud por proveedor.
- Reglas: editar en la app y reconocer CLAUDE.md, AGENTS.md, .cursorrules, copilot-instructions.md, GEMINI.md y .windsurfrules.
- IA local: etiquetas por equipo (Recomendado, Liviano, Equilibrado, Pesado, Difícil en este equipo) y capacidades (visión, herramientas, razonamiento, código, embeddings, contexto largo).

**3. Nuevo y retirado**

- Quitar «Simular región» (hecho en G3s).
- Equipos de la red local (estilo Advanced IP Scanner): solo la /24 propia en red privada con la guardia de Mi red; solo lectura y con tope de velocidad. **Hecho en G3s** sobre lo de D53: concurrencia 16 y 40 pings/s (`escaneo.ts`, reloj inyectable), estado, «Este equipo» y puerta de enlace (`adaptadoresRed` lee `NextHop` y la MAC), nombres por DNS → NetBIOS NBSTAT → mDNS PTR (`miRed/nombres.ts`, UDP 137/5353, solo IPv4 privadas, plazo 800 ms) y copiar IP. La tabla OUI no se amplió (sin fuente verificable offline).
- Guía de prompts con selector de sistema (Windows, Linux, macOS) y pasos de Oh My Posh, Oh My Zsh y Oh My Bash.
- WSL guiado: detectar estado, abrir las características de Windows o `wsl --install` elevado con «sí», y avisar del reinicio.
- Home a Pro según lo acordado (clave genérica oficial, «sí», administrador, avisos, punto de restauración; nunca KMS).
- G1c: Telegram y renombrar el asistente a «Zen-Pas».
- Chat libre (**hecho en G3c**; aprobado, iba en G2): pestaña «Chat» en IA con cualquier modelo configurado, sin acceso al programa ni a proyectos, con guardia de secretos, aviso de que la nube saca los datos del equipo, historial local borrable y exportable a .md, y botón «Abrir en el Chat» desde el asistente. Revisión opus.

**G4 Asistente multimodal (aprobado; después de G3)**

- Imágenes en el asistente y el Chat si el modelo tiene visión (Gemma 3, Qwen2.5-VL, LLaVA o nube elegida); aviso claro si no.
- Audio: notas de voz transcritas en local con whisper.cpp (el audio no sale del equipo) y respuesta hablada opcional con sherpa-onnx y voces de Piper.
- Control por voz solo con «mantener para hablar» (nunca micrófono siempre abierto, indicador visible); consultas directas; acciones que cambian algo con confirmación en pantalla; nunca lo reservado por voz; intención a una lista cerrada de acciones.
- Telegram: fotos y notas de voz procesadas en local, solo el chat permitido, confirmación por mensaje que caduca a los 60 s; revisión opus.
- Sin GPU: aviso honesto del tiempo de transcripción.

**G5 Compatibilidad y cierre (después de G4; última antes de la Etapa E)**

- Apache con .htaccess: elegir nginx o Apache por sitio (binario oficial con huella).
- Versiones antiguas (PHP 5.6–7.4, MySQL 5.7, MariaDB y Node LTS antiguos) tras el interruptor «Mostrar versiones antiguas (sin soporte)», apagado por defecto; fuentes oficiales con huella y aviso de que no reciben parches.
- WordPress ligero como plantilla (latest.zip verificando su suma publicada, base y usuario propios, wp-config.php con salts aleatorios, sitio .test, WP-CLI opcional).
- Terminal integrada (xterm.js y node-pty con versión fijada): pestañas por proyecto, shell elegible o terminal externa, nunca hereda tokens de WolfCore; revisión opus.
- Windows Sandbox: detectar la función, activarla con administrador y «sí», generar el .wsb y lanzarlo.
- FTP de prueba por túnel: revisión opus, solo sitio vacío y «sí», con aviso de que FTP va en claro.
- Pruebas por sitio: botón que corre PHPUnit, Pest, pytest o Jest según detecte.
- Pulido técnico: restos de CA, FTP y restauración; revisión de traducciones.
- Caddy como tercera opción de servidor por sitio; FrankenPHP/Octane como receta de Laravel; Meilisearch, RabbitMQ y Reverb como servicios de un clic (binarios oficiales con huella, solo 127.0.0.1, credenciales aleatorias guardadas como las demás, botón para escribir sus variables en el .env con vista previa). Todo tras el catálogo opcional: nada se descarga si no se elige.

### 4.2c Hecho en la Etapa G (G3b–G5c)

Todo está en `feat/etapa-c`, sin fusionar a `main`. Cada tanda siguió el mismo método: núcleo con pruebas, IPC validado en `main`, interfaz, textos en 16 idiomas, capturas en la app real con datos aislados (`WOLFCORE_DATOS`) y una revisión de seguridad aparte cuyos hallazgos (M = medio, B = bajo) se arreglaron en commits propios. El historial completo sale con `git log --oneline 8eac050..HEAD`; cada mensaje lleva su tanda entre paréntesis.

**G3b: inspector de webhooks y registro de consultas SQL**

- Inspector (`packages/core/src/inspector/`, pestaña «Inspector de webhooks» en Herramientas › Cliente HTTP y tarjeta en Túneles): servidor propio solo en 127.0.0.1 con una ruta aleatoria `/h/<id>`, tope de 1 MB por petición y de 200 peticiones o 20 MB en memoria, cabeceras sensibles ocultas hasta «Mostrar», cURL, respuesta configurable (cada cabecera se valida como lo hace Node), reenvío y firma HMAC. Nada se guarda en disco.
- Registro de consultas (`packages/core/src/bd/registroSql/`, Bases de datos › «Registro de consultas»): solo en instancias gestionadas, nunca en motores externos; `general_log` a archivo con `SET GLOBAL` en MySQL/MariaDB y `log_statement='all'` en PostgreSQL, con confirmación y apagado automático (30 min por omisión). Una marca en disco apaga al abrir la app cualquier registro que se quedara encendido.
- Sin probar contra lo real: webhooks reales llegando por un túnel; el registro con un MySQL/MariaDB/PostgreSQL real de WolfCore y su apagado automático.

**G3c: Xdebug por versión, subdominios `*.proyecto.test` y arranque bajo demanda**

- Xdebug (`packages/core/src/php/xdebug.ts` y `xdebugRama.ts`, pestaña «Xdebug» en Servicios › PHP): interruptor por rama con un bloque propio entre marcas en el `php.ini` de WolfCore, DLL de xdebug.org con huella, `start_with_request=trigger` y puerto 9003 por omisión, «Copiar launch.json». Aviso en rojo si algún sitio de esa versión tiene túnel o se comparte en la red local.
- Subdominios (`packages/core/src/sitios/subdominios.ts`, sección en la tarjeta del proyecto): con «Aceptar subdominios» Nginx usa `proyecto.test *.proyecto.test` y el certificado lleva los dos nombres; como `hosts` no admite comodines, los subdominios concretos se escriben en el bloque de WolfCore (pide UAC). Vista previa con huella.
- Arranque bajo demanda (`packages/core/src/servicios/bajoDemanda.ts`): «Encender al abrir el proyecto» enciende lo que el proyecto necesita (sus bases según el `.env`, su PHP y Nginx) y «Apagar tras N minutos sin uso» suelta solo lo reclamado. Sin proxys. Un perfil importado nunca trae subdominios ni arranque bajo demanda.
- Decisión: sin proxys de arranque; el navegador espera a que el servicio esté listo.
- Sin probar contra lo real: Xdebug con VS Code y un PHP real; subdominios con UAC escribiendo `hosts` y el certificado nuevo en el navegador; el arranque y apagado bajo demanda con servicios reales.

**G3d: copias de seguridad en la nube**

- Núcleo `packages/core/src/copias/` (un zip por copia con manifiesto y SHA-256, cifrado opcional AES-256-GCM con clave de scrypt, rotación, programa, restaurar siempre a carpetas nuevas con verificación). Destinos: carpeta sincronizada (OneDrive, Google Drive y Dropbox detectados en `plataforma/carpetasNubeWin.ts`) o S3 propio (`copias/s3.ts`, HTTPS obligatorio salvo 127.0.0.1 y `[::1]`). Los archivos «solo en la nube» de OneDrive no se leen (se detectan en `plataforma/soloNubeWin.ts`) y se cuentan aparte.
- Interfaz: Ajustes › Copias de seguridad (`SeccionCopias.vue`, asistente `AsistenteCopias.vue`). Las claves de S3 y la contraseña recordada van al almacén de secretos cifrado.
- Nunca entran secretos (`.env`, claves, credenciales de nube, `tfstate`…); con `.git` incluido, su `config` va reescrito sin usuario ni token.
- Decisión: sin OAuth propio con Google Drive o Dropbox; se usa la carpeta que sincroniza su cliente oficial.
- Sin probar contra lo real: copias a OneDrive, Google Drive, Dropbox y un S3 real, y restaurar una de ellas.

**G4: imágenes y voz en Zen-Pas y Telegram**

- Zen-Pas y el Chat adjuntan imágenes (PNG, JPEG, WebP o GIF; tipo por la firma; se vuelven a codificar sin EXIF ni GPS; tope de 40 megapíxeles) solo con un modelo con visión (`packages/core/src/chat/imagenes.ts`, `renderer/utilidades/imagenesAdjuntas.ts`).
- Voz: dictado local con whisper.cpp o con un proveedor de transcripción (`packages/core/src/voz/`, `ia/transcripcionIa.ts`, `herramientas/transcripcion.ts`), botón `BotonDictado.vue` con indicador rojo y tope de 2 minutos, y lectura en voz alta con sherpa-onnx (`herramientas/vozSherpa.ts`). El micrófono solo se concede a la página propia exacta.
- Telegram (`packages/core/src/telegram/`): notas de voz y fotos del chat aprobado, procesadas en local salvo que se elija la nube (con su aviso).
- Sin probar contra lo real: whisper.cpp y un proveedor de transcripción reales, el micrófono real con el permiso de privacidad de Windows, la voz con sherpa-onnx, y notas de voz y fotos por Telegram.

**G5a: Compartir con caducidad y Recibir archivos**

- Compartir (`packages/core/src/compartir/`) con caducidad de 15 min, 1 h, 24 h (por omisión) o 7 días impuesta por el servidor. «Recibir archivos» (`compartir/recepcion.ts`), apagado por omisión: página de subida con CSP y nonce, destino elegido con el diálogo, siempre en una subcarpeta nueva «Recibidos AAAA-MM-DD HHmm», nunca en un sitio; nombres saneados, accesos directos y `desktop.ini` neutralizados, y cada archivo con la marca «llegado de internet» (`plataforma/marcaOrigen.ts`).
- Versiones antiguas: interruptor «Mostrar versiones antiguas» en Servicios › Versiones, apagado por omisión (preferencia `versionesAntiguas` en `packages/core/src/tipos.ts`; `VersionesServicio.vue` y `GrupoRama.vue`). Con él, el catálogo en vivo (`catalogo/vivo.ts`, opción `sinSoporte`) también muestra las ramas con soporte `fin`, nunca las preview, con la etiqueta «Sin soporte» y un aviso de que no reciben parches. Llegó junto con los commits de Compartir de G5a (`3bc04279`, `a424eff0`).
- Sin probar contra lo real: un túnel real (Cloudflare o ngrok) con Recibir archivos desde otro equipo, y SmartScreen con un archivo recibido.

**G5b: Apache por sitio y pruebas por sitio**

- Servidor web por sitio, Nginx o Apache con `.htaccess` (`packages/core/src/servicios/apache.ts`, `apache/plantillas.ts`): Apache Lounge 2.4.71 con su SHA-256 oficial, solo en 127.0.0.1:8581 y con Nginx delante como proxy, que mantiene las denegaciones por tipo de sitio.
- «Ejecutar pruebas» en la tarjeta del proyecto (`packages/core/src/proyectos/pruebas.ts`, `SeccionPruebasSitio.vue`): PHPUnit, Pest, pytest o Jest según lo que detecte.
- Sin probar contra lo real: Apache real con `httpd -t` y `.htaccess` reales. Dos dudas abiertas: si un `.htaccess` con `RewriteRule … [P]` necesita `<Proxy "*">` en la plantilla, y si «solo index.php» en Laravel/CodeIgniter sigue bien tras una reescritura de Apache.

**G5c: Meilisearch dev, Windows Sandbox y prototipo de Inicio en paneles**

- Meilisearch (`packages/core/src/servicios/meilisearch.ts`) con `--env development` y panel web local; nunca arranca con una master key de menos de 16 caracteres; las nuevas tienen 48. «Abrir panel web» avisa antes de que el panel guarda la clave en el navegador.
- Windows Sandbox por proyecto (`packages/core/src/plataforma/sandboxWin.ts`, `proyectos/enlacesExternos.ts`, `SeccionSandboxSitio.vue`): solo detecta si existe (nunca ofrece activarlo); el `.wsb` mapea la carpeta del proyecto en solo lectura, red apagada por omisión, sin portapapeles compartido y con cliente protegido. Antes de abrir se recorren los enlaces que salen del proyecto y hace falta una confirmación aparte; nunca se mapean el perfil del usuario, carpetas del sistema ni la carpeta de datos.
- Prototipo de Inicio en paneles (`renderer/componentes/InicioPaneles.vue`): solo se ve abriendo `#/?disposicion=paneles`; el Inicio normal no cambia.
- Sin probar contra lo real: Meilisearch real y su panel; Windows Sandbox en un equipo con Windows Pro (este equipo es Home).

**Cierre (2026-12-01)**

- Arreglos de QA: pestañas de Ajustes en varias filas a 1024 px; Compartir nombra AppData (no «la carpeta de datos de WolfCore Dev») al elegir AppData (F33); «Iniciar» de Contenedores solo con el contenedor detenido (F53); un Ollama instalado aparte se reconoce en Inicio y en Modelos locales, en solo lectura: no se descargan ni se borran sus modelos, y el núcleo lo impide con `ia.ollama_ajeno` (F49); los avisos ya no dicen «Abra WolfCore Dev…».
- Tabla de precios de IA revisada contra las páginas oficiales (`packages/core/src/ia/preciosIa.ts`, fecha 2026-12-01; lo que no se pudo leer queda anotado en el propio archivo).

#### Pruebas pendientes con el usuario

1. Xdebug real con VS Code (punto de interrupción en un sitio, con y sin `XDEBUG_TRIGGER`).
2. Subdominios con UAC (escribir `hosts`, certificado con `*.proyecto.test`).
3. Arranque bajo demanda (abrir el proyecto con todo apagado y esperar el apagado por inactividad).
4. Copias reales a OneDrive, Google Drive, Dropbox y S3, y restaurar una de cada.
5. whisper.cpp y un proveedor de transcripción.
6. Micrófono real (permiso de privacidad de Windows).
7. Voz (lectura en voz alta con sherpa-onnx).
8. Telegram: notas de voz y fotos.
9. Túnel real con Recibir archivos desde otro equipo.
10. Apache real: `httpd -t`, sitios con `.htaccess` y las dos dudas de G5b (`<Proxy "*">` con `[P]`, «solo index.php» tras una reescritura).
11. Meilisearch real y su panel web.
12. Windows Sandbox en un equipo Pro, Enterprise o Education.

#### Decisiones pendientes del usuario

- Adoptar o no el Inicio en paneles (hoy solo se ve con `#/?disposicion=paneles`). Si se adopta: pasar la disposición a una preferencia y escribir su nota en el manual (`docs/manual/02-panel-y-servicios.md`); si no, quitar `InicioPaneles.vue` y su ruta.
- Repositorio privado para el código y uno público solo para instaladores (propuesta en §4.1k; hoy el repositorio es público porque el CI de Linux y macOS lo necesita).
- Fusionar `feat/etapa-c` a `main` (solo con su aprobación).

#### Restos conocidos

- La master key de Meilisearch se guarda en `etc/credenciales.json` (como las demás credenciales de servicios), no en el almacén de secretos cifrado (`AlmacenSecretos`). Moverla es un cambio de formato con migración.
- La Etapa E (Linux y macOS) sigue aplazada (§4.3).
- Versiones antiguas: el interruptor muestra solo las ramas sin soporte que ya ofrecen las fuentes actuales (PHP desde 8.1, porque `releases.json` de windows.php.net solo lista ramas vigentes; MySQL 8.0 y 8.4 en `RAMAS_MYSQL`; PostgreSQL hasta 2 ramas sin soporte). Falta añadir al catálogo fuentes oficiales con huella para ramas más antiguas (PHP 5.6–7.4 desde el archivo de windows.php.net, MySQL 5.7, MariaDB y Node LTS antiguos).

#### Cadena de verificación (antes de cada commit que se vaya a subir)

1. `npm run lint` (ESLint y Prettier).
2. `npm run typecheck`.
3. `npm test` (núcleo y escritorio; en Windows tarda varios minutos).
4. `node scripts/i18n-faltantes.mjs`: 0 faltantes, 0 sobrantes en los 16 idiomas base.
5. `git status`: nada ajeno preparado; `git add` con rutas explícitas.
6. Push y CI en verde en los 6 trabajos (Windows, Linux y macOS × verificar y empaquetado).

Para capturas en la app real: compilar con `npx electron-vite build` en `apps/desktop`, arrancar Electron con `WOLFCORE_DATOS` en una carpeta temporal y `--wolfcore-humo`, y no correr las pruebas mientras se capturan pantallas.

### 4.2d Hecho en la ronda del usuario (2026-12-02)

- **Compartir:**
  - FTP en la red local con usuario y contraseña de un solo uso por sesión. Por omisión solo deja descargar; la subida va a una subcarpeta «Recibidos».
  - Límites de conexiones, bloqueo tras fallos y apagado al cambiar de red.
- **Tarjetas de rendimiento:** las cuatro tienen el mismo tamaño fijo. CPU muestra velocidad, núcleos y tiempo encendido; Memoria, lo disponible.
- **Versiones antiguas:**
  - Entra PHP 7.4.33, con huella SHA-256 oficial.
  - PHP 5.6 queda fuera porque solo publica SHA-1; MySQL 5.7 y 9, porque solo publican MD5 y GPG.
  - Propuesta: verificar MySQL con la firma GPG fijando la clave de Oracle.
- **Podman:** estados de la máquina, «Crear y encender la máquina» (`podman machine init --now`), encender y apagar.
- **Diagrama de la base:** la tabla elegida se conserva al redibujar, y se abre un panel lateral con columnas, claves primarias y foráneas, índices y relaciones.
- **IA:**
  - Voces Kokoro (14) y 17 voces Piper nuevas, con insignia de calidad por color y texto.
  - 20 modelos sugeridos con sus capacidades, tamaño y RAM.
  - LM Studio como proveedor local en solo lectura.
  - Combos a todo el ancho, Reglas más claras y Uso con una guía que sigue al ratón.
- **Herramientas:**
  - **Uso del disco:** barras y dona de resumen, con «C:\» al lado de su información.
  - **Contraseñas:** sin «Auditar una base».
  - **Nuevas:** «Dígito de verificación del NIT» y «Lista ↔ comas».
  - **Voz a texto:** un clic para empezar y otro para detener.
  - **Guía de túneles:** las órdenes completas de cada herramienta, saneadas, y «Volver» desde el Cliente HTTP.
  - **Laboratorio de Git:** un ejercicio guiado paso a paso.
  - **WSL:** abre las Características de Windows o instala con PowerShell elevado.
  - **Personalizar terminal:** 72 Nerd Fonts con su huella, temas de Oh My Posh y el efecto acrílico de Windows Terminal, con Deshacer.
  - **Retos:** 80 preguntas.
- **Discos:**
  - Aviso de temperatura alta, con el umbral del fabricante o 70 °C en SSD y 55 °C en HDD.
  - Formato del disco (GPT, MBR o RAW) y de cada unidad (NTFS, exFAT…).
- **Nitidez:**
  - Se quitó el `backdrop-filter` del efecto de cristal porque hacía perder el suavizado ClearType del texto.
  - El instalador NSIS declara que sabe dibujarse en pantallas con escala alta (`resources/installer.nsh`: `ManifestDPIAware` y `PerMonitorV2`).
- **QA final de los 17 módulos y las 38 herramientas:** contraste AA en el tema claro, simetría y alineación, orden de los pasos y aviso de catálogo sin conexión en Instalar.
- **CI:** el paso `npm test` tiene 20 min de plazo, porque en Windows ya tardaba 11.
- **Instalador:** `C:\Proyectos\instaladores\WolfCore Dev Setup 0.1.0 (26caba3b).exe`.
  - SHA-256: `D0E1ABB60518DB65FE87AA25EAA6313F357CD7D5929528E622FBA595DDA26232`.
  - Se construyó desde una copia limpia de `26caba3b`.

Queda por hacer:
- **Guía HTTP:** las descripciones de los códigos de estado salen en inglés en los idiomas que no son es, en, pt ni fr.
- **Retos:** sus preguntas solo existen en español e inglés.
- **Lobo flotante:** solo hay una fuente de 128 px. Si aparece el logo en alta resolución, sustituir `src/renderer/assets/lobo/`.
- **Auditoría de contraseñas:** el IPC `auditoriaClaves` sigue en el núcleo sin interfaz. Se puede quitar junto con sus pruebas.
- **Probar con el usuario:**
  - voces con audio real;
  - una máquina y un contenedor de Podman (por ejemplo nginx en 127.0.0.1:8088);
  - FTP desde otro equipo;
  - el acrílico en su Windows Terminal;
  - la instalación de WSL con UAC.

### 4.2e Hecho en la ronda del usuario (2026-12-02 y 03, instalador c5aa4949)
- **Logos de tecnologías** (`LogoTecnologia.vue`, simple-icons CC0):
  - Su color se calcula contra el tema activo para llegar a 3:1 en los 31 temas.
  - El de MySQL está recortado al delfín.
- **Mi red › Su conexión:** muestra la IP local. La pública se consulta en api.ipify.org solo al pulsar.
- **Imágenes › Convertir formato:** PNG, JPG, WebP, GIF (gifenc) y BMP.
- **Terminal remota** (ssh2 + xterm):
  - Huellas de servidor en `etc/ssh-huellas.json`.
  - Grabación en asciicast v2.
  - Subida a asciinema solo con confirmación.
  - Telnet con aviso de que no cifra.
- **Temas y grabador:**
  - 31 temas (claros, oscuros y degradado) con galería.
  - Grabador con resoluciones, MP4, cámara, recorte y GIF.
- **OCR:** preprocesado, zxing-wasm para leer QR y atajo Ctrl+Alt+Shift+T.
- **Asistente de primeros pasos:**
  - `primerosPasos/`, con la preferencia `ui.asistenteConfigVisto`.
  - Perfiles php, node, go y rust.
- **Proyectos › Diagrama:** topología de servicios. Importadores de solo lectura para otras herramientas de entorno local.
- **Plantillas** (`proyectos/generadores/plantillas/{rust,go,express,next}`, `versiones.ts`):
  - Versiones exactas y escucha solo en 127.0.0.1.
  - «Conectar a Redis» (`env/redis.ts`) propone `REDIS_URL` a través del gestor de .env.
- **OmniRoute** (`ia/omniroute.ts`, `GestorOmniRoute`):
  - Se inicia y detiene con el Supervisor, ligado a 127.0.0.1 mediante `OMNIROUTE_SERVER_HOST`.
  - Tarjeta con cuatro pasos y clave cifrada.
- **Separación entre recuadros:** `separacion-recuadros.test.ts` detecta cajas pegadas.
- **Doctor:**
  - Muestra el detalle (qué se encontró, qué significa y cómo arreglarlo) y un «Ir a…» que lleva a la vista exacta.
  - `BarraVolver.vue` y `composables/origenNavegacion` (`irDesde`, `volverARetorno`) devuelven al punto de partida.
- **Popups con el tema:** `renderer/popups.ts` y las variables `--wc-popup-*`, con contraste AA en los 31 temas.
- **Bundle de Python** (`https/confianza.ts`): `escribirAtomico` acepta `yaVigente` cuando Windows bloquea el `rename` por un lector abierto.
- **Utilidades de terminal:**
  - Ficheros: `herramientas/{piezasTerminal,terminalPiezas,bloqueMarcado,integracionesTerminal}.ts` y `plataforma/{piezasTerminalPlat,bloquesPwsh}.ts`.
  - 27 piezas: PSReadLine, Terminal-Icons, Zsh y plugins, fzf, zoxide, bat, rg, fd, eza, delta, lazygit, tldr, fastfetch, btop, atuin y efectos.
  - Se instalan solo con gestores que verifican: winget `--scope user`, PSGallery CurrentUser y brew. Lo que pide sudo se muestra para que lo ejecute el usuario.
  - Bloques `# >>> WolfCore Dev: <pieza> >>>` que se pueden quitar.
- **Instalador:** `C:\Proyectos\instaladores\WolfCore Dev Setup 0.1.0 (c5aa4949).exe`.
  - SHA-256: `49ED031A226F40609AB712DD38D6FB046DC535BA2A29D172003FBB1C0F829E72`.
  - Decisiones en `C:\Proyectos\instaladores\DECISIONES-ronda-2-dic.md`.

Queda por hacer:
- **Probar con el usuario:**
  - el arranque real de OmniRoute (`netstat` debe mostrar 127.0.0.1:20128);
  - Express 5 y Next 16 arrancados de verdad;
  - los nombres de paquete de apt, dnf y pacman en varias distribuciones.
- **Iconos:** poner un icono genérico en lugar de los logos de ngrok y .NET, que son palabras.
- **Siguiente:**
  - Zen-Pas F1 (`C:\Proyectos\instaladores\ZENPAS-DISENO.md`).
  - Pruebas en una VM Linux y en macOS (CI o nube).
  - SFTP y reenvío de puertos en SSH.
  - Plantilla de serial en OCR.

### 4.2f Ronda del usuario del 3 de diciembre (tras el instalador 97594153)

La lista completa de pedidos y requisitos de QA está en `C:\Proyectos\instaladores\PLAN-ronda-3-dic.md`.

**Hecho y fusionado** (CI en verde en los 6 trabajos tras cada fusión):

| Fusión | Paquete |
|---|---|
| `47b3eb64` | P1: los «Ir a…» caen en el elemento exacto y lo resaltan (`utilidades/foco.ts`; se vuelve a centrar si el desplazamiento se queda corto). |
| `6480be16` | P2: instalaciones con un botón (PowerShell 7 con MSI verificado, Git, LM Studio, agentes CLI y GUI, OmniRoute); puerto y arranque de LM Studio y OmniRoute (`Config.servicios.localesIa`). |
| `dbf9b8db` | P3a: explorador de modelos de Ollama (catálogo incluido de 232 familias, `scripts/actualizar-catalogo-ollama.mjs`) y de LM Studio (Hugging Face), guías de IA en la nube y `.wc-tarjeta-tema`. |
| `4e1c2763` | Revisión de diseño: 96 botones igualados (`botones-misma-fila.test.ts`), `.wc-rejilla-tarjetas`, contraste de los temas claros. |
| `625e207e` | P3b: documentos en el Chat y en Zen-Pas (conversor aislado, límites zip/XXE, confirmación antes de la nube). |
| `7d285198` | P4: sección Arranque (login item, `--en-bandeja`), puertos de Nginx y Apache, PHP con autoIniciar, exportar la Ayuda a PDF y a Word (`docx` 9.15.4), icono de la bandeja por estado, logos con 4,5:1. |
| `2b7a0dde` | P5: Git y GitHub (diagrama y diff, «Traer cambios» solo con avance rápido, sesión por código sin terminal, «Publicar en GitHub» con escaneo de secretos, avisos de GitHub). |
| `ff0cb9f5` | P6a: grabador (pantallas sin miniatura), editor de capturas (selección, mover, pincel libre), descomprimir 7z/RAR/tar con el tar.exe de Windows, Características de Windows por explorer.exe, animaciones forzables, avisos sin repetir. |
| `60fa25b6` | P6b: procesos de una sesión anterior (inspección por QueryFullProcessImageNameW, «Finalizar con permisos de administrador» comprobando ruta y hora, readopción segura, `runAfterFinish` sin elevar comprobado). |

**Sueltos:** el Lobo se encoge en vez de salirse, Telegram en el índice de Ajustes con resaltado, desplegables con búsqueda, `unidadesWin.ts` con .NET (aprobado por el usuario), Lista ↔ comas (coma seguida y puntos), cambio de tema sin desfase.

**Pendiente, en este orden** (detalle y requisitos de QA en el PLAN):
1. P7: editor de PDF (anotar, firma visual, páginas) y editor de código a lo Notepad++ («Guardar como» con extensión).
2. P8: diagrama de Proyectos animado.
3. P9: Telegram con pantalla propia, eventos con id, PIN (scrypt) y recuperación por correo.
4. P10: Agenda (calendario, recordatorios, notas, .ics) y Reloj (cronómetro, temporizador, alarmas).
5. QA general, incluida la revisión visual pendiente de P3b, P4 y P5.
6. Instalador.
7. Etapa 8: el USUARIO instala y luego Claude prueba la app como usuario final.

**Por verificar con el usuario:**
- la bandeja real;
- el .docx en Word;
- el arranque con el equipo instalado;
- el inicio de sesión real con GitHub y publicar;
- grabar la pantalla real;
- un RAR real;
- el botón de Características de Windows;
- el UAC de finalizar un proceso elevado;
- `lms get` con LM Studio real.

**Pruebas que fallan a veces por carga:** `php-pestana-consulta-dom` (con margen de 60 s) y `compartir.test.ts`. Pasan al repetirlas solas.

### 4.3 Etapa E (multiplataforma, al final)

Plan de paridad pedido el 2026-12-20, con el entorno aislado de QEMU: [2026-12-20-linux-y-mac-paridad.md](superpowers/plans/2026-12-20-linux-y-mac-paridad.md).

Aplazada por decisión del usuario (2026-11-26). El desglose está en el plan de etapas:

- **Beta (unas 12–15 h):**
  - `PlataformaLinux` y `PlataformaMac` mínimas, sin elevación y con `*.localhost`;
  - catálogo por sistema y arquitectura;
  - AppImage y `.dmg` en CI;
  - `safeStorage` en Linux.
- **Completa (unas 35–45 h):**
  - elevación y hosts;
  - CA automática;
  - puertos 80/443;
  - `.deb`;
  - autoactualización;
  - desinstalación limpia;
  - pgvector con `make`.

Linux solo se puede probar a medias en WSL2. macOS, solo en CI.

## 5. Dónde está cada cosa

- **Diseños por etapa:** `docs/superpowers/specs/`.
- **Planes:** `docs/superpowers/plans/` (Etapa D: `2026-11-24-etapa-d.md`).
- **Auditorías:** `docs/superpowers/auditorias/`, entre ellas `2026-11-27-diseno-ui.md`.
- **Manual de usuario:** `docs/manual/` (índice en `00-indice.md`) y notas de versión en `docs/manual/notas-version-etapa-d.md`.
- **Código:**
  - `packages/core`: núcleo, detrás de `Nucleo`; la capa `plataforma/` es lo único que depende del sistema.
  - `apps/desktop`: Electron (main y renderer, con Vue 3, Naive UI y Pinia).
  - Módulos de la Etapa G en `packages/core/src/`:
    - `inspector/` (inspector de webhooks) y `bd/registroSql/` (registro de consultas);
    - `php/xdebug.ts` y `php/xdebugRama.ts` (Xdebug por versión), `sitios/subdominios.ts` y `servicios/bajoDemanda.ts`;
    - `copias/` (copias de seguridad: `servicio.ts`, `archivo.ts`, `destinos.ts`, `s3.ts`, `programa.ts`, `recopilar.ts`), con `plataforma/carpetasNubeWin.ts` y `plataforma/soloNubeWin.ts`;
    - `chat/imagenes.ts`, `voz/`, `ia/transcripcionIa.ts`, `herramientas/transcripcion.ts` y `herramientas/vozSherpa.ts` (imágenes y voz), `telegram/`;
    - `compartir/recepcion.ts` (Recibir archivos) y `plataforma/marcaOrigen.ts` (marca «llegado de internet»);
    - `servicios/apache.ts` y `apache/plantillas.ts` (Apache por sitio), `proyectos/pruebas.ts` (pruebas por sitio);
    - `servicios/meilisearch.ts`, `plataforma/sandboxWin.ts` y `proyectos/enlacesExternos.ts` (Windows Sandbox);
    - `ia/preciosIa.ts` (precios de referencia del historial de uso de IA, con su fecha y fuentes).
  - Interfaz de la Etapa G en `apps/desktop/src/renderer/componentes/`: `TunelInspector.vue`, `PanelXdebugRama.vue`, `SeccionSubdominiosSitio.vue`, `SeccionCopias.vue`, `AsistenteCopias.vue`, `BotonDictado.vue`, `SeccionPruebasSitio.vue`, `SeccionSandboxSitio.vue` e `InicioPaneles.vue` (prototipo).
  - La CLI `wolf` es un cliente que la app copia a su carpeta de datos y que habla con el servidor local de órdenes de `apps/desktop` (ver `docs/manual/12-cli-wolf.md`).
- **CI:** `.github/workflows/ci.yml`.

# Reporte del recorrido y QA — ronda 1.0.3

_Fecha: 2026-12-31 · Rama de trabajo: `feat/etapa-c` · **Nada subido ni publicado todavía** (a la espera de su visto bueno; no a `main`, no publicar)._

## 1. Arreglos de bajo riesgo aplicados (6)

Todos en el árbol de trabajo, **sin commit aún**. Verificados en verde: Prettier, ESLint, `vue-tsc` (typecheck) y **toda la batería de pruebas de escritorio** (597 archivos, 8018 pruebas, 0 fallos).

| # | Arreglo | Archivo | Qué cambió |
|---|---------|---------|------------|
| 1 | Icono de «Optimizar Windows» (salía vacío) | `apps/desktop/src/renderer/vistas/Herramientas.vue` | Se añadió el icono `Speedometer` al mapa de iconos + prueba de regresión (`test/herramientas-secciones.test.ts`) que exige que **toda** tarjeta tenga icono. |
| 2 | «Dominios» en Túneles sin descripción | `componentes/Tuneles.vue` + 16 idiomas (`i18n/**`) | Se añadió la ayuda `dominiosAyuda` («Vista general de los dominios y subdominios de todos sus proyectos.»). |
| 3 | Botón de la guía de Gmail pegado al texto | `componentes/DialogoProveedorSmtp.vue` | «Crear contraseña de aplicación» pasa a su propia línea (`.paso-accion`). |
| 4 | Color del foco del dominio con hex suelto | `componentes/TarjetaProyecto.vue` | `outline: 2px solid #6470e0` → `var(--acento)`. |
| 5 | «Mostrar versiones antiguas» no se sincronizaba | `componentes/VersionesServicio.vue` | El interruptor ahora refleja la preferencia guardada aunque llegue en diferido (watch reactivo), sin recargar de más en el montaje. |
| 6 | Atajo **F10** del asistente Zen-Pas | `componentes/Marco.vue` | F10 trae el bot si estaba oculto/cerrado y lo cierra si está abierto. |

## 2. Capturas (claro y oscuro) — `docs/novedades-1.0.3/capturas/`

Las 12 están hechas con el arnés de capturas (`scripts/capturas-readme/novedades-1.0.3.mjs` + `…-secuencia.mjs`), que **carga la interfaz compilada con un puente simulado y datos de demostración**: no abre la app instalada ni toca datos reales, hosts, PATH ni certificados. Revisadas una a una: el arreglo se ve, sin desbordes y **sin datos privados** (proyectos `.test`, catálogo inventado).

- `optimizar-windows-icono-{claro,oscuro}.png`
- `tuneles-dominios-descripcion-{claro,oscuro}.png`
- `smtp-gmail-boton-{claro,oscuro}.png`
- `proyecto-dominio-foco-{claro,oscuro}.png`
- `versiones-antiguas-interruptor-{claro,oscuro}.png`
- `bot-f10-{claro,oscuro}.png`

## 3. Recorrido / QA realizado

- **Revisión de código** del programa completo (4 subagentes) buscando hex sueltos, px en vez de tokens, CSS muerto, huecos de i18n, dobles primarios y textos fijos.
- **Instancia aislada** (`WOLFCORE_DATOS`) para probar en vivo sin tocar la app real ni sus datos: se verificó el icono de Optimizar, la descripción de Dominios y el interruptor de versiones.
- **Render por script** de 6 pantallas (Herramientas, Túneles, Correo, Proyectos, Servicios › Versiones y el bot): todas montan sin errores con datos demo. Durante esto se detectó y se dejó anotado que la pestaña Versiones **reventaba** si el plan de parche de PHP llegaba nulo (lo cubre el dato demo; conviene revisar que el núcleo nunca devuelva nulo ahí en producción).

## 4. Lo que pide cuenta o suscripción (para decidir si las probamos)

- **Túneles:** «Con nombre» (cuenta de Cloudflare), **ngrok**, **Expose** y **Tailscale** necesitan cuenta/instalación propia. «Rápido (sin cuenta)» no. _(Es justo donde está el fallo que me reportó; lo investigo ahora.)_
- **Correo SMTP:** Gmail pide contraseña de aplicación de **su** cuenta de Google; otros proveedores, su propia cuenta.
- **IA / asistente:** los proveedores en la nube (OpenAI, etc.) piden clave de API (de pago). Ollama / LM Studio locales no.
- **GitHub:** el conector del plugin sigue caído; trabajo por `gh` (sesión `JohanVelez22`). Subir usa su sesión.

## 5. Pendiente de organizar (mayores, para después)

Barrido px→tokens (~240 usos), hex→variables (ámbar/estado), CSS muerto, huecos de i18n en `versiones.*`, dobles primarios en Proyectos, colores de desplegables. No tocado todavía: son cambios de más alcance.

## 6. Bug de túneles «Rápido» (`DNS_PROBE_POSSIBLE`) — diagnosticado y arreglado

**Causa raíz:** el túnel «Rápido» (sin cuenta) entregaba la URL de `trycloudflare.com` **en cuanto aparecía en el log de cloudflared**, sin esperar a que cloudflared confirmara la conexión con el borde (`Registered tunnel connection`). En ese hueco de 1–2 s el subdominio aleatorio aún no resuelve, así que abrirlo recién creado falla con `DNS_PROBE_POSSIBLE`. El túnel «Con nombre» ya esperaba ese mismo marcador; «Rápido» no. Encaja con «me ha pasado varias veces» y «recién encendido».

**Arreglo:** «Rápido» ahora también espera `Registered tunnel connection` antes de dar la URL por buena (vale igual para Compartir, que usa el mismo proveedor).

| Archivo | Cambio |
|---------|--------|
| `packages/core/src/tuneles/url.ts` | Nuevo `tunelRegistrado(texto)`. |
| `packages/core/src/tuneles/cloudflareRapido.ts` | `url()` no devuelve la URL hasta que hay registro. |
| `packages/core/test/tuneles-rapido-registro.test.ts` | Prueba de regresión (roja → verde). |
| `packages/core/test/tuneles.test.ts`, `tuneles-puerto.test.ts` | Fixtures del banner con la línea de registro (log realista). |

Verificado: **toda la suite de `@pel/core`** (10 856 pruebas, 0 fallos), typecheck, ESLint y Prettier en verde. **Sin commit todavía.**

## 7. Ronda de mejoras de bases de datos y versiones (2027-01-01)

Cuatro temas pedidos, con TDD y **un commit por tema** en `feat/etapa-c`. Cada uno verificado en verde (Prettier, ESLint, `vue-tsc` y `tsc` del núcleo a exit 0, y las pruebas afectadas) **antes** de commitear.

| # | Tema | Commit | Qué cambió |
|---|------|--------|------------|
| 1 | **Abrir la carpeta de datos del servidor** desde el menú de cada base | `84ae19c3` | Núcleo: `rutaDatosInstancia` resuelve el datadir de la instancia (nunca una ruta que venga del renderer) y devuelve `null` si no existe en local. IPC `bd.carpetaDatos` validado por id de servicio/instancia → preload → la vista añade «Abrir carpeta de datos del servidor…» solo si hay datadir, con aviso antes de `shell.openPath`. |
| 2 | **Multi-base en el menú del proyecto** | `f957641b` | El núcleo detecta todas las bases del `.env` (CodeIgniter 4 con varios grupos) y devuelve una lista; **con una sola base el menú es idéntico al de antes**. Con varias: «Abrir «<base>» en Adminer» por cada una y, si alguna es PostgreSQL, «Abrir en pgAdmin». `abrirBaseProyecto` acepta una base concreta **validada** contra las del proyecto y del mismo motor (solo cambia qué base preselecciona el gestor, nunca las credenciales). Fixtures de `.env`, nada real. |
| 3 | **FilaVersion: menú «⋯»** para las acciones que casi nunca hacen falta | *(pendiente de commit en esta tanda)* | Resolver un bloqueo, «Usar esta versión» y confirmar el cambio de puerto pasan a un menú «⋯» (botón de icono **neutro**); cada opción dice su verbo, y el «⋯» solo aparece si hay alguna. En línea quedan: el campo de puerto, Actualizar, el interruptor, la estrella de predeterminar y Desinstalar. Sin cambios de comportamiento: los mismos eventos se emiten desde el menú. |
| 4 | **`versiones.*` en los 12 idiomas no base** | *(ya estaba completo)* | Comprobado con un análisis hoja a hoja: los verbos (Instalar, Desinstalar, Encender, Apagar, Actualizar, «Usar esta versión», Predeterminada, Resolver…) ya están traducidos en los 12 (de: «Installieren/Deinstallieren/Starten…», zh: «安装/卸载/启动…», ru: «Установить/Удалить/Запустить…»). Las únicas coincidencias con el inglés son préstamos internacionales idénticos en esos idiomas (Version, Online, Port, Backup, Data). **No hacía falta tocar nada.** |

**Punto 2 — matiz de credenciales (a tener en cuenta):** cuando un proyecto CodeIgniter 4 declara varios grupos con **usuarios distintos**, abrir una base secundaria desde el menú usa el usuario del grupo principal. El token de acceso lleva el `db=` elegido como preselección; si ese usuario no tiene acceso a esa base, Adminer muestra un error propio (no hay caída ni fuga). Para multi-grupo con credenciales por grupo habría que pasar también el usuario del grupo, que es mayor alcance.

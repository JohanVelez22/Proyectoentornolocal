# Dominio propio + subdominios — diseño del apartado (1.0.2)

Objetivo: que una persona pueda ver su proyecto bajo un **nombre de dominio** y sus
**subdominios**, tanto **en este equipo** (sin internet) como **en internet**, con TLS de
verdad y con una guía que lo acompaña paso a paso. Este documento fija qué hay ya hecho, qué
falta y qué entra en la 1.0.2, para no reinventar lo que el programa ya sabe hacer.

## 1. Qué existe hoy (y se reutiliza)

El programa ya cubre casi todo, repartido entre tres apartados:

- **Sitios (dentro de «Proyectos»)** — cada proyecto puede tener:
  - **Dominio local** `proyecto.test` y **alias** (p. ej. `tienda.test`).
  - **Subdominios comodín** `*.proyecto.test` (`SeccionSubdominiosSitio`): Nginx y el
    certificado de la **CA local** aceptan cualquier subdominio; como el archivo `hosts` no
    admite comodines, los nombres concretos de la lista se escriben en `hosts` **mostrando las
    líneas exactas y tras confirmación con permiso de administrador** (`núcleo.subdominiosSitio`,
    `sitios/subdominios.ts`).
  - **Servidor web** (vhost de Nginx/Apache), PHP, y **TLS local** firmado por la CA local
    (SAN con el comodín `*.proyecto.test`).
- **Túneles** — exponer un proyecto a internet:
  - **Cloudflare rápido** (URL `*.trycloudflare.com`, TLS del proveedor, sin abrir puertos).
  - **Cloudflare con nombre = dominio propio** (`tuneles/cloudflareNombre.ts`): enruta **su
    propio dominio** con **CNAME** y **TLS real gestionado por Cloudflare**. Ya resuelve el
    caso «dominio propio público con certificado de verdad».
  - ngrok, Tailscale, expose.
- **Certificados** — la **CA local** y la confianza del sistema (apartado propio).

Conclusión: **dominio local + subdominios comodín + TLS local** ya funcionan en Sitios, y
**dominio propio público con TLS real** ya funciona con Cloudflare con nombre. Lo que falta es
(a) **unirlo en un apartado claro y guiado** y (b) una **única pieza de motor**: TLS real para
quien **no** use Cloudflare.

## 2. Lo nuevo que aporta el apartado «Dominios»

### 2.1. Un flujo guiado y unificado (lo principal de la 1.0.2)
Un apartado «Dominios» que, para un proyecto, reúna en un sitio las tres decisiones y las
explique en el idioma de la interfaz (regla «cada herramienta con su guía»):

1. **En este equipo** (local, sin internet): activar `proyecto.test` + subdominios
   `*.proyecto.test`. Reutiliza Sitios/hosts/CA local. Es lo más seguro y el punto de partida.
2. **En internet, rápido**: un enlace temporal de Cloudflare rápido. Reutiliza Túneles.
3. **En internet, con mi dominio**: mi dominio real (`midominio.com`, `api.midominio.com`) con
   TLS de verdad. Reutiliza Cloudflare con nombre (recomendado) o, si no usa Cloudflare, el
   motor nuevo de Let's Encrypt (2.2).

Cada paso muestra **qué se va a cambiar** (líneas de `hosts`, vhost, DNS a crear) **antes** de
hacerlo, pide confirmación con permiso de administrador cuando toca el sistema, y es
**reversible** (quitar el dominio deshace hosts, vhost y certificado).

Mapa mental de subdominios → proyectos: cada subdominio apunta a un proyecto/puerto; el proxy
inverso enruta por la cabecera `Host`; el comodín cubre todos con un solo certificado.

### 2.2. Motor nuevo: TLS real con Let's Encrypt (ACME), opcional
Para quien tiene un dominio propio y **no** usa Cloudflare (lo apunta a su IP pública o a otro
túnel):

- **ACME DNS‑01** para obtener un certificado **comodín** `*.midominio.com` (DNS‑01 es el único
  reto que permite comodines). Requiere crear un registro TXT `_acme-challenge` en el DNS del
  dominio; se hace **con el API del proveedor de DNS** (Cloudflare, otros) o **a mano** mostrando
  el registro exacto a crear.
- **Renovación automática** antes de caducar (cada ~60 días) mediante una tarea del programa.
- La clave privada del certificado **nunca sale del equipo**; se guarda junto a los demás datos
  del programa.

Esto es lo único que hoy no existe. Es la pieza más grande y con dependencias externas (API de
DNS, cuenta ACME, renovaciones), así que se propone como **opcional y claramente marcada**.

## 3. Alcance propuesto para la 1.0.2

- **Sí**: el **apartado «Dominios» guiado y unificado** que conecta local + subdominios comodín +
  túnel (incluido dominio propio por Cloudflare con nombre), con su guía integrada, vistas
  previas de los cambios, confirmación con permiso de administrador y deshacer. Reutiliza los
  motores existentes; es sobre todo integración, explicación y pulido.
- **Let's Encrypt (decidido con el usuario, 26‑dic‑2026 — se incluye)**: se añade el camino
  **manual DNS‑01 comodín**: el programa pide el certificado real `*.midominio.com` a Let's
  Encrypt, muestra el registro **TXT `_acme-challenge`** exacto que la persona debe crear en el
  DNS de su dominio, valida y guarda el certificado (la clave privada nunca sale del equipo), y
  programa el aviso/renovación antes de caducar. Es para quien tiene dominio propio y **no** usa
  Cloudflare. Se construye con una biblioteca ACME y se prueba con un servidor ACME simulado
  (no se puede emitir de verdad sin un dominio real, así que la emisión final la verifica el
  usuario con su dominio). **Se aplaza** solo la **automatización con API de cada proveedor de
  DNS** (crear el TXT sin intervención), por ser lo único que depende de credenciales y APIs
  externas distintas por proveedor y no se puede validar con calidad sin el dominio del usuario.

## 4. Seguridad y límites (se respetan siempre)

- Nunca se tocan el `hosts` real, el Nginx real ni la CA del sistema **durante el desarrollo o
  las pruebas**: eso se prueba solo en el entorno aislado. En la app instalada, editar `hosts`
  es justo la función del apartado: se hace con permiso de administrador, mostrando las líneas
  exactas, y es reversible.
- Nunca se publican sitios con datos reales ni se comparten `.env`, claves ni la carpeta `.git`.
- La clave privada del certificado (local o real) nunca sale del equipo ni se registra.
- El apartado explica en todo momento qué expone a internet y qué no.

## 5. Piezas de código que se reutilizan

`packages/core/src/sitios/*` (dominio, alias, subdominios, hosts, vhost, TLS local),
`packages/core/src/hosts/*`, `packages/core/src/tuneles/*` (Cloudflare rápido y con nombre,
ngrok, tailscale), la **CA local** de Certificados, y las vistas `Proyectos.vue`,
`SeccionSubdominiosSitio.vue`, `FormSitio.vue`, `Tuneles.vue`. El motor ACME sería nuevo
(`packages/core/src/sitios/acme.ts` o `packages/core/src/tls/acme.ts`).

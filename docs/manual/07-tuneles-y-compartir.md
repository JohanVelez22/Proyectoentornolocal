# 07 · Túneles y compartir

## Para qué sirve

WolfCore Dev permite mostrar un proyecto local a otra persona o probarlo desde un teléfono móvil sin subirlo a un servidor: mediante **túneles públicos** (Cloudflare rápido o con nombre, ngrok, Expose y Tailscale) o mediante **Red local** con código QR e instalación guiada de la CA en el móvil.

## Paso a paso

### 1. Abrir un túnel rápido de Cloudflare (sin cuenta)

1. Asegúrese de tener **Nginx** encendido y **cloudflared** instalado (en **Servicios**).
2. En **Proyectos**, busque la tarjeta del sitio y asegúrese de que tenga marcada la confianza del proyecto si fue clonado o importado.
3. En la sección **Túnel** de la tarjeta, active el interruptor.
4. Lea el diálogo de confirmación (**Publicar el sitio en internet**) y pulse **Publicar**.
5. Espere unos segundos a que aparezca el enlace público `https://….trycloudflare.com`. Mientras esté abierto, WolfCore Dev actualiza la variable de URL base (por ejemplo, `APP_URL`) en el `.env` con copia previa y la restaura automáticamente al cerrar el túnel.
6. Use los botones para **Abrir el enlace público**, **Copiar el enlace público**, **Mostrar el código QR del enlace**, **Renovar (nuevo enlace)** o **Cerrar túnel**.

> **Nota sobre datos reales:** si un sitio está marcado con **datos reales**, cada publicación pide confirmación reforzada. Los túneles nunca se abren con **Iniciar todo**.

[CAPTURA: Pantalla Túneles con un túnel activo mostrando sitio, estado, enlace público y acciones Abrir, Copiar, Renovar y Cerrar]

### 2. Elegir otro proveedor en `Opciones del túnel`

En la tarjeta del proyecto, abra **Opciones del túnel** para elegir proveedor:

- **Rápido (sin cuenta):** enlace temporal de `trycloudflare.com` que cambia cada vez que se abre.
- **Con nombre (su dominio):** enlace fijo en un subdominio propio en Cloudflare (por ejemplo, `demo.ejemplo.com`):
  1. Pulse **Conectar con Cloudflare** y autorice en el navegador que se abre (el certificado queda en `<datos>/etc/cloudflared/`).
  2. Escriba el **Nombre del túnel** (minúsculas, números y guiones) y el **Dominio público**.
  3. Pulse **Crear y enrutar**. También dispone de **Recrear el túnel**, **Olvidar el túnel** u **Olvidar solo aquí**.
  4. **Abrir al iniciar** (solo con nombre): active el interruptor para que WolfCore Dev reabra este túnel solo al arrancar, con el mismo dominio. Está apagado por defecto; al encenderlo se le pide confirmación una vez, porque publica el sitio en internet en cada arranque sin volver a preguntar, hasta que lo apague aquí. Si el túnel se cae, se reintenta solo unas cuantas veces con esperas crecientes. Un proyecto con **datos reales** nunca se reabre, aunque el interruptor esté activado.
- **ngrok:** requiere tener `ngrok` instalado en su equipo. Pegue el **Token de ngrok** (se guarda cifrado y solo se pasa por variable de entorno), pulse **Guardar el token** y luego **Usar este proveedor**.
- **Expose:** requiere Expose instalado o `expose.phar` en `bin/expose` dentro de la carpeta de datos. Guarde el **Token de Expose**. Por seguridad, **Expose está bloqueado en sitios con datos reales** porque su inspector de peticiones queda visible en la red local.
- **Tailscale:** requiere tener Tailscale instalado y con sesión iniciada (WolfCore Dev no instala Tailscale). Elija el alcance:
  - **Serve: solo su tailnet** (privado para los equipos de su red Tailscale; no sale a internet).
  - **Funnel: todo internet** (público en internet; usa el puerto HTTPS `8443`).

### 3. Ver y administrar todos los túneles abiertos

Abra **Túneles** en la barra lateral para ver la tabla de túneles activos con sus columnas **Sitio**, **Estado**, **Enlace** y **Acciones** (**Abrir**, **Copiar**, **Renovar** y **Cerrar túnel**). Cerrar la ventana no cierra los túneles: WolfCore Dev sigue en la bandeja y el enlace sigue funcionando igual. Al **salir** de WolfCore Dev los túneles se cierran siempre, también si elige dejar los servicios encendidos, y el `.env` se restaura. Si la app se cae, el sistema cierra los túneles con ella. Al iniciar la app solo se reabren solos los túneles de dominio propio con **Abrir al iniciar** activado; los demás se encienden de nuevo cuando los necesite. El túnel rápido de Cloudflare y ngrok sin dominio dan una dirección nueva cada vez; con **Cloudflare con nombre (su dominio)** la dirección es siempre la misma.

### 4. Compartir en la red local con código QR (probar en el móvil)

Para abrir un sitio en su teléfono u otro equipo conectado al mismo Wi-Fi sin salir a internet:

1. Asegúrese de que **Nginx** esté encendido y el equipo esté conectado a una red local (Wi-Fi o Ethernet).
2. En la tarjeta del proyecto, active el interruptor **Red local**.
3. En el diálogo **Compartir en la red local**, verifique la **Red (IP de este equipo)** y elija si desea **Usar HTTPS** (obligatorio si el sitio redirige a HTTPS).
4. Pulse **Compartir en la red**. WolfCore Dev asigna un puerto LAN propio al sitio (en el rango `8100–8199`) y muestra la dirección y el botón **Mostrar el QR**.
5. Escanee el QR con su móvil conectado a la misma red. Al apagar el interruptor o cerrar WolfCore Dev, el sitio deja de compartirse automáticamente.

> **Seguridad:** los sitios marcados con **datos reales** no se pueden compartir en la red local, ni siquiera con confirmación.

[CAPTURA: Diálogo de Red local con el código QR, dirección IP local y el botón Instalar la CA en el móvil]

### 5. Instalar la CA en el móvil (para HTTPS en red local)

Si compartió un sitio por red local con **Usar HTTPS** y quiere evitar el aviso de certificado en el móvil:

1. Pulse **Instalar la CA en el móvil**.
2. WolfCore Dev abre un enlace temporal en la red local que entrega únicamente el archivo público `ca.crt` (nunca la clave privada) y se cierra solo pasados unos minutos.
3. Escanee el QR desde el móvil y siga los pasos que aparecen en el diálogo para **Android** o **iPhone o iPad**, **comparando siempre la huella SHA-256 (Android) o SHA-1 (iOS)** antes de confiar.
4. Instale la CA únicamente en sus propios dispositivos y retírela cuando ya no la necesite.

### 6. Compartir una carpeta o un archivo suelto

Para publicar algo que no es un sitio (por ejemplo, un PDF o una carpeta de capturas) no hace falta crear un proyecto:

1. Abra **Túneles** y pulse el enlace **Compartir carpeta o archivo…** (o abra directamente **Herramientas → Red → Compartir carpeta o archivo**; también hay un acceso con ese nombre en la tarjeta del servicio FTP de **Servicios**, porque el FTP nunca se comparte por túnel). Arriba, **Enlace (túnel)** es el modo de este apartado; **Red local por FTP** es el del apartado 7.
2. Elija la carpeta o el archivo, cuánto tiempo debe durar (**15 minutos**, **1 hora**, **24 horas** —por omisión— o **7 días**) y el túnel (**Cloudflare (rápido, sin cuenta)** o **ngrok (con su token)**).
3. Pulse **Compartir…**, lea la confirmación **Compartir en internet** (muestra la ruta exacta) y confirme.
4. Copie el **Enlace público** o muestre su **Código QR** (se genera en su equipo; no se envía a ningún servicio). El enlace lleva un código secreto, es de solo lectura y se cierra solo al vencer el plazo: pasada la hora, responde «410 Gone» sin mostrar nada. Pulse **Dejar de compartir** para cerrarlo antes.

Con **Recibir archivos en vez de compartir** (apagado por omisión), el mismo enlace abre en cambio una página para que otros le **envíen** archivos a una carpeta que usted elige, con topes por archivo y en total. Cada archivo recibido queda marcado como llegado de internet y los ejecutables se señalan; las precauciones están en [10 · Herramientas](10-herramientas.md).

El detalle de lo que se rechaza por seguridad y del registro de **Accesos** está en [10 · Herramientas](10-herramientas.md).

### 7. Compartir en la red local por FTP

Para pasar archivos a otro equipo de su casa u oficina sin internet (un portátil, el equipo de un compañero, un televisor o un móvil con un cliente FTP), Compartir abre su propio FTP solo mientras lo necesita:

1. En **Compartir**, elija arriba **Red local por FTP**.
2. Pulse **Elegir carpeta…** o **Elegir archivo…** (siempre el diálogo de Windows: nunca se escribe una ruta). Se rechaza lo mismo que con el enlace: la carpeta del usuario entera, AppData, la carpeta de datos de WolfCore Dev, las del sistema, las que tienen `.git` o `.ssh`, y los sitios con datos reales. Dentro de lo compartido tampoco se ven ni se descargan `.env`, claves ni carpetas como `.git`.
3. Elija cuánto dura (**15 minutos**, **1 hora** —por omisión—, **24 horas** o **7 días**). Por omisión es de **solo lectura**. Con **Permitir subir archivos** (solo con carpetas), lo que suban va a una subcarpeta nueva **Recibidos …** con los mismos nombres seguros, topes y marca de «llegado de otro equipo» que **Recibir archivos**; nada se borra, se renombra ni se pisa.
4. Pulse **Compartir por FTP…**, lea la confirmación (ruta exacta y plazo) y confirme.
5. Pase a la otra persona la **Dirección** (`ftp://usuario@IP:puerto/`, con **Copiar** o el **Código QR**, que nunca lleva la contraseña), el **Usuario** y la **Contraseña** (**Mostrar** / **Copiar**). Se generan nuevos en cada sesión: no son los del FTP de ningún sitio.
6. En el otro equipo, abra la dirección en el Explorador de archivos o en FileZilla/WinSCP (modo pasivo) y escriba el usuario y la contraseña.

El FTP escucha en `127.0.0.1` y en la IP de su red local **solo mientras está activo**, en un puerto propio (2122 y siguientes; nunca el del FTP de los sitios). Se apaga solo al vencer, al pulsar **Dejar de compartir** o al cerrar la app, y corta las sesiones abiertas. El registro muestra las entradas, descargas y subidas (nunca la contraseña).

Protecciones del FTP de Compartir (y del de los sitios, que comparte servidor):

- Como mucho **32 conexiones** a la vez y **8 desde una misma IP**; una conexión que no entra con usuario y contraseña en **30 segundos** se corta (las transferencias largas no tienen plazo).
- Tras **10 intentos fallidos** desde una IP, esa IP queda **bloqueada 15 minutos** (en el registro se ve como «Dirección bloqueada»), y cada intento fallido tarda medio segundo en responder.
- El canal de datos (modo pasivo) usa uno de **50 puertos** al azar; si otro equipo intenta colarse en él, se le corta solo a él (en el registro: «Otro equipo intentó usar el canal de datos») y la transferencia legítima sigue. Aun así, en una red con equipos hostiles el FTP no es seguro: va sin cifrar.
- Si el equipo **cambia de red** (otra IP local) mientras comparte, se deja de compartir y la ventana lo explica.
- Las rutas con `..`, unidades (`C:`), rutas de red (`\\servidor\recurso`), flujos (`archivo:flujo`), nombres reservados de Windows o más de 64 niveles se rechazan; `PORT`/`EPRT` (modo activo), `APPE` y continuar una subida con `REST` no se admiten.
- Por FTP no se conoce el tamaño total de lo que se sube: si el otro equipo se corta a mitad, el archivo puede quedar **incompleto**. La lista de recibidos muestra el tamaño de cada uno y lo recuerda; compárelo con el original.

> **El FTP va sin cifrar.** El usuario, la contraseña y los archivos viajan en claro: cualquiera en la misma red podría verlos. Úselo solo en redes de confianza. Para internet o una red pública (cafetería, hotel, aeropuerto) use el **Enlace (túnel)**, que va por HTTPS.

WolfCore Dev no toca el cortafuegos: si Windows pregunta, permita solo las **redes privadas**.

### 8. Un certificado real para su dominio (Let's Encrypt)

Si tiene un **dominio propio de internet** y quiere un certificado **comodín real** `*.sudominio`, válido en cualquier navegador, WolfCore Dev lo obtiene de **Let's Encrypt** por el **camino manual**, sin dar a nadie las claves de su proveedor de DNS. Está en **Certificados**, aparte de la autoridad local (que vale para los dominios `.test`).

1. En **Certificados**, baje a **Certificado para un dominio propio (Let's Encrypt)** y escriba **su dominio**. Se pide un comodín `*.sudominio` (y el propio dominio), así un mismo certificado sirve para todos sus subdominios.
2. Si es la primera vez, deje marcado **Entorno de pruebas**: el de Let's Encrypt no tiene límites, pero los navegadores no reconocen sus certificados; sirve para ensayar sin gastar las cuotas del entorno real. Quítelo para el certificado definitivo.
3. Marque **Acepto los términos de Let's Encrypt** y pulse **Pedir certificado**. WolfCore Dev le muestra el registro **TXT `_acme-challenge`** que usted debe crear en el DNS de su dominio.
4. Cree ese registro TXT en su proveedor de DNS y, cuando se haya propagado, vuelva y **compruebe y emita**. La **clave privada se guarda en su equipo y nunca sale de él**.

Los **certificados guardados** avisan de su vencimiento con claridad: en **rojo** cuando vence en pocos días («renueve ya»), en **ámbar** cuando conviene renovar, y con los **días restantes en verde** cuando van sobrados. Cada uno se puede **Borrar**. Para publicar el sitio con ese dominio, use un **túnel con nombre** (paso 2) o su propia salida a internet.

## Ejemplo

Necesita mostrar un avance de `mi-tienda.test` a un cliente remoto y probar el diseño en su teléfono:

1. En su escritorio, active **Red local** en la tarjeta de `mi-tienda.test`, escanee el QR con el teléfono y revise la vista móvil. Cuando termine, apague **Red local**.
2. Para la reunión con el cliente, abra **Opciones del túnel**, elija **Rápido (sin cuenta)**, active el interruptor **Túnel**, confirme en **Publicar** y envíe el enlace `https://….trycloudflare.com`. Al terminar la reunión, pulse **Cerrar túnel**.

## Si algo falla

- **No abre en el móvil al compartir en Red local:** compruebe que el móvil esté en la misma red Wi-Fi y que la red en Windows esté marcada como **Privada** (no Pública). WolfCore Dev nunca modifica el cortafuegos automáticamente: pulse **¿No abre en el móvil?** y copie el comando de PowerShell como administrador para abrir solo ese puerto en su subred local y redes privadas.
- **«No hay puertos libres entre 8100 y 8199»:** deje de compartir algún otro sitio en red local o cierre el diálogo de la CA móvil y reintente.
- **El túnel rápido da error al abrir o el enlace deja de responder:** compruebe que Nginx siga encendido y pulse **Renovar (nuevo enlace)** en **Túneles** o en la tarjeta del proyecto.
- **Cloudflare con nombre dice que registró un dominio distinto:** el dominio no pertenece a la zona autorizada en Cloudflare; elimine el registro incorrecto desde el panel web de Cloudflare y vuelva a autorizar la zona correcta.
- **Compartir carpeta o archivo dice que ngrok necesita su token:** guarde el token en las opciones del túnel de un sitio (**Opciones del túnel**) y vuelva a intentarlo; solo hay una compartición a la vez.
- **«Este equipo no está conectado a una red local» al compartir por FTP:** conéctese a su Wi-Fi o cable (no cuentan las redes de máquinas virtuales, VPN ni WSL) y vuelva a intentarlo.
- **«No hay un puerto libre para el FTP de Compartir»:** algún programa usa los puertos 2122–2141; ciérrelo y vuelva a intentarlo.
- **El otro equipo no conecta por FTP:** compruebe que está en la misma red, que la red de Windows es **Privada** y que su cliente usa el modo **pasivo**; si Windows pidió permiso para el cortafuegos, permita las redes privadas.
- **Quiere aprender más sobre Cloudflare y ngrok:** abra **Herramientas → Red → Guías → Túneles** para consultar la guía completa paso a paso con comandos copiables.
